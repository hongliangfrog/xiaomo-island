from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""例题动画"讲完以后"的整幅画面截图（把所有步骤快速重放一遍），用来检查排版。
用法：BOOK=5上 tools/.venv/bin/python tools/sx_hi_shots.py 输出目录 [编号[:步] …]（不写编号 = 全部例题；不写步 = 讲完）"""
import os
import sys
from playwright.sync_api import sync_playwright
BOOK = os.environ.get("BOOK", "5上")
G = {"4": "四", "5": "五", "6": "六"}[BOOK[0]]
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True)
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/{G}年级{BOOK[1]}册.html#/"); pg.wait_for_timeout(1500)
    ids = sys.argv[2:] or pg.evaluate("EXAMPLES.map(e => e.id)")
    for s in ids:
        eid, _, k = s.partition(":")
        pg.evaluate(f"playExample('{eid}'); XP.pause(true);"); pg.wait_for_timeout(250)
        pg.evaluate(f"(async () => {{ const k = {k or 'XP.L.steps.length'}; await XP.rebuild(k); XP.$cap.textContent = (XP.L.steps[k] || XP.L.steps[XP.L.steps.length - 1]).say; }})()"); pg.wait_for_timeout(700)
        pg.screenshot(path=os.path.join(out, f"{eid}{'_' + k if k else ''}.png"))
        pg.evaluate("XP.close()")
    print("截图", len(ids), "张；页面报错", len(errs), errs[:3])
    br.close()
