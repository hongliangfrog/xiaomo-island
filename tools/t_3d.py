from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""英语 3D 小屋：每个单元打开一次，截图 _shots/t3_<册><单元>.png，并点一下第一个按钮（游戏）"""
import json
import sys

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/web/english/"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
units = sys.argv[1:] or [f"{v}{n}" for v in "上下" for n in range(1, 7)]
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    for u in units:
        vol, n = u[0], u[1:]
        pg.goto(R + ("index.html" if vol == "上" else "下册.html") + f"#/u/{n}/d3"); pg.evaluate("route()"); pg.wait_for_timeout(4500)
        pg.evaluate("document.querySelector('.t3-stage').scrollIntoView({block:'center'})")
        pg.screenshot(path=SHOT + f"t3_{u}.png")
        st = pg.evaluate("(document.querySelector('.t3-status')||{}).innerText")
        print(u, "status:", (st or "")[:60])
    print("errors:", json.dumps(errs, ensure_ascii=False)[:2000])
    br.close()
