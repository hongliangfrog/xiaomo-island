from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学岛冒烟测试：首页、单元页、每个 3D 实验室（点"下一步"几次）、闯关一整关。截图 _shots/mt_*.png"""
import json
import sys

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/web/math/"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
vols = sys.argv[1:] or ["上", "下"]
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    for vol in vols:
        page = R + ("index.html" if vol == "上" else "下册.html")
        pg.goto(page + "#/"); pg.wait_for_timeout(1200)
        pg.screenshot(path=SHOT + f"mt_home{vol}.png")
        units = pg.evaluate("MU.units.map(u => u.n)")
        for n in units:
            pg.goto(page + f"#/u/{n}"); pg.evaluate("route()"); pg.wait_for_timeout(700)
            labs = pg.evaluate(f"(LABS[{n}]||[]).filter(L=>L.name.startsWith('3D')).map(L=>L.name)")
            if n in (2, 4, 6) and vol == "上" or n in (1, 5) and vol == "下":
                pg.screenshot(path=SHOT + f"mt_u{vol}{n}.png", full_page=True)
            for k, name in enumerate(labs):
                pg.goto(page + f"#/u/{n}"); pg.evaluate("route()"); pg.wait_for_timeout(500)
                pg.locator(".lab-card3d").nth(k).click(); pg.wait_for_timeout(2500)
                nb = pg.locator(".lab3d-tools .btn").first
                for _ in range(3):
                    if nb.count():
                        nb.click(); pg.wait_for_timeout(2200)
                pg.screenshot(path=SHOT + f"mt_{vol}{n}_{k}.png")
                print(vol, n, name, "narr:", pg.evaluate("(document.querySelector('.lab3d-narr')||{}).innerText||''")[:70].replace("\n", " "))
        pg.goto(page + "#/quest"); pg.evaluate("localStorage.removeItem('quest-v1');Quest.load();route()"); pg.wait_for_timeout(900)
        pg.screenshot(path=SHOT + f"mt_qmap{vol}.png")
        ids = pg.evaluate("mathLevels().map(l=>l.id)")
        print(vol, "levels", len(ids), ids[:6])
        pg.goto(page + f"#/quest/{ids[0]}"); pg.evaluate("route()"); pg.wait_for_timeout(1500)
        for k in range(pg.locator(".ql-step").count()):
            pg.evaluate("Quest.signal(0.9)"); pg.wait_for_timeout(500)
            if pg.locator(".ql-bar .btn").count() and pg.locator(".ql-bar").is_visible():
                pg.locator(".ql-bar .btn").click(); pg.wait_for_timeout(1200)
        pg.wait_for_timeout(3500)
        print(vol, "quest:", pg.evaluate("JSON.stringify({coins:Quest.d.coins,levels:Object.keys(Quest.d.levels)})"))
    print("errors:", json.dumps(errs, ensure_ascii=False)[:2500])
    br.close()
