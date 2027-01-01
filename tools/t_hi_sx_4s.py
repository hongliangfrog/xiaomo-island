from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学四年级上册（4上）页面总测试：2D 页面（本领 300 题、例题动画、单元页、实验室）+ 3D 实验室（软件渲染）。
用法：flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_sx_4s.py"""
import os
import subprocess
import sys
HERE = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, BOOK="4上")
code = 0
for extra in ([], ["--3d"]):
    r = subprocess.run([sys.executable, os.path.join(HERE, "t_hi_sx.py"), *extra], env=env)
    code = code or r.returncode
# 烙饼实验室：照"最省时间"的烙法走一遍，确认 3 次烙完 6 个面，并确认 Blender 模型加载上了
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/四年级上册.html#/"); pg.wait_for_timeout(1200)
    pg.evaluate("(() => { const L = Object.values(LABS).flat().find(L => L.name === '3D 烙饼'); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T'; m.append(el); L.run(el); })()"); pg.wait_for_timeout(2500)
    plan = [[0, 1], [1, 2], [1, 2]]   # 第 1 次 ①②；第 2 次先把 ① 翻面再放 ③；这里用同一套钩子：选中、必要时翻面、烙
    run = """async () => { const g = document.getElementById('T')._g; const out = [];
      g.pick(0); g.pick(1); await g.cook(); await new Promise(r => setTimeout(r, 300));          /* 第 1 次：① ② */
      g.pick(0); await g.flip(); g.pick(2); await g.cook(); await new Promise(r => setTimeout(r, 300));   /* 第 2 次：① 翻面 + ③ */
      g.pick(1); g.pick(2); await g.flip(); await g.cook();                                         /* 第 3 次：② ③ 翻面后一起烙 */ return document.getElementById('T')._t() + ' | ' + document.querySelector('#T .lab3d-narr').textContent.slice(0, 40); }"""
    res = pg.evaluate(run); print("烙饼实验室走一遍：", res, "｜Blender 模型已换上：", pg.evaluate("!!document.getElementById('T')._glb"))
    ok = "rounds=3" in res and "faces=222" in res
    print("烙饼：", "3 次烙完 6 个面 ✅" if ok else "没有烙完 ❌", "｜页面报错", len(errs)); code = code or (0 if ok and not errs else 1); br.close()
print("4上 总结果：", "通过" if code == 0 else "有没通过的项")
sys.exit(code)
