from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学五年级下册（5下）页面总测试：2D 全检查 + 3D 实验室（软件渲染）+ 天平找次品、排水法走一遍。
用法：flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_sx_5x.py"""
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, BOOK="5下")
code = 0
for extra in ([], ["--3d"]):
    r = subprocess.run([sys.executable, os.path.join(HERE, "t_hi_sx.py"), *extra], env=env)
    code = code or r.returncode
OPEN = "(name => { const L = Object.values(LABS).flat().find(L => L.name === name); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T'; m.append(el); L.run(el); })"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/五年级下册.html#/"); pg.wait_for_timeout(1200)
    pg.evaluate(OPEN + "('3D 天平找次品')"); pg.wait_for_timeout(3500)
    res = pg.evaluate("async () => { const T = document.getElementById('T'); const r = await T._t(); return r + ' | ' + T._g.info().replace(/\\s+/g, ' ').slice(0, 90); }")
    glb = pg.evaluate("!!document.getElementById('T')._glb")
    ok1 = "称了 2 次" in res
    print("天平找次品（8 个）：", res, "｜Blender 天平：", glb, "｜", "✅" if ok1 and glb else "❌")
    pg.evaluate(OPEN + "('3D 排水法求体积')"); pg.wait_for_timeout(3000)
    res2 = pg.evaluate("async () => { const T = document.getElementById('T'); return await T._t(); }")
    glb2 = pg.evaluate("!!document.getElementById('T')._glb")
    ok2 = "150 cm³" in res2
    print("排水法：", res2.replace("\n", " ")[:80], "｜Blender 土豆：", glb2, "｜", "✅" if ok2 and glb2 else "❌", "｜页面报错", len(errs), errs[:2])
    code = code or (0 if ok1 and glb and ok2 and glb2 and not errs else 1); br.close()
print("5下 总结果：", "通过" if code == 0 else "有没通过的项")
sys.exit(code)
