#!/usr/bin/env python3
"""把霞鹜文楷裁成只含本应用用到的字（woff2），并报告缺字"""
import glob
import os
import re

from fontTools import subset
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(HERE, "..", "..", "web/chinese"))
V = os.path.join(HERE, "..", "vendor")

text = ""
ROOTD = os.path.abspath(os.path.join(APP, "..", ".."))
FILES = glob.glob(os.path.join(ROOTD, "*.html")) + glob.glob(os.path.join(ROOTD, "web/shared", "agent", "*.js"))   # 首页、学习报告、小墨老师
for d in ("web/chinese", "web/math", "web/english", "web/shared"):
    FILES += glob.glob(os.path.join(ROOTD, d, "*.html")) + glob.glob(os.path.join(ROOTD, d, "js", "*.js")) + glob.glob(os.path.join(ROOTD, d, "data", "*.js")) + glob.glob(os.path.join(ROOTD, d, "*.js"))
FILES = [f for f in FILES if "/hz/" not in f and not f.endswith("audio.js") and "vendor" not in f]
for f in FILES:
    text += open(f, encoding="utf-8").read()
# 常用 ASCII、拼音、标点
text += "".join(chr(c) for c in range(32, 127)) + "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜ，。！？；：、“”‘’（）《》〔〕…—·①②③④⑤⑥⑦⑧⑨⑩★☆✓✕›"
chars = sorted(set(c for c in text if ord(c) >= 32 and not (0x1F000 <= ord(c) <= 0x1FFFF) and not (0xFE00 <= ord(c) <= 0xFE0F)))
os.makedirs(os.path.join(ROOTD, "web/shared", "fonts"), exist_ok=True)
for src, dst in (("LXGWWenKai-Regular.ttf", "wenkai.woff2"), ("LXGWWenKai-Medium.ttf", "wenkai-m.woff2")):
    font = TTFont(os.path.join(V, src))
    cmap = font.getBestCmap()
    miss = [c for c in chars if ord(c) not in cmap and not c.isspace()]
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    sub = subset.Subsetter(opts)
    sub.populate(text="".join(chars))
    sub.subset(font)
    out = os.path.join(ROOTD, "web/shared", "fonts", dst)
    font.flavor = "woff2"
    font.save(out)
    print(dst, len(chars), "字", round(os.path.getsize(out) / 1e6, 2), "MB", "缺字:", "".join(miss)[:80])
