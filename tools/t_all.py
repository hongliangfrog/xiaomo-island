from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""全站回归测试：三科上下册的主要页面都打开一遍（开 WebGL），收集脚本错误；关键页面截图到 _shots/all_*.png"""
import json

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/"
PAGES = [("index.html", "", "hub"), ("学习报告.html", "", "report")]
for f, v in (("index.html", "s"), ("下册.html", "x")):
    PAGES += [(f"web/chinese/{f}", "#/", f"yw{v}_home"), (f"web/chinese/{f}", "#/u/1", ""), (f"web/chinese/{f}", "#/u/4", ""), (f"web/chinese/{f}", "#/l/1", f"yw{v}_l1"), (f"web/chinese/{f}", "#/l/10", ""),
              (f"web/chinese/{f}", "#/quest", f"yw{v}_quest"), (f"web/chinese/{f}", "#/hero", f"yw{v}_hero"), (f"web/chinese/{f}", "#/x/5", ""), (f"web/chinese/{f}", "#/bank", ""), (f"web/chinese/{f}", "#/review", ""), (f"web/chinese/{f}", "#/parent", "")]
    PAGES += [(f"web/math/{f}", "#/", f"sx{v}_home"), (f"web/math/{f}", "#/quest", f"sx{v}_quest"), (f"web/math/{f}", "#/review", ""), (f"web/math/{f}", "#/parent", "")]
    PAGES += [(f"web/math/{f}", f"#/u/{n}", f"sx{v}_u{n}" if n == 1 else "") for n in range(1, 11 if v == "s" else 10)]
    PAGES += [(f"web/english/{f}", "#/", ""), (f"web/english/{f}", "#/quest", f"en{v}_quest"), (f"web/english/{f}", "#/review", ""), (f"web/english/{f}", "#/parent", ""), (f"web/english/{f}", "#/u/R1", "")]
    PAGES += [(f"web/english/{f}", "#/u/2/coach", f"en{v}_coach")]
    for n in range(1, 7):
        PAGES += [(f"web/english/{f}", f"#/u/{n}", ""), (f"web/english/{f}", f"#/u/{n}/words", ""), (f"web/english/{f}", f"#/u/{n}/talk", ""), (f"web/english/{f}", f"#/u/{n}/games", "")]
# 2024 新版课本（孩子现在用的）
F = "web/chinese/新版上册.html"
PAGES += [(F, "#/", "ywn_home"), (F, "#/u/3", ""), (F, "#/u/4", ""), (F, "#/l/9", "ywn_l9"), (F, "#/l/19", ""), (F, "#/quest", ""), (F, "#/bank", ""), (F, "#/review", ""), (F, "#/parent", "")]
F = "web/math/新版上册.html"
PAGES += [(F, "#/", "sxn_home"), (F, "#/quest", ""), (F, "#/review", ""), (F, "#/parent", "")] + [(F, f"#/u/{n}", "sxn_u1" if n == 1 else "") for n in range(1, 8)]
F = "web/english/外研上册.html"
PAGES += [(F, "#/", "enw_home"), (F, "#/quest", ""), (F, "#/review", ""), (F, "#/parent", ""), (F, "#/u/W", ""), (F, "#/u/P", ""), (F, "#/u/3/book/3-5", "enw_story")]
for n in range(1, 7):
    PAGES += [(F, f"#/u/{n}", ""), (F, f"#/u/{n}/words", ""), (F, f"#/u/{n}/talk", ""), (F, f"#/u/{n}/games", "")]
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    cur = [""]
    pg.on("pageerror", lambda e: errs.append(cur[0] + " PE " + str(e)[:240]))
    pg.on("console", lambda m: m.type == "error" and "ERR_FILE_NOT_FOUND" not in m.text and "ERR_CONNECTION_REFUSED" not in m.text and errs.append(cur[0] + " CE " + m.text[:200]))
    nf = []
    pg.on("requestfailed", lambda r: nf.append(cur[0] + " " + r.url[-80:]))
    last = None
    for f, hsh, shot in PAGES:
        cur[0] = f + hsh
        if f != last:
            pg.goto(R + f + hsh); last = f
        else:
            pg.evaluate(f"location.hash = '{hsh}'"); pg.evaluate("typeof route === 'function' && route()")
        pg.wait_for_timeout(1300 if shot else 700)
        txt = pg.evaluate("(document.querySelector('main')||document.body).innerText")
        if "页面出错了" in txt:
            errs.append(cur[0] + " 页面出错了: " + txt[txt.index("页面出错了"):][:120])
        if shot:
            pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/all_{shot}.png")
    print("pages", len(PAGES))
    print("errors", len(errs), json.dumps(errs[:20], ensure_ascii=False))
    print("failed requests", len(nf), nf[:10])
    br.close()
