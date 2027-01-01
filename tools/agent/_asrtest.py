"""用 edge-tts 合成几句话，再用 SenseVoice 识别，看准确率和速度"""
import asyncio
import glob
import os
import subprocess
import time

import edge_tts
import numpy as np
import sherpa_onnx

HERE = os.path.dirname(os.path.abspath(__file__))
M = glob.glob(os.path.join(HERE, "models", "sherpa-onnx-sense-voice-*"))[0]
print(os.listdir(M))
R = {l: sherpa_onnx.OfflineRecognizer.from_sense_voice(model=os.path.join(M, "model.int8.onnx"), tokens=os.path.join(M, "tokens.txt"), use_itn=True, num_threads=4, language=l) for l in ("zh", "en")}
SAMPLES = [("Hello, I'm Mike. What's your name?", "en-US-AnaNeural"), ("I have a red pencil.", "en-US-AnaNeural"),
           ("小墨老师，为什么一分钟是六十秒？", "zh-CN-XiaoyiNeural"), ("三百六十八加二百五十七等于六百二十五", "zh-CN-XiaoxiaoNeural")]


async def tts(t, v):
    b = bytearray()
    async for ch in edge_tts.Communicate(t, v, proxy="http://127.0.0.1:7897").stream():
        if ch["type"] == "audio":
            b += ch["data"]
    return bytes(b)


for text, v in SAMPLES:
    mp3 = asyncio.run(tts(text, v))
    t0 = time.time()
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"], input=mp3, capture_output=True, check=True).stdout
    a = np.concatenate([np.zeros(8000, np.float32), np.frombuffer(pcm, dtype=np.float32), np.zeros(4000, np.float32)])
    rec = R["en" if v.startswith("en") else "zh"]
    s = rec.create_stream(); s.accept_waveform(16000, a); rec.decode_stream(s)
    r = s.result
    print(f"{time.time() - t0:.2f}s 音频 {len(a) / 16000:.1f}s | 原文: {text} | 识别: {r.text} | lang={getattr(r, 'lang', '?')}")
