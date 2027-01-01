"""大自然的声音（App 语文专题互动用）：照网页版 special.js 里 Nature 的 WebAudio 合成办法，用 numpy 合成，存成 mp3。
输出 android/app/src/main/assets/audio/nat/<名字>.mp3：breeze 微风、gale 狂风、rain 小雨、drip 雨滴敲屋顶、stream 小溪、river 河流、
sea 大海、bird 小鸟、cricket 蟋蟀/小虫、frog 青蛙、leaves 落叶、geese 大雁。
用法：tools/.venv/bin/python tools/android_nature.py"""
import os
import subprocess
import tempfile
import wave

import numpy as np
from scipy.signal import lfilter

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "android/app/src/main/assets/audio/nat")
rng = np.random.default_rng(20261105)


def biquad(kind, f, q):
    """RBJ 公式的二阶滤波器系数（和 WebAudio 的 BiquadFilter 一样）。"""
    w = 2 * np.pi * min(max(f, 20.0), SR * 0.45) / SR
    cw, sw = np.cos(w), np.sin(w)
    al = sw / (2 * q)
    if kind == "lowpass":
        b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]
    elif kind == "highpass":
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
    else:  # bandpass（峰值增益 0 dB）
        b = [al, 0.0, -al]
    a = [1 + al, -2 * cw, 1 - al]
    return np.array(b) / a[0], np.array(a) / a[0]


def bed(buf, sec, kind="lowpass", f=800, q=0.7, vol=0.3, lfo=0.0, depth=0.0, swell=0.0):
    """一层滤过的白噪声：截止频率可以被慢慢摇（lfo），音量可以一起一伏（swell）；0.4 秒淡入、0.6 秒淡出。"""
    n = int(sec * SR)
    x = rng.uniform(-1, 1, n)
    y = np.zeros(n)
    zi = np.zeros(2)
    blk = 256
    for s in range(0, n, blk):
        t = (s + blk / 2) / SR
        ff = f + (depth * np.sin(2 * np.pi * lfo * t) if lfo else 0)
        b, a = biquad(kind, ff, q)
        y[s:s + blk], zi = lfilter(b, a, x[s:s + blk], zi=zi)
    t = np.arange(n) / SR
    env = np.clip(np.minimum(t / 0.4, (sec - t) / 0.6), 0, 1) * vol
    if swell:
        env *= 0.5 + 0.5 * np.sin(2 * np.pi * swell * t)
    buf[:n] += y * env


def osc(kind, phase):
    if kind == "square":
        return np.sign(np.sin(phase))
    if kind == "sawtooth":
        return 2 * ((phase / (2 * np.pi)) % 1) - 1
    if kind == "triangle":
        return 2 * np.abs(2 * ((phase / (2 * np.pi)) % 1) - 1) - 1
    return np.sin(phase)


def blip(buf, t0, f, f2, dur, kind="sine", vol=0.15):
    """一个短音：频率从 f 指数滑到 f2，8 毫秒起音，然后指数衰减（和网页版 blip 一样）。"""
    s0 = int(t0 * SR)
    n = int((dur + 0.02) * SR)
    if s0 >= len(buf):
        return
    n = min(n, len(buf) - s0)
    t = np.arange(n) / SR
    fr = f * (f2 / f) ** np.clip(t / dur, 0, 1) if f2 else np.full(n, float(f))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    env = np.where(t < 0.008, t / 0.008 * vol, vol * (0.0005 / vol) ** np.clip((t - 0.008) / max(dur - 0.008, 1e-3), 0, 1))
    buf[s0:s0 + n] += osc(kind, ph) * env


def noise(buf, dur, f, q, vol, t0, kind="highpass", attack=0.03):
    """一小段沙沙声（落叶）：滤过的噪声，起音 attack 秒，再慢慢变小。"""
    s0 = int(t0 * SR)
    n = min(int(dur * SR), len(buf) - s0)
    if n <= 0:
        return
    b, a = biquad(kind, f, q)
    y = lfilter(b, a, rng.uniform(-1, 1, n))
    t = np.arange(n) / SR
    env = np.where(t < attack, t / attack, np.exp(-(t - attack) / max(dur / 3, 1e-3))) * vol
    buf[s0:s0 + n] += y * env


def make(kind, sec=3.0):
    R = rng.random
    buf = np.zeros(int((sec + 1.2) * SR))
    if kind == "breeze":
        bed(buf, sec, f=500, vol=0.22, lfo=0.3, depth=250)
    elif kind == "gale":
        bed(buf, sec, f=900, q=1.4, vol=0.5, lfo=0.8, depth=700); bed(buf, sec, "bandpass", f=300, vol=0.3)
    elif kind == "rain":
        bed(buf, sec, "highpass", f=3000, vol=0.05)
        for _ in range(int(sec * 14)):
            blip(buf, R() * sec, 1800 + R() * 2400, 600 + R() * 300, 0.05, "sine", 0.07 + R() * 0.08)
    elif kind == "drip":
        for i in range(int(sec * 3)):
            blip(buf, i / 3 + R() * 0.1, 900 + R() * 700, 1900 + R() * 600, 0.12, "sine", 0.2)
    elif kind == "stream":
        bed(buf, sec, "bandpass", f=1600, q=0.8, vol=0.28, lfo=7, depth=600)
        for _ in range(int(sec * 6)):
            blip(buf, R() * sec, 500 + R() * 500, 900 + R() * 600, 0.08, "sine", 0.05)
    elif kind == "river":
        bed(buf, sec, "bandpass", f=700, q=0.5, vol=0.35, lfo=2, depth=300)
    elif kind == "sea":
        bed(buf, sec + 1, f=600, vol=0.55, swell=0.22)
    elif kind == "bird":
        for i in range(int(sec * 3)):
            t, f = i / 3 + R() * 0.15, 2400 + R() * 1400
            blip(buf, t, f, f * 1.5, 0.09, "sine", 0.14); blip(buf, t + 0.1, f * 1.4, f * 0.9, 0.08, "sine", 0.12)
    elif kind == "cricket":
        for k in range(int(sec * 2)):
            for i in range(4):
                blip(buf, k * 0.5 + i * 0.045, 4400, None, 0.035, "sine", 0.1)
    elif kind == "frog":
        for k in range(int(sec * 1.2)):
            for i in range(3):
                blip(buf, k * 0.8 + i * 0.07, 190, 140, 0.06, "square", 0.08)
    elif kind == "leaves":
        for _ in range(int(sec * 5)):
            noise(buf, 0.12 + R() * 0.2, 3500 + R() * 2000, 0.6, 0.08 * 2.2, R() * sec)
    elif kind == "geese":
        for k in range(5):
            t = k * 0.55 + R() * 0.1
            blip(buf, t, 420, 360, 0.28, "sawtooth", 0.06); blip(buf, t, 840, 720, 0.28, "triangle", 0.04)
    # 三年级下册《海底世界》的海底听音器（网页版 special-下.js 里加的几种）
    elif kind == "bee":
        blip(buf, 0, 220, 230, sec, "sawtooth", 0.05); blip(buf, 0, 223, 215, sec, "sawtooth", 0.04)
    elif kind == "chirp":
        for i in range(int(sec * 4)):
            blip(buf, i / 4 + R() * 0.05, 3200, 4200, 0.06, "sine", 0.14)
    elif kind == "woof":
        for k in range(4):
            blip(buf, k * 0.6, 520, 260, 0.18, "sawtooth", 0.12); noise(buf, 0.15, 900, 1, 0.15, k * 0.6, "lowpass")
    elif kind == "snore":
        for k in range(2):
            bed(buf, 1.4, f=220 + k * 30, q=4, vol=0.4, lfo=18, depth=80)
    # 去掉尾巴上的静音，统一响度（峰值 0.85）
    nz = np.nonzero(np.abs(buf) > 1e-4)[0]
    buf = buf[: (nz[-1] + int(0.15 * SR)) if len(nz) else len(buf)]
    peak = np.max(np.abs(buf)) or 1
    return buf / peak * 0.85


def save_mp3(x, path):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        tmp = f.name
    with wave.open(tmp, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-b:a", "64k", path], check=True)
    os.remove(tmp)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    import sys
    kinds = sys.argv[1:] or ["breeze", "gale", "rain", "drip", "stream", "river", "sea", "bird", "cricket", "frog", "leaves", "geese", "bee", "chirp", "woof", "snore"]
    for k in kinds:
        x = make(k)
        save_mp3(x, os.path.join(OUT, k + ".mp3"))
        print(f"{k:8s} {len(x) / SR:.1f}s  {os.path.getsize(os.path.join(OUT, k + '.mp3')) // 1024} KB")
