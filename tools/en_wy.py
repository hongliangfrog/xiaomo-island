#!/usr/bin/env python3
"""外研社（刘兆义）三年级上册 → 英语岛数据（和 PEP 的 scenes/units 同一种格式）
  python tools/en_wy.py struct   OCR → 单元/栏目/活动/文字块 → tools/en_wy_struct.json，并列出要翻译的句子 tools/en_wy_texts.txt
  python tools/en_wy.py montage  对话类活动的拼图（文字块标号）→ scratch/shots/wy/*.jpg，用来人工核对说话人
  python tools/en_wy.py build    + en_wy_cast.json（说话人）+ en_wy_zh.json（中文）+ en_wy_fix.json（OCR 校对）
                                 → web/english/data/units-外研上.js、scenes-外研上.js、tools/en_wy_tts_jobs.json
页面图 N = 课本第 N-5 页；OCR 是像素坐标（图 1311 × 1842），这里都换成整页比例。"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "textbooks/new", "英语三年级上册（外研社刘兆义）")
APP = os.path.join(ROOT, "web/english")
OFF, IW, IH = 5, 1311, 1842
# 单元：编号、标题、图标、课本起止页
UNITS = [("W", "Let's begin!", "👋", 2, 5), (1, "Hello, hello!", "🙋", 6, 13), (2, "Colourful world", "🎨", 14, 21), (3, "Numbers are fun!", "🔢", 22, 29),
         (4, "My school things", "🎒", 30, 37), (5, "In my classroom", "🏫", 38, 45), (6, "Meet my family", "👨‍👩‍👧", 46, 54)]
MORE = (55, 80)      # More activities：每个单元的拓展练习
PLAYS = (81, 85)     # Plays：两个课本剧
WORDS = (86, 92)     # Words and expressions：每单元单词表
HEADS = ["Ready to learn", "Story time", "Language in use", "Let's do it!", "Phonics", "Self-check", "More activities", "Words and expressions"]
INS = re.compile(r"^(\d+\.?\s*)?(Listen|Read|Look|Work in pairs|Make|Sing|Play|Chant|Draw|Write|Colour|Color|Point|Act|Ask|Talk|Find|Say|Match|Circle|Number|Think|Guess|Trace|Count|Tick|Choose|Show|Stick|Watch|Let's (play|sing|chant|act|make)|Cut|Do a survey|Interview|Complete|Order)\b")


def norm(t):
    t = re.sub(r"\s+", " ", t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')).strip()
    t = re.sub(r"^Now[Il] ?can\b", "Now I can", t)
    return t.replace("It'sa ", "It's a ").replace("littleducks", "little ducks").replace("have alook", "have a look")


def load_page(n):
    """一页的文字块：[x0, y0, x1, y1]（比例）、文字、字高（像素）"""
    f = os.path.join(SRC, "ocr", f"{n:03d}.json")
    if not os.path.exists(f):
        return None
    out = []
    for x0, y0, x1, y1, sc, t in json.load(open(f, encoding="utf-8")):
        t = norm(t)
        if sc < 0.7 or "□" in t or not re.search(r"[A-Za-z]", t) and not re.search(r"[\u4e00-\u9fff]", t):
            if not (re.fullmatch(r"\d{1,2}", t) and y1 < 1700):   # 活动编号要留着
                continue
        if re.fullmatch(r"\d{1,3}", t) and y0 > 1700:   # 页码
            continue
        out.append(dict(bb=[x0 / IW, y0 / IH, x1 / IW, y1 / IH], t=t, h=y1 - y0))
    return out


def merge_lines(items):
    """把一个气泡里断成几行的字拼起来：上下挨着、左右重叠、字一样大、上一行没有句末标点"""
    items = sorted(items, key=lambda it: (it["bb"][1], it["bb"][0]))
    used = [False] * len(items)
    out = []
    for i, a in enumerate(items):
        if used[i]:
            continue
        cur = dict(a, bb=list(a["bb"]))
        used[i] = True
        while not re.search(r"[.!?]$", cur["t"]) and not INS.match(cur["t"]):
            best = None
            for j, b in enumerate(items):
                if used[j] or INS.match(b["t"]) or b["t"] in HEADS:
                    continue
                gap = (b["bb"][1] - cur["bb"][3]) * IH
                hh = max(cur["h"], b["h"])
                ov = min(cur["bb"][2], b["bb"][2]) - max(cur["bb"][0], b["bb"][0])
                narrow = min(cur["bb"][2] - cur["bb"][0], b["bb"][2] - b["bb"][0])
                if -0.3 * hh <= gap <= 0.5 * hh and ov > 0.3 * narrow and abs(cur["h"] - b["h"]) < 0.4 * hh:
                    if best is None or gap < best[0]:
                        best = (gap, j)
            if not best:
                break
            b = items[best[1]]
            used[best[1]] = True
            cur["t"] = cur["t"] + " " + b["t"]
            cur["bb"] = [min(cur["bb"][0], b["bb"][0]), min(cur["bb"][1], b["bb"][1]), max(cur["bb"][2], b["bb"][2]), max(cur["bb"][3], b["bb"][3])]
            cur["h"] = max(cur["h"], b["h"])
        out.append(cur)
    return out


def kind_of(grp, ins):
    s = ins.lower()
    if grp == "Story time" and "story" in s:
        return "story"
    if "chant" in s:
        return "chant"
    if "sing" in s or "song" in s:
        return "sing"
    if grp == "Phonics":
        return "letters"
    if grp == "Self-check":
        return "check"
    if grp == "Let's do it!" or s.startswith("make") or "draw" in s and "listen" not in s:
        return "do"
    if "act" in s or "ask and answer" in s or "work in pairs" in s or "role" in s:
        return "talk"
    if s.startswith("play") or "game" in s:
        return "play"
    if s.startswith("read"):
        return "read"
    return "learn"


def page_parts(p):
    """一页拆成：栏目标题、活动说明（带活动编号）、其他文字块"""
    items = load_page(p + OFF)
    if items is None:
        return None
    heads, ins, nums, rest = [], [], [], []
    for it in items:
        t = it["t"]
        hd = next((H for H in HEADS if t.lower().replace(" ", "") == H.lower().replace(" ", "")), None)
        if hd:
            heads.append(dict(it, t=hd))
        elif INS.match(t) and 0.145 <= it["bb"][0] <= 0.2 and it["h"] >= 34:   # 活动说明都从左边距（编号图标右边）开始
            ins.append(it)
        elif re.fullmatch(r"\d{1,2}", t) and it["bb"][0] < 0.2:
            nums.append(it)
        else:
            rest.append(it)
    for it in ins:   # 活动说明折成两行：下一行接上
        for _ in range(2):
            nxt = next((r for r in rest if -0.3 * it["h"] <= (r["bb"][1] - it["bb"][3]) * IH <= 0.6 * it["h"] and it["bb"][0] - 0.03 <= r["bb"][0] <= it["bb"][0] + 0.06 and abs(r["h"] - it["h"]) < 0.35 * it["h"] and not re.search(r"[.!?]$", it["t"]) or
                        -0.3 * it["h"] <= (r["bb"][1] - it["bb"][3]) * IH <= 0.6 * it["h"] and it["bb"][0] - 0.03 <= r["bb"][0] <= it["bb"][0] + 0.06 and abs(r["h"] - it["h"]) < 0.35 * it["h"] and r["t"][:1].islower()), None)
            if not nxt:
                break
            rest.remove(nxt)
            it["t"] = it["t"] + " " + nxt["t"]
            it["bb"] = [min(it["bb"][0], nxt["bb"][0]), it["bb"][1], max(it["bb"][2], nxt["bb"][2]), nxt["bb"][3]]
    for it in ins:   # 活动编号：说明左边、同一行的数字
        cy = (it["bb"][1] + it["bb"][3]) / 2
        n = next((x for x in nums if abs((x["bb"][1] + x["bb"][3]) / 2 - cy) < 0.02 and x["bb"][2] <= it["bb"][0] + 0.01), None)
        if n:
            it["num"] = int(n["t"])
        m = re.match(r"^(\d+)\.?\s*(.*)$", it["t"])
        if m:
            it["num"], it["t"] = int(m.group(1)), m.group(2)
    return heads, ins, rest


def scan(p, acts, st, more=False):
    """一页：按栏目标题、活动说明切开，文字块归到各自的活动里（st 记着当前栏目、计数、待归属的字）"""
    pp = page_parts(p)
    if pp is None:
        print("还没有 OCR：第", p, "页"); return
    heads, ins, rest = pp
    if more:   # 拓展练习页：页顶的 "Unit + 单元名" 不要
        rest = [r for r in rest if not (r["bb"][1] < 0.09 and (r["t"] == "Unit" or re.fullmatch(r"\d", r["t"]) or any(r["t"].lower().replace(" ", "") == U[1].lower().replace(" ", "") for U in UNITS)))]
    marks = sorted([(h["bb"][1], "head", h) for h in heads] + [(i["bb"][1], "ins", i) for i in ins], key=lambda x: x[0])
    # 这一页最上面、第一个标记之前的文字：接着上一页的活动（或者是单元标题）
    cuts = [0.0] + [m[0] - 0.012 for m in marks] + [0.965]
    owners = [None] + marks
    for k in range(len(cuts) - 1):
        top, bot, own = cuts[k], cuts[k + 1], owners[k]
        its = [r for r in rest if top <= (r["bb"][1] + r["bb"][3]) / 2 < bot]
        if own and own[1] == "head":
            st["grp"] = own[2]["t"] if not more else "More activities"
            if st["grp"] == "Self-check" and its:   # 自我检查：没有活动说明，自己算一个
                acts.append(dict(n=99, grp=st["grp"], name="Self-check", kind="check", shots=[dict(p=p, top=round(max(0, top), 4), bottom=round(bot, 4), items=its)]))
            elif its:   # 栏目标题和第一个活动说明之间的字（比如故事的题目）：归到下一个活动
                st["pend"].append(dict(p=p, top=round(max(0, top), 4), items=its))
            continue
        if own and own[1] == "ins":
            st["cnt"] += 1
            ii = own[2]
            pre = [x for x in st["pend"] if x["p"] == p]; st["pend"].clear()
            acts.append(dict(n=ii.get("num", st["cnt"]), grp=st["grp"], name=ii["t"], kind=kind_of(st["grp"], ii["t"]), shots=[dict(p=p, top=round(max(0, min([top] + [x["top"] for x in pre])), 4), bottom=round(bot, 4), items=[y for x in pre for y in x["items"]] + its)], ins=ii))
        elif acts and its and not (more and k == 0 and st.get("fresh")):
            acts[-1]["shots"].append(dict(p=p, top=round(max(0, top), 4), bottom=round(bot, 4), items=its))
        elif its and not more:   # 单元第一页最上面：单元标题
            acts.append(dict(n=0, grp="", name="Unit opener", kind="opener", shots=[dict(p=p, top=0, bottom=round(bot, 4), items=its)]))
    st["fresh"] = False


def struct():
    units, texts = [], {}
    ranges = [(u, t, ico, a, b, "unit") for (u, t, ico, a, b) in UNITS] + [("P", "Plays", "🎭", PLAYS[0], PLAYS[1], "plays")]
    for (u, title, ico, a, b, typ) in ranges:
        acts, st = [], dict(grp="", cnt=0, pend=[])
        for p in range(a, b + 1):
            scan(p, acts, st)
        units.append(dict(u=u, title=title, ico=ico, page=a, typ=typ, acts=acts))
    # More activities：每个单元的拓展练习接在单元后面（页顶写着 Unit + 单元名）
    byu = {U["u"]: U for U in units}
    cur, st = None, None
    for p in range(MORE[0] + 1, MORE[1] + 1):
        items = load_page(p + OFF) or []
        top = [it["t"].lower().replace(" ", "") for it in items if it["bb"][1] < 0.09]
        hit = next((U for U in UNITS if U[1].lower().replace(" ", "") in top), None)
        if hit and "unit" in top:
            cur, st = byu[hit[0]], dict(grp="More activities", cnt=0, pend=[], fresh=True)
        if cur:
            n0 = len(cur["acts"])
            scan(p, cur["acts"], st, more=True)
            for A in cur["acts"][n0:]:
                A["grp"] = "More activities"; A["more"] = 1
    for U in units:
        for A in U["acts"]:
            for sh in A["shots"]:
                sh["items"] = merge_lines(sh["items"])
                for it in sh["items"]:
                    texts.setdefault(it["t"], f"{U['u']}-{A['n']}")
            if A.get("ins"):
                texts.setdefault(A["ins"]["t"], f"{U['u']}-{A['n']}")
    json.dump(units, open(os.path.join(HERE, "en_wy_struct.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(HERE, "en_wy_texts.txt"), "w", encoding="utf-8") as f:
        for t, w in texts.items():
            f.write(f"{w}\t{t}\n")
    for U in units:
        print(U["u"], U["title"], "活动", len(U["acts"]), "｜", "；".join(f"{A['n']}{A['kind'][0]}:{A['name'][:22]}({sum(len(s['items']) for s in A['shots'])})" for A in U["acts"]))
    print("不同的句子", len(texts))


def word_lists():
    """书后 Words and expressions：两栏，每栏从上到下；"Unit 1"之类的小标题分单元。返回 {单元: [(英文, 中文, 粗体?)]}"""
    from PIL import Image
    units, cur = {}, None
    for p in range(WORDS[0], WORDS[1] + 1):
        rows = json.load(open(os.path.join(SRC, "ocr", f"{p + OFF:03d}.json"), encoding="utf-8"))
        img = Image.open(os.path.join(SRC, "pages", f"{p + OFF:03d}.jpg")).convert("L")
        rows = [r for r in rows if r[1] > (300 if p == WORDS[0] else 120) and r[1] < 1680 and not r[5].startswith("注")]
        for col in (0, 1):
            cs = sorted([r for r in rows if (r[0] < 650) == (col == 0)], key=lambda r: ((r[1] + r[3]) / 2, r[0]))
            lines = []
            for r in cs:   # 同一行（英文、中文分成两块的）拼起来
                cy = (r[1] + r[3]) / 2
                if lines and abs(lines[-1]["cy"] - cy) < 18:
                    lines[-1]["parts"].append(r); continue
                lines.append(dict(cy=cy, parts=[r]))
            for L in lines:
                ps = sorted(L["parts"], key=lambda r: r[0])
                t = norm(" ".join(x[5] for x in ps)).replace("|", "I")
                m = re.match(r"^(Welcome unit|Unit ?(\d)|Plays)$", t)
                if m:
                    cur = "W" if t.startswith("Welcome") else "P" if t == "Plays" else int(m.group(2)); units.setdefault(cur, []); continue
                m = re.match(r"^([A-Za-z][A-Za-z ,'().!?/-]*?)\s*([\u4e00-\u9fff（(].*)$", t)
                if not m or cur is None:
                    continue
                en, zh = m.group(1).strip(), m.group(2).strip()
                x0 = ps[0][0]; y0 = min(x[1] for x in ps); y1 = max(x[3] for x in ps)   # 粗体：英文那一段的深色像素多
                x1 = x0 + int(len(en) * 19)
                box = img.crop((x0, y0, min(x1, img.width), y1))
                dark = sum(1 for v in box.getdata() if v < 110) / max(1, box.width * box.height)
                units[cur].append([en, zh, round(dark, 3)])
    return units


# ---------------- build：生成英语岛数据 ----------------
KID_G1, KID_G2 = "en-US-AnaNeural", "en-GB-MaisieNeural"
CHORUS = [(KID_G1, "+0Hz", "-8%"), (KID_G2, "+0Hz", "-8%"), (KID_G1, "-26Hz", "-8%")]
CAST = {   # 角色：显示名、颜色、头像、(声音, 音高, 语速)
    "narr": ("Narrator", "#8A8F99", "📖", ("en-US-JennyNeural", "+0Hz", "-12%")),
    "toby": ("Toby", "#F28C28", "🐯", ("en-US-GuyNeural", "+14Hz", "-6%")),
    "tutu": ("Tutu", "#3D8FD1", "👦🏻", (KID_G1, "-26Hz", "-8%")),
    "nana": ("Nana", "#E2574C", "👧🏻", (KID_G2, "+6Hz", "-8%")),
    "pit": ("Pit", "#7B5CC9", "👦🏼", (KID_G2, "-26Hz", "-8%")),
    "pat": ("Pat", "#C05BB0", "👧🏼", (KID_G1, "+8Hz", "-8%")),
    "peck": ("Peck", "#E6B800", "🦜", (KID_G1, "+44Hz", "+0%")),
    "dad": ("Dad", "#4F6D9A", "👨", ("en-US-GuyNeural", "+0Hz", "-10%")),
    "mum": ("Mum", "#C46A4E", "👩", ("en-US-AriaNeural", "+0Hz", "-10%")),
    "grandpa": ("Grandpa", "#6B7A8F", "👴", ("en-GB-RyanNeural", "-16Hz", "-14%")),
    "grandma": ("Grandma", "#B07A52", "👵", ("en-GB-SoniaNeural", "-12Hz", "-14%")),
    "girl": ("Little sister", "#D45D8C", "👧", (KID_G2, "+16Hz", "-8%")),
    "friends": ("Grandpa's friends", "#7D8B99", "👴🏻", ("en-US-BrianNeural", "-10Hz", "-10%")),
    "mswang": ("Ms Wang", "#2E8B57", "👩🏻‍🏫", ("en-US-JennyNeural", "+0Hz", "-10%")),
    "teacher": ("Teacher", "#4C9A6A", "👩‍🏫", ("en-GB-SoniaNeural", "+0Hz", "-10%")),
    "wukai": ("Wu Kai", "#2FA58A", "👦🏻", (KID_G1, "-24Hz", "-8%")),
    "zhangxg": ("Zhang Xiaoguo", "#F2A93B", "👧🏻", (KID_G2, "+10Hz", "-8%")),
    "zhangyinuo": ("Zhang Yinuo", "#E8742E", "👧🏻", (KID_G1, "+10Hz", "-8%")),
    "pal": ("Classmate", "#5DB0E8", "🧒🏻", (KID_G2, "+4Hz", "-8%")),
    "mingming": ("Mingming", "#F0B429", "👦🏻", (KID_G1, "-8Hz", "-4%")),
    "lishuai": ("Li Shuai", "#3F7F5F", "👦🏻", (KID_G1, "-24Hz", "-8%")),
    "dongfang": ("Dongfang Yutong", "#5B7FC0", "👦🏻", (KID_G2, "-28Hz", "-8%")),
    "liluo": ("Li Luo", "#D45D8C", "👧🏻", (KID_G2, "+12Hz", "-8%")),
    "kids": ("Children", "#E5A21B", "🧒", "chorus"), "all": ("Everyone", "#E5A21B", "🎉", "chorus"),
    # 课本剧
    "oldman": ("Old Man", "#8C7B6B", "👴🏻", ("en-GB-RyanNeural", "-22Hz", "-16%")),
    "maliang": ("Ma Liang", "#E2574C", "👦🏻", (KID_G2, "-24Hz", "-8%")),
    "bird": ("Bird", "#3DA0D8", "🐦", (KID_G1, "+48Hz", "+4%")), "dog": ("Dog", "#C58F4E", "🐶", ("en-US-RogerNeural", "+8Hz", "-4%")),
    "boy": ("Boy", "#3D8FD1", "👦", (KID_G1, "-26Hz", "-8%")), "playgirl": ("Girl", "#D45D8C", "👧", (KID_G2, "+12Hz", "-8%")),
    "emperor": ("Emperor", "#B5523B", "🤴", ("en-US-ChristopherNeural", "-6Hz", "-10%")),
    "kongrong": ("Kong Rong", "#2FA58A", "👦🏻", (KID_G1, "-20Hz", "-8%")),
    "bigbros": ("Big Brothers", "#7B5CC9", "👦🏻👦🏻", "chorus"), "littlebro": ("Little Brother", "#F0B429", "🧒🏻", (KID_G2, "-8Hz", "-4%")),
    "father": ("Father", "#4F6D9A", "👨🏻", ("en-US-GuyNeural", "-6Hz", "-10%")), "mother": ("Mother", "#C46A4E", "👩🏻", ("en-US-AriaNeural", "+0Hz", "-10%")),
    "children": ("Children", "#E5A21B", "🧒🏻", "chorus"),
    "bigbro1": ("Big Brother 1", "#6B5CA5", "👦🏻", ("en-US-AndrewNeural", "+10Hz", "-6%")), "bigbro2": ("Big Brother 2", "#5B7FC0", "👦🏻", ("en-US-BrianNeural", "+14Hz", "-6%")),
    "bigbro3": ("Big Brother 3", "#3F7F5F", "👦🏻", ("en-US-ChristopherNeural", "+20Hz", "-6%")), "bigbro4": ("Big Brother 4", "#B5654A", "👦🏻", (KID_G1, "-32Hz", "-6%")),
    "bigbro5": ("Big Brother 5", "#9A6B43", "👦🏻", (KID_G2, "-32Hz", "-6%")),
}
# 整本书里认错的字（艺术字、手写体）：出现在哪儿都这样改；空字符串 = 不要
TEXTFIX = {"blaek": "black", "oroun": "brown", "protner": "brother", "uncte": "uncle", "Meet wy family andme!": "Meet my family and me!", "In my c": "", "Meet my 1": "", "li": "Ii",
           "二, Pit.": "", "1. This is my St S t e!": "", "Where is l are my...?": "Where is / are my...?", "It's a I an...": "It's a / an...", "It's a pencil case)": "It's a pencil case.", "Numbers are": "Numbers are fun!"}
KID = (KID_G1, "+0Hz", "-10%")
WORD = (KID_G1, "+0Hz", "-15%")
TEACHER = ("en-US-JennyNeural", "+0Hz", "-10%")
JUNK = re.compile(r"^(F\d{1,2}|Esc|Tab|Caps|Lock|Shift|Alt|Ctrl|Enter|Backspace)$|[\[\]]|^[\d\W_]+$|^[\u4e00-\u9fff\W]+$|^(?=\S*\d)(?=\S*[A-Za-z])\S+$")


def say_text(t):
    """给 TTS 读的文字：单个字母读名字，成对的字母（Hh Jj）读字母名，去掉编号、括号、√×"""
    if re.fullmatch(r"[A-Za-z]", t):
        return t.upper() + "."
    if re.fullmatch(r"([A-Z][a-z]\s*)+", t):
        return ", ".join(re.findall(r"[A-Z]", t)) + "."
    s = re.sub(r"\((√|×|√\)|\s*)\)|[√×]|\(\s*O\s*\)|\(\s*\)", "", t)
    s = re.sub(r"^\d+\.\s*", "", s)
    s = re.sub(r"\(([^)]*)\)", r"\1", s).replace("_", "").replace("...", ".")
    s = re.sub(r"\s+", " ", s).strip()
    return s if re.search(r"[A-Za-z]", s) else ""


def cover_color(img, bb):
    """气泡底色：文字框外面一圈像素的中位数"""
    W, H = img.size
    x0, y0, x1, y1 = int(bb[0] * W) - 5, int(bb[1] * H) - 5, int(bb[2] * W) + 5, int(bb[3] * H) + 5
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W - 1, x1), min(H - 1, y1)
    px = []
    for x in range(x0, x1, 2):
        px += [img.getpixel((x, y0)), img.getpixel((x, y1))]
    for y in range(y0, y1, 2):
        px += [img.getpixel((x0, y)), img.getpixel((x1, y))]
    c = [sorted(p[i] for p in px)[len(px) // 2] for i in range(3)]
    return "#%02x%02x%02x" % tuple(c)


def play_secs():
    """课本剧：每行左边是"角色名:"，右边是台词（台词可能折行）；括号里的是旁白。返回两个剧本的 (标题, shots, [(shot序号, 块序号, 角色)])"""
    plays, cur = [], None
    for p in range(PLAYS[0] + 1, PLAYS[1] + 1):
        items = sorted(load_page(p + OFF) or [], key=lambda it: (it["bb"][1], it["bb"][0]))
        titles = [it for it in items if it["h"] >= 55 and it["bb"][1] < 0.15 and re.search(r"[a-z]", it["t"])]
        if titles:
            cur = dict(title=titles[0]["t"], shots=[], lines=[])
            plays.append(cur)
        sh = dict(p=p, top=0.05 if titles else 0.12, bottom=0.94, items=[])
        cur["shots"].append(sh)
        if titles:
            sh["items"].append(dict(t=titles[0]["t"], bb=titles[0]["bb"], k="i"))
            cur["lines"].append((len(cur["shots"]) - 1, 0, "narr"))
        labels = [it for it in items if it["t"].endswith(":") and it["bb"][0] < 0.32]
        last = None
        for it in items:
            if it in titles or it in labels or re.fullmatch(r"\d+", it["t"]):
                continue
            cy = (it["bb"][1] + it["bb"][3]) / 2
            lab = next((L for L in labels if abs((L["bb"][1] + L["bb"][3]) / 2 - cy) < 0.016), None)
            if it["t"].startswith("("):
                who = "narr"
            elif lab:
                who = re.sub(r"[^a-z0-9]", "", lab["t"].lower())
                who = {"bigbrothers": "bigbros", "littlebrother": "littlebro", "girl": "playgirl"}.get(who, re.sub(r"^bigbrother(\d)$", r"bigbro\1", who))
            else:   # 接着上一行的台词或旁白（折行）
                if last is not None:
                    prev = sh["items"][last]
                    prev["t"] += " " + it["t"]
                    prev["bb"] = [min(prev["bb"][0], it["bb"][0]), prev["bb"][1], max(prev["bb"][2], it["bb"][2]), it["bb"][3]]
                continue
            sh["items"].append(dict(t=it["t"], bb=it["bb"]))
            last = len(sh["items"]) - 1
            cur["lines"].append((len(cur["shots"]) - 1, last, who if who in CAST else "narr"))
    return plays


def match_orig(units):
    """官方录音 → 活动：按 单元、栏目、活动说明的文字最像的那个"""
    import difflib
    idx = json.load(open(os.path.join(SRC, "audio", "index.json"), encoding="utf-8"))
    res, words = {}, {}
    for tr in idx:
        parts = tr["title"].split("_")
        f = tr["file"][:-4]
        if parts[0] == "More activities":
            u, grp, rest = parts[1], "More activities", parts[2]
        elif parts[0] in ("Plays", "Welcome unit"):
            u, grp, rest = parts[0], "", parts[1]
        elif parts[0].startswith("Unit"):
            u, grp, rest = parts[0], parts[1], "_".join(parts[2:])
        else:
            continue
        uu = "W" if u == "Welcome unit" else "P" if u == "Plays" else int(u.split()[1])
        if grp == "Words and expressions" or rest == "Words and expressions":
            words[uu] = f; continue
        m = re.match(r"^(\d+)\s+(.*)$", rest)
        num, ins = (int(m.group(1)), m.group(2)) if m else (0, rest)
        U = next((x for x in units if x["u"] == uu), None)
        if not U:
            continue
        best = None
        for ai, A in enumerate(U["acts"]):
            if grp == "More activities" and not A.get("more") or grp != "More activities" and A.get("more"):
                continue
            r = difflib.SequenceMatcher(None, A["name"].lower(), ins.lower()).ratio() + (0.25 if A["n"] == num else 0) + (0.15 if grp and A["grp"] == grp else 0)
            if best is None or r > best[0]:
                best = (r, ai)
        if best and best[0] > 0.75:
            res[(uu, best[1])] = f
        elif uu == "P":
            res[("P", num - 1)] = f
    return res, words


SPELL = {2: ("a", ["make", "cake", "name", "black", "cat"], "字母 a 在 make、cake、name 里读它自己的名字 /eɪ/，在 black、cat 里读短音 /æ/。"),
         3: ("e", ["he", "Chinese", "email", "ten", "pen"], "字母 e 在 he、Chinese、email 里读它自己的名字 /iː/，在 ten、pen 里读短音 /e/。"),
         4: ("i", ["five", "write", "nine", "ship", "pink", "six"], "字母 i 在 five、write、nine 里读它自己的名字 /aɪ/，在 ship、pink、six 里读短音 /ɪ/。"),
         5: ("o", ["home", "no", "hot", "box"], "字母 o 在 home、no 里读它自己的名字 /əʊ/，在 hot、box 里读短音 /ɒ/。"),
         6: ("u", ["music", "cute", "student", "sun", "run"], "字母 u 在 music、cute、student 里读它自己的名字 /juː/，在 sun、run 里读短音 /ʌ/。")}


def build():
    import hashlib
    from PIL import Image
    units = json.load(open(os.path.join(HERE, "en_wy_struct.json"), encoding="utf-8"))
    fix = json.load(open(os.path.join(HERE, "en_wy_fix.json"), encoding="utf-8"))
    cast = json.load(open(os.path.join(HERE, "en_wy_cast.json"), encoding="utf-8"))
    WD = json.load(open(os.path.join(HERE, "en_wy_words.json"), encoding="utf-8"))
    zf = os.path.join(HERE, "en_wy_zh.json")
    ZH = json.load(open(zf, encoding="utf-8")) if os.path.exists(zf) else {}
    for k, v in WD.items():
        if k.startswith("_"):
            continue
        for w in v["words"]:
            ZH.setdefault(w[0], w[1]); ZH.setdefault(w[0].lower(), w[1])
        for en, zh in v["exprs"]:
            ZH.setdefault(en, zh)
    for u, ws in json.load(open(os.path.join(HERE, "en_wy_words_raw.json"), encoding="utf-8")).items():
        for en, zh, _ in ws:
            ZH.setdefault(en.lower(), re.sub(r"[·.]{2,}", "……", zh))
    jobs, miss = {}, {}

    def job(text, v):
        if v == "chorus":
            k = hashlib.md5(f"chorus|{text}".encode()).hexdigest()[:12]
            jobs[k] = dict(text=text, chorus=[list(x) for x in CHORUS])
        else:
            k = hashlib.md5(f"{'|'.join(v)}|{text}".encode()).hexdigest()[:12]
            jobs[k] = dict(text=text, voice=v[0], pitch=v[1], rate=v[2])
        return k

    def zh_of(t):
        z = ZH.get(t) or ZH.get(re.sub(r"^\d+\.\s*", "", t)) or ZH.get(t.lower().strip(".!?, ")) or ""
        return z

    def item(img, t, bb, who=None, k=None):
        x = dict(t=t, bb=[round(v, 4) for v in bb])
        if k:
            x["k"] = k
        z = zh_of(t)
        if z:
            x["zh"] = z
        elif re.search(r"[a-z]{2}", t) and not re.fullmatch(r"([A-Z][a-z]\s*)+|[A-Za-z]", t):
            miss.setdefault(t, 1)
        st = say_text(t)
        if st:
            v = CAST[who][3] if who else TEACHER if k == "i" else WORD if len(st.split()) <= 2 else KID
            x["a"] = job(st, v)
            if st != t:
                x["s"] = 1
        x["c"] = cover_color(img, x["bb"])
        return x

    orig, owords = match_orig(units)
    es_units = []
    for U in units:
        secs = []
        if U["u"] == "P":
            for pi, P in enumerate(play_secs()):
                shots = []
                order = {(s, i): (n, w) for n, (s, i, w) in enumerate(P["lines"])}
                for si, sh in enumerate(P["shots"]):
                    img = Image.open(os.path.join(SRC, "pages", f"{sh['p'] + OFF:03d}.jpg")).convert("RGB")
                    its = []
                    for ii, it in enumerate(sh["items"]):
                        o = order.get((si, ii))
                        x = item(img, it["t"], it["bb"], o[1] if o else None, it.get("k"))
                        if o:
                            x["o"], x["w"] = o
                        its.append(x)
                    shots.append(dict(p=sh["p"], top=sh["top"], bottom=sh["bottom"], items=its))
                secs.append(dict(id=f"P-{pi}", name=P["title"], zh=zh_of(P["title"]), kind="story", part=str(pi + 1), grp="Plays", shots=shots, dlg=True, orig=orig.get(("P", pi), "")))
            es_units.append(dict(u="P", secs=secs)); continue
        for ai, A in enumerate(U["acts"]):
            key = f"{U['u']}_{ai}"
            mode = fix.get(key)
            order = {k: (n, w) for n, (k, w) in enumerate(cast.get(key, []))}
            shots, gk = [], 0
            for sh in A["shots"]:
                img = Image.open(os.path.join(SRC, "pages", f"{sh['p'] + OFF:03d}.jpg")).convert("RGB")
                its = []
                for it in sh["items"]:
                    k = gk; gk += 1
                    t = fix.get(f"{key}#{k}", it["t"])
                    t = TEXTFIX.get(t, t)
                    if mode == "skip" or not t or (JUNK.search(t) and not (mode == "letters" and re.fullmatch(r"[A-Za-z]{1,2}", t))):
                        continue
                    if re.fullmatch(r"[A-Za-z]", t) and mode != "letters" and A["kind"] != "letters":
                        continue
                    o = order.get(k)
                    x = item(img, t, it["bb"], o[1] if o else None)
                    if o:
                        x["o"], x["w"] = o
                    its.append(x)
                shots.append(dict(p=sh["p"], top=sh["top"], bottom=sh["bottom"], items=its))
            name = fix.get(f"{key}#ins", A["name"])
            if A.get("ins"):   # 活动说明本身也能点（老师的声音读）
                shots[0]["items"].insert(0, item(Image.open(os.path.join(SRC, "pages", f"{shots[0]['p'] + OFF:03d}.jpg")).convert("RGB"), name, A["ins"]["bb"], None, "i"))
            if A["kind"] == "opener":
                name = "Unit opener"
            secs.append(dict(id=f"{U['u']}-{ai}", name=name, zh=zh_of(name) if A["kind"] != "opener" else "单元开篇", kind=A["kind"], part=str(A["n"]) if 0 < A["n"] < 99 else "", grp=A["grp"] or ("" if A["kind"] == "opener" else "Ready to learn"),
                             shots=shots, dlg=bool(order), orig=orig.get((U["u"], ai), "")))
        es_units.append(dict(u=U["u"], secs=secs))
    # 单元：单词、句子、字母、拼读
    pep = open(os.path.join(APP, "data", "units-上.js"), encoding="utf-8").read()
    pep = json.loads(pep[pep.index("=") + 1:].rstrip().rstrip(";"))
    letters = [L for u in pep["units"] for L in u.get("letters", [])]
    eu = []
    for U in units:
        d = WD[str(U["u"])]
        x = dict(n=U["u"], title=U["title"], ico=U["ico"], page=U["page"],
                 words=[dict(w=w[0], zh=w[1], e=w[2], num=w[3] if len(w) > 3 else None, a=job(w[0], WORD)) for w in d["words"]],
                 exprs=[dict(en=en, zh=zh, a=job(en, KID)) for en, zh in d["exprs"]], a=job(U["title"], KID))
        if owords.get(U["u"]):
            x["ow"] = owords[U["u"]]
        if U["u"] == 1 and letters:
            x["letters"] = letters
        if U["u"] in SPELL:
            v, ws, note = SPELL[U["u"]]
            x["spell"] = dict(v=v, note=note, words=[dict(w=w, a=job(w, WORD)) for w in ws])
        eu.append(x)
    data = dict(vol="上", img="../books/三年级上册新版/英语-外研/img/", off=OFF, ar=round(IW / IH, 4), orig="media/wy/",
                cast={k: dict(n=v[0], c=v[1], e=v[2]) for k, v in CAST.items()}, units=es_units)
    with open(os.path.join(APP, "data", "scenes-外研上.js"), "w", encoding="utf-8") as f:
        f.write("window.ES=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    with open(os.path.join(APP, "data", "units-外研上.js"), "w", encoding="utf-8") as f:
        f.write("window.EU=" + json.dumps(dict(vol="上", offset=OFF, units=eu), ensure_ascii=False, separators=(",", ":")) + ";\n")
    json.dump(jobs, open(os.path.join(HERE, "en_wy_tts_jobs.json"), "w", encoding="utf-8"), ensure_ascii=False)
    with open(os.path.join(HERE, "en_wy_miss_zh.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(miss))
    n_items = sum(len(sh["items"]) for u in es_units for s in u["secs"] for sh in s["shots"])
    print("栏目", sum(len(u["secs"]) for u in es_units), "文字块", n_items, "对话栏目", sum(1 for u in es_units for s in u["secs"] if s["dlg"]),
          "有原声", sum(1 for u in es_units for s in u["secs"] if s["orig"]), "语音任务", len(jobs), "缺中文", len(miss))


def textlayer():
    """课本复刻的透明文字层（能选中、能搜索）：OCR 结果换成 build_html.py 要的格式 {页: [[x, y, 宽, 高, 字号, 文字]]}，单位是页面宽度的百分比"""
    import glob
    out = {}
    for f in sorted(glob.glob(os.path.join(SRC, "ocr", "*.json"))):
        n = int(os.path.basename(f)[:3])
        rows = []
        for x0, y0, x1, y1, sc, t in json.load(open(f, encoding="utf-8")):
            if sc < 0.6 or not t.strip():
                continue
            k = 100 / IW
            rows.append([round(x0 * k, 3), round(y0 * k, 3), round((x1 - x0) * k, 3), round((y1 - y0) * k, 3), round((y1 - y0) * k * 0.82, 3), norm(t)])
        out[n] = rows
    with open(os.path.join(SRC, "text_layer.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)
    print("文字层", len(out), "页", sum(len(v) for v in out.values()), "段")


def montage():
    """对话类活动：把这一活动的页面区域拼起来，每个文字块标上编号（跨页连续编号），人工看图定说话人"""
    from PIL import Image, ImageDraw, ImageFont
    import glob
    font = ImageFont.truetype(glob.glob(os.path.join(HERE, "vendor", "*.ttf"))[0], 30)
    out = os.path.join(HERE, "_shots", "wy")
    os.makedirs(out, exist_ok=True)
    units = json.load(open(os.path.join(HERE, "en_wy_struct.json"), encoding="utf-8"))
    kinds = sys.argv[2].split(",") if len(sys.argv) > 2 else ["story", "talk"]
    for U in units:
        for ai, A in enumerate(U["acts"]):
            if A["kind"] not in kinds:
                continue
            tiles, k = [], 0
            for sh in A["shots"]:
                im = Image.open(os.path.join(SRC, "pages", f"{sh['p'] + OFF:03d}.jpg")).convert("RGB")
                d = ImageDraw.Draw(im)
                for it in sh["items"]:
                    x0, y0, x1, y1 = [v * (IW if i % 2 == 0 else IH) for i, v in enumerate(it["bb"])]
                    d.rectangle([x0 - 3, y0 - 3, x1 + 3, y1 + 3], outline=(230, 40, 40), width=4)
                    d.rectangle([x0 - 34, y0 - 30, x0 + 6, y0 + 6], fill=(230, 40, 40))
                    d.text((x0 - 30, y0 - 30), str(k), fill="white", font=font)
                    k += 1
                tiles.append(im.crop((0, int(sh["top"] * IH), IW, int(sh["bottom"] * IH))))
            W = sum(t.width for t in tiles); H = max(t.height for t in tiles)
            M = Image.new("RGB", (W, H), "white"); x = 0
            for t in tiles:
                M.paste(t, (x, 0)); x += t.width
            M.thumbnail((1700, 1100))
            M.save(os.path.join(out, f"{U['u']}_{ai}.jpg"), quality=78)
            print(U["u"], ai, A["name"], k, "块")


if __name__ == "__main__":
    {"struct": struct, "montage": montage, "build": build, "textlayer": textlayer}[sys.argv[1]]()
