from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""英语岛冒烟测试：首页、课本栏目页、对话动画、闯关地图和一整关；截图到 _shots/en_*.png
用法: python t_en.py [上|下] [unit] [sec-id ...]"""
import json
import sys

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/web/english/"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
vol = sys.argv[1] if len(sys.argv) > 1 else "上"
unit = sys.argv[2] if len(sys.argv) > 2 else "1"
secs = sys.argv[3:] or ["1-1"]
page = "index.html" if vol == "上" else "下册.html"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    pg.goto(R + page + "#/"); pg.wait_for_timeout(1000)
    pg.screenshot(path=SHOT + f"en_home{vol}.png", full_page=True)
    for sid in secs:
        pg.goto(R + page + f"#/u/{unit}/book/{sid}"); pg.evaluate("route()"); pg.wait_for_timeout(1200)
        pg.screenshot(path=SHOT + f"en_{vol}{sid}.png")
        pg.locator(".bk-tools .btn").first.click(); pg.wait_for_timeout(3200)
        pg.screenshot(path=SHOT + f"en_{vol}{sid}_play.png")
        pg.evaluate("stopAll()")
    pg.goto(R + page + "#/quest"); pg.evaluate("route()"); pg.wait_for_timeout(1200)
    pg.screenshot(path=SHOT + f"en_qmap{vol}.png")
    lv = pg.evaluate("englishLevels().map(l => l.id + ':' + l.steps.map(s => s.name).join('/')).join(' | ')")
    print("levels:", lv[:900])
    pg.goto(R + page + "#/quest/U1A"); pg.evaluate("route()"); pg.wait_for_timeout(2500)
    pg.screenshot(path=SHOT + f"en_qstep{vol}.png")
    n = pg.locator(".ql-step").count()
    for k in range(n):
        pg.evaluate("Quest.signal(0.9)"); pg.wait_for_timeout(500)
        if pg.locator(".ql-bar .btn").count() and pg.locator(".ql-bar").is_visible():
            pg.locator(".ql-bar .btn").click(); pg.wait_for_timeout(1500)
            if k == 1: pg.screenshot(path=SHOT + f"en_qstep{vol}_2.png")
    pg.wait_for_timeout(4000)
    pg.screenshot(path=SHOT + f"en_qchest{vol}.png")
    print("quest:", pg.evaluate("JSON.stringify({coins:Quest.d.coins,done:Quest.done(),levels:Object.keys(Quest.d.levels)})"))
    print("errors:", json.dumps(errs, ensure_ascii=False)[:1500])
    br.close()
