#!/usr/bin/env python3
"""PEP 英语：逐页、逐行抽取英文（带位置），按栏目切分，拼成对话气泡 -> tools/en_struct-{上,下}.json"""
import glob
import json
import os
import re

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
OFF = 5
UNITS = [(1, 2, 12), (2, 12, 22), (3, 22, 32), ("R1", 32, 36), (4, 36, 46), (5, 46, 56), (6, 56, 66), ("R2", 66, 70)]


def norm(t):
    for a, b in (("\u2019", "'"), ("\u2018", "'"), ("\u201b", "'"), ("\u2032", "'"), ("\ufb01", "fi"), ("\ufb02", "fl"), ("\u00a0", " "), ("\u2026", "...")):
        t = t.replace(a, b)
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"fi (?=[a-z])", "fi", t)
    return t


def page_lines(page):
    W, H = page.rect.width, page.rect.height
    out, punct = [], []
    for bi, b in enumerate(page.get_text("dict")["blocks"]):
        if b.get("type") != 0:
            continue
        for l in b["lines"]:
            if abs(l["dir"][0] - 1) > 0.05:
                continue
            sp = [s for s in l["spans"] if s["text"].strip()]
            if not sp:
                continue
            txt = norm("".join(s["text"] for s in l["spans"]))
            num = bool(re.fullmatch(r"\d+(\s*[,.…]+\s*\d*)+[\s.!]*", txt))  # "1, 2, 3, 4." "17." 这类数数气泡
            x0, y0, x1, y1 = l["bbox"]
            if re.fullmatch(r"[!?.,]+", txt):
                punct.append((txt, x0 / W, y0 / H, x1 / W, y1 / H))  # 单独成行的感叹号：之后接回前面那一行
                continue
            if not re.search(r"[A-Za-z]", txt) and not num:
                continue
            f, sz = sp[0]["font"].split("+")[-1], max(s["size"] for s in sp)
            kind = "big" if sz > 60 else "h1" if f.startswith("Geometric706BT-Bla") else "h2" if f.startswith("Geometric706BT") else \
                "word" if "Bold" in f else "line"
            out.append(dict(t=txt, x0=x0 / W, y0=y0 / H, x1=x1 / W, y1=y1 / H, sz=round(sz, 1), k=kind, b=bi, num=num))
    for (t, px0, py0, px1, py1) in punct:
        best = None
        for o in out:
            h = o["y1"] - o["y0"]
            gap = px0 - o["x1"]
            if abs(py0 - o["y0"]) < 0.5 * h and -0.012 <= gap <= 0.02 and not re.search(r"[!?.]$", o["t"]):
                if best is None or abs(gap) < abs(best[0]):
                    best = (gap, o)
        if best:
            o = best[1]
            o["t"] = o["t"].rstrip() + t
            o["x1"] = max(o["x1"], px1)
    return out


def bubbles(lines):
    """同一栏目里，竖直相邻、水平重叠的行拼成一个气泡"""
    ls = sorted(lines, key=lambda l: (l["y0"], l["x0"]))
    groups = []
    for l in ls:
        hgt = l["y1"] - l["y0"]
        for g in groups:
            last = g[-1]
            if l["k"] == last["k"] and 0 <= l["y0"] - last["y1"] < 0.8 * hgt and min(l["x1"], last["x1"]) - max(l["x0"], last["x0"]) > 0.3 * min(l["x1"] - l["x0"], last["x1"] - last["x0"]):
                g.append(l)
                break
        else:
            groups.append([l])
    out = []
    for g in groups:
        t = norm(" ".join(x["t"] for x in g))
        out.append(dict(t=t, k=g[0]["k"], bb=[round(min(x["x0"] for x in g), 4), round(min(x["y0"] for x in g), 4), round(max(x["x1"] for x in g), 4), round(max(x["y1"] for x in g), 4)]))
    return out


def main():
    for vol in ("上", "下"):
        pdf = glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/英语/PEP（三年级起点）/*{vol}册.pdf"))[0]
        doc = pymupdf.open(pdf)
        units = []
        for (u, b0, b1) in UNITS:
            secs, part = [], ""
            pages = []
            for bp in range(b0, b1):
                ls = page_lines(doc[bp + OFF - 1])
                for l in ls:
                    if l["k"] == "big" and l["t"] in ("A", "B", "C"):
                        part = l["t"]
                heads = sorted([l for l in ls if l["k"] == "h1"], key=lambda l: l["y0"])
                body = [l for l in ls if l["k"] in ("line", "word", "h2") and not re.fullmatch(r"\d{1,3}", l["t"])]
                pages.append(dict(book=bp, lines=[dict(t=l["t"], k=l["k"], bb=[round(l["x0"], 4), round(l["y0"], 4), round(l["x1"], 4), round(l["y1"], 4)]) for l in ls if l["k"] != "big" and not re.fullmatch(r"\d{1,3}", l["t"])]))
                if not heads and secs:
                    secs[-1]["items"] += bubbles(body)
                    secs[-1]["pages"].append(bp)
                    continue
                for i, hd in enumerate(heads):
                    lo = hd["y0"] - 0.005
                    hi = heads[i + 1]["y0"] - 0.005 if i + 1 < len(heads) else 2
                    mine = [l for l in body if lo <= l["y0"] < hi or (i == 0 and l["y0"] < lo)]
                    secs.append(dict(name=hd["t"], part=part, page=bp, pages=[bp], items=bubbles(mine),
                                     top=round(max(0, min([hd["y0"]] + [l["y0"] for l in mine]) - 0.02), 4),
                                     bottom=round(min(1, (heads[i + 1]["y0"] if i + 1 < len(heads) else max([l["y1"] for l in mine] + [hd["y1"]]) + 0.04)), 4)))
            units.append(dict(u=u, pages=pages, secs=secs))
        json.dump(units, open(os.path.join(HERE, f"en_struct-{vol}.json"), "w", encoding="utf-8"), ensure_ascii=False)
        n_lines = sum(len(p["lines"]) for U in units for p in U["pages"])
        print(vol, "units", len(units), "sections", sum(len(U["secs"]) for U in units), "lines", n_lines)
        for U in units[:1] if vol == "上" else units[3:4]:
            for s in U["secs"]:
                print(f"  U{U['u']} p{s['page']} {s['part']} {s['name']}: " + " | ".join(f"{i['k'][0]}:{i['t']}" for i in s["items"])[:260])


if __name__ == "__main__":
    main()
