from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""新版语文页面自检：主要路由都打开一遍，收集报错；专题互动都能打开"""
from playwright.sync_api import sync_playwright
U = f"file://{_PROJECT_ROOT}/web/chinese/新版上册.html"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860}); errs = []
    pg.on("pageerror", lambda e: errs.append(pg.url.split('#')[-1] + " " + str(e)[:200]))
    pg.goto(U + "#/"); pg.wait_for_timeout(1500)
    print("home:", pg.evaluate("document.querySelector('.hero-map .title').textContent"), "| spots:", pg.evaluate("[...document.querySelectorAll('.spot .tag')].map(t => t.textContent).join(' ')"))
    routes = ["#/u/%d" % n for n in range(1, 9)] + ["#/l/%d" % n for n in range(1, 27)] + ["#/x/%d" % i for i in range(23)] + ["#/bank", "#/review", "#/parent", "#/quest"]
    for r in routes:
        pg.evaluate(f"location.hash = '{r}'"); pg.wait_for_timeout(250)
    print("lesson 9:", pg.evaluate("(location.hash = '#/l/9', 1)") and "", end="")
    pg.wait_for_timeout(400)
    print(pg.evaluate("document.querySelector('main').innerText.slice(0, 160).replace(/\\n+/g, ' | ')"))
    sp = pg.evaluate("Object.entries(SPECIAL).map(([k, v]) => k + ':' + v.name).join('  ')")
    print("special:", sp)
    # 打开每个专题玩法，看能不能运行
    res = pg.evaluate("""async () => { const out = []; for (const [n, sp] of Object.entries(SPECIAL)) { const l = LES[+n]; if (!l) { out.push(n + ' 没有这课'); continue; }
        for (const g of (sp.play || [])) { const panel = document.createElement('div'); document.body.append(panel); try { g.run(panel, l, () => {}, () => {}); await new Promise(r => setTimeout(r, 120)); out.push(n + ' ' + g.name + ' ok ' + panel.innerText.length); } catch (e) { out.push(n + ' ' + g.name + ' ERR ' + e.message); } panel.remove(); Voice.stop(); }
        if (sp.read) { const panel = document.createElement('div'); document.body.append(panel); try { sp.read(panel, l); out.push(n + ' read ok'); } catch (e) { out.push(n + ' read ERR ' + e.message); } panel.remove(); } }
      return out; }""")
    print("\n".join(r for r in res if 'ERR' in r or '没有' in r) or "专题全部能打开：%d 个" % len(res))
    print("garden u3:", pg.evaluate("JSON.stringify((UNIT[3].garden || {}).xiezi || []).slice(0, 120)"))
    print("errors:", errs[:8], len(errs))
    br.close()
