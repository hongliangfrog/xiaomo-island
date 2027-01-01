from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""校对数学出题器：每个本领出 300 道题，检查答案、空格数、选项里有没有正确答案、有没有 NaN/undefined"""
import json

from playwright.sync_api import sync_playwright

R = f"file://{_PROJECT_ROOT}/web/math/"
JS = r"""() => {
  const bad = {}, cnt = {};
  for (const [id, s] of Object.entries(SK)) {
    cnt[id] = 0;
    for (let i = 0; i < 300; i++) {
      let p; try { p = s.gen(); } catch (e) { (bad[id] ??= []).push('异常 ' + e.message); break; }
      cnt[id]++;
      const txt = String(p.q) + ' ' + String(p.explain || '');
      const err = [];
      if (/NaN|undefined|Infinity|\[object/.test(txt)) err.push('文字里有 NaN/undefined: ' + txt.slice(0, 80));
      if (p.type === 'choice') {
        if (!p.opts || !p.opts.map(String).includes(String(p.a))) err.push('选项里没有答案: ' + p.a + ' / ' + (p.opts || []).join(','));
        if (p.opts && new Set(p.opts.map(String)).size !== p.opts.length) err.push('选项重复: ' + p.opts.join(','));
      } else if (p.type === 'col') {
        const c = p.col, r = c.op === '+' ? c.top + c.bot : c.op === '-' ? c.top - c.bot : c.top * c.bot;
        if (r !== c.res) err.push(`竖式结果不对 ${c.top}${c.op}${c.bot}=${c.res}`);
        if (c.res < 0) err.push('结果是负数');
      } else {
        const n = (String(p.q).match(/⟦⟧/g) || []).length, a = [].concat(p.a);
        if (n !== a.length) err.push(`空格 ${n} 个，答案 ${a.length} 个: ${p.q.slice(0, 60)}`);
        if (a.some(v => v === undefined || v === null || (typeof v === 'number' && !isFinite(v)))) err.push('答案无效 ' + a);
        if (a.some(v => typeof v === 'number' && v < 0)) err.push('答案是负数 ' + a + ' ' + p.q.slice(0, 50));
        if (a.some(v => typeof v === 'number' && !Number.isInteger(v) && String(v).length > 6)) err.push('答案小数太长 ' + a);
      }
      if (err.length) { (bad[id] ??= []).push(...err); if (bad[id].length > 3) break; }
    }
  }
  return { n: Object.keys(SK).length, bad, cnt };
}"""
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pg = br.new_page()
    for f in ("index.html", "下册.html"):
        pg.goto(R + f); pg.wait_for_timeout(1200)
        r = pg.evaluate(JS)
        print(f, "本领", r["n"], "有问题", len(r["bad"]))
        for k, v in r["bad"].items():
            print("  ", k, v[:3])
    br.close()
