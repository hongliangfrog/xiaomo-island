'use strict';
/* ============ 六年级上册：例题讲解的画图工具（黑板用五下的 T5x_board，分数用 D.mline 竖排） ============ */

/** 分数乘法面积图：边长 S 的正方形看作 1；先涂 a（竖着分），再涂其中的 b（横着分）。返回 { show(step) } */
function H6_area(g, x, y, S, a, b) {
  D.rect(g, x, y, S, S, { f: '#fff', s: '#555', sw: 2, r: 0 });
  const A = D.rect(g, x, y, S * a[0] / a[1], S, { f: 'rgba(61,143,209,.35)', s: 'none', r: 0, o: 0 }), B = D.rect(g, x, y + S * (1 - b[0] / b[1]), S * a[0] / a[1], S * b[0] / b[1], { f: 'rgba(224,90,71,.6)', s: 'none', r: 0, o: 0 });
  for (let i = 1; i < a[1]; i++) D.line(g, x + S * i / a[1], y, x + S * i / a[1], y + S, { c: '#555', w: 1.5 });
  const hl = []; for (let j = 1; j < b[1]; j++) hl.push(D.line(g, x, y + S * j / b[1], x + S * a[0] / a[1], y + S * j / b[1], { c: '#555', w: 1.5, dash: '5 4' }));
  hl.forEach(l => l.setAttribute('opacity', 0));
  return { show(k) { if (k >= 1) A.setAttribute('opacity', 1); if (k >= 2) { B.setAttribute('opacity', 1); hl.forEach(l => l.setAttribute('opacity', 1)); } } };
}
/** 一排同样的东西（水桶、蛋糕……）：draw(g, x, y) 画一个 */
function H6_row(g, x, y, n, gap, draw) { for (let i = 0; i < n; i++) draw(g, x + i * gap, y); }
/** 水桶（画在 (x, y) 底边中点），fill = 装了几分之几 */
function H6_jug(g, x, y, fill = 1) { D.path(g, `M${x - 30} ${y} L${x - 34} ${y - 90} Q${x} ${y - 100} ${x + 34} ${y - 90} L${x + 30} ${y} Z`, { f: '#EAF4FC', c: '#5b8fb5', w: 2.5 }); if (fill > 0) D.path(g, `M${x - 30} ${y} L${x - 30 - 4 * fill} ${y - 88 * fill} L${x + 30 + 4 * fill} ${y - 88 * fill} L${x + 30} ${y} Z`, { f: '#7FC0EE', c: 'none', w: 0, o: 0.85 }); D.rect(g, x - 12, y - 112, 24, 14, { f: '#3D8FD1', s: 'none', r: 4 }); }
/** 方向图：中心 (cx, cy)，返回 P(方位角°, 长度px) 和 ray(…) 画射线 */
function H6_compass(g, cx, cy, L = 180) {
  D.line(g, cx, cy - L, cx, cy + L, { c: '#888', w: 2 }); D.line(g, cx - L, cy, cx + L, cy, { c: '#888', w: 2 });
  [['北', cx, cy - L - 14], ['南', cx, cy + L + 14], ['西', cx - L - 16, cy], ['东', cx + L + 16, cy]].forEach(([t, x, y]) => D.text(g, x, y, t, { s: 18, w: 700 }));
  const P = (b, r) => [cx + r * Math.sin(b * Math.PI / 180), cy - r * Math.cos(b * Math.PI / 180)];
  const ray = (par, b, r, { c = INK.red, lab = '', w = 3, dash } = {}) => { const [x, y] = P(b, r); D.line(par, cx, cy, x, y, { c, w, dash }); D.circ(par, x, y, 6, { f: c, s: '#fff', sw: 2 }); if (lab) D.text(par, x + (x >= cx ? 12 : -12), y - 12, lab, { s: 18, w: 700, c, a: x >= cx ? 'start' : 'end' }); return [x, y]; };
  /** 角弧：从主方向 from（度）量到 b */
  const ang = (par, from, b, r = 52, t = '') => { const [x0, y0] = P(from, r), [x1, y1] = P(b, r); D.path(par, `M${x0} ${y0} A${r} ${r} 0 0 ${b > from ? 1 : 0} ${x1} ${y1}`, { c: INK.red, w: 2.5 }); if (t) { const [tx, ty] = P((from + b) / 2, r + 20); D.text(par, tx, ty, t, { s: 16, w: 700, c: INK.red }); } };
  return { P, ray, ang };
}
/** 扇形统计图（在黑板上画）：items = [[名称, 百分比]] */
function H6_pie(g, cx, cy, R, items, { lab = true } = {}) {
  let a = -Math.PI / 2;
  items.forEach(([t, p], k) => { const b = a + p / 100 * 2 * Math.PI, m = (a + b) / 2; D.path(g, `M${cx} ${cy} L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)} Z`, { f: PIEC[k % 6], c: '#fff', w: 2 }); if (lab) { D.text(g, cx + R * 0.62 * Math.cos(m), cy + R * 0.62 * Math.sin(m) - 9, t, { s: 14, w: 700, c: '#fff' }); D.text(g, cx + R * 0.62 * Math.cos(m), cy + R * 0.62 * Math.sin(m) + 9, `${p}%`, { s: 14, w: 700, c: '#fff' }); } a = b; });
}
/** 圆（标圆心、半径或直径） */
function H6_circle(g, cx, cy, R, { r = '', d = '', f = 'rgba(61,143,209,.12)' } = {}) {
  D.circ(g, cx, cy, R, { f, s: INK.sky, sw: 3 }); D.circ(g, cx, cy, 4, { f: INK.ink, s: 'none' }); D.text(g, cx - 10, cy + 16, 'O', { s: 16, w: 700 });
  if (r) { const a = 35 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a); D.line(g, cx, cy, cx + R * ca, cy - R * sa, { c: INK.red, w: 3 }); D.text(g, cx + R / 2 * ca - 20 * sa, cy - R / 2 * sa - 20 * ca, r, { s: 18, w: 700, c: INK.red }); }
  if (d) { D.line(g, cx - R, cy, cx + R, cy, { c: INK.jade, w: 3 }); D.text(g, cx - R / 2, cy + 22, d, { s: 18, w: 700, c: INK.jade }); }
}
/** 百格图：涂 n 格 */
function H6_hundred(g, x, y, S, n, c = INK.red) { for (let k = 0; k < 100; k++) D.rect(g, x + (k % 10) * S, y + Math.floor(k / 10) * S, S - 2, S - 2, { f: k < n ? c : '#fff', s: '#c9d6e3', sw: 1, r: 2 }); }
