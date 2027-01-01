#!/usr/bin/env python3
"""四到六年级语文（统编版）：从 PDF 文字层抽内容 → tools/chinese/content-{BOOK}.json
  每课：正文段落（含课文注音 ruby）、现代诗按行、古诗词按首（题目、作者、诗句、注释）、文言文（题目、句子、注释）、
  略读课的阅读提示、课后题（含例句）、出处、注释；单元导语；书末识字表、写字表、词语表（按课和语文园地）。
用法：BOOK=4上 python3 tools/yw_hi_extract.py   （复用 tools/chinese/extract.py 的取字、分行、拼音函数，不改它）
字体：4 年级正文 FZKT 16、课后题 FZSS 14；5、6 年级正文 FZSS 14、课后题 FZSS 12；注释、出处 FZFS 10.5；古诗题 FZS3 18、诗句 FZKT 18、作者 FZFS 12。"""
import json
import os
import re
import sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "chinese"))
import pymupdf  # noqa: E402
import books_hi  # noqa: E402
from extract import clean, group_lines, is_spaced, page_chars, pinyin_tokens, visible  # noqa: E402

BOOK = os.environ.get("BOOK", "4上")
C = books_hi.load(BOOK)
DOC = pymupdf.open(books_hi.pdf_of(BOOK))
G4 = BOOK[0] == "4"
BODY = ("FZKT", 15.5, 16.6) if G4 else ("FZSS", 13.6, 14.7)
QSZ = (13.5, 14.5) if G4 else (11.5, 12.5)
END = "。！？”’…）：；」』—!?"
HANZI = re.compile(r"[\u3400-\u9fff]")
PUNCT = re.compile(r"[，。！？、；：“”‘’—…（）《》·]")


def page(bp):
    return DOC[bp + 4]


def fam(c):
    return c["font"].split("+")[-1][:4]


def is_py(c):
    return c["font"].split("+")[-1].startswith("Hanyu")


def is_body(c):
    return fam(c) == BODY[0] and BODY[1] <= c["size"] <= BODY[2]


def is_body2(c):
    """正文行里的字：正文字体，或同字号的其他方正字体（生僻字常换成别的字体，比如 FZXSSB 的“庭”）"""
    return is_body(c) or (c["font"].split("+")[-1].startswith("FZ") and fam(c) != "FZFS" and BODY[1] <= c["size"] <= BODY[2])


def mid_size(v):
    s = sorted(c["size"] for c in v)
    return s[len(s) // 2]


def ruby_of(line_chars, py_lines, base, sz):
    """一行正文的字 → (文字, {下标: 拼音})：拼音行在正文行上方 6～22 点"""
    above = [pl for pl in py_lines if 5 < base - visible(pl)[0]["base"] < 22]
    toks = [t for pl in above for t in pinyin_tokens(pl)]
    text, ruby = "", {}
    for c in line_chars:
        i = len(text)
        text += c["c"]
        cx = (c["x0"] + c["x1"]) / 2
        if HANZI.match(c["c"]):
            for tx, s in toks:
                if abs(tx - cx) < 0.5 * sz:
                    ruby[i] = s
    return text, ruby


def norm(t):
    return t.replace(",", "，").replace("．", "").replace("\u3000", "").replace("\u200c", "").replace("\u200b", "")


# ---------------- 古诗词 / 文言文（按首、按篇） ----------------
def parse_pieces(b0, b1, prose=False, title0="", verse=False):
    """题目（FZS3/HY 16～20）+ 作者（FZFS 11.5～12.5）+ 诗句/文句（FZKT 16～19）+ 右栏注释（FZFS/FZSS 9.5～11）"""
    pieces = []
    for bp in range(b0, b1 + 1):
        pg = page(bp)
        W = pg.rect.width
        chars = page_chars(pg)
        small = lambda c: fam(c) in ("FZFS", "FZSS") and c["size"] <= 11.2  # noqa: E731
        left = [c for c in chars if not small(c)]
        right = [c for c in chars if small(c)]
        lines = group_lines(left)
        py_lines = [l for l in lines if visible(l) and all(is_py(c) for c in visible(l))]
        stop = False
        for ln in lines:
            v = visible(ln)
            if not v or all(is_py(c) for c in v):
                continue
            f, sz, y = fam(v[0]), mid_size(v), v[0]["base"]
            txt = clean("".join(c["c"] for c in v)).strip()
            if stop:
                continue
            if f in ("FZS3", "HYXi", "HYKa", "FZXB", "FZDB") and 15.5 <= sz <= 21 and len(txt) <= 16 and not re.search(r"[。，]", txt):
                pieces.append(dict(title=txt, author="", lines=[], notes=[], page=bp, y=y))
            elif f == "FZFS" and 11.5 <= sz <= 12.5 and pieces and not pieces[-1]["lines"] and re.search(r"[［\[〔(（]", txt + "[") and len(txt) <= 14:
                pieces[-1]["author"] = re.sub(r"\s+", "", txt)
            elif (f == "FZKT" and 15.5 <= sz <= 19.5) or ((verse or prose) and is_body(v[0])):
                if not pieces:
                    if bp == b0 and y < 0.2 * pg.rect.height:
                        continue
                    pieces.append(dict(title=title0, author="", lines=[], notes=[], page=bp, y=y))
                body = [c for c in v if (fam(c) == "FZKT" and c["size"] >= 15.5) or ((verse or prose) and is_body(c))]
                if not PUNCT.search(txt) and len(txt) >= 3 and (is_spaced(ln) or sz >= 17.5) and pieces[-1]["lines"] and (y > 0.55 * pg.rect.height or is_spaced(ln)):
                    stop = True        # 生字条
                    continue
                if not body:
                    continue
                t, r = ruby_of(body, py_lines, y, sz)
                t = norm(t)
                if prose and pieces[-1]["lines"] and not pieces[-1]["lines"][-1]["text"].endswith(tuple(END)):
                    L = pieces[-1]["lines"][-1]
                    off = len(L["text"])
                    L["text"] += t
                    L["ruby"].update({str(off + k): s for k, s in r.items()})
                else:
                    P = pieces[-1]
                    gap = y - P.get("_y", y) if P.get("_p") == bp else 0
                    if P["lines"] and P.get("_g") and gap > 1.45 * P["_g"]:
                        P["lines"][-1]["br"] = True          # 诗节之间空一行
                    if P["lines"] and P.get("_p") == bp and gap > 0:
                        P["_g"] = min(P.get("_g", 1e9), gap)
                    P["_y"], P["_p"] = y, bp
                    P["lines"].append(dict(text=t, ruby={str(k): s for k, s in r.items()}))
        for ln in group_lines(right):
            v = visible(ln)
            if not v:
                continue
            txt = clean("".join(c["c"] for c in v)).strip()
            y = v[0]["base"]
            if txt == "注释" or not all(9.5 <= c["size"] <= 11.2 and fam(c) in ("FZFS", "FZSS") for c in v):
                continue
            own = [p for p in pieces if p["page"] == bp and p["y"] - 40 <= y] or [p for p in pieces if p["page"] <= bp] or pieces
            if not own:
                continue
            P = own[-1]
            if re.match(r"[①-⑳]〔", txt):
                P["notes"].append(txt)
            elif re.fullmatch(r"[①-⑳]+", txt) or txt.startswith("—"):
                continue
            elif P["notes"]:
                P["notes"][-1] += txt
    NUM = "一二三四五六七八九十"
    for p in pieces:
        p["title"] = re.sub(r"^\d+", "", p["title"])
    for p in pieces:
        if p["title"] and all(ch in NUM for ch in p["title"]):
            p["title"] = f"{title0}（{p['title']}）"
        # 一行里挤了几条注释：拆开
        p["notes"] = [x for n in p["notes"] for x in re.findall(r"[①-⑳]〔[^〕]+〕.*?(?=[①-⑳]〔|$)", n)] or p["notes"]
    for p in pieces:
        for k in ("y", "_y", "_p", "_g"):
            p.pop(k, None)
    return [p for p in pieces if p["lines"]]


# ---------------- 课文 ----------------
def parse_lesson(n, unit, title, b0, b1, skim, kind):
    verse = kind == "V"
    raw, tip, questions, source, notes, ziliao = [], [], [], [], [], []
    stopped = False
    for bp in range(b0, b1 + 1):
        pg = page(bp)
        H = pg.rect.height
        lines = [l for l in group_lines(page_chars(pg)) if visible(l)]
        py_lines = [l for l in lines if all(is_py(c) for c in visible(l))]
        def bodyish(l):
            v = visible(l)
            k = sum(1 for c in v if is_body(c) or (c["c"] in "—…" and BODY[1] - 1 <= c["size"] <= BODY[2] + 1))
            return k >= max(1, 0.5 * len(v)) or k >= 4      # 旁边有批注泡泡的正文行：正文字够多也算
        body_idx = [i for i, l in enumerate(lines) if bodyish(l) and (verse or not is_spaced(l))]
        last_body = max(body_idx) if body_idx else -1
        xs = [round(visible(lines[i])[0]["x0"]) for i in body_idx] or [0]
        margin = MARGINS.get(bp % 2) or min(xs)
        last_q = None
        in_zl = False
        for i, ln in enumerate(lines):
            v = visible(ln)
            if all(is_py(c) for c in v):
                continue
            f, sz, y = fam(v[0]), mid_size(v), v[0]["base"]
            txt = clean("".join(c["c"] for c in v)).strip()
            if not txt or re.fullmatch(r"\d+", txt):
                continue
            # 课题（第一页最上面的大字）
            if bp == b0 and sz >= 19.5 and y < 0.2 * H:
                continue
            # 生字条：正文后面一行没有标点的大号楷体字
            if f == "FZKT" and sz >= 17.5 and not PUNCT.search(txt) and HANZI.search(txt) and i > last_body and (not verse or y > 0.6 * H):
                stopped = True
                continue
            # 注释、出处（仿宋 10.5）
            if f in ("FZFS", "FZSS") and sz <= 11.2:
                if re.match(r"[①-⑳]", txt):
                    notes.append(txt)
                elif re.match(r"(本文|选作|作者|本课|节选|选自)", txt):
                    source.append(txt)
                elif notes and not stopped:
                    notes[-1] += txt
                elif source:
                    source[-1] += txt
                continue
            if i in body_idx and not stopped:
                vis = [c for c in v if is_body2(c) or c["c"] in "—…"]
                cut = len(vis)
                for k in range(1, len(vis)):
                    if vis[k]["x0"] - vis[k - 1]["x1"] > 6 * sz:
                        cut = k
                        break
                vis = vis[:cut]
                if not vis:
                    continue
                t, r = ruby_of(vis, py_lines, y, sz)
                raw.append(dict(page=bp, x0=vis[0]["x0"], base=y, size=sz, text=norm(t), ruby=r, margin=margin))
                continue
            # 略读课的阅读提示（正文之前、楷体或仿宋的小字）
            if not stopped and not raw and skim and sz < BODY[1] and f in ("FZKT", "FZFS"):
                tip.append(txt)
                continue
            if txt.startswith("资料袋"):
                in_zl = True
                continue
            # 课后题
            if stopped and f == "FZSS" and QSZ[0] <= sz <= QSZ[1]:
                in_zl = False
                if last_q is not None and y - last_q < 2.0 * sz and questions:
                    questions[-1]["q"] += txt
                else:
                    questions.append(dict(q=txt, items=[]))
                last_q = y
                continue
            if stopped and in_zl:
                ziliao.append(txt)
                continue
            if stopped and questions and f in ("FZKT", "FZFS") and sz <= QSZ[1] + 0.6:
                items = questions[-1]["items"]
                parts = [w for w in re.split(r"[\u2003\s◇]+", txt) if w]
                if len(parts) >= 3 and all(len(w) <= 6 for w in parts):
                    items.extend(parts)
                elif items and last_q is not None and not items[-1].endswith(tuple(END + "）)")) and y - last_q < 2.0 * sz:
                    items[-1] += txt
                else:
                    items.append(txt)
                last_q = y
                continue
    # 正文行 → 段落
    paras = []
    gaps = sorted(b["base"] - a["base"] for a, b in zip(raw, raw[1:]) if a["page"] == b["page"] and b["base"] > a["base"])
    line_gap = gaps[len(gaps) // 4] if gaps else 28
    for i, ln in enumerate(raw):
        prev = raw[i - 1] if i else None
        sz = ln["size"]
        head = len(ln["text"]) <= 2 and all(ch in "一二三四五六七八九十" for ch in ln["text"])
        if head or (prev is not None and prev.get("head")):
            ln["head"] = head
            new = True
        elif prev is None:
            new = True
        elif verse:
            new = (prev["page"] != ln["page"] and prev["text"][-1:] in END and ln["x0"] - ln["margin"] > 0.8 * sz) or (prev["page"] == ln["page"] and ln["base"] - prev["base"] > 1.45 * line_gap)
        elif prev["text"][-1:] not in END:
            new = False
        else:
            new = ln["x0"] - ln["margin"] > 0.8 * sz
        if new:
            paras.append(dict(text=ln["text"], ruby=dict(ln["ruby"]), **({"h": True} if head else {})))
        else:
            p = paras[-1]
            if verse:
                p["text"] += "\n"
            off = len(p["text"])
            p["text"] += ln["text"]
            p["ruby"].update({off + k: s for k, s in ln["ruby"].items()})
    for p in paras:
        p["ruby"] = {str(k): v for k, v in sorted(p["ruby"].items())}
    joined = "".join(notes)
    notes = [re.sub(r"[①-⑳]+$", "", m.group(0)) for m in re.finditer(r"[①-⑳]〔[^〕]+〕.*?(?=[①-⑳]〔|$)", joined)] if joined else []
    out = dict(n=n, unit=unit, title=title, skim=skim, kind=kind, bookPages=[b0, b1], pdfPages=[b0 + 5, b1 + 5],
               tip="".join(tip), paras=paras, questions=questions, source="".join(source), notes=notes, ziliao="".join(ziliao))
    if kind in ("P", "C", "V"):
        out["poems"] = parse_pieces(b0, b1, prose=kind == "C", title0=title, verse=kind == "V")
        if kind == "V" and not out["poems"]:
            out.pop("poems")
        if kind == "P" or out.get("poems"):
            out["paras"] = []
        if kind == "C" and not out.get("poems"):   # 一篇文言文没有单独的题目行：用课题
            out["poems"] = [dict(title=title, author="", lines=[dict(text=p["text"], ruby=p["ruby"]) for p in paras], notes=notes, page=b0)]
            out["paras"] = []
    return out


# ---------------- 单元导语 ----------------
def parse_unit_intro(bp):
    out = []
    for l in group_lines(page_chars(page(bp))):
        v = visible(l)
        t = clean("".join(c["c"] for c in v)).strip() if v else ""
        if t and not all(is_py(c) for c in v):
            out.append(dict(t=t, size=mid_size(v), font=fam(v[0])))
    return out


# ---------------- 书末表格 ----------------
def table_pages():
    T = C["tables"]
    order = sorted(T.items(), key=lambda kv: kv[1])
    last = DOC.page_count - 5
    out = {}
    for i, (k, p) in enumerate(order):
        q = order[i + 1][1] - 1 if i + 1 < len(order) else last
        out[k] = list(range(p, q + 1))
    return out


def lesson_no(txt, x, cur):
    m = re.match(r"[\s\u2002\u2003\u2006\u200a\xa0]*(\d+)[\s\u2002\u2003\u2006\u200a\xa0]*(.*)$", txt, re.S)
    if m and x < 110:
        return int(m.group(1)), m.group(2)
    return cur, txt


def parse_tables():
    TP = table_pages()
    shizi, xiezi, ciyu = defaultdict(list), defaultdict(list), defaultdict(list)
    cur = last = None
    for bp in TP.get("识字表", []):
        chars = []
        for b in page(bp).get_text("rawdict")["blocks"]:
            for l in b.get("lines", []):
                for sp in l["spans"]:
                    for ch in sp["chars"]:
                        x0, y0, x1, y1 = ch["bbox"]
                        chars.append(dict(c=ch["c"], x0=x0, y0=y0, x1=x1, y1=y1, base=ch["origin"][1], font=sp["font"], size=round(sp["size"], 1), color=sp["color"]))
        pend = []
        for ln in group_lines(chars):
            v = visible(ln)
            if not v:
                continue
            if all(is_py(c) for c in v):
                pend = pinyin_tokens(ln)
                continue
            txt = clean("".join(c["c"] for c in v))
            big = [c for c in v if fam(c) == "FZKT" and c["size"] >= 16]
            if not big:
                continue
            if txt.startswith("语文园地"):
                cur = f"g{last}"
            else:
                m = re.match(r"\s*(\d+)", txt)
                if m and v[0]["x0"] < 110:
                    cur = last = int(m.group(1))
            if cur is None:
                continue
            for c in big:
                if not HANZI.match(c["c"]):
                    continue
                cx = (c["x0"] + c["x1"]) / 2
                py = min(pend, key=lambda t: abs(t[0] - cx)) if pend else None
                r, g, bl = (c["color"] >> 16) & 255, (c["color"] >> 8) & 255, c["color"] & 255
                item = dict(c=c["c"], py=py[1] if py and abs(py[0] - cx) < 14 else "")
                if bl > 120 and bl > r + 40:      # 蓝色的字：多音字，不计入生字总数
                    item["poly"] = True
                shizi[cur].append(item)
            pend = []

    def rows(bps):
        for bp in bps:
            spans = []
            for b in page(bp).get_text("dict")["blocks"]:
                for l in b.get("lines", []):
                    for s in l["spans"]:
                        if s["text"].strip() and (s["font"].split("+")[-1].startswith("FZKT") or "语文园地" in s["text"]):
                            spans.append((round(s["bbox"][1]), s["bbox"][0], s["text"]))
            spans.sort()
            by_y, keys = defaultdict(list), []
            for y, x, t in spans:
                k = next((k for k in keys if abs(k - y) <= 4), None)
                if k is None:
                    keys.append(y)
                    k = y
                by_y[k].append((x, t))
            for y in sorted(by_y):
                yield sorted(by_y[y])

    for name, store, words in (("写字表", xiezi, False), ("词语表", ciyu, True)):
        cur = last = None
        for row in rows(TP.get(name, [])):
            x, t0 = row[0]
            if clean(t0).strip().startswith("语文园地"):
                cur = f"g{last}"
                row = [(x, clean(t0).strip()[4:])] + row[1:]
            else:
                c2, rest = lesson_no(t0, x, cur)
                if c2 != cur or (rest != t0):
                    cur = last = c2 if isinstance(c2, int) else cur
                    row = [(x, rest)] + row[1:]
            if cur is None:
                continue
            for _, t in row:
                if words:
                    for w in re.split(r"[\u2003\u2002\s]+", t):
                        w = clean(w).strip()
                        if w and HANZI.search(w):
                            store[cur].append(w)
                else:
                    store[cur].extend(ch for ch in clean(t) if HANZI.match(ch))
    return shizi, xiezi, ciyu


MARGINS = {}


def global_margins():
    """全书奇数页、偶数页各自的正文左边距：正文行起点里，至少占 15% 的最小值"""
    cnt = {0: Counter(), 1: Counter()}
    for L in C["lessons"]:
        for bp in range(L[3], L[4] + 1):
            for l in group_lines(page_chars(page(bp))):
                v = visible(l)
                if v and sum(1 for c in v if is_body(c)) >= 0.5 * len(v):
                    cnt[bp % 2][round(v[0]["x0"])] += 1
    out = {}
    for k, c in cnt.items():
        tot = sum(c.values()) or 1
        ok = sorted(x for x, n in c.items() if n >= 0.15 * tot)
        out[k] = ok[0] if ok else None
    return out


def main():
    MARGINS.update(global_margins())
    print("页边距", MARGINS)
    shizi, xiezi, ciyu = parse_tables()
    lessons = [parse_lesson(*L) for L in C["lessons"]]
    for L in lessons:
        L["shizi"] = shizi.get(L["n"], [])
        L["xiezi"] = xiezi.get(L["n"], [])
        L["ciyu"] = ciyu.get(L["n"], [])
    units = [dict(n=u["n"], page=u["page"], name=u["name"], ico=u["ico"], intro=parse_unit_intro(u["page"]),
                  extra=[dict(kind=k, title=t, page=p) for k, t, p in u["extra"]]) for u in C["units"]]
    out = dict(book=BOOK, units=units, lessons=lessons)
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
    with open(os.path.join(HERE, "chinese", f"content-{BOOK}.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    # 核对：每段正文、每句诗都要在 PDF 那几页的文字里一字不差地找到（去掉空白和拼音字母再比）
    bad = []
    for L in lessons:
        raw = "".join(s["text"] for bp in range(L["bookPages"][0], L["bookPages"][1] + 1) for b in page(bp).get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"]
                      if not (s["font"].split("+")[-1][:4] in ("FZFS", "Cent") and s["size"] <= 12.5) and not s["font"].split("+")[-1].startswith("Hanyu"))
        flat = re.sub(r"[\sA-Za-z\u2002\u2003\u2006\u200a\u200b\u200c\xa0①-⑳]", "", raw).replace(",", "，")
        flat = re.sub(r"\d*[\u4e00-\u9fff·（）“”—，]{0,18}?\d+统编版|统编版|\*", "", flat)   # 页眉（课题 + 页码）
        for t in [p["text"] for p in L["paras"]] + [x["text"] for P in L.get("poems", []) for x in P["lines"]]:
            t2 = re.sub(r"[\s①-⑳]", "", t)
            if t2 not in flat:
                # 跨页、跨行时 PDF 文字层的顺序可能不同：按句子再找一次
                miss = [x for x in re.split(r"(?<=[。！？])", t2) if x and x not in flat]
                if miss:
                    bad.append((L["n"], miss[0][:24]))
    print("核对：找不到的句子", len(bad), bad[:8])
    tot = lambda tab: sum(len(v) for v in tab.values())  # noqa: E731
    print(BOOK, "识字", tot(shizi), "（不算蓝色多音字", sum(1 for v in shizi.values() for x in v if not x.get("poly")), "）写字", tot(xiezi), "词语", tot(ciyu), "园地", {k: {a: len(b) for a, b in v.items()} for k, v in garden.items()})
    for L in lessons:
        first = L["paras"][0]["text"][:16] if L["paras"] else (L["poems"][0]["title"] + "|" + L["poems"][0]["lines"][0]["text"][:10] if L.get("poems") else "")
        print(f"L{L['n']:>2} {L['kind'] or '-'}{'*' if L['skim'] else ' '} {L['title'][:9]:<9} 段{len(L['paras']):>3} 首{len(L.get('poems', [])):>2} 注音{sum(len(p['ruby']) for p in L['paras']):>3} "
              f"题{len(L['questions'])} 识{len(L['shizi']):>2} 写{len(L['xiezi']):>2} 词{len(L['ciyu']):>2} 注{len(L['notes'])} 提示{'Y' if L['tip'] else '-'} | {first}")


if __name__ == "__main__":
    main()
