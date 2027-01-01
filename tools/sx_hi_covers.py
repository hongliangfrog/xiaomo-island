#!/usr/bin/env python3
"""四到六年级数学：单元封面图（从课本复刻的单元首页截一块）→ web/math/media/img/{BOOK}U{n}.webp，
并写 web/math/data/units-{BOOK}.js。截取范围在 CROPS 里（页面宽高的比例 x0, y0, x1, y1）。
用法：BOOK=4上 python3 tools/sx_hi_covers.py [--sheet]（--sheet 拼一张总览图看截得对不对）"""
import json
import os
import sys
import pymupdf
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sx_hi_books import BOOKS, G, ROOT, pdf_path  # noqa: E402

CROPS = {
    "4上": {3: (0.05, 0.76, 0.95, 0.975), 4: (0.03, 0.13, 0.97, 0.66), 5: (0.03, 0.165, 0.97, 0.53), 6: (0.03, 0.20, 0.97, 0.585),
           7: (0.02, 0.12, 0.98, 0.50), 9: (0.03, 0.15, 0.97, 0.95)},
    "4下": {9: (-0.03, 0.135, 0.97, 0.60)},
    "5上": {},
    "5下": {1: (-0.12, 0.645, 0.92, 0.93), 2: (-0.06, 0.29, 0.97, 0.60), 5: (-0.18, 0.16, 0.86, 0.36), 7: (-0.04, 0.35, 0.97, 0.63), 8: (-0.04, 0.17, 0.97, 0.46), 9: (-0.05, 0.16, 0.95, 0.62)},
    "6下": {3: (-0.12, 0.35, 0.88, 0.74), 4: (-0.08, 0.295, 0.94, 0.455)},
    "6上": {1: (-0.04, 0.15, 0.97, 0.47), 3: (-0.04, 0.17, 0.97, 0.47), 4: (-0.04, 0.16, 0.97, 0.52), 5: (-0.05, 0.262, 0.92, 0.63), 6: (-0.04, 0.15, 0.97, 0.41), 8: (-0.08, 0.16, 0.97, 0.53)},
}


def main(book):
    B = BOOKS[book]
    g, v = G[book[0]], book[1]
    src = os.path.join(ROOT, f"web/books/{g}年级{v}册/数学/img")
    out = os.path.join(ROOT, "web/math/media/img")
    os.makedirs(out, exist_ok=True)
    units, tiles = [], []
    doc = pymupdf.open(pdf_path(book))
    for u in B["units"]:
        name = f"{book}U{u['n']}.webp"
        c = None
        crop = CROPS.get(book, {}).get(u["n"]) or (0.03, 0.12, 0.97, 0.55)
        if not (crop and crop[0] < 0):   # crop 第一个数为负：强制用截图
            page = doc[u["page"] + B["of"] - 1]
            best = None
            for info in page.get_image_info(xrefs=True):
                if not info["xref"]:
                    continue
                x0, y0, x1, y1 = info["bbox"]
                area = (x1 - x0) * (y1 - y0)
                if best is None or area > best[0]:
                    best = (area, info["xref"])
            if best and best[0] > 0.06 * page.rect.width * page.rect.height:
                pix = pymupdf.Pixmap(doc, best[1])
                if pix.n - pix.alpha >= 4:
                    pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
                c = Image.frombytes("RGBA" if pix.alpha else "RGB", (pix.width, pix.height), pix.samples).convert("RGB")
        if c is None:
            im = Image.open(os.path.join(src, f"p{u['page'] + B['of']:03d}.webp")).convert("RGB")
            W, H = im.size
            x0, y0, x1, y1 = [abs(v) for v in crop]
            c = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
        c.thumbnail((900, 900))
        c.save(os.path.join(out, name), "WEBP", quality=82)
        tiles.append(c)
        units.append(dict(u, img=name))
    js = "window.MU=" + json.dumps({"vol": book, "offset": B["of"], "units": units}, ensure_ascii=False) + ";\n"
    open(os.path.join(ROOT, f"web/math/data/units-{book}.js"), "w", encoding="utf-8").write(js)
    print(book, "单元", len(units), "封面", len(tiles))
    if "--sheet" in sys.argv:
        tw = 360
        rows = [(t.resize((tw, int(t.height * tw / t.width)))) for t in tiles]
        sheet = Image.new("RGB", (tw * 3 + 20, sum(r.height for r in rows[::3]) + 400), "white")
        x = y = 0
        for i, r in enumerate(rows):
            sheet.paste(r, (x, y))
            x += tw + 10
            if i % 3 == 2:
                y += max(rr.height for rr in rows[i - 2:i + 1]) + 10
                x = 0
        code = book[0] + ("s" if book[1] == "上" else "x")
        p = os.path.join(ROOT, f".agents/tasks/hi-sx-{code}/tmp/cover_sheet.jpg")
        os.makedirs(os.path.dirname(p), exist_ok=True)
        sheet.save(p, quality=80)
        print(p)


if __name__ == "__main__":
    main(os.environ.get("BOOK", "4上"))
