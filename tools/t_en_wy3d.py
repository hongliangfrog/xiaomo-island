from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""外研版英语的 3D 小屋（单元 2～6）：每个打开一次，截图 _shots/wy3_<单元>.png（软件渲染）"""
import json
import sys

from playwright.sync_api import sync_playwright

U = f"file://{_PROJECT_ROOT}/web/english/外研上册.html"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    for n in sys.argv[1:] or ["2", "3", "4", "5", "6"]:
        pg.goto(U + f"#/u/{n}/d3", wait_until="domcontentloaded", timeout=120000); pg.wait_for_timeout(9000)
        pg.evaluate("document.querySelector('.t3-stage') && document.querySelector('.t3-stage').scrollIntoView({block:'center'})")
        pg.screenshot(path=SHOT + f"wy3_{n}.png")
        print(n, pg.evaluate("TOY3D['外' + location.hash.split('/')[2]].name"), "|", (pg.evaluate("(document.querySelector('.t3-status')||{}).innerText") or "")[:60], "|", pg.evaluate("[...document.querySelectorAll('.t3-chips button, .t3-chips span')].map(b => b.textContent).join(',')")[:120])
    print("errors:", json.dumps(errs, ensure_ascii=False)[:1500])
    br.close()
