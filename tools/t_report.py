from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
from playwright.sync_api import sync_playwright
B = f"file://{_PROJECT_ROOT}/"
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pg = br.new_page(viewport={"width": 1200, "height": 900}); errs = []
    pg.on("pageerror", lambda e: errs.append(pg.url[-30:] + " " + str(e)[:300]))
    pg.goto(B + "web/math/index.html#/u/4"); pg.wait_for_timeout(1200)
    pg.evaluate("""(() => {
      for (let i = 0; i < 6; i++) Brain.attempt({ skill: 'colAdd', name: '三位数加法竖式', ok: i > 3, tries: i > 3 ? 1 : 0, ms: 9000, bug: i < 4 ? 'noCarry' : null, q: '271 + 159 = ?', ans: 320 });
      for (let i = 0; i < 5; i++) Brain.attempt({ skill: 'mental2', name: '两位数加减口算', ok: true, ms: 2500 });
      for (let i = 0; i < 5; i++) Brain.attempt({ skill: 'colSub0', name: '被减数中间有 0 的减法', ok: false, tries: 2, ms: 2000, bug: 'zeroBorrow', q: '301 − 145', ans: 266 });
      Brain.ask('为什么满十要进一？', '数学'); Brain.ask('如果没有0会怎样？', '数学'); Brain.reflect('因为个位满了十个就变成一个十', '讲给小墨听', 3);
      for (let k = 1; k <= 9; k += 2) { const key = new Date(Date.now() - k * 864e5).toISOString().slice(0, 10); const d = Brain.day(key); d.ms.sx = (10 + k * 2) * 60000; d.ms.en = 8 * 60000; d.ms.yw = (k % 3) * 6 * 60000; }
      Brain.save(true);
    })()""")
    for f in ("web/english/index.html#/u/2/words", "web/chinese/index.html#/l/3"):
        pg.goto(B + f); pg.wait_for_timeout(1300)
    pg.goto(B + "学习报告.html"); pg.wait_for_timeout(1500)
    print("sections:", pg.evaluate("[...document.querySelectorAll('.rp-sec h2')].map(x => x.textContent).join(' | ')"))
    print("insights:", pg.evaluate("[...document.querySelectorAll('.rp-in b')].map(x => x.textContent).join(' | ')"))
    print("links:", pg.evaluate("[...document.querySelectorAll('.rp-in a, .rp-tbl a')].slice(0, 6).map(a => a.getAttribute('href')).join(' , ')"))
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/report1.png", full_page=False)
    pg.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent.includes('深度分析')).click()")
    for i in range(45):
        pg.wait_for_timeout(1000)
        t = pg.evaluate("document.querySelector('.rp-ai').textContent")
        if pg.evaluate("!document.querySelector('.rp-ai').closest('section').querySelector('button').disabled") and len(t) > 60: break
    print("AI:", t[:700])
    pg.evaluate("document.querySelector('.rp-ai').scrollIntoView()"); pg.wait_for_timeout(300)
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/report2.png")
    print("errors:", errs)
    br.close()
