"""收集要预先录好的小墨旁白：95 道课本例题动画里固定的话（旁白、猜一猜、对/错的回应）+ 播放器的固定用语。
按网页里 XVoice.split(XVoice.clean(...)) 的切法切成句子，写到 tools/agent/lines_todo.json。
用法：tools/.venv/bin/python tools/agent/collect_lines.py"""
import json
import pathlib

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
JS = r"""() => {
  const T = [];
  for (const ex of EXAMPLES) {
    let L; try { L = withBook(ex, ex.build()); } catch (e) { continue; }
    for (const st of L.steps) { if (st.say) T.push(st.say); const a = st.ask; if (a) { T.push(a.q, a.ok || '对啦！', a.no || `是 ${a.a}。`); if (a.hint) T.push(a.hint); } }
  }
  T.push('再想想？', '讲完啦！现在你来试一试，好吗？', '讲完啦！你能用自己的话说一说吗？', '再想一想刚才动画里是怎么做的？');
  const out = new Set(); for (const t of T) for (const s of XVoice.split(XVoice.clean(String(t)))) out.add(s);
  return [...out];
}"""
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pg = br.new_page()
    all_s = []
    for f in ("index.html", "下册.html", "新版上册.html"):   # 新版上册：2024 新版课本的例题
        pg.goto((ROOT / "web/math" / f).as_uri() + "#/"); pg.wait_for_timeout(1500)
        all_s += pg.evaluate(JS)
    br.close()
seen, uniq = set(), []
for s in all_s:
    if s not in seen: seen.add(s); uniq.append(s)
out = ROOT / "tools/agent/lines_todo.json"
out.write_text(json.dumps(uniq, ensure_ascii=False, indent=0), encoding="utf-8")
print("句子", len(uniq), "字数", sum(len(s) for s in uniq), "->", out)
