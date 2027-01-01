#!/usr/bin/env python3
"""把教材 PDF 转成网页：每页高清图片（外观与原书一致）+ 透明文字层（可选中、可搜索）。

用法: python3 tools/build_html.py
输出: web/books/三年级上册/
"""
import html
import json
import os
import shutil
import sys
from concurrent.futures import ProcessPoolExecutor

import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 年级：GRADE=四 VOL=上 python3 tools/build_html.py 语文   （默认三年级；四到六年级只做 语文、数学、英语-PEP）
GRADE = os.environ.get("GRADE", "三")
SRC = os.path.join(ROOT, "textbooks/people", f"{GRADE}年级")
VOL = os.environ.get("VOL", "上")
OUT = os.path.join(ROOT, "web/books", f"{GRADE}年级{VOL}册")

BOOKS = [
    ("语文", "语文", "统编版", f"语文/*{VOL}册.pdf"),
    ("数学", "数学", "人教版", f"数学/*{VOL}册.pdf"),
    ("英语-PEP", "英语（PEP）", "人教版 · 三年级起点", f"英语/PEP（三年级起点）/*{VOL}册.pdf"),
]
if VOL == "上" and GRADE == "三":
    BOOKS += [("英语-一年级起点", "英语", "人教版 · 一年级起点", "英语/一年级起点/*上册.pdf"),
              ("英语-精通", "英语（精通）", "人教版 · 三年级起点", "英语/精通（三年级起点）/*上册.pdf")]
# 新版（孩子现在用的课本）：ED=新 VOL=上 python3 tools/build_html.py
ED = os.environ.get("ED", "")
IMG_BOOKS = []   # 只有页面图片的书（英语外研版的 PDF 要登录才能下，平台公开的是逐页图片）
if ED == "新":
    SRC = os.path.join(ROOT, "textbooks/new")
    OUT = os.path.join(ROOT, "web/books", f"三年级{VOL}册新版")
    BOOKS = [("语文", "语文", "统编版 · 2024 新版", f"语文三年级{VOL}册（统编版2024）.pdf"),
             ("数学", "数学", "人教版 · 2024 新版", f"数学三年级{VOL}册（人教版2024）.pdf")]
    IMG_BOOKS = [("英语-外研", "英语", "外研社版 · 三年级起点（主编 刘兆义）", f"英语三年级{VOL}册（外研社刘兆义）/pages")]

EN_OFF = 5   # 外研版英语：图片第 N 页 = 书页码 + 5（平台图片从封面开始）
EN_TOC = [(1, t, p + EN_OFF) for t, p in (("Welcome unit  Let's begin!", 2), ("Unit 1  Hello, hello!", 6), ("Unit 2  Colourful world", 14),
          ("Unit 3  Numbers are fun!", 22), ("Unit 4  My school things", 30), ("Unit 5  In my classroom", 38), ("Unit 6  Meet my family", 46),
          ("More activities", 55), ("Plays", 81), ("Words and expressions", 86), ("Vocabulary", 93), ("Proper nouns", 100))]
ZOOM = 2.5          # 页面图片分辨率：521pt 宽 -> 约 1304px
THUMB_W = 180
WEBP_Q = 82

# HanyuXi-JZ 拼音字体：声调字母被映射到大写字母
PINYIN_FONTS = {"HanyuXi-JZ"}
PINYIN_MAP = str.maketrans({
    "Q": "ā", "W": "á", "A": "ǎ", "S": "à",
    "E": "ē", "R": "é", "D": "ě", "F": "è",
    "U": "ī", "I": "í", "J": "ǐ", "K": "ì",
    "T": "ō", "Y": "ó", "G": "ǒ", "H": "ò",
    "O": "ū", "P": "ú", "L": "ǔ", "M": "ù",
    "B": "ǘ", "V": "ǚ",
})


def fix_text(text, font):
    if font in PINYIN_FONTS:
        return text.translate(PINYIN_MAP)
    return text


def render_page(args):
    pdf, idx, img_dir = args
    doc = pymupdf.open(pdf)
    page = doc[idx]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(ZOOM, ZOOM), alpha=False)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    name = f"p{idx + 1:03d}.webp"
    img.save(os.path.join(img_dir, name), "WEBP", quality=WEBP_Q, method=5)
    th = img.resize((THUMB_W, round(pix.height * THUMB_W / pix.width)), Image.LANCZOS)
    th.save(os.path.join(img_dir, "t" + name[1:]), "WEBP", quality=70)

    W, H = page.rect.width, page.rect.height
    spans = []
    for b in page.get_text("dict")["blocks"]:
        for line in b.get("lines", []):
            if abs(line["dir"][0] - 1) > 0.01:   # 跳过竖排/旋转文字
                continue
            for s in line["spans"]:
                t = s["text"]
                if not t.strip():
                    continue
                x0, y0, x1, y1 = s["bbox"]
                if x1 - x0 < 0.5 or y1 - y0 < 0.5:
                    continue
                spans.append((
                    round(x0 / W * 100, 3), round(y0 / W * 100, 3),
                    round((x1 - x0) / W * 100, 3), round((y1 - y0) / W * 100, 3),
                    round(s["size"] / W * 100, 3),
                    fix_text(t, s["font"]),
                ))
    return idx, pix.width, pix.height, W, H, spans


def page_html(idx, w, h, spans):
    n = idx + 1
    parts = [f'<section class="page" id="p{n}" data-n="{n}" style="aspect-ratio:{w}/{h}">',
             f'<img src="img/p{n:03d}.webp" loading="lazy" decoding="async" alt="第{n}页">',
             '<div class="txt">']
    for x, y, sw, sh, fs, t in spans:
        parts.append(
            f'<span style="left:{x}cqw;top:{y}cqw;font-size:{fs}cqw;line-height:{sh}cqw" '
            f'data-w="{sw}">{html.escape(t)}</span>')
    parts.append("</div></section>")
    return "".join(parts)


def render_image(args):
    src, idx, img_dir = args
    img = Image.open(src).convert("RGB")
    if img.width > 1304:
        img = img.resize((1304, round(img.height * 1304 / img.width)), Image.LANCZOS)
    name = f"p{idx + 1:03d}.webp"
    img.save(os.path.join(img_dir, name), "WEBP", quality=WEBP_Q, method=5)
    th = img.resize((THUMB_W, round(img.height * THUMB_W / img.width)), Image.LANCZOS)
    th.save(os.path.join(img_dir, "t" + name[1:]), "WEBP", quality=70)
    return idx, img.width, img.height, img.width, img.height, []


def build_image_book(slug, subject, edition, rel, pool, toc=()):
    """只有逐页图片的书：图片 + （以后可加的）文字层"""
    import glob as _g
    srcs = sorted(_g.glob(os.path.join(SRC, rel, "*.jpg")))
    bdir = os.path.join(OUT, slug)
    img_dir = os.path.join(bdir, "img")
    os.makedirs(img_dir, exist_ok=True)
    results = sorted(pool.map(render_image, [(f, i, img_dir) for i, f in enumerate(srcs)]))
    spans = {}
    tj = os.path.join(SRC, rel, "..", "text_layer.json")   # OCR 文字层（可选）：{页: [[x,y,w,h,字号,文字],...]}，单位 cqw
    if os.path.exists(tj):
        spans = {int(k): v for k, v in json.load(open(tj, encoding="utf-8")).items()}
    pages = "\n".join(page_html(i, w, h, spans.get(i + 1, [])) for i, w, h, _, _, _ in results)
    n = len(results)
    toc_html = "".join(f'<a href="#p{p}" class="l{lvl}"><span>{html.escape(t)}</span><i>{p}</i></a>' for lvl, t, p in toc)
    thumbs = "".join(f'<a href="#p{i}"><img src="img/t{i:03d}.webp" loading="lazy" alt=""><i>{i}</i></a>' for i in range(1, n + 1))
    out = TEMPLATE.format(title=html.escape(f"{subject} {GRADE}年级{VOL}册"), edition=html.escape(edition), total=n,
                          toc=toc_html, thumbs=thumbs, pages=pages, has_toc="1" if toc else "0")
    with open(os.path.join(bdir, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print(f"  {slug}: {n} 页（图片）, 文字层 {sum(len(v) for v in spans.values())} 段", flush=True)
    return dict(slug=slug, subject=subject, edition=edition, pages=n)


def build_book(slug, subject, edition, rel, pool):
    import glob as _g
    pdf = _g.glob(os.path.join(SRC, rel))[0]
    doc = pymupdf.open(pdf)
    n = len(doc)
    toc = [(lvl, title.strip(), p) for lvl, title, p in doc.get_toc() if p >= 1]
    bdir = os.path.join(OUT, slug)
    img_dir = os.path.join(bdir, "img")
    os.makedirs(img_dir, exist_ok=True)

    results = sorted(pool.map(render_page, [(pdf, i, img_dir) for i in range(n)]))
    pages = "\n".join(page_html(i, w, h, sp) for i, w, h, _, _, sp in results)
    nspans = sum(len(r[5]) for r in results)

    toc_html = "".join(
        f'<a href="#p{p}" class="l{min(lvl, 3)}"><span>{html.escape(t)}</span><i>{p}</i></a>'
        for lvl, t, p in toc)
    thumbs = "".join(
        f'<a href="#p{i}"><img src="img/t{i:03d}.webp" loading="lazy" alt=""><i>{i}</i></a>'
        for i in range(1, n + 1))
    title = f"{subject} {GRADE}年级{VOL}册" + ("（新版）" if ED == "新" else "")
    out = TEMPLATE.format(
        title=html.escape(title), edition=html.escape(edition), total=n,
        toc=toc_html, thumbs=thumbs, pages=pages,
        has_toc="1" if toc else "0")
    with open(os.path.join(bdir, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print(f"  {slug}: {n} 页, {nspans} 段文字, 目录 {len(toc)} 条", flush=True)
    return dict(slug=slug, subject=subject, edition=edition, pages=n)


TEMPLATE = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · {edition}</title>
<link rel="stylesheet" href="../assets/viewer.css">
</head><body data-has-toc="{has_toc}" data-total="{total}">
<header class="bar">
  <button id="side-btn" title="目录 / 缩略图">☰</button>
  <a class="home" href="../index.html" title="返回书架">书架</a>
  <h1>{title}<small>{edition}</small></h1>
  <div class="nav">
    <button id="prev" title="上一页 (←)">‹</button>
    <input id="pg" type="number" min="1" max="{total}" value="1"><span>/ {total}</span>
    <button id="next" title="下一页 (→)">›</button>
  </div>
  <div class="zoom">
    <button id="zout" title="缩小">−</button>
    <button id="zfit" title="适合宽度">适宽</button>
    <button id="zin" title="放大">+</button>
  </div>
</header>
<aside id="side">
  <div class="tabs"><button data-tab="toc">目录</button><button data-tab="thumbs">页面</button></div>
  <nav id="toc">{toc}</nav>
  <nav id="thumbs">{thumbs}</nav>
</aside>
<main id="doc">
{pages}
</main>
<script src="../assets/viewer.js"></script>
</body></html>
"""

INDEX = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>人教版 · {grade}年级{vol}册</title>
<link rel="stylesheet" href="assets/viewer.css">
</head><body class="shelf">
<h1>{grade}年级{vol}册 <small>义务教育教科书</small></h1>
<div class="books">{items}</div>
</body></html>
"""

CSS = r""":root{--bg:#525659;--bar:#2b2d30;--fg:#e8e8e8;--accent:#4c8dff;--side:260px;--w:min(100%,900px)}
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{background:var(--bg);font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;color:var(--fg)}
.bar{position:fixed;inset:0 0 auto 0;height:48px;background:var(--bar);display:flex;align-items:center;gap:12px;padding:0 12px;z-index:10;box-shadow:0 1px 4px #0006}
.bar h1{font-size:16px;font-weight:600;margin:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bar h1 small{font-weight:400;opacity:.65;margin-left:10px;font-size:13px}
.bar button,.bar .home{background:#3c3f43;color:var(--fg);border:0;border-radius:6px;height:32px;min-width:32px;padding:0 10px;font-size:15px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.bar button:hover,.bar .home:hover{background:#4a4e53}
.nav,.zoom{display:flex;align-items:center;gap:6px;font-size:14px}
.nav input{width:56px;height:32px;border-radius:6px;border:0;background:#1e1f22;color:var(--fg);text-align:center;font-size:14px}
.nav input::-webkit-inner-spin-button{display:none}
#side{position:fixed;top:48px;bottom:0;left:0;width:var(--side);background:#323437;transform:translateX(-100%);transition:transform .2s;z-index:9;display:flex;flex-direction:column}
body.side-open #side{transform:none}
.tabs{display:flex;border-bottom:1px solid #0004}
.tabs button{flex:1;background:none;border:0;color:var(--fg);padding:10px;cursor:pointer;opacity:.6;font-size:14px}
.tabs button.on{opacity:1;box-shadow:inset 0 -2px var(--accent)}
#toc,#thumbs{overflow:auto;flex:1;display:none;padding:6px 0}
#toc.on,#thumbs.on{display:block}
#toc a{display:flex;gap:8px;color:var(--fg);text-decoration:none;padding:6px 14px;font-size:14px;line-height:1.4}
#toc a span{flex:1}#toc a i{font-style:normal;opacity:.5;font-size:12px}
#toc a.l2{padding-left:28px;font-size:13px}#toc a.l3{padding-left:42px;font-size:13px;opacity:.85}
#toc a:hover,#thumbs a:hover{background:#ffffff14}
#toc a.cur,#thumbs a.cur{background:#4c8dff33}
#thumbs a{display:flex;flex-direction:column;align-items:center;padding:8px;color:var(--fg);text-decoration:none;font-size:12px}
#thumbs img{width:150px;background:#fff;box-shadow:0 1px 3px #0008}
#thumbs i{font-style:normal;margin-top:4px;opacity:.7}
#doc{padding:64px 16px 40px;display:flex;flex-direction:column;align-items:center;gap:16px;transition:margin-left .2s}
@media(min-width:1000px){body.side-open #doc{margin-left:var(--side)}}
.page{position:relative;width:var(--w);background:#fff;box-shadow:0 2px 8px #0007;container-type:inline-size;overflow:hidden;scroll-margin-top:60px}
.page img{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none}
.txt{position:absolute;inset:0}
.txt span{position:absolute;white-space:pre;color:transparent;transform-origin:0 0;cursor:text;font-family:"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif}
.debug .txt span{color:#f00b}
.txt span::selection{background:#2f6fff55;color:transparent}
.shelf{padding:40px 24px;overflow:auto}
.shelf h1{font-weight:600;text-align:center;margin:0 0 32px}.shelf h1 small{opacity:.6;font-size:16px;margin-left:10px;font-weight:400}
.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:32px;max-width:1200px;margin:auto}
.books a{color:var(--fg);text-decoration:none;text-align:center}
.books img{width:100%;aspect-ratio:521/737;object-fit:cover;background:#fff;box-shadow:0 4px 14px #0009;border-radius:3px;transition:transform .15s}
.books a:hover img{transform:translateY(-4px)}
.books b{display:block;margin-top:12px;font-size:16px}.books span{font-size:13px;opacity:.65}
.bar button,.bar .home,.nav span{white-space:nowrap;flex-shrink:0}
@media(max-width:640px){.bar{gap:6px;padding:0 6px}.bar h1,.zoom{display:none}.nav{margin-left:auto}#doc{padding:56px 6px 24px;gap:8px}}
@media print{.bar,#side{display:none}#doc{padding:0;gap:0;margin:0!important}.page{width:100%;box-shadow:none;break-after:page}body{background:#fff}}
"""

JS = r"""(()=>{
const body=document.body,total=+body.dataset.total,pages=[...document.querySelectorAll('.page')];
const h=+(location.hash.match(/^#p(\d+)$/)||[])[1]||+new URLSearchParams(location.search).get('p');
const $=id=>document.getElementById(id);
const pg=$('pg'),side=$('side'),zout=$('zout'),zin=$('zin'),zfit=$('zfit'),prev=$('prev'),next=$('next');
const key='zoom:'+location.pathname;let zoom=parseFloat(localStorage.getItem(key))||0;
function applyZoom(){document.documentElement.style.setProperty('--w',zoom?Math.round(zoom*100)+'%':'min(100%,900px)');}
applyZoom();
if(/[?&]debug\b/.test(location.search))body.classList.add('debug');
const fit=()=>Math.min(1,900/(document.getElementById('doc').clientWidth-32));
function setZoom(z){const c=cur;zoom=z;if(zoom)zoom=Math.max(.3,Math.min(3,zoom));applyZoom();localStorage.setItem(key,zoom||'');go(c,false);}
zout.onclick=()=>setZoom((zoom||fit())-.15);zin.onclick=()=>setZoom((zoom||fit())+.15);zfit.onclick=()=>setZoom(0);
// 文字层：按原文宽度横向拉伸，使透明文字与图片上的字对齐
function fitText(p){if(p._fit)return;p._fit=1;const w=p.clientWidth/100;
  p.querySelectorAll('.txt span').forEach(s=>{const a=s.offsetWidth;if(a>0)s.style.transform='scaleX('+(s.dataset.w*w/a)+')';});}
let cur=1;
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)fitText(e.target);},{rootMargin:'800px 0px'});
pages.forEach(p=>io.observe(p));
function onScroll(){const mid=innerHeight*0.35;let n=cur;
  for(const p of pages){const r=p.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid){n=+p.dataset.n;break;}}
  if(n!==cur){cur=n;sync();}}
function sync(){if(document.activeElement!==pg)pg.value=cur;history.replaceState(null,'','#p'+cur);
  highlight('#thumbs a',a=>+a.hash.slice(2)===cur);
  let best=null;document.querySelectorAll('#toc a').forEach(a=>{if(+a.hash.slice(2)<=cur)best=a;});
  highlight('#toc a',a=>a===best);}
function highlight(sel,f){document.querySelectorAll(sel).forEach(a=>{const on=f(a);a.classList.toggle('cur',on);
  if(on&&body.classList.contains('side-open'))a.scrollIntoView({block:'nearest'});});}
function go(n,smooth=true){n=Math.max(1,Math.min(total,n|0));const p=document.getElementById('p'+n);
  if(p){p.scrollIntoView({behavior:smooth?'smooth':'auto'});cur=n;sync();}}
addEventListener('scroll',()=>requestAnimationFrame(onScroll),{passive:true});
prev.onclick=()=>go(cur-1);next.onclick=()=>go(cur+1);
pg.onchange=()=>go(+pg.value);pg.onkeydown=e=>{if(e.key==='Enter')go(+pg.value);};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowRight'){go(cur+1);e.preventDefault();}
  else if(e.key==='ArrowLeft'){go(cur-1);e.preventDefault();}
  else if(e.key==='Home'){go(1);e.preventDefault();}else if(e.key==='End'){go(total);e.preventDefault();}});
// 侧栏
const tabs=[...document.querySelectorAll('.tabs button')];
function tab(t){tabs.forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  ['toc','thumbs'].forEach(id=>document.getElementById(id).classList.toggle('on',id===t));sync();}
tabs.forEach(b=>b.onclick=()=>tab(b.dataset.tab));
if(body.dataset.hasToc!=='1')tabs[0].style.display='none';
tab(body.dataset.hasToc==='1'?'toc':'thumbs');
document.getElementById('side-btn').onclick=()=>{body.classList.toggle('side-open');sync();};
if(innerWidth>=1000)body.classList.add('side-open');
side.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();go(+a.hash.slice(2));
  if(innerWidth<1000)body.classList.remove('side-open');});
if(h)go(h,false);else sync();
})();
"""


def main():
    os.makedirs(os.path.join(OUT, "assets"), exist_ok=True)
    with open(os.path.join(OUT, "assets", "viewer.css"), "w", encoding="utf-8") as f:
        f.write(CSS)
    with open(os.path.join(OUT, "assets", "viewer.js"), "w", encoding="utf-8") as f:
        f.write(JS)
    only = set(sys.argv[1:])
    meta = []
    with ProcessPoolExecutor(max_workers=int(os.environ.get("JOBS", "3"))) as pool:   # 少开几个进程，别让电脑太忙
        for b in IMG_BOOKS:
            if only and b[0] not in only:
                continue
            meta.append(build_image_book(*b, pool, toc=EN_TOC if ED == "新" else ()))
        for b in BOOKS:
            if only and b[0] not in only:
                import glob as _g
                n = len(pymupdf.open(_g.glob(os.path.join(SRC, b[3]))[0]))
                meta.append(dict(slug=b[0], subject=b[1], edition=b[2], pages=n))
                continue
            meta.append(build_book(*b, pool))
    items = "".join(
        f'<a href="{m["slug"]}/index.html"><img src="{m["slug"]}/img/p001.webp" alt="">'
        f'<b>{html.escape(m["subject"])}</b><span>{html.escape(m["edition"])} · {m["pages"]} 页</span></a>'
        for m in meta)
    with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
        f.write(INDEX.format(items=items, vol=VOL, grade=GRADE))
    print("完成:", os.path.join(OUT, "index.html"))


if __name__ == "__main__":
    main()
