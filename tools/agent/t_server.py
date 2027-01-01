"""测本机服务：口令校验、ping、chat 流式、tts、asr；再用浏览器从 file:// 页面调一次（检验跨域）"""
import json
import os
import re
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TOKEN = re.search(r"XM_TOKEN = '([0-9a-f]+)'", open(os.path.join(ROOT, "web/shared/agent/token.js"), encoding="utf-8").read()).group(1)
API = "http://127.0.0.1:8765"
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def call(path, body=None, raw=None, token=TOKEN, ctype="application/json"):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(API + path, data=data, headers={"Content-Type": ctype, "X-XM-Token": token, "Origin": "null"})
    return op.open(req, timeout=60)


try:
    call("/api/ping", token="bad")
except urllib.error.HTTPError as e:
    print("错口令 ->", e.code)
print("ping ->", json.loads(call("/api/ping").read()))
t0 = time.time(); first = None; out = []; src = None
for line in call("/api/chat", {"system": "你是小墨老师，辅导 9 岁孩子，一次说两句话。", "messages": [{"role": "user", "content": "什么是周长？"}]}):
    line = line.decode().strip()
    if line.startswith("data:"):
        ev = json.loads(line[5:])
        if ev["t"] == "text":
            first = first or time.time() - t0; out.append(ev["d"])
        elif ev["t"] in ("start", "done", "error"):
            src = ev.get("src", ev.get("msg"))
print(f"chat 首字 {first:.2f}s 总 {time.time() - t0:.2f}s 来源 {src}: {''.join(out)[:120]}")
t0 = time.time(); mp3 = call("/api/tts", {"text": "你好，我是小墨老师。", "voice": "zh-CN-XiaoxiaoNeural"}).read()
print(f"tts {len(mp3)} bytes {time.time() - t0:.2f}s；再来一次（缓存）", end=" ")
t0 = time.time(); call("/api/tts", {"text": "你好，我是小墨老师。", "voice": "zh-CN-XiaoxiaoNeural"}).read(); print(f"{time.time() - t0:.3f}s")
en = call("/api/tts", {"text": "I have a red pencil.", "voice": "en-US-AnaNeural"}).read()
print("asr en ->", json.loads(call("/api/asr?lang=en", raw=en, ctype="audio/mpeg").read()))
print("asr zh ->", json.loads(call("/api/asr?lang=zh", raw=mp3, ctype="audio/mpeg").read()))
