#!/usr/bin/env python3
"""四到六年级语文：每课插图、单元导语图（PDF 内嵌图片）→ web/chinese/media/img/{BOOK}L01_p002_123.webp + tools/chinese/images-{BOOK}.json
用法：BOOK=4上 flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/yw_hi_images.py（做过的跳过）"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "chinese"))
import pymupdf  # noqa: E402
from PIL import Image  # noqa: E402
import books_hi  # noqa: E402
from images import pix_to_pil  # noqa: E402

BOOK = os.environ.get("BOOK", "4上")
OUT = os.path.join(HERE, "..", "web/chinese", "media", "img")


def main():
    C = books_hi.load(BOOK)
    doc = pymupdf.open(books_hi.pdf_of(BOOK))
    pages = {}
    for (n, u, t, b0, b1, s, k) in C["lessons"]:
        for bp in range(b0, b1 + 1):
            pages.setdefault(bp, f"L{n:02d}")
    for U in C["units"]:
        pages[U["page"]] = f"U{U['n']}"
        for kind, title, p in U["extra"]:
            if kind in ("综合性学习", "快乐读书吧"):
                pages.setdefault(p, f"X{U['n']}")
    manifest = {}
    for bp, key in sorted(pages.items()):
        pg = doc[bp + 4]
        W, H = pg.rect.width, pg.rect.height
        smasks = {x[0]: x[1] for x in pg.get_images(full=True)}
        seen = set()
        for info in pg.get_image_info(xrefs=True):
            xref = info["xref"]
            if not xref or xref in seen:
                continue
            seen.add(xref)
            x0, y0, x1, y1 = info["bbox"]
            if (x1 - x0) * (y1 - y0) < 0.04 * W * H or info["width"] < 200:
                continue
            name = f"{BOOK}{key}_p{bp:03d}_{xref}.webp"
            path = os.path.join(OUT, name)
            if not os.path.exists(path):
                try:
                    im = pix_to_pil(doc, xref, smasks.get(xref, 0))
                except Exception as e:  # noqa: BLE001
                    print("skip", bp, xref, e, file=sys.stderr)
                    continue
                if im.width > 1400:
                    im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
                im.save(path, "WEBP", quality=82, method=5)
                w, h, a = im.width, im.height, im.mode == "RGBA"
            else:
                with Image.open(path) as im:
                    w, h, a = im.width, im.height, im.mode == "RGBA"
            manifest.setdefault(key, []).append(dict(file=name, page=bp, w=w, h=h, alpha=a,
                                                     bbox=[round(x0 / W, 3), round(y0 / H, 3), round(x1 / W, 3), round(y1 / H, 3)]))
    with open(os.path.join(HERE, "chinese", f"images-{BOOK}.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print(BOOK, "图片", sum(len(v) for v in manifest.values()), {k: len(v) for k, v in manifest.items()})


if __name__ == "__main__":
    main()
