#!/usr/bin/env python3
"""四到六年级语文：按 tools/chinese/hi_jobs-{BOOK}.json（课文）和 hi_jobs-园地{BOOK}.json（口语交际、习作、园地……）合成朗读（edge-tts），做过的跳过。
输出 web/chinese/media/audio/<key>.mp3、tools/chinese/tts_marks-{BOOK}.json、web/chinese/data/audio-{BOOK}.js（window.AUD 合并进去，不覆盖三年级的 audio.js）。
用法：BOOK=4上 flock /tmp/ai_learn_tts.lock tools/.venv/bin/python tools/yw_hi_tts.py   （BOOK=all 依次做 6 本）"""
import asyncio
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "chinese"))
from tts import APP, OUT, synth  # noqa: E402

YW = os.path.join(HERE, "chinese")


async def one(book):
    jobs = {}
    for name in (f"hi_jobs-{book}.json", f"hi_jobs-园地{book}.json"):
        p = os.path.join(YW, name)
        if os.path.exists(p):
            jobs.update(json.load(open(p, encoding="utf-8")))
    mf = os.path.join(YW, f"tts_marks-{book}.json")
    store = json.load(open(mf, encoding="utf-8")) if os.path.exists(mf) else {}
    sem = asyncio.Semaphore(6)
    todo = [k for k in jobs if not (k in store and os.path.exists(os.path.join(OUT, k + ".mp3")))]
    print(book, "总数", len(jobs), "待合成", len(todo), flush=True)
    for i in range(0, len(todo), 60):
        batch = todo[i:i + 60]
        await asyncio.gather(*(synth(k, jobs[k], sem, store) for k in batch))
        with open(mf, "w", encoding="utf-8") as f:
            json.dump(store, f, ensure_ascii=False)
        print(f"{book} {min(i + 60, len(todo))}/{len(todo)}", flush=True)
    aud = {k: store[k] for k in jobs if k in store}
    with open(os.path.join(APP, "data", f"audio-{book}.js"), "w", encoding="utf-8") as f:
        f.write("window.AUD=Object.assign(window.AUD||{}," + json.dumps(aud, ensure_ascii=False, separators=(",", ":")) + ");\n")
    print(book, "完成", len(aud), "缺", len([k for k in jobs if k not in store]), flush=True)


async def main():
    b = os.environ.get("BOOK", "4上")
    for book in (["4上", "4下", "5上", "5下", "6上", "6下"] if b == "all" else [b]):
        await one(book)


if __name__ == "__main__":
    asyncio.run(main())
