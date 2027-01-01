#!/usr/bin/env python3
"""把网页版数学的"小墨讲题"（web/math/新版上册.html 的课本例题动画讲解）录成 App 用的资源。

做法：无头 Chrome 打开网页，用 Playwright 的假时钟一帧一帧往前拨（不受机器快慢影响，不丢帧），
每一步的动画截成一张 WebP 动图（播一遍停在最后一帧）；旁白、"猜一猜"的问题和选项、讲完的要点写进 explain.json；
旁白有网页预录的小墨声音（web/shared/agent/lines.js）就一起带上。
输出：android/app/src/main/assets/ex/<例题编号>/s<步>.webp（"猜一猜"答完后的动画是 s<步>a.webp）
     android/app/src/main/assets/content/explain.json、assets/audio/xm/<key>.mp3
用法：tools/safe.sh tools/.venv/bin/python tools/android_explain.py [例题编号 ...]   （不写编号就全部录）
"""
import io
import json
import os
import re
import shutil
import sys
import time

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "android/app/src/main/assets")
URL = "file://" + os.path.join(ROOT, "web/math/新版上册.html")
# BOOK=3x / 4s / 4x / 5s …：录别的书（App 的书架），输出到 assets/books/<代号>/ex、books/<代号>/content/explain.json，单元号就是网页的单元号
BOOK = os.environ.get("BOOK", "")
PAGES = {"3x": "下册.html", "4s": "四年级上册.html", "4x": "四年级下册.html", "5s": "五年级上册.html", "5x": "五年级下册.html", "6s": "六年级上册.html", "6x": "六年级下册.html"}
if BOOK:
    URL = "file://" + os.path.join(ROOT, "web/math", PAGES[BOOK])
    OUT = os.path.join(OUT, "books", BOOK)
FRAME_MS = 60          # 每帧 60 毫秒（约 17 帧/秒）
SCALE = 1.25           # 960×540 的画面截成 1200×675，手机上正好铺满宽度
MAX_MS = 15000         # 一步最长录 15 秒
SX_UNITS = [(1, 1), (2, 6), (3, 20), (4, 31), (5, 39), (6, 57), (7, 61), (8, 73), (9, 92)]

CAP_JS = r"""() => {
  // 一笔一笔画出来的动画原来用 Web Animations，假时钟管不到；换成 tween（走 requestAnimationFrame）
  D.draw = function (el, ms = 600) {
    if (BD.fast || !ms) return Promise.resolve();
    const L = el.getTotalLength ? el.getTotalLength() : 200; el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
    const o = { v: L };
    return tween(o, { v: 0 }, ms, 'io', () => { el.style.strokeDashoffset = o.v; }).then(() => { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; });
  };
  const plain = s => { const d = document.createElement('div'); d.innerHTML = String(s); return d.textContent.replace(/\s+/g, ' ').trim(); };
  // 旁白按网页的切法切成句子（每句一段预录的声音）：[[句子, 声音文件名或 null], ...]
  const voice = t => !t ? [] : XVoice.split(XVoice.clean(plain(t))).map(s => [s, (window.XM_LINES && XM_LINES[s]) || null]);
  const isPic = o => /<(svg|img)\b/i.test(String(o));
  window.__cap = {
    list() { return EXAMPLES.map(e => ({ id: e.id, unit: e.unit, n: e.n, page: e.page, title: e.title, skills: e.skills || [], q: plain(e.q || '') })); },
    open(id) {
      const ex = EXAMPLES.find(e => e.id === id);
      const L = withBook(ex, ex.build()); L.title = L.title || ex.title;
      let st = document.getElementById('cap-stage'); if (st) st.remove();
      st = document.createElement('div'); st.id = 'cap-stage'; st.className = 'exv-stage';
      st.style.cssText = 'position:fixed;left:0;top:0;width:960px;z-index:2147483647;border:0';
      document.body.append(st);
      const svg = sv('svg', { viewBox: '0 0 960 540', class: 'exv-svg', width: 960, height: 540 }); st.append(svg);
      BD.L = {}; ['bg', 'main', 'hl', 'top'].forEach(n => { BD.L[n] = sv('g', { class: 'ly-' + n }, svg); });
      svg.insertBefore(BD.L.hl, BD.L.main); BD.svg = svg; BD.runId++; BD.fast = false;
      this.L = L; this.sc = L.setup ? L.setup() : {};
      return { title: L.title, why: plain(L.why || ''), whyV: voice(L.why), ask: plain(L.ask || ''), steps: L.steps.map(s => {
        const a = s.ask;
        const ask = a ? { q: plain(a.q), qV: voice(a.q), opts: a.opts.map(o => ({ t: plain(o), pic: isPic(o) })), ai: a.opts.map(String).indexOf(String(a.a)),
          ok: plain(a.ok || '对啦！'), okV: voice(a.ok || '对啦！'), no: plain(a.no || `是 ${a.a}。`), noV: voice(a.no || `是 ${a.a}。`),
          hint: plain(a.hint || ''), hintV: voice(a.hint || '再想想？'), after: !!a.after } : null;
        return { say: plain(s.say || ''), sayV: voice(s.say), ask };
      }) };
    },
    /** 图片选项：放在画面下面单独截图 */
    opt(i, j) {
      let b = document.getElementById('cap-opt'); if (b) b.remove();
      b = document.createElement('div'); b.id = 'cap-opt';
      b.style.cssText = 'position:fixed;left:0;top:600px;padding:8px;background:#fff;display:inline-flex;align-items:center;justify-content:center;z-index:2147483647';
      b.innerHTML = String(this.L.steps[i].ask.opts[j]); document.body.append(b);
    },
    run(i, after) {
      this.done = false; this.err = null;
      const st = this.L.steps[i], f = after ? st.ask.after : st.do;
      Promise.resolve().then(() => f ? f(this.sc) : null).then(() => { this.done = true; }, e => { this.err = String(e && e.message || e); this.done = true; });
    },
  };
  return true;
}"""


def sx_unit(p):
    return max(n for n, start in SX_UNITS if start <= p)


def same(a, b):
    return ImageChops.difference(a, b).getbbox() is None


def save_anim(frames, path):
    """frames：[(图, 毫秒)]。相邻相同的帧合并；只有一帧就存静态图。返回动画总时长。"""
    merged = []
    for im, ms in frames:
        if merged and same(merged[-1][0], im):
            merged[-1][1] += ms
        else:
            merged.append([im, ms])
    total = sum(ms for _, ms in merged)
    if len(merged) == 1:
        merged[0][0].save(path, "WEBP", quality=82, method=6)
    else:
        merged[-1][1] = max(merged[-1][1], 100)
        merged[0][0].save(path, "WEBP", save_all=True, append_images=[m[0] for m in merged[1:]], duration=[m[1] for m in merged],
                          loop=1, quality=82, method=4, minimize_size=True)
    return total, len(merged)



def main():
    only = set(sys.argv[1:])
    voice = set()

    def vo(parts):
        """[[句子, 声音]] → 只留存在的声音文件；App 里有声音放声音，没有就用系统朗读这一句。"""
        out = []
        for s, k in parts:
            if k and os.path.exists(os.path.join(ROOT, "web/shared/agent/audio", k + ".mp3")):
                voice.add(k)
            else:
                k = None
            out.append([s, k] if k else [s])
        return out

    def clean(d):
        return {k: v for k, v in d.items() if v not in (None, "", [], False)}

    ex_dir = os.path.join(OUT, "ex")
    jpath = os.path.join(OUT, "content", "explain.json")
    old = {e["id"]: e for e in json.load(open(jpath, encoding="utf-8"))["ex"]} if only and os.path.exists(jpath) else {}
    if not only:
        shutil.rmtree(ex_dir, ignore_errors=True)
    os.makedirs(ex_dir, exist_ok=True)
    t0 = time.time()
    out, errs = [], []
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--mute-audio"])
        pg = br.new_page(viewport={"width": 1000, "height": 900}, device_scale_factor=SCALE)
        pg.clock.install()
        pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:200]))
        pg.goto(URL + "#/")
        pg.wait_for_timeout(2500)
        # 停住时钟：从这里开始只有 run_for 才会往前走（截图花的真实时间不算进动画里）
        pg.clock.pause_at(pg.evaluate("Date.now()") + 1000)
        pg.evaluate("() => { try { XS.voice = false; } catch (e) {} }")
        pg.evaluate(CAP_JS)
        exs = pg.evaluate("__cap.list()")
        for ex in exs:
            if only and ex["id"] not in only:
                continue
            info = pg.evaluate(f"__cap.open({json.dumps(ex['id'])})")
            pg.clock.run_for(100)
            pg.wait_for_timeout(250)   # 课本原图（<image>）加载要真实时间
            d = os.path.join(ex_dir, ex["id"])
            shutil.rmtree(d, ignore_errors=True)
            os.makedirs(d)
            loc = pg.locator("#cap-stage > svg")
            steps = []
            for k, st in enumerate(info["steps"]):
                def rec(after, name):
                    pg.evaluate(f"__cap.run({k}, {'true' if after else 'false'})")
                    frames, t = [], 0
                    while True:
                        frames.append((Image.open(io.BytesIO(loc.screenshot(type="png"))).convert("RGB"), FRAME_MS))
                        if pg.evaluate("__cap.done") or t > MAX_MS:
                            break
                        pg.clock.run_for(FRAME_MS)
                        t += FRAME_MS
                    e = pg.evaluate("__cap.err")
                    if e and e != "stale":
                        errs.append(f"{ex['id']} 第{k + 1}步 {e}")
                    return save_anim(frames, os.path.join(d, name))[0]
                one = {"say": st["say"], "v": vo(st["sayV"]), "img": f"s{k}.webp"}
                one["ms"] = rec(False, one["img"])
                q = st["ask"]
                if q:
                    opts = []
                    for j, o in enumerate(q["opts"]):
                        if o["pic"]:
                            pg.evaluate(f"__cap.opt({k}, {j})")
                            f = f"s{k}o{j}.webp"
                            Image.open(io.BytesIO(pg.locator("#cap-opt").screenshot(type="png"))).convert("RGB").save(os.path.join(d, f), "WEBP", quality=90)
                            opts.append(clean({"t": o["t"], "img": f}))
                        else:
                            opts.append({"t": o["t"]})
                    pg.evaluate("document.getElementById('cap-opt')?.remove()")
                    if q["ai"] < 0:
                        errs.append(f"{ex['id']} 第{k + 1}步 猜一猜的答案不在选项里")
                    ask = {"q": q["q"], "qv": vo(q["qV"]), "opts": opts, "ai": q["ai"], "ok": q["ok"], "okv": vo(q["okV"]),
                           "no": q["no"], "nov": vo(q["noV"]), "hint": q["hint"], "hintv": vo(q["hintV"])}
                    if q["after"]:
                        ask["after"] = f"s{k}a.webp"
                        ask["afterMs"] = rec(True, ask["after"])
                    one["ask"] = {kk: v for kk, v in ask.items() if v not in (None, "", [])}
                steps.append(one)
            e = {"id": ex["id"], "unit": sx_unit(ex["page"]), "page": ex["page"], "n": ex["n"], "title": info["title"] or ex["title"],
                 "q": ex["q"], "web": ex["skills"], "why": info["why"], "whyv": vo(info["whyV"]), "self": info["ask"], "steps": steps}
            out.append(clean(e))
            size = sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
            nv = sum(len(s["v"]) for s in steps)
            hv = sum(1 for s in steps for x in s["v"] if len(x) > 1)
            print(f"{ex['id']:>6} {e['title'][:16]:<16} {len(steps):2d} 步  {size / 1024:6.0f} KB  动画 {sum(s['ms'] for s in steps) / 1000:5.1f}s"
                  f"  旁白有声音 {hv}/{nv} 句  {time.time() - t0:5.0f}s", flush=True)
        br.close()
    if only:
        for e in out:
            old[e["id"]] = e
        out = sorted(old.values(), key=lambda e: (e["page"], e["n"]))
    vd = os.path.join(OUT, "audio", "xm")
    if not only:
        shutil.rmtree(vd, ignore_errors=True)
    os.makedirs(vd, exist_ok=True)
    for k in voice:
        shutil.copy(os.path.join(ROOT, "web/shared/agent/audio", k + ".mp3"), vd)
    json.dump({"ex": out}, open(jpath, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(ex_dir) for f in fs)
    print(f"讲解 {len(out)} 个，动图 {tot / 1e6:.1f} MB，小墨声音 {len(voice)} 段；错误 {len(errs)}", *errs[:20], sep="\n")


if __name__ == "__main__":
    main()


def main():
    only = set(sys.argv[1:])
    voice = set()

    def vo(parts):
        """[[句子, 声音]] → 只留存在的声音文件；App 里有声音放声音，没有就用系统朗读这一句。"""
        out = []
        for s, k in parts:
            if k and os.path.exists(os.path.join(ROOT, "web/shared/agent/audio", k + ".mp3")):
                voice.add(k)
            else:
                k = None
            out.append([s, k] if k else [s])
        return out

    def clean(d):
        return {k: v for k, v in d.items() if v not in (None, "", [], False)}

    ex_dir = os.path.join(OUT, "ex")
    jpath = os.path.join(OUT, "content", "explain.json")
    os.makedirs(os.path.dirname(jpath), exist_ok=True)
    old = {e["id"]: e for e in json.load(open(jpath, encoding="utf-8"))["ex"]} if only and os.path.exists(jpath) else {}
    if not only:
        shutil.rmtree(ex_dir, ignore_errors=True)
    os.makedirs(ex_dir, exist_ok=True)
    t0 = time.time()
    out, errs = [], []
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--mute-audio"])
        pg = br.new_page(viewport={"width": 1000, "height": 900}, device_scale_factor=SCALE)
        pg.clock.install()
        pg.on("pageerror", lambda e: errs.append("PE " + str(e)[:200]))
        pg.goto(URL + "#/")
        pg.wait_for_timeout(2500)
        # 停住时钟：从这里开始只有 run_for 才会往前走（截图花的真实时间不算进动画里）
        pg.clock.pause_at(pg.evaluate("Date.now()") + 1000)
        pg.evaluate("() => { try { XS.voice = false; } catch (e) {} }")
        pg.evaluate(CAP_JS)
        exs = pg.evaluate("__cap.list()")
        for ex in exs:
            if only and ex["id"] not in only:
                continue
            info = pg.evaluate(f"__cap.open({json.dumps(ex['id'])})")
            pg.clock.run_for(100)
            pg.wait_for_timeout(250)   # 课本原图（<image>）加载要真实时间
            d = os.path.join(ex_dir, ex["id"])
            shutil.rmtree(d, ignore_errors=True)
            os.makedirs(d)
            loc = pg.locator("#cap-stage > svg")
            steps = []
            for k, st in enumerate(info["steps"]):
                def rec(after, name):
                    pg.evaluate(f"__cap.run({k}, {'true' if after else 'false'})")
                    frames, t = [], 0
                    while True:
                        frames.append((Image.open(io.BytesIO(loc.screenshot(type="png"))).convert("RGB"), FRAME_MS))
                        if pg.evaluate("__cap.done") or t > MAX_MS:
                            break
                        pg.clock.run_for(FRAME_MS)
                        t += FRAME_MS
                    e = pg.evaluate("__cap.err")
                    if e and e != "stale":
                        errs.append(f"{ex['id']} 第{k + 1}步 {e}")
                    return save_anim(frames, os.path.join(d, name))[0]
                one = {"say": st["say"], "v": vo(st["sayV"]), "img": f"s{k}.webp"}
                one["ms"] = rec(False, one["img"])
                q = st["ask"]
                if q:
                    opts = []
                    for j, o in enumerate(q["opts"]):
                        if o["pic"]:
                            pg.evaluate(f"__cap.opt({k}, {j})")
                            f = f"s{k}o{j}.webp"
                            Image.open(io.BytesIO(pg.locator("#cap-opt").screenshot(type="png"))).convert("RGB").save(os.path.join(d, f), "WEBP", quality=90)
                            opts.append(clean({"t": o["t"], "img": f}))
                        else:
                            opts.append({"t": o["t"]})
                    pg.evaluate("document.getElementById('cap-opt')?.remove()")
                    if q["ai"] < 0:
                        errs.append(f"{ex['id']} 第{k + 1}步 猜一猜的答案不在选项里")
                    ask = {"q": q["q"], "qv": vo(q["qV"]), "opts": opts, "ai": q["ai"], "ok": q["ok"], "okv": vo(q["okV"]),
                           "no": q["no"], "nov": vo(q["noV"]), "hint": q["hint"], "hintv": vo(q["hintV"])}
                    if q["after"]:
                        ask["after"] = f"s{k}a.webp"
                        ask["afterMs"] = rec(True, ask["after"])
                    one["ask"] = {kk: v for kk, v in ask.items() if v not in (None, "", [])}
                steps.append(one)
            e = {"id": ex["id"], "unit": ex["unit"] if BOOK else sx_unit(ex["page"]), "page": ex["page"], "n": ex["n"], "title": info["title"] or ex["title"],
                 "q": ex["q"], "web": ex["skills"], "why": info["why"], "whyv": vo(info["whyV"]), "self": info["ask"], "steps": steps}
            out.append(clean(e))
            size = sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
            nv = sum(len(s["v"]) for s in steps)
            hv = sum(1 for s in steps for x in s["v"] if len(x) > 1)
            print(f"{ex['id']:>6} {e['title'][:16]:<16} {len(steps):2d} 步  {size / 1024:6.0f} KB  动画 {sum(s['ms'] for s in steps) / 1000:5.1f}s"
                  f"  旁白有声音 {hv}/{nv} 句  {time.time() - t0:5.0f}s", flush=True)
        br.close()
    if only:
        for e in out:
            old[e["id"]] = e
        out = sorted(old.values(), key=lambda e: (e["page"], e["n"]))
    vd = os.path.join(OUT, "audio", "xm")
    if not only:
        shutil.rmtree(vd, ignore_errors=True)
    os.makedirs(vd, exist_ok=True)
    home_vd = os.path.join(ROOT, "android/app/src/main/assets/audio/xm")
    for k in voice:
        if BOOK and os.path.exists(os.path.join(home_vd, k + ".mp3")):
            continue   # 自带那本已经有这段声音（App 会到各个根目录里找）
        shutil.copy(os.path.join(ROOT, "web/shared/agent/audio", k + ".mp3"), vd)
    json.dump({"ex": out}, open(jpath, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(ex_dir) for f in fs)
    print(f"讲解 {len(out)} 个，动图 {tot / 1e6:.1f} MB，小墨声音 {len(voice)} 段；错误 {len(errs)}", *errs[:20], sep="\n")


if __name__ == "__main__":
    main()
