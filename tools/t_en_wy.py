from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""外研版英语页面（web/english/外研上册.html）自检：数据（语音、中文、角色）、每个栏目页、每个单元的各个页签、一段故事动画、闯关关卡；
截图 _shots/wy_*.png。用法：python tools/t_en_wy.py [截图的栏目 id ...]"""
import json
import sys

from playwright.sync_api import sync_playwright

U = f"file://{_PROJECT_ROOT}/web/english/外研上册.html"
SHOT = f"{_PROJECT_ROOT}/scratch/shots/"
DATA = r"""() => {
  const out = { noAud: [], noZh: 0, items: 0, dlg: [], noCast: [], orig: 0, secs: 0 };
  for (const u of ES.units) for (const s of u.secs) {
    out.secs++; if (s.orig) out.orig++;
    for (const sh of s.shots) for (const it of sh.items) { out.items++; if (it.a && !AUD[it.a]) out.noAud.push(it.t); if (!it.zh && /[a-z]{2}/.test(it.t)) out.noZh++; if (it.w && !ES.cast[it.w]) out.noCast.push(it.w); }
    if (s.dlg) out.dlg.push(s.id + ':' + s.shots.flatMap(sh => sh.items).filter(it => it.o !== undefined).length);
  }
  for (const u of EU.units) { for (const w of u.words) if (!AUD[w.a]) out.noAud.push(w.w); for (const e of u.exprs) if (!AUD[e.a]) out.noAud.push(e.en); for (const w of (u.spell || {}).words || []) if (!AUD[w.a]) out.noAud.push(w.w); }
  out.units = EU.units.map(u => `${uLabel(u)} ${u.title}：${u.words.length} 词 ${u.exprs.length} 句${u.letters ? ' 字母' : ''}${u.spell ? ' 拼读' + u.spell.v : ''}${u.ow ? ' 单词原声' : ''}`);
  return out;
}"""
SECS = r"""async () => {
  const bad = [], sl = ms => new Promise(r => setTimeout(r, ms));
  for (const u of ES.units) for (const s of u.secs) {
    location.hash = `#/u/${u.u}/book/${s.id}`; await sl(120);
    const st = document.querySelectorAll('.bk-stage').length, hot = document.querySelectorAll('.bk-hot').length, lines = document.querySelectorAll('.bk-line').length;
    const want = s.shots.reduce((a, sh) => a + sh.items.length, 0), wl = s.dlg ? s.shots.flatMap(sh => sh.items).filter(it => it.o !== undefined).length : 0;
    if (st !== s.shots.length || hot !== want || lines !== wl || (s.orig && ![...document.querySelectorAll('.bk-tools button')].some(b => b.textContent.includes('原声')))) bad.push(`${s.id} 图${st}/${s.shots.length} 热区${hot}/${want} 台词${lines}/${wl}`);
  }
  return bad;
}"""
TABS = r"""async () => {
  const out = [], sl = ms => new Promise(r => setTimeout(r, ms));
  for (const u of EU.units) for (const t of ['words', 'talk', 'abc', 'spell', 'games', 'coach', 'd3']) {
    location.hash = `#/u/${u.n}/${t}`; await sl(150);
    const on = document.querySelector('.st.on'); out.push(`${u.n}/${t}:${on ? on.textContent.trim().slice(0, 8) : '-'}`);
  }
  return out.join(' ');
}"""
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1366, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append(pg.url.split('#')[-1] + " PE " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and "ERR_CONNECTION_REFUSED" not in m.text and errs.append("CE " + m.text[:200]))   # 小墨老师没开时连不上本机服务，是正常的
    pg.goto(U + "#/"); pg.wait_for_timeout(1500)
    print("首页：", pg.evaluate("document.querySelector('.m-hero h1').textContent"), "｜", pg.evaluate("[...document.querySelectorAll('.m-unit h3')].map(x => x.textContent).join(' / ')"))
    pg.screenshot(path=SHOT + "wy_home.png", full_page=True)
    d = pg.evaluate(DATA)
    print("\n".join(d.pop("units")))
    print("栏目", d["secs"], "文字块", d["items"], "有原声", d["orig"], "没中文", d["noZh"], "没语音", d["noAud"][:8], "角色不认识", d["noCast"][:5])
    print("对话：", " ".join(d["dlg"]))
    bad = pg.evaluate(SECS)
    print("栏目页：", "全部正常" if not bad else bad[:12])
    print("页签：", pg.evaluate(TABS))
    # 一段故事动画（声音换成立刻结束，只看流程）
    pg.evaluate("Voice.play = () => Promise.resolve(true); location.hash = '#/u/1/book/1-4'"); pg.wait_for_timeout(800)
    t = pg.evaluate("(async () => { const t0 = performance.now(); const V = [...document.querySelectorAll('.bk-stage')]; document.querySelector('.bk-tools .btn').click(); await new Promise(r => setTimeout(r, 300)); for (let i = 0; i < 80 && !/看完啦/.test(document.querySelector('.bk-sub').textContent); i++) await new Promise(r => setTimeout(r, 400)); return [Math.round(performance.now() - t0), document.querySelector('.bk-sub').textContent.slice(0, 30)]; })()")
    print("故事动画：", t)
    print("闯关：", pg.evaluate("englishLevelsED().map(l => l.id + '(' + l.steps.length + ')').join(' ')"))
    for sid in sys.argv[1:]:
        u = sid.split("-")[0]
        pg.evaluate(f"location.hash = '#/u/{u}/book/{sid}'"); pg.wait_for_timeout(1500)
        pg.screenshot(path=SHOT + f"wy_{sid}.png")
    print("errors:", len(errs), json.dumps(errs[:10], ensure_ascii=False)[:1500])
    br.close()
