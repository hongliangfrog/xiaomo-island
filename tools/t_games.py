from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
from playwright.sync_api import sync_playwright
R = f"file://{_PROJECT_ROOT}/web/math/index.html"
OPEN = """name => { const ico = { '3D 数轴小青蛙': '🐸', '3D 分数披萨店': '🍕', '3D 拼图周长挑战': '🧩' }[name]; const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === ico + ' 3D'); if (!b) return 'no button'; b.click(); return 'ok'; }"""
G = "[...document.querySelectorAll('*')].find(e => e._g3)._g3"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(R + "#/u/2"); pg.wait_for_timeout(1500)
    print("frog open:", pg.evaluate(OPEN, "3D 数轴小青蛙")); pg.wait_for_timeout(1800)
    r = pg.evaluate("""async () => { const g = %s, s = g.state(), d = s.op === '+' ? s.b : -s.b, sg = Math.sign(d), A = Math.abs(d);
      for (let i = 0; i < Math.floor(A / 10); i++) await g.jump(10 * sg); for (let i = 0; i < A %% 10; i++) await g.jump(sg);
      const e = g.state(); return [s.a, s.op, s.b, e.cur, e.done, e.path.length, document.querySelector('.lab3d-narr').textContent.slice(0, 90)]; }""" % G)
    print("frog:", r)
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/g_frog.png")
    pg.goto(R + "#/u/8"); pg.wait_for_timeout(1500)
    print("pizza open:", pg.evaluate(OPEN, "3D 分数披萨店")); pg.wait_for_timeout(1800)
    r = pg.evaluate("""async () => { const g = %s, [a, d] = g.state().order; await g.cut(d === 2 ? 3 : 2); await g.cut(d); await new Promise(r => setTimeout(r, 600)); for (let i = 0; i < a; i++) g.take(i); await new Promise(r => setTimeout(r, 400)); g.serve(); return [a, d, JSON.stringify(g.state()), document.querySelector('.lab3d-narr').textContent.slice(0, 80)]; }""" % G)
    print("pizza:", r)
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/g_pizza.png")
    r = pg.evaluate("""async () => { const g = %s; g.next(); g.next(); await new Promise(r => setTimeout(r, 900)); const st = g.state(); const b = [...document.querySelectorAll('.lab3d-side button')][0]; if (b) b.click(); return [st.phase, document.querySelector('.lab3d-narr').textContent.slice(0, 90)]; }""" % G)
    print("pizza cmp:", r)
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/g_pizza2.png")
    pg.goto(R + "#/u/7"); pg.wait_for_timeout(1500)
    print("tiles open:", pg.evaluate(OPEN, "3D 拼图周长挑战")); pg.wait_for_timeout(1800)
    r = pg.evaluate("""async () => { const g = %s, out = [], w = ms => new Promise(r => setTimeout(r, ms));
      for (const c of [[1,1],[2,1],[3,1],[4,1]]) g.flip(...c); await w(300); g.check(); out.push(g.solved() + ' ' + JSON.stringify(g.stat()));
      g.next(); for (const c of [[1,1],[2,1],[3,1],[1,2],[2,2],[3,2]]) g.flip(...c); await w(300); g.check(); out.push(g.goal().p + ' ' + g.solved() + ' ' + g.stat().p);
      g.next(); for (const c of [[1,1],[2,1],[3,1],[1,2],[2,2],[3,2]]) g.flip(...c); await w(300); g.check(); out.push('wrong-try ' + g.solved() + ' ' + document.querySelector('.lab3d-narr').textContent.slice(0, 50));
      for (const c of [[1,2],[2,2],[3,2]]) g.flip(...c); for (const c of [[4,1],[5,1],[6,1]]) g.flip(...c); await w(300); g.check(); out.push(g.goal().p + ' ' + g.solved() + ' ' + g.stat().p); return out; }""" % G)
    print("tiles:", r)
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/g_tiles.png")
    print("brain:", pg.evaluate("Brain.d.ev.filter(e => e[2] === 'game').map(e => e[3].g).join(',')"), pg.evaluate("Object.keys(Brain.d.sk).join(',')"))
    print("errors:", errs)
    br.close()
