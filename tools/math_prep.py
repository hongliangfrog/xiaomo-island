#!/usr/bin/env python3
"""数学书：算页码偏移，提取各单元首页插图 -> web/math/data/units-{上,下}.js"""
import collections
import glob
import json
import os

import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "web/math")
UNITS = {
    "上": [(1, "时、分、秒", 2, "🕒"), (2, "万以内的加法和减法（一）", 11, "➕"), (3, "测量", 21, "📏"), (4, "万以内的加法和减法（二）", 36, "🧮"),
           (5, "倍的认识", 50, "✖️"), (6, "多位数乘一位数", 56, "🔢"), (7, "长方形和正方形", 79, "⬛"), (8, "分数的初步认识", 89, "🍕"),
           (9, "数学广角——集合", 104, "⭕"), (10, "总复习", 108, "🏆")],
    "下": [(1, "位置与方向（一）", 2, "🧭"), (2, "除数是一位数的除法", 11, "➗"), (3, "复式统计表", 34, "📊"), (4, "两位数乘两位数", 38, "🔢"),
           (5, "面积", 54, "🟩"), (6, "年、月、日", 70, "📅"), (7, "小数的初步认识", 84, "🔟"), (8, "数学广角——搭配（二）", 94, "👕"),
           (9, "总复习", 101, "🏆")],
    # 2024 新版（孩子现在用的课本）；综合与实践"曹冲称象的故事""数字编码"放在前一个单元里
    "上新": [(1, "观察物体", 1, "🧊"), (2, "混合运算", 6, "🧮"), (3, "毫米、分米和千米", 20, "📏"), (4, "多位数乘一位数", 39, "🔢"),
            (5, "线和角", 61, "📐"), (6, "分数的初步认识", 73, "🍕"), (7, "复习与关联", 92, "🏆")],
}
# 单元封面从课本页里截取的区域（页面宽高的比例：x0, y0, x1, y1）
CROP = {("上新", 2): (0.173, 0.537, 0.845, 0.765), ("上新", 3): (0.058, 0.597, 0.622, 0.727), ("上新", 7): (0.069, 0.497, 0.922, 0.912)}


def offset_of(doc):
    cnt = collections.Counter()
    for i, page in enumerate(doc):
        H = page.rect.height
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    t = s["text"].strip()
                    if t.isdigit() and s["bbox"][1] > H * 0.9 and len(t) <= 3:
                        cnt[i + 1 - int(t)] += 1
    return cnt.most_common(1)[0][0]


def main():
    os.makedirs(os.path.join(APP, "media", "img"), exist_ok=True)
    os.makedirs(os.path.join(APP, "data"), exist_ok=True)
    import sys
    for vol, units in UNITS.items():
        if len(sys.argv) > 1 and vol not in sys.argv[1:]:
            continue
        pdf = os.path.join(ROOT, "textbooks/new", "数学三年级上册（人教版2024）.pdf") if vol == "上新" else glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/数学/*{vol}册.pdf"))[0]
        doc = pymupdf.open(pdf)
        off = offset_of(doc)
        out = []
        for n, title, bp, ico in units:
            page = doc[bp + off - 1]
            best = None
            for info in page.get_image_info(xrefs=True):
                if not info["xref"]:
                    continue
                x0, y0, x1, y1 = info["bbox"]
                area = (x1 - x0) * (y1 - y0)
                if best is None or area > best[0]:
                    best = (area, info["xref"])
            img = None
            if best:
                try:
                    pix = pymupdf.Pixmap(doc, best[1])
                    if pix.n - pix.alpha >= 4:
                        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
                    im = Image.frombytes("RGBA" if pix.alpha else "RGB", (pix.width, pix.height), pix.samples)
                    im.thumbnail((900, 900))
                    img = f"{vol}U{n}.webp"
                    im.save(os.path.join(APP, "media", "img", img), "WEBP", quality=82)
                except Exception as e:  # noqa
                    print("img fail", vol, n, e)
            if (vol, n) in CROP:   # 新版有的单元首页没有大插图（或只是色条），就从课本页里截一块当封面
                fx0, fy0, fx1, fy1 = CROP[(vol, n)]
                r = page.rect
                clip = pymupdf.Rect(r.x0 + fx0 * r.width, r.y0 + fy0 * r.height, r.x0 + fx1 * r.width, r.y0 + fy1 * r.height)
                pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
                im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                im.thumbnail((900, 900))
                img = f"{vol}U{n}.webp"
                im.save(os.path.join(APP, "media", "img", img), "WEBP", quality=82)
            out.append(dict(n=n, title=title, page=bp, ico=ico, img=img))
        with open(os.path.join(APP, "data", f"units-{vol}.js"), "w", encoding="utf-8") as f:
            f.write(f"window.MU={json.dumps(dict(vol=vol, offset=off, units=out), ensure_ascii=False)};\n")
        print(vol, "偏移", off, [u["img"] for u in out])


if __name__ == "__main__":
    main()
