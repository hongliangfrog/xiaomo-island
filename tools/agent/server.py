#!/usr/bin/env python3
"""小墨老师 · 本机服务
  /api/chat  大模型对话（流式）：云端模型优先，连不上或太慢就用本机 Ollama 小模型兜底
  /api/tts   语音合成（edge-tts，按句缓存）
  /api/asr   语音识别（SenseVoice，中文/英文）
只监听 127.0.0.1；网页要带上 web/shared/agent/token.js 里的口令才能调用。密钥只在 tools/agent/secret.json，不进网页。
启动：tools/.venv/bin/python tools/agent/server.py   （或运行根目录的 start_xiaomo.sh）
"""
import asyncio
import glob
import hashlib
import json
import os
import re
import secrets
import subprocess
import time

import edge_tts
from aiohttp import ClientSession, ClientTimeout, web

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CFG = json.load(open(os.path.join(HERE, "secret.json"), encoding="utf-8"))
PORT = int(os.environ.get("XM_PORT", "8765"))
PROXY = CFG.get("proxy") or None
CACHE = os.path.join(HERE, "cache", "tts")
os.makedirs(CACHE, exist_ok=True)
TOKEN_JS = os.path.join(ROOT, "web/shared", "agent", "token.js")


def load_token():
    """口令只生成一次，写进 web/shared/agent/token.js 给本机网页用（外面的网站读不到本机文件）"""
    if os.path.exists(TOKEN_JS):
        m = re.search(r"XM_TOKEN\s*=\s*'([0-9a-f]{32})'", open(TOKEN_JS, encoding="utf-8").read())
        if m:
            return m.group(1)
    t = secrets.token_hex(16)
    os.makedirs(os.path.dirname(TOKEN_JS), exist_ok=True)
    with open(TOKEN_JS, "w", encoding="utf-8") as f:
        f.write(f"window.XM_TOKEN = '{t}'; window.XM_API = 'http://127.0.0.1:{PORT}';\n")
    return t


TOKEN = load_token()
STATS = {"chat": 0, "cloud": 0, "local": 0, "fail": 0, "tts": 0, "asr": 0, "t0": time.time()}


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


# ---------------- 网页来源与口令 ----------------
ALLOW_ORIGINS = {"null", f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"}


@web.middleware
async def guard(req, handler):
    origin = req.headers.get("Origin", "null")
    hdr = {"Access-Control-Allow-Origin": origin if origin in ALLOW_ORIGINS else "null",
           "Access-Control-Allow-Headers": "Content-Type, X-XM-Token", "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
           "Access-Control-Allow-Private-Network": "true", "Access-Control-Max-Age": "600", "Vary": "Origin"}
    if req.method == "OPTIONS":
        return web.Response(status=204, headers=hdr)
    if origin not in ALLOW_ORIGINS or not secrets.compare_digest(req.headers.get("X-XM-Token", ""), TOKEN):
        return web.json_response({"ok": False, "msg": "口令不对"}, status=403, headers=hdr)
    try:
        resp = await handler(req)
    except web.HTTPException as e:
        resp = web.json_response({"ok": False, "msg": e.reason}, status=e.status)
    except Exception as e:  # noqa: BLE001
        log("出错", type(e).__name__, e)
        resp = web.json_response({"ok": False, "msg": "服务出错了"}, status=500)
    if not resp.prepared:
        resp.headers.update(hdr)
    return resp


# ---------------- 大模型 ----------------
async def cloud_stream(sess, system, messages, max_tokens, temperature):
    L = CFG["llm"]
    body = {"model": L["model"], "max_tokens": max_tokens, "temperature": temperature, "stream": True,
            "thinking": {"type": "disabled"}, "system": system, "messages": messages}
    h = {"Content-Type": "application/json", "anthropic-version": "2023-06-01", "Authorization": "Bearer " + L["token"]}
    async with sess.post(L["base_url"].rstrip("/") + "/v1/messages", json=body, headers=h, proxy=PROXY) as r:
        if r.status != 200:
            raise RuntimeError(f"云端 HTTP {r.status}: {(await r.text())[:160]}")
        buf = b""
        async for chunk in r.content.iter_any():
            buf += chunk
            while b"\n" in buf:
                line, buf = buf.split(b"\n", 1)
                line = line.strip()
                if not line.startswith(b"data:"):
                    continue
                try:
                    ev = json.loads(line[5:].strip() or b"{}")
                except ValueError:
                    continue
                if ev.get("type") == "content_block_delta" and ev.get("delta", {}).get("type") == "text_delta":
                    yield ev["delta"]["text"]
                elif ev.get("type") == "error":
                    raise RuntimeError("云端：" + str(ev.get("error"))[:160])


async def local_stream(sess, system, messages, max_tokens, temperature):
    F = CFG["fallback"]
    body = {"model": F["model"], "stream": True, "think": False, "keep_alive": "60s", "options": {"temperature": temperature, "num_predict": max_tokens, "num_ctx": 4096},
            "messages": [{"role": "system", "content": system}] + messages}
    async with sess.post(F["base_url"].rstrip("/") + "/api/chat", json=body) as r:
        if r.status != 200:
            raise RuntimeError(f"本地 HTTP {r.status}")
        async for line in r.content:
            line = line.strip()
            if line:
                d = json.loads(line)
                if d.get("message", {}).get("content"):
                    yield d["message"]["content"]


RECENT = []


async def chat(req):
    now = time.time()
    RECENT[:] = [t for t in RECENT if now - t < 600]
    if len(RECENT) >= 60:
        return web.json_response({"ok": False, "msg": "小墨说得太多啦，休息一会儿再聊"}, status=429)
    RECENT.append(now)
    d = await req.json()
    system = str(d.get("system", ""))[:12000]
    messages = [{"role": m["role"], "content": str(m["content"])[:4000]} for m in d.get("messages", [])[-24:] if m.get("role") in ("user", "assistant") and m.get("content")]
    if not messages or messages[0]["role"] != "user":
        messages.insert(0, {"role": "user", "content": "你好"})
    max_tokens = max(50, min(int(d.get("max_tokens", 400)), 1500))
    temperature = max(0.0, min(float(d.get("temperature", 0.6)), 1.0))
    resp = web.StreamResponse(headers={"Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache"})
    resp.headers.update({"Access-Control-Allow-Origin": req.headers.get("Origin", "null") if req.headers.get("Origin", "null") in ALLOW_ORIGINS else "null"})
    await resp.prepare(req)
    send = lambda o: resp.write(("data: " + json.dumps(o, ensure_ascii=False) + "\n\n").encode())  # noqa: E731
    STATS["chat"] += 1
    t0 = time.time()
    order = ["local"] if d.get("prefer") == "local" else ["cloud", "local"]
    for src in order:
        got = False
        try:
            async with ClientSession(timeout=ClientTimeout(total=120, sock_read=25 if src == "cloud" else 60)) as sess:
                gen = (cloud_stream if src == "cloud" else local_stream)(sess, system, messages, max_tokens, temperature)
                first = asyncio.ensure_future(gen.__anext__())
                txt = await asyncio.wait_for(first, timeout=15 if src == "cloud" else 45)
                got = True
                await send({"t": "start", "src": src, "ms": int((time.time() - t0) * 1000)})
                await send({"t": "text", "d": txt})
                async for txt in gen:
                    await send({"t": "text", "d": txt})
            STATS[src] += 1
            await send({"t": "done", "src": src, "ms": int((time.time() - t0) * 1000)})
            log(f"chat {src} {time.time() - t0:.1f}s")
            await resp.write_eof()
            return resp
        except (asyncio.TimeoutError, StopAsyncIteration, Exception) as e:  # noqa: BLE001
            log(f"chat {src} 失败：{type(e).__name__} {str(e)[:120]}")
            if got:  # 已经说了一半：不换模型，直接收尾
                await send({"t": "done", "src": src, "cut": True})
                await resp.write_eof()
                return resp
    STATS["fail"] += 1
    await send({"t": "error", "msg": "小墨现在连不上大脑，先用离线功能吧"})
    await resp.write_eof()
    return resp


# ---------------- 语音合成 ----------------
TTS_SEM = asyncio.Semaphore(4)
VOICE_OK = re.compile(r"^(zh-CN|en-US|en-GB|en-AU)-[A-Za-z]+Neural$")


async def tts(req):
    d = await req.json()
    text = re.sub(r"\s+", " ", str(d.get("text", ""))).strip()[:500]
    voice = d.get("voice") or "zh-CN-XiaoxiaoNeural"
    rate, pitch = str(d.get("rate", "-5%")), str(d.get("pitch", "+0Hz"))
    if not text or not VOICE_OK.match(voice) or not re.fullmatch(r"[+-]\d{1,2}%", rate) or not re.fullmatch(r"[+-]\d{1,2}Hz", pitch):
        raise web.HTTPBadRequest(reason="参数不对")
    k = hashlib.md5(f"{voice}|{rate}|{pitch}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(CACHE, k + ".mp3")
    if not os.path.exists(path):
        async with TTS_SEM:
            data = bytearray()
            for attempt in range(3):
                try:
                    async for ch in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=PROXY).stream():
                        if ch["type"] == "audio":
                            data += ch["data"]
                    if data:
                        break
                except Exception as e:  # noqa: BLE001
                    log("tts 重试", attempt, e)
                    await asyncio.sleep(0.6)
            if not data:
                raise web.HTTPServiceUnavailable(reason="语音合成暂时不可用")
            with open(path + ".part", "wb") as f:
                f.write(data)
            os.replace(path + ".part", path)
    STATS["tts"] += 1
    return web.FileResponse(path, headers={"Content-Type": "audio/mpeg", "Cache-Control": "max-age=86400"})


# ---------------- 语音识别 ----------------
REC = {}


def recognizer(lang):
    if lang not in REC:
        import sherpa_onnx
        m = glob.glob(os.path.join(HERE, "models", "sherpa-onnx-sense-voice-*"))
        if not m:
            return None
        REC[lang] = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=os.path.join(m[0], "model.int8.onnx"), tokens=os.path.join(m[0], "tokens.txt"),
                                                                     use_itn=True, num_threads=4, language=lang)
    return REC[lang]


FIX = [(r"小[莫默魔漠茉沫]", "小墨"), (r"小莫老师", "小墨老师")]


def asr_sync(audio, lang):
    import numpy as np
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"], input=audio, capture_output=True, timeout=30).stdout
    a = np.frombuffer(pcm, dtype=np.float32)
    if a.size < 1600:
        return ""
    a = np.concatenate([np.zeros(8000, np.float32), a, np.zeros(4000, np.float32)])
    r = recognizer(lang)
    s = r.create_stream()
    s.accept_waveform(16000, a)
    r.decode_stream(s)
    t = s.result.text.strip()
    if lang == "en":
        t = t.lower()
        t = re.sub(r"\bi\b", "I", t)
        t = re.sub(r"\bi'm\b", "I'm", t)
        t = t[:1].upper() + t[1:]
    for a1, b1 in FIX:
        t = re.sub(a1, b1, t)
    return t


async def asr(req):
    lang = req.query.get("lang", "zh")
    if lang not in ("zh", "en"):
        lang = "zh"
    audio = await req.read()
    if not audio or len(audio) > 4_000_000:
        raise web.HTTPBadRequest(reason="录音太长或是空的")
    t0 = time.time()
    text = await asyncio.get_running_loop().run_in_executor(None, asr_sync, audio, lang)
    STATS["asr"] += 1
    log(f"asr {lang} {time.time() - t0:.2f}s {len(text)}字")
    return web.json_response({"ok": True, "text": text, "lang": lang, "ms": int((time.time() - t0) * 1000)})


async def ping(req):
    has_asr = bool(glob.glob(os.path.join(HERE, "models", "sherpa-onnx-sense-voice-*")))
    return web.json_response({"ok": True, "llm": CFG["llm"]["model"], "local": CFG.get("fallback", {}).get("model"), "tts": True, "asr": has_asr,
                              "stats": {k: v for k, v in STATS.items() if k != "t0"}, "up": int(time.time() - STATS["t0"])})


def main():
    app = web.Application(middlewares=[guard], client_max_size=5 * 1024 * 1024)
    app.add_routes([web.get("/api/ping", ping), web.post("/api/chat", chat), web.post("/api/tts", tts), web.post("/api/asr", asr)])
    log(f"小墨老师服务启动：http://127.0.0.1:{PORT}  模型 {CFG['llm']['model']}（兜底 {CFG.get('fallback', {}).get('model')}）")
    web.run_app(app, host="127.0.0.1", port=PORT, print=None, access_log=None)


if __name__ == "__main__":
    main()
