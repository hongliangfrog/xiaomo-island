#!/usr/bin/env python3
"""四到六年级语文：用大模型起草（自动校验后才收下），做过的跳过，可以反复跑。
  poem  ：每首古诗词、每篇文言文的逐句白话 trans、重点字词 words、朗读停顿 pause、诗意 gist → tools/chinese/hi_poem-{BOOK}.json
          校验：trans 句数 = 原文句数；pause 去掉“/”后和原文一字不差；words 里的字词在原文里出现
  special：每篇课文一个专题互动（紧扣单元导语里的 ◎ 语文要素）→ tools/chinese/hi_special-{BOOK}.json
          校验：标了 quoted 的卡片、选择题的 quote、连线左栏、排序句子必须在课文里一字不差地找到；类型、字段齐全
用法：BOOK=4上 JOB=poem|special tools/.venv/bin/python tools/yw_hi_llm.py   （BOOK=all）
密钥只从 tools/agent/secret.json 读，不打印。同时最多 2 个请求。"""
import concurrent.futures as cf
import json
import os
import re
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
YW = os.path.join(HERE, "chinese")
SEC = json.load(open(os.path.join(HERE, "agent", "secret.json"), encoding="utf-8"))
LLM = SEC["llm"]
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({"https": SEC.get("proxy"), "http": SEC.get("proxy")}) if SEC.get("proxy") else urllib.request.ProxyHandler({}))
MODEL = os.environ.get("MODEL", "qwen3.8-max")


def ask(system, user, max_tokens=3000):
    body = {"model": MODEL, "max_tokens": max_tokens, "system": system, "messages": [{"role": "user", "content": user}], "thinking": {"type": "disabled"}}
    hdr = {"content-type": "application/json", "x-api-key": LLM["token"], "anthropic-version": "2023-06-01"}
    for att in range(5):
        try:
            req = urllib.request.Request(LLM["base_url"].rstrip("/") + "/v1/messages", data=json.dumps(body).encode(), headers=hdr)
            r = json.loads(OPENER.open(req, timeout=180).read())
            return "".join(c.get("text", "") for c in r.get("content", []) if c.get("type") == "text")
        except Exception as e:  # noqa: BLE001
            code = getattr(e, "code", 0)
            if code == 400 and att == 0 and "thinking" in body:
                body.pop("thinking")
                continue
            time.sleep(4 + att * 6)
    return ""


def js(t):
    m = re.search(r"\{.*\}", t, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except Exception:  # noqa: BLE001
        s = re.sub(r",\s*([}\]])", r"\1", m.group(0))
        try:
            return json.loads(s)
        except Exception:  # noqa: BLE001
            return None


def flat(t):
    return re.sub(r"\s", "", t)


# ---------------- 古诗文 ----------------
SYS_POEM = "你是小学语文老师，给四到六年级的孩子讲古诗词和文言文。说法准确、浅显，符合统编版教材和教参的通行解释。只输出 JSON，不要多余的话。"


def poem_job(book, n, k, P, L):
    lines = [x["text"] for x in P["lines"]]
    kind = "文言文" if L["kind"] == "C" else "古诗词"
    user = (f"这是统编版语文{book}第{n}课《{L['title']}》里的{kind}《{P['title']}》{('（' + P['author'] + '）') if P['author'] else ''}。原文按句（或按行）编号：\n"
            + "\n".join(f"{i + 1}. {t}" for i, t in enumerate(lines))
            + ("\n课本注释：" + "；".join(P["notes"]) if P["notes"] else "")
            + f"\n\n请输出 JSON：{{\"trans\": [逐句白话译文，和原文一一对应，共 {len(lines)} 条，每条是孩子能懂的现代汉语], "
              "\"pause\": [每一句的朗读停顿，在原句里插入“/”表示稍停（不改动、不增减任何字和标点，例如“一道/残阳/铺水中，”）], "
              "\"words\": [3到6个重点字词，{\"w\": 原文里的字或词, \"m\": 简短解释}], "
              "\"gist\": 两三句话说清这首诗/这篇文章写了什么、表达了什么（对孩子说）}")
    for att in range(3):
        d = js(ask(SYS_POEM, user))
        if not d:
            continue
        ok = {}
        tr = d.get("trans")
        if isinstance(tr, list) and len(tr) == len(lines) and all(isinstance(x, str) and x.strip() for x in tr):
            ok["trans"] = [x.strip() for x in tr]
        pa = d.get("pause")
        if isinstance(pa, list) and len(pa) == len(lines) and all(isinstance(x, str) and x.replace("/", "") == t for x, t in zip(pa, lines)):
            ok["pause"] = pa
        txt = "".join(lines)
        ws = [w for w in (d.get("words") or []) if isinstance(w, dict) and w.get("w") and w.get("m") and w["w"] in txt]
        if ws:
            ok["words"] = [dict(w=w["w"], m=w["m"]) for w in ws[:6]]
        if isinstance(d.get("gist"), str) and 10 <= len(d["gist"]) <= 200:
            ok["gist"] = d["gist"].strip()
        if "trans" in ok:
            return f"{n}-{k}", ok
    return f"{n}-{k}", None


# ---------------- 专题互动 ----------------
SYS_SP = ("你是小学语文老师兼互动课件设计师。为一篇课文设计一个小游戏，让孩子练这一单元的语文要素。"
          "引用课文的地方必须一字不差地照抄原文（包括标点），不能改字。只输出 JSON，不要多余的话。")
TYPES = """可选的游戏类型（选最贴合本单元语文要素的一种）：
1. sort 分类：{"type":"sort","name":"游戏名(≤10字)","ico":"一个emoji","desc":"一句话说明","intro":"开头对孩子说的话","cats":[{"name":"类名","ico":"emoji"}…2到4类],"items":[["卡片文字", 类的序号(从0开始)]…6到10张],"quoted":true或false（卡片是不是课文原句/原词）,"after":"玩完后的一个思考问题"}
2. choice 选择题：{"type":"choice","name":…,"ico":…,"desc":…,"qs":[{"q":"问题","quote":"课文原句(可以不要)","opts":["选项"…3个],"a":"正确选项(和opts里的一模一样)","why":"为什么"}…4到5题]}
3. match 连一连：{"type":"match","name":…,"ico":…,"desc":…,"intro":…,"pairs":[["左边","右边"]…4到6对],"quoted":true或false(左边是不是课文原句),"after":"思考问题"}
4. order 排序：{"type":"order","name":…,"ico":…,"desc":…,"items":["按正确顺序排好的句子"…4到6句],"quoted":true或false(是不是课文原句)}
5. key 找关键句（只用于“关键句/围绕一个意思写”的单元）：{"type":"key","name":…,"ico":…,"desc":…,"keys":{"段落序号(从0开始)": 该段里关键句是第几句(从0开始)}}"""


def para_list(L):
    return "\n".join(f"[{i}] {p['text']}" for i, p in enumerate(L["paras"]))


def special_job(book, L, unit):
    goals = "；".join(x["t"].lstrip("◎") for x in unit["intro"] if x["t"].startswith("◎")) or unit["name"]
    body = para_list(L)
    if len(body) > 5200:
        body = body[:5200] + "……（后略）"
    qs = "；".join(q["q"] for q in L["questions"])
    user = (f"统编版语文{book}第{unit['n']}单元“{unit['name']}”，单元语文要素：{goals}\n"
            f"第{L['n']}课《{L['title']}》（{'略读' if L['skim'] else '精读'}课文）。课后题：{qs or '无'}\n阅读提示：{L['tip'] or '无'}\n"
            f"课文（[段落序号] 段落）：\n{body}\n\n{TYPES}\n\n请为这一课设计 1 个游戏，紧扣单元语文要素和本课内容，适合{book[0]}年级孩子。只输出一个 JSON 对象。")
    text = flat("".join(p["text"] for p in L["paras"]))
    for att in range(3):
        d = js(ask(SYS_SP, user, 2500))
        err = check_special(d, text, L)
        if not err:
            return L["n"], d
        user2 = user + f"\n\n（上一次的结果不合格：{err}。请改正后重新输出。）"
        user = user2
    return L["n"], None


def check_special(d, text, L):
    if not isinstance(d, dict) or d.get("type") not in ("sort", "choice", "match", "order", "key"):
        return "type 不对"
    if not d.get("name"):
        return "缺 name"
    t = d["type"]
    q = lambda s: isinstance(s, str) and flat(s) in text and len(flat(s)) >= 2  # noqa: E731
    if t == "sort":
        cats, items = d.get("cats") or [], d.get("items") or []
        if not (2 <= len(cats) <= 4 and 5 <= len(items) <= 12):
            return "分类的类数或卡片数不对"
        if any(not (isinstance(it, list) and len(it) == 2 and isinstance(it[1], int) and 0 <= it[1] < len(cats)) for it in items):
            return "卡片格式不对"
        if len({it[1] for it in items}) < 2:
            return "卡片只分到一类"
        if d.get("quoted") and any(not q(it[0]) for it in items):
            return "有卡片不是课文原文：" + next(it[0] for it in items if not q(it[0]))
    elif t == "choice":
        qs = d.get("qs") or []
        if not 3 <= len(qs) <= 6:
            return "题数不对"
        for x in qs:
            if not (isinstance(x.get("opts"), list) and len(x["opts"]) >= 2 and x.get("a") in x["opts"] and len(set(x["opts"])) == len(x["opts"])):
                return "答案不在选项里或选项重复：" + str(x.get("q"))[:20]
            if x.get("quote") and not q(x["quote"]):
                return "quote 不是课文原句：" + x["quote"][:20]
    elif t == "match":
        ps = d.get("pairs") or []
        if not 3 <= len(ps) <= 7 or any(not (isinstance(p, list) and len(p) == 2 and p[0] and p[1]) for p in ps):
            return "配对格式不对"
        if len({p[1] for p in ps}) != len(ps):
            return "右边有重复"
        if d.get("quoted") and any(not q(p[0]) for p in ps):
            return "左边有句子不是课文原文：" + next(p[0] for p in ps if not q(p[0]))[:20]
    elif t == "order":
        it = d.get("items") or []
        if not 3 <= len(it) <= 7:
            return "排序句子数不对"
        if d.get("quoted", True):
            if any(not q(s) for s in it):
                return "排序的句子不是课文原文：" + next(s for s in it if not q(s))[:20]
            pos = [text.find(flat(s)) for s in it]
            if pos != sorted(pos):
                return "排序的句子顺序和课文不一致"
    elif t == "key":
        ks = d.get("keys") or {}
        try:
            ks = {int(a): int(b) for a, b in ks.items()}
        except Exception:  # noqa: BLE001
            return "keys 格式不对"
        if not ks or any(a >= len(L["paras"]) or b < 0 for a, b in ks.items()):
            return "关键句的段落序号不对"
        d["keys"] = {str(a): b for a, b in ks.items()}
    return ""


def run(book, job):
    C = json.load(open(os.path.join(YW, f"content-{book}.json"), encoding="utf-8"))
    units = {u["n"]: u for u in C["units"]}
    out_p = os.path.join(YW, f"hi_{'poem' if job == 'poem' else 'special'}-{book}.json")
    done = json.load(open(out_p, encoding="utf-8")) if os.path.exists(out_p) else {}
    tasks = []
    with cf.ThreadPoolExecutor(2) as ex:
        if job == "poem":
            for L in C["lessons"]:
                if L["kind"] in ("P", "C"):
                    for k, P in enumerate(L.get("poems", [])):
                        if f"{L['n']}-{k}" not in done:
                            tasks.append(ex.submit(poem_job, book, L["n"], k, P, L))
        else:
            for L in C["lessons"]:
                if L["kind"] in ("P", "C") or not L["paras"] or str(L["n"]) in done:
                    continue
                tasks.append(ex.submit(special_job, book, L, units[L["unit"]]))
        for f in cf.as_completed(tasks):
            key, val = f.result()
            if val:
                done[str(key)] = val
                with open(out_p, "w", encoding="utf-8") as fo:
                    json.dump(done, fo, ensure_ascii=False, indent=1)
            print(book, job, key, "✓" if val else "✗", flush=True)
    print(book, job, "完成", len(done), flush=True)


if __name__ == "__main__":
    b, job = os.environ.get("BOOK", "4上"), os.environ.get("JOB", "poem")
    for book in (["4上", "4下", "5上", "5下", "6上", "6下"] if b == "all" else [b]):
        run(book, job)
