'use strict';
/* ============ 人教版数学四年级下册：2D 实验室（3D 的在 labs3d-4下.js；"3D 从不同方向看"借用三年级 labs-新.js 的 viewLab） ============ */
/* 1 运算顺序拆一拆：点"先算"的那一步，算式一步一步变短 */
lab(1, '🧮', '2D 运算顺序拆一拆', '点一点先算的那一步：小括号 → 中括号 → 先乘除后加减', el => {
  let g = null, k = 0, cur = '', tries = 0;
  const line = h('div', { style: { fontSize: '36px', fontWeight: 700, textAlign: 'center', margin: '14px 0', minHeight: '1.4em' } }), hist = h('div', { style: { fontSize: '26px', textAlign: 'center', lineHeight: '1.7', color: '#555' } }), opts = h('div', { class: 'row', style: { justifyContent: 'center' } }), msg = h('div', { class: 'narr' });
  const rep = (str, l, r) => str.includes('(' + l + ')') ? str.replace('(' + l + ')', r) : str.includes('[' + l + ']') ? str.replace('[' + l + ']', r) : str.replace(l, r);
  const pairs = str => { const out = [], re = /(?=(\d+ [+−×÷] \d+))/g; let m; while ((m = re.exec(str))) { out.push(m[1]); re.lastIndex++; } return uniq(out); };
  const show = () => {
    line.textContent = k === 0 ? g.e : '= ' + cur; opts.innerHTML = '';
    if (k >= g.steps.length) { msg.innerHTML = `🎉 算完了！${g.e} = <b>${g.v}</b>。说一说：为什么要先算那一步？`; Sfx.ok(); burst(innerWidth / 2, innerHeight / 2, '#3D8FD1'); return; }
    const right = g.steps[k].split(' = ')[0], wrong = pairs(k === 0 ? g.e : cur).filter(x => x !== right);
    shuffle([right, ...shuffle(wrong).slice(0, 2)]).forEach(o => opts.append(LB(o, () => {
      if (o === right) { cur = rep(k === 0 ? g.e : cur, right, g.steps[k].split(' = ')[1]); hist.innerHTML += `<div>= ${cur}</div>`; k++; Sfx.tap(); show(); }
      else { tries++; Sfx.bad(); msg.textContent = '不对哦：先找小括号，再找中括号；同一级里先乘除、后加减。'; } }, 'btn soft')));
    msg.textContent = '点一点：现在应该先算哪一步？';
  };
  const reset = () => { g = orderGen(); k = 0; cur = ''; tries = 0; hist.innerHTML = ''; show(); };
  el.append(h('div', { class: 'row' }, LB('🎲 换一道', reset)), line, opts, hist, msg); el._t = () => { let n = 0; while (k < g.steps.length && n++ < 6) { const bt = [...opts.querySelectorAll('button')].find(b => b.textContent === g.steps[k].split(' = ')[0]); if (!bt) break; bt.click(); } return `${g.e} → ${cur} k=${k}/${g.steps.length}`; }; reset();
});

/* 1 租船方案 */
lab(1, '⛵', '2D 租船方案', '调大船、小船的条数：坐得下吗？花多少钱？找最省钱的方案', el => {
  let n = 32, B = 6, S = 4, cb = 30, cs = 24, b = 0, s = 0;
  const L = lab2d(el, { w: 900, hh: 360 }); L.side.append(LNOTE('规则', `大船：限乘 ${B} 人，${cb} 元/条`, `小船：限乘 ${S} 人，${cs} 元/条`, '大船每个座位 5 元，小船每个座位 6 元。'));
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 360, { f: '#E7F3FB', s: 'none', r: 0 }); D.path(L.svg, 'M0 250 Q225 230 450 250 T900 250 L900 360 L0 360 Z', { f: '#9CCBEA', c: 'none', w: 0 });
    let x = 30, left = n;
    for (let i = 0; i < b + s; i++) { const big = i < b, cap = big ? B : S, w = big ? 120 : 86; if (x + w > 880) break; D.path(L.svg, `M${x} 240 L${x + w} 240 L${x + w - 16} 272 L${x + 16} 272 Z`, { f: big ? '#E05A47' : '#F2B135', c: '#7a3a2a', w: 2 }); const on = Math.min(cap, Math.max(0, left)); left -= on; for (let j = 0; j < cap; j++) D.circ(L.svg, x + 14 + j * ((w - 28) / (cap - 1 || 1)), 228, 9, { f: j < on ? '#5E7EBF' : '#fff', s: '#334', sw: 1.5 }); x += w + 10; }
    const seats = b * B + s * S, cost = b * cb + s * cs, ok = seats >= n;
    D.text(L.svg, 450, 60, `${n} 人：大船 ${b} 条，小船 ${s} 条，一共 ${seats} 个座位`, { s: 28, w: 700, c: ok ? INK.jade : INK.red });
    D.text(L.svg, 450, 110, `租金：${b} × ${cb} + ${s} × ${cs} = ${cost} 元`, { s: 28, w: 700 });
    let best = null; for (let bb = 0; bb <= Math.ceil(n / B); bb++) { const ss = Math.max(0, Math.ceil((n - B * bb) / S)); const c = bb * cb + ss * cs; if (!best || c < best.c) best = { bb, ss, c }; }
    L.say(!ok ? `还有 ${n - seats} 人没有座位，再租几条船。` : cost === best.c ? `🎉 这就是最省钱的方案：${cost} 元！大船便宜，尽量租大船，又不空座位。` : `坐得下，${seats - n ? `空了 ${seats - n} 个座位，` : ''}花了 ${cost} 元。还能更省钱吗？`);
    if (ok && cost === best.c) Sfx.ok();
  };
  L.btn('大船 +1', () => { b++; draw(); }); L.btn('大船 −1', () => { b = Math.max(0, b - 1); draw(); }, 'btn ghost sm'); L.btn('小船 +1', () => { s++; draw(); }); L.btn('小船 −1', () => { s = Math.max(0, s - 1); draw(); }, 'btn ghost sm');
  L.btn('🎲 换人数', () => { n = ri(18, 46); b = s = 0; draw(); }, 'btn soft sm'); el._t = () => `n=${n} b=${b} s=${s}`; draw();
});

/* 2 从不同方向看：借用三年级的 3D 实验室 */
if (typeof viewLab === 'function') lab(2, '🧊', '3D 从不同方向看', '小方块搭成的物体，从前面、左面、上面看', viewLab);

/* 3 凑整小能手：点两张卡片，和是整百（或积是整百、整千）就消掉 */
lab(3, '🃏', '2D 凑整小能手', '找“好朋友”：两个数相加凑成整百，或相乘凑成整百、整千', el => {
  let mode = 'add', sel = null, cards = [], score = 0, t0 = Date.now();
  const board = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', maxWidth: '640px', margin: '12px auto' } }), msg = h('div', { class: 'narr' });
  const deal = () => {
    cards = []; if (mode === 'add') { for (let i = 0; i < 4; i++) { const a = ri(11, 89), tot = rc([100, 200]); cards.push(a, tot - a); } } else { const P = shuffle([[25, 4], [125, 8], [25, 8], [125, 4], [50, 2], [20, 5], [250, 4], [125, 16]]).slice(0, 4); P.forEach(p => cards.push(...p)); }
    cards = shuffle(cards).map(v => ({ v, gone: false })); sel = null; score = 0; t0 = Date.now(); paint();
    msg.textContent = mode === 'add' ? '点两张卡片：两个数的和是整百就配成一对。' : '点两张卡片：两个数的积是整十、整百、整千就配成一对。';
  };
  const good = (a, b) => mode === 'add' ? (a + b) % 100 === 0 : (a * b) % 100 === 0 || (a * b) % 1000 === 0;
  const paint = () => { board.innerHTML = ''; cards.forEach((c, i) => board.append(h('button', { class: 'choice', style: { fontSize: '30px', visibility: c.gone ? 'hidden' : 'visible', outline: sel === i ? '4px solid #3D8FD1' : 'none' }, onclick: () => pick(i) }, String(c.v)))); };
  const pick = i => {
    if (sel === null) { sel = i; Sfx.tap(); paint(); return; } if (sel === i) { sel = null; paint(); return; }
    const a = cards[sel].v, b = cards[i].v;
    if (good(a, b)) { cards[sel].gone = cards[i].gone = true; score++; Sfx.ok(); msg.innerHTML = `✅ ${a} ${mode === 'add' ? '+' : '×'} ${b} = <b>${mode === 'add' ? a + b : a * b}</b>`; if (cards.every(c => c.gone)) { msg.innerHTML += `　🎉 全部配对！用了 ${Math.round((Date.now() - t0) / 1000)} 秒。`; burst(innerWidth / 2, innerHeight / 2, '#F2B135'); } }
    else { Sfx.bad(); msg.textContent = `${a} ${mode === 'add' ? '+' : '×'} ${b} = ${mode === 'add' ? a + b : a * b}，不是整${mode === 'add' ? '百' : '十、整百'}，再找找。`; }
    sel = null; paint();
  };
  el.append(h('div', { class: 'row' }, LB('加法凑整百', () => { mode = 'add'; deal(); }), LB('乘法凑整', () => { mode = 'mul'; deal(); }), LB('🎲 再来一局', deal, 'btn soft sm')), board, msg); el._t = () => `mode=${mode} left=${cards.filter(c => !c.gone).length}`; deal();
});

/* 3 乘法分配律面积图 */
lab(3, '▦', '2D 乘法分配律面积图', '(a + b) × c 和 a × c + b × c：同一块长方形，两种算法', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let a = 4, b = 2, c = 25;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 });
    const X = 80, Y = 70, U = Math.min(36, 300 / (a + b)), H = 230, wA = a * U * 2, wB = b * U * 2;
    D.rect(L.svg, X, Y, wA, H, { f: '#FFE1C4', s: INK.gold, sw: 3, r: 4 }); D.rect(L.svg, X + wA, Y, wB, H, { f: '#D6EAF8', s: INK.sky, sw: 3, r: 4 });
    D.text(L.svg, X + wA / 2, Y - 20, `${a}`, { s: 28, w: 700, c: '#a8680c' }); D.text(L.svg, X + wA + wB / 2, Y - 20, `${b}`, { s: 28, w: 700, c: '#1f6aa3' }); D.text(L.svg, X - 14, Y + H / 2, `${c}`, { s: 28, w: 700, a: 'end' });
    D.text(L.svg, X + wA / 2, Y + H / 2, `${a} × ${c}`, { s: 24, w: 700, c: '#a8680c' }); D.text(L.svg, X + wA + wB / 2, Y + H / 2, `${b} × ${c}`, { s: Math.min(24, wB / 4), w: 700, c: '#1f6aa3' });
    D.brace(L.svg, X, X + wA + wB, Y + H + 6, { t: `${a} + ${b} = ${a + b}`, s: 22 });
    const R = 620; D.text(L.svg, R, 140, `(${a} + ${b}) × ${c}`, { s: 30, w: 700 }); D.text(L.svg, R, 180, `= ${a + b} × ${c} = ${(a + b) * c}`, { s: 26, c: INK.red, w: 700 });
    D.text(L.svg, R, 250, `${a} × ${c} + ${b} × ${c}`, { s: 30, w: 700 }); D.text(L.svg, R, 290, `= ${a * c} + ${b * c} = ${(a + b) * c}`, { s: 26, c: INK.red, w: 700 });
    L.say(`整块长方形的面积，可以先把宽加起来再乘长，也可以两块分别算再相加，结果一样：(${a} + ${b}) × ${c} = ${a} × ${c} + ${b} × ${c}。这就是乘法分配律。`);
  };
  L.btn('🎲 换一组数', () => { a = ri(2, 9); b = ri(1, 9); c = rc([25, 12, 15, 20, 35, 101 - 1]); draw(); }); L.btn('第一块 +1', () => { a = a % 9 + 1; draw(); }, 'btn ghost sm'); L.btn('第二块 +1', () => { b = b % 9 + 1; draw(); }, 'btn ghost sm'); el._t = () => `${a},${b},${c}`; draw();
});

/* 4 百格图：点格子涂色，看小数 */
lab(4, '💯', '2D 百格图', '一个大正方形是 1，涂一涂：十分之几、百分之几是多少？', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); const on = Array(100).fill(false); let quiz = null;
  const info = h('div', { class: 'big-num', style: { textAlign: 'center' } }); L.side.append(info, LNOTE('看一看', '1 列 = 10 格 = 0.1', '1 格 = 0.01', '0.1 = 0.10'));
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 38, X = 60, Y = 30;
    for (let i = 0; i < 100; i++) { const c = Math.floor(i / 10), r = i % 10, rr = D.rect(L.svg, X + c * S, Y + r * S, S - 2, S - 2, { f: on[i] ? '#F2B135' : '#fff', s: '#c9b98f', sw: 1, r: 3 }); rr.style.cursor = 'pointer'; rr.addEventListener('pointerdown', e => { e.stopPropagation(); on[i] = !on[i]; Sfx.tap(); draw(); }); }
    const n = on.filter(Boolean).length, s = (n / 100).toFixed(2), sh = ds(n / 100), cols = Math.floor(n / 10);
    info.innerHTML = `<div style="font-size:40px;color:#c0392b">${sh}</div><div style="font-size:18px">${n} 个 0.01${n % 10 === 0 && n ? `<br>= ${cols} 个 0.1` : ''}<br>两位小数写作 ${s}</div>`;
    D.text(L.svg, 690, 400, `读作：${cnDec(sh)}`, { s: 22, w: 700, c: INK.plum });
    if (quiz !== null) L.say(n === quiz ? `🎉 对！涂了 ${quiz} 格，就是 ${ds(quiz / 100)}。` : `涂出 ${ds(quiz / 100)}：需要 ${quiz} 个 0.01。现在涂了 ${n} 格。`);
    else L.say('点格子涂色。涂满一列就是 0.1；涂满 10 列就是 1。');
  };
  L.btn('涂一列', () => { const c = Math.floor(on.filter(Boolean).length / 10); for (let i = c * 10; i < c * 10 + 10 && i < 100; i++) on[i] = true; draw(); }); L.btn('清空', () => { on.fill(false); draw(); }, 'btn ghost sm');
  L.btn('❓ 考考我', () => { quiz = ri(3, 97); on.fill(false); draw(); }, 'btn soft sm'); el._t = () => `n=${on.filter(Boolean).length}`; draw();
});

/* 4 数轴上的小数 */
lab(4, '📏', '2D 数轴上的小数', '放大镜看数轴：比一比大小，看一看近似数', el => {
  const L = lab2d(el, { w: 900, hh: 360 }); let lo = 2, x = 2.37, zoom = 1, quiz = null;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 360, { f: '#FFFDF7', s: 'none', r: 0 }); const step = zoom === 1 ? 0.1 : 0.01, a = zoom === 1 ? lo : Math.floor(x * 10) / 10, b = a + (zoom === 1 ? 1 : 0.1);
    const N = D.numline(L.svg, 70, 830, 200, a, b, { step, major: zoom === 1 ? 5 : 5, s: 20, fmt: v => ds(v) });
    D.circ(L.svg, N.X(x), 200, 11, { f: INK.red, s: '#fff', sw: 3 }); D.text(L.svg, N.X(x), 160, ds(x), { s: 30, w: 700, c: INK.red });
    if (quiz) D.text(L.svg, 450, 300, quiz.q, { s: 26, w: 700, c: INK.plum });
    const r1 = (Math.round(x * 10) / 10).toFixed(1); D.text(L.svg, 450, 60, `${ds(x)} ≈ ${r1}（保留一位小数）　≈ ${Math.round(x)}（保留整数）`, { s: 24, w: 700 });
    L.say(zoom === 1 ? '每一小格是 0.1。拖动红点，或者点“放大”看百分位。' : `放大了：每一小格是 0.01。${ds(x)} 离 ${r1} 最近，所以保留一位小数是 ${r1}。`);
  };
  press4(L, p => { if (!p) return; const step = zoom === 1 ? 0.01 : 0.001, a = zoom === 1 ? lo : Math.floor(x * 10) / 10, span = zoom === 1 ? 1 : 0.1; x = fx(Math.min(a + span, Math.max(a, a + (p[0] - 70) / 760 * span)), zoom === 1 ? 2 : 3); x = fx(Math.round(x / step) * step, 3); draw(); });
  L.btn('🔍 放大 / 缩小', () => { zoom = zoom === 1 ? 10 : 1; draw(); }); L.btn('🎲 换一个数', () => { lo = ri(0, 8); x = fx(lo + ri(1, 99) / 100, 2); zoom = 1; draw(); }, 'btn soft sm'); el._t = () => `x=${x} zoom=${zoom}`; draw();
});

/* 4 小数点搬家 */
lab(4, '🏠', '2D 小数点搬家', '小数点向右、向左移动：数变大还是变小？变了多少倍？', el => {
  let digits = '0007', point = 3, base = null;   // digits 字符串里第 point 个字符后面是小数点（左右各多补几个 0）
  const pad = 4, num = () => { const s = digits; const ip = s.slice(0, point).replace(/^0+(?=\d)/, '') || '0', fp = s.slice(point).replace(/0+$/, ''); return fp ? ip + '.' + fp : ip; };
  const box = h('div', { style: { display: 'flex', justifyContent: 'center', gap: '6px', margin: '18px 0', fontSize: '46px', fontWeight: 700 } }), info = h('div', { style: { textAlign: 'center', fontSize: '26px', minHeight: '2.4em' } }), msg = h('div', { class: 'narr' });
  const paint = () => {
    box.innerHTML = ''; digits.split('').forEach((d, i) => { box.append(h('div', { style: { width: '54px', height: '70px', display: 'grid', placeItems: 'center', background: '#fff', borderRadius: '12px', boxShadow: 'var(--sh)', color: '#2F2A33' } }, d)); if (i === point - 1) box.append(h('div', { style: { color: '#c0392b', fontSize: '60px', width: '16px' } }, '.')); });
    const n = num(), r = +n / +base, k = r >= 1 ? Math.round(r) : Math.round(1 / r);
    info.innerHTML = `${base} → <b style="color:#c0392b">${n}</b><br><span style="font-size:20px">${+n === +base ? '没有动' : r > 1 ? `扩大到原数的 ${k} 倍（乘 ${k}）` : `缩小到原数的 ${fr(1, k)}（除以 ${k}）`}</span>`;
  };
  const move = d => { const np = point + d; if (np < 1) { digits = '0' + digits; point = 1; } else if (np > digits.length) { digits += '0'; point = np; } else point = np; Sfx.tap(); paint(); msg.textContent = d > 0 ? '小数点向右移动一位：数扩大到原来的 10 倍。' : '小数点向左移动一位：数缩小到原来的十分之一。'; };
  const reset = () => { const v = rc(['0.07', '3.2', '0.009', '12.5', '4.08']); const [ip, fp] = v.split('.'); digits = '000' + ip + fp + '000'; point = 3 + ip.length; base = v; paint(); msg.textContent = '点左右箭头移动小数点。位数不够的时候，用 0 补足。'; };
  el.append(h('div', { class: 'row', style: { justifyContent: 'center' } }, LB('← 小数点向左', () => move(-1), 'btn big'), LB('小数点向右 →', () => move(1), 'btn big'), LB('🎲 换一个数', reset, 'btn soft sm')), box, info, msg); el._t = () => `${base}→${num()}`; reset();
});

/* 5 三根小棒围三角形 */
lab(5, '📐', '2D 三根小棒围三角形', '调三根小棒的长度：什么时候能围成三角形？', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let s = [6, 7, 8];
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); const U = 28, [a, b, c] = s, ok = a + b > c && a + c > b && b + c > a, cols = [INK.red, INK.sky, INK.jade];
    s.forEach((v, i) => { D.rect(L.svg, 40, 40 + i * 40, v * U, 18, { f: cols[i], s: 'none', r: 9 }); D.text(L.svg, 50 + v * U, 49 + i * 40, `${v} cm`, { s: 20, w: 700, a: 'start', c: cols[i] }); });
    const X = 500, Y = 360, Bx = X + c * U;   // 底边是 c，左端 X
    D.line(L.svg, X - 10, Y, X + c * U + 10, Y, { c: '#ddd', w: 1 }); D.line(L.svg, X, Y, Bx, Y, { c: cols[2], w: 8 });
    if (ok) { const px = (a * a - b * b + c * c) / (2 * c), py = Math.sqrt(Math.max(0, a * a - px * px)); const P = [X + px * U, Y - py * U]; D.line(L.svg, X, Y, P[0], P[1], { c: cols[0], w: 8 }); D.line(L.svg, Bx, Y, P[0], P[1], { c: cols[1], w: 8 }); D.circ(L.svg, P[0], P[1], 6, { f: '#333', s: 'none' }); }
    else { const ang = 0.35; D.line(L.svg, X, Y, X + a * U * Math.cos(ang), Y - a * U * Math.sin(ang), { c: cols[0], w: 8 }); D.line(L.svg, Bx, Y, Bx - b * U * Math.cos(ang), Y - b * U * Math.sin(ang), { c: cols[1], w: 8 }); }
    const [x, y, z] = [...s].sort((p, q) => p - q);
    D.text(L.svg, 230, 230, `${x} + ${y} = ${x + y} ${x + y > z ? '>' : x + y === z ? '=' : '<'} ${z}`, { s: 32, w: 700, c: ok ? INK.jade : INK.red });
    L.say(ok ? `✅ 能围成三角形：两条短边的和 ${x + y} 大于最长边 ${z}。` : `❌ 围不成：两条短边加起来 ${x + y}，${x + y === z ? '正好等于' : '比'}最长边 ${z}${x + y === z ? '，只能贴成一条直线' : '还短，够不着'}。`);
  };
  ['红', '蓝', '绿'].forEach((n, i) => { L.btn(`${n} +1`, () => { s[i] = Math.min(14, s[i] + 1); draw(); }, 'btn soft sm'); L.btn(`${n} −1`, () => { s[i] = Math.max(1, s[i] - 1); draw(); }, 'btn ghost sm'); });
  L.btn('课本 4 组', () => { const G = [[6, 7, 8], [4, 5, 9], [3, 6, 10], [8, 11, 11]]; const k = (G.findIndex(g => g.join() === s.join()) + 1) % 4; s = [...G[k]]; draw(); }); el._t = () => s.join(','); draw();
});

/* 5 三角形内角和：拖动顶点，三个角加起来总是 180° */
lab(5, '🔺', '2D 三角形内角和', '拖动三个顶点：三角形变了，三个角的和变了吗？', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); const P = [[200, 380], [620, 380], [380, 110]]; let drag = -1, tear = false;
  const ang = (A, B, C) => { const v1 = [B[0] - A[0], B[1] - A[1]], v2 = [C[0] - A[0], C[1] - A[1]]; return Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / Math.hypot(...v1) / Math.hypot(...v2)))) * 180 / Math.PI; };
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); D.poly(L.svg, P, { f: '#E6F0FB', c: INK.sky, w: 4 });
    const cols = ['#E05A47', '#F2B135', '#2FA58A'], A = [ang(P[0], P[1], P[2]), ang(P[1], P[2], P[0]), ang(P[2], P[0], P[1])], R = A.map(Math.round), fix = 180 - R[0] - R[1]; R[2] = fix;
    P.forEach((p, i) => { const q = P[(i + 1) % 3], r = P[(i + 2) % 3], a1 = Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI, a2 = Math.atan2(p[1] - r[1], r[0] - p[0]) * 180 / Math.PI; let lo = Math.min(a1, a2), hi = Math.max(a1, a2); if (hi - lo > 180) [lo, hi] = [hi, lo + 360];
      D.angle(L.svg, p[0], p[1], 0, lo, hi, { arc: 34, arcC: cols[i], c: 'transparent', w: 0, label: `${R[i]}°`, ls: 20, dot: false }); D.circ(L.svg, p[0], p[1], 13, { f: INK.gold, s: '#7a5b00', sw: 3 }); });
    const mx = Math.max(...R), k = mx < 90 ? '锐角三角形' : mx === 90 ? '直角三角形' : '钝角三角形';
    D.text(L.svg, 760, 120, `${R[0]}° + ${R[1]}° + ${R[2]}°`, { s: 26, w: 700 }); D.text(L.svg, 760, 165, '= 180°', { s: 34, w: 700, c: INK.red }); D.text(L.svg, 760, 220, k, { s: 26, w: 700, c: INK.plum });
    if (tear) { const O = [760, 330]; let a0 = 0; R.forEach((r, i) => { D.angle(L.svg, O[0], O[1], 70, a0, a0 + r, { arc: 30 + i * 6, arcC: cols[i], c: cols[i], w: 3, dot: false }); a0 += r; }); D.text(L.svg, O[0], O[1] + 30, '三个角拼成一个平角', { s: 18, w: 700, c: INK.red }); }
    L.say(`拖动黄色顶点。不管三角形怎么变，三个内角的和总是 180°。现在是${k}。`);
  };
  press4(L, (p, ph) => { if (ph === 'end') { drag = -1; return; } if (ph === 'start') drag = P.reduce((bi, q, i) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(P[bi][0] - p[0], P[bi][1] - p[1]) ? i : bi, 0); if (drag >= 0) { P[drag] = [Math.max(30, Math.min(640, p[0])), Math.max(40, Math.min(420, p[1]))]; draw(); } }, p => P.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 40));
  L.btn('✂️ 剪下三个角拼一拼', () => { tear = !tear; draw(); }); L.btn('变成直角三角形', () => { P[0] = [200, 380]; P[1] = [620, 380]; P[2] = [200, 130]; draw(); }, 'btn ghost sm'); L.btn('变成钝角三角形', () => { P[0] = [200, 380]; P[1] = [620, 380]; P[2] = [120, 250]; draw(); }, 'btn ghost sm');
  el._t = () => P.map(p => p.join(',')).join(' '); draw();
});

/* 6 小数点对齐：竖式里对齐小数点 */
lab(6, '🔢', '2D 小数点对齐', '列竖式算小数加减：先对齐小数点，再一位一位算', el => {
  let a, b, op, shift = 2;   // shift：第二个数和对齐位置差几格（0 = 对齐）
  const box = h('div', { style: { fontFamily: 'var(--ui)', fontSize: '40px', fontWeight: 700, margin: '14px auto', width: 'max-content', lineHeight: '1.5' } }), msg = h('div', { class: 'narr' });
  const fmt = (v, dp) => { const [i, f = ''] = ds(v).split('.'); return [i, f.padEnd(dp, '·')]; };
  const paint = () => {
    const dp = Math.max((ds(a).split('.')[1] || '').length, (ds(b).split('.')[1] || '').length), [ai, af] = fmt(a, dp), [bi, bf] = fmt(b, dp), W = Math.max(ai.length, bi.length) + 1;
    const row = (ip, fp, sh = 0, pre = ' ') => `<div style="white-space:pre">${pre}${' '.repeat(Math.max(0, W - ip.length + 2 + sh))}${ip}<span style="color:#c0392b">.</span>${fp}</div>`;
    const r = op === '+' ? dadd(a, b) : dadd(a, -b), [ri2, rf] = fmt(r, dp);
    box.innerHTML = row(ai, af) + row(bi, bf, shift, op === '+' ? '+' : '−') + `<div style="border-top:4px solid #2F2A33"></div>` + (shift === 0 ? row(ri2, rf.replace(/·/g, '0')) : '<div style="color:#c0392b;font-size:28px">小数点没对齐，算不了！</div>');
    msg.innerHTML = shift === 0 ? `✅ 小数点对齐了，相同数位也就对齐了。不够的位用 0 补上（· 表示 0）。${ds(a)} ${op === '+' ? '+' : '−'} ${ds(b)} = <b>${ds(r)}</b>` : '用左右箭头移动第二个数，让两个小数点上下对齐。';
    if (shift === 0) Sfx.ok();
  };
  const reset = () => { for (;;) { a = rdec(99, ri(1, 2), 10); b = rdec(40, ri(1, 2), 1); op = rc(['+', '−']); if (op === '+' || a > b) break; } shift = rc([-2, -1, 1, 2]); paint(); };
  el.append(h('div', { class: 'row', style: { justifyContent: 'center' } }, LB('← 左移', () => { shift--; paint(); }, 'btn big'), LB('右移 →', () => { shift++; paint(); }, 'btn big'), LB('🎲 换一题', reset, 'btn soft sm')), box, msg); el._t = () => `shift=${shift}`; reset();
});

/* 7 画一画轴对称：点左边的格子，右边自动出现对称的格子；考考我：自己补全右边 */
lab(7, '🦋', '2D 画一画轴对称', '在对称轴左边涂格子，看右边的对称格子；再自己补全另一半', el => {
  const L = lab2d(el, { w: 900, hh: 440 }), C = 16, R = 10, S = 34, X0 = 178, Y0 = 50, AX = 8; let left = new Set(), right = new Set(), auto = true;
  const key = (i, j) => i + ',' + j;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 });
    for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const k = key(i, j), isL = i < AX, on = isL ? left.has(k) : auto ? left.has(key(2 * AX - 1 - i, j)) : right.has(k); const r = D.rect(L.svg, X0 + i * S, Y0 + j * S, S, S, { f: on ? (isL ? '#F6B96B' : '#9CC3EA') : '#fff', s: '#bfe0ea', sw: 1, r: 0 }); r.style.cursor = 'pointer'; r.addEventListener('pointerdown', e => { e.stopPropagation(); const set = isL ? left : right; if (!isL && auto) return; set.has(k) ? set.delete(k) : set.add(k); Sfx.tap(); draw(); }); }
    D.line(L.svg, X0 + AX * S, Y0 - 16, X0 + AX * S, Y0 + R * S + 16, { c: INK.red, w: 3, dash: '8 6' }); D.text(L.svg, X0 + AX * S, Y0 - 28, '对称轴', { s: 18, w: 700, c: INK.red });
    if (!auto) { const want = [...left].map(k => { const [i, j] = k.split(',').map(Number); return key(2 * AX - 1 - i, j); }); const ok = want.length && want.length === right.size && want.every(k => right.has(k)); L.say(ok ? '🎉 补对了！每个格子到对称轴的距离都和左边对应的格子相等。' : `自己补全右边：左边离对称轴几格，右边就离几格。（还差 ${want.filter(k => !right.has(k)).length} 格，多了 ${[...right].filter(k => !want.includes(k)).length} 格）`); }
    else L.say('点左边的格子涂色，右边会出现和它对称的格子：到对称轴的距离一样。');
  };
  L.btn('自动对称', () => { auto = true; draw(); }); L.btn('✏️ 我来补全', () => { auto = false; right.clear(); if (!left.size) { left = new Set(['6,2', '7,2', '5,3', '6,3', '7,3', '4,4', '5,4', '6,4', '7,4', '6,5', '7,5', '6,6', '7,6']); } draw(); }, 'btn soft sm');
  L.btn('清空', () => { left.clear(); right.clear(); draw(); }, 'btn ghost sm'); el._t = () => `auto=${auto} left=${left.size} right=${right.size}`; draw();
});

/* 7 平移小火车 */
lab(7, '🚂', '2D 平移小火车', '让小房子平移到虚线框里：向哪边移？移了几格？', el => {
  const L = lab2d(el, { w: 900, hh: 440 }), S = 34, X0 = 110, Y0 = 40, C = 20, R = 11, shape = [[1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]; let pos = [2, 6], tgt = [12, 2], steps = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); for (let i = 0; i <= C; i++) D.line(L.svg, X0 + i * S, Y0, X0 + i * S, Y0 + R * S, { c: '#cde8ef', w: 1 }); for (let j = 0; j <= R; j++) D.line(L.svg, X0, Y0 + j * S, X0 + C * S, Y0 + j * S, { c: '#cde8ef', w: 1 });
    shape.forEach(([x, y]) => D.rect(L.svg, X0 + (tgt[0] + x) * S, Y0 + (tgt[1] + y) * S, S, S, { f: 'none', s: INK.sky, sw: 2.5, r: 0, dash: '5 4' }));
    shape.forEach(([x, y]) => D.rect(L.svg, X0 + (pos[0] + x) * S, Y0 + (pos[1] + y) * S, S, S, { f: '#F6A04D', s: '#a65d14', sw: 2, r: 2 }));
    const dx = tgt[0] - pos[0], dy = tgt[1] - pos[1];
    L.say(dx === 0 && dy === 0 ? `🎉 到了！用了 ${steps} 步。平移时形状、大小都没变，每个点都移动了同样的格数。` : `还要 ${dx ? `向${dx > 0 ? '右' : '左'} ${Math.abs(dx)} 格` : ''}${dx && dy ? '，' : ''}${dy ? `向${dy > 0 ? '下' : '上'} ${Math.abs(dy)} 格` : ''}。数格子时，看一个点（比如屋顶）移动了几格。`);
    if (dx === 0 && dy === 0) Sfx.ok();
  };
  const mv = (dx, dy) => { pos = [Math.max(0, Math.min(C - 3, pos[0] + dx)), Math.max(0, Math.min(R - 3, pos[1] + dy))]; steps++; Sfx.tap(); draw(); };
  L.btn('← 向左', () => mv(-1, 0)); L.btn('向右 →', () => mv(1, 0)); L.btn('↑ 向上', () => mv(0, -1)); L.btn('↓ 向下', () => mv(0, 1));
  L.btn('🎲 换目标', () => { tgt = [ri(0, C - 3), ri(0, R - 3)]; steps = 0; draw(); }, 'btn soft sm'); el._t = () => `pos=${pos} tgt=${tgt}`; draw();
});

/* 8 移多补少 */
lab(8, '⚖️', '2D 移多补少', '点高的直条拿一个，点矮的直条放一个：移成同样多，就是平均数', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let names = ['小红', '小兰', '小亮', '小明'], v = [14, 12, 11, 15], hand = 0, moves = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const X = 120, Y = 360, S = 17, avg = v.reduce((a, b) => a + b, 0) / v.length;
    v.forEach((n, i) => { const x = X + i * 160; for (let k = 0; k < n; k++) D.rect(L.svg, x, Y - (k + 1) * S, 70, S - 2, { f: BCOL[i % 5], s: 'none', r: 3 }); const hit = D.rect(L.svg, x - 10, 40, 90, Y - 40, { f: 'transparent', s: 'none', r: 0 }); hit.style.cursor = 'pointer'; hit.addEventListener('pointerdown', e => { e.stopPropagation(); click(i); }); D.text(L.svg, x + 35, Y + 22, names[i], { s: 20, w: 700 }); D.text(L.svg, x + 35, Y - n * S - 16, n, { s: 22, w: 700, c: BCOL[i % 5] }); });
    if (Number.isInteger(avg)) D.line(L.svg, X - 20, Y - avg * S, X + 4 * 160, Y - avg * S, { c: INK.red, w: 2.5, dash: '8 6' });
    D.text(L.svg, 800, 70, hand ? `手里有 ${hand} 个` : '', { s: 22, w: 700, c: INK.plum });
    const done = v.every(n => n === v[0]);
    L.say(done ? `🎉 移成同样多了：每人 ${v[0]} 个。${v.join(' + ')} 本来是 (${v.join(' + ')}) ÷ ${v.length} = ${avg}，平均数就是 ${avg}。移了 ${moves} 次。` : `点直条多的那一位拿走一个，再点少的那一位放上去。红虚线就是平均数 ${avg}。`);
    if (done) Sfx.ok();
  };
  const click = i => { if (!hand && v[i] > 0) { v[i]--; hand++; } else if (hand) { v[i]++; hand--; moves++; } Sfx.tap(); draw(); };
  L.btn('🎲 换一组', () => { const n = ri(3, 5), av = ri(8, 16); v = Array.from({ length: n }, () => av + ri(-5, 5)); v[n - 1] = av * n - v.slice(0, -1).reduce((a, b) => a + b, 0); if (v[n - 1] < 1 || v[n - 1] > 20) v[n - 1] = av; names = ['甲', '乙', '丙', '丁', '戊'].slice(0, n); hand = 0; moves = 0; draw(); }, 'btn soft sm');
  L.btn('课本例题', () => { names = ['小红', '小兰', '小亮', '小明']; v = [14, 12, 11, 15]; hand = 0; moves = 0; draw(); }, 'btn ghost sm'); el._t = () => v.join(','); draw();
});

/* 8 复式条形统计图 */
lab(8, '📊', '2D 复式条形统计图', '把城镇和农村的人口画在同一幅图里，比一比有什么变化', el => {
  const L = lab2d(el, { w: 900, hh: 440 }), yrs = ['1980', '1990', '2000', '2010', '2020'], A = [21, 27, 35, 46, 55], B = [58, 54, 49, 43, 38]; let showA = true, showB = true, k = 5;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); const X = 90, Y = 380, W = 680, H = 300, gw = W / 5, gh = H / 6;
    for (let j = 0; j <= 6; j++) { D.line(L.svg, X, Y - j * gh, X + W, Y - j * gh, { c: j ? '#D6DEE8' : INK.ink, w: j ? 1 : 2.5 }); D.text(L.svg, X - 10, Y - j * gh, j * 10, { s: 16, a: 'end', c: '#555' }); }
    D.text(L.svg, X - 10, Y - H - 28, '人数/万人', { s: 15, a: 'start', c: '#555' });
    yrs.forEach((y, i) => { const x = X + i * gw + gw * 0.15; if (i < k) { if (showA) { D.rect(L.svg, x, Y - A[i] / 10 * gh, gw * 0.32, A[i] / 10 * gh, { f: '#C9A98A', s: 'none', r: 3 }); D.text(L.svg, x + gw * 0.16, Y - A[i] / 10 * gh - 12, A[i], { s: 15, w: 700 }); } if (showB) { D.rect(L.svg, x + gw * 0.36, Y - B[i] / 10 * gh, gw * 0.32, B[i] / 10 * gh, { f: '#9FCF8A', s: 'none', r: 3 }); D.text(L.svg, x + gw * 0.52, Y - B[i] / 10 * gh - 12, B[i], { s: 15, w: 700 }); } } D.text(L.svg, x + gw * 0.34, Y + 22, y, { s: 18 }); });
    D.rect(L.svg, 790, 80, 18, 18, { f: '#C9A98A', s: 'none', r: 3 }); D.text(L.svg, 815, 89, '城镇', { s: 18, a: 'start' }); D.rect(L.svg, 790, 115, 18, 18, { f: '#9FCF8A', s: 'none', r: 3 }); D.text(L.svg, 815, 124, '农村', { s: 18, a: 'start' });
    const cross = yrs.findIndex((y, i) => A[i] > B[i]);
    L.say(k < 5 ? '点“下一年”，一年一年画出来。' : `城镇人口越来越多，农村人口越来越少。${cross >= 0 ? `到了 ${yrs[cross]} 年，城镇人口第一次超过了农村人口。` : ''}复式条形统计图把两组数据放在一起，比较起来很方便。`);
  };
  L.btn('▶ 下一年', () => { k = Math.min(5, k + 1); draw(); }); L.btn('从头画', () => { k = 1; draw(); }, 'btn ghost sm'); L.btn('只看城镇', () => { showA = true; showB = !showB; draw(); }, 'btn ghost sm'); L.btn('只看农村', () => { showB = true; showA = !showA; draw(); }, 'btn ghost sm');
  el._t = () => `k=${k}`; draw();
});

/* 9 鸡兔同笼列表 */
lab(9, '📋', '2D 鸡兔同笼列表', '一行一行试：鸡少 1 只、兔多 1 只，脚就多 2 只', el => {
  let H = 8, F = 26, rows = [];
  const table = h('table', { class: 't', style: { margin: '10px auto', fontSize: '22px' } }), msg = h('div', { class: 'narr' });
  const paint = () => { table.innerHTML = '<tr><th>鸡</th>' + rows.map(r => `<td>${r[0]}</td>`).join('') + '</tr><tr><th>兔</th>' + rows.map(r => `<td>${r[1]}</td>`).join('') + '</tr><tr><th>脚</th>' + rows.map(r => `<td style="color:${r[2] === F ? '#1c7f66' : '#c0392b'};font-weight:700">${r[2]}</td>`).join('') + '</tr>'; };
  const next = () => { const r = rows.length; if (r > H) return; const c = H - r, t = r; rows.push([c, t, 2 * c + 4 * t]); paint(); const last = rows[rows.length - 1]; msg.innerHTML = last[2] === F ? `🎉 找到了！鸡 ${last[0]} 只，兔 ${last[1]} 只：${last[0]} × 2 + ${last[1]} × 4 = ${F}。` : `${last[2]} 只脚，还差 ${F - last[2]} 只。每把 1 只鸡换成 1 只兔，脚就多 2 只。`; Sfx.tap(); };
  const jump = () => { const r = (F - 2 * H) / 2; rows = [[H, 0, 2 * H], [H - r, r, F]]; paint(); msg.innerHTML = `跳着想：全是鸡有 ${2 * H} 只脚，差 ${F - 2 * H} 只；${F - 2 * H} ÷ 2 = ${r}，所以兔 ${r} 只，鸡 ${H - r} 只。`; };
  const reset = () => { H = ri(6, 12); const r = ri(1, H - 1); F = 2 * (H - r) + 4 * r; rows = []; paint(); msg.innerHTML = `${H} 个头，${F} 只脚。点“试一行”，从全是鸡开始一行一行试。`; };
  el.append(h('div', { class: 'row', style: { justifyContent: 'center' } }, LB('试一行 →', next, 'btn big'), LB('⚡ 跳着想（假设法）', jump, 'btn soft'), LB('🎲 换一题', reset, 'btn ghost sm'), LB('课本例题', () => { H = 8; F = 26; rows = []; paint(); msg.innerHTML = '8 个头，26 只脚。'; }, 'btn ghost sm')), table, msg);
  el._t = () => `H=${H} F=${F} rows=${rows.length}`; paint(); msg.innerHTML = '笼子里有 8 个头，26 只脚。点“试一行”，从全是鸡开始一行一行试。';
});
