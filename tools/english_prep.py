#!/usr/bin/env python3
"""PEP 英语三年级上下册：从书末附录抽取每单元单词和常用表达 -> tools/english-{上,下}.json"""
import collections
import glob
import json
import os
import re

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))


def offset_of(doc):
    cnt = collections.Counter()
    for i, page in enumerate(doc):
        H = page.rect.height
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    t = s["text"].strip()
                    if t.isdigit() and s["bbox"][1] > H * 0.88 and len(t) <= 3:
                        cnt[i + 1 - int(t)] += 1
    return cnt.most_common(1)[0][0]


def spans_text(page):
    """按阅读顺序（先左栏后右栏）拼出 (文字, 是否粗体) 序列"""
    W = page.rect.width
    rows = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                if s["text"].strip():
                    x0, y0 = s["bbox"][0], s["bbox"][1]
                    col = 0 if x0 < W * 0.45 else 1
                    bold = "Bold" in s["font"] or "bold" in s["font"] or (s["flags"] & 16) > 0
                    rows.append((col, round(y0 / 3), x0, s["text"], bold))
    rows.sort()
    return rows


ENTRY = re.compile(r"^([A-Za-z][A-Za-z’'\-]*(?:\s[A-Za-z][A-Za-z’'\-]*)*)\s*(?:\([^)]*\)|/[^/]*/)?\s*(.*)$")


def parse_words(doc, pages):
    """词条按"栏的起始 x"分栏：每栏里一个英文词开头，同一行里的中文是它的意思"""
    units = collections.OrderedDict()
    unit = None
    for pn in pages:
        page = doc[pn - 1]
        spans = []
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    t = s["text"].strip()
                    if t:
                        spans.append(dict(t=t, x=s["bbox"][0], y=(s["bbox"][1] + s["bbox"][3]) / 2))
        lat = [round(s["x"]) for s in spans if re.match(r"[A-Za-z\ufb01]", s["t"]) and not s["t"].startswith(("p.", "Appendix", "pp"))]
        starts = sorted(x for x, _ in collections.Counter(lat).most_common(2))
        if len(starts) < 2:
            continue
        cols = {0: [], 1: []}
        for s in spans:
            cols[0 if s["x"] < starts[1] - 2 else 1].append(s)
        for c in (0, 1):
            heads = sorted([s for s in cols[c] if abs(s["x"] - starts[c]) < 4 and re.match(r"[A-Za-z\ufb01]", s["t"])], key=lambda s: s["y"])
            for hd in heads:
                mm = re.match(r"Unit\s*(\d)", hd["t"])
                if mm:
                    unit = int(mm.group(1)); units.setdefault(unit, []); continue
                if unit is None or hd["t"].startswith(("Appendix", "pp")):
                    continue
                zh = "".join(s["t"] for s in sorted(cols[c], key=lambda s: s["x"]) if s is not hd and abs(s["y"] - hd["y"]) < 7 and re.search(r"[\u4e00-\u9fff]", s["t"]))
                pg = [int(m) for s in spans if abs(s["y"] - hd["y"]) < 7 for m in re.findall(r"p\.\s*(\d+)", s["t"])]
                en = re.sub(r"\s*(\([^)]*\)|/[^/]*/)\s*", " ", hd["t"]).replace("\ufb01 ", "fi").replace("\ufb01", "fi").strip()
                zh = re.sub(r"[（(]美式英语[^)）]*[)）]", "", zh)
                zh = re.sub(r"/[^/]*/", "", zh).strip(" ()")
                if en and zh and len(en) <= 22:
                    units[unit].append(dict(w=en, zh=zh, p=pg[0] if pg else 0))
    return units


def parse_words_old(doc, pages):
    """词条按"栏的起始 x"分栏：每栏里一个英文词开头，同一行右边的中文是它的意思"""
    units = collections.OrderedDict()
    unit = None
    for pn in pages:
        page = doc[pn - 1]
        spans = []
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    t = s["text"].strip()
                    if t:
                        spans.append(dict(t=t, x=s["bbox"][0], y=(s["bbox"][1] + s["bbox"][3]) / 2))
        lat = [round(s["x"]) for s in spans if re.match(r"[A-Za-zﬁ]", s["t"]) and not s["t"].startswith(("p.", "Appendix", "pp"))]
        starts = sorted(x for x, _ in collections.Counter(lat).most_common(2))
        if len(starts) < 2:
            continue
        cols = {0: [], 1: []}
        for s in spans:
            s["col"] = 0 if s["x"] < starts[1] - 2 else 1
            cols[s["col"]].append(s)
        for c in (0, 1):
            heads = [s for s in cols[c] if abs(s["x"] - starts[c]) < 4 and re.match(r"[A-Za-zﬁ]", s["t"])]
            heads.sort(key=lambda s: s["y"])
            for hd in heads:
                mm = re.match(r"Unit\s*(\d)", hd["t"])
                if mm:
                    unit = int(mm.group(1)); units.setdefault(unit, []); continue
                if unit is None:
                    continue
                zh = "".join(s["t"] for s in sorted(cols[c], key=lambda s: s["x"]) if s is not hd and abs(s["y"] - hd["y"]) < 7 and re.search(r"[\u4e00-\u9fff]", s["t"]))
                pg = [int(m) for s in spans if abs(s["y"] - hd["y"]) < 7 for m in re.findall(r"p\.\s*(\d+)", s["t"])]
                en = re.sub(r"\s*(\([^)]*\)|/[^/]*/)\s*", "", hd["t"]).replace("ﬁ ", "fi").replace("ﬁ", "fi").strip()
                zh = re.sub(r"[（(]美式英语[^)）]*[)）]", "", zh)
                zh = re.sub(r"/[^/]*/", "", zh).strip(" ()")
                if en and zh and len(en) <= 22:
                    units[unit].append(dict(w=en, zh=zh, p=pg[0] if pg else 0))
    return units


def parse_words_old(doc, pages):
    units, cur, buf = collections.OrderedDict(), None, []
    seq = []
    for pn in pages:
        for col, y, x, t, bold in spans_text(doc[pn - 1]):
            seq.append((t, bold))
    text = ""
    marks = []
    for t, bold in seq:
        marks.append((len(text), bold))
        text += t + " "
    for m in re.finditer(r"Unit\s*(\d)", text):
        pass
    parts = re.split(r"(Unit\s*\d)", text)
    unit = None
    for part in parts:
        mm = re.match(r"Unit\s*(\d)", part)
        if mm:
            unit = int(mm.group(1))
            units.setdefault(unit, [])
            continue
        if unit is None:
            continue
        for ent in re.finditer(r"(.+?)p\.\s*(\d+)(?:\s*,\s*\d+)?", part):
            raw, page = ent.group(1).strip(" |"), int(ent.group(2))
            raw = re.sub(r"\s+", " ", raw)
            m = ENTRY.match(raw)
            if not m:
                continue
            en, zh = m.group(1).strip(), m.group(2).strip()
            zh = re.sub(r"\(美式英语[^)]*\)|（美式英语[^）]*）", "", zh)
            zh = re.sub(r"[/()\s]+$", "", re.sub(r"^[/()\s]+", "", zh)).strip()
            zh = re.sub(r"\s+", "", zh)
            if not re.search(r"[\u4e00-\u9fff]", zh) or len(en) > 22:
                continue
            units[unit].append(dict(w=en.replace("ﬁ ", "fi").replace("ﬁ", "fi"), zh=zh, p=page))
    return units


def parse_exprs(doc, pages):
    seq = []
    for pn in pages:
        rows = spans_text(doc[pn - 1])
        seq += [t for (_, _, _, t, _) in rows]
    text = " | ".join(seq)
    out = collections.OrderedDict()
    for part in re.split(r"(Unit\s*\d)", text):
        mm = re.match(r"Unit\s*(\d)", part)
        if mm:
            unit = int(mm.group(1))
            out.setdefault(unit, [])
            continue
        if not out:
            continue
        for m in re.finditer(r"([A-Z][^|\u4e00-\u9fff]*?[.!?])\s*\|\s*([^|]*?[\u4e00-\u9fff][^|]*?)\s*(?:\|\s*)*p\.\s*(\d+)", part):
            en, zh, p = m.group(1).strip(), re.sub(r"\s+", "", m.group(2)), int(m.group(3))
            out[unit].append(dict(en=en.replace("’", "'"), zh=zh, p=p))
    return out


def main():
    for vol in ("上", "下"):
        pdf = glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/英语/PEP（三年级起点）/*{vol}册.pdf"))[0]
        doc = pymupdf.open(pdf)
        off = offset_of(doc)
        wp = [i + 1 for i in range(len(doc) - 12, len(doc)) if "Words in each unit" in doc[i].get_text()]
        ep = [i + 1 for i in range(len(doc) - 8, len(doc)) if "Useful expressions" in doc[i].get_text() or "Appendix 3" in doc[i].get_text()]
        wpages = list(range(wp[0], wp[0] + 2)) if wp else []
        epages = sorted(set(ep + [p + 1 for p in ep if p + 1 <= len(doc)]))
        words = parse_words(doc, wpages)
        exprs = parse_exprs(doc, epages)
        res = dict(vol=vol, offset=off, words=words, exprs=exprs)
        json.dump(res, open(os.path.join(HERE, f"english-{vol}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        print(vol, "偏移", off, "词表页", wpages, "表达页", epages)
        for u in words:
            print(f"  U{u} 词{len(words[u])}:", " ".join(f"{x['w']}={x['zh']}" for x in words[u])[:300])
        for u in exprs:
            print(f"  U{u} 句{len(exprs[u])}:", " | ".join(x["en"] for x in exprs[u])[:200])


if __name__ == "__main__":
    main()
