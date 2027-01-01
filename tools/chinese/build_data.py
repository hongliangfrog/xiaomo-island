#!/usr/bin/env python3
"""content.json + images.json -> web/chinese/data/content.js，并生成语音任务清单 tts_jobs.json、笔顺数据分桶"""
import hashlib
import json
import os
import random
import re

from pypinyin import Style, lazy_pinyin
from pypinyin.constants import PHRASES_DICT

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(HERE, "..", "..", "web/chinese"))
HWD = os.path.join(HERE, "..", "vendor", "hwd", "package")

VOL = os.environ.get("VOL", "上")
NARRATOR = "zh-CN-XiaoxiaoNeural"
BUDDY = "zh-CN-XiaoyiNeural"

HAN = re.compile(r"[\u3400-\u9fff]")

# 古诗、文言里的字，课文中没有现成的词，人工指定适合三年级的组词
WORD_FIX = {
    "径": "小径", "斜": "斜坡", "赠": "赠送", "残": "残缺", "犹": "犹如", "傲": "骄傲", "君": "君子",
    "橙": "橙子", "橘": "橘子", "挑": "挑战", "寒": "寒冷", "霜": "冰霜", "盖": "盖子", "送": "送给",
    "断": "断开", "楚": "清楚", "至": "至今", "孤": "孤单", "帆": "帆船", "饮": "饮水", "初": "初次",
    "镜": "镜子", "未": "未来", "磨": "磨刀", "遥": "遥远", "银": "银色", "盘": "盘子", "潋": "潋滟",
    "滟": "潋滟", "亦": "亦是", "抹": "涂抹", "宜": "适宜", "妆": "化妆", "螺": "田螺", "潭": "水潭",
    "司": "司机", "跌": "跌倒", "皆": "人人皆知", "弃": "放弃", "持": "坚持", "庭": "庭院", "登": "登山",
    "众": "众人", "瓮": "水瓮", "迸": "迸发", "戏": "游戏", "击": "打击",
    "扫": "扫地", "管": "管子", "吞": "吞下", "卷": "卷发", "挣": "挣钱", "捡": "捡起",
    # 自动组词不合适或缺失的
    "印": "脚印", "勾": "勾住", "争": "争着", "韵": "歌韵", "吟": "歌吟", "喷": "喷出", "茎": "茎叶",
    "犯": "犯错", "稍": "稍微", "舔": "舔一舔", "喵": "喵喵", "沾": "沾上", "晾": "晾衣服", "砍": "砍树",
    "饱": "吃饱", "压": "压住", "中": "中间", "搞": "搞清楚", "啦": "好啦", "响": "响声", "搭": "搭船",
    "喊": "喊叫", "挺": "挺好", "刺": "鱼刺", "鼓": "鼓起", "数": "数不清", "飘": "飘扬", "躺": "躺下",
    "踩": "踩着", "软": "柔软", "刮": "刮风", "哩": "唧哩哩", "寸": "一寸", "朝": "朝着", "惹": "惹人喜爱",
    "渣": "渣子", "棒": "真棒", "缸": "水缸", "靴": "靴子", "球": "绒球",
}

# jieba 词频词典：用来挑"最常用"的组词
import jieba  # noqa: E402

FREQ, TOPWORD = {}, {}
with open(os.path.join(os.path.dirname(jieba.__file__), "dict.txt"), encoding="utf-8") as _f:
    for _line in _f:
        _w, _fr = _line.split()[:2]
        FREQ[_w] = int(_fr)
        if len(_w) == 2 and int(_fr) >= 200:
            for _c in _w:
                if int(_fr) > FREQ.get(TOPWORD.get(_c, ""), 0):
                    TOPWORD[_c] = _w


def py_list(text, ruby=None):
    """逐字拼音（非汉字为空串），课本注音优先"""
    out = []
    for seg in re.split(r"(\n)", text):
        if seg == "\n":
            out.append("")
            continue
        out.extend(lazy_pinyin(seg, style=Style.TONE, errors=lambda s: [""] * len(s)))
    assert len(out) == len(text), (text[:20], len(out), len(text))
    for k, v in (ruby or {}).items():
        out[int(k)] = v
    return out


def sentences(text):
    """按句末标点切句，保留标点；引号跟随前句"""
    parts = re.findall(r"[^。！？；…]*(?:[。！？；]|…+)?[”’」]?", text.replace("\n", ""))
    return [p for p in parts if p.strip()]


def clip_key(voice, rate, text):
    return hashlib.md5(f"{voice}|{rate}|{text}".encode()).hexdigest()[:12]


def main():
    C = json.load(open(os.path.join(HERE, f"content-{VOL}.json"), encoding="utf-8"))
    IMG = json.load(open(os.path.join(HERE, f"images-{VOL}.json"), encoding="utf-8"))
    jobs = {}

    def job(text, voice=NARRATOR, rate="-5%", marks=True):
        text = text.strip()
        k = clip_key(voice, rate, text)
        jobs[k] = dict(text=text, voice=voice, rate=rate, marks=marks)
        return k

    all_words = []
    for L in C["lessons"]:
        all_words += L["ciyu"]

    def context_word(ch, L):
        """组词顺序：本课词语表 > 本课课文里出现的常用词（按词频） > 其他课词语表 > 词典里最常用的词"""
        for w in L["ciyu"]:
            if ch in w and len(w) <= 4:
                return w
        texts = [p["text"] for p in L["paras"]] + [l["text"] for P in L.get("poems", []) for l in P["lines"]]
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
        n = L["n"]
        verse = n == 7
        poem_mode = "poems" in L
        prose_rate = "-12%" if verse else "-5%"
        paras = []
        for i, p in enumerate(L["paras"]):
            spoken = p["text"].replace("\n", "")
            paras.append(dict(t=p["text"], py=py_list(p["text"], p["ruby"]), r=sorted(int(k) for k in p["ruby"]),
                              a=job(spoken, rate=prose_rate)))
        poems = []
        for P in L.get("poems", []):
            author = P["author"].replace("[", "").replace("]", "·")
            dyn, name = (author.split("·") + [""])[:2]
            spoken = f"{P['title']}。{dyn}，{name}。" + "".join(l["text"] for l in P["lines"])
            poems.append(dict(title=P["title"], author=author,
                              lines=[dict(t=l["text"], py=py_list(l["text"], l["ruby"]),
                                          r=sorted(int(k) for k in l["ruby"])) for l in P["lines"]],
                              notes=P["notes"], tpy=py_list(P["title"]),
                              a=job(spoken, rate="-18%")))
        # 生字
        shizi = []
        for s in L["shizi"]:
            w = context_word(s["c"], L)
            py = s["py"] or (lazy_pinyin(s["c"], style=Style.TONE) or [""])[0]
            say = f"{s['c']}，{w}的{s['c']}" if w else s["c"]
            shizi.append(dict(c=s["c"], py=py, w=w, a=job(say, rate="-10%", marks=False)))
        xiezi = []
        for ch in L["xiezi"]:
            w = context_word(ch, L)
            if w:
                py = lazy_pinyin(w, style=Style.TONE)[w.index(ch)]
            else:
                py = lazy_pinyin(ch, style=Style.TONE)[0]
            # 若识字表里有该字，用识字表拼音（课本权威）
            for s in L["shizi"]:
                if s["c"] == ch and s["py"]:
                    py = s["py"]
            say = f"{ch}，{w}的{ch}" if w else ch
            xiezi.append(dict(c=ch, py=py, w=w, a=job(say, rate="-10%", marks=False)))
        ciyu = [dict(w=w, py=" ".join(lazy_pinyin(w, style=Style.TONE)), a=job(w, rate="-8%", marks=False))
                for w in L["ciyu"]]
        # 句子
        sents = []
        for i, p in enumerate(L["paras"]):
            for s in sentences(p["text"]):
                sents.append(dict(p=i, s=s))
        for P in L.get("poems", []):
            for l in P["lines"]:
                sents.append(dict(p=-1, s=l["text"]))
        # 选词填空：句子里含本课词语
        cloze = []
        used = set()
        for w in sorted(L["ciyu"], key=len, reverse=True):
            for s in sents:
                if w in s["s"] and 8 <= len(s["s"]) <= 46 and s["s"] not in used and w not in used:
                    cloze.append(dict(s=s["s"], w=w))
                    used.add(s["s"])
                    used.add(w)
                    break
        # 句子排序：挑 3~5 句、每句 6~40 字的段落
        order = []
        for i, p in enumerate(L["paras"]):
            ss = sentences(p["text"])
            if 3 <= len(ss) <= 6 and all(4 <= len(s) <= 44 for s in ss):
                order.append(dict(p=i, items=ss))
        if verse:
            order = [dict(p=i, items=[x for x in p["text"].split("\n") if x]) for i, p in enumerate(L["paras"])
                     if 3 <= len([x for x in p["text"].split("\n") if x]) <= 6]
        for k, P in enumerate(L.get("poems", [])):
            order.append(dict(p=-1, poem=k, items=[l["text"] for l in P["lines"]]))
        questions = [dict(q=q["q"], items=q["items"], a=job(q["q"], voice=BUDDY, rate="-5%", marks=False))
                     for q in L["questions"]]
        tip = dict(t=L["tip"], a=job(L["tip"], voice=BUDDY, rate="-5%", marks=False)) if L["tip"] else None
        imgs = IMG.get(f"L{n:02d}", [])
        lessons.append(dict(
            n=n, unit=L["unit"], title=L["title"], skim=L["skim"], pages=L["bookPages"], pdf=L["pdfPages"],
            tpy=py_list(L["title"]), tip=tip, paras=paras, poems=poems, verse=verse,
            shizi=shizi, xiezi=xiezi, ciyu=ciyu, cloze=cloze, order=order[:4],
            questions=questions, source=L["source"], notes=L.get("notes", []),
            imgs=[dict(f=i["file"], w=i["w"], h=i["h"], a=i["alpha"]) for i in imgs],
            titleAudio=job(L["title"], rate="-10%", marks=False)))

    units = []
    for U in C["units"]:
        lines = [x["t"] for x in U["intro"] if len(x["t"]) > 1 and not re.fullmatch(r"\d+", x["t"])]
        goals, poem = [], []
        for t in lines:
            if t.startswith("◎"):
                goals.append(t[1:])
            elif goals:
                goals[-1] += t
            else:
                poem.append(t)
        # 跨行的诗句合并：上一行不以标点结尾就接上
        merged = []
        for t in poem:
            if merged and not re.search(r"[，。！？、]$", merged[-1]) and not t.startswith("——"):
                merged[-1] += t
            else:
                merged.append(t)
        img = IMG.get(f"U{U['n']}", [])
        units.append(dict(n=U["n"], page=U["page"], poem=merged, goals=goals, extra=U["extra"],
                          img=img[0]["file"] if img else None,
                          a=job("".join(merged).replace("——", "，"), rate="-12%", marks=False)))
        # 新版：语文园地里要认、要写的字和词语（书末表格的"语文园地"行）
        G = C.get("garden", {}).get(str(U["n"]))
        if G:
            fakeL = dict(ciyu=G.get("ciyu", []), paras=[], poems=[])
            def card(ch, py=""):
                w = context_word(ch, fakeL)
                py = py or (lazy_pinyin(w, style=Style.TONE)[w.index(ch)] if w and ch in w else (lazy_pinyin(ch, style=Style.TONE) or [""])[0])
                return dict(c=ch, py=py, w=w, a=job(f"{ch}，{w}的{ch}" if w else ch, rate="-10%", marks=False))
            units[-1]["garden"] = dict(
                shizi=[card(s["c"], s.get("py", "")) for s in G.get("shizi", [])],
                xiezi=[card(ch) for ch in G.get("xiezi", [])],
                ciyu=[dict(w=w, py=" ".join(lazy_pinyin(w, style=Style.TONE)), a=job(w, rate="-8%", marks=False)) for w in G.get("ciyu", [])])

    ui_text = {
        "hello": "你好！我是小墨。点一座小岛，我们出发吧！",
        "know": "点一点卡片：先听读音，再翻过来看看它在课文里的样子。",
        "think": "先听题目，想一想，再说给爸爸妈妈听。也可以录下来，自己听一听说得清不清楚。",
        "great": "太棒了！", "right": "答对啦！", "nice": "真不错！", "super": "你真厉害！",
    }
    ui = {k: dict(t=v, a=job(v, voice=BUDDY, rate="-5%", marks=False)) for k, v in ui_text.items()}
    data = dict(units=units, lessons=lessons, ui=ui, offset=5, vol=VOL)
    os.makedirs(os.path.join(APP, "data"), exist_ok=True)
    with open(os.path.join(APP, "data", "content.js" if VOL == "上" else f"content-{VOL}.js"), "w", encoding="utf-8") as f:
        f.write("window.YW=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    with open(os.path.join(HERE, f"tts_jobs-{VOL}.json"), "w", encoding="utf-8") as f:
        json.dump(jobs, f, ensure_ascii=False, indent=0)

    # 笔顺数据：全书出现的所有汉字，按编码分 32 桶
    chars = set()
    for L in lessons:
        for p in L["paras"]:
            chars |= set(HAN.findall(p["t"]))
        for P in L["poems"]:
            chars |= set(HAN.findall(P["title"] + "".join(l["t"] for l in P["lines"])))
        chars |= {x["c"] for x in L["shizi"] + L["xiezi"]}
        for w in L["ciyu"]:
            chars |= set(HAN.findall(w["w"]))
    with open(os.path.join(HERE, f"chars-{VOL}.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(chars), f, ensure_ascii=False)
    import glob as _g
    for cf in _g.glob(os.path.join(HERE, "chars-*.json")):
        chars |= set(json.load(open(cf, encoding="utf-8")))
    buckets = {}
    missing = []
    for ch in sorted(chars):
        fp = os.path.join(HWD, ch + ".json")
        if not os.path.exists(fp):
            missing.append(ch)
            continue
        d = json.load(open(fp, encoding="utf-8"))
        buckets.setdefault(ord(ch) % 32, {})[ch] = d
    os.makedirs(os.path.join(APP, "data", "hz"), exist_ok=True)
    for b, m in buckets.items():
        with open(os.path.join(APP, "data", "hz", f"b{b:02d}.js"), "w", encoding="utf-8") as f:
            f.write(f"HZ.add({json.dumps(m, ensure_ascii=False, separators=(',', ':'))});\n")
    print("课", len(lessons), "单元", len(units), "语音任务", len(jobs), "汉字", len(chars), "缺笔顺", "".join(missing))
    print("填空", sum(len(L["cloze"]) for L in lessons), "排序", sum(len(L["order"]) for L in lessons))


if __name__ == "__main__":
    main()
