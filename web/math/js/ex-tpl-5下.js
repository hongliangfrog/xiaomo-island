'use strict';
/* ============ 五年级下册：例题讲解模板（第 1～3 单元的画图工具 + 分数黑板）
   黑板 T5x_board：和 T4x_board 一样，但每一行都用 D.mline 写，'3/4'、'2又1/3' 会竖着排成分数。 ============ */
function T5x_board(o) {
  const dy0 = o.dy || 52;
  const steps = o.steps.map(st => !st.lines ? st : Object.assign({}, st, { lines: undefined, draw: async sc => {
    if (st.draw) await st.draw(sc);
    for (const ln of st.lines) { const L = typeof ln === 'string' ? { t: ln } : ln, s = L.s || 30, isF = /\d\/\d|\]\/\[/.test(L.t), g = G5(sc);
      if (isF && !sc.lastF) sc.y += s * 0.25;
      D.mline(g, L.x ?? 480, sc.y, L.t, { s, c: L.c || INK.ink, a: L.a || 'middle' }); await g.pop(260);
      sc.y += L.dy ?? (isF ? Math.max(dy0, s * 1.9) : dy0); sc.lastF = isF; } } }));
  return T4x_board(Object.assign({}, o, { steps }));
}
/** "试一试"：从本领出题 */
const TRYX = (sid, extra) => TRY5(sid, extra);

/* ───────────── 第 2 单元：百数表、韦恩图、方块 ───────────── */
/** 百数表（10 × 10）：from = 0 或 1；style(v) → { f 底色, c 字色, box 蓝框, ring 红圈, cross 划掉 } */
function H5x_hund(g, x, y, S, from, style = () => ({})) {
  const P = v => [x + ((v - from) % 10) * S + S / 2, y + Math.floor((v - from) / 10) * S + S / 2];
  for (let v = from; v < from + 100; v++) { const [cx, cy] = P(v), st = style(v) || {};
    D.rect(g, cx - S / 2 + 1, cy - S / 2 + 1, S - 2, S - 2, { f: st.f || '#fff', s: '#c9d6e3', sw: 1, r: 3 });
    if (st.box) D.rect(g, cx - S / 2 + 4, cy - S / 2 + 4, S - 8, S - 8, { f: 'none', s: INK.sky, sw: 2.5, r: 3 });
    if (st.ring) D.circ(g, cx, cy, S / 2 - 4, { f: 'none', s: INK.red, sw: 2.5 });
    D.text(g, cx, cy, v, { s: S * 0.42, w: 600, c: st.c || (st.cross ? '#bbb' : INK.ink) });
    if (st.cross) D.line(g, cx - S / 2 + 6, cy + S / 2 - 6, cx + S / 2 - 6, cy - S / 2 + 6, { c: INK.red, w: 2 }); }
  return P;
}
/** 两个集合圈（韦恩图）：A 独有的、公有的、B 独有的 */
function H5x_venn(g, cx, cy, la, lb, A, both, B, { rx = 175, ry = 105, gap = 110, s = 22, bothLabel } = {}) {
  D.path(g, `M${cx - gap - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`, { f: 'rgba(61,143,209,.12)', c: INK.sky, w: 3 });
  D.path(g, `M${cx + gap - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`, { f: 'rgba(242,177,53,.14)', c: INK.gold, w: 3 });
  D.text(g, cx - gap - rx * 0.55, cy - ry - 18, la, { s: 20, w: 700, c: '#1f6aa3' }); D.text(g, cx + gap + rx * 0.55, cy - ry - 18, lb, { s: 20, w: 700, c: '#a8680c' });
  const col = (arr, x0, c) => arr.forEach((t, i) => D.text(g, x0, cy - (arr.length - 1) * s * 0.65 + i * s * 1.3, t, { s, w: 700, c }));
  col(A, cx - gap - rx * 0.5, INK.ink); col(both, cx, INK.red); col(B, cx + gap + rx * 0.5, INK.ink);
  if (bothLabel) D.text(g, cx, cy + ry + 22, bothLabel, { s: 18, w: 700, c: INK.red });
}
/** 小方块摆数：一个方块一个格，两个一组（看奇数、偶数） */
function H5x_pairs(g, x, y, n, c, S = 26) { for (let i = 0; i < n; i++) D.rect(g, x + Math.floor(i / 2) * (S + 4), y + (i % 2) * (S + 4), S, S, { f: c, s: '#555', sw: 1.2, r: 4 }); return Math.ceil(n / 2) * (S + 4); }

/* ───────────── 第 3 单元：长方体、小正方体、量杯 ───────────── */
/** 长方体（带长宽高标注）；返回 D.box3d 的结果 */
function H5x_box(g, x, y, l, w, hh, s, { u = '', cube = false, lab = true } = {}) {
  const b = D.box3d(g, x, y, l, w, hh, { s, f: cube ? '#FFE1C4' : '#DCEBFA', top: cube ? '#FFF0DF' : '#EEF5FC', side: cube ? '#F6C89A' : '#BFD8F0' }), P = b.pts;
  if (lab) { D.text(g, (P.A[0] + P.B[0]) / 2, P.A[1] + 22, `${l}${u}`, { s: 20, w: 700 }); D.text(g, (P.B[0] + P.G[0]) / 2 + 14, (P.B[1] + P.G[1]) / 2 + 10, `${w}${u}`, { s: 20, w: 700, a: 'start' }); D.text(g, P.A[0] - 10, (P.A[1] + P.D[1]) / 2, `${hh}${u}`, { s: 20, w: 700, a: 'end' }); }
  return b;
}
/** 一个小正方体（斜着看）：左下前角在 (x, y)，边长 s */
function H5x_cube(g, x, y, s, c = ['#F6B96B', '#FFD08A', '#E8A35A']) { const d = s * 0.5; D.poly(g, [[x, y], [x + s, y], [x + s, y - s], [x, y - s]], { f: c[0], c: '#5b4a2b', w: 1.2 }); D.poly(g, [[x, y - s], [x + d, y - s - d], [x + s + d, y - s - d], [x + s, y - s]], { f: c[1], c: '#5b4a2b', w: 1.2 }); D.poly(g, [[x + s, y], [x + s + d, y - d], [x + s + d, y - s - d], [x + s, y - s]], { f: c[2], c: '#5b4a2b', w: 1.2 }); }
const LAYC = [['#F6B96B', '#FFD08A', '#E8A35A'], ['#9CC8EE', '#C8E2F7', '#79AEDD'], ['#A8DCC5', '#CDEBD9', '#7FC4A6'], ['#F7B2A8', '#FBD3CC', '#E58C80'], ['#C9B6EC', '#E2D7F6', '#A993DB']];
/** 用小正方体摆长方体：从后往前、从下往上画；layers = 画几层 */
function H5x_stack(g, x, y, l, w, hh, s, layers = hh) { for (let z = 0; z < layers; z++) for (let j = w - 1; j >= 0; j--) for (let i = 0; i < l; i++) H5x_cube(g, x + i * s + j * s * 0.5, y - z * s - j * s * 0.5, s, LAYC[z % 5]); }
/** 量杯：底在 (x, y)，宽 w，高 hh 表示 cap 毫升；返回 set(毫升) 改水位 */
function H5x_beaker(g, x, y, w, hh, cap = 500, ml = 250) {
  const lvl = v => y - v / cap * hh, water = D.rect(g, x + 3, lvl(ml), w - 6, y - lvl(ml), { f: 'rgba(90,169,230,.55)', s: 'none', r: 2 });
  D.path(g, `M${x} ${y - hh - 20} L${x} ${y} L${x + w} ${y} L${x + w} ${y - hh - 20}`, { c: '#7aa7c9', w: 3 });
  for (let v = 50; v <= cap; v += 50) { const yy = lvl(v); D.line(g, x, yy, x + (v % 100 ? 14 : 24), yy, { c: '#1f4f80', w: 2 }); if (v % 100 === 0) D.text(g, x + 30, yy, v, { s: 14, w: 700, c: '#1f4f80', a: 'start' }); }
  D.text(g, x + w / 2, y - hh - 34, 'mL', { s: 14, w: 700, c: '#1f4f80' });
  return { set: v => { water.setAttribute('y', lvl(v)); water.setAttribute('height', y - lvl(v)); }, lvl };
}

/* ───────────── 第 4、6 单元：分数图 ───────────── */
/** 一排分数圆：每个圆平均分 d 份，一共涂 n 份（可以超过 1 个圆） */
function H5x_pies(g, x, y, r, n, d, { f = INK.gold, gap = 18 } = {}) { const k = Math.max(1, Math.ceil(n / d)); for (let i = 0; i < k; i++) D.fpie(g, x + r + i * (2 * r + gap), y, r, Math.min(d, n - i * d), d, { f }); return k * (2 * r + gap) - gap; }

/* ───────────── 第 5 单元：钟面、方格 ───────────── */
/** 钟面：返回 hand(角度°, 颜色, 虚线) 画指针 */
function H5x_dial(g, cx, cy, R) {
  D.circ(g, cx, cy, R, { f: '#fff', s: '#555', sw: 4 });
  for (let k = 1; k <= 12; k++) { const t = k * Math.PI / 6; D.text(g, cx + (R - 24) * Math.sin(t), cy - (R - 24) * Math.cos(t), k, { s: R * 0.17, w: 700 }); }
  for (let k = 0; k < 60; k++) { const t = k * Math.PI / 30, a = k % 5 ? 8 : 14; D.line(g, cx + (R - 4) * Math.sin(t), cy - (R - 4) * Math.cos(t), cx + (R - a) * Math.sin(t), cy - (R - a) * Math.cos(t), { c: '#999', w: k % 5 ? 1 : 2 }); }
  return (deg, c = INK.red, dash, w = 5) => { const t = deg * Math.PI / 180; const l = D.line(g, cx, cy, cx + (R - 46) * Math.sin(t), cy - (R - 46) * Math.cos(t), { c, w, dash }); D.circ(g, cx, cy, 6, { f: INK.ink, s: 'none' }); return l; };
}
/** 扇形箭头（表示旋转方向和角度）：从 a0 到 a1（度，顺时针为正，0 = 12 点方向） */
function H5x_turn(g, cx, cy, r, a0, a1, c = INK.red) {
  const P = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)], [x0, y0] = P(a0), [x1, y1] = P(a1), big = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 1 : 0;
  D.path(g, `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${big} ${sw} ${x1} ${y1} Z`, { f: 'rgba(224,90,71,.16)', c: 'none', w: 0 });
  D.path(g, `M${x0} ${y0} A${r} ${r} 0 ${big} ${sw} ${x1} ${y1}`, { c, w: 3 }); const ang = (a1 + (a1 > a0 ? -8 : 8)) * Math.PI / 180, [ax, ay] = [cx + r * Math.sin(ang), cy - r * Math.cos(ang)];
  D.path(g, `M${ax - 7} ${ay - 7} L${x1} ${y1} L${ax + 7} ${ay + 5}`, { c, w: 3 });
}

/* ───────────── 第 7 单元：统计图 ───────────── */
/** 在黑板上画统计图：kind = 'line' | 'bar'；series = [{ v, c, name }]；返回 { X(i), Y(v), drawLine(k, ms) } */
function H5x_chart(g, x, y, W, H, labels, series, { per, lo = 0, max, unit = '', title = '', kind = 'line', ls = 13 } = {}) {
  const top = max || Math.ceil(Math.max(...series.flatMap(s => s.v)) / per) * per, rows = Math.round((top - lo) / per), gw = W / labels.length, X = i => x + (i + 0.5) * gw, Y = v => y + H - (v - lo) / (top - lo) * H;
  if (title) D.text(g, x + W / 2, y - 28, title, { s: 17, w: 700 });
  for (let j = 0; j <= rows; j++) { const yy = y + H - j * H / rows; D.line(g, x, yy, x + W, yy, { c: j ? '#e3e8ee' : '#555', w: j ? 1 : 2 }); D.text(g, x - 6, yy, lo + j * per, { s: 12, a: 'end', c: '#555' }); }
  D.line(g, x, y + H, x, y - 8, { c: '#555', w: 2 }); D.text(g, x - 4, y - 16, unit, { s: 12, a: 'end', c: '#555' });
  labels.forEach((t, i) => { if (labels.length <= 12 || i % 2 === 0) D.text(g, X(i), y + H + 14, t, { s: ls, c: '#333' }); });
  if (kind === 'bar') series[0].v.forEach((v, i) => D.rect(g, X(i) - gw * 0.32, Y(v), gw * 0.64, y + H - Y(v), { f: '#7FC6E6', s: 'none', r: 1 }));
  const drawLine = async (k, ms = 1200) => { const s = series[k], P = s.v.map((v, i) => [X(i), Y(v)]); const p = D.path(g, 'M' + P.map(q => q.map(n => n.toFixed(1)).join(' ')).join(' L'), { c: s.c || INK.sky, w: 3 }); P.forEach(q => D.circ(g, q[0], q[1], 3.5, { f: s.c || INK.sky, s: '#fff', sw: 1 })); await D.draw(p, ms); };
  if (series.length > 1) series.forEach((s, k) => { D.line(g, x + W - 150, y + 6 + k * 20, x + W - 126, y + 6 + k * 20, { c: s.c, w: 3 }); D.text(g, x + W - 120, y + 6 + k * 20, s.name, { s: 13, a: 'start', c: s.c, w: 700 }); });
  return { X, Y, drawLine };
}

/** 分数题的"试一试"：填空题变成选择题，选项是竖排分数（干扰项：分子或分母差 1、分子分母颠倒；大小相等的不要） */
function TRYF(sid) {
  return () => {
    const p = SK[sid].gen(), pic = typeof p.pic === 'string' ? p.pic + '<br>' : '';
    if (p.type === 'choice') return { q: pic + p.q, a: p.a, opts: p.opts, explain: p.explain };
    const a = String([].concat(p.a)[0]), r = ratV(a), mixed = /又/.test(a);
    let alts;
    if (r && /\//.test(a)) { const [n, d] = r; alts = [fstr(n + 1, d), fstr(n, d + 1), fstr(d, n), fstr(Math.max(1, n - 1), d), fstr(n + d, d)].map(x => mixed ? mstr(...ratV(x)) : x); }
    else { const v = +a; alts = [v + 1, v - 1, v * 2, v + 10, v / 10].filter(x => x >= 0).map(ds); }
    const opts = shuffle(uniq([a, ...alts.filter(x => x !== a && ratV(x) && !ratEq(ratV(x), r))]).slice(0, 4)).map(FS);
    return { q: pic + p.q.replace(/⟦⟧/, '（ ）').replace(/⟦⟧/g, '…'), a: FS(a), opts, explain: p.explain };
  };
}
/** 分数条：画在 (x, y)，宽 W，平均分 d 份，涂 n 份；右边写分数 */
function H5x_fbar(g, x, y, W, n, d, { f = INK.gold, hh = 40, lab = true, s = 26 } = {}) { D.fbar(g, x, y, W, hh, n, d, { f }); if (lab) D.mline(g, x + W + 50, y + hh / 2, `${n}/${d}`, { s, c: INK.ink }); }
