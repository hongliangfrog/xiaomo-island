"""给新版课本复刻加目录（新版 PDF 没有书签）：python3 tools/toc_patch.py"""
import html, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "web/books", "三年级上册新版")
OFF = 5
def patch(slug, items):
    f = os.path.join(OUT, slug, "index.html"); s = open(f, encoding="utf-8").read()
    toc = "".join(f'<a href="#p{p + OFF}" class="l{lvl}"><span>{html.escape(t)}</span><i>{p}</i></a>' for lvl, t, p in items)
    s = re.sub(r'<nav id="toc">.*?</nav>', f'<nav id="toc">{toc}</nav>', s, count=1, flags=re.S).replace('data-has-toc="0"', 'data-has-toc="1"')
    open(f, "w", encoding="utf-8").write(s); print(slug, len(items), "条")
C = json.load(open(os.path.join(ROOT, "tools/chinese/content-新上.json"), encoding="utf-8"))
yw, num = [], "一二三四五六七八"
for u in C["units"]:
    yw.append((1, f"第{num[u['n'] - 1]}单元", u["page"]))
    rows = [(l["bookPages"][0], f"{l['n']}{'*' if l['skim'] else ''} {l['title']}") for l in C["lessons"] if l["unit"] == u["n"]]
    rows += [(x["page"], f"{x['kind']}：{x['title']}" if x["kind"] not in ("语文园地",) else x["title"]) for x in u["extra"]]
    yw += [(2, t, p) for p, t in sorted(rows)]
yw += [(1, "识字表", 109), (1, "写字表", 112), (1, "词语表", 114)]
patch("语文", yw)
sx = [(1, "一 观察物体", 1), (1, "二 混合运算", 6), (1, "三 毫米、分米和千米", 20), (2, "综合与实践 曹冲称象的故事", 31), (1, "四 多位数乘一位数", 39),
      (2, "综合与实践 数字编码", 57), (1, "五 线和角", 61), (1, "六 分数的初步认识", 73), (1, "七 复习与关联", 92)]
patch("数学", sx)
