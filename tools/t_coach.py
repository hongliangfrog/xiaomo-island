from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""英语 AI 陪练冒烟测试：课文情景演练（假装说话）+ 自由聊天（要开小墨老师）。用法：python t_coach.py [页面 单元 栏目]，例如 外研上册.html 1 1-4"""
import sys

from playwright.sync_api import sync_playwright
B = f"file://{_PROJECT_ROOT}/web/english/"
PAGE, UNIT, SEC = (sys.argv[1:4] + ["", "", ""])[:3] if len(sys.argv) > 1 else ("index.html", "1", "")
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 900}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and "ERR_CONNECTION_REFUSED" not in m.text and errs.append("CE " + m.text[:200]))   # 小墨老师没开时连不上本机服务，是正常的
    pg.goto(B + f"{PAGE}#/u/{UNIT}/coach" + (f"/{SEC}" if SEC else "")); pg.wait_for_timeout(1800)
    print("tabs:", pg.evaluate("[...document.querySelectorAll('.stations .st')].map(b => b.textContent.trim()).join(' | ')"))
    print("modes:", pg.evaluate("[...document.querySelectorAll('.co-body')].length"), pg.evaluate("document.querySelector('.co-st').textContent"))
    pg.evaluate("""XEar.listen = async () => ({ ok: true, text: window.__say || '' }); Voice.play = () => new Promise(r => setTimeout(() => r(true), 60)); XVoice.say = () => Promise.resolve(true);""")
    pg.evaluate("[...document.querySelectorAll('.co-body button')].find(b => b.textContent.includes('开始演练')).click()")
    for k in range(30):
        pg.wait_for_timeout(700)
        st = pg.evaluate("""(() => { const m = [...document.querySelectorAll('.co-mic')].find(b => b.isConnected && !b.classList.contains('hide')); if (!m) return document.querySelector('.co-sum') ? 'done' : 'wait';
          const en = m.closest('.co-tx').querySelector('.co-en').textContent; window.__say = ''; return 'turn:' + en; })()""")
        if st == 'done': break
        if st.startswith('turn:'):
            # 第一次故意说错一半，第二次说对
            line = pg.evaluate("(() => { const it = [...document.querySelectorAll('.co-b.me')].pop(); return it ? it.querySelector('.co-zh').textContent : ''; })()")
            pg.evaluate("""(() => { const b = [...document.querySelectorAll('.co-b.me')].pop(); const zh = b.querySelector('.co-zh').textContent;
              const L = ES.units.flatMap(u => u.secs.flatMap(s => s.shots.flatMap(sh => sh.items))).find(it => it.zh === zh && it.o !== undefined); window.__full = L ? L.t : 'hello'; window.__say = window.__say2 ? window.__full : window.__full.split(' ').slice(0, 1).join(' '); window.__say2 = !window.__say2; })()""")
            pg.evaluate("[...document.querySelectorAll('.co-mic')].find(b => !b.classList.contains('hide')).click()")
            pg.wait_for_timeout(900)
            print("  ", st[:60], "->", pg.evaluate("(() => { const r = [...document.querySelectorAll('.co-res')].pop(); return r ? r.textContent.slice(0, 120) : ''; })()"))
    print("summary:", pg.evaluate("(document.querySelector('.co-sum') || {}).textContent"))
    print("brain say:", pg.evaluate("Object.keys(Brain.d.sk).filter(k => k.includes('say:')).map(k => k + ' n=' + Brain.d.sk[k].n + ' ok=' + Brain.d.sk[k].ok)"))
    if not pg.evaluate("XNet.ok"):
        print("小墨老师没开：跳过自由聊天"); print("errors:", errs); pg.evaluate("localStorage.removeItem('brain-v1')"); br.close(); sys.exit(0)
    pg.evaluate("[...document.querySelectorAll('.co-row button')].find(b => b.textContent.includes('自由聊天')).click()")
    for i in range(30):
        pg.wait_for_timeout(1000)
        t = pg.evaluate("(() => { const b = [...document.querySelectorAll('.co-chat .co-b:not(.me) .co-en')].pop(); return b ? b.textContent : ''; })()")
        if t: break
    print("AI:", t, "| opts:", pg.evaluate("[...document.querySelectorAll('.co-opts button')].map(b => b.textContent)"))
    pg.evaluate("(() => { const b = document.querySelector('.co-opts button'); if (b) b.click(); })()")
    for i in range(30):
        pg.wait_for_timeout(1000)
        n = pg.evaluate("document.querySelectorAll('.co-chat .co-b:not(.me)').length")
        if n >= 2: break
    print("fb:", pg.evaluate("[...document.querySelectorAll('.co-fb')].map(x => x.textContent)"), "| AI2:", pg.evaluate("(() => { const b = [...document.querySelectorAll('.co-chat .co-b:not(.me) .co-en')].pop(); return b ? b.textContent : ''; })()"))
    pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/coach.png")
    pg.evaluate("localStorage.removeItem('brain-v1')")
    print("errors:", errs)
    br.close()
