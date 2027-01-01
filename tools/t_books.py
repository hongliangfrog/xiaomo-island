#!/usr/bin/env python3
"""App 书架自检：assets/books 下每本书导出的内容，App 读的时候会不会缺东西。
- 书目 books/index.json 里的每一科，内容文件都在；
- 语文、英语：引用到的音频、插图、课本页都能在自带目录或这本书的目录里找到；
- 数学题库：每道题的字段齐全，答案不为空，选择题的答案在选项里，题图都在；单元课本页都在；
- 讲解：动图都在；语文专题的类型 App 认识；人物部件图齐全。
用法：tools/.venv/bin/python tools/t_books.py     （有问题退出码 1）
"""
import json
import re
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "android/app/src/main/assets")
bad = []


def need(cond, msg):
    if not cond:
        bad.append(msg)


def has(code, rel):
    return os.path.exists(os.path.join(A, rel)) or os.path.exists(os.path.join(A, "books", code, rel))


def main():
    idx = json.load(open(os.path.join(A, "books/index.json"), encoding="utf-8"))["books"]
    rows = []
    for b in idx:
        code, eds = b["id"], b["eds"]
        base = os.path.join(A, "books", code, "content")
        if "yw" in eds:
            yw = json.load(open(os.path.join(base, "yuwen.json"), encoding="utf-8"))
            na = ni = np_ = 0
            for u in yw["units"]:
                if u.get("img"):
                    ni += 1; need(has(code, f"img/yw/{u['img']}"), f"{code} 语文单元图 {u['img']}")
                if u.get("a"):
                    na += 1; need(has(code, f"audio/yw/{u['a']}.mp3"), f"{code} 语文音频 {u['a']}")
                for l in u["lessons"]:
                    for p in l.get("paras", []):
                        if p.get("a"):
                            na += 1; need(has(code, f"audio/yw/{p['a']}.mp3"), f"{code} 第{l['n']}课 段落音频 {p['a']}")
                    for f in l.get("imgs", []):
                        ni += 1; need(has(code, f"img/yw/{f}"), f"{code} 第{l['n']}课 插图 {f}")
                    for p in l.get("pages", []):
                        np_ += 1; need(os.path.exists(os.path.join(A, "books", code, "pages/yw", f"p{p}.webp")), f"{code} 第{l['n']}课 课本页 {p}")
            hz = json.load(open(os.path.join(base, "hz.json"), encoding="utf-8"))
            chars = {x["c"] for u in yw["units"] for l in u["lessons"] for k in ("shizi", "xiezi") for x in l.get(k, [])}
            need(not (chars - set(hz)), f"{code} 缺笔顺：{''.join(sorted(chars - set(hz)))[:40]}")
            sp = json.load(open(os.path.join(base, "specials.json"), encoding="utf-8"))
            kinds = [x["kind"] for v in sp.values() for x in v]
            for v in sp.values():
                for x in v:
                    ok = x["kind"] in ("sort", "order", "classic", "choice", "sound") or any(k in x["name"] for k in ("花钟", "肥皂泡", "火烧云"))
                    need(ok, f"{code} 专题「{x['name']}」App 不认识（{x['kind']}）")
                    if x["kind"] == "sound":
                        for s in x["cfg"].get("sounds", []):
                            need(os.path.exists(os.path.join(A, "audio/nat", s["kind"] + ".mp3")), f"{code} 声音 {s['kind']}")
            rows.append(f"{b['title']} 语文：{len(yw['units'])} 单元 {sum(len(u['lessons']) for u in yw['units'])} 课，音频 {na}、插图 {ni}、课本页 {np_}，专题 {len(kinds)}")
        if "en" in eds:
            en = json.load(open(os.path.join(base, "english.json"), encoding="utf-8"))
            na = 0
            for u in en["units"]:
                for w in u.get("words", []):
                    if w.get("a"):
                        na += 1; need(has(code, f"audio/en/{w['a']}.mp3"), f"{code} 单词音频 {w['w']}")
                for s in u.get("secs", []):
                    for sh in s["shots"]:
                        need(os.path.exists(os.path.join(A, "books", code, "pages/en", f"p{sh['p']}.webp")), f"{code} 英语课本页 {sh['p']}")
                        for it in sh["items"]:
                            if it.get("a"):
                                na += 1; need(has(code, f"audio/en/{it['a']}.mp3"), f"{code} 点读音频 {it['t'][:20]}")
            rows.append(f"{b['title']} 英语：{len(en['units'])} 单元，音频 {na}")
        if "sx" in eds:
            mb = json.load(open(os.path.join(base, "mathbank.json"), encoding="utf-8"))
            n = 0
            for sid, lst in mb["probs"].items():
                for o in lst:
                    n += 1
                    need(o.get("t") in ("c", "b", "v") and (o.get("q") or o.get("qpic") or o.get("col")), f"{code} {sid} 题目不全")
                    a = o.get("a")
                    need(a not in (None, "", []), f"{code} {sid} 没有答案：{o.get('q', '')[:30]}")
                    if o.get("t") == "c":
                        need(a in o.get("opts", []), f"{code} {sid} 答案不在选项里：{o.get('q', '')[:30]}")
                    if o.get("t") == "b":
                        need(o.get("q", "").count("⟦⟧") == len(a), f"{code} {sid} 空的个数和答案对不上：{o.get('q', '')[:40]}")
                    for k in ("pic", "qpic"):
                        if o.get(k):
                            need(os.path.exists(os.path.join(A, "books", code, "mpic", o[k] + ".webp")), f"{code} {sid} 题图 {o[k]}")
            for u in mb["units"]:
                need(u["page"] in mb["pages"], f"{code} 第{u['n']}单元 课本第 {u['page']} 页没有图")
            ks = {s for v in mb["kps"].values() for k in v for s in k["sk"]}
            need(not (ks - set(mb["probs"])), f"{code} 知识点要练的本领没有题：{sorted(ks - set(mb['probs']))[:6]}")
            ex = os.path.join(base, "explain.json")
            ne = 0
            if os.path.exists(ex):
                for e in json.load(open(ex, encoding="utf-8"))["ex"]:
                    ne += 1
                    for st in e["steps"]:
                        need(os.path.exists(os.path.join(A, "books", code, "ex", e["id"], st["img"])), f"{code} 讲解 {e['id']} {st['img']}")
            rows.append(f"{b['title']} 数学：{len(mb['units'])} 单元，本领 {len(mb['skills'])}，题 {n}，讲解 {ne}")
    from_quest = ["body"] + [i for i in ("hair_short hair_pony hair_bun hat_cap hat_explorer hat_grad hat_helmet hat_crown hat_star outfit_tee outfit_overall outfit_explorer "
                                       "outfit_armor outfit_robe outfit_gold cape_red cape_silk cape_gold cape_star hand_pencil hand_brush hand_wand hand_sword hand_staff "
                                       "back_bag back_rocket back_angel back_phoenix shoes_sneaker shoes_boot shoes_gold shoes_wing pet_ink pet_cat pet_panda pet_dragon "
                                       "pet_phoenix base_grass base_stone base_cloud base_crystal base_gold").split()]
    for p in from_quest:
        need(os.path.exists(os.path.join(A, "img/avatar", p + ".webp")), f"人物部件图 {p}")
    rows.append(f"人物部件图 {len(from_quest)} 件")
    print("\n".join(rows))
    if bad:
        import collections; print(f"\n✗ {len(bad)} 处问题："); [print("  ", n, "×", k) for k, n in collections.Counter(re.sub(r"：.*", "", x) for x in bad).most_common(40)]
        sys.exit(1)
    print("\n✓ 全部齐全")


if __name__ == "__main__":
    main()
