from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
from playwright.sync_api import sync_playwright
B = f"file://{_PROJECT_ROOT}/"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    ctx = br.new_context(); pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(B + "web/math/index.html#/"); pg.wait_for_timeout(900)
    pg.evaluate("localStorage.removeItem('brain-v1'); location.reload()"); pg.wait_for_timeout(1200)
    pg.evaluate("location.hash = '#/u/2'"); pg.wait_for_timeout(700)
    pg.evaluate("Brain.attempt({ skill: 'mental2', name: 'x', ok: true }); Brain.attempt({ skill: 'timeconv', name: 'y', ok: true })")
    print('math blind:', pg.evaluate("Brain.blind().map(b => b.u + ' ' + b.t)"))
    for f in ("web/english/index.html#/u/1/words", "web/chinese/index.html#/l/2"):
        pg.goto(B + f); pg.wait_for_timeout(1500)
    print('cat keys:', pg.evaluate("Object.keys(Brain.d.cat).map(k => k + ':' + Brain.d.cat[k].items.length)"))
    print('all blind:', pg.evaluate("Brain.blind().map(b => b.sv + ' ' + b.u + ' ' + b.t)"))
    print('insight:', pg.evaluate("Brain.insights().filter(i => /没碰过/.test(i.title)).map(i => i.kid + ' || ' + i.parent).join('\\n')"))
    pg.evaluate("localStorage.removeItem('brain-v1')")
    print('errors:', errs)
    br.close()
