#!/usr/bin/env python3
"""语文：口语交际、习作、语文园地、快乐读书吧、习作例文 —— 逐页抽出文字段落（带位置）和朗读任务
输出 web/chinese/data/extras-{上,下}.js（window.YWX）和 tools/chinese/tts_jobs-园地{上,下}.json"""
import glob
import hashlib
import json
import os
import re

import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OFF = 5
VOICE, RATE = "zh-CN-XiaoxiaoNeural", "-10%"
CJK = re.compile(r"[\u4e00-\u9fff]")


def key(text):
    return hashlib.md5(f"{VOICE}|{RATE}|{text}".encode()).hexdigest()[:12]


def page_lines(pg):
    W, H = pg.rect.width, pg.rect.height
    out = []
    for b in pg.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            sp = [s for s in l["spans"] if s["text"].strip()]
            if not sp:
                continue
            t = "".join(s["text"] for s in sp)
            t = re.sub(r"[\t\u3000]+", " ", t).strip()
            if not CJK.search(t) or t in ("统编版", "人教版") or "仅供个人学习使用" in t:
                continue  # 拼音（私有编码）、页码
            x0, y0, x1, y1 = l["bbox"]
            out.append(dict(t=t, x0=x0 / W, y0=y0 / H, x1=x1 / W, y1=y1 / H, sz=max(s["size"] for s in sp), f=sp[0]["font"]))
    # 同一行被拼音隔开的几段接起来
    out.sort(key=lambda l: (round(l["y0"], 2), l["x0"]))
    rows = []
    for l in out:
        p = rows[-1] if rows else None
        if p and abs(p["y0"] - l["y0"]) < 0.4 * (p["y1"] - p["y0"]) and 0 <= l["x0"] - p["x1"] < 0.06 and abs(p["sz"] - l["sz"]) < 1:
            p["t"] += l["t"]; p["x1"] = max(p["x1"], l["x1"]); p["y1"] = max(p["y1"], l["y1"])
        else:
            rows.append(dict(l))
    rows.sort(key=lambda l: (l["y0"], l["x0"]))
    return rows


def paragraphs(rows):
    """一行接一行、左边对齐（首行可缩进两格）、字号一样的行拼成一段；字号大的是小标题"""
    paras = []
    for l in rows:
        hit = None
        for p in reversed(paras[-4:]):
            last = p["lines"][-1]
            hgt = last["y1"] - last["y0"]
            if abs(last["sz"] - l["sz"]) < 0.6 and 0 <= l["y0"] - last["y0"] < 1.9 * hgt and abs(l["x0"] - p["x0"]) < 0.04 + (0.05 if len(p["lines"]) == 1 else 0) and not p["head"]:
                hit = p
                break
        if hit:
            hit["lines"].append(l)
            hit["x0"] = min(hit["x0"], l["x0"])
        else:
            paras.append(dict(lines=[l], x0=l["x0"], head=l["sz"] >= 15.5 and len(l["t"]) <= 12))
    out = []
    for p in paras:
        t = "".join(x["t"] for x in p["lines"]).strip()
        t = re.sub(r"\s{2,}", "　", t)
        bb = [min(x["x0"] for x in p["lines"]), min(x["y0"] for x in p["lines"]), max(x["x1"] for x in p["lines"]), max(x["y1"] for x in p["lines"])]
        out.append(dict(t=t, bb=[round(v, 4) for v in bb], h=p["head"]))
    return out


def main():
    for vol in os.environ.get("VOLS", "上,下").split(","):
        pdf = os.path.join(ROOT, "textbooks/new", "语文三年级上册（统编版2024）.pdf") if vol == "新上" else glob.glob(os.path.join(ROOT, f"textbooks/people/三年级/语文/*{vol}册*.pdf"))[0]
        doc = pymupdf.open(pdf)
        C = json.load(open(os.path.join(HERE, f"content-{vol}.json"), encoding="utf-8"))
        starts = sorted({u["page"] for u in C["units"]} | {l["bookPages"][0] for l in C["lessons"] if l.get("bookPages")} | {x["page"] for u in C["units"] for x in u["extra"] if x.get("page")})
        last_page = len(doc) - OFF
        jobs, items = {}, []
        for u in C["units"]:
            for x in u["extra"]:
                if not x.get("page"):
                    continue
                a = x["page"]
                b = min([s for s in starts if s > a] + [last_page + 1]) - 1
                b = max(a, min(b, a + 3))
                pages = []
                for bp in range(a, b + 1):
                    ps = paragraphs(page_lines(doc[bp + OFF - 1]))
                    for p in ps:
                        if len(p["t"]) >= 2 and CJK.search(p["t"]):
                            k = key(p["t"])
                            jobs[k] = dict(text=p["t"], voice=VOICE, rate=RATE, marks=True)
                            p["a"] = k
                    pages.append(dict(p=bp, items=ps))
                items.append(dict(unit=u["n"], kind=x["kind"], title=x["title"], page=a, pages=pages))
        with open(os.path.join(ROOT, "web/chinese", "data", f"extras-{vol}.js"), "w", encoding="utf-8") as f:
            f.write("window.YWX=" + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";\n")
        json.dump(jobs, open(os.path.join(HERE, f"tts_jobs-园地{vol}.json"), "w", encoding="utf-8"), ensure_ascii=False)
        print(vol, "板块", len(items), "页", sum(len(i["pages"]) for i in items), "段落", sum(len(p["items"]) for i in items for p in i["pages"]), "朗读", len(jobs))
        for it in items[:3]:
            print("  ", it["kind"], it["title"], [p["p"] for p in it["pages"]], " | ".join(x["t"][:16] for p in it["pages"] for x in p["items"])[:300])


if __name__ == "__main__":
    main()
