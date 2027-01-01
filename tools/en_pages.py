#!/usr/bin/env python3
"""PEP 英语：逐页抽取英文文本块（带位置、字号），识别栏目标题 -> tools/en_pages-{上,下}.json"""
import glob
import json
import os
import re
import sys

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
OFF = 5
SECTIONS = ["Let's talk", "Let's play", "Let's learn", "Let's do", "Let's chant", "Letters and sounds", "Let's spell",
            "Start to read", "Let's check", "Let's sing", "Story time", "Let's wrap it up", "Read aloud", "Find and say",
            "Look and match", "Listen and do", "Listen, repeat and chant", "Listen, point and repeat", "Read and match",
            "Let's find out", "Look, listen and repeat", "Listen and number", "Read, listen and number", "Listen and write",
            "Read, listen and circle", "Look, match and say", "Listen and tick", "Look and say", "Ask and answer",
            "Read and tick", "Draw and say", "Look and colour", "Make and say"]


def norm(t):
    t = t.replace("\u2019", "'").replace("\u2018", "'").replace("\u201b", "'").replace("\u2032", "'")
    t = t.replace("\ufb01", "fi").replace("\ufb02", "fl").replace("ﬁ ", "fi").replace("\u00a0", " ")
    t = re.sub(r"[ \t]+", " ", t)
    return t.strip()


def page_blocks(page):
    W, H = page.rect.width, page.rect.height
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b.get("type") != 0:
            continue
        lines = []
        size = 0
        fonts = set()
        for l in b["lines"]:
            if abs(l["dir"][0] - 1) > 0.05:
                continue
            txt = "".join(s["text"] for s in l["spans"])
            if txt.strip():
                lines.append(norm(txt))
                for s in l["spans"]:
                    if s["text"].strip():
                        size = max(size, s["size"])
                        fonts.add(s["font"].split("+")[-1][:18])
        text = norm(" ".join(lines))
        if not text or not re.search(r"[A-Za-z]", text):
            continue
        x0, y0, x1, y1 = b["bbox"]
        out.append(dict(t=text, bb=[round(x0 / W, 4), round(y0 / H, 4), round(x1 / W, 4), round(y1 / H, 4)],
                        sz=round(size, 1), f=sorted(fonts)))
    return out


def main():
    for vol in ("上", "下"):
        pdf = glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/英语/PEP（三年级起点）/*{vol}册.pdf"))[0]
        doc = pymupdf.open(pdf)
        pages = []
        for i, page in enumerate(doc):
            blocks = page_blocks(page)
            secs = []
            for b in blocks:
                for s in SECTIONS:
                    if b["t"].lower().startswith(s.lower()) and len(b["t"]) <= len(s) + 3:
                        secs.append(s)
            pages.append(dict(pdf=i + 1, book=i + 1 - OFF, secs=secs, blocks=blocks))
        json.dump(pages, open(os.path.join(HERE, f"en_pages-{vol}.json"), "w", encoding="utf-8"), ensure_ascii=False)
        if "-v" in sys.argv:
            for p in pages[:]:
                if p["book"] in (4, 5, 8, 9, 10, 11) and vol == "上":
                    print(f"--- {vol} p{p['book']} secs={p['secs']}")
                    for b in p["blocks"]:
                        print(f"   {b['bb'][0]:.2f},{b['bb'][1]:.2f} sz{b['sz']:>4} {b['f'][:2]} | {b['t'][:70]}")
        print(vol, "pages", len(pages), "with sections", sum(1 for p in pages if p["secs"]))


if __name__ == "__main__":
    main()
