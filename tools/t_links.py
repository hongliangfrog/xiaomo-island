from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""学习报告里"去练练"的链接：同一册有新旧两版课本，记录是哪一版的就去哪一版"""
from playwright.sync_api import sync_playwright

JS = r"""() => {
  Brain.d.cat['sx上'] = { pg: 'web/math/新版上册.html', items: [{ sk: ['viewWho'], href: '#/u/1' }] };
  Brain.d.cat['en上'] = { pg: 'web/english/外研上册.html', items: [{ sk: ['w:red'], href: '#/u/2/words' }] };
  const want = { 'sx上:viewWho': 'web/math/新版上册.html#/u/1', 'sx上:readclock': 'web/math/index.html#/', 'en上:say:W1-4': 'web/english/外研上册.html#/u/1/coach/1-4',
    'en上:say:1-1': 'web/english/index.html#/u/1/coach/1-1', 'en上:chat:WuP': 'web/english/外研上册.html#/u/P/coach/chat', 'en上:w:red': 'web/english/外研上册.html#/u/2/words',
    'en上:w:crayon': 'web/english/index.html#/', 'yw上:c:恒': 'web/chinese/新版上册.html#/bank', 'sx下:areaRect': 'web/math/下册.html#/' };
  return Object.entries(want).map(([k, w]) => { const got = RP.linkOf(k); return (got === w ? 'ok  ' : 'BAD ') + k + ' → ' + got; }).join('\n');
}"""
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pg = br.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"file://{_PROJECT_ROOT}/学习报告.html"); pg.wait_for_timeout(1200)
    print(pg.evaluate(JS))
    print("errors", errs)
    br.close()
