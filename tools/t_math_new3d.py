from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""新版数学的 3D 实验室（从不同方向看、纸盒展开、曹冲称象）：打开、用测试钩子操作、截图 _shots/mn3_*.png（软件渲染，慢一点）"""
import json

from playwright.sync_api import sync_playwright

U = f"file://{_PROJECT_ROOT}/web/math/新版上册.html"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
OPEN = """n => { const L = Object.values(LABS).flat().find(L => L.name === n); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; el.id = 'T3'; m.append(el); L.run(el); return !!el._g3; }"""
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    pg.goto(U + "#/"); pg.wait_for_timeout(1500)
    # 从不同方向看
    print("view:", pg.evaluate(OPEN, "3D 从不同方向看")); pg.wait_for_timeout(2500)
    pg.screenshot(path=SHOT + "mn3_view0.png")
    q = pg.evaluate("document.getElementById('T3')._g3.quiz()")
    pg.evaluate(f"document.getElementById('T3')._g3.look('{q}')"); pg.wait_for_timeout(2200)
    pg.screenshot(path=SHOT + "mn3_view1.png")
    print("  quiz dir", q, "| narr:", pg.evaluate("document.querySelector('#T3 .lab3d-narr').textContent.slice(0, 50)"))
    # 纸盒展开：能折成的一个、不能折成的一个
    print("net:", pg.evaluate(OPEN, "3D 纸盒展开")); pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('T3')._g3.fold()"); pg.wait_for_timeout(2600)
    print("  good net folded:", pg.evaluate("document.getElementById('T3')._g3.folded()"), "ok:", pg.evaluate("document.getElementById('T3')._g3.check()"))
    pg.screenshot(path=SHOT + "mn3_net1.png")
    res = pg.evaluate("""async () => { const g = document.getElementById('T3')._g3, out = [];
      for (const rows of [...NEWED.NETS, ...NEWED.BAD]) { g.make(rows); await g.fold(); out.push((NEWED.NETS.includes(rows) ? '能' : '不能') + ':' + (g.check() ? '折成' : '重叠')); await g.fold(); }
      return out.join(' '); }""")
    print("  all nets:", res)
    pg.evaluate("(async () => { const g = document.getElementById('T3')._g3; g.make(NEWED.BAD[2]); await g.fold(); })()"); pg.wait_for_timeout(2600)
    pg.screenshot(path=SHOT + "mn3_net2.png")
    # 曹冲称象：一步一步
    print("swap:", pg.evaluate(OPEN, "3D 曹冲称象")); pg.wait_for_timeout(1800)
    st = pg.evaluate("""async () => { const g = document.getElementById('T3')._g3; for (let i = 0; i < 4; i++) await g.next(); for (let i = 0; i < 10; i++) await g.addStone(); await g.next(); return g.state(); }""")
    pg.wait_for_timeout(800)
    print("  state:", st, "| narr:", pg.evaluate("document.querySelector('#T3 .lab3d-narr').textContent.slice(0, 80)"))
    pg.screenshot(path=SHOT + "mn3_swap.png")
    print("errors:", len(errs), json.dumps(errs[:8], ensure_ascii=False)[:1500])
    br.close()
