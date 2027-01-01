from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学六年级上册（6上）页面总测试：2D 全检查 + 3D 实验室（软件渲染）+ 台风路径、滚动的车轮、圆的面积走一遍。
用法：flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_sx_6s.py"""
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, BOOK="6上")
code = 0
for extra in ([], ["--3d"]):
    r = subprocess.run([sys.executable, os.path.join(HERE, "t_hi_sx.py"), *extra], env=env)
    code = code or r.returncode
OPEN = "(name => { const L = Object.values(LABS).flat().find(L => L.name === name); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T'; m.append(el); L.run(el); })"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/六年级上册.html#/"); pg.wait_for_timeout(1200)
    checks = []
    for name, want, glb in [("3D 台风路径", "北偏西 30°，200 km", False), ("3D 滚动的车轮", "207.24 cm", True), ("3D 圆的面积", "S = πr × r = πr²", False)]:
        pg.evaluate(OPEN + f"('{name}')"); pg.wait_for_timeout(3000)
        res = pg.evaluate("async () => (await document.getElementById('T')._t()).replace(/\\s+/g, ' ')")
        g = pg.evaluate("!!document.getElementById('T')._glb")
        ok = want in res and (g or not glb)
        print(name, "：", res[:90], "｜Blender：", g, "｜", "✅" if ok else "❌")
        checks.append(ok)
    print("页面报错", len(errs), errs[:2])
    code = code or (0 if all(checks) and not errs else 1); br.close()
print("6上 总结果：", "通过" if code == 0 else "有没通过的项")
sys.exit(code)
