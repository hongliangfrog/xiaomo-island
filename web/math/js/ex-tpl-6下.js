'use strict';
/* ============ 六年级下册：例题讲解的画图工具（黑板用五下的 T5x_board，分数用 D.mline 竖排） ============ */

/** "试一试"：答案可能是负数（选项里有相反数） */
function TRYN(sid) {
  return () => {
    const p = SK[sid].gen(), pic = typeof p.pic === 'string' ? p.pic + '<br>' : '';
    if (p.type === 'choice') return { q: pic + p.q, a: p.a, opts: p.opts, explain: p.explain };
    const v = +[].concat(p.a)[0], A = ds(v), alts = shuffle([-v, v + 1, v - 1, v + 2, v - 2, v * 10].map(ds).filter(x => x !== A));
    const show = x => String(x).replace(/^-/, '−'), opts = shuffle(uniq([A, ...alts]).slice(0, 4)).map(show);
    return { q: pic + p.q.replace(/⟦⟧/, '（ ）').replace(/⟦⟧/g, '…'), a: show(A), opts, explain: p.explain };
  };
}
/** "试一试"：答案是比（比例尺） */
function TRYR(sid) {
  return () => {
    const p = SK[sid].gen(); if (p.type === 'choice') return { q: p.q, a: p.a, opts: p.opts, explain: p.explain };
    if (!/:/.test(String(p.a[0]))) return TRYF(sid)();
    const [x, y] = String(p.a[0]).split(':').map(Number), f = (a, b) => `${a} : ${b}`, A = f(x, y);
    const alts = x === 1 ? [f(1, y * 10), f(1, y / 10), f(y, 1)] : [f(1, x), f(x * 10, 1), f(x / 2, 1)];
    return { q: p.q.replace(/⟦⟧/, '（ ）'), a: A, opts: shuffle(uniq([A, ...alts.filter(s => !/\./.test(s))])), explain: p.explain };
  };
}
/** 温度计：顶端在 (x, y)，高 H，温度 t（刻度 lo～hi，每格 2 ℃） */
function H7_thermo(g, x, y, H, t, { lo = -10, hi = 10, lab = true, step = 2 } = {}) {
  const Y = v => y + 10 + (hi - v) / (hi - lo) * (H - 20);
  D.rect(g, x - 10, y, 20, H + 6, { f: '#fff', s: '#888', sw: 2, r: 10 }); D.circ(g, x, y + H + 18, 18, { f: INK.red, s: '#888', sw: 2 });
  const liq = D.rect(g, x - 5, Y(t), 10, y + H + 18 - Y(t), { f: INK.red, s: 'none', r: 0 });
  for (let v = lo; v <= hi; v += step) { const big = v % 10 === 0 || v === 0; D.line(g, x + 12, Y(v), x + (big ? 26 : 19), Y(v), { c: '#555', w: big ? 2 : 1 }); if (lab && (v % (step * 5) === 0 || v === 0)) D.text(g, x + 44, Y(v), ng(v), { s: 14, w: 700, c: v < 0 ? INK.sky : v > 0 ? INK.red : INK.ink }); }
  return { Y, liq };
}
/** 表格：rows = [[…], […]]，第一行（或第一列）是表头；cw 每列宽（数或数组） */
function H7_table(g, x, y, rows, { cw = 90, ch = 40, s = 18, headCol = true, hl = [] } = {}) {
  const W = i => Array.isArray(cw) ? cw[i] : cw, X = i => x + rows[0].slice(0, i).reduce((a, _, k) => a + W(k), 0);
  rows.forEach((r, j) => r.forEach((t, i) => { const head = j === 0 || (headCol && i === 0), h1 = hl.some(([a, b]) => a === j && b === i);
    D.rect(g, X(i), y + j * ch, W(i), ch, { f: h1 ? '#FCE3DF' : head ? '#EAF4FC' : '#fff', s: '#8fb3d1', sw: 1.5, r: 0 }); D.text(g, X(i) + W(i) / 2, y + j * ch + ch / 2, t, { s, w: head ? 700 : 600, c: h1 ? INK.red : INK.ink }); }));
  return { X: i => X(i) + W(i) / 2, Y: j => y + j * ch + ch / 2 };
}
/** 圆柱（标底面、侧面、高）：底面中心 (cx, cy) 是上底面 */
function H7_cyl(g, cx, cy, r, hh, { rl = '', hl = '', d = false, f = '#CFE6F7', c = INK.sky } = {}) {
  D.cyl(g, cx, cy, r, hh, { f, c }); D.circ(g, cx, cy, 3, { f: INK.ink, s: 'none' });
  if (rl) { if (d) D.line(g, cx - r, cy, cx + r, cy, { c: INK.red, w: 3 }); else D.line(g, cx, cy, cx + r, cy, { c: INK.red, w: 3 }); D.text(g, d ? cx : cx + r / 2, cy - r * 0.28 - 16, rl, { s: 18, w: 700, c: INK.red }); }
  if (hl) { D.line(g, cx + r + 16, cy, cx + r + 16, cy + hh, { c: INK.jade, w: 2.5, dash: '5 4' }); D.text(g, cx + r + 26, cy + hh / 2, hl, { s: 18, w: 700, c: INK.jade, a: 'start' }); }
}
/** 圆锥：顶点 (cx, cy) */
function H7_cone(g, cx, cy, r, hh, { rl = '', hl = '', f = '#F6D7DF', c = INK.plum } = {}) {
  D.cone(g, cx, cy, r, hh, { f, c }); D.circ(g, cx, cy + hh, 3, { f: INK.ink, s: 'none' });
  if (hl) { D.line(g, cx, cy, cx, cy + hh, { c: INK.jade, w: 2.5, dash: '5 4' }); D.text(g, cx - 10, cy + hh * 0.55, hl, { s: 18, w: 700, c: INK.jade, a: 'end' }); }
  if (rl) { D.line(g, cx, cy + hh, cx + r, cy + hh, { c: INK.red, w: 3 }); D.text(g, cx + r / 2, cy + hh + r * 0.28 + 18, rl, { s: 18, w: 700, c: INK.red }); }
}
/** 圆柱侧面展开图：长方形 W × H，上下各一个底面圆 */
function H7_net(g, x, y, W, hh, r, { lw = '', lh = '' } = {}) {
  D.rect(g, x, y, W, hh, { f: '#FBE3C8', s: '#a8743c', sw: 2.5, r: 0 }); D.circ(g, x + r, y - r, r, { f: '#E3F1FB', s: INK.sky, sw: 2.5 }); D.circ(g, x + r, y + hh + r, r, { f: '#E3F1FB', s: INK.sky, sw: 2.5 });
  if (lw) D.text(g, x + W / 2 + r, y + hh + 22, lw, { s: 17, w: 700, c: INK.red }); if (lh) D.text(g, x + W + 12, y + hh / 2, lh, { s: 17, w: 700, c: INK.jade, a: 'start' });
}
/** 小人（圆头 + 身子），名字写在头上 */
function H7_kid(g, x, y, name, c) { D.circ(g, x, y - 30, 11, { f: '#F6D2B0', s: '#8a5a2b', sw: 1.5 }); D.rect(g, x - 10, y - 18, 20, 26, { f: c, s: 'none', r: 6 }); D.line(g, x - 5, y + 8, x - 7, y + 22, { c: '#555', w: 3 }); D.line(g, x + 5, y + 8, x + 7, y + 22, { c: '#555', w: 3 }); D.text(g, x, y - 54, name, { s: 15, w: 700, c }); }
/** 树 */
function H7_tree(g, x, y) { D.rect(g, x - 6, y - 60, 12, 60, { f: '#8B5A2B', s: 'none', r: 3 }); D.circ(g, x, y - 80, 30, { f: '#5DAA55', s: '#3E8A3A', sw: 2 }); D.circ(g, x - 22, y - 62, 18, { f: '#6BBF60', s: 'none' }); D.circ(g, x + 22, y - 64, 18, { f: '#6BBF60', s: 'none' }); }
/** 笔筒（底边中点 (cx, y)），里面插 n 支铅笔 */
function H7_cup(g, cx, y, n, { c = '#8E6BCF', lab = true, w = 80 } = {}) {
  const COL = ['#E05A47', '#3D8FD1', '#F2B135', '#2FA58A'], per = w >= 80 ? 5 : 4, gap = (w - 16) / per;
  for (let j = 0; j < n; j++) { const px = cx - w / 2 + 6 + (j % per) * gap, ph = 92 - Math.floor(j / per) * 8; D.rect(g, px, y - 22 - ph, 8, ph, { f: COL[j % 4], s: '#555', sw: 1, r: 2 }); D.path(g, `M${px} ${y - 22 - ph} L${px + 4} ${y - 34 - ph} L${px + 8} ${y - 22 - ph} Z`, { f: '#F6D7A8', c: '#555', w: 1 }); }
  D.rect(g, cx - w / 2, y - 70, w, 70, { f: c, s: '#5b4590', sw: 2, r: 8, o: 0.88 }); if (lab) D.text(g, cx, y - 34, n, { s: 24, w: 700, c: '#fff' });
}
/** 方格纸上的多边形：格子左下角 (x, y)，每格 S；pts 是格点 */
const H7_gpts = (x, y, S, pts) => pts.map(([i, j]) => [x + i * S, y - j * S]);
