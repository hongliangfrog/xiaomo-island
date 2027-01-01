#!/usr/bin/env python3
"""把网页版的另一本书（三年级下册……）的语文、英语导出到 App：android/app/src/main/assets/books/<代号>/。

复用 tools/android_content.py 的整理函数（同一套格式），只换输入：
  语文 web/chinese/data/content-<书>.js、extras-<书>.js；英语 web/english/data/units-<书>.js、scenes-<书>.js；课本页 web/books/<书>/。
语文专题互动（网页 SPECIAL[课号].play）：在无头浏览器里打开那本书的语文页面，把 sortGame / orderGame / choiceRun 等的参数截下来，存成 specials.json。
书目 assets/books/index.json 按 books/ 下面有哪些内容自动生成（数学题库由 tools/android_mathbank.py 导出）。

用法：tools/safe.sh tools/.venv/bin/python tools/android_books.py 3x        （只重写书目：android_books.py index）
"""
import json
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import android_content as C  # noqa: E402

ROOT, ASSETS = C.ROOT, C.OUT
BOOKS = {
    # 代号: 名字, 语文(content, extras, 页面, 复刻目录, 版本), 英语(units, scenes, 复刻目录, 版本), 数学版本
    "3x": dict(title="三年级下册",
               yw=("web/chinese/data/content-下.js", "web/chinese/data/extras-下.js", "web/chinese/下册.html", "web/books/三年级下册/语文", "统编版"),
               en=("web/english/data/units-下.js", "web/english/data/scenes-下.js", "web/books/三年级下册/英语-PEP", "人教 PEP"), sx="人教版"),
}
# 四到六年级：语文（网页 11-06 做出来了）、数学；英语等网页做出来再加 en=(…)
for _code, _g, _v in (("4s", "四", "上"), ("4x", "四", "下"), ("5s", "五", "上"), ("5x", "五", "下"), ("6s", "六", "上"), ("6x", "六", "下")):
    _b = f"{_code[0]}{_v}"
    BOOKS[_code] = dict(title=f"{_g}年级{_v}册", sx="人教版",
                        yw=(f"web/chinese/data/content-{_b}.js", f"web/chinese/data/extras-{_b}.js", f"web/chinese/{_g}年级{_v}册.html", f"web/books/{_g}年级{_v}册/语文", "统编版"))
ORDER = ["3x", "4s", "4x", "5s", "5x", "6s", "6x"]


def reset():
    C.YW_AUD, C.EN_AUD, C.YW_PAGES, C.EN_PAGES, C.EN_ORIG = set(), set(), set(), set(), set()
    for k in ("Q", "ESS", "GUESS", "EXTRA", "MEANING", "CLASSIC"):
        setattr(C, k, {})
    C.EN_TITLE = {}


def copy_missing(names, src_dir, home_dir, out_dir):
    """只复制自带那本里没有的文件（文件名是内容哈希，同名就是同一个）。"""
    os.makedirs(out_dir, exist_ok=True)
    n = 0
    for k in names:
        if os.path.exists(os.path.join(home_dir, k)):
            continue
        shutil.copy(os.path.join(src_dir, k), out_dir)
        n += 1
    return n


def unit_names(page):
    """网页语文页面用的单元名（special-下.js 里的 window.UNIT_NAME），没有就用"第几单元"。"""
    import re
    f = os.path.join(ROOT, "web/chinese/js/special-下.js") if "下册" in page else ""
    if not f or not os.path.exists(f):
        return {}
    m = re.search(r"window\.UNIT_NAME\s*=\s*\{([^}]*)\}", open(f, encoding="utf-8").read())
    return {int(k): v for k, v in re.findall(r"(\d+)\s*:\s*'([^']*)'", m.group(1))} if m else {}


SPECIAL_JS = r"""
() => {
  const out = {}, rec = [];
  const keep = (kind, cfg) => { rec.push({ kind, cfg: JSON.parse(JSON.stringify(cfg, (k, v) => typeof v === 'function' ? undefined : v)) }); throw new Error('captured'); };
  window.sortGame = (panel, cfg) => keep('sort', cfg);
  window.orderGame = (panel, l, o, back, done, opt) => keep('order', { items: o.items || o, title: (opt || {}).title || '' });
  window.choiceRun = (panel, qs, opt) => keep('choice', { qs, title: (opt || {}).title || '' });
  // 文言小翻译官：classicGame(panel, l, back, done, { pause, pairs })
  window.classicGame = (...a) => keep('classic', a.find(x => x && typeof x === 'object' && x.pairs) || {});
  window.simaGame = (...a) => keep('classic', a.find(x => x && typeof x === 'object' && x.pairs) || {});
  window.keyGame = (panel, l, cfg) => keep('key', cfg || {});
  window.soundBoard = (...a) => keep('sound', a.find(x => x && typeof x === 'object' && x.sounds) || {});
  for (const [n, sp] of Object.entries(SPECIAL)) {
    const plays = [].concat(sp.play || []);
    const l = LES[+n]; if (!l) continue;
    out[n] = [];
    for (const p of plays) {
      rec.length = 0;
      try { p.run(document.createElement('div'), l, () => {}, () => {}); } catch (e) {}
      if (rec.length) out[n].push({ ico: p.ico || '✨', name: p.name || '', desc: p.desc || '', kind: rec[0].kind, cfg: rec[0].cfg });
      else out[n].push({ ico: p.ico || '✨', name: p.name || '', desc: p.desc || '', kind: 'none' });
    }
  }
  return out;
}
"""


def specials(page):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--mute-audio"])
        pg = br.new_page(viewport={"width": 900, "height": 900})
        pg.goto("file://" + os.path.join(ROOT, page) + "#/")
        pg.wait_for_timeout(2500)
        d = pg.evaluate(SPECIAL_JS)
        br.close()
    return d


def export_yuwen(code, cfg, out):
    content, extras, page, replica, ed = cfg
    C.YW = C.load_js(content)
    C.YX = json.loads(open(os.path.join(ROOT, extras), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))
    # 四到六年级每本书的朗读时间点单独一个文件：window.AUD=Object.assign(window.AUD||{},{…})
    af = os.path.join(ROOT, content.replace("content-", "audio-"))
    if os.path.exists(af):
        t = open(af, encoding="utf-8").read()
        t = t[t.index("{", t.index("||{}") + 4): t.rindex("}") + 1]
        C.AUD = dict(C.AUD, **json.loads(t))
    names = unit_names(page)
    C.THEMES = {u["n"]: u.get("name") or names.get(u["n"], f"第{u['n']}单元") for u in C.YW["units"]}
    yw = C.build_yuwen()
    yw["vol"], yw["edition"] = BOOKS[code]["title"], ed
    for u in yw["units"]:
        u.setdefault("lessons", [])   # 只有园地、习作的单元（五下、六下有）：App 读的时候要有这个键
    allc = sorted({x["c"] for u in yw["units"] for l in u["lessons"] for k in ("shizi", "xiezi") for x in l.get(k, [])} |
                  {x["c"] for u in yw["units"] for x in u.get("garden", [])})
    hz = {c: e for c in allc if (e := C.hz_entry(c))}
    cd = os.path.join(out, "content")
    os.makedirs(cd, exist_ok=True)
    for name, obj in (("yuwen", yw), ("hz", hz), ("marks", {k: C.AUD[k] for k in C.YW_AUD if k in C.AUD})):
        with open(os.path.join(cd, name + ".json"), "w", encoding="utf-8") as fp:
            json.dump(obj, fp, ensure_ascii=False, separators=(",", ":"))
    na = copy_missing([k + ".mp3" for k in C.YW_AUD], os.path.join(ROOT, "web/chinese/media/audio"), os.path.join(ASSETS, "audio/yw"), os.path.join(out, "audio/yw"))
    imgs = [f for u in yw["units"] for f in [u.get("img")] + [f for l in u["lessons"] for f in l.get("imgs", [])] if f]
    ni = copy_missing(imgs, os.path.join(ROOT, "web/chinese/media/img"), os.path.join(ASSETS, "img/yw"), os.path.join(out, "img/yw"))
    off = C.YW.get("offset", 5)
    pd = C.fresh(os.path.join(out, "pages/yw"))
    for p in C.YW_PAGES:
        f = os.path.join(ROOT, replica, "img", f"p{p + off:03d}.webp")
        if os.path.exists(f):
            shutil.copy(f, os.path.join(pd, f"p{p}.webp"))
    sp = specials(page)
    with open(os.path.join(cd, "specials.json"), "w", encoding="utf-8") as fp:
        json.dump(sp, fp, ensure_ascii=False, separators=(",", ":"))
    kinds = {}
    for v in sp.values():
        for x in v:
            kinds[x["kind"]] = kinds.get(x["kind"], 0) + 1
    print(f"{code} 语文：{len(yw['units'])} 单元 {sum(len(u['lessons']) for u in yw['units'])} 课，生字 {len(allc)}（缺笔顺 {len(allc) - len(hz)}），"
          f"音频 {len(C.YW_AUD)}（新复制 {na}），图 {len(imgs)}（新复制 {ni}），课本页 {len(C.YW_PAGES)}，专题 {kinds}")


def export_english(code, cfg, out):
    units, scenes, replica, ed = cfg
    C.EU = C.load_js(units)
    C.ES = C.load_js(scenes)
    # 复习单元（Recycle 1、2）只在 scenes 里，补成单元：编号 11、12，排在第 3、6 单元后面
    have = {str(u["n"]) for u in C.EU["units"]}
    rec = []
    for su in C.ES["units"]:
        k = str(su["u"])
        if k not in have and k.startswith("R"):
            rec.append({"n": k, "title": f"Recycle {k[1:]}", "ico": "♻️", "page": 0, "words": [], "exprs": []})
    C.EN_NUM = {r["n"]: 10 + int(r["n"][1:]) for r in rec}
    C.EN_LABEL = {10 + int(r["n"][1:]): f"Recycle {r['n'][1:]}" for r in rec}
    C.EN_TITLE = {10 + int(r["n"][1:]): "大复习" for r in rec}
    order = []
    for u in C.EU["units"]:
        order.append(u)
        for r in rec:
            if int(r["n"][1:]) * 3 == u["n"]:
                order.append(r)
    # PEP 的拼读只有短音一组（没有说明文字）：补上说明，导出后再放进 short
    SHORT = {"a": "/æ/", "e": "/e/", "i": "/ɪ/", "o": "/ɒ/", "u": "/ʌ/"}
    shorts = {}
    for u in order:
        sp = u.get("spell")
        if sp and "note" not in sp:
            ws = [w["w"] for w in sp.get("words", [])]
            sp["note"] = f"字母 {sp['v']} 在 {'、'.join(ws)} 里读短音 {SHORT.get(sp['v'], '')}"
            shorts[str(u["n"])] = {"ipa": SHORT.get(sp["v"], ""), "words": ws}
    C.EU = dict(C.EU, units=order)
    en = C.build_english()
    for u, src in zip(en["units"], order):
        if str(src["n"]) in shorts and u.get("spell"):
            u["spell"]["short"] = shorts[str(src["n"])]
    en["vol"], en["edition"] = BOOKS[code]["title"], ed
    cd = os.path.join(out, "content")
    os.makedirs(cd, exist_ok=True)
    with open(os.path.join(cd, "english.json"), "w", encoding="utf-8") as fp:
        json.dump(en, fp, ensure_ascii=False, separators=(",", ":"))
    na = copy_missing([k + ".mp3" for k in C.EN_AUD], os.path.join(ROOT, "web/english/media/audio"), os.path.join(ASSETS, "audio/en"), os.path.join(out, "audio/en"))
    nw = copy_missing([k + ".mp3" for k in C.EN_ORIG], os.path.join(ROOT, "web/english/media/wy"), os.path.join(ASSETS, "audio/wy"), os.path.join(out, "audio/wy"))
    off = C.ES.get("of", C.EU.get("offset", 5))
    pd = C.fresh(os.path.join(out, "pages/en"))
    for p in C.EN_PAGES:
        f = os.path.join(ROOT, replica, "img", f"p{p + off:03d}.webp")
        if os.path.exists(f):
            shutil.copy(f, os.path.join(pd, f"p{p}.webp"))
    print(f"{code} 英语：{len(en['units'])} 单元，单词 {sum(len(u.get('words', [])) for u in en['units'])}，对话 {sum(len(u.get('dialogs', [])) for u in en['units'])}，"
          f"点读段 {sum(len(u.get('secs', [])) for u in en['units'])}，音频 {len(C.EN_AUD)}（新复制 {na}，原声 {nw}），课本页 {len(C.EN_PAGES)}")


def index():
    books = []
    for code in ORDER:
        d = os.path.join(ASSETS, "books", code, "content")
        eds = {}
        if os.path.exists(os.path.join(d, "yuwen.json")):
            eds["yw"] = BOOKS[code]["yw"][4]
        if os.path.exists(os.path.join(d, "mathbank.json")):
            eds["sx"] = BOOKS[code]["sx"]
        if os.path.exists(os.path.join(d, "english.json")):
            eds["en"] = BOOKS[code]["en"][3]
        if eds:
            books.append({"id": code, "title": BOOKS[code]["title"], "eds": eds})
    with open(os.path.join(ASSETS, "books", "index.json"), "w", encoding="utf-8") as fp:
        json.dump({"books": books}, fp, ensure_ascii=False, indent=1)
    print("书目：", "；".join(f"{b['title']}（{'、'.join({'yw': '语文', 'sx': '数学', 'en': '英语'}[k] for k in b['eds'])}）" for b in books))


def main():
    code = sys.argv[1]
    if code != "index":
        reset()
        b = BOOKS[code]
        out = os.path.join(ASSETS, "books", code)
        if b.get("yw"):
            export_yuwen(code, b["yw"], out)
        if b.get("en"):
            reset()
            export_english(code, b["en"], out)
    index()


if __name__ == "__main__":
    main()
