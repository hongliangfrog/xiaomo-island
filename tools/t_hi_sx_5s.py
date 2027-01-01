from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学五年级上册（5上）页面总测试：2D 全检查 + 3D 实验室（软件渲染）+ 方程天平走一遍。
用法：flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_sx_5s.py"""
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, BOOK="5上")
code = 0
for extra in ([], ["--3d"]):
    r = subprocess.run([sys.executable, os.path.join(HERE, "t_hi_sx.py"), *extra], env=env)
    code = code or r.returncode
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/五年级上册.html#/"); pg.wait_for_timeout(1200)
    pg.evaluate("(() => { const L = Object.values(LABS).flat().find(L => L.name === '3D 方程天平'); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T'; m.append(el); L.run(el); })()"); pg.wait_for_timeout(3500)
    res = pg.evaluate("async () => { const T = document.getElementById('T'); const a = T._g.info(); const b = await T._t(); return a + ' | ' + b + ' | ' + document.querySelector('#T .lab3d-narr').textContent.slice(0, 60); }")
    glb = pg.evaluate("!!document.getElementById('T')._glb")
    ok = "3x + 4 = 40" in res.split("|")[0] and "x = 12" in res.split("|")[1]
    print("方程天平：", res, "｜Blender 模型：", glb, "｜", "✅" if ok and glb else "❌", "｜页面报错", len(errs), errs[:2])
    code = code or (0 if ok and glb and not errs else 1); br.close()
print("5上 总结果：", "通过" if code == 0 else "有没通过的项")
sys.exit(code)
