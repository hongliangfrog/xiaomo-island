#!/usr/bin/env python3
"""把网页版某一本书的数学"本领"（出题器）导出成 App 用的题库。

网页的出题器是 JS（web/math/js/skills-*.js），App 是原生的，所以在无头浏览器里打开那本书的数学页面，
每个本领调用 gen() 几十次，去重后存成 JSON；题目里的图（p.pic 是一段 HTML）在页面里画出来截成 WebP。
分数写成 ⟨带分数整数部分|分子|分母⟩，App 里画成上下排的分数。

输出：android/app/src/main/assets/books/<代号>/content/mathbank.json、books/<代号>/mpic/*.webp、books/<代号>/pages/sx/p<书页>.webp、books/<代号>/img/sx/u<n>.webp
用法：tools/safe.sh tools/.venv/bin/python tools/android_mathbank.py 4s [每个本领出几题，默认 30]
"""
import hashlib
import io
import json
import os
import shutil
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "android/app/src/main/assets")
# 代号 → (网页页面, 课本复刻目录)
BOOKS = {
    "3x": ("web/math/下册.html", "web/books/三年级下册/数学"),
    "4s": ("web/math/四年级上册.html", "web/books/四年级上册/数学"),
    "4x": ("web/math/四年级下册.html", "web/books/四年级下册/数学"),
    "5s": ("web/math/五年级上册.html", "web/books/五年级上册/数学"),
    "5x": ("web/math/五年级下册.html", "web/books/五年级下册/数学"),
    "6s": ("web/math/六年级上册.html", "web/books/六年级上册/数学"),
    "6x": ("web/math/六年级下册.html", "web/books/六年级下册/数学"),
}

JS_DUMP = r"""
(N) => {
  const conv = (html) => {
    if (html === undefined || html === null) return '';
    const d = document.createElement('div'); d.innerHTML = String(html);
    d.querySelectorAll('.frw').forEach(e => {
      const f = e.querySelector('.fr'), is = f ? f.querySelectorAll('i') : [];
      const w = (e.querySelector('.fr-w') || {}).textContent || '';
      e.replaceWith(`⟨${w}|${is[0] ? is[0].textContent : ''}|${is[1] ? is[1].textContent : ''}⟩`);
    });
    d.querySelectorAll('.fr').forEach(f => { const is = f.querySelectorAll('i'); f.replaceWith(`⟨|${is[0] ? is[0].textContent : ''}|${is[1] ? is[1].textContent : ''}⟩`); });
    d.querySelectorAll('br').forEach(e => e.replaceWith('\n'));
    d.querySelectorAll('sup').forEach(e => e.replaceWith('^' + e.textContent));
    return d.textContent.replace(/\u00a0/g, ' ');
  };
  const complex = (html) => /<(table|svg|img|canvas|div)/i.test(String(html || ''));
  const units = MU.units.map(u => ({ n: u.n, title: u.title, page: u.page, ico: u.ico || '', img: u.img || '' }));
  const unitSet = new Set(units.map(u => u.n));
  const kps = {};
  for (const [k, arr] of Object.entries((window.KP && KP.units) || {})) kps[k] = arr.map(x => ({ t: x.t, d: conv(x.d), p: x.p, sk: (x.sk || []).filter(id => SK[id]), lab: x.lab || [] }));
  const used = new Set(Object.values(kps).flat().flatMap(k => k.sk));
  const skills = [], probs = {}, pics = {}, bad = [];
  for (const s of Object.values(SK)) {
    if (!(used.has(s.id) || unitSet.has(s.unit))) continue;
    const seen = new Set(), list = [];
    for (let i = 0; i < N * 3 && list.length < N; i++) {
      let p; try { p = s.gen(); } catch (e) { bad.push(s.id + ': ' + e.message); break; }
      if (!p) continue;
      const o = { t: p.type === 'choice' ? 'c' : p.type === 'col' ? 'v' : 'b' };
      let qh = String(p.q || '');
      if (complex(qh)) { o.qpic = qh.replace(/⟦⟧/g, '<span class="ans-box">\u00a0</span>'); qh = qh.includes('⟦⟧') ? qh.replace(/<(table|svg|div)[\s\S]*<\/\1>/i, '') : ''; }
      o.q = conv(qh).trim();
      if (p.type === 'choice' && (p.opts || []).some(x => complex(x) || (typeof x === 'object' && x && x.outerHTML))) {
        // 选项是图（从前面看是哪个图形……）：每个选项截一张图，答案记成"图 k"
        const raw = p.opts.map(x => typeof x === 'object' && x && x.outerHTML ? x.outerHTML : String(x));
        const ai = p.opts.findIndex(x => x === p.a || String(x) === String(p.a));
        o.optpic = raw; o.opts = raw.map((_, i) => `图${i + 1}`); o.a = `图${ai + 1}`;
      } else if (p.type === 'choice') { o.a = conv(p.a); o.opts = (p.opts || []).map(conv); }
      else if (p.type === 'col') { o.col = { top: String(p.col.top), bot: String(p.col.bot), op: p.col.op, res: String(p.col.res) }; o.a = [String(p.col.res)]; }
      else { o.a = [].concat(p.a).map(x => conv(x)); try { o.keys = extraKeys(p); } catch (e) { o.keys = []; } }
      if (p.eq) o.eq = p.eq; if (p.mixed !== undefined) o.mixed = p.mixed; if (p.lowest === false) o.lowest = false;
      try { const tip = eqTip(p); if (tip) o.tip = conv(tip); } catch (e) {}
      o.ex = conv(p.explain || '').trim();
      if (p.pic) { o.pic = typeof p.pic === 'string' ? p.pic : p.pic.outerHTML; }
      const key = JSON.stringify([o.q, o.qpic || '', o.a, o.opts || [], o.pic || '', o.col || '']);
      if (seen.has(key)) continue; seen.add(key); list.push(o);
    }
    if (!list.length) continue;
    skills.push({ id: s.id, name: s.name, unit: s.unit });
    probs[s.id] = list;
  }
  const labs = {}; for (const [k, v] of Object.entries(window.LABS || {})) labs[k] = v.map(L => ({ ico: L.ico, name: L.name, desc: L.desc }));
  return { vol: MU.vol || VOL, offset: MU.offset || 5, units, kps, skills, probs, labs, bad };
}
"""


def main():
    code = sys.argv[1]
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    page, replica = BOOKS[code]
    out = os.path.join(ASSETS, "books", code)
    pic_dir = os.path.join(out, "mpic")
    shutil.rmtree(pic_dir, ignore_errors=True)
    os.makedirs(pic_dir)
    os.makedirs(os.path.join(out, "content"), exist_ok=True)
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--mute-audio"])
        pg = br.new_page(viewport={"width": 760, "height": 900}, device_scale_factor=2)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("file://" + os.path.join(ROOT, page) + "#/")
        pg.wait_for_timeout(2500)
        d = pg.evaluate(JS_DUMP, n)
        # 题目里的图：同样的 HTML 只截一次
        pg.evaluate("""() => { document.body.innerHTML = '<main><div class="card panel" style="width:640px;padding:16px;background:#ff">' +
            '<div class="prob" id="pp" style="margin:0"></div></div></main>'; document.body.style.background = '#ff'; }""")
        made = {}

        def shot(html):
            hsh = hashlib.md5(html.encode()).hexdigest()[:12]
            if hsh in made:
                return made[hsh]
            pg.evaluate("h => { const el = document.getElementById('pp'); el.innerHTML = h; }", html)
            pg.wait_for_timeout(60)
            el = pg.query_selector("#pp")
            png = el.screenshot()
            im = Image.open(io.BytesIO(png)).convert("RGB")
            # 裁掉四周的白边（选项图常常只占一小块），留一点空
            from PIL import ImageChops
            bb = ImageChops.difference(im, Image.new("RGB", im.size, (255, 255, 255))).point(lambda v: 255 if v > 12 else 0).getbbox()
            if bb:
                pad = 16
                im = im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad)))
            if im.width > 1100:
                im = im.resize((1100, int(im.height * 1100 / im.width)))
            im.save(os.path.join(pic_dir, hsh + ".webp"), "WEBP", quality=82)
            made[hsh] = hsh
            return hsh
        for sid, lst in d["probs"].items():
            for o in lst:
                if o.get("pic"):
                    o["pic"] = shot(o["pic"])
                if o.get("qpic"):
                    o["qpic"] = shot(o["qpic"])
                if o.get("optpic"):
                    o["optpic"] = [shot(x) for x in o["optpic"]]
        br.close()
    # 课本页：复刻目录里的 pNNN.webp，书页 = NNN − offset
    off = d["offset"]
    pd = os.path.join(out, "pages", "sx")
    shutil.rmtree(pd, ignore_errors=True)
    os.makedirs(pd)
    pages = []
    src = os.path.join(ROOT, replica, "img")
    for f in sorted(os.listdir(src)):
        if f.startswith("p") and f.endswith(".webp"):
            bp = int(f[1:-5]) - off
            if bp >= 1:
                shutil.copy(os.path.join(src, f), os.path.join(pd, f"p{bp}.webp"))
                pages.append(bp)
    idir = os.path.join(out, "img", "sx")
    shutil.rmtree(idir, ignore_errors=True)
    os.makedirs(idir)
    for u in d["units"]:
        f = os.path.join(ROOT, "web/math/media/img", u["img"]) if u["img"] else ""
        if f and os.path.exists(f):
            shutil.copy(f, os.path.join(idir, f"u{u['n']}.webp"))
            u["img"] = f"u{u['n']}.webp"
        else:
            u["img"] = ""
    d["pages"] = pages
    bad = d.pop("bad")
    with open(os.path.join(out, "content", "mathbank.json"), "w", encoding="utf-8") as fp:
        json.dump(d, fp, ensure_ascii=False, separators=(",", ":"))
    np_ = sum(len(v) for v in d["probs"].values())
    print(f"{code} {d['vol']}：{len(d['units'])} 单元，知识点 {sum(len(v) for v in d['kps'].values())}，本领 {len(d['skills'])}，题 {np_}，图 {len(made)}，课本页 {len(pages)}")
    if bad:
        print("出题出错：", bad[:10])
    if errs:
        print("页面错误：", errs[:5])


if __name__ == "__main__":
    main()
