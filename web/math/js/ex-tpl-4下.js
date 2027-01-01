'use strict';
/* ============ 四年级下册：例题讲解模板 · 黑板模板 + 第 1～4 单元 ============
   T4x_board 是"黑板"：每一步可以画图（draw）、写一行或几行算式（lines），停下来猜一猜（ask）。
   每一讲都填这道例题自己的数、情境和算式。另有几个专门画图的模板。 */
const BX = { L: 90, R: 870 };
/** 黑板：steps = [{ say, lines: [文字 | {t, c, s, x, a}], y, draw(sc), clear, ask }] */
function T4x_board({ title, story, pic, steps, tryit, why, ask, y0 = 120, dy = 52 }) {
  const setup = () => { const sc = { y: y0 }; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); if (pic) pic(sc); return sc; };
  const S = [{ say: story }].concat(steps.map(st => ({ say: st.say, ask: st.ask, do: async sc => {
    if (st.clear) { sc.m.el.innerHTML = ''; (sc.tops || []).forEach(g => g.el.remove()); sc.tops = []; sc.y = st.y ?? y0; }
    if (st.y !== undefined && !st.clear) sc.y = st.y;
    if (st.draw) await st.draw(sc);
    for (const ln of st.lines || []) { const o = typeof ln === 'string' ? { t: ln } : ln; const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.text(g, o.x ?? 480, sc.y, o.t, { s: o.s || 32, w: o.w ?? 700, c: o.c || INK.ink, a: o.a || 'middle' }); await g.pop(260); sc.y += o.dy ?? dy; }
  } })));
  return { title, setup, steps: S, tryit, why, ask };
}
/** 选择题干扰项：数字 */
const N4 = (a, c) => H4.nums(a, c.filter(x => x !== a && x >= 0)).map(String);

/* ───────────── 第 1 单元 ───────────── */
/** 线段图：一条线分成两段（加减法的意义） */
function T4x_seg({ a, b, na, nb, nA, nB, nC, title, story, unit = 'km' }) {
  const X0 = 140, X1 = 820, xm = X0 + (X1 - X0) * a / (a + b), Y = 220;
  const pic = sc => { D.line(sc.m, X0, Y, X1, Y, { w: 5, c: INK.ink }); [[X0, nA], [xm, nB], [X1, nC]].forEach(([x, n]) => { D.line(sc.m, x, Y - 14, x, Y + 14, { w: 4 }); D.text(sc.m, x, Y + 40, n, { s: 24, w: 700 }); }); };
  return T4x_board({ title, story, pic, y0: 340, steps: [
    { say: `${nA}到${nB}长 ${a} ${unit}，${nB}到${nC}长 ${b} ${unit}。求${nA}到${nC}有多长，就是把两段合起来。`, draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.brace(g, X0, xm, Y - 22, { down: -1, t: `${a} ${unit}`, s: 22, c: INK.sky }); D.brace(g, xm, X1, Y - 22, { down: -1, t: `${b} ${unit}`, s: 22, c: INK.red }); await g.pop(); },
      lines: [`${a} + ${b} = ${a + b}（${unit}）`], ask: { q: `求${nA}到${nC}的全长，用什么方法？`, opts: ['加法', '减法', '乘法'], a: '加法', ok: '对！把两个数合并成一个数，用加法。', no: '把两段合起来，用加法。' } },
    { say: `把两个数合并成一个数的运算叫作加法。相加的两个数叫加数，加得的数叫和。反过来：全长 ${a + b} ${unit}，已知其中一段，求另一段，就用减法。`, lines: [{ t: `${a + b} − ${a} = ${b}　　${a + b} − ${b} = ${a}`, c: INK.plum }] },
    { say: '已知两个数的和与其中一个加数，求另一个加数的运算，叫作减法。减法是加法的逆运算。', lines: [{ t: '和 − 一个加数 = 另一个加数', s: 28, c: INK.red }],
      ask: { q: `根据 ${a} + ${b} = ${a + b}，${a + b} − ${b} = ？`, opts: N4(a, [b, a + b, a - 10, a + 10]), a: String(a), ok: '对，减法是加法的逆运算。', no: `${a + b} − ${b} = ${a}。` } }],
    tryit: () => { const p = SK.relAddSub.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 10, p.a[0] - 10, p.a[0] + 100]), explain: p.explain }; },
    why: '加法是把两个数合并成一个数；减法是已知两个数的和与其中一个加数，求另一个加数。减法是加法的逆运算，所以可以用加法验算减法。', ask: '为什么可以用加法检查减法算得对不对？' });
}
/** 插花：乘法、除法的意义 */
function T4x_flowers({ per = 3, n = 4, title, story }) {
  const tot = per * n, vase = (g, x, y, k) => { D.path(g, `M${x - 28} ${y} Q${x - 34} ${y + 60} ${x} ${y + 64} Q${x + 34} ${y + 60} ${x + 28} ${y} Z`, { f: '#9CC3EA', c: '#2d5f8f', w: 2 }); for (let i = 0; i < k; i++) { const fx2 = x - 20 + i * (40 / Math.max(1, k - 1)); D.line(g, x, y + 10, fx2, y - 40, { c: '#3c8a3c', w: 3 }); D.circ(g, fx2, y - 46, 11, { f: ['#E05A47', '#F2B135', '#E58FB8'][i % 3], s: 'none' }); } };
  const pic = sc => { for (let i = 0; i < n; i++) vase(sc.m, 200 + i * 160, 200, per); };
  return T4x_board({ title, story, pic, y0: 340, steps: [
    { say: `${n} 个花瓶，每瓶 ${per} 枝。用加法算：${Array(n).fill(per).join(' + ')} = ${tot}；用乘法算：${per} × ${n} = ${tot}。`, lines: [`${Array(n).fill(per).join(' + ')} = ${tot}`, { t: `${per} × ${n} = ${tot}`, c: INK.red }],
      ask: { q: '求几个相同加数的和，用什么运算更简便？', opts: ['乘法', '加法', '除法'], a: '乘法', ok: '对！', no: '求几个相同加数的和的简便运算，叫作乘法。' } },
    { say: `再看：有 ${tot} 枝花，每 ${per} 枝插一瓶，可以插几瓶？${tot} ÷ ${per} = ${n}。平均插到 ${n} 个瓶里，每瓶几枝？${tot} ÷ ${n} = ${per}。`, lines: [{ t: `${tot} ÷ ${per} = ${n}（瓶）　${tot} ÷ ${n} = ${per}（枝）`, c: INK.sky }] },
    { say: '已知两个因数的积与其中一个因数，求另一个因数的运算，叫作除法。除法是乘法的逆运算。', lines: [{ t: '积 ÷ 一个因数 = 另一个因数', s: 28, c: INK.plum }],
      ask: { q: `已知 ${per} × ${n} = ${tot}，那么 ${tot} ÷ ${n} = ？`, opts: N4(per, [n, tot, per + 1]), a: String(per), ok: '对！', no: `${tot} ÷ ${n} = ${per}。` } }],
    tryit: () => { const p = SK.relMulDiv.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 1, p.a[0] * 2, p.a[0] + 10]), explain: p.explain }; },
    why: '乘法是求几个相同加数的和的简便运算；除法是已知积和一个因数，求另一个因数。除法是乘法的逆运算。', ask: '乘法和除法有什么关系？' });
}

/* ───────────── 第 2 单元 ───────────── */
/** 三个物体：从上面、左面看相同，从前面看不同 */
function T4x_views3({ title, story }) {
  const objs = [0, 1, 2].map(k => [[0, 0, 0], [1, 0, 0], [2, 0, 0], [k, 0, 1]]);
  const pic = sc => { objs.forEach((c, i) => cubeArt(sc.m, c, 130 + i * 290, 300, 48)); };
  return T4x_board({ title, story, pic, y0: 360, steps: [
    { say: '先从上面看这 3 个物体：每个都只看到一排 3 个正方形。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); objs.forEach((c, i) => viewGrid(g, NEWED.views(c).top, 120 + i * 290, 360, 30)); await g.pop(); }, ask: { q: '从上面看，这 3 个物体的形状相同吗？', opts: ['相同', '不相同'], a: '相同', ok: '对，都是一排 3 个。', no: '每个都是一排 3 个正方形，所以相同。' } },
    { say: '再从左面看：每个物体都看到上下 2 个正方形，也相同。', clear: false, draw: async sc => { const g = D.g(0, 0, 'top', 0); objs.forEach((c, i) => viewGrid(g, NEWED.views(c).left, 250 + i * 290, 380, 26)); (sc.tops ??= []).push(g); await g.pop(); } },
    { say: '最后从前面看：上面那块方块的位置不一样，看到的形状就不相同了。', draw: async sc => { (sc.tops || []).forEach(g => g.fade(150)); const g = D.g(0, 0, 'top', 0); objs.forEach((c, i) => viewGrid(g, NEWED.views(c).front, 120 + i * 290, 440, 30, '#F6C89A')); sc.tops = [g]; await g.pop(); },
      ask: { q: '只从一个方向看，能确定物体的样子吗？', opts: ['不能，要几个方向都看', '能'], a: '不能，要几个方向都看', ok: '对！', no: '从上面、左面看都一样，物体却不同，所以要从几个方向看才能确定。' } }],
    tryit: () => { const b = NEWED.build(), d = rc(['front', 'left', 'top']); return { q: `${NEWED.cubes(b.cells, 22)}<br>从${VDIR[d]}看到的是哪个？`, a: NEWED.grid(b.v[d], 20), opts: shuffle(uniq(['front', 'left', 'top'].map(k => NEWED.grid(b.v[k], 20)))), explain: '想象自己站在那个方向，被挡住的方块看不见。' }; },
    why: '不同的物体，从同一个方向看，形状可能相同；同一个物体，从不同方向看，形状可能不同。所以要从前面、左面、上面都看一看。', ask: '为什么只看一个方向不够？' });
}

/* ───────────── 第 3 单元 ───────────── */
/** 运算律：把等式一行一行写出来，再用字母概括 */
function T4x_law({ title, story, pic, eqs, ask1, gen, letters, name, why, tryit }) {
  return T4x_board({ title, story, pic, y0: 150, steps: [
    ...eqs.map((e, i) => ({ say: e.say, lines: [{ t: e.t, c: i ? INK.ink : INK.sky }], ask: i === eqs.length - 1 ? ask1 : undefined })),
    { say: `你还能再写几个吗？比如 ${gen()}，${gen()}。`, lines: [{ t: gen(), s: 28, c: '#6D6472' }, { t: gen(), s: 28, c: '#6D6472' }] },
    { say: `这叫作${name}。用字母表示：${letters}。`, lines: [{ t: `${name}：${letters}`, s: 34, c: INK.red }] }],
    tryit, why, ask: `你能举一个例子说明${name}吗？` });
}
/** 乘法分配律：面积图 */
function T4x_dist({ a = 4, b = 2, c = 25, title, story }) {
  const X = 120, Y = 110, U = 260 / (a + b), H = 200, wA = a * U, wB = b * U;
  const pic = sc => { D.rect(sc.m, X, Y, wA, H, { f: '#FFE1C4', s: INK.gold, sw: 3, r: 4 }); D.rect(sc.m, X + wA, Y, wB, H, { f: '#D6EAF8', s: INK.sky, sw: 3, r: 4 }); D.text(sc.m, X + wA / 2, Y - 20, `${a} 人挖坑`, { s: 20, w: 700, c: '#a8680c' }); D.text(sc.m, X + wA + wB / 2, Y - 20, `${b} 人`, { s: 20, w: 700, c: '#1f6aa3' }); D.text(sc.m, X - 14, Y + H / 2, `${c} 组`, { s: 22, w: 700, a: 'end' }); };
  return T4x_board({ title, story, pic, y0: 140, steps: [
    { say: `第一种想法：先算每组有多少人，${a} + ${b} = ${a + b}，再乘组数 ${c}。`, lines: [{ t: `(${a} + ${b}) × ${c} = ${a + b} × ${c} = ${(a + b) * c}`, x: 680, s: 28 }] },
    { say: `第二种想法：先分别算挖坑的和种树的有多少人，再加起来：${a} × ${c} + ${b} × ${c}。`, lines: [{ t: `${a} × ${c} + ${b} × ${c} = ${a * c} + ${b * c} = ${(a + b) * c}`, x: 680, s: 28 }],
      ask: { q: `(${a} + ${b}) × ${c} 和 ${a} × ${c} + ${b} × ${c} 的结果相等吗？`, opts: ['相等', '不相等'], a: '相等', ok: '对！同一块面积，两种算法。', no: `都是 ${(a + b) * c}，相等。` } },
    { say: `看面积图：整个长方形 = 左边一块 + 右边一块。所以 (${a} + ${b}) × ${c} = ${a} × ${c} + ${b} × ${c}。`, lines: [{ t: `(${a} + ${b}) × ${c} = ${a} × ${c} + ${b} × ${c}`, x: 680, s: 30, c: INK.red }] },
    { say: '两个数的和与一个数相乘，可以先把它们与这个数分别相乘，再相加。这叫作乘法分配律：(a + b) × c = a × c + b × c。', lines: [{ t: '(a + b) × c = a × c + b × c', x: 680, s: 32, c: INK.plum }] }],
    tryit: () => { const p = SK.easyDist.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [p.a[0] + 100, p.a[0] - 10, p.a[0] + 1]), explain: p.explain }; },
    why: '整块长方形的面积可以一次算，也可以分成两块分别算再相加，结果一样，这就是乘法分配律。', ask: '乘法分配律里，c 要和谁分别相乘？' });
}

/* ───────────── 第 4 单元 ───────────── */
/** 1 米平均分成 10 份、100 份：分米、厘米写成小数 */
function T4x_meter({ title, story }) {
  const X0 = 100, X1 = 860, Y = 210, pic = sc => { D.rect(sc.m, X0, Y - 26, X1 - X0, 52, { f: '#FFF3C9', s: '#D9A21B', sw: 3, r: 6 }); D.text(sc.m, X0, Y + 54, '0', { s: 22 }); D.text(sc.m, X1, Y + 54, '1 m', { s: 22, w: 700 }); };
  return T4x_board({ title, story, pic, y0: 330, steps: [
    { say: '把 1 m 平均分成 10 份，每份是 1 dm。1 dm 是十分之一米，写成小数是 0.1 m。', draw: async sc => { for (let i = 1; i < 10; i++) { const x = X0 + (X1 - X0) * i / 10; await D.draw(D.line(sc.m, x, Y - 26, x, Y + 26, { c: '#7a5a10', w: 3 }), 60); } const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.rect(g, X0, Y - 26, (X1 - X0) / 10, 52, { f: INK.gold, s: 'none', r: 4, o: 0.75 }); D.text(g, X0 + (X1 - X0) / 20, Y - 46, '0.1 m', { s: 24, w: 700, c: INK.red }); await g.pop(); },
      lines: ['1 dm = 十分之一米 = 0.1 m'] },
    { say: '3 dm 是 3 个十分之一米，写成 0.3 m。', lines: ['3 dm = 0.3 m'], ask: { q: '7 dm 是多少米？', opts: ['0.7 m', '7 m', '0.07 m'], a: '0.7 m', ok: '对！7 个 0.1 m。', no: '7 dm 是 7 个十分之一米，是 0.7 m。' } },
    { say: '再把 1 m 平均分成 100 份，每份是 1 cm，也就是百分之一米，写成 0.01 m。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); for (let i = 1; i < 100; i++) if (i % 10) D.line(g, X0 + (X1 - X0) * i / 100, Y - 12, X0 + (X1 - X0) * i / 100, Y + 12, { c: '#a08850', w: 1 }); D.rect(g, X0, Y + 30, (X1 - X0) / 100 * 3, 14, { f: INK.red, s: 'none', r: 2 }); D.text(g, X0 + 60, Y + 84, '3 cm = 0.03 m', { s: 22, w: 700, c: INK.red }); await g.pop(); }, lines: ['1 cm = 百分之一米 = 0.01 m'] },
    { say: '分母是 10、100、1000……的分数可以用小数表示：一位小数表示十分之几，两位小数表示百分之几，三位小数表示千分之几。', lines: [{ t: '十分之几 → 一位小数　百分之几 → 两位小数', s: 26, c: INK.plum }],
      ask: { q: '45 cm 是多少米？', opts: ['0.45 m', '4.5 m', '0.045 m'], a: '0.45 m', ok: '对！45 个 0.01 m。', no: '45 cm 是百分之四十五米，写成 0.45 m。' } }],
    tryit: () => { const p = SK.decMean.gen(); return { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: N4(p.a[0], [ds(p.a[0] * 10), ds(p.a[0] / 10), ds(+p.a[0] + 1)].map(Number)).map(String), explain: p.explain }; },
    why: '把 1 平均分成 10 份、100 份、1000 份，每份就是 0.1、0.01、0.001。小数就是这样来的：十分之几是一位小数，百分之几是两位小数。', ask: '0.1 和 0.01 哪个大？为什么？' });
}
/** 百格图比较 0.3 和 0.30 */
function T4x_grid({ title, story }) {
  const G = (g, x, y, n, by10) => { for (let i = 0; i < 100; i++) { const c = Math.floor(i / 10), r = i % 10; D.rect(g, x + c * 22, y + r * 22, 21, 21, { f: i < n ? (by10 ? '#F2B135' : '#7FB3E6') : '#fff', s: '#c9b98f', sw: 0.8, r: 0 }); } if (by10) for (let c = 1; c < 10; c++) D.line(g, x + c * 22, y, x + c * 22, y + 220, { c: '#7a5a10', w: 2 }); };
  return T4x_board({ title, story, y0: 420, steps: [
    { say: '把一个正方形看作 1。平均分成 10 份，涂 3 份，是 0.3。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); G(g, 160, 120, 30, true); D.text(g, 270, 370, '0.3（3 个 0.1）', { s: 26, w: 700, c: '#a8680c' }); await g.pop(); } },
    { say: '再把同样大的正方形平均分成 100 份，涂 30 份，是 0.30。', draw: async sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); G(g, 580, 120, 30, false); D.text(g, 690, 370, '0.30（30 个 0.01）', { s: 26, w: 700, c: '#1f6aa3' }); await g.pop(); },
      ask: { q: '两个正方形涂色的部分一样大吗？', opts: ['一样大', '0.30 的大', '0.3 的大'], a: '一样大', ok: '对，所以 0.3 = 0.30。', no: '两个涂色部分一样大，所以 0.3 = 0.30。' } },
    { say: '所以 0.3 = 0.30。小数的末尾添上“0”或去掉“0”，小数的大小不变，这叫小数的性质。', lines: [{ t: '0.3 = 0.30 = 0.300', c: INK.red }] }],
    tryit: () => { const p = SK.decProp.gen(); return p.type === 'choice' ? { q: p.q, a: p.a, opts: p.opts, explain: p.explain } : { q: p.q.replace('⟦⟧', '（ ）'), a: p.a[0], opts: shuffle(uniq([p.a[0], p.a[0] + '0', p.a[0].replace(/0(?=\d)/, '') || '0', p.a[0].replace('.', '')]).filter(Boolean)).slice(0, 4), explain: p.explain }; },
    why: '0.3 是 3 个 0.1，0.30 是 30 个 0.01，大小相等，只是计数单位不同。所以小数末尾添上或去掉 0，大小不变。', ask: '0.3 和 0.30 有什么相同，有什么不同？' });
}
/** 小数的数位顺序表 */
function T4x_placeDec({ n = '1.25', title, story }) {
  const heads = ['千', '百', '十', '个', '十分', '百分', '千分'], cw = 100, X = 130, Y = 140, [ip, fp] = n.split('.');
  const pic = sc => { heads.forEach((t, i) => { const x = X + i * cw + (i > 3 ? 20 : 0); D.rect(sc.m, x, Y, cw, 46, { f: i > 3 ? '#DDEEFB' : '#FFF0C9', s: '#9b8f7a', sw: 1.5, r: 0 }); D.text(sc.m, x + cw / 2, Y + 23, t + '位', { s: 20, w: 600 }); D.rect(sc.m, x, Y + 46, cw, 60, { f: '#fff', s: '#9b8f7a', sw: 1.5, r: 0 }); }); D.circ(sc.m, X + 4 * cw + 10, Y + 100, 6, { f: INK.red, s: 'none' }); D.text(sc.m, X + 4 * cw + 10, Y - 18, '小数点', { s: 18, w: 700, c: INK.red }); };
  const put = async (sc, i, d) => { const x = X + i * cw + (i > 3 ? 20 : 0) + cw / 2, g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.text(g, x, Y + 76, d, { s: 36, w: 700 }); await g.pop(200); };
  return T4x_board({ title, story, pic, y0: 330, steps: [
    { say: `${n} 写进数位顺序表：小数点左边是整数部分，右边是小数部分。`, draw: async sc => { for (let i = 0; i < ip.length; i++) await put(sc, 4 - ip.length + i, ip[i]); for (let i = 0; i < fp.length; i++) await put(sc, 4 + i, fp[i]); } },
    { say: '小数点右边第一位是十分位，计数单位是十分之一（0.1）；第二位是百分位，计数单位是 0.01；第三位是千分位，计数单位是 0.001。', lines: [{ t: '十分位 0.1　百分位 0.01　千分位 0.001', s: 28, c: INK.sky }],
      ask: { q: `${n} 里的 ${fp[fp.length - 1]} 在哪一位上？`, opts: ['十分位', '百分位', '千分位'], a: DPL[fp.length - 1], ok: '对！', no: `小数点右边第 ${fp.length} 位是${DPL[fp.length - 1]}。` } },
    { say: '每相邻两个计数单位之间的进率都是 10：10 个 0.01 是 0.1，10 个 0.1 是 1。', lines: [{ t: '0.001 ×10→ 0.01 ×10→ 0.1 ×10→ 1', s: 28, c: INK.red }] }],
    tryit: () => { const p = SK.decPlace.gen(); return p.type === 'choice' ? { q: p.q, a: p.a, opts: p.opts, explain: p.explain } : { q: p.q.replace('⟦⟧', '（ ）'), a: String(p.a[0]), opts: uniq([String(p.a[0]), '0.1', '0.01', '0.001', '10', '1']).slice(0, 4).sort(), explain: p.explain }; },
    why: '小数的数位顺序表是整数数位表向右延伸：个位右边点上小数点，依次是十分位、百分位、千分位。相邻两个计数单位的进率都是 10。', ask: '十分位和百分位，哪个计数单位大？' });
}
/** 小数点移动规律：9 m、0.9 m、0.09 m、0.009 m */
function T4x_shift({ title, story }) {
  const L = T4_divPat({ title, story, groups: [{ intro: '把 0.009 m、0.09 m、0.9 m、9 m 都换成毫米：', rows: ['0.009 m = 9 mm', '0.09 m = 90 mm', '0.9 m = 900 mm', '9 m = 9000 mm'],
    arrows: [{ l: '小数点右移一位', r: '×10', lx: 230, rx: 760 }, { l: '小数点右移一位', r: '×10', lx: 230, rx: 760 }, { l: '小数点右移一位', r: '×10', lx: 230, rx: 760 }],
    say: ['从上往下看：0.009 的小数点向右移动一位，变成 0.09，长度从 9 mm 变成 90 mm，扩大到原来的 10 倍。', '再向右移动一位，0.09 变成 0.9，又扩大到原来的 10 倍。', '0.9 变成 9，又扩大到 10 倍。从 0.009 到 9，小数点一共向右移动了三位，扩大到原来的 1000 倍。'],
    asks: [undefined, { q: '0.009 的小数点向右移动两位，数扩大到原来的几倍？', opts: ['10 倍', '100 倍', '1000 倍'], a: '100 倍', ok: '对！', no: '移动一位是 10 倍，移动两位是 100 倍。' }],
    rule: '小数点向右移动一位、两位、三位……原数就扩大到原来的 10 倍、100 倍、1000 倍……；反过来，小数点向左移动一位、两位、三位……原数就缩小到原来的十分之一、百分之一、千分之一……', ruleShort: '右移一位 ×10，左移一位 ÷10',
    ask: { q: '9 的小数点向左移动三位是多少？', opts: ['0.009', '0.09', '0.9'], a: '0.009', ok: '对！缩小到原来的千分之一。', no: '向左移动三位，9 → 0.9 → 0.09 → 0.009。' } }] });
  L.tryit = () => { const p = SK.decShift.gen(), a = p.a[0]; return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: shuffle(uniq([a, ds(+a * 10), ds(+a / 10), ds(+a * 100)])).slice(0, 4), explain: p.explain }; };
  L.why = '小数点每向右移动一位，数就扩大到原来的 10 倍；每向左移动一位，就缩小到原来的十分之一。位数不够，用 0 补足。'; L.ask = '为什么小数点移动一位，数就变成 10 倍？';
  return L;
}
/** 数轴看近似数：0.984 ≈ 0.98 ≈ 1.0 */
function T4x_approxDec({ n = 0.984, title, story }) {
  return T4x_board({ title, story, y0: 360, steps: [
    { say: `${n} 保留两位小数：看千分位。千分位上是 ${String(n)[4]}，小于 5，舍去。`, draw: async sc => { const N = D.numline(sc.m, 120, 840, 200, 0.98, 0.99, { step: 0.001, major: 5, s: 18, fmt: v => ds(v) }); D.circ(sc.m, N.X(n), 200, 10, { f: INK.red, s: '#fff', sw: 3 }); D.text(sc.m, N.X(n), 160, ds(n), { s: 26, w: 700, c: INK.red }); sc.N = N; }, lines: [{ t: `${n} ≈ 0.98（保留两位小数）`, c: INK.sky }],
      ask: { q: `${n} 离 0.98 近还是离 0.99 近？`, opts: ['0.98', '0.99'], a: '0.98', ok: '对，所以保留两位小数是 0.98。', no: '0.984 比中间的 0.985 小，离 0.98 更近。' } },
    { say: `保留一位小数：看百分位。百分位上是 8，大于 5，要向前一位进 1：0.9 进 1 变成 1.0。`, lines: [{ t: `${n} ≈ 1.0（保留一位小数）`, c: INK.red }],
      ask: { q: '保留一位小数的近似数 1.0，末尾的 0 能去掉吗？', opts: ['不能', '能'], a: '不能', ok: '对！1.0 表示精确到十分位。', no: '不能去掉：1.0 表示精确到十分位，写成 1 就变成精确到个位了。' } },
    { say: '保留整数，看十分位：9 大于 5，进 1，是 1。注意：表示近似数时，小数末尾的 0 不能去掉。保留整数，表示精确到个位；保留一位小数，精确到十分位；保留两位小数，精确到百分位。', lines: [{ t: `${n} ≈ 1（保留整数）`, c: INK.plum }] }],
    tryit: () => { const p = SK.decApprox.gen(); const a = p.a[0]; return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: shuffle(uniq([a, a.replace(/0+$/, '').replace(/\.$/, '') || '0', ds(+a + (a.includes('.') ? 10 ** -a.split('.')[1].length : 1)), (+a).toFixed(Math.max(0, (a.split('.')[1] || '').length + 1))]).filter(x => x)).slice(0, 4), explain: p.explain }; },
    why: '求小数的近似数，看要保留的那一位的下一位，用四舍五入。近似数末尾的 0 不能去掉，因为它表示精确到哪一位。', ask: '1.0 和 1 作为近似数，有什么不同？' });
}
