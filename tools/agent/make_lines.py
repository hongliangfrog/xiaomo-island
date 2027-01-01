"""把 tools/agent/lines_todo.json 里的句子用 edge-tts 合成 mp3（web/shared/agent/audio/<key>.mp3），
再生成 web/shared/agent/lines.js（句子 → 文件名）。网页说这些句子时直接放本地录音：不开小墨老师、没网也有声音。
可以反复运行：已经合成好的跳过。用法：nice -n 10 tools/.venv/bin/python tools/agent/make_lines.py"""
import asyncio
import hashlib
import json
import pathlib
import sys

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[2]
AUD = ROOT / "web/shared/agent/audio"
AUD.mkdir(parents=True, exist_ok=True)
try:
    PROXY = json.loads((ROOT / "tools/agent/secret.json").read_text(encoding="utf-8")).get("proxy") or None   # 只读代理设置
except Exception:
    PROXY = None
VOICE, RATE, PITCH = "zh-CN-XiaoxiaoNeural", "-5%", "+0Hz"   # 和 voice.js 里 XVoice.VOICE.zh 一样


def key(s):
    return hashlib.sha1((VOICE + "|" + s).encode("utf-8")).hexdigest()[:12]


async def one(s, sem, stat):
    k = key(s)
    f = AUD / (k + ".mp3")
    if f.exists() and f.stat().st_size > 800:
        stat["skip"] += 1
        return k
    async with sem:
        for t in range(3):
            tmp = f.with_suffix(".part")
            try:
                await edge_tts.Communicate(s, VOICE, rate=RATE, pitch=PITCH, proxy=PROXY).save(str(tmp))
                if tmp.exists() and tmp.stat().st_size > 800:
                    tmp.rename(f)
                    stat["new"] += 1
                    if stat["new"] % 50 == 0:
                        print("已合成", stat["new"], flush=True)
                    return k
            except Exception as e:  # 网络抖动：等一会儿再试
                print("重试", t + 1, s[:20], type(e).__name__, flush=True)
            await asyncio.sleep(2 + 3 * t)
    print("失败", s, file=sys.stderr, flush=True)
    stat["fail"] += 1
    return None


async def main():
    todo = json.loads((ROOT / "tools/agent/lines_todo.json").read_text(encoding="utf-8"))
    sem, stat = asyncio.Semaphore(3), {"new": 0, "skip": 0, "fail": 0}
    keys = await asyncio.gather(*(one(s, sem, stat) for s in todo))
    m = {s: k for s, k in zip(todo, keys) if k}
    js = "/* 自动生成（tools/agent/make_lines.py）：小墨常说的话 → 预先录好的声音 web/shared/agent/audio/<key>.mp3 */\nwindow.XM_LINES = " + json.dumps(m, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (ROOT / "web/shared/agent/lines.js").write_text(js, encoding="utf-8")
    size = sum(p.stat().st_size for p in AUD.glob("*.mp3"))
    print(f"完成：新合成 {stat['new']}，已有 {stat['skip']}，失败 {stat['fail']}；lines.js {len(m)} 句；音频共 {size / 1e6:.1f} MB", flush=True)

asyncio.run(main())
