#!/usr/bin/env python3
"""四到六年级数学课本审计（BOOK=4上 等）：找出每一道例题（例 N）、整理和复习、你知道吗、综合与实践、数学广角……
复用 tools/math_audit.py 的 lines()（不改它）。单元表来自 tools/sx_hi_books.py。
输出 tools/math_audit-{BOOK}.json 和 web/math/data/examples-{BOOK}.js（window.EXDATA），打印紧凑清单。
用法：BOOK=4上 python3 tools/sx_hi_audit.py"""
import glob
import json
import os
import re
import sys
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from math_audit import lines, SPECIAL  # noqa: E402
from sx_hi_books import BOOKS, pdf_path  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def is_mark(l):
    """例号：方正兰亭粗黑 17–20 号的 1–2 位数字，靠左"""
    return l["f"].startswith("FZLTCHK") and 16 <= l["sz"] <= 21 and re.fullmatch(r"\d{1,2}", l["t"]) and l["x"] < 0.25


def main(book):
    B = BOOKS[book]
    off = B["of"]
    doc = pymupdf.open(pdf_path(book))
    units = B["units"]
    unit_of = lambda p: max([u["n"] for u in units if u["page"] <= p] or [0])  # noqa: E731
    items = []
    last_page = len(doc) - off
    for bp in range(1, last_page + 1):
        if bp + off - 1 >= len(doc):
            break
        ls = lines(doc[bp + off - 1])
        marks = []
        for l in ls:
            if is_mark(l):
                marks.append(("例", int(l["t"]), l["y"]))
            elif l["sz"] >= 14 and any(l["t"].startswith(k) for k in SPECIAL) and len(l["t"]) <= 16:
                marks.append((next(k for k in SPECIAL if l["t"].startswith(k)), 0, l["y"]))
            elif re.fullmatch(r"练习[一二三四五六七八九十]+", l["t"]):
                marks.append(("练习", l["t"], l["y"]))
        marks.sort(key=lambda m: m[2])
        for i, (k, n, y) in enumerate(marks):
            y2 = marks[i + 1][2] if i + 1 < len(marks) else 0.93
            txt = " ".join(l["t"] for l in ls if y - 0.005 <= l["y"] < y2 - 0.005 and l["sz"] >= 10 and not re.fullmatch(r"\d{1,3}", l["t"]) and l["f"] != "Times-Roman" and "仅供个人学习" not in l["t"])
            txt = re.sub(r"[^\u0020-\u007e\u00b0-\u00ff\u2000-\u206f\u2190-\u22ff\u3000-\u303f\u3400-\u9fff\uff00-\uffef]", "", txt)   # 去掉 PDF 里字体映射错乱的乱码字符
            items.append(dict(book=book, unit=unit_of(bp), page=bp, kind=k, n=n, y=round(y, 3), y2=round(y2, 3), text=txt[:700]))
    json.dump(items, open(os.path.join(HERE, f"math_audit-{book}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    ex = [i for i in items if i["kind"] == "例"]
    # 例题裁图范围：从例号上方一点到下一个标记（"做一做""练习"等）之前
    exdata = []
    for e in ex:
        exdata.append(dict(id=f"{e['page']}-{e['n']}", page=e["page"], n=e["n"], y0=round(max(0.03, e["y"] - 0.012), 3), y1=round(min(0.95, e["y2"] + 0.005), 3), text=e["text"]))
    ids = [x["id"] for x in exdata]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        print("！重复的例题编号", dup)
    out = os.path.join(ROOT, "web/math", "data", f"examples-{book}.js")
    open(out, "w", encoding="utf-8").write("window.EXDATA=" + json.dumps(exdata, ensure_ascii=False) + ";\n")
    per = {}
    for e in ex:
        per.setdefault(e["unit"], []).append(e["n"])
    print(book, "PDF", len(doc), "页 偏移", off, "例题", len(ex), "条目", len(items))
    for u in units:
        print(f"  U{u['n']} {u['title']} p{u['page']}: 例 {per.get(u['n'], [])}")
    if "-v" in sys.argv:
        for it in items:
            if it["kind"] != "做一做" and it["kind"] != "练习":
                print(f"U{it['unit']} p{it['page']} {it['kind']}{it['n'] if it['n'] else ''}: {it['text'][:150]}")


if __name__ == "__main__":
    main(os.environ.get("BOOK", "4上"))
