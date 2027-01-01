from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""新版数学页面（web/math/新版上册.html）自检：
1 单元、知识点、本领、实验室、例题的对应关系；2 每个本领出 300 道题检查；3 每道例题、每个"练习题→讲解"快进跑一遍；
4 主要路由都打开；5 二维实验室（算式拆一拆、线和角）用测试钩子点一点。3D 实验室另用 t_math_new3d.py（要 WebGL）"""
import json
import sys

from playwright.sync_api import sync_playwright

U = f"file://{_PROJECT_ROOT}/web/math/新版上册.html"
MAP = r"""() => {
  const out = { units: [], badKP: [], hidden: Object.values(SK).filter(s => !s.unit).map(s => s.id), active: Object.values(SK).filter(s => s.unit).length };
  for (const u of MU.units) {
    const kps = (KP.units[u.n] || []), labs = (LABS[u.n] || []).map(L => L.name), ex = exampleList(u.n).map(e => e.id), ss = unitSkills(u.n).map(s => s.id);
    for (const k of kps) { for (const id of k.sk) if (!SK[id] || !SK[id].unit) out.badKP.push(`${u.n} ${k.t}: 本领 ${id}`); for (const n of k.lab) if (!labs.includes(n)) out.badKP.push(`${u.n} ${k.t}: 实验室 ${n}`); }
    out.units.push(`${u.n} ${u.title}｜知识点 ${kps.length}｜本领 ${isReviewUnit(u.n) ? '全册' : ss.join(',')}｜实验室 ${labs.join('、')}｜例题 ${ex.join(' ')}`);
  }
  out.noExplain = Object.values(SK).filter(s => s.unit && !EXP[s.id] && !EXAMPLES.some(e => e.skills.includes(s.id))).map(s => s.id);
  return out;
}"""
GEN = r"""() => {
  const bad = {};
  for (const [id, s] of Object.entries(SK)) {
    if (!s.unit) continue;
    for (let i = 0; i < 300; i++) {
      let p; try { p = s.gen(); } catch (e) { (bad[id] ??= []).push('异常 ' + e.message); break; }
      const txt = String(p.q) + ' ' + String(p.explain || ''), err = [];
      if (/NaN|undefined|Infinity|\[object/.test(txt)) err.push('文字里有 NaN/undefined: ' + txt.slice(0, 80));
      if (p.type === 'choice') {
        if (!p.opts || !p.opts.map(String).includes(String(p.a))) err.push('选项里没有答案: ' + String(p.a).slice(0, 40));
        if (p.opts && new Set(p.opts.map(String)).size !== p.opts.length) err.push('选项重复');
        if (p.opts && p.opts.length < 2) err.push('选项太少');
      } else if (p.type !== 'col') {
        const n = (String(p.q).match(/⟦⟧/g) || []).length, a = [].concat(p.a);
        if (n !== a.length) err.push(`空格 ${n} 个，答案 ${a.length} 个: ${String(p.q).slice(0, 60)}`);
        if (a.some(v => v === undefined || v === null || (typeof v === 'number' && (!isFinite(v) || v < 0 || !Number.isInteger(v))))) err.push('答案无效 ' + a + ' ' + String(p.q).slice(0, 50));
      }
      if (err.length) { (bad[id] ??= []).push(...err); if (bad[id].length > 3) break; }
    }
  }
  return bad;
}"""
EX = r"""async () => {
  const out = [], bad = t => /undefined|NaN|\[object|Infinity/.test(String(t));
  const run = async L => {
    const svg = sv('svg', { viewBox: '0 0 960 540', width: 960, height: 540 }); document.body.append(svg);
    ['bg', 'main', 'hl', 'top'].forEach(n => { BD.L[n] = sv('g', {}, svg); });
    const sc = L.setup ? L.setup() : {};
    for (const st of L.steps) {
      if (bad(st.say)) throw new Error('旁白有问题：' + st.say.slice(0, 80));
      if (st.do) await st.do(sc);
      if (st.ask) { if (!st.ask.opts.map(String).includes(String(st.ask.a))) throw new Error('答案不在选项里：' + st.ask.q + ' ' + String(st.ask.a).slice(0, 40)); if (new Set(st.ask.opts.map(String)).size !== st.ask.opts.length) throw new Error('猜一猜选项重复：' + st.ask.q); if (bad(st.ask.q + st.ask.opts.join(',') + (st.ask.ok || '') + (st.ask.no || ''))) throw new Error('猜一猜有 undefined：' + st.ask.q); if (st.ask.after) await st.ask.after(sc); }
    }
    if (L.tryit) { for (let i = 0; i < 6; i++) { const t = L.tryit(); if (t.opts && !t.opts.map(String).includes(String(t.a))) throw new Error('试一试答案不在选项里 ' + t.q.slice(0, 40)); if (t.opts && new Set(t.opts.map(String)).size !== t.opts.length) throw new Error('试一试选项重复'); if (bad(plainQ(t.q))) throw new Error('试一试有 undefined'); } }
    const n = svg.querySelectorAll('*').length, txt = svg.textContent; svg.remove(); if (bad(txt)) throw new Error('画面文字有 undefined/NaN：' + txt.match(/.{0,20}(undefined|NaN).{0,20}/)[0]); return n;
  };
  BD.fast = true;
  for (const ex of EXAMPLES) { try { const n = await run(withBook(ex, ex.build())); out.push([ex.id, 'ok', n]); } catch (e) { out.push([ex.id, 'ERR', String(e && e.message || e).slice(0, 220)]); } }
  for (const id of Object.keys(EXP)) {
    if (!SK[id] || !SK[id].unit) continue;
    let ok = 0, none = 0;
    for (let i = 0; i < 12; i++) { const p = SK[id].gen(); let L; try { L = normL(EXP[id](p)); if (!L) { none++; continue; } await run(L); ok++; } catch (e) { out.push(['EXP:' + id, 'ERR', String(e && e.message || e).slice(0, 200), JSON.stringify(p).slice(0, 160)]); break; } }
    out.push(['EXP:' + id, 'ok', ok, none]);
  }
  BD.fast = false;
  return out;
}"""
LAB2 = r"""async () => {
  const out = [], find = n => Object.values(LABS).flat().find(L => L.name === n);
  for (const n of ['算式拆一拆', '线和角', '尺子放大镜', '切蛋糕', '面积图看乘法']) {
    const L = find(n); if (!L) { out.push(n + ' 没有登记'); continue; }
    const el = document.createElement('div'); document.body.append(el);
    try { L.run(el); await new Promise(r => setTimeout(r, 150)); out.push(n + ' 打开 ok，文字 ' + el.innerText.length); } catch (e) { out.push(n + ' ERR ' + e.message); el.remove(); continue; }
    const g = el._g3;
    if (n === '算式拆一拆') { let steps = 0; for (let k = 0; k < 6 && g.tok().length > 1; k++) { g.pick(g.firstOp()); steps++; } out.push(`  算到底 ${steps} 步，结果 ${g.tok().join(' ')}，${el.querySelector('.narr').textContent.slice(0, 40)}`); }
    if (n === '线和角') { const r = []; for (const d of [40, 88, 120]) { g.setDeg(d); r.push(d + '°→' + g.kind()); } const t = g.quiz(); g.setDeg(t === '锐角' ? 45 : t === '直角' ? 90 : 135); r.push('考考我 ' + t + ' ' + g.check()); for (const k of ['seg', 'ray', 'line', 'dist']) { g.line(k); r.push(k + ':' + g.svg()); } g.angle(); out.push('  ' + r.join('  ')); }
    el.remove();
  }
  return out;
}"""
SHOTS = sys.argv[1:]   # 形如 1-1:3（例题:播放到第几步），s=mixWord:4（本领讲解），u=5（单元页），lab=线和角
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append(pg.url.split('#')[-1] + " PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    pg.goto(U + "#/"); pg.wait_for_timeout(1500)
    if not SHOTS:
        print("首页：", pg.evaluate("document.querySelector('.m-hero h1').textContent"), "｜", pg.evaluate("[...document.querySelectorAll('.m-unit h3')].map(x => x.textContent).join(' / ')"))
        m = pg.evaluate(MAP)
        print("\n".join(m["units"]))
        print("在用的本领", m["active"], "｜藏起来的旧本领", len(m["hidden"]), "｜知识点引用有问题", m["badKP"] or "无", "｜没有讲解的本领", m["noExplain"] or "无")
        bad = pg.evaluate(GEN)
        print("出题检查：", "全部通过" if not bad else json.dumps(bad, ensure_ascii=False)[:1500])
        res = pg.evaluate(EX)
        ok = [r for r in res if r[1] == "ok"]
        print("例题讲解", len([r for r in ok if not r[0].startswith('EXP')]), "/", len([r for r in res if not r[0].startswith('EXP')]), "｜练习讲解", " ".join(f"{r[0][4:]}:{r[2]}/{r[2] + r[3]}" for r in ok if r[0].startswith('EXP')))
        for r in res:
            if r[1] == "ERR":
                print("  ERR", r[0], r[2], r[3] if len(r) > 3 else "")
        for r in ["#/u/%d" % n for n in range(1, 8)] + ["#/review", "#/parent", "#/quest"]:
            pg.evaluate(f"location.hash = '{r}'"); pg.wait_for_timeout(350)
        print("闯关关卡：", pg.evaluate("mathLevels().map(l => l.title).join('、')")[:400])
        print("\n".join(pg.evaluate(LAB2)))
    for s in SHOTS:
        if s.startswith("u="):
            pg.evaluate(f"location.hash = '#/u/{s[2:]}'"); pg.wait_for_timeout(1200)
            pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/mn_u{s[2:]}.png", full_page=True); continue
        if s.startswith("lab="):
            pg.evaluate(f"(() => {{ const L = Object.values(LABS).flat().find(L => L.name === '{s[4:]}'); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; m.append(el); L.run(el); }})()"); pg.wait_for_timeout(1500)
            pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/mn_lab_{s[4:]}.png"); continue
        eid, k = s.split(":")
        if eid.startswith("s="):
            pg.evaluate(f"XS.voice = false; explainFor('{eid[2:]}', SK['{eid[2:]}'].gen())(); XP.pause(true);")
        else:
            pg.evaluate(f"XS.voice = false; playExample('{eid}'); XP.pause(true);")
        pg.wait_for_timeout(300)
        pg.evaluate(f"XP.goto({k})"); pg.wait_for_timeout(1000)
        pg.screenshot(path=f"{_PROJECT_ROOT}/scratch/shots/mn_{eid.replace('=', '_')}_{k}.png")
        pg.evaluate("XP.close()")
    print("errors:", len(errs), json.dumps(errs[:10], ensure_ascii=False)[:1500])
    br.close()
