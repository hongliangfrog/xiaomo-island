#!/usr/bin/env python3
"""按 tts_jobs.json 批量合成语音（edge-tts），已存在的跳过。
输出: web/chinese/media/audio/<key>.mp3 和 web/chinese/data/audio.js
AUD[key] = [时长ms, [[开始ms, 字起点, 字终点], ...]]  （字位置相对去掉换行后的朗读文本）
"""
import asyncio
import json
import os
import sys

import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(HERE, "..", "..", "web/chinese"))
OUT = os.path.join(APP, "media", "audio")
MARKS = os.path.join(HERE, "tts_marks.json")


def align(text, words):
    """把 TTS 词边界对齐到原文字位置"""
    res, cur = [], 0
    for ms, dur, w in words:
        w = w.strip()
        if not w:
            continue
        i = text.find(w, cur)
        if i < 0 or i - cur > 12:
            # 数字等被改写过：退而用逐字匹配第一个字
            i = text.find(w[0], cur)
            if i < 0 or i - cur > 12:
                continue
            res.append([ms, i, i + 1])
            cur = i + 1
            continue
        res.append([ms, i, i + len(w)])
        cur = i + len(w)
    return res


async def synth(key, job, sem, store):
    path = os.path.join(OUT, key + ".mp3")
    if os.path.exists(path) and key in store:
        return
    async with sem:
        for attempt in range(4):
            try:
                c = edge_tts.Communicate(job["text"], job["voice"], rate=job["rate"],
                                         boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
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
                dur = round(len(data) * 8 / 48)  # 48kbps CBR
                marks = align(job["text"], words) if job.get("marks") else []
                store[key] = [dur, marks]
                return
            except Exception as e:
                await asyncio.sleep(2 + attempt * 3)
                if attempt == 3:
                    print("FAIL", key, job["text"][:20], e, file=sys.stderr, flush=True)


async def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = {}
    import glob
    for jf in sorted(glob.glob(os.path.join(HERE, "tts_jobs-*.json"))):
        jobs.update(json.load(open(jf, encoding="utf-8")))
    store = json.load(open(MARKS, encoding="utf-8")) if os.path.exists(MARKS) else {}
    sem = asyncio.Semaphore(6)
    keys = list(jobs)
    todo = [k for k in keys if not (k in store and os.path.exists(os.path.join(OUT, k + ".mp3")))]
    print("总数", len(keys), "待合成", len(todo), flush=True)
    for i in range(0, len(todo), 60):
        batch = todo[i:i + 60]
        await asyncio.gather(*(synth(k, jobs[k], sem, store) for k in batch))
        with open(MARKS, "w", encoding="utf-8") as f:
            json.dump(store, f, ensure_ascii=False)
        print(f"{min(i + 60, len(todo))}/{len(todo)}", flush=True)
    aud = {k: store[k] for k in keys if k in store}
    with open(os.path.join(APP, "data", "audio.js"), "w", encoding="utf-8") as f:
        f.write("window.AUD=" + json.dumps(aud, ensure_ascii=False, separators=(",", ":")) + ";\n")
    missing = [k for k in keys if k not in store]
    print("完成", len(aud), "缺", len(missing), flush=True)


if __name__ == "__main__":
    asyncio.run(main())
