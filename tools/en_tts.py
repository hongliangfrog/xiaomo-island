#!/usr/bin/env python3
"""英语岛语音：按 en_tts_jobs.json 合成（edge-tts，支持音高；多人齐声用 ffmpeg 混音），已有的跳过。
输出 web/english/media/audio/<key>.mp3、web/english/data/audio.js：AUD[key] = [时长ms, [[开始ms, 字起点, 字终点], ...]]
需要代理时先设 HTTPS_PROXY。
"""
import asyncio
import glob
import json
import os
import subprocess
import sys
import tempfile

import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(HERE), "web/english")
OUT = os.path.join(APP, "media", "audio")
STORE = os.path.join(HERE, "en_tts_marks.json")
PROXY = os.environ.get("HTTPS_PROXY")


def align(text, words):
    """把 WordBoundary 的词对回原文位置"""
    res, cur, low = [], 0, text.lower()
    for off, _dur, w in words:
        i = low.find(w.lower(), cur)
        if i < 0:
            continue
        res.append([off, i, i + len(w)])
        cur = i + len(w)
    return res


async def tts(text, voice, pitch, rate, path):
    for attempt in range(4):
        try:
            c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary", proxy=PROXY)
            data, words = bytearray(), []
            async for ch in c.stream():
                if ch["type"] == "audio":
                    data += ch["data"]
                elif ch["type"] == "WordBoundary":
                    words.append((ch["offset"] // 10000, ch["duration"] // 10000, ch["text"]))
            if not data:
                raise RuntimeError("empty audio")
            with open(path, "wb") as f:
                f.write(data)
            return words, round(len(data) * 8 / 48)
        except Exception as e:  # noqa: BLE001
            await asyncio.sleep(2 + attempt * 3)
            if attempt == 3:
                raise e


async def synth(k, job, sem, store):
    path = os.path.join(OUT, k + ".mp3")
    if os.path.exists(path) and k in store:
        return
    async with sem:
        try:
            if "chorus" in job:
                with tempfile.TemporaryDirectory() as td:
                    parts, words = [], None
                    for n, (v, p, r) in enumerate(job["chorus"]):
                        fp = os.path.join(td, f"{n}.mp3")
                        w, _ = await tts(job["text"], v, p, r, fp)
                        words = words or w
                        parts.append(fp)
                    cmd = ["ffmpeg", "-y", "-loglevel", "error"] + sum([["-i", p] for p in parts], []) + \
                        ["-filter_complex", f"amix=inputs={len(parts)}:duration=longest:normalize=0,volume=0.75", "-ac", "1", "-ar", "24000", "-b:a", "48k", path]
                    subprocess.run(cmd, check=True)
                    dur = round(os.path.getsize(path) * 8 / 48)
            else:
                words, dur = await tts(job["text"], job["voice"], job["pitch"], job["rate"], path)
            store[k] = [dur, align(job["text"], words)]
        except Exception as e:  # noqa: BLE001
            print("FAIL", k, job["text"][:30], e, file=sys.stderr, flush=True)


async def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = {}
    for jf in ("en_tts_jobs.json", "en_wy_tts_jobs.json"):   # PEP + 外研社新版
        if os.path.exists(os.path.join(HERE, jf)):
            jobs.update(json.load(open(os.path.join(HERE, jf), encoding="utf-8")))
    store = json.load(open(STORE, encoding="utf-8")) if os.path.exists(STORE) else {}
    todo = [k for k in jobs if not (k in store and os.path.exists(os.path.join(OUT, k + ".mp3")))]
    print("总数", len(jobs), "待合成", len(todo), flush=True)
    sem = asyncio.Semaphore(6)
    for i in range(0, len(todo), 60):
        await asyncio.gather(*(synth(k, jobs[k], sem, store) for k in todo[i:i + 60]))
        json.dump(store, open(STORE, "w", encoding="utf-8"), ensure_ascii=False)
        print(f"{min(i + 60, len(todo))}/{len(todo)}", flush=True)
    aud = {k: store[k] for k in jobs if k in store}
    # 旧的单词/句子录音（没有记时长的）按 48kbps 估算时长
    for fp in glob.glob(os.path.join(OUT, "*.mp3")):
        k = os.path.basename(fp)[:-4]
        aud.setdefault(k, [round(os.path.getsize(fp) * 8 / 48), []])
    with open(os.path.join(APP, "data", "audio.js"), "w", encoding="utf-8") as f:
        f.write("window.AUD=" + json.dumps(aud, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("完成", len(aud), "缺", len([k for k in jobs if k not in store]), flush=True)


if __name__ == "__main__":
    asyncio.run(main())
