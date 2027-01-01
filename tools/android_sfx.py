"""生成小游戏音效（短、轻、不刺耳）-> android/app/src/main/res/raw/sfx_*.wav
用法：python tools/android_sfx.py
"""
import math
import os
import random
import struct
import wave

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "android", "app", "src", "main", "res", "raw")


def save(name, xs, vol=0.6):
    os.makedirs(OUT, exist_ok=True)
    peak = max(1e-6, max(abs(x) for x in xs))
    with wave.open(os.path.join(OUT, f"sfx_{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(x / peak * vol * 32767)) for x in xs))


def env(i, n, attack=0.01, decay=6.0):
    t = i / SR
    a = min(1.0, t / attack) if attack > 0 else 1.0
    return a * math.exp(-decay * t / (n / SR))


def tone(freqs, dur, decay=6.0, attack=0.005, sweep=None):
    n = int(SR * dur)
    out, ph = [], [0.0] * len(freqs)
    for i in range(n):
        k = i / n
        x = 0.0
        for j, f in enumerate(freqs):
            ff = f if sweep is None else f + (sweep[j] - f) * k
            ph[j] += 2 * math.pi * ff / SR
            x += math.sin(ph[j]) / (j + 1)
        out.append(x * env(i, n, attack, decay))
    return out


def noise(dur, shape, lp=0.15):
    n = int(SR * dur)
    y, out = 0.0, []
    for i in range(n):
        y += lp * (random.uniform(-1, 1) - y)   # 简单低通，声音更柔和
        out.append(y * shape(i / n))
    return out


random.seed(7)
save("pop", tone([880], 0.09, 5, sweep=[300]), 0.55)
save("ding", tone([1318.5, 1975.5, 2637], 0.45, 5), 0.5)
save("buzz", tone([233, 349], 0.22, 4, attack=0.01, sweep=[196, 330]), 0.35)
save("whoosh", noise(0.5, lambda k: math.sin(math.pi * k) ** 2, 0.08), 0.5)
save("flip", noise(0.05, lambda k: 1 - k, 0.5) + tone([620], 0.04, 8), 0.4)
save("click", tone([1500], 0.025, 8), 0.35)
save("star", tone([1568, 2093], 0.12, 3, sweep=[2093, 3136]) + tone([3136, 4186], 0.2, 6), 0.45)
win = []
for f in (523.25, 659.25, 783.99, 1046.5):
    win += tone([f, f * 2], 0.13, 3)
win += tone([1046.5, 1318.5, 1568], 0.6, 4)
save("win", win, 0.5)
print("ok:", sorted(os.listdir(OUT)))
