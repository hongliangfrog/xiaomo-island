from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""四到六年级数学页面通用自检（BOOK=4上 选书，页面 web/math/{G}年级{V}册.html）：
1 单元、知识点、本领、实验室、例题的对应关系；2 每个本领出 300 道题检查（答案、空格、选项、新键够不够、答案按自己的判对规则算对）；
3 每道例题、每个"练习题→讲解"快进放一遍，猜一猜/试一试答案在选项里；4 所有路由打开；5 每个 2D 实验室打开（有测试钩子 el._t 的跑一遍）；
6 --3d：用软件渲染打开每个 3D 实验室；7 截图：u=单元号、lab=实验室名、例题id:步、s=本领id:步、home
用法：BOOK=4上 python3 tools/t_hi_sx.py [--3d] [截图参数…]；截图在 .agents/tasks/hi-sx-{code}/screens/"""
import json
import os
import sys
from playwright.sync_api import sync_playwright

BOOK = os.environ.get("BOOK", "4上")
G = {"4": "四", "5": "五", "6": "六"}[BOOK[0]]
CODE = BOOK[0] + ("s" if BOOK[1] == "上" else "x")
U = f"file://{_PROJECT_ROOT}/web/math/{G}年级{BOOK[1]}册.html"
SHOT = f"{_PROJECT_ROOT}/.agents/tasks/hi-sx-{CODE}/screens/"
os.makedirs(SHOT, exist_ok=True)
MAP = r"""() => {
  const out = { units: [], badKP: [], nSK: Object.values(SK).filter(s => s.unit).length, nKP: 0, nLab: 0, n3D: 0, nEx: EXAMPLES.length };
  for (const u of MU.units) {
    const kps = (KP.units[u.n] || []), labs = (LABS[u.n] || []).map(L => L.name), ex = exampleList(u.n).map(e => e.id), ss = unitSkills(u.n).map(s => s.id);
    out.nKP += kps.length; out.nLab += labs.length; out.n3D += labs.filter(n => n.startsWith('3D')).length;
    for (const k of kps) { for (const id of k.sk) if (!SK[id] || !SK[id].unit) out.badKP.push(`${u.n} ${k.t}: 本领 ${id}`); for (const n of k.lab) if (!labs.includes(n)) out.badKP.push(`${u.n} ${k.t}: 实验室 ${n}`); if (!k.sk.length && !k.lab.length) out.badKP.push(`${u.n} ${k.t}: 没有本领也没有实验室`); }
    if (!isReviewUnit(u.n) && !labs.length) out.badKP.push(`${u.n} 单元没有实验室`);
    out.units.push(`${u.n} ${u.title}｜知识点 ${kps.length}｜本领 ${isReviewUnit(u.n) ? '全册' : ss.join(',')}｜实验室 ${labs.join('、')}｜例题 ${ex.length}`);
  }
  const inKP = new Set(Object.values(KP.units).flat().flatMap(k => k.sk));
  out.notInKP = Object.values(SK).filter(s => s.unit && !inKP.has(s.id)).map(s => s.id);
  out.noExplain = Object.values(SK).filter(s => s.unit && !EXP[s.id] && !EXAMPLES.some(e => e.skills.includes(s.id))).map(s => s.id);
  out.exNoSkill = EXAMPLES.filter(e => !e.skills.some(id => SK[id])).map(e => e.id);
  out.dataNoEx = (window.EXDATA || []).filter(d => d.n && !EXAMPLES.some(e => e.id === d.id)).map(d => d.id);
  return out;
}"""
GEN = r"""() => {
  const bad = {}, cnt = {};
  for (const [id, s] of Object.entries(SK)) {
    if (!s.unit) continue;
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      let p; try { p = s.gen(); } catch (e) { (bad[id] ??= []).push('异常 ' + e.message); break; }
      const txt = String(p.q) + ' ' + String(p.explain || ''), err = [];
      seen.add(plainQ(p.q) + '|' + [].concat(p.a).join(',') + '|' + (typeof p.pic === 'string' ? p.pic.length + p.pic.slice(0, 400) : ''));
      if (/NaN|undefined|Infinity|\[object|null/.test(txt)) err.push('文字里有 NaN/undefined: ' + txt.slice(0, 80));
      if (!p.explain) err.push('没有讲解 explain');
      if (p.type === 'choice') {
        if (!p.opts || !p.opts.map(String).includes(String(p.a))) err.push('选项里没有答案: ' + String(p.a).slice(0, 40));
        if (p.opts && new Set(p.opts.map(String)).size !== p.opts.length) err.push('选项重复 ' + p.opts.join('|').slice(0, 80));
        if (p.opts && p.opts.length < 2) err.push('选项太少');
        if (p.opts && p.opts.some(o => /undefined|NaN/.test(String(o)))) err.push('选项有 undefined');
      } else if (p.type === 'col') {
        const c = p.col, r = c.op === '+' ? c.top + c.bot : c.op === '-' ? c.top - c.bot : c.top * c.bot;
        if (r !== c.res) err.push(`竖式结果不对 ${c.top}${c.op}${c.bot}=${c.res}`);
      } else {
        const n = (String(p.q).match(/⟦⟧/g) || []).length, a = [].concat(p.a).map(String);
        if (n !== a.length) err.push(`空格 ${n} 个，答案 ${a.length} 个: ${String(p.q).slice(0, 60)}`);
        if (a.some(v => v === '' || /undefined|NaN|Infinity/.test(v))) err.push('答案无效 ' + a);
        if (!ansAll(a, a, p)) err.push('答案按自己的判对规则不算对 ' + a + ' eq=' + p.eq);
        const keys = new Set(['0','1','2','3','4','5','6','7','8','9','.', ...extraKeys(p)]);
        for (const v of a) for (const ch of normA(v)) if (!keys.has(ch)) { err.push(`答案里的"${ch}"键盘上没有：${v}`); break; }
        if (a.some(v => normA(v).length > (p.maxLen || 14))) err.push('答案太长，键盘输不下 ' + a);
      }
      if (err.length) { (bad[id] ??= []).push(...err); if (bad[id].length > 3) break; }
    }
    cnt[id] = seen.size;
    if (seen.size < 12) (bad[id] ??= []).push(`300 题里只有 ${seen.size} 种不同的题`);
  }
  return { bad, cnt };
}"""
EX = r"""async () => {
  const out = [], bad = t => /undefined|NaN|\[object|Infinity/.test(String(t));
  const run = async L => {
    const svg = sv('svg', { viewBox: '0 0 960 540', width: 960, height: 540 }); document.body.append(svg);
    ['bg', 'main', 'hl', 'top'].forEach(n => { BD.L[n] = sv('g', {}, svg); });
    const sc = L.setup ? L.setup() : {}; let asks = 0;
    for (const st of L.steps) {
      if (bad(st.say)) throw new Error('旁白有问题：' + st.say.slice(0, 80));
      if (st.do) await st.do(sc);
      if (st.ask) { asks++; if (!st.ask.opts.map(String).includes(String(st.ask.a))) throw new Error('答案不在选项里：' + st.ask.q + ' ' + String(st.ask.a).slice(0, 40)); if (new Set(st.ask.opts.map(String)).size !== st.ask.opts.length) throw new Error('猜一猜选项重复：' + st.ask.q); if (bad(st.ask.q + st.ask.opts.join(',') + (st.ask.ok || '') + (st.ask.no || ''))) throw new Error('猜一猜有 undefined：' + st.ask.q); if (st.ask.after) await st.ask.after(sc); }
    }
    if (L.tryit) { for (let i = 0; i < 8; i++) { const t = L.tryit(); const opts = t.opts || [t.a]; if (!opts.map(String).includes(String(t.a))) throw new Error('试一试答案不在选项里 ' + t.q.slice(0, 40)); if (new Set(opts.map(String)).size !== opts.length) throw new Error('试一试选项重复 ' + opts.join('|')); if (bad(plainQ(t.q)) || bad(opts.join(','))) throw new Error('试一试有 undefined'); } }
    const n = svg.querySelectorAll('*').length, txt = svg.textContent; svg.remove(); if (bad(txt)) throw new Error('画面文字有 undefined/NaN：' + txt.match(/.{0,20}(undefined|NaN).{0,20}/)[0]);
    return { n, asks, steps: L.steps.length, tryit: !!L.tryit, why: !!L.why };
  };
  BD.fast = true;
  for (const ex of EXAMPLES) { try { const r = await run(withBook(ex, ex.build())); const miss = []; if (!r.asks) miss.push('没有猜一猜'); if (!r.tryit) miss.push('没有试一试'); if (!r.why) miss.push('没有说说为什么'); out.push([ex.id, miss.length ? 'WARN' : 'ok', r.steps + '步 ' + r.n + '元素 ' + miss.join(' ')]); } catch (e) { out.push([ex.id, 'ERR', String(e && e.message || e).slice(0, 220)]); } }
  for (const id of Object.keys(EXP)) {
    if (!SK[id] || !SK[id].unit) continue;
    let ok = 0, none = 0;
    for (let i = 0; i < 12; i++) { const p = SK[id].gen(); let L; try { L = normL(EXP[id](p)); if (!L) { none++; continue; } await run(L); ok++; } catch (e) { out.push(['EXP:' + id, 'ERR', String(e && e.message || e).slice(0, 200), JSON.stringify(p).slice(0, 160)]); break; } }
    out.push(['EXP:' + id, 'ok', ok, none]);
  }
  BD.fast = false;
  return out;
}"""
LABS2 = r"""async (want3d) => {
  const out = [];
  for (const [u, arr] of Object.entries(LABS)) for (const L of arr) {
    const is3 = L.name.startsWith('3D'); if (is3 !== want3d) continue;
    const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; m.append(el);
    try { App.cleanup.splice(0).forEach(f => f()); L.run(el); await new Promise(r => setTimeout(r, is3 ? 1500 : 200)); let t = ''; if (el._t) t = ' 钩子:' + String(await el._t()).slice(0, 90); out.push(`${u} ${L.name} ok 文字${el.innerText.length}${t}`); } catch (e) { out.push(`${u} ${L.name} ERR ${e.message}`); }
  }
  App.cleanup.splice(0).forEach(f => { try { f(); } catch (e) {} });
  return out;
}"""
FAILS = []
args = [a for a in sys.argv[1:] if not a.startswith("--")]
want3d = "--3d" in sys.argv
with sync_playwright() as p:
    launch = ["--use-gl=angle", "--use-angle=swiftshader"] if want3d else ["--disable-gpu"]
    br = p.chromium.launch(channel="chrome", headless=True, args=launch + ["--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs = []
    pg.on("pageerror", lambda e: errs.append(pg.url.split('#')[-1] + " PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
    pg.goto(U + "#/"); pg.wait_for_timeout(1500)
    pg.evaluate("XS.voice = false")
    if not args:
        print(BOOK, "首页：", pg.evaluate("document.querySelector('.m-hero h1').textContent"), "｜", pg.evaluate("[...document.querySelectorAll('.m-unit h3')].map(x => x.textContent).join(' / ')"))
        if not want3d:
            m = pg.evaluate(MAP)
            print("\n".join(m["units"]))
            print(f"统计：单元 {len(m['units'])}，知识点 {m['nKP']}，本领 {m['nSK']}，实验室 {m['nLab']}（3D {m['n3D']}），例题动画 {m['nEx']}")
            for k, t in [("badKP", "知识点引用有问题"), ("notInKP", "没挂到知识点的本领"), ("noExplain", "没有讲解动画的本领"), ("exNoSkill", "没有对应本领的例题"), ("dataNoEx", "课本有、没做动画的例题")]:
                print(f"{t}：", m[k] or "无")
                if m[k]:
                    FAILS.append(t)
            r = pg.evaluate(GEN)
            print("出题检查（每个本领 300 题）：", "全部通过" if not r["bad"] else json.dumps(r["bad"], ensure_ascii=False)[:3000])
            if r["bad"]:
                FAILS.append("出题检查")
            print("  不同题目数：", " ".join(f"{k}:{v}" for k, v in r["cnt"].items()))
            res = pg.evaluate(EX)
            exs = [r for r in res if not r[0].startswith('EXP')]
            print("例题讲解 ok", len([r for r in exs if r[1] == 'ok']), "/", len(exs), "｜练习讲解", " ".join(f"{r[0][4:]}:{r[2]}/{r[2] + r[3]}" for r in res if r[0].startswith('EXP') and r[1] == 'ok'))
            for r in res:
                if r[1] != "ok":
                    print("  ", r[1], r[0], r[2], r[3] if len(r) > 3 else "")
                    FAILS.append("例题/讲解 " + r[0])
            for r in ["#/u/%d" % u for u in pg.evaluate("MU.units.map(u => u.n)")] + ["#/review", "#/parent", "#/quest", "#/"]:
                pg.evaluate(f"location.hash = '{r}'"); pg.wait_for_timeout(400)
            print("闯关关卡：", pg.evaluate("mathLevels().length"), "关：", pg.evaluate("mathLevels().map(l => l.title).join('、')")[:300])
        lab_lines = pg.evaluate(LABS2, want3d)
        print("\n".join(lab_lines))
        FAILS.extend("实验室 " + l for l in lab_lines if " ERR " in l)
    for s in args:
        if s == "home":
            pg.evaluate("location.hash = '#/'"); pg.wait_for_timeout(1200)
            pg.screenshot(path=SHOT + "home.png", full_page=True); continue
        if s.startswith("r="):
            pg.evaluate(f"location.hash = '#/{s[2:]}'"); pg.wait_for_timeout(1500)
            pg.screenshot(path=SHOT + f"r_{s[2:].replace('/', '_')}.png"); continue
        if s == "strip":
            pg.evaluate("location.hash = '#/u/3'"); pg.wait_for_timeout(800); pg.evaluate("document.querySelector('.pg-strip').scrollIntoView()"); pg.wait_for_timeout(1500)
            print("课本原页缩略图：", pg.evaluate("[...document.querySelectorAll('.pg-strip img')].filter(i => i.naturalWidth > 0).length"), "/", pg.evaluate("document.querySelectorAll('.pg-strip img').length"))
            pg.screenshot(path=SHOT + "strip.png"); continue
        if s.startswith("u="):
            pg.evaluate(f"location.hash = '#/u/{s[2:]}'"); pg.wait_for_timeout(1500)
            pg.screenshot(path=SHOT + f"u{s[2:]}.png", full_page=True); continue
        if s.startswith("q="):
            pg.evaluate(f"(() => {{ const m = document.querySelector('main'); m.innerHTML = ''; const panel = h('section', {{ class: 'card panel' }}); m.append(panel); runSet(panel, [{{ skill: '{s[2:]}', p: SK['{s[2:]}'].gen() }}], {{ title: '测试' }}); }})()"); pg.wait_for_timeout(600)
            pg.screenshot(path=SHOT + f"q_{s[2:]}.png"); continue
        if s.startswith("lab="):
            pg.evaluate(f"(() => {{ const L = Object.values(LABS).flat().find(L => L.name === '{s[4:]}'); const m = document.querySelector('main'); m.innerHTML = ''; const el = document.createElement('div'); el.className = 'lab'; m.append(el); L.run(el); window._el = el; }})()"); pg.wait_for_timeout(2500 if want3d else 900)
            pg.evaluate("window._el && window._el._t && window._el._t()"); pg.wait_for_timeout(2500 if want3d else 900)
            pg.screenshot(path=SHOT + f"lab_{s[4:].replace(' ', '_')}.png"); continue
        eid, k = s.split(":")
        if eid.startswith("s="):
            pg.evaluate(f"explainFor('{eid[2:]}', SK['{eid[2:]}'].gen())(); XP.pause(true);")
        else:
            pg.evaluate(f"playExample('{eid}'); XP.pause(true);")
        pg.wait_for_timeout(300)
        pg.evaluate(f"XP.goto({k})"); pg.wait_for_timeout(1200)
        pg.screenshot(path=SHOT + f"ex_{eid.replace('=', '_')}_{k}.png")
        pg.evaluate("XP.close()")
    real = [e for e in errs if "ERR_CONNECTION_REFUSED" not in e]   # 127.0.0.1:8765 的小墨服务没开，三年级页面也一样
    print("errors:", len(errs), "（其中真正的页面报错", len(real), "）", json.dumps(errs[:12], ensure_ascii=False)[:2000])
    FAILS.extend("页面报错 " + e[:80] for e in real)
    br.close()
    if not args:
        print("结果：", "全部通过" if not FAILS else f"有 {len(FAILS)} 项没通过：" + "；".join(FAILS[:10]))
    sys.exit(1 if FAILS else 0)
