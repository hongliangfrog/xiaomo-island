'use strict';
/* ============ 四年级上册：例题讲解模板 · 第 4～5 单元 ============ */

/** 竖式里一行数字：右对齐在 xr，shift = 向左多挪几位；返回文字元素数组 */
function H4col(par, str, y, { xr = 880, cw = 48, shift = 0, s = 40, c = INK.ink, zeroC } = {}) {
  const L = str.length; return str.split('').map((d, i) => D.text(par, xr - (L - 1 - i + shift) * cw, y, d, { s, c: zeroC && /^0$/.test(d) && i >= L - zeroC ? INK.red : c, w: 700 }));
}

/** 三位数乘两位数：用面积图讲清楚"为什么第二部分积要错开一位" */
function T4_mulcol({ a, b, title, story, tail = '', unit = '' }) {
  const g0 = b % 10, t0 = Math.floor(b / 10), p1 = a * g0, p2 = a * t0, R = a * b, est = Math.round(a / 10) * 10 * Math.round(b / 10) * 10;
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const y = { a: 120, b: 180, l1: 222, p1: 262, p2: 322, l2: 366, r: 410 };
  const steps = [
    { say: story, do: async sc => { sc.col = D.g(0, 0, 'main', 0); H4col(sc.col, String(a), y.a); H4col(sc.col, String(b), y.b); D.text(sc.col, 880 - (String(a).length) * 48 + 4, y.b, '×', { s: 38, w: 700 }); D.line(sc.col, 880 - 5 * 48, y.l1, 900, y.l1, { w: 3 }); await sc.col.pop(); await H4.pop(250, 440, `先估一估：${Math.round(a / 10) * 10} × ${Math.round(b / 10) * 10} ≈ ${est}`, { s: 26, c: '#8a8070', w: 700 }); } },
    { say: `${b} 可以拆成 ${t0 * 10} 和 ${g0}。先算 ${a} × ${g0}，再算 ${a} × ${t0 * 10}，最后把两部分合起来。看这幅面积图。`, do: async sc => {
      const g = D.g(0, 0, 'main', 0), X = 60, Y = 130, W = 340, H = 220, h1 = H * (t0 * 10) / b, h2 = H - h1; sc.am = g;
      sc.r1 = D.rect(g, X, Y, W, h1, { f: '#FFE9D6', s: INK.gold, sw: 3, r: 6 }); sc.r2 = D.rect(g, X, Y + h1, W, h2, { f: '#DDEEFB', s: INK.sky, sw: 3, r: 6 });
      D.text(g, X + W / 2, Y - 18, `${a}`, { s: 26, w: 700 }); D.text(g, X - 24, Y + h1 / 2, `${t0 * 10}`, { s: 26, w: 700, a: 'end' }); D.text(g, X - 24, Y + h1 + h2 / 2, `${g0}`, { s: 26, w: 700, a: 'end' });
      D.text(g, X + W / 2, Y + h1 / 2, `${a} × ${t0 * 10} = ${p2 * 10}`, { s: 28, w: 700, c: '#a8680c' }); D.text(g, X + W / 2, Y + h1 + h2 / 2, `${a} × ${g0} = ${p1}`, { s: Math.min(26, h2 * 0.7), w: 700, c: '#1f6aa3' }); await g.pop(); } },
    { say: `第一步：用个位上的 ${g0} 去乘 ${a}：${a} × ${g0} = ${p1}。把 ${p1} 写在竖式里，个位对齐。`, do: async sc => { sc.m1 = H4.mark(62, 130 + 220 * (t0 * 10) / b, 336, 220 - 220 * (t0 * 10) / b, '#BFE0F7', 0.7); sc.pp1 = D.g(0, 0, 'main', 0); H4col(sc.pp1, String(p1), y.p1, { c: '#1f6aa3' }); await sc.pp1.pop(); } },
    { say: `第二步：用十位上的 ${t0} 去乘 ${a}：${a} × ${t0} = ${p2}。这个 ${t0} 在十位上，表示 ${t0} 个十，所以 ${p2} 其实表示 ${p2} 个十，也就是 ${p2 * 10}。`, do: async sc => { sc.m1?.fade?.(200); sc.m2 = H4.mark(62, 130, 336, 220 * (t0 * 10) / b, '#FFD9A8', 0.7); },
      ask: { q: `用十位上的 ${t0} 去乘，得到的 ${p2} 表示多少？`, opts: [`${p2} 个一`, `${p2} 个十`, `${p2} 个百`], a: `${p2} 个十`, hint: '十位上的数表示几个十。', ok: '对！所以末位要写在十位上。', no: `十位上的 ${t0} 表示 ${t0} 个十，所以乘得的 ${p2} 是 ${p2} 个十。` } },
    { say: `所以 ${p2} 的末位要和十位对齐，写在十位上。个位这一格可以空着（或者写 0）。`, do: async sc => { sc.pp2 = D.g(0, 0, 'main', 0); H4col(sc.pp2, String(p2), y.p2, { shift: 1, c: '#a8680c' }); D.text(sc.pp2, 880, y.p2, '0', { s: 40, c: '#cfc3a8', w: 700 }); D.text(sc.pp2, 925, y.p2, '←可以不写', { s: 16, c: '#8a8070', a: 'start' }); await sc.pp2.pop(); } },
    { say: `第三步：把两次乘得的积加起来：${p1} + ${p2 * 10} = ${R}。`, do: async sc => { D.line(sc.col, 880 - 6 * 48, y.l2, 900, y.l2, { w: 3 }); sc.rr = D.g(0, 0, 'main', 0); H4col(sc.rr, String(R), y.r, { c: INK.red }); await sc.rr.pop(); } },
    { say: `${a} × ${b} = ${R}。用计算器验算一下，结果相同，和估算 ${est} 也很接近。答：${tail || `一共 ${R}${unit}`}。`, do: async sc => { await H4.pop(250, 480, `${a} × ${b} = ${R}`, { s: 40, w: 700, c: INK.red }); } }];
  return { title, setup, steps, tryit: () => { const A = ri(101, 989), B = ri(11, 98), r = A * B, wrong1 = A * (B % 10) + A * Math.floor(B / 10), wrong2 = r + 90 * (B % 7 + 1); return { q: `${A} × ${B} = ？`, a: String(r), opts: H4.nums(r, [wrong1, wrong2, r - A, r + A * 10]).map(String).sort((x, y) => x - y), explain: `${A} × ${B % 10} = ${A * (B % 10)}，${A} × ${Math.floor(B / 10)} = ${A * Math.floor(B / 10)}（表示 ${A * Math.floor(B / 10)} 个十），${A * (B % 10)} + ${A * Math.floor(B / 10) * 10} = ${r}。` }; },
    why: '用哪一位上的数去乘，乘得的积的末位就要和那一位对齐。十位上的数乘得的积表示几个十，所以末位写在十位上。最后把两次的积加起来。', ask: '为什么第二部分积的末位要写在十位上？' };
}

/** 因数末尾有 0 的乘法：先算 0 前面的数，再添 0 */
function T4_mulzero({ cases, title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const tz = n => String(n).length - String(n).replace(/0+$/, '').length, steps = [];
  cases.forEach((c, k) => {
    const za = tz(c.a), zb = tz(c.b), z = za + zb, a0 = c.a / 10 ** za, b0 = c.b / 10 ** zb, base = a0 * b0, R = c.a * c.b, row = { a: 150, b: 215, l: 262, r: 305 };
    steps.push({ say: k ? `再看 ${c.a} × ${c.b}：${c.a} ${za ? '末尾有 ' + za + ' 个 0' : '末尾没有 0'}，${c.b} 末尾有 ${zb} 个 0。` : story, do: async sc => {
      sc.col?.el.remove(); sc.col = D.g(0, 0, 'main', 0); H4col(sc.col, String(c.a), row.a, { xr: 600, zeroC: za }); H4col(sc.col, String(c.b), row.b, { xr: 600, zeroC: zb }); D.text(sc.col, 600 - 5 * 48, row.b, '×', { s: 38, w: 700 }); D.line(sc.col, 600 - 6 * 48, row.l, 620, row.l, { w: 3 });
      D.text(sc.col, 150, row.a, `${c.a} × ${c.b} = ?`, { s: 38, w: 700, a: 'start', c: INK.plum }); await sc.col.pop(); },
      ask: k === 0 ? { q: `先不看末尾的 0，${a0} × ${b0} 等于多少？`, opts: H4.nums(base, [base * 10, base + 10, base - 8, base * 100]).map(String).sort((x, y) => x - y), a: String(base), hint: `${a0} × ${b0}`, ok: '对！', no: `${a0} × ${b0} = ${base}。` } : undefined });
    steps.push({ say: `先把 0 前面的数相乘：${a0} × ${b0} = ${base}。`, do: async sc => { sc.rr?.el.remove(); sc.rr = D.g(0, 0, 'main', 0); H4col(sc.rr, String(base), row.r, { xr: 600, shift: z, c: INK.sky }); await sc.rr.pop(); } });
    steps.push({ say: `再看两个因数的末尾一共有 ${z} 个 0，就在 ${base} 的末尾添上 ${z} 个 0，得 ${R}。所以 ${c.a} × ${c.b} = ${R}。`, do: async sc => {
      const g = D.g(0, 0, 'main', 0); for (let i = 0; i < z; i++) D.text(g, 600 - (z - 1 - i) * 48, row.r, '0', { s: 40, c: INK.red, w: 700 }); await g.pop(); await H4.pop(780, 300, `= ${R}`, { s: 44, c: INK.red, w: 700 }); },
      ask: k === 1 ? { q: `${c.a} × ${c.b} 的积，需要在 ${base} 的末尾添几个 0？`, opts: ['1 个', '2 个', '3 个'], a: `${z} 个`, hint: '数一数两个因数末尾一共有几个 0。', ok: '对！', no: `${c.a} 末尾有 ${za} 个 0，${c.b} 末尾有 ${zb} 个 0，一共 ${z} 个。` } : undefined });
  });
  return { title, setup, steps, tryit: () => { const A = ri(11, 99) * rc([10, 1]), B = ri(2, 9) * 10, z = tz(A) + tz(B), r = A * B; return { q: `${A} × ${B} = ？`, a: String(r), opts: H4.nums(r, [r * 10, r / 10, r + 100, r * 100 / 100 + 10]).filter(x => Number.isInteger(x)).map(String).sort((x, y) => x - y), explain: `先算 ${A / 10 ** tz(A)} × ${B / 10 ** tz(B)} = ${r / 10 ** z}，两个因数末尾一共有 ${z} 个 0，积的末尾添上 ${z} 个 0：${r}。` }; },
    why: '先把 0 前面的数相乘，再数一数两个因数的末尾一共有几个 0，就在乘得的积的末尾添上几个 0。', ask: '为什么可以把 0 先放一放？' };
}

/** 积的变化规律：一个因数不变，另一个因数乘（除以）几，积也乘（除以）几 */
function T4_pattern({ groups, title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const steps = [{ say: story }];
  groups.forEach((gp, gi) => {
    const up = gp.kind === 'up', n = gp.rows.length, Y = k => 150 + k * 88;
    steps.push({ say: gi ? '再看第（2）组题。' : '观察第（1）组题：', do: async sc => { sc.m?.el.remove(); sc.m = D.g(0, 0, 'main'); const [a, b] = gp.rows[0]; D.text(sc.m, 480, Y(0), `${a} × ${b} = ${a * b}`, { s: 44, w: 700 }); sc.k = 1; } });
    for (let r = 1; r < n; r++) {
      const [a0, b0] = gp.rows[r - 1], [a, b] = gp.rows[r], chg = b !== b0 ? 'b' : 'a', f = chg === 'b' ? (b > b0 ? b / b0 : b0 / b) : (a > a0 ? a / a0 : a0 / a), word = up ? `×${f}` : `÷${f}`;
      steps.push({ say: gp.say ? gp.say[r - 1] : `${chg === 'b' ? '第二个' : '第一个'}因数${up ? '乘' : '除以'} ${f}，另一个因数不变，积也${up ? '乘' : '除以'} ${f}：${a * b}。`, do: async sc => {
        const y = Y(r), g = D.g(0, 0, 'main', 0); D.text(g, 480, y, `${a} × ${b} = ${a * b}`, { s: 44, w: 700 }); await g.pop();
        const ar = (x, c) => { const A = D.arc(sc.m, x, Y(r - 1) + 22, x, y - 30, { c, up: -1, h: 34 }); A.p.setAttribute('opacity', 0.9); D.text(sc.m, x + 70, (Y(r - 1) + y) / 2, word, { s: 26, w: 700, c }); };
        const xf = chg === 'b' ? 500 : 395; ar(xf, INK.sky); ar(690, INK.red); } });
    }
    steps.push({ say: gp.rule, do: async sc => { await H4.pop(480, Y(n - 1) + 80, gp.ruleShort, { s: 30, w: 700, c: INK.plum }); },
      ask: gp.ask });
  });
  return { title, setup, steps, tryit: () => { const a = ri(2, 9), b = ri(2, 9), k = rc([10, 100]), r = a * b * k; return { q: `${a} × ${b} = ${a * b}，那么 ${a} × ${b * k} = （ ）`, a: String(r), opts: H4.nums(r, [r * 10, r / 10 >= 1 ? r / 10 : r + 1, a * b + k, a * b * (k === 10 ? 100 : 10)]).map(String).sort((x, y) => x - y), explain: `${b * k} 是 ${b} 的 ${k} 倍，积也是 ${a * b} 的 ${k} 倍：${r}。` }; },
    why: '一个因数不变，另一个因数乘（或除以）几，积也乘（或除以）几。先看一个因数怎么变，再想积会怎么变。', ask: '你还能再举一个这样的例子吗？' };
}

/** 数量关系：单价 × 数量 = 总价；速度 × 时间 = 路程 */
function T4_rel({ probs, names, formula, title, story, inv }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const boxes = (par, y, p, labels) => { const g = D.g(0, 0, 'main', 0), W = [230, 190, 230], X = [80, 400, 670]; [[p.a, p.ua, '#FFE9D6', INK.gold], [p.b, p.ub, '#DDEEFB', INK.sky], [p.c, p.uc, '#DDF2E6', INK.jade]].forEach(([v, u, f, c], i) => { D.rect(g, X[i], y, W[i], 76, { f, s: c, sw: 3, r: 16 }); D.text(g, X[i] + W[i] / 2, y + 38, `${v} ${u}`, { s: 30, w: 700, c: INK.ink }); if (labels) D.text(g, X[i] + W[i] / 2, y + 106, names[i], { s: 26, w: 700, c }); }); D.text(g, 330, y + 38, '×', { s: 40, w: 700 }); D.text(g, 620, y + 38, '=', { s: 40, w: 700 }); return g; };
  const steps = [{ say: story }];
  probs.forEach((p, k) => steps.push({ say: p.say, do: async sc => { sc.pb ??= []; const g = boxes(sc, 130 + k * 190, p, false); sc.pb.push(g); D.text(g, 480, 130 + k * 190 - 16, p.q, { s: 22, c: '#6D6472' }); await g.pop(); } }));
  steps.push({ say: `这两个问题有什么共同点？都是已知${names[0]}和${names[1]}，求${names[2]}。每一份的量叫作${names[0]}，有几份叫作${names[1]}，一共是${names[2]}。`, do: async sc => {
    sc.pb.forEach((g, k) => { [[330, names[0], INK.gold, 80, 230], [495, names[1], INK.sky, 400, 190], [785, names[2], INK.jade, 670, 230]].forEach(([_, t, c, x, w]) => D.text(g, x + w / 2, 130 + k * 190 + 106, t, { s: 26, w: 700, c })); }); },
    ask: { q: `这两道题都是求什么？`, opts: [names[0], names[1], names[2]], a: names[2], hint: '问题问的是“一共”。', ok: `对，都是求${names[2]}。`, no: `问的是一共多少，所以是求${names[2]}。` } });
  steps.push({ say: `${names[0]} × ${names[1]} = ${names[2]}。反过来也可以：${inv[0]}，${inv[1]}。`, do: async sc => { await H4.pop(480, 510, formula, { s: 38, w: 700, c: INK.red }); await H4.pop(480, 470, `${inv[0]}　${inv[1]}`, { s: 22, c: '#6D6472' }); } });
  return { title, setup, steps, tryit: () => ({ q: `已知${names[0]}和${names[1]}，求${names[2]}，应该用（ ）。`, a: '乘法', opts: ['乘法', '除法', '加法'], explain: `${formula}，所以用乘法。` }), why: `${formula}。知道其中两个量，就能求出第三个量。`, ask: `${names[2]}÷${names[1]}会等于什么？` };
}

/* ───────────── 第 5 单元 平行四边形和梯形 ───────────── */
/** 平行符号：线上画两个小箭头 */
function H4arrow(par, x, y, ang, c = INK.red) { const r = ang * Math.PI / 180, u = [Math.cos(r), -Math.sin(r)], v = [-u[1], u[0]]; [0, 12].forEach(o => D.path(par, `M${x + u[0] * (o - 6) + v[0] * 7} ${y + u[1] * (o - 6) + v[1] * 7} L${x + u[0] * (o + 2)} ${y + u[1] * (o + 2)} L${x + u[0] * (o - 6) - v[0] * 7} ${y + u[1] * (o - 6) - v[1] * 7}`, { c, w: 3 })); }
/** 直角符号 */
function H4right(par, x, y, a1, a2, s = 16, c = INK.red) { const p = a => [Math.cos(a * Math.PI / 180) * s, -Math.sin(a * Math.PI / 180) * s], u = p(a1), v = p(a2); D.path(par, `M${x + u[0]} ${y + u[1]} L${x + u[0] + v[0]} ${y + u[1] + v[1]} L${x + v[0]} ${y + v[1]}`, { c, w: 2.5 }); }

/** 平行：在纸上画两条直线，会有哪几种情况 */
function T4_para1({ title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.rect(g, 80, 110, 360, 270, { f: '#fff', s: '#CFC3A8', sw: 3, r: 10 }); D.rect(g, 520, 110, 360, 270, { f: '#fff', s: '#CFC3A8', sw: 3, r: 10 }); D.line(g, 110, 170, 410, 330, { w: 4 }); D.line(g, 110, 320, 410, 150, { w: 4 }); D.text(g, 260, 410, '相交了', { s: 28, w: 700, c: INK.red }); D.line(g, 550, 190, 850, 190, { w: 4 }); D.line(g, 550, 290, 850, 290, { w: 4 }); D.text(g, 700, 410, '没有相交', { s: 28, w: 700, c: INK.sky }); await g.pop(); sc.pg = g; },
      ask: { q: '在同一张纸上画两条直线，位置关系一共有几种？', opts: ['2 种：相交、不相交', '3 种', '1 种'], a: '2 种：相交、不相交', hint: '要么碰到一起，要么碰不到。', ok: '对！', no: '两条直线要么相交，要么不相交。' } },
    { say: '把没有相交的两条直线再画长一些，它们会相交吗？我们试试看。', do: async sc => { const g = D.g(0, 0, 'top', 0); const a = D.line(g, 850, 190, 940, 190, { w: 4, c: INK.red, dash: '8 6' }), b = D.line(g, 850, 290, 940, 290, { w: 4, c: INK.red, dash: '8 6' }), c = D.line(g, 550, 190, 470, 190, { w: 4, c: INK.red, dash: '8 6' }), d = D.line(g, 550, 290, 470, 290, { w: 4, c: INK.red, dash: '8 6' }); g.o = 1; g.ap(); await Promise.all([D.draw(a, 800), D.draw(b, 800), D.draw(c, 800), D.draw(d, 800)]); D.text(g, 700, 240, '怎么画都不相交', { s: 26, w: 700, c: INK.red }); } },
    { say: '在同一个平面内，不相交的两条直线叫作平行线，也可以说这两条直线互相平行。', do: async sc => { const g = D.g(0, 0, 'top', 0); D.text(g, 880, 176, 'a', { s: 28, w: 700, c: INK.ink }); D.text(g, 880, 276, 'b', { s: 28, w: 700, c: INK.ink }); H4arrow(g, 700, 190, 0); H4arrow(g, 700, 290, 0); await g.pop(); } },
    { say: '上图中 a 与 b 互相平行，记作 a ∥ b，读作“a 平行于 b”。', do: async sc => { await H4.pop(700, 470, 'a ∥ b　读作：a 平行于 b', { s: 36, w: 700, c: INK.plum }); } }];
  return { title, setup, steps, tryit: () => ({ q: '在同一个平面内，不相交的两条直线叫作（ ）。', a: '平行线', opts: ['平行线', '垂线', '射线'], explain: '同一平面内永不相交的两条直线互相平行。' }), why: '在同一个平面内，两条直线的位置关系只有相交和不相交两种；不相交的叫平行线，无论怎样延长都不会相交。', ask: '为什么要说“在同一个平面内”？' };
}

/** 垂直：相交成直角；用三角尺画垂线 */
function T4_perp({ title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0), X = [160, 480, 800]; [[60, '60° 和 120°'], [90, '4 个都是 90°'], [135, '45° 和 135°']].forEach(([a, t], i) => { const r = a * Math.PI / 180; D.line(g, X[i] - 110, 270, X[i] + 110, 270, { w: 4 }); D.line(g, X[i] - 110 * Math.cos(r), 270 + 110 * Math.sin(r), X[i] + 110 * Math.cos(r), 270 - 110 * Math.sin(r), { w: 4 }); D.text(g, X[i], 410, t, { s: 24, w: 700, c: a === 90 ? INK.jade : '#6D6472' }); }); H4right(g, 480, 270, 0, 90); await g.pop(); sc.pg = g; },
      ask: { q: '三组相交的直线，哪一组相交成了直角？', opts: ['左边', '中间', '右边'], a: '中间', hint: '直角是 90°。', ok: '对！', no: '中间那组相交成的 4 个角都是直角。' } },
    { say: '两条直线相交成直角，就说这两条直线互相垂直，其中一条直线叫作另一条直线的垂线，这两条直线的交点叫作垂足。', do: async sc => { const g = D.g(0, 0, 'top', 0); D.text(g, 570, 190, '垂线', { s: 26, w: 700, c: INK.sky }); D.text(g, 548, 300, '垂足', { s: 26, w: 700, c: INK.red }); D.circ(g, 480, 270, 7, { f: INK.red, s: '#fff', sw: 2 }); await g.pop(); } },
    { say: '垂直用符号“⊥”表示：a ⊥ b，读作“a 垂直于 b”。', do: async sc => { await H4.pop(480, 480, 'a ⊥ b　读作：a 垂直于 b', { s: 36, w: 700, c: INK.plum }); } },
    { say: '怎样画垂线？用三角尺：让三角尺的一条直角边紧靠已知直线，沿着另一条直角边就能画出已知直线的垂线。', do: async sc => { sc.pg.fade(200); sc.m.el.innerHTML = ''; const L = D.line(sc.m, 140, 380, 820, 380, { w: 4 }); D.text(sc.m, 850, 380, 'a', { s: 28, w: 700 }); D.circ(sc.m, 520, 380, 6, { f: INK.red, s: 'none' }); D.text(sc.m, 520, 410, 'P', { s: 24, w: 700, c: INK.red });
      const t = D.g(0, 0, 'top', 0.6); setSquare(t, 300, 380, { L1: 200, L2: 150, o: 0.55 }); await t.to({ x: 220, o: 0.85 }, 900); sc.sq = t; const vl = D.line(sc.m, 520, 380, 520, 200, { c: INK.red, w: 4 }); await D.draw(vl, 600); H4right(sc.m, 520, 380, 0, 90, 22); },
      ask: { q: '用三角尺画垂线时，应该让三角尺的什么边紧靠已知直线？', opts: ['一条直角边', '斜边', '随便哪条边'], a: '一条直角边', hint: '三角尺上有一个直角，垂线要用直角来画。', ok: '对！', no: '用直角边，另一条直角边就和它垂直。' } },
    { say: '也可以画过直线外一点的垂线：三角尺的一条直角边紧靠已知直线，沿着直线移动，让另一条直角边经过直线外的这一点，再画线。', do: async sc => { sc.sq?.fade(200); sc.m.el.innerHTML = ''; D.line(sc.m, 140, 400, 820, 400, { w: 4 }); D.text(sc.m, 850, 400, 'a', { s: 28, w: 700 }); D.circ(sc.m, 600, 170, 6, { f: INK.red, s: 'none' }); D.text(sc.m, 625, 160, 'Q', { s: 24, w: 700, c: INK.red });
      const t = D.g(0, 0, 'top', 0); setSquare(t, 300, 400, { L1: 210, L2: 260, o: 0.55 }); await t.to({ o: 0.85 }, 250); await t.to({ x: 300 }, 1000); const l = D.line(sc.m, 600, 170, 600, 400, { c: INK.red, w: 4 }); await D.draw(l, 700); H4right(sc.m, 600, 400, 0, 90, 22); D.text(sc.m, 640, 300, '过 Q 点的垂线', { s: 24, w: 700, c: INK.red, a: 'start' }); sc.sq = t; } }];
  return { title, setup, steps, tryit: () => ({ q: '两条直线相交成（ ）时，这两条直线互相垂直。', a: '直角', opts: ['直角', '锐角', '钝角'], explain: '相交成直角，就是互相垂直。' }), why: '两条直线相交成直角，就互相垂直；画垂线时，用三角尺的一条直角边靠住已知直线，沿另一条直角边画。', ask: '为什么三角尺能帮我们画垂线？' };
}

/** 点到直线的距离；平行线之间的距离 */
function T4_dist({ title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const A = [480, 150], Y = 360, xs = [240, 330, 400, 480, 560, 660, 740], S = 30;
  const steps = [
    { say: story, do: async sc => { sc.m.el.innerHTML = ''; D.line(sc.m, 100, Y, 860, Y, { w: 4 }); D.circ(sc.m, A[0], A[1], 7, { f: INK.red, s: '#fff', sw: 2 }); D.text(sc.m, A[0] + 24, A[1] - 6, 'A', { s: 28, w: 700, c: INK.red }); sc.ls = []; for (const x of xs) { if (x === 480) continue; const l = D.line(sc.m, A[0], A[1], x, Y, { c: INK.sky, w: 3 }); sc.ls.push(l); await D.draw(l, 160); } } },
    { say: '再画出垂直的那一条，量一量，每条线段的长度各是多少？', do: async sc => { const l = D.line(sc.m, A[0], A[1], 480, Y, { c: INK.red, w: 5 }); await D.draw(l, 500); H4right(sc.m, 480, Y, 0, 90, 20); xs.forEach(x => { const d = Math.hypot(x - A[0], Y - A[1]) / S; D.text(sc.m, (x + A[0]) / 2 + (x < A[0] ? -26 : 26), (Y + A[1]) / 2 + (x === 480 ? 0 : -6), d.toFixed(1).replace('.0', '') + ' cm', { s: 17, c: x === 480 ? INK.red : INK.sky, w: 700, a: x < 480 ? 'end' : x === 480 ? 'start' : 'start' }); }); },
      ask: { q: '从直线外一点 A 到这条直线所画的线段中，哪一条最短？', opts: ['垂直的那一条', '斜得最远的那一条', '都一样长'], a: '垂直的那一条', hint: '看看图上标的厘米数。', ok: '对，垂直的线段最短！', no: '垂直线段最短，只有 ' + ((Y - A[1]) / S) + ' cm。' } },
    { say: `从直线外一点到这条直线所画的垂直线段最短，它的长度叫作这点到直线的距离。这里 A 点到直线的距离是 ${(Y - A[1]) / S} 厘米。`, do: async sc => { await H4.pop(480, 480, `点到直线的距离 = ${(Y - A[1]) / S} cm（垂直线段的长度）`, { s: 30, w: 700, c: INK.red }); } },
    { say: '再看第（2）个问题：a ∥ b。在 a 上任选几个点，分别向 b 画垂直的线段，量一量，你发现了什么？', do: async sc => { sc.m.el.innerHTML = ''; D.line(sc.m, 100, 170, 860, 170, { w: 4 }); D.line(sc.m, 100, 350, 860, 350, { w: 4 }); D.text(sc.m, 890, 170, 'a', { s: 28, w: 700 }); D.text(sc.m, 890, 350, 'b', { s: 28, w: 700 }); for (const x of [240, 400, 560, 720]) { D.circ(sc.m, x, 170, 6, { f: INK.red, s: 'none' }); const l = D.line(sc.m, x, 170, x, 350, { c: INK.red, w: 4 }); await D.draw(l, 300); H4right(sc.m, x, 350, 0, 90, 16); D.text(sc.m, x + 14, 260, '6 cm', { s: 22, w: 700, c: INK.red, a: 'start' }); } },
      ask: { q: '平行线之间所有垂直线段的长度，有什么特点？', opts: ['都相等', '越来越长', '越来越短'], a: '都相等', hint: '看看每条线段标的厘米数。', ok: '对，处处相等！', no: '量一量都是 6 厘米：平行线之间的垂直线段处处相等。' } },
    { say: '所以，平行线之间的距离处处相等。', do: async sc => { await H4.pop(480, 450, '平行线之间的距离处处相等', { s: 40, w: 700, c: INK.plum }); } }];
  return { title, setup, steps, tryit: () => ({ q: '从直线外一点到这条直线所画的线段中，（ ）最短。', a: '垂直线段', opts: ['垂直线段', '斜线段', '最长的线段'], explain: '垂直线段最短，它的长度就是这点到直线的距离。' }), why: '从直线外一点到这条直线的所有线段中，垂直线段最短。两条平行线之间的垂直线段都一样长，所以平行线之间的距离处处相等。', ask: '怎样量一个点到直线的距离？' };
}

/** 画长方形（阅读与理解 → 分析与画图 → 回顾与反思） */
function T4_rect({ L = 10, W = 8, title, story }) {
  const S = 26, X0 = 300, Y0 = 400, setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.text(g, 480, 200, `画一个长 ${L} 厘米、宽 ${W} 厘米的长方形`, { s: 40, w: 700, c: INK.plum }); D.text(g, 480, 270, '阅读与理解：已知长方形的长和宽，要画出这个长方形。', { s: 26, c: '#6D6472' }); await g.pop(); sc.t = g; } },
    { say: '分析与画图：长方形相邻的两条边互相垂直。所以可以用画垂线的方法来画：先画长，再画两条宽。', do: async sc => { sc.t.fade(200); const g = D.g(0, 0, 'main', 0); D.rect(g, 80, 130, 330, 120, { f: '#FFF5DD', s: INK.gold, sw: 2, r: 12 }); D.text(g, 245, 160, '相邻两边互相垂直', { s: 24, w: 700, c: '#a8680c' }); D.text(g, 245, 205, '用三角尺画垂线', { s: 24, c: '#6D6472' }); await g.pop(); } },
    { say: `第一步：画一条长 ${L} 厘米的线段。`, do: async sc => { const l = D.line(sc.m, X0, Y0, X0 + L * S, Y0, { w: 4 }); await D.draw(l, 700); D.circ(sc.m, X0, Y0, 5, { f: INK.red, s: 'none' }); D.circ(sc.m, X0 + L * S, Y0, 5, { f: INK.red, s: 'none' }); D.text(sc.m, X0 + L * S / 2, Y0 + 34, `${L} 厘米`, { s: 26, w: 700, c: INK.red }); } },
    { say: `第二步：用三角尺在线段的左端点画一条垂线，截取 ${W} 厘米。`, do: async sc => { const t = D.g(0, 0, 'top', 0); setSquare(t, X0, Y0, { L1: 150, L2: 140, o: 0.5 }); await t.to({ o: 0.9 }, 300); const l = D.line(sc.m, X0, Y0, X0, Y0 - W * S, { w: 4 }); await D.draw(l, 700); H4right(sc.m, X0, Y0, 0, 90, 18); D.text(sc.m, X0 - 30, Y0 - W * S / 2, `${W} 厘米`, { s: 24, w: 700, c: INK.red, a: 'end' }); await t.fade(300); },
      ask: { q: '用什么工具画互相垂直的线？', opts: ['三角尺', '圆规', '剪刀'], a: '三角尺', hint: '三角尺上有一个直角。', ok: '对！', no: '三角尺上有直角，可以用来画垂线。' } },
    { say: `第三步：同样的方法，在右端点画垂线，也截取 ${W} 厘米。`, do: async sc => { const l = D.line(sc.m, X0 + L * S, Y0, X0 + L * S, Y0 - W * S, { w: 4 }); await D.draw(l, 700); H4right(sc.m, X0 + L * S, Y0, 180, 90, 18); D.text(sc.m, X0 + L * S + 30, Y0 - W * S / 2, `${W} 厘米`, { s: 24, w: 700, c: INK.red, a: 'start' }); } },
    { say: '第四步：把两条垂线的上端连起来，长方形就画好了。', do: async sc => { const l = D.line(sc.m, X0, Y0 - W * S, X0 + L * S, Y0 - W * S, { w: 4 }); await D.draw(l, 700); H4right(sc.m, X0, Y0 - W * S, 0, -90, 18); H4right(sc.m, X0 + L * S, Y0 - W * S, 180, -90, 18); } },
    { say: '回顾与反思：检查一下，四个角都是直角，对边平行而且相等。我们是先画长，再用画垂线的方法画出宽。', do: async sc => { const g = D.g(0, 0, 'top', 0); H4arrow(g, X0 + L * S / 2, Y0 - W * S, 0); H4arrow(g, X0 + L * S / 2, Y0, 0); await g.pop(); await H4.pop(700, 160, '对边平行且相等', { s: 30, w: 700, c: INK.jade }); } }];
  return { title, setup, steps, tryit: () => ({ q: '画长方形时，相邻的两条边应该（ ）。', a: '互相垂直', opts: ['互相垂直', '互相平行', '一样长'], explain: '长方形相邻两边互相垂直（四个角是直角）。' }), why: '长方形相邻的两条边互相垂直，所以可以用三角尺画垂线的方法来画：先画长，再在两端画垂线截取宽，最后连起来。', ask: '你是怎样画出这个长方形的？' };
}

/** 平行四边形：对边平行、对边相等、高 */
function T4_pgram({ title, story }) {
  const A = [250, 410], B = [570, 410], C = [680, 190], Dd = [360, 190], setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.poly(g, [A, B, C, Dd], { f: '#E6F0FB', c: INK.sky, w: 5 }); [['A', A, -22, 8], ['B', B, 22, 8], ['C', C, 22, -8], ['D', Dd, -22, -8]].forEach(([n, p, dx, dy]) => D.text(g, p[0] + dx, p[1] + dy, n, { s: 26, w: 700 })); await g.pop(); sc.pg = g; } },
    { say: '先看边：AB 和 DC 是一组对边，AD 和 BC 是另一组对边。两组对边分别平行。', do: async sc => { const g = D.g(0, 0, 'top', 0); H4arrow(g, (A[0] + B[0]) / 2, 410, 0, INK.red); H4arrow(g, (Dd[0] + C[0]) / 2, 190, 0, INK.red); H4arrow(g, (A[0] + Dd[0]) / 2 - 2, 300, 63.8, INK.jade); H4arrow(g, (B[0] + C[0]) / 2 + 2, 300, 63.8, INK.jade); await g.pop(); } },
    { say: '两组对边分别平行的四边形叫作平行四边形。量一量，它的对边也是相等的：AB = DC，AD = BC。', do: async sc => { const g = D.g(0, 0, 'top', 0); D.text(g, (A[0] + B[0]) / 2, 450, '8 cm', { s: 24, w: 700, c: INK.red }); D.text(g, (Dd[0] + C[0]) / 2, 160, '8 cm', { s: 24, w: 700, c: INK.red }); D.text(g, (A[0] + Dd[0]) / 2 - 36, 300, '5 cm', { s: 24, w: 700, c: INK.jade }); D.text(g, (B[0] + C[0]) / 2 + 36, 300, '5 cm', { s: 24, w: 700, c: INK.jade }); await g.pop(); },
      ask: { q: '平行四边形的对边有什么特点？', opts: ['互相平行，而且相等', '只是互相平行', '只是相等'], a: '互相平行，而且相等', hint: '看图上标的厘米数和平行符号。', ok: '对！', no: '两组对边分别平行，并且对边相等。' } },
    { say: '从平行四边形一条边上的一点向对边引一条垂线，这点和垂足之间的线段叫作平行四边形的高，这条对边叫作底。', do: async sc => { const g = D.g(0, 0, 'top', 0); const l = D.line(g, Dd[0], Dd[1], Dd[0], 410, { c: INK.red, w: 4, dash: '8 6' }); g.o = 1; g.ap(); await D.draw(l, 700); H4right(g, Dd[0], 410, 0, 90, 18); D.text(g, Dd[0] - 18, 300, '高', { s: 30, w: 700, c: INK.red, a: 'end' }); D.text(g, 350, 480, '底', { s: 28, w: 700, c: INK.sky }); } },
    { say: '从这条边上任意一点向对边引垂线，都是高，一共有无数条，而且都一样长。', do: async sc => { const g = D.g(0, 0, 'top', 0); for (const x of [420, 500, 600]) { const l = D.line(g, x, 190, x, 410, { c: INK.gold, w: 3, dash: '6 5' }); g.o = 1; g.ap(); await D.draw(l, 260); H4right(g, x, 410, 0, 90, 14); } },
      ask: { q: '一个平行四边形有几条高？', opts: ['1 条', '2 条', '无数条'], a: '无数条', hint: '底边上的点有无数个。', ok: '对，无数条，而且都相等。', no: '底边上有无数个点，每个点都能引一条高，所以有无数条。' } }];
  return { title, setup, steps, tryit: () => ({ q: '两组对边分别（ ）的四边形叫作平行四边形。', a: '平行', opts: ['平行', '相等', '垂直'], explain: '两组对边分别平行的四边形是平行四边形。' }), why: '平行四边形的两组对边分别平行，对边相等。从一条边上的点向对边作垂线，这条垂线段就是高，有无数条，长度都相等。', ask: '为什么说平行四边形有无数条高？' };
}

/** 平行四边形容易变形：4 根木条钉成长方形，一拉就变 */
function T4_deform({ title, story }) {
  const X = 260, Y = 410, Wd = 320, Ht = 200, setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const draw = (g, sh) => { g.el.innerHTML = ''; const hh = Math.sqrt(Math.max(1, Ht * Ht - sh * sh)), pts = [[X, Y], [X + Wd, Y], [X + Wd + sh, Y - hh], [X + sh, Y - hh]];
    D.poly(g, pts, { f: '#E6F0FB', c: INK.sky, w: 5 }); pts.forEach(p => D.circ(g, p[0], p[1], 8, { f: INK.gold, s: '#8a6a30', sw: 2 }));
    D.text(g, (pts[0][0] + pts[1][0]) / 2, Y + 30, '木条 8', { s: 22, c: '#6D6472' }); D.text(g, (pts[0][0] + pts[3][0]) / 2 - 30, (pts[0][1] + pts[3][1]) / 2, '5', { s: 24, w: 700, c: INK.red, a: 'end' }); };
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main'); sc.sh = g; draw(g, 0); await bwait(300); } },
    { say: '用 4 根木条钉成一个长方形，对边的长度分别是 8 和 5。现在拉动一下对角，看看会发生什么。', do: async sc => { const o = { s: 0 }; await tween(o, { s: 120 }, 1500, 'io', () => draw(sc.sh, o.s)); await H4.pop(700, 170, '拉成了平行四边形', { s: 30, w: 700, c: INK.red }); },
      ask: { q: '拉动以后，4 根木条的长度变了吗？', opts: ['没变', '变长了', '变短了'], a: '没变', hint: '木条还是原来那 4 根。', ok: '对，木条没变，形状变了。', no: '木条还是原来那 4 根，长度没变，变的是形状和角的大小。' } },
    { say: '再往回推：它又变回了长方形。拉到另一边，又成了另一个平行四边形。', do: async sc => { const o = { s: 120 }; await tween(o, { s: 0 }, 1000, 'io', () => draw(sc.sh, o.s)); const o2 = { s: 0 }; await tween(o2, { s: -110 }, 1000, 'io', () => draw(sc.sh, o2.s)); } },
    { say: '这说明平行四边形容易变形。这个特点在生活中有很多应用，比如伸缩门、升降机、晾衣架。', do: async sc => { sc.sh.fade(200); const g = D.g(0, 0, 'main', 0); const gate = (x, y, n, w) => { for (let i = 0; i < n; i++) { D.line(g, x + i * w, y, x + (i + 1) * w, y + 130, { c: INK.sky, w: 5 }); D.line(g, x + i * w, y + 130, x + (i + 1) * w, y, { c: INK.sky, w: 5 }); D.circ(g, x + i * w, y, 6, { f: INK.gold, s: 'none' }); D.circ(g, x + i * w, y + 130, 6, { f: INK.gold, s: 'none' }); } };
      gate(120, 240, 4, 80); gate(520, 240, 7, 45); D.text(g, 280, 420, '收起来', { s: 30, w: 700, c: INK.red }); D.text(g, 680, 420, '拉开了', { s: 30, w: 700, c: INK.red }); D.text(g, 480, 480, '伸缩门：平行四边形容易变形', { s: 26, c: '#6D6472' }); await g.pop(); } }];
  return { title, setup, steps, tryit: () => ({ q: '下面哪样东西用了“平行四边形容易变形”的特点？', a: '伸缩门', opts: ['伸缩门', '桌子', '黑板'], explain: '伸缩门可以拉开、收起，是利用平行四边形容易变形。' }), why: '平行四边形的边长不变，但角的大小会变，所以容易变形；三角形就不会，伸缩门、升降机都利用了平行四边形容易变形。', ask: '为什么长方形的框，一拉就会变成平行四边形？' };
}

/** 梯形：只有一组对边平行；上底、下底、腰、高；等腰梯形和直角梯形 */
function T4_trap({ title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const T = [[220, 410], [620, 410], [530, 190], [320, 190]];
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.poly(g, [[110, 400], [270, 400], [240, 300], [140, 300]], { f: '#FBE8C9', c: INK.gold, w: 4 }); D.text(g, 190, 440, '水渠截面', { s: 20, c: '#6D6472' }); D.poly(g, [[380, 400], [570, 400], [520, 300], [430, 300]], { f: '#DFF2E6', c: INK.jade, w: 4 }); D.text(g, 475, 440, '梯子', { s: 20, c: '#6D6472' }); D.poly(g, [[680, 400], [860, 400], [800, 300], [740, 300]], { f: '#E7DDF8', c: INK.plum, w: 4 }); D.text(g, 770, 440, '大坝截面', { s: 20, c: '#6D6472' }); D.text(g, 480, 220, '它们有什么共同点？', { s: 34, w: 700 }); await g.pop(); sc.pg = g; } },
    { say: '这些图形都是四边形，而且都只有一组对边平行。只有一组对边平行的四边形叫作梯形。', do: async sc => { sc.pg.fade(200); const g = D.g(0, 0, 'main', 0); D.poly(g, T, { f: '#E6F0FB', c: INK.sky, w: 5 }); const m = D.g(0, 0, 'top', 0); H4arrow(m, 425, 190, 0); H4arrow(m, 420, 410, 0); await g.pop(); await m.pop(); sc.tr = g; sc.mm = m; },
      ask: { q: '梯形有几组对边平行？', opts: ['1 组', '2 组', '0 组'], a: '1 组', hint: '平行四边形有 2 组。', ok: '对，只有 1 组。', no: '梯形只有一组对边平行；有两组对边平行的是平行四边形。' } },
    { say: '梯形各部分的名称：平行的两条边，短的叫上底，长的叫下底；不平行的两条边叫腰；上底和下底之间的垂线段叫高。', do: async sc => { const g = D.g(0, 0, 'top', 0); D.text(g, 425, 160, '上底', { s: 28, w: 700, c: INK.red }); D.text(g, 420, 450, '下底', { s: 28, w: 700, c: INK.red }); D.text(g, 232, 300, '腰', { s: 28, w: 700, c: INK.jade, a: 'end' }); D.text(g, 600, 300, '腰', { s: 28, w: 700, c: INK.jade, a: 'start' }); const l = D.line(g, 320, 190, 320, 410, { c: INK.plum, w: 4, dash: '8 6' }); g.o = 1; g.ap(); await D.draw(l, 600); H4right(g, 320, 410, 0, 90, 18); D.text(g, 300, 300, '高', { s: 28, w: 700, c: INK.plum, a: 'end' }); } },
    { say: '两腰相等的梯形叫作等腰梯形；有一个角是直角的梯形叫作直角梯形。', do: async sc => { sc.tr.fade(200); sc.mm.fade(200); const g = D.g(0, 0, 'main', 0); D.poly(g, [[110, 400], [440, 400], [380, 220], [170, 220]], { f: '#FBE8C9', c: INK.gold, w: 5 }); D.text(g, 275, 450, '等腰梯形（两腰相等）', { s: 24, w: 700, c: '#a8680c' }); D.poly(g, [[560, 400], [860, 400], [760, 220], [560, 220]], { f: '#DFF2E6', c: INK.jade, w: 5 }); H4right(g, 560, 400, 0, 90, 20); H4right(g, 560, 220, 0, -90, 20); D.text(g, 710, 450, '直角梯形（有直角）', { s: 24, w: 700, c: '#1c7f66' }); await g.pop(); },
      ask: { q: '梯形的两腰一定相等吗？', opts: ['不一定，只有等腰梯形的两腰相等', '一定相等', '一定不相等'], a: '不一定，只有等腰梯形的两腰相等', hint: '直角梯形的两条腰一样长吗？', ok: '对！', no: '只有等腰梯形的两腰才相等，直角梯形的两腰不相等。' } }];
  return { title, setup, steps, tryit: () => ({ q: '只有（ ）对边平行的四边形叫作梯形。', a: '一组', opts: ['一组', '两组', '三组'], explain: '梯形只有一组对边平行。' }), why: '梯形：只有一组对边平行的四边形。平行的两条边是上底和下底，另外两条是腰，两底之间的垂线段是高；两腰相等的是等腰梯形，有一个直角的是直角梯形。', ask: '梯形和平行四边形有什么不同？' };
}
