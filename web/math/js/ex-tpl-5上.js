'use strict';
/* ============ 五年级上册：例题讲解模板 · 第 1～4 单元（小数乘法、位置、小数除法、可能性） ============
   和四年级一样：情境 → 画一画、摆一摆 → 算式和道理。黑板 T4x_board 来自 ex-tpl-4下.js。
   左边写"想法"（x≈250 的小字），右边画竖式或图。 */

/** 在主画面 sc.m 里新开一个小组（换页 clear 时一起清掉） */
const G5 = sc => { const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); return g; };
/** 竖式里的小数点：画成一个小圆点，放在两个数字之间的右下角 */
const H5dot = (par, x, y, s = 40, c = INK.red) => D.circ(par, x, y + s * 0.34, Math.max(3, s * 0.08), { f: c, s: 'none' });
/** 一行竖式数字（末位对齐在 xr），str 可以带小数点；cf(i, d) 可以给第 i 个数字单独上色。返回 { X(i), L } */
function H5num(par, str, y, { xr = 720, cw = 48, s = 40, c = INK.ink, cf } = {}) {
  const digs = str.replace('.', ''), k = str.indexOf('.'), L = digs.length, X = i => xr - (L - 1 - i) * cw;
  digs.split('').forEach((d, i) => D.text(par, X(i), y, d, { s, w: 700, c: cf ? cf(i, d) : c }));
  if (k > 0) H5dot(par, X(k - 1) + cw / 2, y, s);
  return { X, L };
}
const CNU = ['', '十', '百', '千', '万', '十万'];
const DPN = ['十分位', '百分位', '千分位', '万分位', '十万分位'], INTN = ['个位', '十位', '百位', '千位', '万位'];
const T10 = n => ['1', '10', '100', '1000', '10000', '100000'][n];
const NL = (t, o = {}) => Object.assign({ t, x: 250, s: 26 }, o);       // 左边的一行"想法"
const dpS = s => (String(s).split('.')[1] || '').length;              // 字符串里的小数位数（保留末尾的 0）
/** 选项：几位 / 几倍 */
const OPT5 = (a, c, suf = '') => HI.ch4(a, c.filter(x => x > 0)).map(v => v + suf);
/** 表格：rows 的第一行是表头；cw 可以是数组（每列宽度） */
function H5tab(g, x, y, rows, { cw = 120, ch = 44, s = 20, hc = '#DDEEFB', c = INK.ink } = {}) {
  const W = i => Array.isArray(cw) ? cw[i] : cw, X = i => x + [...Array(i).keys()].reduce((t, k) => t + W(k), 0);
  rows.forEach((row, r) => row.forEach((t, i) => { D.rect(g, X(i), y + r * ch, W(i), ch, { f: r ? '#fff' : hc, s: '#9fb7d3', sw: 2, r: 0 }); D.text(g, X(i) + W(i) / 2, y + r * ch + ch / 2, String(t), { s, w: r ? 600 : 700, c }); }));
}
/** 循环小数的简便写法：一个字一个字地写，在 dots 指定的数字上面点圆点 */
function H5rep(g, x, y, str, dots = [], { s = 34, c = INK.ink, a = 'middle' } = {}) {
  const cw = s * 0.62, ws = [...str].map(ch => ch === '.' ? cw * 0.5 : /[0-9]/.test(ch) ? cw : cw * 1.6), tot = ws.reduce((t, w) => t + w, 0); let cx = a === 'middle' ? x - tot / 2 : x;
  [...str].forEach((ch, k) => { const xm = cx + ws[k] / 2; D.text(g, xm, y, ch, { s, w: 700, c }); if (dots.includes(k)) D.circ(g, xm, y - s * 0.62, Math.max(2.5, s * 0.07), { f: INK.red, s: 'none' }); cx += ws[k]; });
}

/* ───────────── 第 1 单元 小数乘法 ───────────── */
/** 一道小数乘法的竖式步骤：看作整数 → 整数乘法 → 数小数位数点小数点 →（去掉末尾的 0） */
function H5mulSteps({ a, b, unit = '', clear = true, first = true }) {
  const da = dpS(a), db = dpS(b), A = +a.replace('.', ''), B = +b.replace('.', ''), P = A * B, n = da + db;
  const Ps = String(P), full = Ps.padStart(n + 1, '0'), pad = full.length - Ps.length, prod = n ? full.slice(0, -n) + '.' + full.slice(-n) : full, simp = ds(+prod), trail = n ? (prod.match(/0+$/) || [''])[0].length : 0;
  const xr = 740, cw = 48, ya = 150, yb = 212, Bs = String(B), multi = Bs.length > 1, yl1 = 248, yP = multi ? 438 : 290, yl2 = multi ? 396 : 0;
  const parts = multi ? Bs.split('').reverse().map((d, j) => ({ v: A * +d, j })).filter(p => p.v > 0) : [];
  const unitT = unit ? `（${unit}）` : '';
  const wMax = Math.max(a.replace('.', '').length, b.replace('.', '').length, full.length, ...parts.map(p => String(p.v).length + p.j));
  const steps = [
    { say: `${a} × ${b} 怎样算？先把小数看作整数：${da ? `${a} 的小数点向右移动 ${da} 位，变成 ${A}，扩大到原来的 ${T10(da)} 倍` : `${a} 本来就是整数`}；${db ? `${b} 的小数点向右移动 ${db} 位，变成 ${B}，扩大到原来的 ${T10(db)} 倍` : `${b} 是整数，不用变`}。`, clear,
      draw: async sc => { const g = G5(sc); sc.mc = g; H5num(g, a, ya, { xr, cw }); H5num(g, b, yb, { xr, cw }); D.text(g, xr - (Math.max(a.replace('.', '').length, b.replace('.', '').length) + 0.4) * cw, yb, '×', { s: 40, w: 700 }); D.line(g, xr - (wMax + 0.9) * cw, yl1, xr + cw * 0.6, yl1, { w: 3 }); await g.pop(); },
      lines: [da ? NL(`${a} → ${A}（扩大到它的 ${T10(da)} 倍）`, { x: 240, s: 24 }) : null, db ? NL(`${b} → ${B}（扩大到它的 ${T10(db)} 倍）`, { x: 240, s: 24 }) : null].filter(Boolean),
      ask: first ? (da ? { q: `${a} 看作 ${A}，扩大到了原来的多少倍？`, opts: OPT5(+T10(da), [10, 100, 1000], ' 倍'), a: T10(da) + ' 倍', ok: '对！小数点向右移动一位，就扩大到 10 倍。', no: `小数点向右移动 ${da} 位，扩大到原来的 ${T10(da)} 倍。` }
        : { q: `${b} 看作 ${B}，扩大到了原来的多少倍？`, opts: OPT5(+T10(db), [10, 100, 1000], ' 倍'), a: T10(db) + ' 倍', ok: '对！', no: `小数点向右移动 ${db} 位，扩大到原来的 ${T10(db)} 倍。` }) : undefined },
    { say: `按整数乘法计算：${A} × ${B} = ${P}。${multi ? `先用 ${Bs.slice(-1)} 去乘，再用十位上的 ${Bs.slice(-2, -1)} 去乘，最后把两次的积加起来。` : ''}`,
      draw: async sc => { const g = G5(sc); parts.forEach((p, k) => H5num(g, String(p.v), 290 + k * 58, { xr: xr - p.j * cw, cw, c: k ? '#a8680c' : '#1f6aa3' })); if (multi) D.line(g, xr - (wMax + 0.9) * cw, yl2, xr + cw * 0.6, yl2, { w: 3 }); H5num(g, Ps, yP, { xr, cw, c: INK.sky }); await g.pop(); },
      lines: [NL(`${A} × ${B} = ${P}`, { x: 240 })] },
    { say: `两个因数一共扩大到原来的 ${T10(n)} 倍，积 ${P} 也就扩大到了原来的 ${T10(n)} 倍。要求原来的积，就把 ${P} 缩小到它的${CNU[n]}分之一：因数中一共有 ${n} 位小数，就从积的右边起数出 ${n} 位，点上小数点。${pad ? `积只有 ${Ps.length} 位，不够 ${n} 位，要在前面用 0 补足。` : ''}`,
      draw: async sc => {
        const g = G5(sc), lab = (y, t, c = INK.plum) => D.text(g, xr + 44, y, t, { s: 22, w: 700, c, a: 'start' });
        if (da) lab(ya, `${da} 位小数`); if (db) lab(yb, `${db} 位小数`); await g.pop();
        const L = full.length, X = i => xr - (L - 1 - i) * cw;
        for (let t = 0; t < n; t++) { const x1 = X(L - 1 - t) + cw / 2, x2 = x1 - cw; const h = G5(sc); D.arc(h, x1 - 2, yP + 30, x2 + 4, yP + 30, { c: INK.plum, h: 14, up: -1 }); D.text(h, x1 - cw / 2, yP + 58, t + 1, { s: 16, w: 700, c: INK.plum }); await h.pop(160); }
        if (pad) { const z = G5(sc); for (let i = 0; i < pad; i++) D.text(z, X(i), yP, '0', { s: 40, w: 700, c: INK.red }); await z.pop(); }
        const dg = G5(sc); if (n) H5dot(dg, X(L - 1 - n) + cw / 2, yP, 40); lab.call(null, yP, `${n} 位小数`, INK.red); await dg.pop();
      },
      lines: [NL(`${P} → ${prod}（缩小到它的 1/${T10(n)}）`, { x: 240, s: 24, c: INK.red })],
      ask: first ? { q: `${a} × ${b}，两个因数一共有几位小数？`, opts: OPT5(n, [n, n + 1, n - 1, n + 2], ' 位'), a: n + ' 位', ok: `对！所以从积的右边起数出 ${n} 位。`, no: `${a} 有 ${da} 位，${b} 有 ${db} 位，一共 ${n} 位。` } : undefined }];
  if (trail) steps.push({ say: `积是 ${prod}，小数部分末尾的 0 可以去掉，${prod} = ${simp}（小数的性质）。`, draw: async sc => { const g = G5(sc), L = full.length; for (let i = 0; i < trail; i++) { const x = xr - i * cw; D.line(g, x - 16, yP + 18, x + 16, yP - 18, { c: INK.red, w: 4 }); } await g.pop(); }, lines: [NL(`${prod} = ${simp}`, { x: 240 })],
    ask: { q: `${prod} 末尾的 0 可以去掉吗？`, opts: ['可以，大小不变', '不可以'], a: '可以，大小不变', ok: '对！', no: '小数末尾的 0 去掉，大小不变，所以写成 ' + simp + '。' } });
  steps.push({ say: `所以 ${a} × ${b} = ${simp}${unitT}。`, lines: [NL(`${a} × ${b} = ${simp}${unitT}`, { x: 240, c: INK.red, s: 28 })] });
  return steps;
}
/** 小数乘法：items 一道一道算；pre = 开头自己的几步（看作 95 角、面积图……）；post = 结尾几步（验算、近似数……） */
function T5_mul({ items, title, story, pre = [], post = [], pic, tryit, why, ask }) {
  const steps = [...pre];
  items.forEach((it, k) => steps.push(...H5mulSteps({ ...it, clear: k > 0 || pre.length > 0, first: k === 0 })));
  steps.push(...post);
  return T4x_board({ title, story, pic, steps, y0: 150, dy: 54, tryit, why, ask });
}
/** 面积图：长 a 米、宽 b 米（都是一位小数），每个小方格边长 0.1 m，面积 0.01 m² */
function H5areaPre(a, b) {
  const na = Math.round(a * 10), nb = Math.round(b * 10), S = Math.min(26, 660 / na, 230 / nb), X = 480 - na * S / 2, Y = 110;
  return [
    { say: `先算宣传栏的面积：${a} × ${b}。用方格图来看：每个小方格的边长是 0.1 m，面积是 0.01 m²。`, draw: async sc => {
      const g = G5(sc); sc.ag = g; for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) D.rect(g, X + i * S, Y + j * S, S, S, { f: '#fff', s: '#c9b98f', sw: 1, r: 0 });
      for (let i = 0; i <= na; i += 10) D.line(g, X + i * S, Y - 6, X + i * S, Y + nb * S + 6, { c: '#7a5a10', w: 2.5 });
      D.text(g, 480, Y - 24, `长 ${a} m`, { s: 22, w: 700 }); D.text(g, X - 14, Y + nb * S / 2, `宽 ${b} m`, { s: 22, w: 700, a: 'end' }); await g.pop(); },
      ask: { q: '每个小方格的面积是多少？', opts: ['0.01 m²', '0.1 m²', '1 m²'], a: '0.01 m²', ok: '对！0.1 m × 0.1 m = 0.01 m²。', no: '边长 0.1 m 的正方形，面积是 0.01 m²（1 m² 的百分之一）。' } },
    { say: `长 ${a} m 里有 ${na} 个 0.1 m，宽 ${b} m 里有 ${nb} 个 0.1 m。宣传栏一共有 ${na} × ${nb} = ${na * nb} 个小方格。`, draw: async sc => {
      for (let j = 0; j < nb; j++) { const g = G5(sc); for (let i = 0; i < na; i++) D.rect(g, X + i * S + 1, Y + j * S + 1, S - 2, S - 2, { f: '#F6C89A', s: 'none', r: 0, o: 0.85 }); await g.pop(90); } },
      y: Y + nb * S + 60, lines: [{ t: `${na} × ${nb} = ${na * nb}（个）`, s: 28 }] },
    { say: `${na * nb} 个 0.01 m² 是 ${ds(na * nb / 100)} m²。所以 ${a} × ${b} = ${ds(na * nb / 100)}。下面用竖式算一算，看看结果是不是一样。`, lines: [{ t: `${na * nb} 个 0.01 m² = ${ds(na * nb / 100)} m²`, s: 28, c: INK.red }] }];
}

/* ───────────── 第 2 单元 位置 ───────────── */
/** 教室座位：6 列 5 行，先列后行 */
function T5_seat({ title, story, me = [2, 3, '张亮'], pair = [[4, 5, '王艳'], [5, 4, '赵雪']], find = [6, 3, '王乐'] }) {
  const C = 6, R = 5, X = i => 150 + (i - 1) * 86, Y = j => 420 - (j - 1) * 62, desk = (g, i, j, f = '#F2E2C4', s = '#9b7b45') => D.rect(g, X(i) - 30, Y(j) - 13, 60, 26, { f, s, sw: 2, r: 5 });
  const pic = sc => { for (let i = 1; i <= C; i++) for (let j = 1; j <= R; j++) desk(sc.m, i, j); for (let i = 1; i <= C; i++) D.text(sc.m, X(i), 466, `第 ${i} 列`, { s: 17, w: 600, c: '#6D6472' }); for (let j = 1; j <= R; j++) D.text(sc.m, 66, Y(j), `第 ${j} 行`, { s: 17, w: 600, c: '#6D6472' }); D.text(sc.m, X(3.5), 500, '讲　台', { s: 18, w: 700, c: '#a8680c' }); desk(sc.m, me[0], me[1], INK.red, '#a02a1d'); };
  const name = (g, [i, j, t], c = INK.plum) => { desk(g, i, j, c, '#fff'); D.text(g, X(i), Y(j) - 26, t, { s: 17, w: 700, c }); };
  return T4x_board({ title, story, pic, y0: 140, dy: 54, steps: [
    { say: `${me[2]}坐在哪里？竖排叫作列，横排叫作行。确定第几列，一般从左往右数（观察者面对同学们）。${me[2]}在第 ${me[0]} 列。`, draw: async sc => { const g = G5(sc); D.rect(g, X(me[0]) - 38, Y(R) - 26, 76, Y(1) - Y(R) + 52, { f: '#BFE0F7', s: INK.sky, sw: 2, r: 10, o: 0.6 }); g.el.parentNode.insertBefore(g.el, g.el.parentNode.firstChild); await g.pop(); } },
    { say: `确定第几行，一般从前往后数。${me[2]}在第 ${me[1]} 行。`, draw: async sc => { const g = G5(sc); D.rect(g, X(1) - 40, Y(me[1]) - 22, X(C) - X(1) + 80, 44, { f: '#FFE07A', s: INK.gold, sw: 2, r: 10, o: 0.5 }); g.el.parentNode.insertBefore(g.el, g.el.parentNode.firstChild); await g.pop(); },
      ask: { q: `${me[2]}在第几行？`, opts: shuffle(uniq([me[1], me[0], me[1] + 1, me[1] - 1].filter(v => v > 0))).slice(0, 3).map(v => `第 ${v} 行`), a: `第 ${me[1]} 行`, ok: '对！从前往后数。', no: `从前往后数，${me[2]}在第 ${me[1]} 行。` } },
    { say: `第 ${me[0]} 列、第 ${me[1]} 行，可以用数对（${me[0]}，${me[1]}）表示，读作“${me[0]}，${me[1]}”。先写列，再写行，中间用逗号隔开，两边加上括号。`, lines: [NL(`（${me[0]}，${me[1]}）`, { x: 800, s: 44, c: INK.red }), NL('列　　行', { x: 800, s: 20, c: '#6D6472' })],
      ask: { q: `数对（${me[0]}，${me[1]}）里的 ${me[0]} 表示什么？`, opts: [`第 ${me[0]} 列`, `第 ${me[0]} 行`, `第 ${me[0]} 个同学`], a: `第 ${me[0]} 列`, ok: '对！先列后行。', no: `数对的第一个数表示列：第 ${me[0]} 列。` } },
    { y: 290, say: `${pair[0][2]}在第 ${pair[0][0]} 列、第 ${pair[0][1]} 行，用数对（${pair[0][0]}，${pair[0][1]}）表示；${pair[1][2]}在第 ${pair[1][0]} 列、第 ${pair[1][1]} 行，用（${pair[1][0]}，${pair[1][1]}）表示。`, draw: async sc => { const g = G5(sc); name(g, pair[0], INK.plum); name(g, pair[1], INK.jade); await g.pop(); },
      lines: [NL(`${pair[0][2]}（${pair[0][0]}，${pair[0][1]}）`, { x: 800, c: INK.plum }), NL(`${pair[1][2]}（${pair[1][0]}，${pair[1][1]}）`, { x: 800, c: INK.jade })],
      ask: { q: `（${pair[0][0]}，${pair[0][1]}）和（${pair[1][0]}，${pair[1][1]}）表示的位置相同吗？`, opts: ['不相同', '相同'], a: '不相同', ok: '对！两个数的顺序不同，位置也不同。', no: '一个是第 4 列第 5 行，一个是第 5 列第 4 行，位置不同。' } },
    { say: `数对（${find[0]}，${find[1]}）表示的是${find[2]}的位置：先找第 ${find[0]} 列，再在这一列里找第 ${find[1]} 行。`, draw: async sc => { const g = G5(sc); name(g, find, '#1f6aa3'); await g.pop(); }, lines: [NL(`${find[2]}（${find[0]}，${find[1]}）`, { x: 800, c: '#1f6aa3' })] },
    { say: '用数对表示位置，先表示第几列，再表示第几行。同一列的数对，第一个数相同；同一行的数对，第二个数相同。', lines: [NL('先列后行', { x: 800, s: 32, c: INK.red })] }],
    tryit: () => { const p = SK.pairRead.gen(); return { q: p.pic + '<br>' + p.q.replace('（⟦⟧，⟦⟧）', '用数对表示是？'), a: `（${p.a[0]}，${p.a[1]}）`, opts: shuffle(uniq([`（${p.a[0]}，${p.a[1]}）`, `（${p.a[1]}，${p.a[0]}）`, `（${p.a[0] + 1}，${p.a[1]}）`, `（${p.a[0]}，${p.a[1] + 1}）`])).slice(0, 4), explain: p.explain }; },
    why: '只说“第几列”或“第几行”，都不能确定一个位置；用列和行两个数组成数对，就能确定一个位置。先列后行，顺序不能颠倒。', ask: '为什么（4，5）和（5，4）不是同一个位置？' });
}
/** 动物园示意图：在方格线的交点上，列、行都从 0 开始 */
function T5_zoo({ title, story, gate = [3, 0, '大门'], known = [[3, 5, '熊猫馆'], [1, 4, '大象馆'], [6, 4, '海洋馆'], [2, 2, '猴山']], mark = [[0, 1, '狮虎山'], [1, 5, '猩猩馆'], [5, 5, '飞禽馆']] }) {
  const s = 56, gx = 150, gy = 90, COL = ['#E05A47', '#3D8FD1', '#2FA58A', '#8E6BCF', '#F2B135', '#c0392b', '#1f6aa3'];
  const put = (sc, [i, j, t], c, guide) => { const g = G5(sc), [x, y] = sc.G.P(i, j); if (guide) { D.line(g, x, y, x, sc.G.P(i, 0)[1], { c, w: 2, dash: '6 5' }); D.line(g, x, y, sc.G.P(0, j)[0], y, { c, w: 2, dash: '6 5' }); } D.circ(g, x, y, 9, { f: c, s: '#fff', sw: 3 }); D.text(g, x + 12, y - 16, t, { s: 18, w: 700, c, a: 'start' }); return g.pop(); };
  const pic = sc => { sc.G = D.grid(sc.m, gx, gy, 6, 6, s, { ls: 18, c: '#9fc89a' }); D.rect(sc.m, gx - 8, gy - 8, 6 * s + 16, 6 * s + 16, { f: 'none', s: '#7bb36f', sw: 2, r: 8 }); };
  return T4x_board({ title, story, pic, y0: 140, dy: 56, steps: [
    { say: `先看大门：大门在第 ${gate[0]} 列、第 ${gate[1]} 行的交点上，用数对（${gate[0]}，${gate[1]}）表示。这张图的列和行都是从 0 开始数的。`, draw: async sc => { await put(sc, gate, '#a8680c', true); }, lines: [NL(`大门（${gate[0]}，${gate[1]}）`, { x: 740, c: '#a8680c' })],
      ask: { q: `数对（${gate[0]}，${gate[1]}）里的 ${gate[1]} 表示什么？`, opts: [`第 ${gate[1]} 行`, `第 ${gate[1]} 列`, '没有意思'], a: `第 ${gate[1]} 行`, ok: '对！第二个数表示行。', no: `先列后行：第二个数 ${gate[1]} 表示第 ${gate[1]} 行。` } },
    { say: `${known[0][2]}在哪里？从 0 往右数到第 ${known[0][0]} 列，再往上数到第 ${known[0][1]} 行：${known[0][2]}在（${known[0][0]}，${known[0][1]}）。`, draw: async sc => { await put(sc, known[0], COL[0], true); },
      ask: { q: `${known[0][2]}的位置用数对表示是？`, opts: shuffle([`（${known[0][0]}，${known[0][1]}）`, `（${known[0][1]}，${known[0][0]}）`, `（${known[0][0]}，${known[0][1] - 1}）`]), a: `（${known[0][0]}，${known[0][1]}）`, ok: '对！', no: `先数列再数行：（${known[0][0]}，${known[0][1]}）。` }, lines: [NL(`${known[0][2]}（${known[0][0]}，${known[0][1]}）`, { x: 740, c: COL[0] })] },
    { say: `用同样的方法表示其他场馆：${known.slice(1).map(p => `${p[2]}（${p[0]}，${p[1]}）`).join('，')}。`, draw: async sc => { for (const [k, p] of known.slice(1).entries()) await put(sc, p, COL[k + 1]); }, lines: known.slice(1).map((p, k) => NL(`${p[2]}（${p[0]}，${p[1]}）`, { x: 740, c: COL[k + 1] })) },
    { say: `反过来，根据数对在图上找位置：${mark.map(p => `${p[2]}（${p[0]}，${p[1]}）`).join('，')}。先找列，再找行。`, draw: async sc => { for (const [k, p] of mark.entries()) await put(sc, p, COL[(k + 4) % COL.length], true); },
      ask: { q: `${mark[0][2]}（${mark[0][0]}，${mark[0][1]}）在哪里？`, opts: ['最左边那条竖线上', '最下面那条横线上', '图的外面'], a: '最左边那条竖线上', ok: '对！第 0 列就是最左边那条竖线。', no: '列数是 0，就在最左边那条竖线上，再往上数 1 行。' } },
    { say: '在方格图上，用数对可以准确地表示每个点的位置；知道了数对，也能找到这个点。', lines: [NL('数对（列，行）', { x: 740, s: 30, c: INK.red })] }],
    tryit: () => { const p = SK.pairFind.gen(); return { q: p.pic + '<br>' + p.q, a: p.a, opts: p.opts, explain: p.explain }; },
    why: '方格图上的点都在线和线的交点上，数对的第一个数是竖线（列）的编号，第二个数是横线（行）的编号。', ask: '（0，0）在图上的哪里？' });
}

/* ───────────── 第 3 单元 小数除法 ───────────── */
/** 小数除法竖式（除数是整数），自动一位一位地除：dvd = 被除数（字符串），b = 除数；
    dp = 除不尽时最多商到几位小数；pad = 被除数末尾有几个 0 是为了移动小数点补上的（标金色）；
    pre / post = 前后自己写的几步；asks = { first, dot, zero, last } 可以换掉默认的提问；res = 最后写的结果（默认 dvd ÷ b = 商） */
function T5_ldiv({ dvd, b, title, story, dp = 2, pad = 0, more = false, pre = [], post = [], asks = {}, res, resUnit = '', tryit, why, ask, X0 = 640 }) {
  const [ip, fp0 = ''] = dvd.split('.'), P = ip.length, digs = (ip + fp0).split('').map(Number), nOrig = digs.length;
  const pn = i => i < P ? INTN[P - 1 - i] : DPN[i - P], un = i => i < P ? ['一', '十', '百', '千'][P - 1 - i] : DPN[i - P].replace('位', '之一');
  const plan = []; let cur = 0, started = false, row = 0, hasDot = fp0 !== '', qdot = false, skip = [], qs = '';
  for (let i = 0; i < 40; i++) {
    const ev = { ops: [] };
    if (i >= digs.length) { if (!started || cur === 0 || i - P >= dp) break; digs.push(0); if (!hasDot) { ev.ops.push(['ddot']); hasDot = true; ev.ddot = true; } ev.ops.push(['addz', i]); ev.zero = true; }
    const d = digs[i], before = cur; cur = cur * 10 + d;
    if (!started && cur < b && i < P - 1) { skip.push(cur); continue; }
    if (row > 0) ev.ops.push(['bring', cur, i, row]);
    if (i === P && !qdot) { ev.ops.push(['qdot']); qdot = true; ev.dot = true; }
    const qq = Math.floor(cur / b), pr = qq * b, rm = cur - pr;
    ev.ops.push(['q', i, qq]);
    if (qq > 0) { ev.ops.push(['prod', pr, i, row + 1], ['rem', rm, i, row + 2, String(cur).length]); row += 2; }
    Object.assign(ev, { i, d, before, cur, qq, pr, rm, skip: skip.splice(0), first: !started, brought: ev.ops[0] && ev.ops[0][0] === 'bring' || ev.zero });
    if (i === P && qs) qs += '.'; else if (i === P) qs += '0.';
    qs += qq; started = true; cur = rm; plan.push(ev);
  }
  const endRem = cur, ncol = digs.length, rows = Math.max(2, row);
  const Y0 = 172, dy = Math.min(60, (504 - Y0) / rows), s = Math.min(40, dy * 0.72), cw = Math.max(34, s * 1.12), xd = i => X0 + i * cw, rowY = r => Y0 + r * dy, Yq = Y0 - Math.max(dy, 48) * 1.02;
  const qShow = (qs.replace(/^0+(?=\d)/, '') || '0') + (more && endRem ? '…' : '');
  const goldC = '#C98A0B';
  const init = sc => {
    const g = G5(sc); g.o = 1; g.ap(); sc.dv = { g, reg: {} };
    D.text(g, X0 - cw / 2 - 24, Y0, String(b), { s, w: 700, c: INK.sky, a: 'end' });
    D.path(g, `M${X0 - cw / 2 - 16} ${Y0 + s * 0.66} Q${X0 - cw / 2 - 2} ${Y0} ${X0 - cw / 2} ${Y0 - s * 0.66} L${xd(ncol - 1) + cw / 2 + 6} ${Y0 - s * 0.66}`, { c: INK.ink, w: 3 });
    for (let i = 0; i < nOrig; i++) D.text(g, xd(i), Y0, String(digs[i]), { s, w: 700, c: i >= nOrig - pad ? goldC : INK.ink });
    if (fp0 !== '') H5dot(g, xd(P - 1) + cw / 2, Y0, s);
  };
  const reg = (sc, key) => { sc.dv.reg[key]?.el.remove(); const e = G5(sc); sc.dv.reg[key] = e; return e; };
  const num = (e, val, end, r, c = INK.ink, lastC) => { const str = String(val); str.split('').forEach((dd, k) => D.text(e, xd(end - (str.length - 1 - k)), rowY(r), dd, { s, w: 700, c: lastC && k === str.length - 1 ? lastC : c })); return str.length; };
  const O = {
    async q(sc, i, v) { const e = reg(sc, 'q' + i); D.text(e, xd(i), Yq, String(v), { s, w: 700, c: INK.red }); await e.pop(220); },
    async qdot(sc) { const e = reg(sc, 'qd'); H5dot(e, xd(P - 1) + cw / 2, Yq, s); await e.pop(220); },
    async ddot(sc) { const e = reg(sc, 'dd'); H5dot(e, xd(P - 1) + cw / 2, Y0, s, goldC); await e.pop(220); },
    async addz(sc, i) { const e = reg(sc, 'z' + i); D.text(e, xd(i), Y0, '0', { s, w: 700, c: goldC }); await e.pop(220); },
    async prod(sc, v, end, r) { const e = reg(sc, 'p' + r), L = num(e, v, end, r); D.text(e, xd(end - L) - 4, rowY(r), '−', { s: s * 0.85, w: 700, c: INK.red }); await e.pop(220); },
    async rem(sc, v, end, r, w) { const e = reg(sc, 'm' + r); D.line(e, xd(end) - cw * (w - 0.5) - 10, rowY(r) - dy / 2, xd(end) + cw / 2, rowY(r) - dy / 2, { w: 2.5 }); num(e, v, end, r, INK.jade); await e.pop(220); },
    async bring(sc, v, i, r) { const e = reg(sc, 'm' + r); D.line(e, xd(i) - cw * (String(v).length - 0.5) - 10, rowY(r) - dy / 2, xd(i) + cw / 2, rowY(r) - dy / 2, { w: 2.5 }); num(e, v, i, r, INK.jade, INK.sky); D.path(e, `M${xd(i)} ${Y0 + s * 0.55} L${xd(i)} ${rowY(r) - s * 0.62}`, { c: INK.sky, w: 2, dash: '4 4' }); await e.pop(220); }
  };
  const evSay = (ev, k) => {
    const t = [];
    if (ev.skip.length) t.push(`${ev.skip.join('、')} 比 ${b} 小，不够商 1，所以看 ${ev.cur}。`);
    if (ev.zero) t.push(`${ev.ddot ? `被除数 ${dvd} 是整数，先在个位右下角点上小数点，` : ''}还有余数 ${ev.before}，在余数后面添 0 继续除：${ev.cur} 表示 ${ev.cur} 个${un(ev.i)}。`);
    else if (ev.brought) t.push(`把${pn(ev.i)}上的 ${ev.d} 落下来，合成 ${ev.cur}。`);
    if (ev.dot) t.push('商到十分位了，先在商里点上小数点，它要和被除数的小数点对齐。');
    if (ev.qq > 0) t.push(`${ev.cur} 除以 ${b}，商 ${ev.qq}，写在${pn(ev.i)}上；${ev.qq} × ${b} = ${ev.pr}，${ev.cur} − ${ev.pr} = ${ev.rm}。`);
    else t.push(`${ev.cur} 比 ${b} 小，不够商 1，${pn(ev.i)}上商 0${ev.i === P - 1 ? '' : '占位'}。`);
    if (k === plan.length - 1) t.push(ev.rm === 0 ? '余数是 0，除尽了。' : more ? `余数还是 ${ev.rm}，这样可以一直除下去，永远除不完。` : `已经商到${pn(ev.i)}了。`);
    return t.join('');
  };
  const firstZero = plan.findIndex(e => e.zero), dotK = plan.findIndex(e => e.dot);
  const dsteps = plan.map((ev, k) => {
    let a;
    if (k === dotK) a = asks.dot ?? { q: '商的小数点应该点在哪里？', opts: ['和被除数的小数点对齐', '和除数的末位对齐', '写在商的最后'], a: '和被除数的小数点对齐', ok: '对！商的小数点要和被除数的小数点对齐。', no: '按整数除法去除，商的小数点要和被除数的小数点对齐。' };
    else if (k === firstZero) a = asks.zero ?? { q: `余数后面添 0，${ev.cur} 表示 ${ev.cur} 个什么？`, opts: shuffle(['十分之一', '百分之一', '一']), a: un(ev.i), ok: '对！', no: `这一位是${pn(ev.i)}，所以表示 ${ev.cur} 个${un(ev.i)}。` };
    else if (k === 0) a = asks.first;
    else if (k === plan.length - 1) a = asks.last;
    const last = k === plan.length - 1;
    return { say: evSay(ev, k), ask: a, draw: async sc => { if (k === 0) init(sc); for (const [nm, ...args] of ev.ops) await O[nm](sc, ...args); if (last && more && ev.rm) { const e = reg(sc, 'more'); D.text(e, xd(ev.i) + cw * 0.8, Yq, '…', { s, w: 700, c: INK.red }); await e.pop(); } },
      lines: last ? [NL(res || `${dvd} ÷ ${b} = ${qShow}${resUnit}`, { c: INK.red, s: 30 })] : [] };
  });
  return T4x_board({ title, story, steps: [...pre, ...dsteps, ...post], y0: 150, dy: 52, tryit, why, ask });
}
/** 小数除法的"试一试"：从本领出题，干扰项是小数点点错的商 */
const TRYD = sid => () => { const p = SK[sid].gen(), a = String(p.a[0]); return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: shuffle(uniq([a, ds(+a * 10), ds(+a / 10), ds(+a + 1)]).slice(0, 4)), explain: p.explain }; };

/* ───────────── 第 4 单元 可能性 ───────────── */
/** 抽签：三张卡片倒扣，一张一张翻开 */
function T5_cards({ title, story, cards = ['唱歌', '跳舞', '朗诵'], who = ['小明', '小丽', '小红'], seq = [1, 2, 0] }) {
  const X = k => 260 + k * 220, Y = 110, W = 130, H = 170;
  const back = (g, k) => { D.rect(g, X(k) - W / 2, Y, W, H, { f: '#7FB3E6', s: '#2d5f8f', sw: 3, r: 14 }); for (let t = 1; t < 6; t++) D.line(g, X(k) - W / 2 + 10, Y + t * 28, X(k) + W / 2 - 10, Y + t * 28, { c: '#ffffff66', w: 2 }); D.text(g, X(k), Y + H / 2, '?', { s: 56, w: 700, c: '#fff' }); };
  const face = (g, k, t, who2) => { D.rect(g, X(k) - W / 2, Y, W, H, { f: '#FFF7E0', s: INK.gold, sw: 3, r: 14 }); D.text(g, X(k), Y + H / 2, t, { s: 34, w: 700, c: INK.red }); D.text(g, X(k), Y + H + 26, `${who2}抽到`, { s: 20, w: 700, c: INK.plum }); };
  const pic = sc => { sc.bk = cards.map((_, k) => { const g = G5(sc); back(g, k); g.o = 1; g.ap(); return g; }); };
  const flip = (k, who2) => async sc => { await sc.bk[k].to({ o: 0 }, 200); const g = G5(sc); face(g, k, cards[seq[k]] ?? cards[k], who2); await g.pop(); };
  const [c0, c1, c2] = [cards[seq[0]], cards[seq[1]], cards[seq[2]]];
  return T4x_board({ title, story, pic, y0: 362, dy: 44, steps: [
    { say: `${who[0]}第一个抽签。三张卡片都扣着，他可能抽到${cards[0]}，可能抽到${cards[1]}，也可能抽到${cards[2]}。`, lines: ['三种情况都有可能'],
      ask: { q: `${who[0]}可能会抽到什么节目？`, opts: ['三种都有可能', `一定是${cards[0]}`, `不可能是${cards[2]}`], a: '三种都有可能', ok: '对！哪一张都可能被抽到。', no: '三张卡片都扣着，三种节目都有可能。' } },
    { say: `${who[0]}抽到了${c0}。还剩两张：${who[1]}可能抽到${c1}，也可能抽到${c2}，不可能抽到${c0}了。`, draw: flip(0, who[0]), lines: [{ t: `${who[1]}：可能是${c1}或${c2}，不可能是${c0}`, s: 28 }],
      ask: { q: `${who[1]}可能抽到${c0}吗？`, opts: ['不可能', '可能', '一定'], a: '不可能', ok: `对！${c0}已经被抽走了。`, no: `${c0}那张已经被${who[0]}抽走了，所以不可能。` } },
    { say: `${who[1]}抽到了${c1}。最后只剩一张了，${who[2]}一定会抽到${c2}。`, draw: async sc => { await flip(1, who[1])(sc); await flip(2, who[2])(sc); }, lines: [{ t: `${who[2]}：一定是${c2}`, c: INK.red, s: 28 }],
      ask: { q: `${who[2]}会抽到什么？`, opts: [`一定是${c2}`, `可能是${c0}`, `可能是${c1}`], a: `一定是${c2}`, ok: '对！只剩一张，结果是确定的。', no: `只剩${c2}这一张，所以一定是${c2}。` } },
    { say: '有些事情的结果是确定的，用“一定”或“不可能”来描述；有些事情的结果是不确定的，用“可能”来描述。', lines: [{ t: '确定：一定、不可能　　不确定：可能', c: INK.plum, s: 28 }] }],
    tryit: () => { const p = SK.probWord.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; },
    why: '还没抽的时候，几张卡片都可能被抽到，结果不确定；被抽走的不可能再抽到；只剩一种时，结果就确定了。', ask: '“一定”“可能”“不可能”，哪些是确定的？' });
}
/** 摸棋子 / 摸球：一次一次摸，记录颜色。rec = 记录的结果（和课本一样）；box = 盒子里实际放的 */
function T5_draw({ title, story, cols = [['红', '#E05A47'], ['蓝', '#3D8FD1']], rec = [16, 4], box = [4, 1], what = '棋子' }) {
  const N = rec.reduce((a, b) => a + b, 0), seq = []; rec.forEach((n, k) => { for (let t = 0; t < n; t++) seq.push(k); });
  let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; for (let i = seq.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [seq[i], seq[j]] = [seq[j], seq[i]]; }
  const BX0 = 110, BY0 = 130, pic = sc => { D.path(sc.m, `M${BX0} ${BY0} L${BX0 + 200} ${BY0} L${BX0 + 240} ${BY0 - 34} L${BX0 + 40} ${BY0 - 34} Z`, { f: '#C9A46A', c: '#7a5a2b', w: 3 }); D.rect(sc.m, BX0, BY0, 200, 140, { f: '#E2C28A', s: '#7a5a2b', sw: 3, r: 4 }); D.path(sc.m, `M${BX0 + 200} ${BY0} L${BX0 + 240} ${BY0 - 34} L${BX0 + 240} ${BY0 + 106} L${BX0 + 200} ${BY0 + 140} Z`, { f: '#B8935A', c: '#7a5a2b', w: 3 }); D.path(sc.m, `M${BX0 + 100} ${BY0 - 17} m-30 0 a30 9 0 1 0 60 0 a30 9 0 1 0 -60 0`, { f: '#5b4220', c: 'none', w: 0 }); D.text(sc.m, BX0 + 100, BY0 + 56, '?', { s: 54, w: 700, c: '#7a5a2b' }); };
  const SX = 420, SY = 120, slot = i => [SX + (i % 10) * 46, SY + Math.floor(i / 10) * 50];
  return T4x_board({ title, story, pic, y0: 380, dy: 50, steps: [
    { say: `每次摸出一个${what}，记下颜色，再放回去摇匀。一共摸 ${N} 次，看看结果。`, draw: async sc => { for (let i = 0; i < N; i++) { const g = G5(sc), [x, y] = slot(i); D.circ(g, x, y, 17, { f: cols[seq[i]][1], s: '#fff', sw: 3 }); await g.pop(120); } } },
    { say: `数一数：${cols.map((c, k) => `${c[0]}色 ${rec[k]} 次`).join('，')}。`, lines: [{ t: cols.map((c, k) => `${c[0]}：${rec[k]} 次`).join('　　'), s: 30 }],
      ask: { q: `再摸一次，摸出哪种颜色${what}的可能性大？`, opts: cols.map(c => c[0] + '色'), a: cols[rec.indexOf(Math.max(...rec))][0] + '色', ok: '对！摸到它的次数多，可能性大。', no: `${cols[rec.indexOf(Math.max(...rec))][0]}色摸到的次数多，可能性大。` } },
    { say: `猜一猜盒子里放的是什么？很可能是${cols[box.indexOf(Math.max(...box))][0]}${what}多、${cols[box.indexOf(Math.min(...box))][0]}${what}少，比如像这样：${cols.map((c, k) => `${c[0]}${what} ${box[k]} 个`).join('，')}。哪种颜色的多，摸到的可能性就大；少的，摸到的可能性就小。`, draw: async sc => { const g = G5(sc); let x = BX0 + 30; box.forEach((n, k) => { for (let t = 0; t < n; t++) { D.circ(g, x, BY0 + 116, 12, { f: cols[k][1], s: '#fff', sw: 2 }); x += 28; } }); await g.pop(); },
      lines: [{ t: '数量多 → 可能性大　　数量少 → 可能性小', c: INK.red, s: 28 }] }],
    tryit: () => { const p = SK.probMore.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; },
    why: '盒子里哪种颜色的多，每次摸到它的机会就多，所以摸到它的可能性大。摸的次数越多，这个规律越明显。', ask: '摸到蓝色的次数少，是不是就一定摸不到蓝色？' });
}
/** 八个小组的统计表：合计起来比一比 */
function T5_groups({ title, story, A = [15, 16, 12, 18, 15, 16, 14, 17], B = [5, 4, 8, 2, 5, 4, 6, 3], la = '红球', lb = '黄球' }) {
  const sa = A.reduce((a, b) => a + b, 0), sb = B.reduce((a, b) => a + b, 0), cw = 70, X = 480 - (A.length + 2.4) * cw / 2, Y = 110, ch = 52;
  const pic = sc => { const head = ['小组', ...A.map((_, i) => i + 1), '合计'], cell = (i, r, t, f, c = INK.ink, w = 600) => { const x = X + (i ? 1.4 * cw + (i - 1) * cw : 0), ww = i ? cw : 1.4 * cw; D.rect(sc.m, x, Y + r * ch, ww, ch, { f, s: '#9fb7d3', sw: 2, r: 0 }); D.text(sc.m, x + ww / 2, Y + r * ch + ch / 2, t, { s: 20, w, c }); };
    head.forEach((t, i) => cell(i, 0, t, '#DDEEFB', INK.ink, 700)); [[`摸出${la}`, ...A, '?'], [`摸出${lb}`, ...B, '?']].forEach((row, r) => row.forEach((t, i) => cell(i, r + 1, t, '#fff', i ? (r ? '#a8680c' : INK.red) : INK.ink, i ? 700 : 600))); };
  const totX = X + 1.4 * cw + A.length * cw + cw / 2;
  return T4x_board({ title, story, pic, y0: 330, dy: 52, steps: [
    { say: `八个小组的盒子里装的球都一样。只看一个小组，${la}都比${lb}多吗？大多数是这样。把八个小组合起来看更清楚。`, draw: async sc => { const g = G5(sc); D.rect(g, totX - cw / 2 + 2, Y + ch + 2, cw - 4, ch - 4, { f: '#fff', s: 'none', r: 0 }); D.text(g, totX, Y + ch * 1.5, sa, { s: 22, w: 700, c: INK.red }); D.rect(g, totX - cw / 2 + 2, Y + ch * 2 + 2, cw - 4, ch - 4, { f: '#fff', s: 'none', r: 0 }); D.text(g, totX, Y + ch * 2.5, sb, { s: 22, w: 700, c: '#a8680c' }); await g.pop(); },
      lines: [`${la}一共 ${sa} 次，${lb}一共 ${sb} 次`] },
    { say: `${sa} 比 ${sb} 多得多。摸到${la}的次数多，说明盒子里${la}可能多。`, ask: { q: `盒子里可能是${la}多还是${lb}多？`, opts: [`可能${la}多`, `可能${lb}多`, '一定一样多'], a: `可能${la}多`, ok: '对！', no: `摸到${la}的次数多得多，盒子里可能${la}多。` }, lines: [{ t: `盒子里可能${la}多`, c: INK.red }] },
    { say: '为什么说“可能”而不是“一定”？因为摸球的结果是不确定的。但次数多了，摸到多的那种颜色的机会大，就能推测盒子里哪种多。', lines: [{ t: '次数越多，推测越可靠', c: INK.plum, s: 28 }] }],
    tryit: () => { const p = SK.probMore.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; },
    why: '每次摸到哪种颜色是不确定的，但摸很多次以后，数量多的颜色被摸到的次数一般也多。所以可以根据摸的结果推测盒子里哪种多。', ask: '第 3 组摸到黄球 8 次，比别的组多，这说明什么？' });
}
