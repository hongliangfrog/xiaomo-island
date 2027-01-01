#!/usr/bin/env python3
"""从 math_audit-{上,下}.json 生成 web/math/data/examples-{上,下}.js：每道例题的页码、在页面上的位置（裁图用）、文字"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
import sys
for vol in (sys.argv[1:] or ("上", "下")):
    A = json.load(open(os.path.join(HERE, f"math_audit-{vol}.json"), encoding="utf-8"))
    out = []
    for i, it in enumerate(A):
        if it["kind"] != "例":
            continue
        nxt = [b["y"] for b in A[i + 1:] if b["page"] == it["page"]]
        y1 = min(nxt) if nxt else 0.93
        out.append(dict(id=f"{it['page']}-{it['n']}", page=it["page"], n=it["n"], y0=round(max(0, it["y"] - 0.015), 3), y1=round(min(0.95, max(y1, it["y"] + 0.12)), 3), text=it["text"][:320]))
    with open(os.path.join(ROOT, "web/math", "data", f"examples-{vol}.js"), "w", encoding="utf-8") as f:
        f.write("window.EXDATA=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(vol, len(out), [e["id"] for e in out][:60])
