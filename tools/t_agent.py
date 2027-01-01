from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""小墨老师冒烟测试（不开 WebGL，省资源）：数学做题记录、误区诊断、分析、对话一次"""
import json
import sys

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/"
ASK = "--ask" in sys.argv
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and "ERR_FILE_NOT_FOUND" not in m.text and "WebGL" not in m.text and errs.append("CE " + m.text[:200]))
    pg.goto(R + "index.html#/u/4"); pg.evaluate("localStorage.removeItem('brain-v1'); Brain.load()"); pg.wait_for_timeout(1500)
    print("XM:", pg.evaluate("!!(window.XM && XM.el)"), "server:", pg.evaluate("XNet.ping(true)"))
    pg.locator("text=只练：三位数加法竖式").first.click(); pg.wait_for_timeout(600)
    for k in range(3):
        kind = pg.evaluate("document.querySelector('.col') ? 'col' : document.querySelector('.choice') ? 'choice' : 'pad'")
        if kind == "col":  # 故意不进位：从个位起逐位写 (a+b)%10
            pg.evaluate("""() => { const p = XM.ctx.problem; const m = p.q; }""")
            ans = pg.evaluate("""() => { const r = document.querySelectorAll('.col .r'); const top = +[...r[1].children].map(c=>c.textContent).join('').trim(); const bot = +[...r[2].children].slice(1).map(c=>c.textContent).join('').trim();
              let a=top,b=bot,res=0,m=1; while(a||b){res+=((a%10+b%10)%10)*m;a=Math.floor(a/10);b=Math.floor(b/10);m*=10;} return String(res); }""")
            for ch in reversed(ans):
                pg.locator(".keypad button", has_text=ch).first.click()
            pg.locator(".keypad .ok").click(); pg.wait_for_timeout(500)
            if pg.locator(".conf button").count():
                pg.locator(".conf button").first.click(); pg.wait_for_timeout(300)
            pg.wait_for_timeout(500)
        print("第", k + 1, "题", kind, "说明:", pg.evaluate("(document.querySelector('.explain')||{}).innerText||''")[:60].replace("\n", " "))
        if pg.locator(".explain .btn").count():
            pg.locator(".explain .btn").first.click(); pg.wait_for_timeout(600)
    print("记录:", pg.evaluate("JSON.stringify(Object.entries(Brain.d.sk).map(([k,s])=>[k,s.n,s.f,Object.keys(s.bugs).join(',')]))"))
    print("分析:", pg.evaluate("Brain.insights().map(i=>i.title).join(' | ')")[:300])
    print("计划:", pg.evaluate("Brain.plan().map(p=>p.t).join(' | ')")[:200])
    print("画像:", pg.evaluate("Brain.profile()")[:200])
    if ASK:
        pg.evaluate("XM.toggle(true); XS.voice = false; XM.user('为什么要从个位加起？')"); pg.wait_for_timeout(9000)
        print("小墨答:", pg.evaluate("XM.msgs.filter(m=>m.who==='bot').slice(-1)[0].text")[:200])
    print("errors:", json.dumps(errs, ensure_ascii=False)[:1500])
    br.close()
