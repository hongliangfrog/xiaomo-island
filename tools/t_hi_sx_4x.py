from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学四年级下册（4下）页面总测试：2D 全检查 + 3D 实验室（软件渲染）+ 鸡兔同笼抬脚法走一遍。
用法：flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_sx_4x.py"""
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, BOOK="4下")
code = 0
for extra in ([], ["--3d"]):
    r = subprocess.run([sys.executable, os.path.join(HERE, "t_hi_sx.py"), *extra], env=env)
    code = code or r.returncode
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/四年级下册.html#/"); pg.wait_for_timeout(1200)
    pg.evaluate("(() => { const L = Object.values(LABS).flat().find(L => L.name === '3D 鸡兔同笼：抬脚法'); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T'; m.append(el); L.run(el); })()"); pg.wait_for_timeout(3000)
    res = pg.evaluate("async () => { const g = document.getElementById('T')._g; await g.step1(); const a = document.getElementById('T')._t(); await g.step2(); return a + ' | ' + document.getElementById('T')._t() + ' | ' + document.querySelector('#T .lab3d-narr').textContent.slice(0, 60); }")
    glb = pg.evaluate("!!document.getElementById('T')._glb")
    ok = "stand=13" in res.split("|")[0] and "stand=5" in res.split("|")[1]
    print("鸡兔同笼抬脚法：", res, "｜Blender 模型：", glb, "｜", "✅" if ok and glb else "❌", "｜页面报错", len(errs))
    code = code or (0 if ok and glb and not errs else 1); br.close()
print("4下 总结果：", "通过" if code == 0 else "有没通过的项")
sys.exit(code)
