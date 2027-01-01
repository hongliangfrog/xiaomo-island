from pathlib import Path as _Path
_PROJECT_ROOT = _Path(__file__).resolve().parents[0]
"""四到六年级语文页面总测试（BOOK=4上 选书）：
  1. 数据：每个朗读 key 都有 mp3（缺的数出来）；专题卡片里引用的句子都能在课文里一字不差地找到
  2. 页面：首页、每个单元、每课 × 每个学习站、每个园地页、复习、字宝库、宝盒、家长、闯关都打开一遍，统计 pageerror 和 console error；
     每个专题玩法（play）、每个古诗文阅读器（read）都运行一遍；古诗文的四种模式都点一遍
  3. 截图（可选参数）：home、u=单元、l=课号[/站]、x=园地序号、q=闯关，存到 .agents/tasks/hi-yw-{code}/screens/
用法：BOOK=4上 flock /tmp/ai_learn_heavy.lock tools/safe.sh tools/.venv/bin/python tools/t_hi_yw.py [截图参数…]"""
import json
import os
import re
import sys
from playwright.sync_api import sync_playwright

ROOT = f"{_PROJECT_ROOT}"
BOOK = os.environ.get("BOOK", "4上")
G = {"4": "四", "5": "五", "6": "六"}[BOOK[0]]
CODE = BOOK[0] + ("s" if BOOK[1] == "上" else "x")
PAGE = f"file://{ROOT}/web/chinese/{G}年级{BOOK[1]}册.html"
SHOT = f"{ROOT}/.agents/tasks/hi-yw-{CODE}/screens/"
os.makedirs(SHOT, exist_ok=True)
fails = []


def load_js(path, var):
    s = open(path, encoding="utf-8").read()
    m = re.search(r"window\." + var + r"\s*=\s*(?:Object\.assign\(window\.AUD\|\|\{\},)?(.*?)\)?;\s*$", s, re.S)
    return json.loads(m.group(1)) if m else {}


# ---------- 1. 数据 ----------
YW = load_js(f"{ROOT}/web/chinese/data/content-{BOOK}.js", "YW")
YWX = load_js(f"{ROOT}/web/chinese/data/extras-{BOOK}.js", "YWX")
AUD = load_js(f"{ROOT}/web/chinese/data/audio-{BOOK}.js", "AUD")
keys = set()


def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("a", "titleAudio", "ga") and isinstance(v, str) and re.fullmatch(r"[0-9a-f]{12}", v):
                keys.add(v)
            elif k in ("la", "ta") and isinstance(v, list):
                keys.update(x for x in v if isinstance(x, str))
            else:
                walk(v)
    elif isinstance(o, list):
        for v in o:
            walk(v)


walk(YW)
walk(YWX)
no_aud = [k for k in keys if k not in AUD]
no_mp3 = [k for k in keys if k in AUD and not os.path.exists(f"{ROOT}/web/chinese/media/audio/{k}.mp3")]
print(f"{BOOK} 朗读 key {len(keys)}，没合成 {len(no_aud)}，缺 mp3 文件 {len(no_mp3)}")
if no_aud or no_mp3:
    fails.append("朗读不全")
# 专题引用句校验（special-{BOOK}.js 里的 YWS 数据：sort 卡片、choice 的 quote、match 左栏、order、pause 句子里标了 q:1 的都必须在课文里）
spf = f"{ROOT}/web/chinese/js/special-{BOOK}.js"
sp_src = open(spf, encoding="utf-8").read() if os.path.exists(spf) else ""
m = re.search(r"window\.YWS\s*=\s*(\{.*?\});\s*\n", sp_src, re.S)
YWS = json.loads(m.group(1)) if m and m.group(1).strip().startswith("{\"") else {}
text_of = {}
for L in YW.get("lessons", []):
    t = "".join(p["t"].replace("\n", "") for p in L["paras"]) + "".join(x["t"] for P in L["poems"] for x in P["lines"])
    text_of[str(L["n"])] = t
bad_q = []
nq = 0
for n, sp in YWS.items():
    t = text_of.get(str(n), "")
    for c in sp.get("play", []):
        quotes = []
        if c["type"] == "choice":
            quotes = [q["quote"] for q in c["qs"] if q.get("quote")]
        elif c["type"] in ("sort",) and c.get("quoted"):
            quotes = [it[0] for it in c["items"]]
        elif c["type"] == "match" and c.get("quoted"):
            quotes = [a for a, _ in c["pairs"]]
        elif c["type"] in ("order",) and c.get("quoted", True):
            quotes = c["items"]
        elif c["type"] == "pause":
            quotes = [x.replace("/", "") for x in c["items"]]
        for q in quotes:
            nq += 1
            if q not in t:
                bad_q.append((n, q[:30]))
print(f"专题引用句 {nq} 句，课文里找不到 {len(bad_q)}", bad_q[:6])
if bad_q:
    fails.append("专题引用句")

# ---------- 2. 页面 ----------
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_page(viewport={"width": 1280, "height": 860})
    errs, cons = [], []
    pg.on("pageerror", lambda e: errs.append(pg.url.split('#')[-1] + " " + str(e)[:200]))
    pg.on("console", lambda m: m.type == "error" and cons.append(pg.url.split('#')[-1] + " " + m.text[:160]))
    pg.goto(PAGE + "#/")
    pg.wait_for_timeout(1500)
    print("首页：", pg.evaluate("document.querySelector('.hero-map .title') && document.querySelector('.hero-map .title').textContent"), "｜岛：", pg.evaluate("document.querySelectorAll('.spot').length"))
    info = pg.evaluate("({ L: YW.lessons.map(l => [l.n, lessonStations(l)]), U: YW.units.map(u => u.n), X: (window.YWX || []).length })")
    routes = ["#/u/%d" % n for n in info["U"]]
    for n, sts in info["L"]:
        routes += [f"#/l/{n}/{s}" for s in sts]
    routes += ["#/x/%d" % i for i in range(info["X"])] + ["#/bank", "#/review", "#/box", "#/parent", "#/quest"]
    for r in routes:
        pg.evaluate(f"location.hash = '{r}'")
        pg.wait_for_timeout(120)
    print("路由", len(routes), "个")
    res = pg.evaluate("""async () => { const out = []; for (const [n, sp] of Object.entries(SPECIAL)) { const l = LES[+n]; if (!l) { out.push(n + ' 没有这课 ERR'); continue; }
        for (const g of (sp.play || [])) { const panel = document.createElement('div'); document.body.append(panel); try { g.run(panel, l, () => {}, () => {}); await new Promise(r => setTimeout(r, 150)); out.push(n + ' ' + g.name + (panel.innerText.length > 20 ? ' ok' : ' ERR 空的')); } catch (e) { out.push(n + ' ' + g.name + ' ERR ' + e.message); } panel.remove(); Voice.stop(); }
        if (sp.read) { const panel = document.createElement('div'); document.body.append(panel); try { sp.read(panel, l); for (const b of [...panel.querySelectorAll('.sp-tabs .btn.sm')]) { b.click(); await new Promise(r => setTimeout(r, 60)); } out.push(n + ' read ok ' + panel.querySelectorAll('.sp-tabs .btn.sm').length + ' 种模式'); } catch (e) { out.push(n + ' read ERR ' + e.message); } panel.remove(); Voice.stop(); } }
      return out; }""")
    bad = [r for r in res if "ERR" in r]
    print("专题", len([r for r in res if " read " not in r]), "个玩法，古诗文阅读器", len([r for r in res if " read " in r]), "个；出错", bad[:6])
    if bad:
        fails.append("专题")
    for s in sys.argv[1:]:
        if s == "home":
            pg.evaluate("location.hash = '#/'"); pg.wait_for_timeout(1200); pg.screenshot(path=SHOT + "home.png", full_page=True); continue
        k, v = s.split("=", 1)
        r = {"u": f"#/u/{v}", "l": f"#/l/{v}", "x": f"#/x/{v}", "q": "#/quest"}[k]
        pg.evaluate(f"location.hash = '{r}'"); pg.wait_for_timeout(1500)
        pg.screenshot(path=SHOT + f"{k}_{v.replace('/', '_')}.png", full_page=True)
    real = [e for e in cons if "ERR_CONNECTION_REFUSED" not in e and "favicon" not in e]
    print("pageerror", len(errs), errs[:4], "｜console error", len(real), real[:4])
    if errs or real:
        fails.append("页面报错")
    br.close()
print(BOOK, "语文结果：", "全部通过" if not fails else "没通过：" + "、".join(fails))
sys.exit(1 if fails else 0)
