#!/usr/bin/env python3
"""从统编版语文三年级上册 PDF 抽取结构化内容 -> content.json

- 识字表 / 写字表 / 词语表（书末）
- 每课：标题、阅读提示（略读课文）、正文段落（含生字拼音注音）、课后题、出处
"""
import glob
import json
import os
import re
from collections import defaultdict

import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PDF = glob.glob(os.path.join(ROOT, "textbooks/people/三年级/语文/*上册.pdf"))[0]
OFFSET = 5  # PDF 页码 = 书页码 + 5

PINYIN_MAP = str.maketrans({
    "Q": "ā", "W": "á", "A": "ǎ", "S": "à", "E": "ē", "R": "é", "D": "ě", "F": "è",
    "U": "ī", "I": "í", "J": "ǐ", "K": "ì", "T": "ō", "Y": "ó", "G": "ǒ", "H": "ò",
    "O": "ū", "P": "ú", "L": "ǔ", "M": "ù", "B": "ǘ", "V": "ǚ",
})

UNITS = [
    dict(n=1, page=1, extra=[("口语交际", "我的暑假生活", 9), ("习作", "猜猜他是谁", 10), ("语文园地", "语文园地一", 11)]),
    dict(n=2, page=13, extra=[("习作", "写日记", 24), ("语文园地", "语文园地二", 25)]),
    dict(n=3, page=27, extra=[("习作", "我来编童话", 40), ("语文园地", "语文园地三", 41), ("快乐读书吧", "在那奇妙的王国里", 43)]),
    dict(n=4, page=45, extra=[("口语交际", "名字里的故事", 59), ("习作", "续写故事", 60), ("语文园地", "语文园地四", 61)]),
    dict(n=5, page=63, extra=[("习作例文", "我家的小狗", 69), ("习作例文", "我爱故乡的杨梅", 70), ("习作", "我们眼中的缤纷世界", 72)]),
    dict(n=6, page=73, extra=[("习作", "这儿真美", 84), ("语文园地", "语文园地六", 85)]),
    dict(n=7, page=87, extra=[("口语交际", "身边的“小事”", 97), ("习作", "我有一个想法", 98), ("语文园地", "语文园地七", 99)]),
    dict(n=8, page=101, extra=[("口语交际", "请教", 110), ("习作", "那次玩得真高兴", 111), ("语文园地", "语文园地八", 112)]),
]
# (课号, 单元, 标题, 起始书页, 结束书页(含), 略读)
LESSONS = [
    (1, 1, "大青树下的小学", 2, 4, False), (2, 1, "花的学校", 5, 6, False), (3, 1, "不懂就要问", 7, 8, True),
    (4, 2, "古诗三首", 14, 15, False), (5, 2, "铺满金色巴掌的水泥道", 16, 18, False),
    (6, 2, "秋天的雨", 19, 21, False), (7, 2, "听听，秋的声音", 22, 23, True),
    (8, 3, "卖火柴的小女孩", 28, 32, False), (9, 3, "那一定会很好", 33, 34, True),
    (10, 3, "在牛肚子里旅行", 35, 37, False), (11, 3, "一块奶酪", 38, 39, True),
    (12, 4, "总也倒不了的老屋", 46, 49, False), (13, 4, "胡萝卜先生的长胡子", 50, 52, True),
    (14, 4, "小狗学叫", 53, 58, True),
    (15, 5, "搭船的鸟", 64, 65, False), (16, 5, "金色的草地", 66, 68, False),
    (17, 6, "古诗三首", 74, 75, False), (18, 6, "富饶的西沙群岛", 76, 78, False),
    (19, 6, "海滨小城", 79, 80, False), (20, 6, "美丽的小兴安岭", 81, 83, False),
    (21, 7, "大自然的声音", 88, 90, False), (22, 7, "读不完的大书", 91, 93, False),
    (23, 7, "父亲、树林和鸟", 94, 96, False),
    (24, 8, "司马光", 102, 102, False), (25, 8, "灰雀", 103, 104, False),
    (26, 8, "手术台就是阵地", 105, 107, False), (27, 8, "一个粗瓷大碗", 108, 109, True),
]


VOL = os.environ.get("VOL", "上")
TABLES = dict(shizi=(114, 115, 116), xiezi=(117, 118), ciyu=(119, 120, 121))
if VOL == "下":
    PDF = glob.glob(os.path.join(ROOT, "textbooks/people/三年级/语文/*下册.pdf"))[0]
    TABLES = dict(shizi=(116, 117, 118), xiezi=(119, 120), ciyu=(121, 122, 123, 124))
    UNITS = [
        dict(n=1, page=1, extra=[("口语交际", "春游去哪儿玩", 11), ("习作", "我的植物朋友", 12), ("语文园地", "语文园地一", 13)]),
        dict(n=2, page=15, extra=[("口语交际", "该不该实行班干部轮流制", 27), ("习作", "看图画，写一写", 28), ("语文园地", "语文园地二", 29), ("快乐读书吧", "小故事大道理", 31)]),
        dict(n=3, page=33, extra=[("综合性学习", "中华传统节日", 44), ("语文园地", "语文园地三", 45)]),
        dict(n=4, page=47, extra=[("习作", "我做了一项小实验", 56), ("语文园地", "语文园地四", 57)]),
        dict(n=5, page=59, extra=[("习作例文", "一支铅笔的梦想", 67), ("习作例文", "尾巴它有一只猫", 68), ("习作", "奇妙的想象", 70)]),
        dict(n=6, page=71, extra=[("习作", "身边那些有特点的人", 82), ("语文园地", "语文园地六", 83)]),
        dict(n=7, page=85, extra=[("口语交际", "劝告", 93), ("习作", "国宝大熊猫", 94), ("语文园地", "语文园地七", 95)]),
        dict(n=8, page=97, extra=[("口语交际", "趣味故事会", 112), ("习作", "这样想象真有趣", 113), ("语文园地", "语文园地八", 114)]),
    ]
    LESSONS = [
        (1, 1, "古诗三首", 2, 3, False), (2, 1, "燕子", 4, 5, False), (3, 1, "荷花", 6, 7, False), (4, 1, "昆虫备忘录", 8, 10, True),
        (5, 2, "守株待兔", 16, 17, False), (6, 2, "陶罐和铁罐", 18, 20, False), (7, 2, "鹿角和鹿腿", 21, 22, False), (8, 2, "池子与河流", 23, 26, True),
        (9, 3, "古诗三首", 34, 36, False), (10, 3, "纸的发明", 37, 39, False), (11, 3, "赵州桥", 40, 41, False), (12, 3, "一幅名扬中外的画", 42, 43, True),
        (13, 4, "花钟", 48, 50, False), (14, 4, "蜜蜂", 51, 53, False), (15, 4, "小虾", 54, 55, True),
        (16, 5, "宇宙的另一边", 60, 62, False), (17, 5, "我变成了一棵树", 63, 66, False),
        (18, 6, "童年的水墨画", 72, 73, False), (19, 6, "剃头大师", 74, 76, False), (20, 6, "肥皂泡", 77, 79, False), (21, 6, "我不能失信", 80, 81, True),
        (22, 7, "我们奇妙的世界", 86, 88, False), (23, 7, "海底世界", 89, 90, False), (24, 7, "火烧云", 91, 92, False),
        (25, 8, "慢性子裁缝和急性子顾客", 98, 101, False), (26, 8, "方帽子店", 102, 104, True), (27, 8, "漏", 105, 108, False), (28, 8, "枣核", 109, 111, True),
    ]
if VOL == "新上":   # 2024 新版（根据 2022 年版课程标准修订），孩子现在用的课本
    PDF = os.path.join(ROOT, "textbooks/new", "语文三年级上册（统编版2024）.pdf")
    TABLES = dict(shizi=(109, 110, 111), xiezi=(112, 113), ciyu=(114, 115, 116))
    UNITS = [
        dict(n=1, page=1, extra=[("口语交际", "我的暑假生活", 9), ("习作", "猜猜他是谁", 10), ("语文园地", "语文园地一", 11)]),
        dict(n=2, page=13, extra=[("习作", "写日记", 24), ("语文园地", "语文园地二", 25)]),
        dict(n=3, page=27, extra=[("口语交际", "名字里的故事", 41), ("习作", "续写故事", 42), ("语文园地", "语文园地三", 43)]),
        dict(n=4, page=45, extra=[("习作", "我来编童话", 54), ("语文园地", "语文园地四", 55), ("快乐读书吧", "在那奇妙的王国里", 57)]),
        dict(n=5, page=59, extra=[("梳理与交流", "梳理与交流 · 初试身手", 64), ("习作", "我们眼中的缤纷世界", 65), ("习作例文", "我家的小狗", 66), ("习作例文", "我爱故乡的杨梅", 67)]),
        dict(n=6, page=69, extra=[("习作", "这儿真美", 80), ("语文园地", "语文园地六", 81)]),
        dict(n=7, page=83, extra=[("口语交际", "身边的“小事”", 91), ("习作", "我有一个想法", 92), ("语文园地", "语文园地七", 93)]),
        dict(n=8, page=95, extra=[("口语交际", "请教", 105), ("习作", "那次经历真难忘", 106), ("语文园地", "语文园地八", 107)]),
    ]
    LESSONS = [
        (1, 1, "大青树下的小学", 2, 4, False), (2, 1, "花的学校", 5, 6, False), (3, 1, "不懂就要问", 7, 8, True),
        (4, 2, "古诗三首", 14, 15, False), (5, 2, "铺满金色巴掌的水泥道", 16, 18, False),
        (6, 2, "秋天的雨", 19, 21, False), (7, 2, "听听，秋的声音", 22, 23, True),
        (8, 3, "总也倒不了的老屋", 28, 31, False), (9, 3, "犟龟", 32, 35, True), (10, 3, "小狗学叫", 36, 40, True),
        (11, 4, "宝葫芦的秘密（节选）", 46, 48, False), (12, 4, "在牛肚子里旅行", 49, 51, False), (13, 4, "一块奶酪", 52, 53, True),
        (14, 5, "搭船的鸟", 60, 61, False), (15, 5, "金色的草地", 62, 63, False),
        (16, 6, "富饶的西沙群岛", 70, 72, False), (17, 6, "海滨小城", 73, 74, False),
        (18, 6, "美丽的小兴安岭", 75, 77, False), (19, 6, "香港，璀璨的明珠", 78, 79, True),
        (20, 7, "古诗三首", 84, 85, False), (21, 7, "大自然的声音", 86, 88, False), (22, 7, "读不完的大书", 89, 90, False),
        (23, 8, "司马光", 96, 96, False), (24, 8, "一定要争气", 97, 99, False),
        (25, 8, "手术台就是阵地", 100, 102, False), (26, 8, "一个粗瓷大碗", 103, 104, True),
    ]
UPPER = VOL in ("上", "新上")   # 上册（旧版、新版）共用的特殊处理


def is_body_font(f):
    return f.startswith("FZKT")


def is_pinyin_font(f):
    return f.startswith("Hanyu")


def page_chars(page):
    """返回字符列表: dict(c, x0, y0, x1, y1, base, font, size)"""
    out = []
    for b in page.get_text("rawdict")["blocks"]:
        for l in b.get("lines", []):
            if abs(l["dir"][0] - 1) > 0.01:
                continue
            for s in l["spans"]:
                for ch in s["chars"]:
                    c = ch["c"]
                    x0, y0, x1, y1 = ch["bbox"]
                    out.append(dict(c=c, x0=x0, y0=y0, x1=x1, y1=y1, base=ch["origin"][1],
                                    font=s["font"], size=round(s["size"], 1)))
    return out


def group_lines(chars, tol=2.5):
    """按基线分行，行内按 x 排序"""
    rows = []
    for ch in sorted(chars, key=lambda c: (c["base"], c["x0"])):
        if rows and abs(rows[-1][0]["base"] - ch["base"]) <= tol:
            rows[-1].append(ch)
        else:
            rows.append([ch])
    return [sorted(r, key=lambda c: c["x0"]) for r in rows]


def line_text(line):
    return "".join(c["c"] for c in line)


def clean(s):
    s = s.replace("\u2002", "").replace("\u2003", "").replace("\u2006", "").replace("\u200a", "")
    s = s.replace("\t", "").replace("\xa0", "")
    return s


def visible(line):
    return [c for c in line if c["c"].strip() and c["c"] not in "\u2002\u2003\u2006\u200a\t\xa0"]


def is_spaced(line):
    v = visible(line)
    if len(v) < 3:
        return False
    gaps = [v[i + 1]["x0"] - v[i]["x1"] for i in range(len(v) - 1)]
    gaps.sort()
    return gaps[len(gaps) // 2] > 0.35 * v[0]["size"]


# ---------------- 书末表格 ----------------
def parse_tables(doc):
    shizi, xiezi, ciyu = defaultdict(list), defaultdict(list), defaultdict(list)

    # 识字表：拼音行 + 汉字行
    cur = cur_lesson = None
    for bp in TABLES["shizi"]:
        page = doc[bp + OFFSET - 1]
        chars = page_chars(page)
        lines = group_lines(chars)
        pending_py = []
        for line in lines:
            v = visible(line)
            if not v:
                continue
            if all(is_pinyin_font(c["font"]) for c in v):
                pending_py = pinyin_tokens(line)
                continue
            if "语文园地" in clean(line_text(v)):
                cur = f"g{cur_lesson}"
                continue
            if v[0]["size"] < 16 or not is_body_font(v[0]["font"]):
                continue
            txt = clean(line_text(line))
            m = re.match(r"\s*(\d+)", txt)
            hz = [c for c in v if "\u4e00" <= c["c"] <= "\u9fff"]
            if m and v[0]["x0"] < 100:
                cur = cur_lesson = int(m.group(1))
            if cur is None:
                continue
            for c in hz:
                cx = (c["x0"] + c["x1"]) / 2
                py = min(pending_py, key=lambda t: abs(t[0] - cx)) if pending_py else None
                p = py[1] if py and abs(py[0] - cx) < 14 else ""
                shizi[cur].append(dict(c=c["c"], py=p))
            pending_py = []

    # 写字表 / 词语表
    def rows(bps):
        for bp in bps:
            page = doc[bp + OFFSET - 1]
            spans = []
            for b in page.get_text("dict")["blocks"]:
                for l in b.get("lines", []):
                    for s in l["spans"]:
                        if s["text"].strip() and (is_body_font(s["font"]) or "语文园地" in s["text"]):
                            spans.append((round(s["bbox"][1]), s["bbox"][0], s["text"]))
            spans.sort()
            by_y = defaultdict(list)
            keys = []
            for y, x, t in spans:   # 同一行的字和"语文园地"标签基线可能差一两点：差 4 点以内算一行
                k = next((k for k in keys if abs(k - y) <= 4), None)
                if k is None:
                    keys.append(y); k = y
                by_y[k].append((x, t))
            for y in sorted(by_y):
                yield sorted(by_y[y])

    cur = None
    for row in rows(TABLES["xiezi"]):
        cur, rest = split_num(row, cur)
        for _, t in rest:
            xiezi[cur].extend(ch for ch in clean(t) if "\u4e00" <= ch <= "\u9fff")

    cur = None
    for row in rows(TABLES["ciyu"]):
        cur, rest = split_num(row, cur)
        for _, t in rest:
            for w in re.split(r"[\u2003\s]+", t):
                w = clean(w).strip()
                if w and re.search(r"[\u4e00-\u9fff]", w):
                    ciyu[cur].append(w)
    return shizi, xiezi, ciyu


def split_num(row, cur):
    """行首的课号可能单独一段，也可能和第一个词连在一起。
    新版的写字表、词语表里还有"语文园地"行：记到 g<前一课> 名下（和识字表一样）"""
    x, raw = row[0]
    if x < 100 and clean(raw).strip().startswith("语文园地"):
        last = int(str(cur).lstrip("g")) if cur is not None else 0
        rest = clean(raw).strip()[4:]
        return f"g{last}", ([(x, rest)] if rest.strip() else []) + row[1:]
    m = re.match(r"[\s\u2002\u2003\u2006\u200a\xa0]*(\d+)[\s\t\u2002\u2003\u2006\u200a\xa0]*(.*)$", raw, re.S)
    if m and x < 100:
        rest = ([(x, m.group(2))] if m.group(2).strip() else []) + row[1:]
        return int(m.group(1)), rest
    return cur, row


def pinyin_tokens(line):
    """把拼音行切成 (x中心, 拼音) 列表"""
    toks, cur = [], []
    for c in line + [dict(c=" ", x0=1e9, x1=1e9)]:
        if c["c"].strip() and is_pinyin_font(c.get("font", "Hanyu")):
            if cur and c["x0"] - cur[-1]["x1"] > 1.5:
                toks.append(cur)
                cur = []
            cur.append(c)
        else:
            if cur:
                toks.append(cur)
            cur = []
    out = []
    for t in toks:
        s = "".join(c["c"] for c in t).translate(PINYIN_MAP)
        out.append(((t[0]["x0"] + t[-1]["x1"]) / 2, s))
    return out


# ---------------- 课文 ----------------
VERSE = {7} if UPPER else set()
# PDF 文字层里缺字的地方（原书用了图片或无编码字形）
PATCH = {7: [("“”，", "“㘗㘗”，")]} if UPPER else {}
POEM_LESSONS = {4, 17} if VOL == "上" else {4, 20} if VOL == "新上" else {1, 9, 18}


def parse_poems(doc, bp0, bp1):
    """古诗课：按标题切分，每首诗 dict(title, author, lines[{text,ruby}], notes[])"""
    poems = []
    for bp in range(bp0, bp1 + 1):
        page = doc[bp + OFFSET - 1]
        chars = page_chars(page)
        W = page.rect.width
        has_notes = "注释" in page.get_text()
        left = [c for c in chars if c["x0"] < 0.6 * W or not has_notes]
        right = [c for c in chars if c["x0"] >= 0.6 * W and has_notes]
        lines = group_lines(left)
        py_lines = [l for l in lines if visible(l) and all(is_pinyin_font(c["font"]) for c in visible(l))]
        for line in lines:
            v = visible(line)
            if not v:
                continue
            f, sz, y = v[0]["font"], v[0]["size"], v[0]["base"]
            txt = clean(line_text(v)).strip()
            if (f.startswith("FZS3") or f.startswith("HY")) and 17 <= sz <= 19 and len(txt) <= 9:
                poems.append(dict(title=txt, author="", lines=[], notes=[], page=bp, y=y))
            elif f.startswith("FZFS") and 11.5 <= sz <= 12.5 and poems and not poems[-1]["lines"]:
                poems[-1]["author"] = txt
            elif is_body_font(f) and 17 <= sz <= 19 and not is_spaced(line) and poems:
                text, ruby = "", {}
                above = [pl for pl in py_lines if 6 < y - visible(pl)[0]["base"] < 22]
                toks = [t for pl in above for t in pinyin_tokens(pl)]
                for c in v:
                    if c["size"] < 12:
                        continue
                    idx = len(text)
                    text += c["c"]
                    cx = (c["x0"] + c["x1"]) / 2
                    for tx, s in toks:
                        if abs(tx - cx) < 0.5 * sz and "\u4e00" <= c["c"] <= "\u9fff":
                            ruby[str(idx)] = s
                text = text.replace(",", "，").replace(".", "").replace("．", "")
                poems[-1]["lines"].append(dict(text=text, ruby=ruby))
        # 注释（右栏）：按 y 归入最近的上方诗题
        note_lines = group_lines(right)
        for line in note_lines:
            v = visible(line)
            if not v:
                continue
            txt = clean(line_text(v)).strip()
            y = v[0]["base"]
            if txt in ("注释",) or not all(9.5 <= c["size"] <= 11 and c["font"].startswith(("FZFS", "FZSS")) for c in v):
                continue
            own = [p for p in poems if p["page"] == bp and p["y"] - 40 <= y] or poems
            P = own[-1]
            if re.match(r"[①-⑩]", txt):
                P["notes"].append(txt)
            elif P["notes"]:
                P["notes"][-1] += txt
    for p in poems:
        p.pop("y", None)
        # 作者里的拼音字体会混进去，统一格式 [唐]杜牧
        p["author"] = re.sub(r"\s+", "", p["author"])
    return poems


def parse_lesson(doc, n, unit, title, bp0, bp1, skim):
    paras = []      # 每段: dict(text, ruby{idx: py}, indent)
    tip, questions, source, bubbles, notes = [], [], [], [], []
    stopped = False
    verse = n in VERSE
    HI = 18.6 if verse and VOL == "新上" else 17.0   # 新版诗歌体课文正文是 18 号字
    line_gap = 28
    raw_lines = []
    for bp in range(bp0, bp1 + 1):
        page = doc[bp + OFFSET - 1]
        chars = page_chars(page)
        if n in POEM_LESSONS and "注释" in page.get_text():
            chars = [c for c in chars if c["x0"] < 0.6 * page.rect.width or not c["font"].startswith("FZ")
                     or c["size"] >= 13]
        lines = group_lines(chars)
        def main_size(l):
            ss = sorted(c["size"] for c in visible(l))
            return ss[len(ss) // 2]
        def bodyish(l):
            v = visible(l)
            k = sum(1 for c in v if is_body_font(c["font"]) and (15 <= c["size"] <= HI or c["c"] == "—"))
            return k >= max(1, 0.4 * len(v))
        body_lines = [l for l in lines if visible(l) and bodyish(l) and (verse or not is_spaced(l))]
        if verse and len(body_lines) > 3:
            bs = sorted(visible(l)[0]["base"] for l in body_lines)
            gaps = sorted(b - a for a, b in zip(bs, bs[1:]))
            line_gap = gaps[len(gaps) // 4]
        # 页面左边距：正文行起点里出现最多的位置；右边界：行尾的最大值
        xs = [round(visible(l)[0]["x0"]) for l in body_lines] or [0]
        margin = min(xs, key=lambda x: (-sum(1 for t in xs if abs(t - x) <= 2), x))
        margin = min([x for x in xs if abs(x - margin) <= 2] or [margin])
        right = max([visible(l)[-1]["x1"] for l in body_lines] or [0])
        py_lines = [l for l in lines if visible(l) and all(is_pinyin_font(c["font"]) for c in visible(l))]

        q_buf = []
        last_q_y = None
        prev_base = None
        for line in lines:
            v = visible(line)
            if not v:
                continue
            f, sz, y = v[0]["font"], v[0]["size"], v[0]["base"]
            if line in body_lines:
                f, sz = next(c["font"] for c in v if is_body_font(c["font"])), main_size(line)
            txt = clean(line_text(line)).strip()
            if is_body_font(f) and sz >= 17.5 and is_spaced(line) and not re.search(r"[，。！？、；：“”‘’—…]", txt):
                stopped = True          # 识字条：正文结束（识字条里没有标点；新版诗歌正文 18 号字，短行像"听听，"不算）
                continue
            if is_pinyin_font(f):
                continue
            nch = [c for c in v if c["font"].startswith(("FZFS", "FZSS")) and 9.5 <= c["size"] <= 11]
            ntxt = clean("".join(c["c"] for c in nch)).strip()
            if ntxt and ntxt != "注释":
                if re.match(r"[①-⑩]〔", ntxt):
                    notes.append(ntxt)
                elif notes and not re.match(r"(本文|选作|作者|本课|①本文)", ntxt):
                    notes[-1] += ntxt
                if line not in body_lines:
                    continue
                f, sz = v[0]["font"], main_size(line)
            if f.startswith("FZSS") and 13.5 <= sz <= 14.5:
                if last_q_y is not None and y - last_q_y < 30 and q_buf:
                    q_buf[-1]["q"] += txt
                else:
                    q_buf.append(dict(q=txt, items=[]))
                last_q_y = y
                continue
            if stopped and q_buf and is_body_font(f) and 11 <= sz <= 14.5:
                q_buf[-1]["items"].extend(w for w in re.split(r"[\u2003\s◇]+", txt) if w)
                continue
            if f.startswith("FZFS") and 13.5 <= sz <= 14.5 and not stopped:
                tip.append(txt)
                continue
            if f.startswith("FZFS") and sz <= 11:
                if re.match(r"(本文|选作|作者|本课)", txt):
                    source.append(txt)
                elif not stopped:
                    bubbles.append(txt)
                continue
            if stopped or line not in body_lines:
                continue
            # 正文行：只保留正文字体的字（排除同一基线上的泡泡、图注）
            vis = [c for c in v if is_body_font(c["font"]) and (15.0 <= c["size"] <= HI or c["c"] == "—")]
            # 同一基线上若有大间隔，说明是另一栏，截断
            cut = len(vis)
            for i in range(1, len(vis)):
                if vis[i]["x0"] - vis[i - 1]["x1"] > 2.2 * sz:
                    cut = i
                    break
            vis = vis[:cut]
            if not vis:
                continue
            text, ruby = "", {}
            above = [pl for pl in py_lines if 6 < y - visible(pl)[0]["base"] < 20]
            toks = [t for pl in above for t in pinyin_tokens(pl)]
            for c in vis:
                text_idx = len(text)
                text += c["c"]
                cx = (c["x0"] + c["x1"]) / 2
                for tx, s in toks:
                    if abs(tx - cx) < 0.5 * sz and "\u4e00" <= c["c"] <= "\u9fff":
                        ruby[text_idx] = s
            raw_lines.append(dict(page=bp, x0=vis[0]["x0"], x1=vis[-1]["x1"], base=y, size=sz,
                                  text=text, ruby=ruby, margin=margin, right=right))
        questions.extend(q_buf)

    # 第二遍：把正文行拼成段落。
    # 段首 = 上一行以句末标点结尾 且 本行相对所在栏的左边缘缩进约两个字。
    # 栏左边缘 = 本页奇偶页边距和同页其他行起点中，落在 [x0-2.5字, x0] 里最小的那个。
    END = "。！？”’…）：；」』—!?"
    for i, ln in enumerate(raw_lines):
        prev = raw_lines[i - 1] if i else None
        sz = ln["size"]
        if prev is None:
            new_para = True
        elif verse:
            new_para = (prev["page"] != ln["page"] and prev["text"][-1] in END) or (
                prev["page"] == ln["page"] and ln["base"] - prev["base"] > 1.45 * line_gap)
        elif prev["text"][-1] not in END:
            new_para = False
        else:
            cands = [MARGINS.get(ln["page"] % 2, ln["margin"])] + \
                    [r["x0"] for r in raw_lines if r["page"] == ln["page"]]
            col_left = min(c for c in cands if ln["x0"] - 2.5 * sz <= c <= ln["x0"] + 1)
            new_para = ln["x0"] - col_left > 0.8 * sz
        if new_para:
            paras.append(dict(text=ln["text"], ruby=dict(ln["ruby"]), x=round(ln["x0"] - ln["margin"], 1)))
        else:
            p = paras[-1]
            if verse:
                p["text"] += "\n"
            base = len(p["text"])
            p["text"] += ln["text"]
            p["ruby"].update({base + k: s for k, s in ln["ruby"].items()})

    for p in paras:
        for a, b in PATCH.get(n, []):
            if a in p["text"]:
                shift = len(b) - len(a)
                at = p["text"].index(a)
                p["text"] = p["text"].replace(a, b, 1)
                p["ruby"] = {(k + shift if k > at else k): s for k, s in p["ruby"].items()}
        p["ruby"] = {str(k): v for k, v in sorted(p["ruby"].items())}
        p["text"] = p["text"].replace("—", "——") if "——" not in p["text"] else p["text"]
    out = dict(n=n, unit=unit, title=title, skim=skim,
               bookPages=[bp0, bp1], pdfPages=[bp0 + OFFSET, bp1 + OFFSET],
               tip="".join(tip), paras=paras, questions=questions,
               source="".join(source), bubbles=bubbles, notes=notes)
    joined = "".join(notes)
    if joined:
        out["notes"] = [m.group(0) for m in re.finditer(r"[①-⑩]〔[^〕]+〕.*?(?=[①-⑩]+〔|$)", joined)]
        out["notes"] = [re.sub(r"[①-⑩]+$", "", x) for x in out["notes"]]
    if n in POEM_LESSONS:
        out["poems"] = parse_poems(doc, bp0, bp1)
        out["paras"] = []
    return out


def parse_unit_intro(doc, bp):
    page = doc[bp + OFFSET - 1]
    lines = group_lines(page_chars(page))
    out = []
    for l in lines:
        t = clean(line_text(visible(l))).strip() if visible(l) else ""
        if t:
            out.append(dict(t=t, size=visible(l)[0]["size"], font=visible(l)[0]["font"][:8]))
    return out


MARGINS = {}


def global_margins(doc):
    """全书奇数页、偶数页各自的正文左边距（出现最多的行起点）"""
    from collections import Counter
    cnt = {0: Counter(), 1: Counter()}
    for (_, _, _, b0, b1, _) in LESSONS:
        for bp in range(b0, b1 + 1):
            for l in group_lines(page_chars(doc[bp + OFFSET - 1])):
                v = visible(l)
                if v and is_body_font(v[0]["font"]) and 15 <= v[0]["size"] <= 17:
                    cnt[bp % 2][round(v[0]["x0"])] += 1
    return {k: c.most_common(1)[0][0] for k, c in cnt.items()}


def main():
    doc = pymupdf.open(PDF)
    MARGINS.update(global_margins(doc))
    print("页边距", MARGINS)
    shizi, xiezi, ciyu = parse_tables(doc)
    lessons = [parse_lesson(doc, *L) for L in LESSONS]
    for L in lessons:
        L["shizi"] = shizi.get(L["n"], [])
        L["xiezi"] = xiezi.get(L["n"], [])
        L["ciyu"] = ciyu.get(L["n"], [])
    units = []
    for u in UNITS:
        units.append(dict(n=u["n"], page=u["page"], intro=parse_unit_intro(doc, u["page"]),
                          extra=[dict(kind=k, title=t, page=p) for k, t, p in u["extra"]]))
    out = dict(units=units, lessons=lessons)
    # 语文园地里要认、要写的字和词（新版书末表格里有"语文园地"行）：记在所在单元名下
    unit_of = {L["n"]: L["unit"] for L in lessons}
    garden = {}
    for tab, name in ((shizi, "shizi"), (xiezi, "xiezi"), (ciyu, "ciyu")):
        for k, v in tab.items():
            if isinstance(k, str) and k.startswith("g") and v:
                u = unit_of.get(int(k[1:] or 0))
                if u:
                    garden.setdefault(str(u), {}).setdefault(name, []).extend(v)
    if garden:
        out["garden"] = garden
    with open(os.path.join(HERE, f"content-{VOL}.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    # 摘要
    print("识字", sum(len(v) for v in shizi.values()), "写字", sum(len(v) for v in xiezi.values()),
          "词语", sum(len(v) for v in ciyu.values()))
    for L in lessons:
        print(f"L{L['n']:>2} {L['title']:<10} 段{len(L['paras']):>3} 注音{sum(len(p['ruby']) for p in L['paras']):>3} "
              f"题{len(L['questions'])} 识{len(L['shizi'])} 写{len(L['xiezi'])} 词{len(L['ciyu'])} "
              f"提示{'Y' if L['tip'] else '-'} | {L['paras'][0]['text'][:18] if L['paras'] else ''}")


if __name__ == "__main__":
    main()
