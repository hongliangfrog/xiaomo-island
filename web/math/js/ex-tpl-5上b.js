'use strict';
/* ============ 五年级上册：例题讲解模板 · 第 5～7 单元（简易方程、多边形的面积、植树问题） ============ */

/** 右边一栏的"板书"：可以整栏擦掉重写（NT.clear） */
const NT = {
  async add(sc, ts, o = {}) {
    if (!sc.nt || !sc.nt.el.isConnected) { sc.nt = D.g(0, 0, 'main'); sc.m.el.append(sc.nt.el); sc.ny = o.y ?? 110; }
    if (o.y !== undefined) sc.ny = o.y;
    for (const t0 of ts) { const t = typeof t0 === 'string' ? { t: t0 } : t0, g = D.g(0, 0, 'main', 0); sc.nt.el.append(g.el); D.text(g, t.x ?? o.x ?? 745, sc.ny, t.t, { s: t.s || o.s || 28, w: 700, c: t.c || INK.ink }); await g.pop(240); sc.ny += t.dy ?? o.dy ?? 48; }
  },
  clear(sc, y = 110) { if (sc.nt) sc.nt.el.innerHTML = ''; sc.ny = y; }
};

/* ───────────── 第 5 单元 简易方程：天平 ───────────── */
/** 天平（画在左半边）：B.set(边, 物品, 要弹出的下标)、B.mark、B.drop、B.tilt。物品：'x' 是一个方块（未知数），数字是砝码 */
function H5balance(sc, { px = 280, py = 150, arm = 160, panY = 280 } = {}) {
  const st = D.g(0, 0, 'main'); sc.m.el.append(st.el);
  D.path(st, `M${px} ${py} L${px - 40} ${panY + 80} L${px + 40} ${panY + 80} Z`, { f: '#D9B97E', c: '#7a5a2b', w: 3 });
  D.rect(st, px - 120, panY + 80, 240, 16, { f: '#B8935A', s: '#7a5a2b', sw: 3, r: 6 });
  const beam = D.g(px, py, 'main'); sc.m.el.append(beam.el);
  D.rect(beam, -arm - 12, -7, 2 * arm + 24, 14, { f: '#9a7436', s: '#5b4220', sw: 2, r: 7 }); D.circ(beam, 0, 0, 11, { f: INK.gold, s: '#5b4220', sw: 2.5 });
  const pans = [-1, 1].map(sg => { const g = D.g(0, 0, 'main'), x = px + sg * arm; sc.m.el.append(g.el); D.line(g, x, py, x - 86, panY, { c: '#7a5a2b', w: 2 }); D.line(g, x, py, x + 86, panY, { c: '#7a5a2b', w: 2 }); D.path(g, `M${x - 104} ${panY} Q${x} ${panY + 44} ${x + 104} ${panY} Z`, { f: '#EBD7AE', c: '#7a5a2b', w: 3 }); return { g, x, items: [], els: [] }; });
  const W = it => it === 'x' ? 42 : 26 + 11 * String(it).length;
  /* 每个物品是一个以"盘面中点"为原点的小组，弹出、拿走都绕着它自己 */
  const draw1 = (side, it, x) => { const g = D.g(x, panY - 2, 'main', 1); pans[side].g.el.append(g.el);
    if (it === 'x') { D.rect(g, -21, -42, 42, 42, { f: '#9CC8EE', s: '#2d5f8f', sw: 2.5, r: 6 }); D.text(g, 0, -21, 'x', { s: 26, w: 700, c: '#1f4f80', f: 'Georgia, serif' }); }
    else { const w = W(it); D.path(g, `M${-w / 2} 0 L${w / 2} 0 L${w / 2 - 6} -40 L${-w / 2 + 6} -40 Z`, { f: '#F2C14E', c: '#9a6a00', w: 2.5 }); D.text(g, 0, -20, String(it), { s: 21, w: 700, c: '#5b3a00' }); }
    return g; };
  const B = {
    async set(side, items, popIdx = []) { const P = pans[side]; P.els.forEach(e => e.el.remove()); P.items = items.slice(); const tot = items.reduce((s, it) => s + W(it), 0) + 6 * (items.length - 1); let x = P.x - tot / 2;
      P.els = items.map(it => { const e = draw1(side, it, x + W(it) / 2); x += W(it) + 6; return e; });
      await Promise.all(popIdx.map(i => P.els[i] && P.els[i].pop(280))); },
    async mark(list) { for (const [side, i] of list) { const e = pans[side].els[i]; if (!e) continue; const w = W(pans[side].items[i]); D.rect(e, -w / 2 - 5, -46, w + 10, 50, { f: 'none', s: INK.red, sw: 3, r: 8, dash: '6 4' }); } await bwait(350); },
    async drop(list) { await Promise.all(list.map(([side, i]) => { const e = pans[side].els[i]; return e ? e.to({ o: 0, y: e.y - 40 }, 380) : 0; }));
      for (const side of [0, 1]) { const keep = pans[side].items.filter((_, i) => !list.some(([s2, i2]) => s2 === side && i2 === i)); if (keep.length !== pans[side].items.length) await B.set(side, keep); } },
    /** 倾斜：deg > 0 右边往下 */
    async tilt(deg, ms = 500) { const r = deg * Math.PI / 180; await Promise.all([beam.to({ r: deg }, ms), pans[0].g.to({ y: -arm * Math.sin(r) }, ms), pans[1].g.to({ y: arm * Math.sin(r) }, ms)]); },
    items: side => pans[side].items
  };
  return B;
}
/** 天平解方程：k 个 x 加 a 等于 c（a 可以是 0，k 可以是 1）。intro = 是否讲"方程的解""解方程" */
function T5_eqBal({ k = 1, a = 0, c, title, story, intro = false, unknownSay = 'x', tryit, why, ask }) {
  const x = (c - a) / k, L0 = [...Array(k).fill('x'), ...(a ? [a] : [])], eqT = `${k > 1 ? k : ''}x${a ? ' + ' + a : ''} = ${c}`, kx = `${k > 1 ? k : ''}x`;
  const pic = sc => { sc.B = H5balance(sc); sc.B.set(0, L0); sc.B.set(1, [c]); };
  const steps = [{ say: `天平两边平衡：左边是 ${k > 1 ? k + ' 个 x' : 'x'}${a ? ` 和 ${a}` : ''}，右边是 ${c}。用方程表示：${eqT}。`, draw: async sc => { await NT.add(sc, [{ t: eqT, s: 36, c: INK.plum }]); },
    ask: { q: '天平平衡，说明了什么？', opts: ['左右两边的质量相等', '左边比右边重', '右边比左边重'], a: '左右两边的质量相等', ok: '对！所以可以用等号连接。', no: '天平平衡，说明两边的质量相等。' } }];
  if (a) {
    steps.push({ say: `如果只拿走左边的 ${a}，天平会怎样？左边变轻了，天平就不平衡了。所以要两边同时拿走同样多。`, draw: async sc => { const i = L0.length - 1; await sc.B.drop([[0, i]]); await sc.B.tilt(10); await bwait(500); await sc.B.tilt(0, 300); await sc.B.set(0, L0, [i]); },
      ask: { q: `要让左边只剩下 ${kx}，应该怎样做？`, opts: [`两边同时减去 ${a}`, `只在左边减去 ${a}`, `两边同时加上 ${a}`], a: `两边同时减去 ${a}`, ok: '对！', no: `两边同时减去 ${a}，天平仍然平衡。` } });
    steps.push({ say: `${k > 1 ? `先把 ${kx} 看作一个整体。` : ''}右边的 ${c} 可以看成 ${c - a} 和 ${a}。等式两边同时减去同一个数，左右两边仍然相等：两边同时拿走 ${a}。`, draw: async sc => { await sc.B.set(1, [c - a, a], [0, 1]); await sc.B.mark([[0, L0.length - 1], [1, 1]]); await sc.B.drop([[0, L0.length - 1], [1, 1]]); await NT.add(sc, [`解：${kx} + ${a} − ${a} = ${c} − ${a}`, ...(k > 1 ? [`${kx} = ${c - a}`] : [])]); } });
  }
  if (k > 1) {
    steps.push({ say: `${kx} = ${c - a}，左边是 ${k} 个同样的 x。把右边的 ${c - a} 平均分成 ${k} 份，每份 ${x}。`, draw: async sc => { await sc.B.set(1, Array(k).fill(x), [...Array(k).keys()]); },
      ask: { q: `要求 1 个 x，两边应该同时除以几？`, opts: OPT5(k, [k, c - a, x, k + 1]).map(String), a: String(k), ok: '对！', no: `左边有 ${k} 个 x，两边同时除以 ${k}。` } });
    steps.push({ say: `等式两边同时除以同一个不为 0 的数，左右两边仍然相等。两边同时除以 ${k}：左边剩 1 个 x，右边剩 ${x}。`, draw: async sc => { const drop = []; for (let i = 1; i < k; i++) drop.push([0, i], [1, i]); await sc.B.mark(drop); await sc.B.drop(drop); await NT.add(sc, [`${a ? '' : '解：'}${kx} ÷ ${k} = ${c - a} ÷ ${k}`]); } });
  }
  steps.push({ say: `所以 x = ${x}。`, draw: async sc => { await NT.add(sc, [{ t: `x = ${x}`, c: INK.red, s: 36 }]); } });
  if (intro) steps.push({ say: `使方程左右两边相等的未知数的值，叫作方程的解。x = ${x} 就是方程 ${eqT} 的解。求方程的解的过程叫作解方程。`, draw: async sc => { await NT.add(sc, [{ t: '方程的解：使左右两边相等的值', s: 22, c: INK.plum, dy: 36 }, { t: '解方程：求方程的解的过程', s: 22, c: INK.plum, dy: 40 }]); },
    ask: { q: `x = ${x} 是方程 ${eqT} 的什么？`, opts: ['方程的解', '解方程', '等式的性质'], a: '方程的解', ok: '对！“方程的解”是一个数，“解方程”是一个过程。', no: '使方程左右两边相等的未知数的值，叫作方程的解。' } });
  steps.push({ say: `检验：把 x = ${x} 代入原方程，左边 = ${k > 1 ? k + ' × ' : ''}${x}${a ? ' + ' + a : ''} = ${c}，右边 = ${c}，左边 = 右边。所以 x = ${x} 是方程的解。`, draw: async sc => { await NT.add(sc, [{ t: `检验：左边 = ${k > 1 ? k + ' × ' : ''}${x}${a ? ' + ' + a : ''} = ${c}`, s: 24, dy: 38 }, { t: '= 右边 ✓', s: 24, c: INK.jade }]); } });
  return T4x_board({ title, story, pic, steps, y0: 420, tryit, why, ask });
}

/* ───────────── 线段图（列方程用） ───────────── */
/** 一条线段分成几段：parts = [{ v, t, c }]，按 v 的比例画在 x0～x1；返回每段的端点 */
function H5bar(g, x0, x1, y, parts, { h = 26, total } = {}) {
  const sum = parts.reduce((s, p) => s + p.v, 0), xs = [x0]; parts.forEach(p => xs.push(xs[xs.length - 1] + (x1 - x0) * p.v / sum));
  parts.forEach((p, i) => { D.rect(g, xs[i], y - h / 2, xs[i + 1] - xs[i], h, { f: p.f || '#fff', s: p.c || INK.ink, sw: 2.5, r: 0 }); if (p.t) D.text(g, (xs[i] + xs[i + 1]) / 2, y - h / 2 - 18, p.t, { s: 20, w: 700, c: p.c || INK.ink }); });
  if (total) D.brace(g, x0, x1, y + h / 2 + 4, { t: total, s: 20, c: INK.red });
  return xs;
}

/* ───────────── 第 6 单元 多边形的面积 ───────────── */
/** 方格背景 */
const H5grid = (g, x, y, cols, rows, S, c = '#d9eef3') => { for (let i = 0; i <= cols; i++) D.line(g, x + i * S, y, x + i * S, y + rows * S, { c, w: 1 }); for (let j = 0; j <= rows; j++) D.line(g, x, y + j * S, x + cols * S, y + j * S, { c, w: 1 }); };
const PT = pts => pts.map(p => p.join(',')).join(' ');
/** 两个完全一样的图形：复制一个，绕边 (i1, i2) 的中点旋转 180° 拼上去 */
function H5twin(sc, pts, i1, i2, { f, c, dx = 0, dy = 120 } = {}) {
  const M = [(pts[i1][0] + pts[i2][0]) / 2, (pts[i1][1] + pts[i2][1]) / 2], g = D.g(M[0] + dx, M[1] + dy, 'main', 0); sc.m.el.append(g.el);
  D.poly(g, pts.map(p => [p[0] - M[0], p[1] - M[1]]), { f, c, w: 3 }); return { g, go: async () => { await g.to({ x: M[0], y: M[1], r: 180 }, 1300); } };
}
/** 平行四边形 → 长方形（剪拼） */
function T5_paraCut({ a = 6, h = 4, sh = 2, unit = 'm', title, story }) {
  const S = 40, X = 70, Yb = 110 + h * S, W = a * S, H = h * S, SH = sh * S;
  const pA = [X, Yb], pB = [X + W, Yb], pC = [X + W + SH, Yb - H], pD = [X + SH, Yb - H], foot = [X + SH, Yb];
  const pic = sc => { H5grid(sc.m, X - S, 110 - S, a + sh + 2, h + 2, S); sc.pg = D.poly(sc.m, [pA, pB, pC, pD], { f: '#DCEBFA', c: INK.sky, w: 3 }); D.text(sc.m, X + W / 2, Yb + 24, `底 ${a} ${unit}`, { s: 20, w: 700 }); };
  return T4x_board({ title, story, pic, y0: 120, dy: 50, steps: [
    { say: '一格一格地数，不满一格的按半格算，很麻烦。想一想：能不能把平行四边形转化成已经会算面积的图形？', ask: { q: '可以把平行四边形转化成什么图形？', opts: ['长方形', '三角形', '圆'], a: '长方形', ok: '对！试试看。', no: '沿着高剪开，可以拼成长方形。' } },
    { say: '从平行四边形上面的一个顶点向底边画一条高，沿着这条高剪下左边的直角三角形。', draw: async sc => { const g = G5(sc); D.line(g, pD[0], pD[1], foot[0], foot[1], { c: INK.red, w: 3, dash: '7 5' }); H4right(g, foot[0], foot[1], 0, 90, 12); D.text(g, foot[0] + 10, (pD[1] + foot[1]) / 2, `高 ${h} ${unit}`, { s: 20, w: 700, c: INK.red, a: 'start' }); await g.pop(); } },
    { say: `把剪下的三角形向右平移 ${a} 格，拼到右边，正好拼成一个长方形。`, draw: async sc => { const g = D.g(0, 0, 'main'); sc.m.el.append(g.el); D.poly(g, [pA, foot, pD], { f: '#F6C89A', c: '#c0392b', w: 3 }); sc.pg.setAttribute('points', PT([foot, pB, pC, pD])); await g.to({ x: W }, 1300); } },
    { say: '面积没有变。长方形的长就是平行四边形的底，长方形的宽就是平行四边形的高。', lines: [NL('长方形的面积 = 长 × 宽', { x: 740 }), NL('平行四边形的面积 = 底 × 高', { x: 740, c: INK.sky })],
      ask: { q: '拼成的长方形的长，相当于平行四边形的什么？', opts: ['底', '高', '斜着的边'], a: '底', ok: '对！宽就相当于高。', no: '长方形的长就是原来平行四边形的底，宽就是高。' } },
    { say: `用字母表示：S 表示面积，a 表示底，h 表示高，S = ah。这个花坛：S = ${a} × ${h} = ${a * h}（${unit}²）。`, lines: [NL('S = ah', { x: 740, s: 34, c: INK.red }), NL(`= ${a} × ${h} = ${a * h}（${unit}²）`, { x: 740 })] }],
    tryit: TRY5('areaPara'), why: '把平行四边形沿着高剪开，平移拼成长方形，面积不变。长方形的长和宽就是平行四边形的底和高，所以平行四边形的面积 = 底 × 高。', ask: '为什么一定要沿着高剪？' });
}
/** 三角形：两个完全一样的拼成平行四边形 */
function T5_triPair({ a = 120, h = 39.8, unit = 'cm', title, story }) {
  const X = 90, Yb = 330, W = 300, H = 150, t = W / 2, P0 = [X, Yb], P1 = [X + W, Yb], P2 = [X + t, Yb - H];
  const pic = sc => { sc.t1 = D.poly(sc.m, [P0, P1, P2], { f: '#F7B2A8', c: '#c0392b', w: 3 }); D.text(sc.m, X + W / 2, Yb + 24, `底 ${a} ${unit}`, { s: 20, w: 700 }); D.line(sc.m, P2[0], P2[1], P2[0], Yb, { c: INK.sky, w: 2.5, dash: '6 5' }); D.text(sc.m, P2[0] - 8, Yb - H / 2, `高 ${h} ${unit}`, { s: 20, w: 700, c: INK.sky, a: 'end' }); };
  return T4x_board({ title, story, pic, y0: 120, dy: 50, steps: [
    { say: '三角形的面积怎样算？能不能也把它转化成学过的图形？拿两个完全一样的三角形来拼一拼。', draw: async sc => { sc.tw = H5twin(sc, [P0, P1, P2], 1, 2, { f: '#FAD7B5', c: '#a8680c', dx: 40, dy: 190 }); await sc.tw.g.pop(); } },
    { say: '把第二个三角形旋转 180°，再平移，和第一个三角形拼在一起，拼成了一个平行四边形。', draw: async sc => { await sc.tw.go(); },
      ask: { q: '两个完全一样的三角形拼成了什么图形？', opts: ['平行四边形', '梯形', '正方形'], a: '平行四边形', ok: '对！', no: '拼成了一个平行四边形。' } },
    { say: '平行四边形的底等于三角形的底，平行四边形的高等于三角形的高。每个三角形的面积是这个平行四边形面积的一半。', lines: [NL('三角形面积 = 平行四边形面积 ÷ 2', { x: 740, s: 24 }), NL('= 底 × 高 ÷ 2', { x: 740, c: INK.sky })],
      ask: { q: '一个三角形的面积是拼成的平行四边形的多少？', opts: ['一半', '2 倍', '相等'], a: '一半', ok: '对！所以要除以 2。', no: '两个一样的三角形拼成一个平行四边形，一个三角形是它的一半。' } },
    { say: `用字母表示：S = ah ÷ 2。红领巾：S = ${a} × ${h} ÷ 2 = ${ds(a * h / 2)}（${unit}²）。`, lines: [NL('S = ah ÷ 2', { x: 740, s: 34, c: INK.red }), NL(`= ${a} × ${h} ÷ 2`, { x: 740 }), NL(`= ${ds(a * h / 2)}（${unit}²）`, { x: 740, c: INK.red })] }],
    tryit: TRY5('areaTri'), why: '两个完全一样的三角形能拼成一个平行四边形，它的底和高就是三角形的底和高。三角形是它的一半，所以三角形的面积 = 底 × 高 ÷ 2。', ask: '三角形的面积公式里，为什么要除以 2？' });
}
/** 梯形：两个完全一样的拼成平行四边形；再算一个实际的梯形 */
function T5_trapPair({ a = 36, b = 120, h = 135, unit = 'm', title, story }) {
  const X = 70, Yb = 300, A = 120, Bw = 230, H = 130, off = 40, Q0 = [X, Yb], Q1 = [X + Bw, Yb], Q2 = [X + off + A, Yb - H], Q3 = [X + off, Yb - H], S = (a + b) * h / 2;
  const pic = sc => { D.poly(sc.m, [Q0, Q1, Q2, Q3], { f: '#CDEBD9', c: INK.jade, w: 3 }); D.text(sc.m, X + off + A / 2, Yb - H - 18, '上底', { s: 20, w: 700 }); D.text(sc.m, X + Bw / 2, Yb + 22, '下底', { s: 20, w: 700 }); D.line(sc.m, Q3[0], Q3[1], Q3[0], Yb, { c: INK.red, w: 2.5, dash: '6 5' }); D.text(sc.m, Q3[0] + 6, Yb - H / 2, '高', { s: 20, w: 700, c: INK.red, a: 'start' }); };
  return T4x_board({ title, story, pic, y0: 120, dy: 50, steps: [
    { say: '梯形的面积怎样算？用两个完全一样的梯形拼一拼。', draw: async sc => { sc.tw = H5twin(sc, [Q0, Q1, Q2, Q3], 1, 2, { f: '#FFE1C4', c: '#a8680c', dx: 30, dy: 170 }); await sc.tw.g.pop(); } },
    { say: '把第二个梯形旋转 180°，再平移，拼在第一个梯形的右边，拼成了一个平行四边形。', draw: async sc => { await sc.tw.go(); const g = G5(sc); D.brace(g, X, X + Bw + A, Yb + 36, { t: '上底 + 下底', s: 20, c: INK.plum }); await g.pop(); } },
    { say: '拼成的平行四边形，底是梯形的上底与下底的和，高就是梯形的高。一个梯形的面积是平行四边形面积的一半。', lines: [NL('梯形面积 =（上底 + 下底）× 高 ÷ 2', { x: 740, s: 24 })],
      ask: { q: '拼成的平行四边形的底是多少？', opts: ['上底 + 下底', '下底', '上底 × 2'], a: '上底 + 下底', ok: '对！', no: '平行四边形的底由一个梯形的下底和另一个梯形的上底接成，是上底 + 下底。' } },
    { say: `用字母表示：S = (a + b)h ÷ 2。三峡大坝横截面的这部分：上底 ${a} ${unit}，下底 ${b} ${unit}，高 ${h} ${unit}。`, lines: [NL('S = (a + b)h ÷ 2', { x: 740, s: 32, c: INK.red }), NL(`= (${a} + ${b}) × ${h} ÷ 2`, { x: 740 }), NL(`= ${a + b} × ${h} ÷ 2`, { x: 740 })] },
    { say: `${a + b} × ${h} = ${(a + b) * h}，再除以 2，等于 ${S}。面积是 ${S} ${unit}²。`, lines: [NL(`= ${S}（${unit}²）`, { x: 740, c: INK.red })],
      ask: { q: `(${a} + ${b}) × ${h} ÷ 2 = ？`, opts: N4(S, [S * 2, S + 100, (a + b) * h - 2]), a: String(S), ok: '对！', no: `${a + b} × ${h} = ${(a + b) * h}，÷ 2 = ${S}。` } }],
    tryit: TRY5('areaTrap'), why: '两个完全一样的梯形能拼成一个平行四边形，底是上底与下底的和，高就是梯形的高。梯形是它的一半，所以梯形面积 = (上底 + 下底) × 高 ÷ 2。', ask: '梯形的面积公式里，为什么要先算上底加下底？' });
}
/** 房子侧面墙：正方形 + 三角形，或者两个一样的梯形 */
function T5_house({ a = 5, t = 2, title, story }) {
  const S = 44, X = 120, Yb = 420, side = a * S, top = t * S, sq = [[X, Yb], [X + side, Yb], [X + side, Yb - side], [X, Yb - side]], tri = [[X, Yb - side], [X + side, Yb - side], [X + side / 2, Yb - side - top]];
  const pic = sc => { D.poly(sc.m, [...sq.slice(0, 3), tri[2], sq[3]], { f: '#F3E3C3', c: '#8a5a2b', w: 3 }); D.text(sc.m, X + side / 2, Yb + 22, `${a} m`, { s: 20, w: 700 }); D.text(sc.m, X - 10, Yb - side / 2, `${a} m`, { s: 20, w: 700, a: 'end' }); D.text(sc.m, X + side / 2 + 10, Yb - side - top / 2, `${t} m`, { s: 18, w: 700, a: 'start', c: INK.red }); };
  return T4x_board({ title, story, pic, y0: 120, dy: 50, steps: [
    { say: '这面墙不是我们学过的单一图形，可以把它分成几个学过的图形。第一种分法：一个正方形和一个三角形。', draw: async sc => { const g = G5(sc); D.poly(g, sq, { f: '#DCEBFA', c: INK.sky, w: 3 }); D.poly(g, tri, { f: '#FFE1C4', c: INK.gold, w: 3 }); D.line(g, tri[2][0], tri[2][1], tri[2][0], Yb - side, { c: INK.red, w: 2, dash: '5 4' }); await g.pop(); },
      lines: [NL(`正方形：${a} × ${a} = ${a * a}`, { x: 740 }), NL(`三角形：${a} × ${t} ÷ 2 = ${a * t / 2}`, { x: 740 }), NL(`${a * a} + ${a * t / 2} = ${a * a + a * t / 2}（m²）`, { x: 740, c: INK.red })],
      ask: { q: `三角形的高是多少米？`, opts: [`${t} m`, `${a} m`, `${a + t} m`], a: `${t} m`, ok: '对！', no: `屋顶三角形的高是 ${t} m。` } },
    { say: `第二种分法：从屋顶尖向下画一条线，分成两个完全一样的梯形。每个梯形的上底 ${a} m、下底 ${a + t} m（竖着看），高 ${a / 2} m。`, y: 300, draw: async sc => { const g = G5(sc); D.line(g, tri[2][0], tri[2][1], tri[2][0], Yb, { c: INK.plum, w: 3.5 }); await g.pop(); },
      lines: [NL(`(${a} + ${a + t}) × ${a / 2} ÷ 2 × 2`, { x: 740, s: 26 }), NL(`= ${(2 * a + t) * a / 2}（m²）`, { x: 740, c: INK.red })] },
    { say: `两种方法都得 ${a * a + a * t / 2} m²。求组合图形的面积，可以把它分割成几个学过的简单图形，分别求出面积再相加；有时也可以用添补的方法，用大图形减去空白部分。`, lines: [] }],
    tryit: TRY5('areaCompose'), why: '组合图形的面积等于分成的几个简单图形的面积之和。分法可以不同，结果一样。', ask: '你还能想出别的分法吗？' });
}
/** 数方格估计叶子的面积：满格算 1 格，不满一格的算半格 */
/** 叶子的大小和位置（满格、不满格的数目和课本一样：都是 18 格） */
const LEAF5 = { cx: 5, cy: 4, Lh: 3.85, w: 2.2, th: -0.48 };
function T5_leaf({ title, story }) {
  const S = 34, cols = 10, rows = 8, X = 70, Y = 100;
  // 叶子：两个圆的公共部分（透镜形），半长 Lh、半宽 w，中心 (cx, cy)，转过 th 弧度
  const { cx, cy, Lh, w, th } = LEAF5, R = (Lh * Lh + w * w) / (2 * w), off = R - w;
  const inside = (u, v) => { const du = u - cx, dv = v - cy, p = du * Math.cos(th) + dv * Math.sin(th), q = -du * Math.sin(th) + dv * Math.cos(th); return p * p + (q - off) ** 2 <= R * R && p * p + (q + off) ** 2 <= R * R; };
  let full = 0, part = 0; const kind = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let n = 0; const K = 10; for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) if (inside(i + (a + 0.5) / K, j + (b + 0.5) / K)) n++; const k = n === K * K ? 2 : n > 0 ? 1 : 0; if (k === 2) full++; else if (k === 1) part++; kind.push([i, j, k]); }
  const pathD = (() => { const up = [], dn = []; for (let k = 0; k <= 48; k++) { const p = -Lh + 2 * Lh * k / 48, q = Math.sqrt(Math.max(0, R * R - p * p)) - off; up.push([p, q]); dn.unshift([p, -q]); }
    return 'M' + [...up, ...dn].map(([p, q]) => [X + (cx + p * Math.cos(th) - q * Math.sin(th)) * S, Y + (cy + p * Math.sin(th) + q * Math.cos(th)) * S].map(v => v.toFixed(1)).join(' ')).join(' L') + ' Z'; })();
  const est = full + part / 2;
  const pic = sc => { H5grid(sc.m, X, Y, cols, rows, S, '#b9d6e4'); D.path(sc.m, pathD, { f: '#8BC34A', c: '#3c7a1c', w: 3, o: 0.9 }); D.text(sc.m, X + S / 2, Y + rows * S + 18, '1 cm', { s: 16, w: 700 }); };
  return T4x_board({ title, story, pic, y0: 120, dy: 50, steps: [
    { say: '叶子的形状不规则，没有公式可以直接算。先在方格纸上描出叶子的轮廓，每个小方格的面积是 1 cm²。数一数满格的有多少格。', draw: async sc => { const g = G5(sc); kind.filter(k => k[2] === 2).forEach(([i, j]) => D.rect(g, X + i * S + 2, Y + j * S + 2, S - 4, S - 4, { f: '#F2B135', s: 'none', r: 3, o: 0.8 })); await g.pop(); }, lines: [NL(`满格的：${full} 格`, { x: 760, c: '#a8680c' })] },
    { say: `再数不满一格的，有 ${part} 格。所以叶子的面积比 ${full} cm² 大，比 ${full + part} cm² 小，在 ${full} ～ ${full + part} cm² 之间。`, draw: async sc => { const g = G5(sc); kind.filter(k => k[2] === 1).forEach(([i, j]) => D.rect(g, X + i * S + 4, Y + j * S + 4, S - 8, S - 8, { f: 'none', s: INK.sky, sw: 2.5, r: 3, dash: '4 3' })); await g.pop(); },
      lines: [NL(`不满一格的：${part} 格`, { x: 760, c: INK.sky }), NL(`面积在 ${full} ～ ${full + part} cm² 之间`, { x: 760, s: 24 })],
      ask: { q: '叶子的面积大约在什么范围？', opts: [`${full} ～ ${full + part} cm²`, `${part} ～ ${full} cm²`, `比 ${full + part} cm² 大`], a: `${full} ～ ${full + part} cm²`, ok: '对！', no: `至少有 ${full} 个满格，最多 ${full} + ${part} 格。` } },
    { say: `如果把不满一格的都按半格计算，叶子的面积大约是 ${full} + ${part} ÷ 2 = ${est}（cm²）。也可以把叶子看作一个近似的平行四边形来估。`, lines: [NL(`${full} + ${part} ÷ 2 = ${est}（cm²）`, { x: 760, c: INK.red, s: 28 })] },
    { say: '估计不规则图形的面积：可以数方格（满格算 1 格、不满一格的算半格），也可以把它看成近似的学过的图形来估算。', lines: [] }],
    tryit: () => ({ q: `一片叶子盖住了 ${full} 个满格，还有 ${part} 个不满一格的（每格 1 cm²）。按半格算，面积大约是多少？`, a: `${est} cm²`, opts: shuffle(uniq([`${est} cm²`, `${full + part} cm²`, `${full} cm²`, `${part} cm²`, `${est + 6} cm²`]).slice(0, 4)), explain: `${full} + ${part} ÷ 2 = ${est}（cm²）。` }),
    why: '满格的一定在叶子里，不满一格的有的多有的少，平均起来大约是半格，所以用“满格数 + 不满格数 ÷ 2”来估计。', ask: '为什么不满一格的可以都按半格算？' });
}

/* ───────────── 第 7 单元 植树问题 ───────────── */
const H5tree = (g, x, y, k = 1, c = '#3c9a3c') => { D.rect(g, x - 3 * k, y - 16 * k, 6 * k, 16 * k, { f: '#8a5a2b', s: 'none', r: 1 }); D.circ(g, x, y - 26 * k, 13 * k, { f: c, s: '#2d6e2d', sw: 1.5 }); };
/** 一条路：长 L、间隔 d；ends = 'both' | 'none' | 'one'；返回动画 */
async function H5road(sc, x0, x1, y, L, d, ends, { label = true, k = 1, c } = {}) {
  const n = L / d, g = G5(sc); D.line(g, x0, y, x1, y, { w: 4, c: '#8a7a5a' }); for (let i = 0; i <= n; i++) D.line(g, x0 + (x1 - x0) * i / n, y - 6, x0 + (x1 - x0) * i / n, y + 6, { w: 2, c: '#8a7a5a' });
  if (label) for (let i = 0; i < n; i++) D.text(g, x0 + (x1 - x0) * (i + 0.5) / n, y + 18, `${d}`, { s: 15, w: 700, c: INK.sky });
  if (ends === 'none') { D.rect(g, x0 - 46, y - 46, 40, 46, { f: '#E8C27A', s: '#8a5a2b', sw: 2, r: 4 }); D.rect(g, x1 + 6, y - 46, 40, 46, { f: '#9CC8EE', s: '#2d5f8f', sw: 2, r: 4 }); }
  await g.pop(200); let cnt = 0;
  for (let i = 0; i <= n; i++) { if ((ends === 'none' && (i === 0 || i === n)) || (ends === 'one' && i === n)) continue; const t = G5(sc); H5tree(t, x0 + (x1 - x0) * i / n, y - 4, k, c); await t.pop(110); cnt++; }
  return cnt;
}
/** 植树问题：mode 'both' 两端都栽；'none' 两端都不栽（sides = 2 两旁）；'circle' 围成一圈。demo = 先用短一点的路试一试 */
function T5_tree({ L, d, mode = 'both', sides = 1, demo, title, story }) {
  const n = L / d, per = mode === 'both' ? n + 1 : mode === 'none' ? n - 1 : n, tot = per * sides;
  const rel = { both: '棵数 = 间隔数 + 1', none: '棵数 = 间隔数 − 1', circle: '棵数 = 间隔数' }[mode];
  if (mode === 'circle') {
    const C = (sc, cx, cy, r, m, lab) => { const g = G5(sc); D.circ(g, cx, cy, r, { f: '#CFE8F7', s: '#5b9ed1', sw: 3 }); D.text(g, cx, cy, lab, { s: 18, w: 700, c: '#1f6aa3' }); for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / m; H5tree(g, cx + (r + 4) * Math.cos(a), cy + (r + 4) * Math.sin(a) + 14, 0.8); } sc.cg?.el.remove(); sc.cg = g; return g.pop(); };
    return T4x_board({ title, story, y0: 120, dy: 50, steps: [
      { say: `先画图试试看。假设池塘的周长是 ${demo} m，每隔 ${d} m 栽一棵：能栽 ${demo / d} 棵树，有 ${demo / d} 个间隔。`, draw: async sc => { await C(sc, 210, 250, 90, demo / d, `周长 ${demo} m`); }, lines: [NL(`${demo} ÷ ${d} = ${demo / d}（个间隔）`, { x: 700 }), NL(`栽 ${demo / d} 棵`, { x: 700 })],
        ask: { q: '围成一圈栽树，棵数和间隔数有什么关系？', opts: ['相等', '棵数多 1', '棵数少 1'], a: '相等', ok: '对！首尾连在一起了。', no: '围成一圈，第一棵和最后一棵是同一棵，棵数 = 间隔数。' } },
      { say: '如果把圆拉直成线段，就相当于在直线上一端栽、一端不栽：最后一个点就是开头的那棵树。', draw: async sc => { await H5road(sc, 120, 520, 470, demo, d, 'one'); }, lines: [NL(rel, { x: 700, c: INK.red, s: 30 })] },
      { say: `周长 ${L} m，每隔 ${d} m 栽一棵：${L} ÷ ${d} = ${n}（个间隔），棵数 = 间隔数，一共要栽 ${n} 棵。`, draw: async sc => { await C(sc, 210, 250, 90, n, `周长 ${L} m`); }, lines: [NL(`${L} ÷ ${d} = ${n}（棵）`, { x: 700, c: INK.red, s: 30 })],
        ask: { q: `一共要栽多少棵树？`, opts: N4(n, [n + 1, n - 1, n * 2]), a: String(n), ok: '对！', no: `棵数 = 间隔数 = ${n}。` } }],
      tryit: TRY5('treeCircle'), why: '在封闭的图形上栽树，首尾相接，第一棵树也是最后一棵，所以棵数和间隔数相等。', ask: '在正方形花坛四周栽树，也是这样吗？' });
  }
  const dn = demo / d, dper = mode === 'both' ? dn + 1 : dn - 1;
  return T4x_board({ title, story, y0: 120, dy: 50, steps: [
    { say: `${L} m 太长了，先用 ${demo} m 来试一试：每隔 ${d} m 栽一棵，${mode === 'both' ? '两端都栽' : '两端都不栽'}。`, draw: async sc => { sc.cnt = await H5road(sc, 140, 560, 230, demo, d, mode); },
      lines: [NL(`${demo} m：${dn} 个间隔，栽 ${dper} 棵`, { x: 480, dy: 0 })], y: 320,
      ask: { q: `${demo} m 栽了几棵树？`, opts: N4(dper, [dn, dper + 1, dper - 1, dn + 2]), a: String(dper), ok: '对！', no: `数一数：一共 ${dper} 棵，有 ${dn} 个间隔。` } },
    { say: `再试试别的长度：${demo + d} m 有 ${dn + 1} 个间隔，栽 ${dper + 1} 棵；${demo + 2 * d} m 有 ${dn + 2} 个间隔，栽 ${dper + 2} 棵。${mode === 'both' ? '两端都栽，棵数比间隔数多 1。' : '两端都不栽，棵数比间隔数少 1。'}`, y: 380,
      lines: [NL(`间隔数　${dn}　${dn + 1}　${dn + 2}　……`, { x: 480, s: 26 }), NL(`棵　数　${dper}　${dper + 1}　${dper + 2}　……`, { x: 480, s: 26 }), NL(rel, { x: 480, c: INK.red, s: 30 })] },
    { say: `${L} ÷ ${d} = ${n}，有 ${n} 个间隔。${mode === 'both' ? `两端都栽，${n} + 1 = ${per}（棵）。` : `两端都不栽，${n} − 1 = ${per}（棵）。`}${sides === 2 ? `小路两旁都要栽，${per} × 2 = ${tot}（棵）。` : ''}`, clear: true, y: 330,
      draw: async sc => { if (sides === 2) { await H5road(sc, 150, 810, 150, n <= 30 ? L : 10 * d, d, mode, { label: false, k: 0.8 }); await H5road(sc, 150, 810, 270, n <= 30 ? L : 10 * d, d, mode, { label: false, k: 0.8, c: '#5bb35b' }); const g = G5(sc); D.text(g, 480, 215, '小　路', { s: 22, w: 700, c: '#8a7a5a' }); await g.pop(); } else await H5road(sc, 120, 840, 220, n <= 30 ? L : 10 * d, d, mode, { label: false, k: 0.8 }); },
      lines: [NL(`${L} ÷ ${d} = ${n}`, { x: 480, s: 30 }), NL(mode === 'both' ? `${n} + 1 = ${per}（棵）` : `${n} − 1 = ${per}（棵）`, { x: 480, s: 30 }), ...(sides === 2 ? [NL(`${per} × 2 = ${tot}（棵）`, { x: 480, s: 30, c: INK.red })] : [])],
      ask: { q: '一共要栽多少棵树？', opts: N4(tot, [n, n + 1, n - 1, tot + 2, per].filter(v => v !== tot)), a: String(tot), ok: '对！', no: `${rel}${sides === 2 ? '，两旁再乘 2' : ''}：一共 ${tot} 棵。` } }],
    tryit: TRY5(mode === 'both' ? 'treeBoth' : 'treeNone'), why: `把路分成一段一段的间隔。${mode === 'both' ? '两端都栽，每个间隔对应一棵树，最后还多一棵：棵数 = 间隔数 + 1。' : '两端都不栽，去掉了两头的树：棵数 = 间隔数 − 1。'}`, ask: '直接用路长 ÷ 间隔长，为什么不对？' });
}

/** "试一试"：从本领出题（填空题变成选择题） */
function TRY5(sid, extra = x => [x + 1, x - 1, x * 2, x + 10]) {
  return () => { const p = SK[sid].gen(), pic = typeof p.pic === 'string' ? p.pic + '<br>' : ''; if (p.type === 'choice') return { q: pic + p.q, a: p.a, opts: p.opts, explain: p.explain };
    const a = String([].concat(p.a)[0]); return { q: pic + p.q.replace(/⟦⟧/, '（ ）').replace(/⟦⟧/g, '…'), a, opts: shuffle(uniq([a, ...extra(+a).map(v => ds(v))].filter(v => v !== '' && !/NaN/.test(v) && +v >= 0)).slice(0, 4)), explain: p.explain }; };
}
