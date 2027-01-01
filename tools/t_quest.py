from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""闯关模式冒烟测试：地图、一整关（用测试钩子直接完成每一步）、宝箱、人物页"""
import json
import sys

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:200]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    pg.goto(R + "web/chinese/index.html#/quest"); pg.evaluate("localStorage.removeItem('quest-v1');Quest.load();route()"); pg.wait_for_timeout(900)
    pg.screenshot(path=SHOT + "q_map.png")
    pg.goto(R + "web/chinese/index.html#/quest/L6"); pg.evaluate("route()"); pg.wait_for_timeout(1200)
    steps = pg.locator(".ql-step").count()
    for k in range(steps):
        pg.wait_for_timeout(400)
        if k == 0: pg.screenshot(path=SHOT + "q_step0.png")
        pg.evaluate("Quest.signal(0.9)"); pg.wait_for_timeout(400)
        if pg.locator(".ql-bar .btn").count() and pg.locator(".ql-bar").is_visible():
            pg.locator(".ql-bar .btn").click()
    pg.wait_for_timeout(4500)
    pg.screenshot(path=SHOT + "q_chest.png")
    print("after level:", pg.evaluate("JSON.stringify({coins:Quest.d.coins,done:Quest.done(),gift:Quest.d.giftIdx,eq:Quest.d.eq})"))
    pg.goto(R + "web/chinese/index.html#/hero"); pg.evaluate("route()"); pg.wait_for_timeout(2500)
    pg.screenshot(path=SHOT + "q_hero.png")
    # 共享存储：数学页面能不能读到同一个金币数
    print("errors:", json.dumps(errs, ensure_ascii=False)[:1500])
    br.close()
