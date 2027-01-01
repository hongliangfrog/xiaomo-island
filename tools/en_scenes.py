#!/usr/bin/env python3
"""PEP 英语：把课本每一页按栏目切成"场景"（页面区域 + 文字气泡），供英语岛逐栏目复刻和对话动画使用。
输出 tools/en_scenes-{上,下}.json：
  [{u, secs:[{id, name, kind, part, shots:[{p, top, bottom, items:[{t, k, bb:[x0,y0,x1,y1]}]}]}]}]
  bb 是整页比例坐标；被图片盖住、看不见的文字已剔除（去字前后像素对比）。
"""
import glob
import json
import os
import re
import sys

import numpy as np
import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from en_struct import UNITS, OFF, page_lines  # noqa: E402

ROOT = os.path.dirname(HERE)
KIND = [("Let's talk", "talk"), ("Story time", "story"), ("Let's learn", "learn"), ("Let's do", "do"), ("Let's chant", "chant"),
        ("Let's sing", "sing"), ("Letters and sounds", "letters"), ("Let's spell", "spell"), ("Start to read", "read"), ("Let's check", "check"),
        ("Recycle", "recycle")]


def kind_of(name):
    for k, v in KIND:
        if name.startswith(k):
            return v
    return "play"


def visible(doc, pno, lines, dpi=60):
    """去掉全部文字再渲染：像素没变化的行就是看不见的（被图片盖住）"""
    pg = doc[pno]
    W, H = pg.rect.width, pg.rect.height
    A = pg.get_pixmap(dpi=dpi)
    nd = pymupdf.open()
    nd.insert_pdf(doc, from_page=pno, to_page=pno)
    p2 = nd[0]
    for l in lines:
        p2.add_redact_annot(pymupdf.Rect(l["x0"] * W, l["y0"] * H, l["x1"] * W, l["y1"] * H))
    p2.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    B = p2.get_pixmap(dpi=dpi)
    a = np.frombuffer(A.samples, np.uint8).reshape(A.h, A.w, A.n)[..., :3].astype(int)
    b = np.frombuffer(B.samples, np.uint8).reshape(B.h, B.w, B.n)[..., :3].astype(int)
    out = []
    for l in lines:
        x0, y0, x1, y1 = int(l["x0"] * A.w), int(l["y0"] * A.h), int(l["x1"] * A.w) + 1, int(l["y1"] * A.h) + 1
        d = np.abs(a[y0:y1, x0:x1] - b[y0:y1, x0:x1]).sum(-1)
        out.append(d.size > 0 and (d > 60).mean() >= 0.03)
    return out


def bubbles(lines, per_line=False, split_long=True):
    """竖直方向一行接一行、水平方向重叠的行拼成一个气泡（行框常常上下交叠，所以允许负间距）。
    歌谣（per_line）和 4 行以上的大段文字按行拆开，方便逐行跟读。"""
    # 同一行里首尾相接的几段（PDF 常把一行拆成几段）先接成一行
    segs = sorted((dict(l) for l in lines), key=lambda l: (round(l["y0"], 2), l["x0"]))
    ls = []
    for l in segs:
        p = ls[-1] if ls else None
        gap = l["x0"] - p["x1"] if p else 9
        if p and p["k"] == l["k"] and abs(p["y0"] - l["y0"]) < 0.25 * (p["y1"] - p["y0"]) and -0.004 <= gap < (0.015 if re.match(r"[!?.,]", l["t"]) else 0.003):
            p["t"] = p["t"] + ("" if re.match(r"[!?.,]", l["t"]) else " ") + l["t"]
            p["x1"], p["y1"] = max(p["x1"], l["x1"]), max(p["y1"], l["y1"])
        else:
            ls.append(l)
    ls.sort(key=lambda l: (l["y0"], l["x0"]))
    groups = []
    for l in ls:
        best = None
        for g in groups:
            last = g[-1]
            hgt = last["y1"] - last["y0"]
            dy = l["y0"] - last["y0"]
            ov = min(l["x1"], last["x1"]) - max(l["x0"], last["x0"])
            if l["k"] == last["k"] and abs(l["sz"] - last["sz"]) < 1.5 and 0.45 * hgt <= dy <= 1.4 * hgt and ov > 0.35 * min(l["x1"] - l["x0"], last["x1"] - last["x0"]):
                if best is None or dy < best[0]:
                    best = (dy, g)
        if best:
            best[1].append(l)
        else:
            groups.append([l])
    groups = [[x] for g in groups for x in g] if per_line else [gg for g in groups for gg in ([[x] for x in g] if split_long and len(g) >= 4 else [g])]
    out = []
    for g in groups:
        t = " ".join(x["t"] for x in g)
        t = re.sub(r"\s+", " ", t).strip()
        t = re.sub(r"(\w)- (\w)", r"\1\2", t)
        bb = [min(x["x0"] for x in g), min(x["y0"] for x in g), max(x["x1"] for x in g), max(x["y1"] for x in g)]
        out.append(dict(t=t, k=g[0]["k"], bb=[round(v, 4) for v in bb], n=len(g)))
    # 半句（没有句末标点）+ 正下方小写开头的下一行：接成一句（如 "Open your" / "pencil box."）
    out.sort(key=lambda b: (b["bb"][1], b["bb"][0]))
    i = 0
    while i < len(out):
        a = out[i]
        open_end = len(a["t"].split()) >= 2 and re.search(r"\b(a|an|the|your|my|some|like|is|are|have|has|of|to|and|at|in|on)$", a["t"], re.I)
        if not re.search(r"[.!?…]$", a["t"]) and (open_end or re.match(r"[A-Z]", a["t"])):
            h = a["bb"][3] - a["bb"][1]
            for j in range(i + 1, len(out)):
                b = out[j]
                if b["k"] == a["k"] and re.match(r"[a-z]", b["t"]) and (open_end or re.search(r"[.!?]$", b["t"])) and \
                        0 < b["bb"][1] - a["bb"][1] < 1.6 * h and min(a["bb"][2], b["bb"][2]) > max(a["bb"][0], b["bb"][0]):
                    a["t"] = a["t"] + " " + b["t"]
                    a["bb"] = [min(a["bb"][0], b["bb"][0]), a["bb"][1], max(a["bb"][2], b["bb"][2]), max(a["bb"][3], b["bb"][3])]
                    del out[j]
                    break
        i += 1
    # 同样的字、位置又重叠的，只留一个
    keep = []
    for b in out:
        if any(b["t"] == c["t"] and min(b["bb"][2], c["bb"][2]) > max(b["bb"][0], c["bb"][0]) and min(b["bb"][3], c["bb"][3]) > max(b["bb"][1], c["bb"][1]) for c in keep):
            continue
        keep.append(b)
    return reading_order(keep)


def reading_order(items):
    """先按行（竖直位置相近的算一行），行内从左到右"""
    rows = []
    for it in sorted(items, key=lambda i: i["bb"][1]):
        cy = (it["bb"][1] + it["bb"][3]) / 2
        for r in rows:
            if abs(r[0] - cy) < 0.018:
                r[1].append(it)
                break
        else:
            rows.append([cy, [it]])
    return [it for _, r in rows for it in sorted(r, key=lambda i: i["bb"][0])]


def main():
    for vol in ("上", "下"):
        pdf = glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/英语/PEP（三年级起点）/*{vol}册.pdf"))[0]
        doc = pymupdf.open(pdf)
        units, hidden = [], 0
        for (u, b0, b1) in UNITS:
            secs, part = [], ""
            for bp in range(b0, b1):
                pno = bp + OFF - 1
                ls = [l for l in page_lines(doc[pno]) if not re.fullmatch(r"\d{1,3}", l["t"])]
                for l in ls:
                    if l["k"] == "big" and l["t"] in ("A", "B", "C"):
                        part = l["t"]
                ls = [l for l in ls if l["k"] != "big"]
                vis = visible(doc, pno, ls)
                hidden += vis.count(False)
                ls = [l for l, v in zip(ls, vis) if v]
                heads = sorted([l for l in ls if l["k"] == "h1"], key=lambda l: l["y0"])
                body = [l for l in ls if l["k"] in ("line", "word", "h2")]
                if bp == b0 and isinstance(u, int):
                    # 单元首页（两页跨页大图）：整页当一个场景
                    secs.append(dict(name="Unit opener", kind="opener", part="", shots=[]))
                if secs and secs[-1]["kind"] == "opener" and bp <= b0 + 1:
                    secs[-1]["shots"].append(dict(p=bp, top=0.0, bottom=1.0, items=bubbles([l for l in ls if l["k"] != "big" and not l["num"]])))
                    continue
                if not heads and secs:
                    k = secs[-1]["kind"]
                    body = [l for l in body if not l["num"] or k in ("talk", "story")]
                    secs[-1]["shots"].append(dict(p=bp, top=0.02, bottom=0.955, items=bubbles(body, k in ("sing", "chant"), k not in ("talk", "story"))))
                    continue
                # 行的顶边比标题顶边还高（哪怕一点点）就归上一栏目：上一栏目的气泡常常伸到下一个标题旁边
                for i, hd in enumerate(heads):
                    lo = hd["y0"] - 0.002
                    hi = heads[i + 1]["y0"] - 0.002 if i + 1 < len(heads) else 9
                    k = kind_of(hd["t"])
                    mine = [l for l in body if (lo <= l["y0"] < hi or (i == 0 and l["y0"] < lo)) and (not l["num"] or k in ("talk", "story"))]
                    top = max(0.0, min([hd["y0"] - 0.03] + [l["y0"] - 0.012 for l in mine]))
                    bottom = heads[i + 1]["y0"] - 0.012 if i + 1 < len(heads) else 0.955
                    bottom = max([bottom] + [l["y1"] + 0.035 for l in mine])
                    name = hd["t"]
                    secs.append(dict(name=name, kind=k, part=part, shots=[dict(p=bp, top=round(top, 4), bottom=round(min(bottom, 0.97), 4),
                                                                               items=bubbles(mine, k in ("sing", "chant"), k not in ("talk", "story")))]))
            for k, s in enumerate(secs):
                s["id"] = f"{u}-{k}"
            units.append(dict(u=u, secs=secs))
        json.dump(units, open(os.path.join(HERE, f"en_scenes-{vol}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        n = sum(len(sh["items"]) for U in units for s in U["secs"] for sh in s["shots"])
        print(vol, "栏目", sum(len(U["secs"]) for U in units), "文字块", n, "隐藏行", hidden)


if __name__ == "__main__":
    main()
