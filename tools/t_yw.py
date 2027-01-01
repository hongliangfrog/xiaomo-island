from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""语文：单元页的附加板块入口、板块点读页、闯关里的板块关卡"""
import json

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/web/chinese/"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and "ERR_FILE_NOT_FOUND" not in m.text and errs.append("CE " + m.text[:200]))
    for f in ("index.html", "下册.html"):
        pg.goto(R + f + "#/u/1"); pg.wait_for_timeout(1200)
        links = pg.evaluate("[...document.querySelectorAll('.extra-row a')].map(a=>a.getAttribute('href'))")
        print(f, "extras links:", links)
        pg.goto(R + f + "#/x/2"); pg.evaluate("route()"); pg.wait_for_timeout(1500)
        pg.screenshot(path=SHOT + f"yw_x_{f[:2]}.png")
        n = pg.evaluate("document.querySelectorAll('.x-hot').length")
        pg.locator(".x-hot:not(.mute)").nth(3).click(); pg.wait_for_timeout(800)
        print(f, "hotspots", n, "sub:", pg.evaluate("document.querySelector('.x-sub').innerText")[:40])
        lv = pg.evaluate("yuwenLevels().filter(l=>l.id.startsWith('X')).map(l=>l.id+':'+l.steps.map(s=>s.name).join('/')).slice(0,6)")
        print(f, "extra levels:", lv, "total levels", pg.evaluate("yuwenLevels().length"))
        pg.goto(R + f + "#/quest/X0"); pg.evaluate("route()"); pg.wait_for_timeout(1500)
        for k in range(pg.locator(".ql-step").count()):
            pg.evaluate("Quest.signal(1)"); pg.wait_for_timeout(500)
            if pg.locator(".ql-bar .btn").count() and pg.locator(".ql-bar").is_visible():
                pg.locator(".ql-bar .btn").click(); pg.wait_for_timeout(900)
        pg.wait_for_timeout(1500)
        print(f, "quest levels:", pg.evaluate("Object.keys(Quest.d.levels).filter(k=>k.includes(':X'))"))
    print("errors:", json.dumps(errs, ensure_ascii=False)[:1500])
    br.close()
