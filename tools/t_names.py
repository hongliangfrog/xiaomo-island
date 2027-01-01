from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""检查每个页面一起加载的脚本里，有没有顶层同名的函数/常量（后加载的会把前面的覆盖掉，或者直接报重复声明）"""
import os
import re
import sys

ROOT = f"{_PROJECT_ROOT}"
PAGES = ["index.html", "学习报告.html"] + [f"{d}/{f}" for d in ("web/chinese", "web/math", "web/english") for f in ("index.html", "下册.html")] + ["web/chinese/新版上册.html", "web/math/新版上册.html", "web/english/外研上册.html"]
DECL = re.compile(r"^(?:async\s+)?(?:function\*?\s+([A-Za-z_$][\w$]*)|(?:const|let|var|class)\s+([A-Za-z_$][\w$]*))", re.M)
bad = 0
for p in PAGES:
    html = open(os.path.join(ROOT, p), encoding="utf-8").read()
    seen = {}
    for m0 in re.finditer(r'<script(?: src="([^"]+)")?[^>]*>(.*?)</script>', html, re.S):   # 外部脚本和页面里直接写的脚本按顺序检查
        src, body = m0.group(1), m0.group(2)
        if src:
            f = os.path.normpath(os.path.join(ROOT, os.path.dirname(p), src))
            if not os.path.exists(f):
                print(p, "缺文件", src); bad += 1; continue
            if os.path.getsize(f) > 400_000:
                continue  # three.js、数据文件
            code = open(f, encoding="utf-8").read()
        else:
            src, code = "（页面内脚本）", body
        for m in DECL.finditer(code):
            n = m.group(1) or m.group(2)
            if n in seen and seen[n] != src:
                print(f"{p}: {n} 在 {seen[n]} 和 {src} 里都有"); bad += 1
            seen.setdefault(n, src)
print("问题", bad)
sys.exit(1 if bad else 0)
