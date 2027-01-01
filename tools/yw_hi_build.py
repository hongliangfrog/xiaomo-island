#!/usr/bin/env python3
"""四到六年级语文：content-{BOOK}.json + images-{BOOK}.json（+ 古诗文白话 hi_poem-{BOOK}.json）
→ web/chinese/data/content-{BOOK}.js（window.YW）、朗读任务 tools/chinese/hi_jobs-{BOOK}.json、本书汉字 chars-{BOOK}.json、笔顺分桶（所有 chars-*.json 的并集）。
用法：BOOK=4上 flock /tmp/ai_learn_hz.lock tools/.venv/bin/python tools/yw_hi_build.py
复用 tools/chinese/build_data.py 的拼音、切句、组词工具（不改它）；三年级的不同：现代诗按 kind V（不是写死第 7 课）、古诗文带白话/字词/停顿、朗读任务写到 hi_jobs-{BOOK}.json（三年级的 tts.py 不会扫到）。"""
import glob
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "chinese"))
import books_hi  # noqa: E402
from build_data import APP, BUDDY, FREQ, HAN, HWD, NARRATOR, TOPWORD, WORD_FIX, clip_key, py_list, sentences  # noqa: E402
from pypinyin import Style, lazy_pinyin  # noqa: E402

BOOK = os.environ.get("BOOK", "4上")
YW = os.path.join(HERE, "chinese")


def main():
    C = json.load(open(os.path.join(YW, f"content-{BOOK}.json"), encoding="utf-8"))
    IMG = json.load(open(os.path.join(YW, f"images-{BOOK}.json"), encoding="utf-8"))
    PF = os.path.join(YW, f"hi_poem-{BOOK}.json")
    POEMX = json.load(open(PF, encoding="utf-8")) if os.path.exists(PF) else {}
    jobs = {}

    def job(text, voice=NARRATOR, rate="-5%", marks=True):
        text = text.strip()
        k = clip_key(voice, rate, text)
        jobs[k] = dict(text=text, voice=voice, rate=rate, marks=marks)
        return k

    all_words = [w for L in C["lessons"] for w in L["ciyu"]]

    def context_word(ch, L):
        for w in L["ciyu"]:
            if ch in w and len(w) <= 4:
                return w
        texts = [p["text"] for p in L["paras"]] + [x["text"] for P in L.get("poems", []) for x in P["lines"]]
        best, bf = "", 0
        for t in texts:
            for i, c in enumerate(t):
                if c != ch:
                    continue
                for a in range(i - 3, i + 1):
                    for b in range(i + 1, i + 5):
                        w = t[max(a, 0):b]
                        if 2 <= len(w) <= 4 and ch in w and FREQ.get(w, 0) > bf and FREQ.get(w, 0) >= 5:
                            best, bf = w, FREQ[w]
        if ch in WORD_FIX:
            return WORD_FIX[ch]
        if best:
            return best
        for w in all_words:
            if ch in w and len(w) <= 3:
                return w
        return TOPWORD.get(ch, "")

    lessons = []
    for L in C["lessons"]:
        n, kind = L["n"], L.get("kind", "")
        verse = kind == "V"
        src_paras = L["paras"]
        if verse and L.get("poems"):     # 现代诗：每首诗的诗节变成段落（诗行用换行分开），几首诗的题目单独一段
            src_paras = []
            many = len(L["poems"]) > 1 or L["poems"][0]["title"] != L["title"]
            for P in L["poems"]:
                if many and P["title"]:
                    src_paras.append(dict(text=P["title"], ruby={}, h=True))
                cur = None
                for x in P["lines"]:
                    if cur is None:
                        cur = dict(text=x["text"], ruby=dict(x["ruby"]))
                    else:
                        off = len(cur["text"]) + 1
                        cur["text"] += "\n" + x["text"]
                        cur["ruby"].update({str(off + int(k)): v for k, v in x["ruby"].items()})
                    if x.get("br"):
                        src_paras.append(cur)
                        cur = None
                if cur:
                    src_paras.append(cur)
        prose_rate = "-12%" if verse else "-5%"
        paras = []
        for p in src_paras:
            spoken = p["text"].replace("\n", "")
            d = dict(t=p["text"], py=py_list(p["text"], p["ruby"]), r=sorted(int(k) for k in p["ruby"]), a=job(spoken, rate=prose_rate))
            if p.get("h"):
                d["h"] = 1
            paras.append(d)
        poems = []
        if kind in ("P", "C"):
            for k, P in enumerate(L.get("poems", [])):
                author = P["author"].replace("［", "[").replace("］", "]").replace("[", "").replace("]", "·").replace("〔", "").replace("〕", "·")
                dyn, name = (author.split("·") + [""])[:2]
                lines_t = [x["text"] for x in P["lines"]]
                head = f"{P['title']}。" + (f"{dyn}，{name}。" if name else "")
                X = POEMX.get(f"{n}-{k}", {})
                pd = dict(title=P["title"], author=author, kind=kind,
                          lines=[dict(t=x["text"], py=py_list(x["text"], x["ruby"]), r=sorted(int(i) for i in x["ruby"]), **({"br": 1} if x.get("br") else {})) for x in P["lines"]],
                          notes=P["notes"], tpy=py_list(P["title"]),
                          a=job(head + "".join(lines_t), rate="-18%" if kind == "P" else "-15%"))
                # 每一句单独朗读（遮字背诵、逐句白话对照用）
                pd["la"] = [job(t, rate="-18%" if kind == "P" else "-15%") for t in lines_t]
                if X:
                    for key in ("trans", "words", "pause", "gist"):
                        if X.get(key):
                            pd[key] = X[key]
                    if X.get("trans"):
                        pd["ta"] = [job(t, rate="-5%", marks=False) for t in X["trans"]]
                    if X.get("gist"):
                        pd["ga"] = job(X["gist"], voice=BUDDY, rate="-5%", marks=False)
                poems.append(pd)
        shizi = []
        for s in L["shizi"]:
            w = context_word(s["c"], L)
            py = s["py"] or (lazy_pinyin(s["c"], style=Style.TONE) or [""])[0]
            d = dict(c=s["c"], py=py, w=w, a=job(f"{s['c']}，{w}的{s['c']}" if w else s["c"], rate="-10%", marks=False))
            if s.get("poly"):
                d["poly"] = 1
            shizi.append(d)
        xiezi = []
        for ch in L["xiezi"]:
            w = context_word(ch, L)
            py = lazy_pinyin(w, style=Style.TONE)[w.index(ch)] if w else lazy_pinyin(ch, style=Style.TONE)[0]
            for s in L["shizi"]:
                if s["c"] == ch and s["py"]:
                    py = s["py"]
            xiezi.append(dict(c=ch, py=py, w=w, a=job(f"{ch}，{w}的{ch}" if w else ch, rate="-10%", marks=False)))
        ciyu = [dict(w=w, py=" ".join(lazy_pinyin(w, style=Style.TONE)), a=job(w, rate="-8%", marks=False)) for w in L["ciyu"]]
        sents = [dict(p=i, s=s) for i, p in enumerate(paras) for s in sentences(p["t"]) if not p.get("h")]
        for P in poems:
            for x in P["lines"]:
                sents.append(dict(p=-1, s=x["t"]))
        cloze, used = [], set()
        for w in sorted(L["ciyu"], key=len, reverse=True):
            for s in sents:
                if w in s["s"] and 8 <= len(s["s"]) <= 46 and s["s"] not in used and w not in used:
                    cloze.append(dict(s=s["s"], w=w))
                    used.add(s["s"])
                    used.add(w)
                    break
        order = []
        if verse:
            order = [dict(p=i, items=[x for x in p["t"].split("\n") if x]) for i, p in enumerate(paras) if 3 <= len([x for x in p["t"].split("\n") if x]) <= 6]
        else:
            for i, p in enumerate(paras):
                ss = sentences(p["t"])
                if not p.get("h") and 3 <= len(ss) <= 6 and all(4 <= len(s) <= 44 for s in ss):
                    order.append(dict(p=i, items=ss))
        for k, P in enumerate(poems):
            if P["kind"] == "P" and 2 <= len(P["lines"]) <= 12:
                order.append(dict(p=-1, poem=k, items=[x["t"] for x in P["lines"]]))
        questions = [dict(q=q["q"], items=q["items"], a=job(q["q"], voice=BUDDY, rate="-5%", marks=False)) for q in L["questions"]]
        tip = dict(t=L["tip"], a=job(L["tip"], voice=BUDDY, rate="-5%", marks=False)) if L["tip"] else None
        imgs = IMG.get(f"L{n:02d}", [])
        d = dict(n=n, unit=L["unit"], title=L["title"], skim=L["skim"], kind=kind, pages=L["bookPages"], pdf=L["pdfPages"],
                 tpy=py_list(L["title"]), tip=tip, paras=paras, poems=poems, verse=verse,
                 shizi=shizi, xiezi=xiezi, ciyu=ciyu, cloze=cloze, order=order[:4],
                 questions=questions, source=L["source"], notes=L.get("notes", []),
                 imgs=[dict(f=i["file"], w=i["w"], h=i["h"], a=i["alpha"]) for i in imgs],
                 titleAudio=job(L["title"], rate="-10%", marks=False))
        if L.get("ziliao"):
            d["ziliao"] = dict(t=L["ziliao"], a=job(L["ziliao"], rate="-5%", marks=False))
        lessons.append(d)

    units = []
    for U in C["units"]:
        lines = [x["t"] for x in U["intro"] if len(x["t"]) > 1 and not re.fullmatch(r"\d+", x["t"]) and not re.fullmatch(r"[一二三四五六七八]?单元|第.单元", x["t"])]
        goals, poem = [], []
        for t in lines:
            if t.startswith("◎"):
                goals.append(t[1:])
            elif goals:
                goals[-1] += t
            else:
                poem.append(t)
        merged = []
        for t in poem:
            if merged and not re.search(r"[，。！？、；”]$", merged[-1]) and not t.startswith("——"):
                merged[-1] += t
            else:
                merged.append(t)
        img = IMG.get(f"U{U['n']}", [])
        ud = dict(n=U["n"], page=U["page"], name=U["name"], ico=U["ico"], poem=merged, goals=goals, extra=U["extra"],
                  img=img[0]["file"] if img else None, a=job("".join(merged).replace("——", "，"), rate="-12%", marks=False))
        G = C.get("garden", {}).get(str(U["n"]))
        if G:
            fakeL = dict(ciyu=G.get("ciyu", []), paras=[], poems=[])

            def card(ch, py=""):
                w = context_word(ch, fakeL)
                py = py or (lazy_pinyin(w, style=Style.TONE)[w.index(ch)] if w and ch in w else (lazy_pinyin(ch, style=Style.TONE) or [""])[0])
                return dict(c=ch, py=py, w=w, a=job(f"{ch}，{w}的{ch}" if w else ch, rate="-10%", marks=False))
            ud["garden"] = dict(shizi=[card(s["c"], s.get("py", "")) for s in G.get("shizi", [])], xiezi=[card(ch) for ch in G.get("xiezi", [])],
                                ciyu=[dict(w=w, py=" ".join(lazy_pinyin(w, style=Style.TONE)), a=job(w, rate="-8%", marks=False)) for w in G.get("ciyu", [])])
        units.append(ud)

    ui_text = {
        "hello": "你好！我是小墨。点一座小岛，我们出发吧！",
        "know": "点一点卡片：先听读音，再翻过来看看它在课文里的样子。",
        "think": "先听题目，想一想，再说给爸爸妈妈听。也可以录下来，自己听一听说得清不清楚。",
        "great": "太棒了！", "right": "答对啦！", "nice": "真不错！", "super": "你真厉害！",
    }
    ui = {k: dict(t=v, a=job(v, voice=BUDDY, rate="-5%", marks=False)) for k, v in ui_text.items()}
    data = dict(units=units, lessons=lessons, ui=ui, offset=5, vol=BOOK[1], book=BOOK)
    with open(os.path.join(APP, "data", f"content-{BOOK}.js"), "w", encoding="utf-8") as f:
        f.write("window.YW=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    with open(os.path.join(YW, f"hi_jobs-{BOOK}.json"), "w", encoding="utf-8") as f:
        json.dump(jobs, f, ensure_ascii=False, indent=0)
    chars = set()
    for L in lessons:
        for p in L["paras"]:
            chars |= set(HAN.findall(p["t"]))
        for P in L["poems"]:
            chars |= set(HAN.findall(P["title"] + "".join(x["t"] for x in P["lines"])))
        chars |= {x["c"] for x in L["shizi"] + L["xiezi"]}
        for w in L["ciyu"]:
            chars |= set(HAN.findall(w["w"]))
    for U in units:
        for k in ("shizi", "xiezi"):
            chars |= {x["c"] for x in U.get("garden", {}).get(k, [])}
    with open(os.path.join(YW, f"chars-{BOOK}.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(chars), f, ensure_ascii=False)
    allc = set()
    for cf in glob.glob(os.path.join(YW, "chars-*.json")):
        allc |= set(json.load(open(cf, encoding="utf-8")))
    buckets, missing = {}, []
    for ch in sorted(allc):
        fp = os.path.join(HWD, ch + ".json")
        if not os.path.exists(fp):
            missing.append(ch)
            continue
        buckets.setdefault(ord(ch) % 32, {})[ch] = json.load(open(fp, encoding="utf-8"))
    for b, m in buckets.items():
        with open(os.path.join(APP, "data", "hz", f"b{b:02d}.js"), "w", encoding="utf-8") as f:
            f.write(f"HZ.add({json.dumps(m, ensure_ascii=False, separators=(',', ':'))});\n")
    print(BOOK, "课", len(lessons), "单元", len(units), "朗读任务", len(jobs), "本书汉字", len(chars), "笔顺总字数", len(allc), "缺笔顺", "".join(missing)[:60],
          "填空", sum(len(L["cloze"]) for L in lessons), "排序", sum(len(L["order"]) for L in lessons), "古诗文", sum(len(L["poems"]) for L in lessons),
          "白话", sum(1 for L in lessons for P in L["poems"] if P.get("trans")))


if __name__ == "__main__":
    main()
