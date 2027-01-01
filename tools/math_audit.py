#!/usr/bin/env python3
"""数学课本审计：找出每一道例题（例 N）、做一做、练习、整理和复习、你知道吗、数学游戏、综合与实践……
输出 tools/math_audit-{上,下}.json：[{vol, unit, page, kind, n, y, text}]；并打印一份紧凑清单。"""
import glob
import json
import os
import re
import sys

import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OFF = 5
SPECIAL = ["做一做", "整理和复习", "你知道吗", "生活中的数学", "数学游戏", "综合与实践", "总复习", "数学乐园", "数学广角", "量一量", "解决问题", "估一估", "比一比"]


def lines(pg):
    W, H = pg.rect.width, pg.rect.height
    out = []
    for b in pg.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            sp = [s for s in l["spans"] if s["text"].strip()]
            if not sp:
                continue
            t = re.sub(r"\s+", " ", "".join(s["text"] for s in sp)).strip()
            x0, y0, x1, y1 = l["bbox"]
            out.append(dict(t=t, x=x0 / W, y=y0 / H, x1=x1 / W, sz=round(max(s["size"] for s in sp), 1), f=sp[0]["font"].split("+")[-1]))
    return sorted(out, key=lambda l: (round(l["y"], 3), l["x"]))


def main(vol):
    pdf = os.path.join(ROOT, "textbooks/new", "数学三年级上册（人教版2024）.pdf") if vol == "上新" else glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/数学/*{vol}册*.pdf"))[0]
    new = vol == "上新"
    doc = pymupdf.open(pdf)
    s = open(os.path.join(ROOT, "web/math", "data", f"units-{vol}.js"), encoding="utf-8").read()
    units = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))["units"]
    unit_of = lambda p: max([u["n"] for u in units if u["page"] <= p] or [0])  # noqa: E731
    items = []
    for bp in range(1, len(doc) - OFF + 1):
        ls = lines(doc[bp + OFF - 1])
        marks = []
        for l in ls:
            if ((l["f"].startswith("FZLTCHK") and 17 <= l["sz"] <= 20) or (new and l["f"].startswith("UniversLTStd-Bold") and 13 <= l["sz"] <= 15)) and re.fullmatch(r"\d{1,2}", l["t"]) and l["x"] < 0.25:
                marks.append(("例", int(l["t"]), l["y"]))
            elif l["sz"] >= (13.5 if new else 15) and any(l["t"].startswith(k) for k in SPECIAL) and len(l["t"]) <= 14:
                marks.append((next(k for k in SPECIAL if l["t"].startswith(k)), 0, l["y"]))
            elif re.fullmatch(r"练习[一二三四五六七八九十]+", l["t"]):
                marks.append(("练习", l["t"], l["y"]))
            elif l["sz"] >= 20 and re.match(r"\d\.\s*\S", l["t"]):
                marks.append(("小节", l["t"], l["y"]))
        marks.sort(key=lambda m: m[2])
        for i, (k, n, y) in enumerate(marks):
            y2 = marks[i + 1][2] if i + 1 < len(marks) else 0.93
            txt = " ".join(l["t"] for l in ls if y - 0.005 <= l["y"] < y2 - 0.005 and l["sz"] >= 11 and not re.fullmatch(r"\d{1,3}", l["t"]) and l["f"] != "Times-Roman" and "仅供个人学习" not in l["t"])
            items.append(dict(vol=vol, unit=unit_of(bp), page=bp, kind=k, n=n, y=round(y, 3), text=txt[:600]))
    json.dump(items, open(os.path.join(HERE, f"math_audit-{vol}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    ex = [i for i in items if i["kind"] == "例"]
    print(vol, "例题", len(ex), "条目", len(items))
    for it in items:
        if it["kind"] in ("例", "小节") or (it["kind"] not in ("做一做", "练习")):
            t = it["text"]
            print(f"U{it['unit']} p{it['page']} {it['kind']}{it['n'] if it['n'] else ''}: {t[:110]}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "上")
