from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""数学动画讲解自检（快进模式，不开 WebGL）：每道例题、每个"练习题→讲解"都完整跑一遍，
检查报错、猜一猜的答案在不在选项里、旁白里有没有 undefined/NaN。可选：截几张图 _shots/ex_*.png"""
import json
import sys

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/web/math/"
JS = r"""async () => {
  const out = [], bad = t => /undefined|NaN|\[object|Infinity/.test(String(t));
  const run = async L => {
    const svg = sv('svg', { viewBox: '0 0 960 540', width: 960, height: 540 }); document.body.append(svg);
    ['bg', 'main', 'hl', 'top'].forEach(n => { BD.L[n] = sv('g', {}, svg); });
    const sc = L.setup ? L.setup() : {};
    for (const st of L.steps) {
      if (bad(st.say)) throw new Error('旁白有问题：' + st.say.slice(0, 80));
      if (st.do) await st.do(sc);
      if (st.ask) { if (!st.ask.opts.map(String).includes(String(st.ask.a))) throw new Error('答案不在选项里：' + st.ask.q + ' ' + st.ask.a + ' / ' + st.ask.opts.join(',')); if (bad(st.ask.q + st.ask.opts.join(',') + (st.ask.ok || '') + (st.ask.no || ''))) throw new Error('猜一猜有 undefined：' + st.ask.q); if (st.ask.after) await st.ask.after(sc); }
    }
    if (L.tryit) { const t = L.tryit(); if (t.opts && !t.opts.map(String).includes(String(t.a))) throw new Error('试一试答案不在选项里'); if (bad(t.q)) throw new Error('试一试有 undefined'); }
    const n = svg.querySelectorAll('*').length; svg.remove(); return n;
  };
  BD.fast = true;
  for (const ex of EXAMPLES) { try { const n = await run(withBook(ex, ex.build())); out.push([ex.id, 'ok', n]); } catch (e) { out.push([ex.id, 'ERR', String(e && e.message || e).slice(0, 220)]); } }
  for (const id of Object.keys(EXP)) {
    if (!SK[id]) continue;
    let ok = 0, none = 0;
    for (let i = 0; i < 12; i++) { const p = SK[id].gen(); let L; try { L = normL(EXP[id](p)); if (!L) { none++; continue; } await run(L); ok++; } catch (e) { out.push(['EXP:' + id, 'ERR', String(e && e.message || e).slice(0, 200), JSON.stringify(p).slice(0, 160)]); break; } }
    out.push(['EXP:' + id, 'ok', ok, none]);
  }
  BD.fast = false;
  return out;
}"""
SHOTS = sys.argv[1:]
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:300]))
    for f in ("index.html", "下册.html"):
        pg.goto(R + f + "#/"); pg.wait_for_timeout(1500)
        res = pg.evaluate(JS)
        ok = [r for r in res if r[1] == "ok"]
        er = [r for r in res if r[1] == "ERR"]
        print(f, "例题", len([r for r in ok if not r[0].startswith('EXP')]), "/", len([r for r in res if not r[0].startswith('EXP')]), "练习讲解", " ".join(f"{r[0][4:]}:{r[2]}/{r[2] + r[3]}" for r in ok if r[0].startswith('EXP')))
        for r in er:
            print("  ERR", r[0], r[2], r[3] if len(r) > 3 else "")
    for s in SHOTS:  # 形如 上:37-1:4  （册:例题:播放到第几步）
        vol, eid, k = s.split(":")
        pg.goto(R + ("index.html" if vol == "上" else "下册.html") + "#/"); pg.wait_for_timeout(1200)
        if eid.startswith("s="):  # 练习题讲解：s=本领id，用随机出的一道题
            pg.evaluate(f"XS.voice = false; explainFor('{eid[2:]}', SK['{eid[2:]}'].gen())(); XP.pause(true);")
        else:
            pg.evaluate(f"XS.voice = false; playExample('{eid}'); XP.pause(true);")
        pg.wait_for_timeout(300)
        pg.evaluate(f"XP.goto({k})"); pg.wait_for_timeout(900)
        pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/ex_{vol}{eid}_{k}.png")
    print("errors:", json.dumps(errs, ensure_ascii=False)[:1200])
    br.close()
