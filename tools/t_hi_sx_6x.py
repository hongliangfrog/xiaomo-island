from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学六年级下册（6下）页面总测试：2D 全检查 + 3D 实验室（软件渲染）+ 五个 3D 实验室各走一遍。
用法：flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_sx_6x.py"""
import os
import subprocess
import sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, BOOK="6下")
code = 0
for extra in ([], ["--3d"]):
    r = subprocess.run([sys.executable, os.path.join(HERE, "t_hi_sx.py"), *extra], env=env)
    code = code or r.returncode
OPEN = "(name => { const L = Object.values(LABS).flat().find(L => L.name === name); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T'; m.append(el); L.run(el); })"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/web/math/六年级下册.html#/"); pg.wait_for_timeout(1200)
    checks = []
    for name, want, glb in [("3D 圆柱的展开", "345.4 cm²", True), ("3D 圆柱切拼", "V = Sh = πr²h", False), ("3D 瓶子倒过来", "1256 mL", True),
                            ("3D 等底等高倒沙子", "V圆锥 = ⅓ V圆柱", False), ("3D 自行车里的数学", "48 ÷ 16 = 3 圈", True)]:
        pg.evaluate(OPEN + f"('{name}')"); pg.wait_for_timeout(3000)
        res = pg.evaluate("async () => (await document.getElementById('T')._t()).replace(/\\s+/g, ' ')")
        g = pg.evaluate("!!document.getElementById('T')._glb")
        ok = want in res and (g or not glb)
        print(name, "：", res[:100], "｜Blender：", g, "｜", "✅" if ok else "❌")
        checks.append(ok)
    print("页面报错", len(errs), errs[:2])
    code = code or (0 if all(checks) and not errs else 1); br.close()
print("6下 总结果：", "通过" if code == 0 else "有没通过的项")
sys.exit(code)
