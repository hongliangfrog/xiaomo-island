#!/usr/bin/env python3
"""网页版（2024 新版三上）和安卓 App 的内容逐项对数：改了网页或 App 后跑一遍，就知道还差什么。
看的是：语文（课文、生字、词语、插图、课本页、园地生字、点读页、专题互动）、英语（单词、句子、字母、点读、原声）、
数学（知识点、例题讲解、本领、实验室）。网页的专题互动和讲解列表要打开网页才知道，用无头 Chrome 读一下。
用法：tools/safe.sh tools/.venv/bin/python tools/t_sync.py      退出码：0 全部同步，1 有没同步的
"""
import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "android/app/src/main")
KT = os.path.join(A, "java/com/ailearn/xiaomo")
rows, bad = [], []


def lj(p):
    s = open(os.path.join(ROOT, p), encoding="utf-8").read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


def aj(p):
    return json.load(open(os.path.join(A, "assets", p), encoding="utf-8"))


def kt(p):
    return open(os.path.join(KT, p), encoding="utf-8").read()


def row(subj, what, web, app, must=True, note=""):
    ok = web == app if not isinstance(web, set) else web <= app
    w = len(web) if isinstance(web, (set, list)) else web
    p = len(app) if isinstance(app, (set, list)) else app
    rows.append((subj, what, w, p, "✓" if ok else ("✗" if must else "△"), note))
    if not ok and must:
        miss = sorted(web - app)[:12] if isinstance(web, set) else ""
        bad.append(f"{subj} {what}：网页 {w}，App {p} {miss or ''}")


def files(d, ext):
    p = os.path.join(A, "assets", d)
    return {os.path.splitext(f)[0] for f in os.listdir(p) if f.endswith(ext)} if os.path.isdir(p) else set()


def yuwen():
    W = lj("web/chinese/data/content-新上.js")
    X = json.loads(open(os.path.join(ROOT, "web/chinese/data/extras-新上.js"), encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))
    Y = aj("content/yuwen.json")
    al = {l["n"]: l for u in Y["units"] for l in u["lessons"]}
    row("语文", "课文", {l["n"] for l in W["lessons"]}, set(al))
    for k, ak in (("paras", "paras"), ("shizi", "shizi"), ("xiezi", "xiezi"), ("ciyu", "ciyu"), ("cloze", "cloze"), ("order", "order"), ("questions", "talk"), ("imgs", "imgs")):
        web = sum(len(l.get(k, [])) for l in W["lessons"])
        app = sum(len(l.get(ak, [])) for l in al.values())
        row("语文", {"paras": "课文段落", "shizi": "识字", "xiezi": "写字", "ciyu": "词语", "cloze": "选词填空", "order": "排一排", "questions": "课后题", "imgs": "插图"}[k], web, app)
    pages = {p for l in W["lessons"] for p in range(l["pages"][0], l["pages"][-1] + 1)} | {p["p"] for x in X for p in x["pages"]}
    row("语文", "课本页图", pages, files("pages/yw", ".webp") and {int(f[1:]) for f in files("pages/yw", ".webp")})
    row("语文", "每课看原书（页码）", sum(l["pages"][-1] - l["pages"][0] + 1 for l in W["lessons"]), sum(len(l.get("pages", [])) for l in al.values()))
    row("语文", "园地识字加油站", sum(len((u.get("garden") or {}).get("shizi", [])) for u in W["units"]), sum(len(u.get("garden", [])) for u in Y["units"]))
    row("语文", "园地/口语/习作点读框", sum(len(p["items"]) for x in X for p in x["pages"]), sum(len(p["items"]) for u in Y["units"] for x in u.get("extras", []) for p in x.get("pages", [])))
    # 只看网页上真有录音文件的段落（只有"……"的段落没有录音）
    used = {k for l in W["lessons"] for p in l["paras"] for k in [p.get("a")] if k and os.path.exists(os.path.join(ROOT, "web/chinese/media/audio", k + ".mp3"))}
    row("语文", "课文朗读录音", used, files("audio/yw", ".mp3"))


def english():
    EU = lj("web/english/data/units-外研上.js")
    ES = lj("web/english/data/scenes-外研上.js")
    E = aj("content/english.json")
    for k, ak, name in (("words", "words", "单词"), ("exprs", "sents", "句子"), ("letters", "letters", "26 个字母")):
        row("英语", name, sum(len(u.get(k, [])) for u in EU["units"]), sum(len(u.get(ak, [])) for u in E["units"]))
    secs = [s for u in ES["units"] for s in u["secs"]]
    asecs = [s for u in E["units"] for s in u["secs"]]
    row("英语", "点读板块", len(secs), len(asecs))
    row("英语", "点读框", sum(len(sh["items"]) for s in secs for sh in s["shots"]), sum(len(sh["items"]) for s in asecs for sh in s["shots"]))
    row("英语", "板块原声", {s["orig"] for s in secs if s.get("orig")}, {s["orig"] for s in asecs if s.get("orig")})
    row("英语", "单词表原声", {u["ow"] for u in EU["units"] if u.get("ow")}, {u["wordsOrig"] for u in E["units"] if u.get("wordsOrig")})
    row("英语", "课本页图", {sh["p"] for s in secs for sh in s["shots"]}, {int(f[1:]) for f in files("pages/en", ".webp")})
    tools = kt("ui/english/BookTools.kt") if os.path.exists(os.path.join(KT, "ui/english/BookTools.kt")) else ""
    have = {t for t in ("跟读", "听音点一点", "遮住") if t in tools}
    row("英语", "点读课本的玩法（跟读、听音点一点、遮住文字）", {"跟读", "听音点一点", "遮住"}, have)
    rooms = len(re.findall(r'Room\("', kt("ui/english/ToyRoom.kt"))) if os.path.exists(os.path.join(KT, "ui/english/ToyRoom.kt")) else 0
    row("英语", "3D 小屋（摸一摸、找一找）", 5, rooms, must=False)


def math(web):
    M = aj("content/math.json")
    import subprocess
    kp = json.loads(subprocess.run(["node", "-e", "global.window=global;require(%r);process.stdout.write(JSON.stringify(window.KP))" % os.path.join(ROOT, "web/math/data/kp-上新.js")],
                                   capture_output=True, text=True, check=True).stdout)
    row("数学", "知识点", sum(len(v) for v in kp["units"].values()), sum(len(u["kps"]) for u in M["units"]))
    ex = {e["id"] for e in aj("content/explain.json")["ex"]}
    row("数学", "小墨讲题（课本例题动画）", set(web["examples"]), ex)
    miss = [e["id"] for e in aj("content/explain.json")["ex"] if not os.path.isdir(os.path.join(A, "assets/ex", e["id"]))]
    row("数学", "讲题动图文件夹", 0, len(miss), note="缺：" + " ".join(miss) if miss else "")
    planner = kt("learn/Planner.kt")
    apps = set(re.findall(r'Act\("sx:U\d+:\w+", "([^"]+)"', planner))
    LAB = {"3D 从不同方向看": "3D 积木", "算式拆一拆": "算式拆一拆", "尺子放大镜": "尺子放大镜", "3D 曹冲称象": "曹冲称象",
           "3D 方块阵：乘法拆开算": "乘法拆开算", "面积图看乘法": "乘法拆开算", "线和角": "角的张口", "3D 分数蛋糕": "分数披萨",
           "切蛋糕": "分数披萨", "3D 分数披萨店": "分数披萨", "3D 搭配：帽子和衣服": "帽子和衣服",
           "3D 纸盒展开": "纸盒展开", "3D 天平：克和千克": "天平称一称", "3D 数轴小青蛙": "数轴小青蛙"}
    labs = sorted({n for v in kp["units"].values() for k in v for n in k.get("lab", [])})
    have = {n for n in labs if LAB.get(n) in apps}
    left = [n for n in labs if n not in have]
    row("数学", "实验室", set(labs), have, must=False, note="没做：" + "、".join(left) if left else "")
    sk = set(re.findall(r's\("(\w+)", "', kt("learn/MathCurriculum.kt")))
    need = {s for u in M["units"] for k in u["kps"] for s in k["sk"]}
    row("数学", "知识点用到的本领（App 出题器）", need, sk)


WEB_SP = r"""() => {
  const out = {};
  for (const [n, sp] of Object.entries(SPECIAL)) out[n] = [].concat(sp.play || []).map(p => p.name).concat(sp.read ? ['(读古诗)'] : []);
  return { sp: out, predict: Object.keys(PREDICT).map(Number) };
}"""


def web_data():
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu", "--mute-audio"])
        pg = br.new_page()
        pg.goto("file://" + os.path.join(ROOT, "web/chinese/新版上册.html") + "#/")
        pg.wait_for_timeout(2000)
        yw = pg.evaluate(WEB_SP)
        pg.goto("file://" + os.path.join(ROOT, "web/math/新版上册.html") + "#/")
        pg.wait_for_timeout(2000)
        exs = pg.evaluate("EXAMPLES.map(e => e.id)")
        br.close()
    return {"yw": yw, "examples": exs}


def yw_special(web):
    src = kt("ui/yuwen/Specials.kt") if os.path.exists(os.path.join(KT, "ui/yuwen/Specials.kt")) else ""
    app = {}
    for m in re.finditer(r"(\d+) -> listOf\((.*?)\)\n", src, re.S):
        app[int(m.group(1))] = re.findall(r'YwSpecial\("[^"]*", "([^"]+)"', m.group(2))
    games = {(int(n), name) for n, v in web["yw"]["sp"].items() for name in v if name != "(读古诗)" and name != "边读边猜"}
    have = {(n, name) for n, name in games if any(name.replace('"', "“").strip("“”") in a.replace('"', "“") or a in name for a in app.get(n, []))}
    row("语文", "每课专题互动", games, have, note="没对上：" + "、".join(f"{n}课{nm}" for n, nm in sorted(games - have)) if games - have else "")
    pred = set(web["yw"]["predict"])
    ydata = kt("ui/yuwen/YwData.kt") if os.path.exists(os.path.join(KT, "ui/yuwen/YwData.kt")) else ""
    row("语文", "边读边猜（选项、结局）", pred, {int(n) for n in re.findall(r"(\d+) to PredictCfg", ydata)})


def main():
    web = web_data()
    yuwen()
    yw_special(web)
    english()
    math(web)
    w = max(len(r[1]) for r in rows)
    print(f"{'科目':<4} {'内容':<{w}}  {'网页':>6} {'App':>6}")
    for s, what, a, b, mark, note in rows:
        print(f"{s:<4} {what:<{w}}  {a!s:>6} {b!s:>6}  {mark} {note}")
    print("\n" + ("全部同步 ✓" if not bad else "没同步的：\n  " + "\n  ".join(bad)))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
