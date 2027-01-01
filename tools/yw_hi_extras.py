#!/usr/bin/env python3
"""四到六年级语文：口语交际、习作、语文园地、快乐读书吧、习作例文、综合性学习 —— 逐页抽出文字段落（带位置）和朗读任务
→ web/chinese/data/extras-{BOOK}.js（window.YWX）+ tools/chinese/hi_jobs-园地{BOOK}.json
用法：BOOK=4上 tools/.venv/bin/python tools/yw_hi_extras.py   （复用 tools/chinese/extras.py 的 page_lines、paragraphs、key）"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "chinese"))
import pymupdf  # noqa: E402
import books_hi  # noqa: E402
from extras import CJK, RATE, VOICE, key, page_lines, paragraphs  # noqa: E402

BOOK = os.environ.get("BOOK", "4上")


def main():
    C = books_hi.load(BOOK)
    doc = pymupdf.open(books_hi.pdf_of(BOOK))
    starts = C["starts"]
    last = C["end"]
    jobs, items = {}, []
    for u in C["units"]:
        for kind, title, a in u["extra"]:
            b = min([s for s in starts if s > a] + [last + 1]) - 1
            b = max(a, min(b, a + (8 if kind == "综合性学习" else 3)))
            pages = []
            for bp in range(a, b + 1):
                ps = paragraphs(page_lines(doc[bp + 4]))
                for p in ps:
                    if len(p["t"]) >= 2 and CJK.search(p["t"]):
                        k = key(p["t"])
                        jobs[k] = dict(text=p["t"], voice=VOICE, rate=RATE, marks=True)
                        p["a"] = k
                pages.append(dict(p=bp, items=ps))
            items.append(dict(unit=u["n"], kind=kind, title=title, page=a, pages=pages))
    with open(os.path.join(HERE, "..", "web/chinese", "data", f"extras-{BOOK}.js"), "w", encoding="utf-8") as f:
        f.write("window.YWX=" + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";\n")
    json.dump(jobs, open(os.path.join(HERE, "chinese", f"hi_jobs-园地{BOOK}.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(BOOK, "板块", len(items), "页", sum(len(i["pages"]) for i in items), "段落", sum(len(p["items"]) for i in items for p in i["pages"]), "朗读", len(jobs))


if __name__ == "__main__":
    main()
