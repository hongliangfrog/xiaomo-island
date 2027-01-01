from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
from playwright.sync_api import sync_playwright
R = f"file://{_PROJECT_ROOT}/web/math/"
JS = """() => { const out = []; for (const id of Object.keys(SK)) { let n = 0; for (let i = 0; i < 10; i++) { try { if (explainFor(id, SK[id].gen())) n++; } catch (e) { out.push(id + ' ERR ' + e.message); break; } } if (n < 10) out.push(id + ' ' + n + '/10 ' + SK[id].name); } return out; }"""
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pg = br.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    for f in ("index.html", "下册.html"):
        pg.goto(R + f); pg.wait_for_timeout(1000)
        print(f, pg.evaluate(JS))
    print("page errors:", errs)
    br.close()
