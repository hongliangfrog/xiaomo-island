#!/usr/bin/env python3
"""提取每课插图（PDF 内嵌图片，带透明通道），输出 webp + 清单 images.json"""
import json
import os
import sys

import pymupdf
from PIL import Image

from extract import LESSONS, OFFSET, PDF, UNITS, VOL

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "web/chinese", "media", "img")


def pix_to_pil(doc, xref, smask):
    pix = pymupdf.Pixmap(doc, xref)
    if smask:
        try:
            mask = pymupdf.Pixmap(doc, smask)
            pix = pymupdf.Pixmap(pix, mask)
        except Exception:
            pass
    if pix.n - pix.alpha >= 4:  # CMYK
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    mode = "RGBA" if pix.alpha else "RGB"
    return Image.frombytes(mode, (pix.width, pix.height), pix.samples)


def main():
    os.makedirs(OUT, exist_ok=True)
    doc = pymupdf.open(PDF)
    manifest = {}
    pages = {}
    for (n, u, t, b0, b1, s) in LESSONS:
        for bp in range(b0, b1 + 1):
            pages[bp] = f"L{n:02d}"
    for U in UNITS:
        pages[U["page"]] = f"U{U['n']}"
    for bp, key in sorted(pages.items()):
        page = doc[bp + OFFSET - 1]
        W, H = page.rect.width, page.rect.height
        smasks = {x[0]: x[1] for x in page.get_images(full=True)}
        seen = set()
        for info in page.get_image_info(xrefs=True):
            xref = info["xref"]
            if not xref or xref in seen:
                continue
            seen.add(xref)
            x0, y0, x1, y1 = info["bbox"]
            bw, bh = x1 - x0, y1 - y0
            if bw * bh < 0.04 * W * H or info["width"] < 200:
                continue
            try:
                im = pix_to_pil(doc, xref, smasks.get(xref, 0))
            except Exception as e:
                print("skip", bp, xref, e, file=sys.stderr)
                continue
            if im.width > 1400:
                im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
            name = f"{ {'下': 'X', '新上': 'N'}.get(VOL, '') }{key}_p{bp:03d}_{xref}.webp"
            im.save(os.path.join(OUT, name), "WEBP", quality=82, method=5)
            manifest.setdefault(key, []).append(dict(
                file=name, page=bp, w=im.width, h=im.height, alpha=im.mode == "RGBA",
                bbox=[round(x0 / W, 3), round(y0 / H, 3), round(x1 / W, 3), round(y1 / H, 3)]))
    with open(os.path.join(HERE, f"images-{VOL}.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in manifest.items()})


if __name__ == "__main__":
    main()
