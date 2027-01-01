'use strict';
/* ============ 人教版数学四年级下册：本领（出题器）· 第 1～5 单元 ============ */
const O4 = HI.ch4;
/* ───────────── 第 1 单元 四则运算 ───────────── */
skill('relAddSub', 1, '加、减法各部分间的关系', () => {
  const a = ri(120, 2999), b = ri(120, 2999), c = a + b, v = ri(0, 4);
  if (v === 0) return { q: `${a} + ${b} = ${c}，那么 ${c} − ${a} = ⟦⟧`, a: [b], explain: `和 − 一个加数 = 另一个加数：${c} − ${a} = ${b}。` };
  if (v === 1) return { q: `${a} + ${b} = ${c}，那么 ${c} − ${b} = ⟦⟧`, a: [a], explain: `和 − 一个加数 = 另一个加数：${c} − ${b} = ${a}。` };
  if (v === 2) return { q: `⟦⟧ + ${b} = ${c}`, a: [a], explain: `求一个加数：用和减去另一个加数，${c} − ${b} = ${a}。` };
  if (v === 3) return { q: `${c} − ⟦⟧ = ${a}`, a: [b], explain: `减数 = 被减数 − 差：${c} − ${a} = ${b}。` };
  return { q: `⟦⟧ − ${b} = ${a}`, a: [c], explain: `被减数 = 减数 + 差：${b} + ${a} = ${c}。` };
});
skill('relMulDiv', 1, '乘、除法各部分间的关系', () => {
  const a = ri(12, 99), b = ri(3, 30), c = a * b, v = ri(0, 4);
  if (v === 0) return { q: `${a} × ${b} = ${c}，那么 ${c} ÷ ${a} = ⟦⟧`, a: [b], explain: `积 ÷ 一个因数 = 另一个因数：${c} ÷ ${a} = ${b}。` };
  if (v === 1) return { q: `⟦⟧ × ${b} = ${c}`, a: [a], explain: `求一个因数：积 ÷ 另一个因数，${c} ÷ ${b} = ${a}。` };
  if (v === 2) return { q: `${c} ÷ ⟦⟧ = ${a}`, a: [b], explain: `除数 = 被除数 ÷ 商：${c} ÷ ${a} = ${b}。` };
  if (v === 3) return { q: `⟦⟧ ÷ ${b} = ${a}`, a: [c], explain: `被除数 = 商 × 除数：${a} × ${b} = ${c}。` };
  return { q: `根据 ${a} × ${b} = ${c}，写出一道除法算式：${c} ÷ ${b} = ⟦⟧`, a: [a], explain: `除法是乘法的逆运算：${c} ÷ ${b} = ${a}。` };
});
skill('zeroRule', 1, '关于 0 的运算', () => {
  const n = ri(2, 999), v = ri(0, 5);
  if (v === 0) return { q: `${n} + 0 = ⟦⟧`, a: [n], explain: '一个数加上 0，还得原数。' };
  if (v === 1) return { q: `${n} − ${n} = ⟦⟧`, a: [0], explain: '被减数等于减数时，差是 0。' };
  if (v === 2) return { q: `${n} × 0 = ⟦⟧`, a: [0], explain: '一个数和 0 相乘，仍得 0。' };
  if (v === 3) return { q: `0 ÷ ${n} = ⟦⟧`, a: [0], explain: '0 除以一个非 0 的数，还得 0。' };
  if (v === 4) return { q: `${n} − 0 = ⟦⟧`, a: [n], explain: '一个数减去 0，还得原数。' };
  return { type: 'choice', q: `${n} ÷ 0 等于多少？`, a: '不能计算，0 不能作除数', opts: ['不能计算，0 不能作除数', '0', String(n)], explain: `找不到一个数同 0 相乘得到 ${n}，所以 0 不能作除数。` };
});
/** 带括号的混合运算：每种样子都由结果倒推，保证每一步都是整数 */
function orderGen() {
  const t = ri(0, 5);
  if (t === 0) { const s = ri(8, 24), b = ri(2, s - 2), c = s - b, k = ri(2, 9), a = s * k, d = ri(2, 9); return { e: `${a} ÷ (${b} + ${c}) × ${d}`, steps: [`${b} + ${c} = ${s}`, `${a} ÷ ${s} = ${k}`, `${k} × ${d} = ${k * d}`], v: k * d }; }
  if (t === 1) { const e = ri(5, 30), c = ri(2, e - 2), d = e - c, f = ri(2, 15), b = e + f, a = ri(2, 12); return { e: `${a} × [${b} − (${c} + ${d})]`, steps: [`${c} + ${d} = ${e}`, `${b} − ${e} = ${f}`, `${a} × ${f} = ${a * f}`], v: a * f }; }
  if (t === 2) { const d = ri(2, 9), q = ri(4, 20), m = d * q, b = ri(2, 9), c = ri(2, Math.max(2, Math.floor((m - 1) / b))), a = m - b * c; if (a <= 0) return orderGen(); return { e: `[${a} + ${b} × ${c}] ÷ ${d}`, steps: [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${m}`, `${m} ÷ ${d} = ${q}`], v: q }; }
  if (t === 3) { const e = ri(2, 9), c = ri(10, 60), b = c + e, d = ri(2, 9), a = e * d + ri(10, 200); return { e: `${a} − (${b} − ${c}) × ${d}`, steps: [`${b} − ${c} = ${e}`, `${e} × ${d} = ${e * d}`, `${a} − ${e * d} = ${a - e * d}`], v: a - e * d }; }
  if (t === 4) { const c = ri(2, 9), s = c * ri(2, 12), a = ri(10, s - 5), b = s - a, d = ri(2, 9), e = ri(2, 9); return { e: `(${a} + ${b}) ÷ ${c} + ${d} × ${e}`, steps: [`${a} + ${b} = ${s}`, `${s} ÷ ${c} = ${s / c}`, `${d} × ${e} = ${d * e}`, `${s / c} + ${d * e} = ${s / c + d * e}`], v: s / c + d * e }; }
  const e = ri(2, 9), c = ri(10, 50), b = c + e, d = ri(2, 6), t2 = e * d, k = ri(2, 9), a = t2 * k; return { e: `${a} ÷ [(${b} − ${c}) × ${d}]`, steps: [`${b} − ${c} = ${e}`, `${e} × ${d} = ${t2}`, `${a} ÷ ${t2} = ${k}`], v: k };
}
skill('order4', 1, '有括号的四则运算', () => {
  const g = orderGen();
  return { q: `${g.e} = ⟦⟧`, a: [g.v], explain: `先算小括号里面的，再算中括号里面的；同一级里先乘除、后加减：${g.steps.join('，')}。` };
});
skill('orderFirst', 1, '运算顺序：先算哪一步', () => {
  const g = orderGen(), first = g.steps[0].split(' = ')[0], wrong = shuffle(g.steps.slice(1).map(s => s.split(' = ')[0]));
  const cand = uniq([first, ...wrong, ...['×', '÷', '+', '−'].map(op => g.e.match(new RegExp(`\\d+ \\${op === '×' ? '×' : op} \\d+`))?.[0]).filter(Boolean)]);
  return { type: 'choice', q: `计算 ${g.e}，第一步先算什么？`, a: first, opts: O4(first, cand.length > 1 ? cand : [first, '从左往右第一步']), explain: `有小括号先算小括号里面的，再算中括号里面的。所以先算 ${first}。` };
});
skill('boatRent', 1, '租船问题：怎样最省钱', () => {
  for (;;) {
    const B = rc([6, 8, 5]), S = rc([4, 3]), pb = ri(4, 6), ps = pb + ri(1, 2), n = ri(18, 50), cb = B * pb, cs = S * ps;
    let best = null; for (let b = 0; b <= Math.ceil(n / B); b++) { const s = Math.max(0, Math.ceil((n - B * b) / S)); const c = b * cb + s * cs; if (!best || c < best.c) best = { b, s, c }; }
    const naive = Math.floor(n / B) * cb + (n % B ? cs * Math.ceil((n % B) / S) : 0);
    if (best.s === 0 && n % B === 0 && Math.random() < 0.6) continue;
    return { q: `有 ${n} 人租船。大船每条限乘 ${B} 人，租金 ${cb} 元；小船每条限乘 ${S} 人，租金 ${cs} 元。最少要花 ⟦⟧ 元。`, a: [best.c],
      explain: `大船每个座位 ${pb} 元，小船每个座位 ${ps} 元，尽量多租大船，而且尽量不空座位。租 ${best.b} 条大船、${best.s} 条小船：${best.b} × ${cb} + ${best.s} × ${cs} = ${best.c}（元）。${naive > best.c ? `如果只顾多租大船，要 ${naive} 元。` : ''}` };
  }
});

/* ───────────── 第 2 单元 观察物体（二） ───────────── */
const VDIR = { front: '前面', left: '左面', top: '上面' };
skill('viewWhich', 2, '从不同方向看到的形状', () => {
  const b = NEWED.build(), d = rc(['front', 'left', 'top']);
  return { type: 'choice', pic: NEWED.cubes(b.cells, 26), q: `从<b>${VDIR[d]}</b>看，看到的是哪个图形？`, a: NEWED.grid(b.v[d], 22), opts: shuffle(uniq(['front', 'left', 'top'].map(k => NEWED.grid(b.v[k], 22)))),
    explain: { front: '站在前面看，后面的方块被前面的挡住了，只看得见朝前的那些面。', left: '站在左边看，看到的是每一排最左边那块朝左的面；原来在后面的，到了左手边。', top: '从上面往下看，看到的是每一摞最上面的那个面。' }[d] };
});
skill('viewDir', 2, '这是从哪个方向看到的', () => {
  const b = NEWED.build(), d = rc(['front', 'left', 'top']);
  return { type: 'choice', pic: NEWED.cubes(b.cells, 26) + '<div style="margin-top:6px">' + NEWED.grid(b.v[d], 22) + '</div>', q: '下面这个图形是从哪个方向看到的？', a: `从${VDIR[d]}看`, opts: ['从前面看', '从左面看', '从上面看'],
    explain: `${VDIR[d]}：${{ front: '前面看到的是每一列有几层', left: '左面看到的是从前往后有几排、每排有几层', top: '上面看到的是方块铺了哪些位置' }[d]}。` };
});
skill('viewCount', 2, '看到几个正方形', () => {
  const b = NEWED.build(), d = rc(['front', 'left', 'top']);
  return { pic: NEWED.cubes(b.cells, 26), q: `从${VDIR[d]}看这个物体，能看到 ⟦⟧ 个正方形。`, a: [b.v[d].length], explain: `从${VDIR[d]}看，被挡住的方块看不见，重叠的只算一个：一共 ${b.v[d].length} 个正方形。` };
});

/* ───────────── 第 3 单元 运算律 ───────────── */
const LAWS = ['加法交换律', '加法结合律', '乘法交换律', '乘法结合律', '乘法分配律'];
function lawEq(k) {
  const a = ri(12, 99), b = ri(12, 99), c = ri(2, 99);
  return [`${a} + ${b} = ${b} + ${a}`, `(${a} + ${b}) + ${c} = ${a} + (${b} + ${c})`, `${a} × ${b} = ${b} × ${a}`, `(${a} × ${b}) × ${c} = ${a} × (${b} × ${c})`, `(${a} + ${b}) × ${c} = ${a} × ${c} + ${b} × ${c}`][k];
}
skill('lawName', 3, '认识运算律', () => {
  const k = ri(0, 4); return { type: 'choice', q: `${lawEq(k)} 运用了什么运算律？`, a: LAWS[k], opts: O4(LAWS[k], LAWS),
    explain: ['两个数相加，交换加数的位置，和不变：a + b = b + a。', '三个数相加，先把前两个数相加，或者先把后两个数相加，和不变：(a + b) + c = a + (b + c)。', '两个数相乘，交换因数的位置，积不变：a × b = b × a。', '三个数相乘，先乘前两个数，或者先乘后两个数，积不变：(a × b) × c = a × (b × c)。', '两个数的和与一个数相乘，可以先把它们与这个数分别相乘，再相加：(a + b) × c = a × c + b × c。'][k] };
});
skill('lawFill', 3, '用运算律填一填', () => {
  const a = ri(12, 99), b = ri(12, 99), c = ri(2, 30), v = ri(0, 4);
  if (v === 0) return { q: `${a} + ${b} = ${b} + ⟦⟧`, a: [a], explain: '加法交换律：交换加数的位置，和不变。' };
  if (v === 1) return { q: `(${a} + ${b}) + ${c} = ${a} + (⟦⟧ + ${c})`, a: [b], explain: '加法结合律：先把后两个数相加，和不变。' };
  if (v === 2) return { q: `${a} × ${c} = ${c} × ⟦⟧`, a: [a], explain: '乘法交换律：交换因数的位置，积不变。' };
  if (v === 3) return { q: `(${a} × ${c}) × 4 = ${a} × (⟦⟧ × 4)`, a: [c], explain: '乘法结合律：先乘后两个数，积不变。' };
  return { q: `(${a} + ${b}) × ${c} = ${a} × ${c} + ⟦⟧ × ${c}`, a: [b], explain: '乘法分配律：两个加数分别和这个数相乘，再相加。' };
});
skill('easyAdd', 3, '加法的简便计算', () => {
  const v = ri(0, 2);
  if (v === 0) { const p = ri(11, 89), q = 100 - p, r = ri(101, 499); return { q: `${p} + ${r} + ${q} = ⟦⟧`, a: [p + q + r], explain: `${p} 和 ${q} 能凑成 100，先交换位置再结合：${p} + ${q} + ${r} = 100 + ${r} = ${100 + r}。` }; }
  if (v === 1) { const p = ri(11, 89), q = 100 - p, r = ri(11, 89) * 1, s = 100 - r + 100; return { q: `${p} + ${r} + ${q} + ${s} = ⟦⟧`, a: [p + q + r + s], explain: `(${p} + ${q}) + (${r} + ${s}) = 100 + ${r + s} = ${p + q + r + s}。` }; }
  const p = ri(111, 189), q = 300 - p, r = ri(12, 98); return { q: `${r} + ${p} + ${q} = ⟦⟧`, a: [p + q + r], explain: `先算 ${p} + ${q} = 300，再加 ${r}：300 + ${r} = ${300 + r}。` };
});
skill('easySub', 3, '连减的简便计算', () => {
  const b = ri(11, 89), c = 100 - b, a = ri(200, 999), v = ri(0, 1);
  if (v === 0) return { q: `${a} − ${b} − ${c} = ⟦⟧`, a: [a - 100], explain: `一个数连续减去两个数，等于减去这两个数的和：${a} − (${b} + ${c}) = ${a} − 100 = ${a - 100}。` };
  const d = ri(12, 88); return { q: `${a} − ${d} − ${a % 100} = ⟦⟧`, a: [a - d - a % 100], explain: `先减 ${a % 100} 能凑成整百：${a} − ${a % 100} − ${d} = ${a - a % 100} − ${d} = ${a - d - a % 100}。` };
});
skill('easyMul', 3, '乘法的简便计算', () => {
  const v = ri(0, 3), n = ri(3, 49);
  if (v === 0) return { q: `25 × ${n} × 4 = ⟦⟧`, a: [100 * n], explain: `先算 25 × 4 = 100，再乘 ${n}：100 × ${n} = ${100 * n}。` };
  if (v === 1) return { q: `125 × ${n} × 8 = ⟦⟧`, a: [1000 * n], explain: `125 × 8 = 1000，1000 × ${n} = ${1000 * n}。` };
  if (v === 2) { const k = ri(2, 9); return { q: `${4 * k} × 25 = ⟦⟧`, a: [100 * k], explain: `${4 * k} = ${k} × 4，${k} × (4 × 25) = ${k} × 100 = ${100 * k}。` }; }
  const k = ri(2, 9); return { q: `125 × ${8 * k} = ⟦⟧`, a: [1000 * k], explain: `${8 * k} = 8 × ${k}，(125 × 8) × ${k} = 1000 × ${k} = ${1000 * k}。` };
});
skill('easyDist', 3, '乘法分配律的简便计算', () => {
  const v = ri(0, 3), n = ri(12, 99);
  if (v === 0) return { q: `101 × ${n} = ⟦⟧`, a: [101 * n], explain: `101 × ${n} = (100 + 1) × ${n} = 100 × ${n} + 1 × ${n} = ${100 * n} + ${n} = ${101 * n}。` };
  if (v === 1) return { q: `99 × ${n} = ⟦⟧`, a: [99 * n], explain: `99 × ${n} = (100 − 1) × ${n} = ${100 * n} − ${n} = ${99 * n}。` };
  if (v === 2) { const a = ri(11, 89), b = 100 - a, c = ri(12, 99); return { q: `${a} × ${c} + ${b} × ${c} = ⟦⟧`, a: [100 * c], explain: `(${a} + ${b}) × ${c} = 100 × ${c} = ${100 * c}。` }; }
  const k = ri(2, 9), m = 10 + k; return { q: `${m} × 25 = ⟦⟧`, a: [m * 25], explain: `(10 + ${k}) × 25 = 10 × 25 + ${k} × 25 = 250 + ${k * 25} = ${m * 25}。` };
});
skill('easyDiv', 3, '连除的简便计算', () => {
  const [b, c] = rc([[5, 2], [2, 5], [25, 4], [4, 25], [125, 8]]), k = ri(2, 40), a = b * c * k;
  return { q: `${a} ÷ ${b} ÷ ${c} = ⟦⟧`, a: [k], explain: `一个数连续除以两个数，等于除以这两个数的积：${a} ÷ (${b} × ${c}) = ${a} ÷ ${b * c} = ${k}。` };
});

/* ───────────── 第 4 单元 小数的意义和性质 ───────────── */
skill('decMean', 4, '小数的意义', () => {
  const v = ri(0, 5), k = ri(1, 9), m = ri(11, 99);
  if (v === 0) return { q: `${k} 个 0.1 是 ⟦⟧`, a: [ds(k / 10)], explain: `0.1 是十分之一，${k} 个十分之一是 ${ds(k / 10)}。` };
  if (v === 1) return { q: `0.${String(m).padStart(2, '0')} 里面有 ⟦⟧ 个 0.01`, a: [m], explain: `0.${String(m).padStart(2, '0')} 表示 ${m} 个百分之一，也就是 ${m} 个 0.01。` };
  if (v === 2) return { q: `${k} dm = ⟦⟧ m`, a: [ds(k / 10)], explain: `1 m = 10 dm，1 dm 是十分之一米，写成 0.1 m。${k} dm = ${ds(k / 10)} m。` };
  if (v === 3) return { q: `${m} cm = ⟦⟧ m`, a: [ds(m / 100)], explain: `1 m = 100 cm，1 cm = 0.01 m。${m} cm = ${ds(m / 100)} m。` };
  if (v === 4) return { q: `${k} 角 = ⟦⟧ 元`, a: [ds(k / 10)], explain: `1 元 = 10 角，${k} 角 = ${ds(k / 10)} 元。` };
  return { q: `${m * 10 + k} mm = ⟦⟧ m`, a: [ds((m * 10 + k) / 1000)], explain: `1 m = 1000 mm，1 mm = 0.001 m。${m * 10 + k} mm = ${ds((m * 10 + k) / 1000)} m。` };
});
const DPL = ['十分位', '百分位', '千分位'], DUN = ['0.1', '0.01', '0.001'];
skill('decPlace', 4, '小数的数位和计数单位', () => {
  const ip = ri(1, 99), dp = 3, s = String(ip) + '.' + Array.from({ length: dp }, () => ri(1, 9)).join(''), i = ri(0, dp - 1), d = s.split('.')[1][i], v = ri(0, 2);
  if (v === 0) return { type: 'choice', q: `在 ${s} 中，数字 ${d}（小数点后第 ${i + 1} 位）在哪一位上？`, a: DPL[i], opts: ['个位', ...DPL], explain: `小数点右边第一位是十分位，第二位是百分位，第三位是千分位。` };
  if (v === 1) return { q: `在 ${s} 中，${DPL[i]}上的 ${d} 表示 ${d} 个 ⟦⟧`, a: [DUN[i]], explain: `${DPL[i]}的计数单位是 ${DUN[i]}，所以表示 ${d} 个 ${DUN[i]}。` };
  return { q: `相邻两个计数单位之间的进率是 ⟦⟧。例如 10 个 0.01 是 0.1。`, a: [10], explain: '小数的计数单位和整数一样，每相邻两个计数单位之间的进率都是 10。' };
});
skill('decRead', 4, '小数的读法', () => {
  const s = ds(rdec(rc([0, 9, 99, 999]), ri(1, 3))), a = cnDec(s), [ip, fp] = s.split('.');
  const bad = uniq([cnNum(+ip) + '点' + cnNum(+fp), (+ip ? cnNum(+ip) : '零') + '点' + fp.split('').map(d => '零一二三四五六七八九'[+d]).join('').replace(/零/g, ''), cnDec(s.replace(/(\d)(\d)$/, '$2$1')), cnDec(ip + '.' + fp + '0')].filter(x => x !== a));
  return { type: 'choice', q: `${s} 读作：`, a, opts: O4(a, bad), explain: `整数部分按整数的读法读，小数点读作“点”，小数部分要依次读出每一个数字：${a}。` };
});
skill('decWrite', 4, '小数的写法', () => {
  const s = rc([ds(rdec(99, ri(1, 3))), ds(rdec(9, 2)) + (Math.random() < 0.3 ? '0' : '')]);
  return { q: `${cnDec(s)}　写作：⟦⟧`, a: [s], eq: 'text', explain: `整数部分按整数的写法写，小数点写在个位右下角，小数部分依次写出每一个数字：${s}。` };
});
skill('decProp', 4, '小数的性质', () => {
  const v = ri(0, 3);
  if (v === 0) { const base = ds(rdec(99, ri(1, 2))), z = '0'.repeat(ri(1, 3)); return { q: `化简：${base}${z} = ⟦⟧`, a: [base], eq: 'text', explain: `小数的末尾添上“0”或去掉“0”，小数的大小不变。去掉末尾的 0：${base}。` }; }
  if (v === 1) { const n = rc([ds(rdec(9, 1)), ds(rdec(9, 2)), String(ri(1, 20))]), [ip, fp = ''] = n.split('.'), a = ip + '.' + fp.padEnd(3, '0'); return { q: `不改变大小，把 ${n} 写成三位小数：⟦⟧`, a: [a], eq: 'text', explain: `在小数末尾添上 0，大小不变${fp ? '' : '（整数先点上小数点）'}：${a}。` }; }
  if (v === 2) { const n = `${ri(1, 99)}.${ri(1, 9)}0${ri(1, 9)}0`; return { q: `化简：${n} = ⟦⟧`, a: [n.replace(/0+$/, '')], eq: 'text', explain: `只能去掉小数末尾的 0，中间的 0 不能去掉：${n.replace(/0+$/, '')}。` }; }
  return { type: 'choice', q: '0.3 和 0.30 有什么关系？', a: '大小相等，计数单位不同', opts: ['大小相等，计数单位不同', '大小相等，意义也相同', '0.30 比 0.3 大'], explain: '0.3 是 3 个 0.1，0.30 是 30 个 0.01：大小相等，但计数单位不同。' };
});
skill('decCmp', 4, '小数的大小比较', () => {
  const v = ri(0, 3); let a, b;
  if (v === 0) { a = rdec(9, 2); b = fx(a + rc([-1, 1]) * ri(1, 9) / 100, 2); }
  else if (v === 1) { a = rdec(9, 1); b = fx(a + rc([-1, 1]) * ri(1, 9) / 100, 2); }
  else if (v === 2) { const x = rdec(9, 1); a = x; return { type: 'choice', q: `比较大小：${ds(x)} ○ ${ds(x)}0`, a: '=', opts: ['>', '<', '='], explain: '小数末尾添上 0，大小不变。' }; }
  else { a = ri(2, 9) + ri(0, 9) / 10; b = fx(a - 1 + ri(1, 99) / 100, 2); }
  if (b <= 0 || a === b) return SK.decCmp.gen();
  const sa = ds(a), sb = ds(b);
  return { type: 'choice', q: `比较大小：${sa} ○ ${sb}`, a: a > b ? '>' : '<', opts: ['>', '<', '='], explain: '先比整数部分，整数部分大的那个数就大；整数部分相同，比十分位；十分位相同，再比百分位……' };
});
skill('decShift', 4, '小数点移动引起小数大小的变化', () => {
  const x = rdec(rc([0, 9, 99]), ri(1, 3)), k = rc([10, 100, 1000]), z = String(k).length - 1, v = ri(0, 3);
  if (v === 0) return { q: `${ds(x)} × ${k} = ⟦⟧`, a: [ds(x * k)], explain: `乘 ${k}，小数点向右移动 ${z} 位（位数不够用 0 补足）：${ds(x * k)}。` };
  if (v === 1) return { q: `${ds(x)} ÷ ${k} = ⟦⟧`, a: [ds(x / k)], explain: `除以 ${k}，小数点向左移动 ${z} 位（位数不够在前面用 0 补足）：${ds(x / k)}。` };
  if (v === 2) return { q: `把 ${ds(x)} 扩大到原数的 ${k} 倍是 ⟦⟧`, a: [ds(x * k)], explain: `扩大到原数的 ${k} 倍，就是乘 ${k}，小数点向右移动 ${z} 位：${ds(x * k)}。` };
  return { q: `⟦⟧ 缩小到原数的 ${fr(1, k)} 是 ${ds(x)}`, a: [ds(x * k)], explain: `反过来想：把 ${ds(x)} 的小数点向右移动 ${z} 位，就是原来的数 ${ds(x * k)}。` };
});
skill('decUnit', 4, '小数与单位换算', () => {
  const v = ri(0, 5);
  if (v === 0) { const c = ri(5, 99); return { q: `${c} cm = ⟦⟧ m`, a: [ds(c / 100)], explain: `低级单位换成高级单位：除以进率 100，小数点向左移两位，${ds(c / 100)} m。` }; }
  if (v === 1) { const m = rdec(9, 2); return { q: `${ds(m)} m = ⟦⟧ cm`, a: [ds(m * 100)], explain: `高级单位换成低级单位：乘进率 100，小数点向右移两位，${ds(m * 100)} cm。` }; }
  if (v === 2) { const m = ri(1, 9), c = ri(1, 99); return { q: `${m} m ${c} cm = ⟦⟧ m`, a: [ds(m + c / 100)], explain: `${c} cm = ${ds(c / 100)} m，再加上 ${m} m：${ds(m + c / 100)} m。` }; }
  if (v === 3) { const k = ri(1, 9), g = ri(1, 999); return { q: `${k} kg ${g} g = ⟦⟧ kg`, a: [ds(k + g / 1000)], explain: `1 kg = 1000 g，${g} g = ${ds(g / 1000)} kg，合起来 ${ds(k + g / 1000)} kg。` }; }
  if (v === 4) { const t = rdec(9, 1); return { q: `${ds(t)} t = ⟦⟧ kg`, a: [ds(t * 1000)], explain: `1 t = 1000 kg，乘 1000：${ds(t * 1000)} kg。` }; }
  const y = ri(1, 99), j = ri(1, 9), f = ri(0, 9); return { q: `${y} 元 ${j} 角 ${f} 分 = ⟦⟧ 元`, a: [ds(y + j / 10 + f / 100)], explain: `1 角 = 0.1 元，1 分 = 0.01 元：${ds(y + j / 10 + f / 100)} 元。` };
});
skill('decApprox', 4, '求小数的近似数', () => {
  const n = rdec(rc([0, 9, 99]), 3), d = ri(0, 2), r = roundStr(Math.round(n * 1000), 3, d), name = ['保留整数', '保留一位小数', '保留两位小数'][d], nx = String(n.toFixed(3))[String(n.toFixed(3)).indexOf('.') + d + 1];
  if (+r === 0) return SK.decApprox.gen();
  return { q: `${n.toFixed(3)} ≈ ⟦⟧（${name}）`, a: [r], eq: 'text', explain: `${name}，就看${['十分位', '百分位', '千分位'][d]}：是 ${nx}，${+nx >= 5 ? '大于或等于 5，向前一位进 1' : '小于 5，舍去'}。表示近似数时，末尾的 0 不能去掉：${r}。` };
});
skill('decWan', 4, '改写成用“万”“亿”作单位的数', () => {
  const v = ri(0, 2);
  if (v === 0) { const n = ri(10, 9999) * 100 + rc([0, ri(1, 99)]); const a = ds(n / 1e4); return { q: `${n} = ⟦⟧ 万`, a: [a], explain: `在万位的右边点上小数点，去掉末尾的 0，再加上“万”字：${a} 万。` }; }
  if (v === 1) { const n = ri(1001, 99999) * 1e5; const r = roundStr(n / 1e5, 3, 1); return { q: `${n} ≈ ⟦⟧ 亿（保留一位小数）`, a: [r], eq: 'text', explain: `先改写成用“亿”作单位：${ds(n / 1e8)} 亿，再保留一位小数，看百分位四舍五入：${r} 亿。` }; }
  const n = ri(1001, 99999) * 10; const r = roundStr(n / 10, 3, 1); return { q: `${n} ≈ ⟦⟧ 万（保留一位小数）`, a: [r], eq: 'text', explain: `${n} = ${ds(n / 1e4)} 万，保留一位小数：${r} 万。` };
});

/* ───────────── 第 5 单元 三角形 ───────────── */
skill('triSide', 5, '三角形的三边关系', () => {
  for (;;) {
    const a = ri(2, 12), b = ri(2, 12), c = ri(2, 20), ok = a + b > c && a + c > b && b + c > a, [x, y, z] = [a, b, c].sort((p, q) => p - q);
    if (!ok && Math.random() < 0.15) continue;
    return { type: 'choice', q: `用长 ${a} cm、${b} cm、${c} cm 的三根小棒，能围成三角形吗？`, a: ok ? '能' : '不能', opts: ['能', '不能'],
      explain: `看两条较短的边：${x} + ${y} = ${x + y}，${x + y > z ? '大于' : x + y === z ? '等于' : '小于'}最长的 ${z}，${ok ? '能围成' : '围不成'}。三角形任意两边的和大于第三边。` };
  }
});
skill('triThird', 5, '第三边的取值', () => {
  const a = ri(3, 12), b = ri(3, 12), v = ri(0, 1);
  if (v === 0) return { q: `三角形的两条边是 ${a} cm 和 ${b} cm，第三边最长是 ⟦⟧ cm（取整厘米数）`, a: [a + b - 1], explain: `第三边要小于另外两边的和 ${a + b}，取整厘米数最长是 ${a + b - 1} cm。` };
  return { q: `三角形的两条边是 ${a} cm 和 ${b} cm，第三边最短是 ⟦⟧ cm（取整厘米数）`, a: [Math.abs(a - b) + 1], explain: `第三边要大于另外两边的差 ${Math.abs(a - b)}，取整厘米数最短是 ${Math.abs(a - b) + 1} cm。` };
});
const TKA = ['锐角三角形', '直角三角形', '钝角三角形'];
skill('triKindAng', 5, '按角分类', () => {
  for (;;) {
    const A = ri(20, 110), B = ri(15, 160 - A), C = 180 - A - B; if (C < 10) continue;
    const mx = Math.max(A, B, C), k = mx < 90 ? 0 : mx === 90 ? 1 : 2; if (k === 1 && Math.random() < 0.4) continue;
    return { type: 'choice', q: `一个三角形的两个角是 ${A}° 和 ${B}°，它是（ ）。`, a: TKA[k], opts: TKA, explain: `第三个角是 180° − ${A}° − ${B}° = ${C}°。最大的角是 ${mx}°，${['三个角都是锐角', '有一个直角', '有一个钝角'][k]}，是${TKA[k]}。` };
  }
});
skill('triAngle', 5, '求三角形的角', () => {
  const v = ri(0, 3);
  if (v === 0) { const A = ri(20, 100), B = ri(15, 150 - A); return { q: `三角形中，∠1 = ${A}°，∠2 = ${B}°，∠3 = ⟦⟧°`, a: [180 - A - B], explain: `三角形的内角和是 180°：180° − ${A}° − ${B}° = ${180 - A - B}°。` }; }
  if (v === 1) { const A = ri(10, 80); return { q: `一个直角三角形的一个锐角是 ${A}°，另一个锐角是 ⟦⟧°`, a: [90 - A], explain: `直角三角形的两个锐角加起来是 90°：90° − ${A}° = ${90 - A}°。` }; }
  if (v === 2) { const T = ri(5, 80) * 2; return { q: `一个等腰三角形的顶角是 ${T}°，每个底角是 ⟦⟧°`, a: [(180 - T) / 2], explain: `等腰三角形的两个底角相等：(180° − ${T}°) ÷ 2 = ${(180 - T) / 2}°。` }; }
  const Bt = ri(20, 85); return { q: `一个等腰三角形的一个底角是 ${Bt}°，顶角是 ⟦⟧°`, a: [180 - 2 * Bt], explain: `两个底角都是 ${Bt}°：180° − ${Bt}° × 2 = ${180 - 2 * Bt}°。` };
});
skill('triKindSide', 5, '按边分类', () => {
  const k = ri(0, 2); let s;
  if (k === 0) { const a = ri(3, 12); s = [a, a, a]; } else if (k === 1) { const a = ri(4, 12), b = ri(2, 2 * a - 1); if (b === a) return SK.triKindSide.gen(); s = shuffle([a, a, b]); } else { for (;;) { const t = HI.distinct(3, 3, 15).sort((p, q) => p - q); if (t[0] + t[1] > t[2]) { s = shuffle(t); break; } } }
  const names = ['等边三角形', '等腰三角形', '一般三角形（三条边都不相等）'];
  return { type: 'choice', q: `三条边分别是 ${s.join(' cm、')} cm 的三角形，按边分是（ ）。`, a: names[k], opts: names, explain: ['三条边都相等，是等边三角形（也是特殊的等腰三角形）。', '有两条边相等，是等腰三角形。', '三条边都不相等，不是等腰三角形。'][k] };
});
skill('polySum', 5, '多边形的内角和', () => {
  const v = ri(0, 2);
  if (v === 0) { const n = rc([4, 5, 6]); return { q: `${n} 边形可以分成 ${n - 2} 个三角形，它的内角和是 ⟦⟧°`, a: [(n - 2) * 180], explain: `每个三角形内角和 180°，${n - 2} × 180° = ${(n - 2) * 180}°。` }; }
  if (v === 1) { const a = ri(60, 120), b = ri(60, 120), c = ri(50, 120), d = 360 - a - b - c; if (d <= 20 || d >= 180) return SK.polySum.gen(); return { q: `一个四边形的三个角是 ${a}°、${b}°、${c}°，第四个角是 ⟦⟧°`, a: [d], explain: `四边形内角和是 360°：360° − ${a}° − ${b}° − ${c}° = ${d}°。` }; }
  return { q: '一个四边形可以分成 2 个三角形，所以四边形的内角和是 ⟦⟧°', a: [360], explain: '180° × 2 = 360°。' };
});
tfSkill('triTF', 5, '三角形的特性', [
  ['三角形具有稳定性。', true, '三角形的三条边定了，形状就定了，拉不动。'], ['四边形具有稳定性。', false, '四边形一拉就变形，不具有稳定性。'], ['任意一个三角形都有 3 条高。', true, '每个顶点到对边都可以作一条高。'],
  ['三角形的内角和是 180°。', true, '把三个角剪下来拼在一起，正好是一个平角。'], ['大三角形的内角和比小三角形的大。', false, '不管大小，三角形的内角和都是 180°。'], ['一个三角形里最多只有一个直角。', true, '两个直角就已经 180° 了，第三个角没有了。'],
  ['一个三角形里可以有两个钝角。', false, '两个钝角加起来就超过 180°。'], ['等边三角形的每个角都是 60°。', true, '三个角相等，180° ÷ 3 = 60°。'], ['等边三角形也是等腰三角形。', true, '等边三角形是特殊的等腰三角形。'],
  ['直角三角形的两个锐角之和是 90°。', true, '180° − 90° = 90°。'], ['三角形任意两边的和大于第三边。', true, '这是三角形三边的关系。'], ['有一个角是锐角的三角形是锐角三角形。', false, '三个角都是锐角才是锐角三角形。']]);
