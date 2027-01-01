'use strict';
/* ============ 四年级下册：例题讲解模板 · 第 5～9 单元 ============ */

/* ───────────── 第 5 单元 三角形 ───────────── */
/** 三角形的认识和高 */
function T4x_triDef({ title, story }) {
  const A = [430, 130], B = [230, 400], C = [700, 400];
  const pic = sc => { D.poly(sc.m, [A, B, C], { f: '#E6F0FB', c: INK.sky, w: 4 }); };
  return T4x_board({ title, story, pic, y0: 470, steps: [
    { say: '三角形有 3 条边、3 个角、3 个顶点。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); [[A, 'A'], [B, 'B'], [C, 'C']].forEach(([p, n]) => { D.circ(g, p[0], p[1], 6, { f: INK.red, s: 'none' }); D.text(g, p[0] + (p === C ? 22 : -22), p[1] + (p === A ? -16 : 18), n, { s: 26, w: 700, c: INK.red }); }); D.text(g, 310, 250, '边', { s: 22, c: INK.sky, w: 700 }); D.text(g, 590, 250, '边', { s: 22, c: INK.sky, w: 700 }); D.text(g, 465, 425, '边', { s: 22, c: INK.sky, w: 700 }); await g.pop(); },
      ask: { q: '由几条线段围成的图形叫三角形？', opts: ['3 条', '4 条', '2 条'], a: '3 条', ok: '对！每相邻两条线段的端点相连。', no: '由 3 条线段围成的图形（每相邻两条线段的端点相连）叫三角形。' } },
    { say: '从三角形的一个顶点到它的对边作一条垂线，顶点和垂足之间的线段叫作三角形的高，这条对边叫作三角形的底。', draw: async sc => { const g = D.g(0, 0, 'top', 0); const l = D.line(g, A[0], A[1], A[0], 400, { c: INK.red, w: 4, dash: '8 6' }); g.o = 1; g.ap(); await D.draw(l, 600); H4right(g, A[0], 400, 0, 90, 18); D.text(g, A[0] + 14, 270, '高', { s: 28, w: 700, c: INK.red, a: 'start' }); D.text(g, 520, 440, '底', { s: 28, w: 700, c: INK.plum }); (sc.tops ??= []).push(g); } },
    { say: '用字母 A、B、C 表示三个顶点，这个三角形可以记作三角形 ABC。一个三角形可以画几条高？每个顶点到对边都能画一条，一共 3 条。', ask: { q: '一个三角形一共可以画几条高？', opts: ['1 条', '3 条', '无数条'], a: '3 条', ok: '对！', no: '3 个顶点，每个顶点到对边都能画一条高，共 3 条。' } }],
    tryit: () => ({ q: '三角形有几个顶点？', a: '3', opts: ['2', '3', '4'], explain: '三角形有 3 条边、3 个角、3 个顶点。' }), why: '三角形由 3 条线段首尾相连围成。从顶点向对边作垂线，顶点到垂足的线段是高。', ask: '高和底是什么关系？' });
}
/** 三边关系：4 组纸条 */
function T4x_triSides({ groups = [[6, 7, 8], [4, 5, 9], [3, 6, 10], [8, 11, 11]], title, story }) {
  const U = 22;
  const draw1 = async (sc, k) => {
    const [a, b, c] = groups[k], ok = a + b > c, y = 150 + k * 92, X = 110, g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el);
    D.text(g, X - 20, y, `（${k + 1}）`, { s: 22, w: 700, a: 'end' }); D.line(g, X, y + 30, X + c * U, y + 30, { c: INK.jade, w: 7 });
    if (ok) { const px = (a * a - b * b + c * c) / (2 * c), py = Math.sqrt(a * a - px * px) * 0.6; D.line(g, X, y + 30, X + px * U, y + 30 - py * U, { c: INK.red, w: 7 }); D.line(g, X + c * U, y + 30, X + px * U, y + 30 - py * U, { c: INK.sky, w: 7 }); }
    else { D.line(g, X, y + 30, X + a * U * 0.95, y + 10, { c: INK.red, w: 7 }); D.line(g, X + c * U, y + 30, X + c * U - b * U * 0.95, y + 10, { c: INK.sky, w: 7 }); }
    D.text(g, 600, y + 14, `${a}、${b}、${c}`, { s: 26, w: 700 }); D.text(g, 760, y + 14, `${a} + ${b} ${a + b > c ? '>' : a + b === c ? '=' : '<'} ${c}`, { s: 24, w: 700, c: ok ? INK.jade : INK.red }); D.text(g, 880, y + 14, ok ? '✓' : '✗', { s: 30, w: 700, c: ok ? INK.jade : INK.red }); await g.pop();
  };
  return T4x_board({ title, story, y0: 520, steps: [
    ...groups.map((gp, k) => ({ say: `第（${k + 1}）组：${gp.join(' cm、')} cm。${gp[0] + gp[1] > gp[2] ? '能围成三角形。' : gp[0] + gp[1] === gp[2] ? `两条短边的和正好等于第三边，${gp[0]} + ${gp[1]} = ${gp[2]}，贴在一起成了一条线，围不成。` : `两条短边加起来比第三边还短，${gp[0]} + ${gp[1]} < ${gp[2]}，够不着，围不成。`}`, draw: sc => draw1(sc, k),
      ask: k === 2 ? { q: `${gp.join('、')} 能围成三角形吗？`, opts: ['能', '不能'], a: gp[0] + gp[1] > gp[2] ? '能' : '不能', ok: '对！', no: `${gp[0]} + ${gp[1]} = ${gp[0] + gp[1]}，比 ${gp[2]} 小，围不成。` } : undefined })),
    { say: '你发现了什么？能围成三角形的，任意两条边的和都大于第三边。判断时，只要看两条较短的边的和是否大于最长的边。', lines: [{ t: '三角形任意两边的和大于第三边', c: INK.red }] }],
    tryit: () => { const p = SK.triSide.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; }, why: '两点之间线段最短，所以三角形的任意一边都比另外两边的和短。判断能否围成三角形：两条短边的和大于最长边。', ask: '为什么只比两条短边就够了？' });
}
/** 两点之间线段最短（上学路线） */
function T4x_route({ title, story }) {
  const H = [140, 330], S = [800, 330], P = [470, 140], Q = [470, 470];
  const pic = sc => { [[H, '🏠 小明家'], [S, '🏫 学校'], [P, '📮 邮局'], [Q, '🏪 商店']].forEach(([p, t]) => { D.circ(sc.m, p[0], p[1], 9, { f: INK.red, s: '#fff', sw: 2 }); D.text(sc.m, p[0], p[1] + (p === P ? -28 : 30), t, { s: 22, w: 700 }); }); };
  return T4x_board({ title, story, pic, y0: 520, steps: [
    { say: '从小明家到学校，可以经过邮局走，可以经过商店走，也可以直接走中间的路。', draw: async sc => { for (const [pts, c] of [[[H, P, S], INK.sky], [[H, Q, S], INK.gold]]) { const l = D.path(sc.m, `M${pts.map(p => p.join(' ')).join(' L')}`, { c, w: 4, dash: '10 6' }); await D.draw(l, 600); } const l = D.line(sc.m, H[0], H[1], S[0], S[1], { c: INK.jade, w: 5 }); await D.draw(l, 600); },
      ask: { q: '走哪条路最近？', opts: ['中间直着走', '经过邮局', '经过商店'], a: '中间直着走', ok: '对！', no: '直着走的那条是线段，两点之间线段最短。' } },
    { say: '两点间所有连线中线段最短，这条线段的长度叫作两点间的距离。看三角形：家、邮局、学校三个点连成三角形，家到学校这条边，比经过邮局的两条边的和短。', lines: [{ t: '家→学校 < 家→邮局 + 邮局→学校', s: 28, c: INK.red }] },
    { say: '所以，三角形任意两边的和大于第三边。', lines: [{ t: '三角形任意两边的和大于第三边', s: 30, c: INK.plum }] }],
    tryit: () => { const p = SK.triThird.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 1, p.a[0] - 1, p.a[0] + 2]), explain: p.explain }; }, why: '两点之间线段最短。三角形的一条边是两个顶点之间的线段，所以它比另外两条边的和短。', ask: '为什么绕路比直着走远？' });
}
/** 三角形的稳定性 */
function T4x_stable({ title, story }) {
  return T4x_board({ title, story, y0: 430, steps: [
    { say: '用 3 根同样长的小棒围三角形，用 4 根小棒围四边形。三角形怎么围都是同一个样子；四边形可以围出好几种形状。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.poly(g, [[200, 330], [380, 330], [290, 174]], { f: '#FFE1C4', c: INK.gold, w: 6 }); [[[520, 330], [680, 330], [680, 170], [520, 170]], [[540, 330], [700, 330], [760, 190], [600, 190]]].forEach((q, i) => D.poly(g, q, { f: i ? 'none' : '#D6EAF8', c: INK.sky, w: 6, dash: i ? '8 6' : undefined })); await g.pop(); } },
    { say: '我们再做个实验：拉一拉。四边形一拉就变形了，三角形拉不动。', ask: { q: '一拉就变形的是哪个？', opts: ['四边形', '三角形'], a: '四边形', ok: '对！', no: '四边形一拉就变形，三角形拉不动。' }, lines: [{ t: '三角形具有稳定性', c: INK.red }] },
    { say: '三角形的这个特性在生活中用处很多：自行车车架、房屋的屋顶、电线塔、斜拉桥……都利用了三角形的稳定性。', lines: [{ t: '🚲 车架　🏠 屋顶　🗼 电线塔　🌉 斜拉桥', s: 28 }] }],
    tryit: () => ({ q: '下面哪一个利用了三角形的稳定性？', a: '自行车车架', opts: ['自行车车架', '伸缩门', '推拉窗'], explain: '自行车车架做成三角形，稳固；伸缩门用的是平行四边形容易变形。' }), why: '三角形三条边的长度确定了，形状就确定了，所以三角形具有稳定性；四边形边长确定了，角还能变，所以容易变形。', ask: '为什么人们给歪了的椅子钉一根斜木条？' });
}
/** 按角分类 */
function T4x_triKind({ title, story }) {
  const T = [[[[140, 330], [300, 330], [200, 180]], '锐角三角形', INK.sky], [[[380, 330], [560, 330], [380, 190]], '直角三角形', INK.jade], [[[620, 330], [860, 330], [580, 230]], '钝角三角形', INK.red]];
  return T4x_board({ title, story, y0: 420, steps: [
    ...T.map(([p, n, c], i) => ({ say: ['这个三角形的三个角都是锐角，叫作锐角三角形。', '这个三角形有一个角是直角，叫作直角三角形。', '这个三角形有一个角是钝角，叫作钝角三角形。'][i], draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.poly(g, p, { f: c + '22', c, w: 4 }); if (i === 1) H4right(g, 380, 330, 0, 90, 20); D.text(g, (p[0][0] + p[1][0]) / 2, 370, n, { s: 24, w: 700, c }); await g.pop(); },
      ask: i === 2 ? { q: '一个三角形里最多有几个钝角？', opts: ['1 个', '2 个', '3 个'], a: '1 个', ok: '对！两个钝角加起来就超过 180° 了。', no: '最多 1 个：两个钝角加起来超过 180°。' } : undefined })),
    { say: '把所有三角形看作一个整体，锐角三角形、直角三角形、钝角三角形各是其中的一部分。按边分，还有等腰三角形（两条边相等）和等边三角形（三条边都相等）。', lines: [{ t: '按角分：锐角、直角、钝角三角形', s: 28, c: INK.plum }, { t: '按边分：等腰三角形、等边三角形', s: 28, c: INK.plum }] }],
    tryit: () => { const p = SK.triKindAng.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; }, why: '看三角形最大的那个角：小于 90° 是锐角三角形，等于 90° 是直角三角形，大于 90° 是钝角三角形。', ask: '怎样很快判断一个三角形是哪一种？' });
}
/** 内角和：撕下三个角拼成平角 */
function T4x_angleSum({ title, story }) {
  const A = [250, 380], B = [700, 380], C = [400, 150];
  const dir = (P, Q) => Math.atan2(P[1] - Q[1], Q[0] - P[0]) * 180 / Math.PI, aA = Math.round(dir(A, C) - dir(A, B)), aB = Math.round(dir(B, A) - dir(B, C)), aC = 180 - aA - aB;
  const pic = sc => { D.poly(sc.m, [A, B, C], { f: '#E6F0FB', c: INK.sky, w: 4 }); D.angle(sc.m, A[0], A[1], 0, 0, aA, { arc: 40, arcC: INK.red, label: '1', c: 'transparent', w: 0, dot: false }); D.angle(sc.m, B[0], B[1], 0, 180 - aB, 180, { arc: 40, arcC: INK.gold, label: '2', c: 'transparent', w: 0, dot: false }); D.angle(sc.m, C[0], C[1], 0, dir(C, A), dir(C, B), { arc: 32, arcC: INK.jade, label: '3', c: 'transparent', w: 0, dot: false }); };
  return T4x_board({ title, story, pic, y0: 470, steps: [
    { say: `量一量：∠1 约 ${aA}°，∠2 约 ${aB}°，∠3 约 ${aC}°，加起来大约是 180°。换几个不同的三角形量一量，都是大约 180°。`, lines: [`${aA}° + ${aB}° + ${aC}° = 180°`] },
    { say: '用实验验证一下：把三角形的 3 个角剪下来，拼在一起。', draw: async sc => { const O = [700, 200], g = D.g(0, 0, 'top', 0); D.angle(g, O[0], O[1] + 60, 110, 0, aA, { arc: 46, arcC: INK.red, c: INK.red, w: 3, dot: false }); D.angle(g, O[0], O[1] + 60, 110, aA, aA + aC, { arc: 40, arcC: INK.jade, c: INK.jade, w: 3, dot: false }); D.angle(g, O[0], O[1] + 60, 110, aA + aC, 180, { arc: 34, arcC: INK.gold, c: INK.gold, w: 3, dot: false }); D.text(g, O[0], O[1] + 100, '拼成了一个平角', { s: 22, w: 700, c: INK.red }); (sc.tops ??= []).push(g); await g.pop(); },
      ask: { q: '三个角拼在一起，成了什么角？', opts: ['平角', '直角', '周角'], a: '平角', ok: '对！平角是 180°。', no: '三个角拼成一条直线，是平角，180°。' } },
    { say: '所以三角形的内角和是 180°。不管三角形的大小、形状怎样，内角和都是 180°。', lines: [{ t: '三角形的内角和是 180°', c: INK.red }] }],
    tryit: () => { const p = SK.triAngle.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 10, p.a[0] - 10, 180 - p.a[0]]), explain: p.explain }; }, why: '三角形的三个角剪下来能拼成一个平角，所以内角和是 180°，和三角形的大小无关。', ask: '大三角形的内角和比小三角形的大吗？' });
}
/** 四边形内角和 */
function T4x_quadSum({ title, story }) {
  const Q = [[180, 380], [620, 400], [700, 160], [300, 140]];
  const pic = sc => { D.poly(sc.m, Q, { f: '#FBE8C9', c: INK.gold, w: 4 }); };
  return T4x_board({ title, story, pic, y0: 470, steps: [
    { say: '阅读与理解：长方形、正方形的 4 个角都是直角，内角和是 90° × 4 = 360°。其他四边形呢？', lines: ['长方形、正方形：90° × 4 = 360°'] },
    { say: '分析与解答：连一条对角线，把四边形分成 2 个三角形。每个三角形的内角和是 180°。', draw: async sc => { const l = D.line(sc.m, Q[0][0], Q[0][1], Q[2][0], Q[2][1], { c: INK.red, w: 4, dash: '8 6' }); await D.draw(l, 600); }, lines: [{ t: '180° + 180° = 360°', c: INK.red }],
      ask: { q: '一个四边形能分成几个三角形？', opts: ['2 个', '3 个', '4 个'], a: '2 个', ok: '对！', no: '连一条对角线，分成 2 个三角形。' } },
    { say: '回顾与反思：也可以把 4 个角剪下来拼一拼，正好拼成一个周角，360°。所以四边形的内角和是 360°。', lines: [{ t: '四边形的内角和是 360°', c: INK.plum }] }],
    tryit: () => { const p = SK.polySum.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 90, p.a[0] - 90, 180]), explain: p.explain }; }, why: '四边形可以分成 2 个三角形，内角和是 2 × 180° = 360°。', ask: '五边形的内角和是多少？你是怎么想的？' });
}

/* ───────────── 第 6 单元 小数加减法 ───────────── */
/** 小数竖式：对齐小数点 */
function T4x_decCol({ items, title, story }) {
  const cw = 46, col = (sc, a, b, op, y0) => {
    const dp = Math.max(...[a, b].map(v => (ds(v).split('.')[1] || '').length)), [ai, af] = ds(a).split('.'), [bi, bf] = ds(b).split('.'), r = op === '+' ? dadd(a, b) : dadd(a, -b), [rI, rF = ''] = ds(r).split('.');
    const xp = 700, put = (g, ip, fp, y, c, pad = false) => { ip.split('').reverse().forEach((d, i) => D.text(g, xp - (i + 0.5) * cw, y, d, { s: 38, w: 700, c })); (fp || '').padEnd(pad ? dp : (fp || '').length, pad ? '0' : '').split('').forEach((d, i) => D.text(g, xp + (i + 0.5) * cw + 8, y, d, { s: 38, w: 700, c: pad && i >= (fp || '').length ? '#c9b98f' : c })); D.text(g, xp + 4, y + 8, '.', { s: 44, w: 700, c: INK.red }); };
    const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); put(g, ai, af, y0, INK.ink, true); put(g, bi, bf, y0 + 58, INK.ink, true); D.text(g, xp - 4.5 * cw, y0 + 58, op === '+' ? '+' : '−', { s: 38, w: 700 }); D.line(g, xp - 5 * cw, y0 + 92, xp + (dp + 0.6) * cw, y0 + 92, { w: 3 });
    return { g, show: async () => { const h2 = D.g(0, 0, 'main', 0); sc.m.el.append(h2.el); put(h2, rI, rF.padEnd(dp, '0'), y0 + 132, INK.red); await h2.pop(); }, r };
  };
  const steps = [];
  items.forEach((it, k) => {
    steps.push({ say: it.say1, clear: k > 0, draw: async sc => { sc.c = col(sc, it.a, it.b, it.op, 140); await sc.c.g.pop(); D.text(sc.m, 210, 160, it.label || '', { s: 24, w: 700, c: INK.plum }); },
      ask: k === 0 ? { q: '列竖式计算小数加减法，最要紧的是什么？', opts: ['小数点对齐', '末尾对齐', '首位对齐'], a: '小数点对齐', ok: '对！小数点对齐，相同数位才对齐。', no: '要把小数点对齐，这样相同数位才能对齐。' } : it.ask });
    steps.push({ say: it.say2, draw: async sc => { await sc.c.show(); } });
  });
  steps.push({ say: '计算小数加减法：先把各数的小数点对齐（也就是相同数位对齐），再按整数加减法的法则计算，最后在得数里对齐横线上的小数点点上小数点。得数的小数部分末尾有 0，一般要把 0 去掉。', clear: true, lines: [{ t: '小数点对齐 → 按整数算 → 点上小数点', c: INK.red }] });
  return { ...T4x_board({ title, story, steps, y0: 200 }), tryit: () => { const p = SK.decAdd.gen(), a = p.a[0]; return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: shuffle(uniq([a, ds(+a + 0.1), ds(+a - 1), ds(+a * 10)])).slice(0, 4), explain: p.explain }; }, why: '只有相同数位上的数才能直接相加减。小数点对齐，相同数位就对齐了。', ask: '为什么小数加减法要把小数点对齐，而不是把末尾对齐？' };
}

/* ───────────── 第 7 单元 图形的运动（二） ───────────── */
/** 方格上的轴对称：tree = 左半边的点 [[列, 行]]，数一数对称点 */
function T4x_sym({ mode = 'see', title, story }) {
  const S = 34, X0 = 210, Y0 = 90, AX = 8, pts = [[8, 0], [5, 4], [6, 4], [3, 7], [7, 7], [7, 9], [8, 9]], P = ([i, j]) => [X0 + i * S, Y0 + j * S], M = ([i, j]) => [2 * AX - i, j];
  const pic = sc => { for (let i = 0; i <= 16; i++) D.line(sc.m, X0 + i * S, Y0, X0 + i * S, Y0 + 10 * S, { c: '#cde8ef', w: 1 }); for (let j = 0; j <= 10; j++) D.line(sc.m, X0, Y0 + j * S, X0 + 16 * S, Y0 + j * S, { c: '#cde8ef', w: 1 }); D.line(sc.m, X0 + AX * S, Y0 - 10, X0 + AX * S, Y0 + 10 * S + 10, { c: INK.red, w: 3, dash: '8 6' }); D.path(sc.m, 'M' + pts.map(p => P(p).join(' ')).join(' L'), { c: INK.ink, w: 4 }); };
  const full = [...pts, ...pts.slice().reverse().map(M)];
  const steps = mode === 'see' ? [
    { say: '这是一个轴对称图形，红色虚线是对称轴。看对称轴左边的点 A 和右边的点 A′。', draw: async sc => { D.path(sc.m, 'M' + pts.map(M).map(p => P(p).join(' ')).join(' L'), { c: INK.ink, w: 4 }); const a = P([3, 7]), b = P(M([3, 7])); D.circ(sc.m, a[0], a[1], 7, { f: INK.red, s: 'none' }); D.circ(sc.m, b[0], b[1], 7, { f: INK.red, s: 'none' }); D.text(sc.m, a[0] - 20, a[1] - 14, 'A', { s: 24, w: 700, c: INK.red }); D.text(sc.m, b[0] + 22, b[1] - 14, 'A′', { s: 24, w: 700, c: INK.red }); } },
    { say: '数一数：点 A 到对称轴有 5 小格，点 A′ 到对称轴也是 5 小格。', draw: async sc => { const a = P([3, 7]), b = P(M([3, 7])), x = X0 + AX * S; D.line(sc.m, a[0], a[1], x, a[1], { c: INK.sky, w: 3 }); D.line(sc.m, x, a[1], b[0], b[1], { c: INK.gold, w: 3 }); D.text(sc.m, (a[0] + x) / 2, a[1] + 20, '5 格', { s: 20, w: 700, c: INK.sky }); D.text(sc.m, (b[0] + x) / 2, a[1] + 20, '5 格', { s: 20, w: 700, c: '#a8680c' }); },
      ask: { q: '对称点到对称轴的距离有什么关系？', opts: ['相等', '左边远', '右边远'], a: '相等', ok: '对！', no: '对称点到对称轴的距离相等。' } },
    { say: '再看其他的对应点，也都一样：轴对称图形的对称点到对称轴的距离相等，而且对称点的连线和对称轴垂直。', lines: [] }]
  : [
    { say: '只画出了图形的一半，要根据对称轴补全另一半。怎样画得又好又快？先找关键的点。', draw: async sc => { pts.forEach(p => { const q = P(p); D.circ(sc.m, q[0], q[1], 5, { f: INK.ink, s: 'none' }); }); } },
    { say: '找出每个点的对称点：左边离对称轴几格，右边也离几格。', draw: async sc => { for (const p of pts) { const q = P(M(p)); D.circ(sc.m, q[0], q[1], 6, { f: INK.red, s: '#fff', sw: 2 }); await bwait(160); } },
      ask: { q: '左边离对称轴 3 格的点，它的对称点在哪里？', opts: ['右边离对称轴 3 格', '右边离对称轴 6 格', '就在对称轴上'], a: '右边离对称轴 3 格', ok: '对！', no: '对称点到对称轴的距离相等：右边也是 3 格。' } },
    { say: '最后按顺序把对称点连起来，图形就补全了。', draw: async sc => { const l = D.path(sc.m, 'M' + pts.map(M).map(p => P(p).join(' ')).join(' L'), { c: INK.red, w: 4 }); await D.draw(l, 1200); } }];
  return { ...T4x_board({ title, story, pic, steps, y0: 480 }), tryit: () => { const p = SK.symPoint.gen(); return { q: p.pic + '<br>' + p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 1, p.a[0] * 2, p.a[0] - 1]), explain: p.explain }; }, why: '轴对称图形的对称点到对称轴的距离相等。补全时，先找关键点的对称点，再按顺序连线。', ask: '为什么先找“点”再连线更快？' };
}
/** 平移：数一数平移了几格 */
function T4x_move({ title, story }) {
  const S = 30, X0 = 180, Y0 = 70, house = [[1, 0], [2, 1], [1.5, 1], [1.5, 2], [0.5, 2], [0.5, 1], [0, 1]], P = (o, [i, j]) => [X0 + (o[0] + i) * S, Y0 + (o[1] + j) * S];
  const H = (g, o, c, dash) => D.path(g, 'M' + house.map(p => P(o, p).join(' ')).join(' L') + ' Z', { f: dash ? 'none' : '#F6A04D', c, w: 3, dash });
  const pic = sc => { for (let i = 0; i <= 20; i++) D.line(sc.m, X0 + i * S, Y0, X0 + i * S, Y0 + 12 * S, { c: '#cde8ef', w: 1 }); for (let j = 0; j <= 12; j++) D.line(sc.m, X0, Y0 + j * S, X0 + 20 * S, Y0 + j * S, { c: '#cde8ef', w: 1 }); H(sc.m, [9, 5], '#a65d14'); };
  return T4x_board({ title, story, pic, y0: 470, steps: [
    { say: '把这个图形向上平移 5 格：每一个点都向上移动 5 格。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); H(g, [9, 0], INK.sky, '6 4'); await g.pop(); const a = P([9, 5], [1, 0]), b = P([9, 0], [1, 0]); D.arc(sc.m, a[0] + 20, a[1], b[0] + 20, b[1], { c: INK.red, h: 30 }); } },
    { say: '再向右平移 7 格。数的时候，盯住一个点，比如屋顶的尖，数它移动了几格。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); H(g, [16, 5], INK.jade, '6 4'); await g.pop(); },
      ask: { q: '数平移的格数时，应该怎么数？', opts: ['数一个点移动了几格', '数两个图形之间空了几格'], a: '数一个点移动了几格', ok: '对！', no: '要数对应点移动了几格，不是数中间的空格。' } },
    { say: '向左平移、向下平移也一样。平移时，图形的形状、大小都不变，只是位置变了。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); H(g, [3, 5], INK.plum, '6 4'); H(g, [9, 9], INK.gold, '6 4'); await g.pop(); }, lines: [{ t: '平移：形状、大小不变，位置变了', c: INK.red, s: 28 }] }],
    tryit: () => { const p = SK.transMove.gen(); return { q: p.pic + '<br>' + p.q, a: p.a, opts: p.opts, explain: p.explain }; }, why: '平移时，图形上每个点都朝同一个方向移动同样的格数，所以数一个对应点移动的格数就知道平移了几格。', ask: '为什么不能数两个图形中间的空格？' });
}
/** 用平移求不规则图形的面积 */
function T4x_cutArea({ w = 6, hh = 4, title, story }) {
  const S = 44, X = 200, Y = 120, r = hh * S / 2;
  const pic = sc => { for (let i = -1; i <= w + 1; i++) D.line(sc.m, X + i * S, Y - 10, X + i * S, Y + hh * S + 10, { c: '#d9eef3', w: 1 }); for (let j = 0; j <= hh; j++) D.line(sc.m, X - S, Y + j * S, X + (w + 1) * S, Y + j * S, { c: '#d9eef3', w: 1 }); sc.sh = D.path(sc.m, `M${X} ${Y} L${X + w * S} ${Y} A${r} ${r} 0 0 0 ${X + w * S} ${Y + hh * S} L${X} ${Y + hh * S} A${r} ${r} 0 0 1 ${X} ${Y} Z`, { f: '#F6C9B6', c: '#c0392b', w: 3 }); };
  return T4x_board({ title, story, pic, y0: 450, steps: [
    { say: '这个图形有两条边是曲线，不能直接用长方形的公式。想一想：能不能用图形的运动把它变成学过的图形？', ask: { q: '用什么办法把它变成长方形？', opts: ['把左边凸出的部分剪下来平移到右边', '把它旋转一下', '没有办法'], a: '把左边凸出的部分剪下来平移到右边', ok: '对！', no: '把左边凸出的半圆剪下来，向右平移，正好补上右边凹进去的地方。' } },
    { say: `先把左边凸出来的这部分剪下来，再向右平移 ${w} 格，正好填满右边凹进去的地方。`, draw: async sc => { const g = D.g(0, 0, 'top'); const piece = D.path(g, `M${X} ${Y} A${r} ${r} 0 0 0 ${X} ${Y + hh * S} Z`, { f: '#E8846D', c: '#c0392b', w: 3 }); await g.to({ x: w * S }, 1200); sc.sh.setAttribute('d', `M${X} ${Y} L${X + w * S} ${Y} L${X + w * S} ${Y + hh * S} L${X} ${Y + hh * S} Z`); } },
    { say: `变成了一个长 ${w} cm、宽 ${hh} cm 的长方形，面积是 ${w} × ${hh} = ${w * hh}（cm²）。`, lines: [{ t: `${w} × ${hh} = ${w * hh}（cm²）`, c: INK.red }] }],
    tryit: () => { const p = SK.areaCut.gen(); return { q: p.pic + '<br>' + p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 4, p.a[0] * 2, p.a[0] - 3]), explain: p.explain }; }, why: '图形平移以后，形状、大小都不变，所以面积也不变。把凸出的部分移去补凹进的部分，就变成了会算面积的长方形。', ask: '为什么平移以后面积没有变？' });
}

/* ───────────── 第 8 单元 平均数与条形统计图 ───────────── */
/** 移多补少：直条一格一格地移 */
function T4x_avg({ names, v, title, story, unit = '个' }) {
  const S = 18, X = 160, Y = 400, tot = v.reduce((a, b) => a + b, 0), av = tot / v.length, cur = [...v];
  const bars = sc => { sc.b?.el.remove(); const g = D.g(0, 0, 'main'); sc.b = g; cur.forEach((n, i) => { for (let k = 0; k < n; k++) D.rect(g, X + i * 150, Y - (k + 1) * S, 70, S - 2, { f: BCOL[i % 5], s: 'none', r: 3 }); D.text(g, X + i * 150 + 35, Y + 22, names[i], { s: 22, w: 700 }); D.text(g, X + i * 150 + 35, Y - n * S - 16, n, { s: 22, w: 700, c: BCOL[i % 5] }); }); };
  return T4x_board({ title, story, y0: 120, pic: sc => bars(sc), steps: [
    { say: `${names.map((n, i) => n + ' ' + v[i] + ' ' + unit).join('，')}。平均每人收集了多少个？`, ask: { q: '先估一估，平均每人大约多少个？', opts: N4(av, [av + 2, av - 2, Math.max(...v)]), a: String(av), ok: '估得真准！', no: `我们用移多补少来看看，是 ${av}。` } },
    { say: `移多补少：从多的里面拿出来，补给少的，直到每个人同样多。`, draw: async sc => { for (let t = 0; t < 20; t++) { const hi = cur.indexOf(Math.max(...cur)), lo = cur.indexOf(Math.min(...cur)); if (cur[hi] === cur[lo]) break; cur[hi]--; cur[lo]++; bars(sc); await bwait(300); } D.line(sc.m, X - 20, Y - av * S, X + v.length * 150, Y - av * S, { c: INK.red, w: 3, dash: '8 6' }); } },
    { say: `移完以后每人都是 ${av} 个。也可以这样算：先求总数，再除以人数。(${v.join(' + ')}) ÷ ${v.length} = ${tot} ÷ ${v.length} = ${av}。${av} 就是这 ${v.length} 个数的平均数。`, lines: [{ t: `(${v.join(' + ')}) ÷ ${v.length} = ${av}（${unit}）`, c: INK.red, x: 480 }] }],
    tryit: () => { const p = SK.avgCalc.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 1, p.a[0] - 1, p.a[0] + 3]), explain: p.explain }; }, why: '平均数是把几个数“移多补少”后每份同样多的数，可以用 总数 ÷ 份数 求出来。它反映一组数据的整体水平。', ask: '平均数一定是这组数里的某一个数吗？' });
}
/** 复式条形统计图：两组数据画在一起 */
function T4x_dbar({ cats, A, B, la, lb, title, story }) {
  const X = 130, Y = 420, W = 640, H = 290, gw = W / cats.length, gh = H / 6;
  const axes = (g, two) => { for (let j = 0; j <= 6; j++) { D.line(g, X, Y - j * gh, X + W, Y - j * gh, { c: j ? '#D6DEE8' : INK.ink, w: j ? 1 : 2.5 }); D.text(g, X - 10, Y - j * gh, j * 10, { s: 16, a: 'end', c: '#555' }); } cats.forEach((c, i) => D.text(g, X + i * gw + gw / 2, Y + 22, c, { s: 18 })); D.text(g, X, Y - H - 24, '人数/万人', { s: 15, c: '#555' }); };
  const bar = async (g, i, v, k, col) => { const x = X + i * gw + gw * (k === -1 ? 0.3 : 0.16 + k * 0.34), w = gw * (k === -1 ? 0.4 : 0.32), r = D.rect(g, x, Y, w, 0, { f: col, s: 'none', r: 3 }); const o = { h: 0 }; await tween(o, { h: v / 10 * gh }, 300, 'out', () => { r.setAttribute('y', Y - o.h); r.setAttribute('height', o.h); }); D.text(g, x + w / 2, Y - v / 10 * gh - 12, v, { s: 15, w: 700 }); };
  return T4x_board({ title, story, y0: 470, steps: [
    { say: `先把${la}人口画成单式条形统计图：一格代表 10 万人。`, draw: async sc => { const g = D.g(0, 0, 'main'); sc.g1 = g; axes(g); for (let i = 0; i < cats.length; i++) await bar(g, i, A[i], -1, '#C9A98A'); } },
    { say: `再画${lb}人口。两幅图分开看，比较同一年的城乡人口就不太方便。`, draw: async sc => { sc.g1.el.remove(); const g = D.g(0, 0, 'main'); sc.g1 = g; axes(g); for (let i = 0; i < cats.length; i++) await bar(g, i, B[i], -1, '#9FCF8A'); } },
    { say: `把两组数据画在同一幅图里，用不同的颜色表示，旁边写上图例：这就是复式条形统计图。`, draw: async sc => { sc.g1.el.remove(); const g = D.g(0, 0, 'main'); sc.g1 = g; axes(g); for (let i = 0; i < cats.length; i++) { await bar(g, i, A[i], 0, '#C9A98A'); await bar(g, i, B[i], 1, '#9FCF8A'); } D.rect(g, 800, 120, 18, 18, { f: '#C9A98A', s: 'none', r: 3 }); D.text(g, 826, 129, la, { s: 18, a: 'start' }); D.rect(g, 800, 155, 18, 18, { f: '#9FCF8A', s: 'none', r: 3 }); D.text(g, 826, 164, lb, { s: 18, a: 'start' }); },
      ask: { q: `从哪一年开始，${la}人口超过了${lb}人口？`, opts: cats.slice(1), a: cats[A.findIndex((a, i) => a > B[i])], ok: '对！', no: `${cats[A.findIndex((a, i) => a > B[i])]} 年，${la}的直条第一次比${lb}高。` } },
    { say: `你发现了什么？${la}人口越来越多，${lb}人口越来越少。复式条形统计图便于比较两组数据。`, lines: [{ t: `${la}人口逐年增加，${lb}人口逐年减少`, s: 26, c: INK.plum }] }],
    tryit: () => { const p = SK.dbarRead.gen(); return { q: p.pic + '<br>' + p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 5, p.a[0] + 10, Math.abs(p.a[0] - 5)]), explain: p.explain }; }, why: '复式条形统计图把两组相关的数据画在一起，用图例区分，方便比较。', ask: '复式条形统计图里的图例有什么用？' });
}

/* ───────────── 第 9 单元 鸡兔同笼 ───────────── */
function T4x_chick({ H = 8, F = 26, title, story }) {
  const r = (F - 2 * H) / 2, c = H - r, X = 120, Y = 140, cw = 70;
  const pic = sc => { ['鸡', '兔', '脚'].forEach((t, j) => { D.rect(sc.m, X, Y + j * 48, cw, 46, { f: '#DDEEFB', s: '#9fb7d3', sw: 2, r: 0 }); D.text(sc.m, X + cw / 2, Y + j * 48 + 23, t, { s: 22, w: 700 }); }); };
  const col = async (sc, i, cc, rr) => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); [cc, rr, cc * 2 + rr * 4].forEach((v, j) => { D.rect(g, X + cw * (i + 1), Y + j * 48, cw, 46, { f: '#fff', s: '#9fb7d3', sw: 2, r: 0 }); D.text(g, X + cw * (i + 1) + cw / 2, Y + j * 48 + 23, v, { s: 22, w: 700, c: j === 2 ? (v === F ? INK.jade : INK.red) : INK.ink }); }); await g.pop(200); };
  return T4x_board({ title, story, pic, y0: 340, steps: [
    { say: `${H} 个头，${F} 只脚。先猜一猜：如果有 4 只兔、4 只鸡，一共 ${4 * 4 + 4 * 2} 只脚，不对！按顺序列表试一试：从 ${H} 只鸡、0 只兔开始。`, draw: async sc => { for (let i = 0; i <= Math.min(2, r); i++) await col(sc, i, H - i, i); } },
    { say: '每把 1 只鸡换成 1 只兔，脚就多 2 只。继续试下去。', draw: async sc => { for (let i = 3; i <= r; i++) await col(sc, i, H - i, i); },
      ask: { q: `${H} 只鸡时有 ${2 * H} 只脚，比 ${F} 少 ${F - 2 * H} 只。要把几只鸡换成兔？`, opts: N4(r, [r + 1, r - 1, F - 2 * H]), a: String(r), ok: '对！每换 1 只多 2 只脚。', no: `${F - 2 * H} ÷ 2 = ${r}，要换 ${r} 只。` } },
    { say: `假设法：假设笼子里都是鸡，就有 ${H} × 2 = ${2 * H} 只脚，比实际少 ${F} − ${2 * H} = ${F - 2 * H} 只。一只兔比一只鸡多 2 只脚，所以兔有 ${F - 2 * H} ÷ 2 = ${r} 只，鸡有 ${H} − ${r} = ${c} 只。`, lines: [{ t: `${H} × 2 = ${2 * H}　${F} − ${2 * H} = ${F - 2 * H}`, s: 28 }, { t: `兔：${F - 2 * H} ÷ 2 = ${r}（只）　鸡：${H} − ${r} = ${c}（只）`, s: 28, c: INK.red }] },
    { say: `检验一下：${c} 只鸡 ${c * 2} 只脚，${r} 只兔 ${r * 4} 只脚，一共 ${F} 只脚，${H} 个头，对了！《孙子算经》里 35 个头、94 只脚的题，你也会算了吗？`, lines: [{ t: `${c} × 2 + ${r} × 4 = ${F}　✓`, c: INK.jade, s: 28 }] }],
    tryit: () => { const p = SK.chickRabbit.gen(); return { q: p.q.replace(/鸡有 ⟦⟧ 只，兔有 ⟦⟧ 只。/, '兔有几只？'), a: String(p.a[1]), opts: N4(p.a[1], [p.a[0], p.a[1] + 1, p.a[1] + 2]), explain: p.explain }; }, why: '假设全是鸡，算出少了几只脚；每只兔比鸡多 2 只脚，少的脚数 ÷ 2 就是兔的只数。也可以列表一个一个试。', ask: '如果假设全是兔，该怎么算？' });
}
