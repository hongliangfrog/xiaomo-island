'use strict';
/* ============ 四到六年级数学共用工具（只在设了 window.GRADE 的页面加载；三年级页面不用它）
   1. 清掉三年级库文件（labs3d.js、games3d.js、labs-新.js……）顺手登记的实验室、本领、例题——它们的函数还能用，登记不要
   2. E()：登记课本例题（和 ex-map.js 的一样，多一个可选参数）
   3. 讲解画图工具 D 的新成员：分数、数轴（含负数）、分数条/分数圆、量角器、角、坐标格、条形统计图、数位顺序表、长方体/圆柱/圆锥的 SVG 透视图
   4. HK：同样的画法直接出一张 SVG 字符串（出题、实验室里用）
   5. 大数读写（cnNum）、分级（sep4）、选项（ch4）等小工具；2D 实验室框架 lab2d ============ */
if (window.GRADE) {
  for (const k of Object.keys(LABS)) delete LABS[k];
  for (const k of Object.keys(SK)) delete SK[k];
  EXAMPLES.length = 0;
  for (const k of Object.keys(EXP)) delete EXP[k];
}
/** 登记课本例题：编号 = 页码-例号（和 data/examples-{书号}.js 对应）；"页码-0" 是课本上没编号、但要讲的新知（o.tag 可以把卡片上的“新知”换成“复习”等）。o.bridge 可以改开场第二句 */
function E(id, unit, title, skills, read, build, o = {}) {
  const d = (window.EXDATA || []).find(x => x.id === id) || { page: +id.split('-')[0], n: +id.split('-')[1] || 0, y0: o.y0 ?? 0.05, y1: o.y1 ?? 0.6, text: '' };
  EXAMPLES.push({ id, unit, title, skills, read: `课本第 ${d.page} 页${d.n ? '，例 ' + d.n : ''}：${read}`, bridge: o.bridge, tag: o.tag, build, page: d.page, n: d.n, y0: o.y0 ?? d.y0, y1: o.y1 ?? d.y1, text: d.text });
}

/* ---------- 小工具 ---------- */
const HI = {
  ch4: (a, c) => shuffle(uniq([a, ...shuffle(c.filter(x => String(x) !== String(a)))]).slice(0, 4)),
  /** 从 [lo, hi] 里随机取 n 个不同的整数 */
  distinct(n, lo, hi) { const s = new Set(); while (s.size < n) s.add(ri(lo, hi)); return [...s]; },
  /** 数字中间不能出现的写法 */
  fmt: x => String(Math.round(x * 1e8) / 1e8)
};
/** 整数的读法（大数：分级读，亿级、万级、个级；中间连续几个 0 只读一个"零"，每级末尾的 0 不读） */
function cnNum(n) {
  const DG = '零一二三四五六七八九', P = ['', '十', '百', '千'], G = ['', '万', '亿', '万亿'];
  n = Math.round(Number(n)); if (!n) return '零';
  const s = String(n), groups = [];
  for (let i = s.length; i > 0; i -= 4) groups.unshift(s.slice(Math.max(0, i - 4), i));
  let out = '', zero = false;
  groups.forEach((g, gi) => {
    const gname = G[groups.length - 1 - gi];
    if (+g === 0) { zero = out !== ''; return; }
    const ds = g.padStart(4, '0').split('').map(Number);
    let part = '', started = false, z = false;
    if (out && ds[0] === 0) zero = true;
    if (zero && out) part += '零';
    zero = false;
    for (let k = 0; k < 4; k++) {
      const d = ds[k], pos = 3 - k;
      if (d === 0) { if (started) z = true; continue; }
      if (z) { part += '零'; z = false; }
      if (!(d === 1 && pos === 1 && !started && !out)) part += DG[d];
      part += P[pos]; started = true;
    }
    out += part + gname;
  });
  return out;
}
/** 四位一级分开写：21893095 → "2189 3095" */
const sep4 = n => String(n).replace(/\B(?=(\d{4})+(?!\d))/g, '\u2009');
/** 数位名称：0 = 个位 …… 11 = 千亿位 */
const PLACEN = ['个', '十', '百', '千', '万', '十万', '百万', '千万', '亿', '十亿', '百亿', '千亿'];

/* ---------- 讲解画图工具（D 的新成员；在讲解里用 D.xxx(par, …)，par 是 D.g() 得到的组） ---------- */
Object.assign(D, {
  /** 竖排的分数（SVG）：n/d，w 是带分数的整数部分 */
  ftext(par, x, y, n, d, { s = 30, c = INK.ink, w, wt = 700 } = {}) {
    const g = sv('g', {}, par.el || par);
    const len = Math.max(String(n).length, String(d).length) * s * 0.62 + 10;
    let cx = x;
    if (w !== undefined && w !== '') { const t = sv('text', { x: x - len / 2 - 4, y, 'font-size': s * 1.15, fill: c, 'text-anchor': 'end', 'dominant-baseline': 'central', 'font-weight': wt }, g); t.textContent = w; cx = x + 2; }
    const tn = sv('text', { x: cx, y: y - s * 0.56, 'font-size': s, fill: c, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': wt }, g); tn.textContent = n;
    sv('line', { x1: cx - len / 2, y1: y, x2: cx + len / 2, y2: y, stroke: c, 'stroke-width': Math.max(2, s / 12), 'stroke-linecap': 'round' }, g);
    const td = sv('text', { x: cx, y: y + s * 0.6, 'font-size': s, fill: c, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': wt }, g); td.textContent = d;
    return g;
  },
  /** 数轴：从 a 到 b（可以是负数），每 step 一个刻度，每 major 个刻度写数。返回 { X(v) 横坐标, g } */
  numline(par, x0, x1, y, a, b, { step = 1, major = 1, c = INK.ink, s = 22, fmt = v => String(+v.toFixed(6)).replace('-', '−'), arrow = true, zero = true } = {}) {
    const g = sv('g', {}, par.el || par), X = v => x0 + (v - a) / (b - a) * (x1 - x0);
    sv('line', { x1: x0 - 16, y1: y, x2: x1 + (arrow ? 26 : 16), y2: y, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    if (arrow) sv('path', { d: `M${x1 + 16} ${y - 8} L${x1 + 30} ${y} L${x1 + 16} ${y + 8}`, stroke: c, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const n = Math.round((b - a) / step);
    for (let i = 0; i <= n; i++) {
      const v = a + i * step, x = X(v), big = i % major === 0;
      sv('line', { x1: x, y1: y - (big ? 11 : 6), x2: x, y2: y + (big ? 11 : 6), stroke: c, 'stroke-width': big ? 2.5 : 1.6 }, g);
      if (big) { const t = sv('text', { x, y: y + 30, 'font-size': s, fill: zero && Math.abs(v) < 1e-9 ? INK.red : c, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 600 }, g); t.textContent = fmt(v); }
    }
    return { X, g };
  },
  /** 分数条：平均分成 d 份，涂 n 份；返回每一格 */
  fbar(par, x, y, w, hh, n, d, { f = INK.gold, s = INK.ink, empty = '#fff', sw = 2 } = {}) {
    const g = sv('g', {}, par.el || par), cells = [];
    for (let i = 0; i < d; i++) cells.push(sv('rect', { x: x + i * w / d, y, width: w / d, height: hh, fill: i < n ? f : empty, stroke: s, 'stroke-width': sw }, g));
    return { g, cells };
  },
  /** 分数圆 */
  fpie(par, cx, cy, r, n, d, { f = INK.gold, s = INK.ink, empty = '#fff' } = {}) {
    const g = sv('g', {}, par.el || par), cells = [];
    for (let i = 0; i < d; i++) {
      const a0 = i / d * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / d * 2 * Math.PI - Math.PI / 2;
      const p = d === 1 ? `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` : `M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`;
      cells.push(sv('path', { d: p, fill: i < n ? f : empty, stroke: s, 'stroke-width': 2 }, g));
    }
    return { g, cells };
  },
  /** 量角器（半圆，内外两圈刻度）：中心在 (cx, cy)，rot 是 0° 刻度线转过的角度（逆时针） */
  protractor(par, cx, cy, r, { rot = 0, o = 0.92 } = {}) {
    const g = sv('g', { transform: `translate(${cx} ${cy}) rotate(${-rot})`, opacity: o }, par.el || par);
    sv('path', { d: `M${-r - 10} 0 A${r + 10} ${r + 10} 0 0 1 ${r + 10} 0 Z`, fill: 'rgba(214,236,255,.78)', stroke: '#2d6fb0', 'stroke-width': 2 }, g);
    sv('path', { d: `M${-r * 0.42} 0 A${r * 0.42} ${r * 0.42} 0 0 1 ${r * 0.42} 0`, fill: 'none', stroke: '#2d6fb0', 'stroke-width': 1.5 }, g);
    for (let a = 0; a <= 180; a++) {
      const L = a % 10 === 0 ? 16 : a % 5 === 0 ? 11 : 6, rad = a * Math.PI / 180, cs = Math.cos(rad), sn = -Math.sin(rad);
      sv('line', { x1: cs * (r + 9), y1: sn * (r + 9), x2: cs * (r + 9 - L), y2: sn * (r + 9 - L), stroke: '#1f4f80', 'stroke-width': a % 10 ? 1 : 1.8 }, g);
      if (a % 10 === 0) {
        const t1 = sv('text', { x: cs * (r - 16), y: sn * (r - 16), 'font-size': 12, fill: '#1f4f80', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t1.textContent = a;
        const t2 = sv('text', { x: cs * (r - 34), y: sn * (r - 34), 'font-size': 11, fill: '#c0392b', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t2.textContent = 180 - a;
      }
    }
    sv('line', { x1: -r - 10, y1: 0, x2: r + 10, y2: 0, stroke: '#1f4f80', 'stroke-width': 1.5 }, g);
    sv('circle', { cx: 0, cy: 0, r: 4, fill: '#c0392b' }, g);
    return g;
  },
  /** 角：顶点 (cx, cy)，两条边的方向 a0、a1（度，逆时针，0 = 向右）；arc 画角的弧线，label 写在弧旁边 */
  angle(par, cx, cy, len, a0, a1, { c = INK.ink, w = 3.5, arc = 34, arcC = INK.red, label, ls = 22, dot = true } = {}) {
    const g = sv('g', {}, par.el || par), P = (a, L) => [cx + L * Math.cos(a * Math.PI / 180), cy - L * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = P(a0, len), [x1, y1] = P(a1, len);
    const r0 = sv('line', { x1: cx, y1: cy, x2: x0, y2: y0, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    const r1 = sv('line', { x1: cx, y1: cy, x2: x1, y2: y1, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    let ap = null;
    if (arc) {
      const d = ((a1 - a0) % 360 + 360) % 360;
      if (Math.abs(d - 90) < 0.01) { const [p0x, p0y] = P(a0, 18), [p1x, p1y] = P(a1, 18), [qx, qy] = [p0x + p1x - cx, p0y + p1y - cy]; ap = sv('path', { d: `M${p0x} ${p0y} L${qx} ${qy} L${p1x} ${p1y}`, fill: 'none', stroke: arcC, 'stroke-width': 2.5 }, g); }
      else if (d >= 359.9) ap = sv('circle', { cx, cy, r: arc, fill: 'none', stroke: arcC, 'stroke-width': 2.5 }, g);
      else { const [ax, ay] = P(a0, arc), [bx, by] = P(a1, arc); ap = sv('path', { d: `M${ax} ${ay} A${arc} ${arc} 0 ${d > 180 ? 1 : 0} 0 ${bx} ${by}`, fill: 'none', stroke: arcC, 'stroke-width': 2.5 }, g); }
    }
    if (label !== undefined) { const [lx, ly] = P((a0 + (((a1 - a0) % 360 + 360) % 360) / 2), arc + 22); const t = sv('text', { x: lx, y: ly, 'font-size': ls, fill: arcC, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700 }, g); t.textContent = label; }
    if (dot) sv('circle', { cx, cy, r: 4.5, fill: c }, g);
    return { g, r0, r1, arc: ap, end0: [x0, y0], end1: [x1, y1] };
  },
  /** 坐标格（数对）：cols × rows 格，左下角是 (0, 0)。返回 { P(列, 行) → [x, y] } */
  grid(par, x, y, cols, rows, s = 40, { c = '#B9CBE0', labels = true, ls = 16 } = {}) {
    const g = sv('g', {}, par.el || par), P = (i, j) => [x + i * s, y + (rows - j) * s];
    for (let i = 0; i <= cols; i++) sv('line', { x1: x + i * s, y1: y, x2: x + i * s, y2: y + rows * s, stroke: c, 'stroke-width': i ? 1.2 : 2.4 }, g);
    for (let j = 0; j <= rows; j++) sv('line', { x1: x, y1: y + (rows - j) * s, x2: x + cols * s, y2: y + (rows - j) * s, stroke: c, 'stroke-width': j ? 1.2 : 2.4 }, g);
    if (labels) { for (let i = 0; i <= cols; i++) { const t = sv('text', { x: x + i * s, y: y + rows * s + ls, 'font-size': ls, fill: '#555', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t.textContent = i; } for (let j = 1; j <= rows; j++) { const t = sv('text', { x: x - ls * 0.9, y: y + (rows - j) * s, 'font-size': ls, fill: '#555', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t.textContent = j; } }
    return { g, P };
  },
  /** 条形统计图（竖着的）：data = [{t: 名称, v: 数, c: 颜色}]；每格代表 per；grow(ms) 让柱子长出来 */
  bars(par, x, y, w, hh, data, { per = 1, max, unit = '', title, c = INK.sky, ls = 18, horiz = false, showV = true } = {}) {
    const g = sv('g', {}, par.el || par);
    const top = max || Math.ceil(Math.max(...data.map(d => d.v)) / per + 1) * per, rowsN = Math.round(top / per);
    const items = [];
    if (!horiz) {
      for (let j = 0; j <= rowsN; j++) { const yy = y + hh - j / rowsN * hh; sv('line', { x1: x, y1: yy, x2: x + w, y2: yy, stroke: j ? '#D6DEE8' : INK.ink, 'stroke-width': j ? 1 : 2.5 }, g); if (j % Math.max(1, Math.round(rowsN / 10)) === 0) { const t = sv('text', { x: x - 10, y: yy, 'font-size': ls * 0.85, fill: '#555', 'text-anchor': 'end', 'dominant-baseline': 'central' }, g); t.textContent = j * per; } }
      sv('line', { x1: x, y1: y - 10, x2: x, y2: y + hh, stroke: INK.ink, 'stroke-width': 2.5 }, g);
      const bw = w / data.length;
      data.forEach((d, i) => {
        const bx = x + i * bw + bw * 0.22, H = d.v / top * hh;
        const r = sv('rect', { x: bx, y: y + hh, width: bw * 0.56, height: 0, fill: d.c || c, rx: 3 }, g);
        const t = sv('text', { x: bx + bw * 0.28, y: y + hh + ls, 'font-size': ls, fill: INK.ink, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t.textContent = d.t;
        const vt = showV ? sv('text', { x: bx + bw * 0.28, y: y + hh - H - 14, 'font-size': ls * 0.9, fill: d.c || c, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700, opacity: 0 }, g) : null; if (vt) vt.textContent = d.v;
        items.push({ r, vt, H, by: y + hh });
      });
    } else {
      for (let j = 0; j <= rowsN; j++) { const xx = x + j / rowsN * w; sv('line', { x1: xx, y1: y, x2: xx, y2: y + hh, stroke: j ? '#D6DEE8' : INK.ink, 'stroke-width': j ? 1 : 2.5 }, g); if (j % Math.max(1, Math.round(rowsN / 10)) === 0) { const t = sv('text', { x: xx, y: y + hh + ls, 'font-size': ls * 0.85, fill: '#555', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t.textContent = j * per; } }
      sv('line', { x1: x, y1: y + hh, x2: x + w + 10, y2: y + hh, stroke: INK.ink, 'stroke-width': 2.5 }, g);
      const bh = hh / data.length;
      data.forEach((d, i) => {
        const by = y + i * bh + bh * 0.22, W = d.v / top * w;
        const r = sv('rect', { x, y: by, width: 0, height: bh * 0.56, fill: d.c || c, rx: 3 }, g);
        const t = sv('text', { x: x - 10, y: by + bh * 0.28, 'font-size': ls, fill: INK.ink, 'text-anchor': 'end', 'dominant-baseline': 'central' }, g); t.textContent = d.t;
        const vt = showV ? sv('text', { x: x + W + 22, y: by + bh * 0.28, 'font-size': ls * 0.9, fill: d.c || c, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700, opacity: 0 }, g) : null; if (vt) vt.textContent = d.v;
        items.push({ r, vt, W });
      });
    }
    if (title) { const t = sv('text', { x: x + w / 2, y: y - 26, 'font-size': ls * 1.1, fill: INK.ink, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700 }, g); t.textContent = title; }
    if (unit) { const t = sv('text', { x: horiz ? x + w + 16 : x - 6, y: horiz ? y + hh + ls * 2.1 : y - 22, 'font-size': ls * 0.85, fill: '#555', 'text-anchor': horiz ? 'end' : 'middle', 'dominant-baseline': 'central' }, g); t.textContent = unit; }
    const grow = async (ms = 700, only) => {
      for (const [i, it] of items.entries()) {
        if (only !== undefined && i !== only) continue;
        const o = { k: 0 };
        await tween(o, { k: 1 }, ms, 'out', () => { if (horiz) it.r.setAttribute('width', (it.W * o.k).toFixed(1)); else { it.r.setAttribute('y', (it.by - it.H * o.k).toFixed(1)); it.r.setAttribute('height', (it.H * o.k).toFixed(1)); } });
        if (it.vt) it.vt.setAttribute('opacity', 1);
      }
    };
    return { g, items, grow, top };
  },
  /** 数位顺序表：heads = ['千万', '百万', …]（最左是最高位），返回 { cells, put(i, 数字), X(i) } */
  places(par, x, y, heads, { cw = 62, ch = 54, s = 30, groupBy = 4, colors = ['#FCE3DF', '#FFF0C9', '#DDEEFB'] } = {}) {
    const g = sv('g', {}, par.el || par), n = heads.length, cells = [];
    heads.forEach((t, i) => {
      const k = Math.floor((n - 1 - i) / groupBy), cx = x + i * cw;
      sv('rect', { x: cx, y, width: cw, height: ch * 0.8, fill: colors[k % colors.length], stroke: '#9b8f7a', 'stroke-width': 1.5 }, g);
      const tt = sv('text', { x: cx + cw / 2, y: y + ch * 0.4, 'font-size': Math.min(17, cw / (t.length + 1) * 1.6), fill: INK.ink, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); tt.textContent = t + '位';
      sv('rect', { x: cx, y: y + ch * 0.8, width: cw, height: ch, fill: '#fff', stroke: '#9b8f7a', 'stroke-width': 1.5 }, g);
      const v = sv('text', { x: cx + cw / 2, y: y + ch * 1.3, 'font-size': s, fill: INK.ink, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700 }, g);
      cells.push(v);
    });
    for (let k = 1; k * groupBy < n; k++) { const xx = x + (n - k * groupBy) * cw; sv('line', { x1: xx, y1: y - 8, x2: xx, y2: y + ch * 1.8 + 8, stroke: INK.red, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, g); }
    return { g, cells, X: i => x + i * cw + cw / 2, put(i, d, c = INK.ink) { cells[i].textContent = d; cells[i].setAttribute('fill', c); } };
  },
  /** 长方体（斜二测：前面 l × h，向右上斜着 w 深）；s = 每单位多少像素 */
  box3d(par, x, y, l, w, hh, { s = 20, f = '#9CC8EE', top = '#C8E2F7', side = '#79AEDD', c = '#2d5f8f', hidden = true, sw = 2 } = {}) {
    const g = sv('g', {}, par.el || par), L = l * s, H = hh * s, dx = w * s * 0.5 * Math.cos(Math.PI / 4), dy = w * s * 0.5 * Math.sin(Math.PI / 4);
    const A = [x, y + H], B = [x + L, y + H], C = [x + L, y], Dd = [x, y], E2 = [x + dx, y - dy], F = [x + L + dx, y - dy], G2 = [x + L + dx, y + H - dy], Hh = [x + dx, y + H - dy];
    const pg = (pts, fill) => sv('polygon', { points: pts.map(p => p.join(',')).join(' '), fill, stroke: c, 'stroke-width': sw, 'stroke-linejoin': 'round' }, g);
    if (hidden) { sv('line', { x1: Hh[0], y1: Hh[1], x2: A[0], y2: A[1], stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g); sv('line', { x1: Hh[0], y1: Hh[1], x2: G2[0], y2: G2[1], stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g); sv('line', { x1: Hh[0], y1: Hh[1], x2: E2[0], y2: E2[1], stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g); }
    const front = pg([A, B, C, Dd], f), topF = pg([Dd, C, F, E2], top), right = pg([B, G2, F, C], side);
    return { g, front, top: topF, right, pts: { A, B, C, D: Dd, E: E2, F, G: G2, H: Hh } };
  },
  /** 圆柱（侧面看，上下底是椭圆） */
  cyl(par, cx, cy, r, hh, { f = '#F6C89A', c = '#8a5a2b', ry = 0.28 } = {}) {
    const g = sv('g', {}, par.el || par), e = r * ry;
    sv('path', { d: `M${cx - r} ${cy} L${cx - r} ${cy + hh} A${r} ${e} 0 0 0 ${cx + r} ${cy + hh} L${cx + r} ${cy} Z`, fill: f, stroke: c, 'stroke-width': 2 }, g);
    sv('path', { d: `M${cx - r} ${cy + hh} A${r} ${e} 0 0 1 ${cx + r} ${cy + hh}`, fill: 'none', stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g);
    sv('ellipse', { cx, cy, rx: r, ry: e, fill: '#FBE3C8', stroke: c, 'stroke-width': 2 }, g);
    return g;
  },
  /** 圆锥 */
  cone(par, cx, cy, r, hh, { f = '#F2B6C6', c = '#8a3b52', ry = 0.28 } = {}) {
    const g = sv('g', {}, par.el || par), e = r * ry;
    sv('path', { d: `M${cx} ${cy} L${cx - r} ${cy + hh} A${r} ${e} 0 0 0 ${cx + r} ${cy + hh} Z`, fill: f, stroke: c, 'stroke-width': 2 }, g);
    sv('path', { d: `M${cx - r} ${cy + hh} A${r} ${e} 0 0 1 ${cx + r} ${cy + hh}`, fill: 'none', stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g);
    return g;
  },
  /** 多边形 */
  poly(par, pts, { f = '#E3EFFA', c = INK.sky, w = 3, dash, o } = {}) { return sv('polygon', { points: pts.map(p => p.join(',')).join(' '), fill: f, stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-dasharray': dash, opacity: o }, par.el || par); },
  /** 一行带分数的算式（SVG）：'3/8 + 1/8 = 1/2'、'2又1/3'、'[2 × 4]/[3 × 4]' 里的分数竖着排，其他照常写；a = 'middle' | 'start' | 'end'。返回 { g, w } */
  mline(par, x, y, str, { s = 30, c = INK.ink, a = 'middle', w: wt = 700 } = {}) {
    const g = sv('g', {}, par.el || par), fs = s * 0.8, parts = [], re = /(\d+)又(\d+)\/(\d+)|(\d+)\/(\d+)|\[([^\]]*)\]\/\[([^\]]*)\]/g; let m, last = 0;
    const cw = ch => /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? s : /[0-9]/.test(ch) ? s * 0.58 : ch === ' ' ? s * 0.3 : /[a-zA-Z]/.test(ch) ? s * 0.56 : /[+−×÷=<>≈]/.test(ch) ? s * 0.66 : s * 0.42;
    const tw = t => [...t].reduce((k, ch) => k + cw(ch), 0), fw = (n, d) => Math.max(String(n).length, String(d).length) * fs * 0.62 + 12;
    while ((m = re.exec(str))) { if (m.index > last) parts.push({ t: str.slice(last, m.index) }); parts.push(m[1] ? { W: m[1], n: m[2], d: m[3] } : m[4] ? { n: m[4], d: m[5] } : { n: m[6], d: m[7] }); last = re.lastIndex; }
    if (last < str.length) parts.push({ t: str.slice(last) });
    parts.forEach(p => { p.w = p.t !== undefined ? tw(p.t) : fw(p.n, p.d) + (p.W ? tw(p.W) + 3 : 0) + 4; });
    const W = parts.reduce((k, p) => k + p.w, 0); let cx = a === 'middle' ? x - W / 2 : a === 'end' ? x - W : x;
    for (const p of parts) {
      if (p.t !== undefined) { const e = sv('text', { x: cx, y, 'font-size': s, fill: c, 'text-anchor': 'start', 'dominant-baseline': 'central', 'font-weight': wt }, g); e.textContent = p.t.replace(/ /g, '\u00a0'); }
      else { let fx0 = cx + 2; if (p.W) { const e = sv('text', { x: cx, y, 'font-size': s, fill: c, 'text-anchor': 'start', 'dominant-baseline': 'central', 'font-weight': wt }, g); e.textContent = p.W; fx0 += tw(p.W) + 3; } D.ftext(g, fx0 + fw(p.n, p.d) / 2, y, p.n, p.d, { s: fs, c, wt }); }
      cx += p.w;
    }
    return { g, w: W };
  },
  /** 一行算式：一个字一个字出来（打字机） */
  async type(par, x, y, t, { s = 34, c = INK.ink, a = 'start', ms = 40 } = {}) {
    const e = D.text(par, x, y, '', { s, c, a });
    if (BD.fast) { e.textContent = t; return e; }
    for (let i = 1; i <= t.length; i++) { e.textContent = t.slice(0, i); await bwait(ms); }
    return e;
  }
});
/** 同样的画法直接出 SVG 字符串：HK.svg(宽, 高, s => { D.box3d(s, …) }) */
const HK = {
  svg(w, hh, fn, { width, cls = '', style = '' } = {}) {
    const s = sv('svg', { viewBox: `0 0 ${w} ${hh}`, width: width || w, class: cls, style: 'max-width:100%;height:auto;' + style });
    fn(s); return s.outerHTML;
  }
};
/** 2D 实验室框架：上面一排按钮，中间一块 SVG 画板，下面一行旁白 */
function lab2d(el, { w = 900, hh = 440, bg = '#FFFDF7' } = {}) {
  const tools = h('div', { class: 'row lab3d-tools' }), narr = h('div', { class: 'narr lab3d-narr' }), side = h('div', { class: 'lab2d-side' });
  const svg = sv('svg', { viewBox: `0 0 ${w} ${hh}`, class: 'lab2d-svg', style: `background:${bg}` });
  el.append(tools, h('div', { class: 'lab2d-wrap' }, svg, side), narr);
  const say = t => { narr.innerHTML = t; };
  const btn = (t, f, cls = 'btn sm') => { const b = h('button', { class: cls, onclick: f }, t); tools.append(b); return b; };
  /** 把鼠标/手指位置换成画板坐标 */
  const pt = e => { const r = svg.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) / r.width * w, (t.clientY - r.top) / r.height * hh]; };
  /** 拖动：onMove([x, y])；返回取消函数 */
  const drag = (target, onMove, onEnd) => {
    let on = false;
    const dn = e => { on = true; e.preventDefault(); onMove(pt(e), 'start'); }, mv = e => { if (on) { e.preventDefault(); onMove(pt(e), 'move'); } }, up = () => { if (on) { on = false; onEnd && onEnd(); } };
    target.addEventListener('pointerdown', dn); addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up);
    onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); });
  };
  const clear = () => { svg.innerHTML = ''; };
  return { svg, tools, narr, side, say, btn, pt, drag, clear, w, hh };
}

/* ---------- 出题用的小工具（各书共用） ---------- */
const TF = ['对', '错'];
/** 随机 len 位数；zeros 为真时中间、末尾多出现几个 0（读写大数最容易错在 0） */
function bigN(len, zeros = true) {
  let s = String(ri(1, 9));
  for (let i = 1; i < len; i++) s += zeros && Math.random() < 0.34 ? '0' : String(ri(0, 9));
  return Number(s);
}
/** 判断题题库：items = [[说法, 对不对, 讲解]]，每次抽一条 */
function tfSkill(id, unit, name, items) {
  skill(id, unit, name, () => { const [t, ok, ex] = rc(items); return { type: 'choice', q: '判断：' + t, a: ok ? '对' : '错', opts: TF, explain: ex }; });
}

/** 条形统计图（竖着的，静态 SVG 字符串）：items = [{t, v}]，每格 per，一共 rows 格；showVal 在柱子上写数 */
function barSVG(items, per, rows, { color = '#3D8FD1', unit = '', title = '', showVal = false } = {}) {
  const W = 380, H = 230, L = 52, B = 40, T = title ? 34 : 20, R = 12, gw = (W - L - R) / items.length, gh = (H - T - B) / rows;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="460" style="max-width:100%;height:auto;background:#FFFDF7;border-radius:12px">`;
  if (title) s += `<text x="${W / 2}" y="20" font-size="15" text-anchor="middle" fill="#2F2A33" font-weight="700">${title}</text>`;
  for (let j = 0; j <= rows; j++) {
    const y = H - B - j * gh;
    s += `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="${j ? '#D6DEE8' : '#2F2A33'}" stroke-width="${j ? 1 : 2}"/>`;
    if (j % (rows > 12 ? 2 : 1) === 0) s += `<text x="${L - 7}" y="${y + 4}" font-size="12" text-anchor="end" fill="#555">${j * per}</text>`;
  }
  s += `<line x1="${L}" y1="${T - 8}" x2="${L}" y2="${H - B}" stroke="#2F2A33" stroke-width="2"/>` + (unit ? `<text x="${L - 6}" y="${T - 12}" font-size="12" text-anchor="end" fill="#555">${unit}</text>` : '');
  items.forEach((it, i) => {
    const x = L + i * gw + gw * 0.2, w = gw * 0.6, hh = it.v / per * gh;
    s += `<rect x="${x}" y="${H - B - hh}" width="${w}" height="${hh}" fill="${it.c || color}" rx="2"/><text x="${x + w / 2}" y="${H - B + 17}" font-size="13" text-anchor="middle" fill="#2F2A33">${it.t}</text>`;
    if (showVal) s += `<text x="${x + w / 2}" y="${H - B - hh - 5}" font-size="13" text-anchor="middle" fill="${it.c || color}" font-weight="700">${it.v}</text>`;
  });
  return s + '</svg>';
}

/* ---------- 小数小工具（各书共用） ---------- */
/** 小数小工具：fx(数, 位数) 保留几位；ds(数) 去掉浮点误差、去掉末尾 0 的字符串；rdec(整数部分最大, 小数位数) 随机小数 */
const fx = (x, d = 6) => Number(Number(x).toFixed(d));
const ds = x => String(fx(x, 8));
const rdec = (imax, dp, imin = 0) => { for (;;) { const v = fx(ri(imin, imax) + ri(1, 10 ** dp - 1) / 10 ** dp, dp); if (String(v).split('.')[1]?.length === dp) return v; } };
/** 小数读法：41.47 → 四十一点四七 */
/** 精确的四舍五入：N 表示 N / 10^s 这个数，保留 keep 位小数，返回字符串（末尾的 0 保留） */
function roundStr(N, s, keep) { const cut = s - keep; let q = cut > 0 ? Math.floor(N / 10 ** cut) : N * 10 ** -cut; if (cut > 0 && Math.floor((N % 10 ** cut) / 10 ** (cut - 1)) >= 5) q++; const str = String(q).padStart(keep + 1, '0'); return keep ? str.slice(0, -keep) + '.' + str.slice(-keep) : str; }
function cnDec(s) { s = String(s); const [a, b] = s.split('.'); return cnNum(+a) + (b !== undefined ? '点' + b.split('').map(d => '零一二三四五六七八九'[+d]).join('') : ''); }

/** 小数加减：用整数（百分之一、千分之一）来算，不会有浮点误差 */
const dadd = (...xs) => { const k = 1000; return xs.reduce((s, x) => s + Math.round(x * k), 0) / k; };

/** 小数乘法：按整数乘再点小数点，避免浮点误差 */
const dpl = x => (ds(x).split('.')[1] || '').length;
const dmul = (a, b) => fx(Math.round(a * 10 ** dpl(a)) * Math.round(b * 10 ** dpl(b)) / 10 ** (dpl(a) + dpl(b)), 10);

/* ---------- 实验室小工具（各书共用）：按钮、说明、在 SVG 画板上按住拖动 ---------- */
/* ---------- 因数、倍数、分数（五、六年级共用） ---------- */
const factors = n => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const isPrime = n => n > 1 && factors(n).length === 2;
const lcmN = (a, b) => a / gcdN(a, b) * b;
/** 分数字符串（约成最简；整数就写整数）：fstr(6, 8) → '3/4' */
const fstr = (n, d) => { const g = gcdN(n, d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
/** 假分数 → 带分数字符串（已约分）：mstr(17, 5) → '3又2/5' */
const mstr = (n, d) => { const g = gcdN(n, d) || 1; n /= g; d /= g; const w = Math.floor(n / d), r = n % d; return !r ? String(w) : w ? `${w}又${r}/${d}` : `${r}/${d}`; };
/** 题目里显示分数字符串：'3/4' → 竖排分数 */
const FS = s => frS(s);
/** π 取 3.14：pi(x) = 3.14 × x，去掉浮点误差（六年级上、下册共用） */
const PI = 3.14, pi = x => fx(PI * x, 4);
const KF = ['/', '又'];          // 分数题统一出这两个键，不泄露答案的样子
const LB = (t, f, cls = 'btn sm') => h('button', { class: cls, onclick: f }, t);
const LNOTE = (...lines) => h('div', { class: 'muted', style: { fontSize: '16px', lineHeight: '1.7', padding: '8px' } }, ...lines.flatMap((l, i) => i ? [h('br'), l] : [h('b', null, l)]));
function press4(L, onMove, hit) {
  let on = false; const mv = e => { if (on) { e.preventDefault(); onMove(L.pt(e), 'move'); } }, up = () => { if (on) { on = false; onMove(null, 'end'); } };
  L.svg.addEventListener('pointerdown', e => { const p = L.pt(e); if (!hit || hit(p)) { on = true; e.preventDefault(); onMove(p, 'start'); } });
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up);
  onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); });
}

