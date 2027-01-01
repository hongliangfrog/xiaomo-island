'use strict';
/* ============ 人教版数学六年级上册：本领（出题器）· 第 1～4 单元（分数乘法、位置与方向（二）、分数除法、比） ============
   分数答案写成 '3/4'、'2又1/3'；p.eq = 'frac' 要最简。比的答案写成 '3:4'，p.eq = 'ratio'。 */
const pf6 = (dmax = 12, proper = true) => { for (;;) { const d = ri(2, dmax), n = proper ? ri(1, d - 1) : ri(1, 2 * d); if (gcdN(n, d) === 1 && n !== d) return [n, d]; } };
const FR = ([n, d]) => fr(n, d);
const fmul = (a, b) => [a[0] * b[0], a[1] * b[1]];

/* ───────────── 第 1 单元 分数乘法 ───────────── */
skill('fmulInt', 1, '分数乘整数', () => {
  const [n, d] = pf6(12), k = ri(2, 12), v = ri(0, 1);
  if (v === 0) return { q: `${fr(n, d)} × ${k} = ⟦⟧`, a: [fstr(n * k, d)], eq: 'frac', keys: KF, explain: `分数乘整数，用分子乘整数的积作分子，分母不变：${fr(`${n} × ${k}`, d)} = ${FS(fstr(n * k, d))}。能约分的可以先约分再乘。` };
  return { q: `${k} 个 ${fr(n, d)} 相加是多少？⟦⟧`, a: [fstr(n * k, d)], eq: 'frac', keys: KF, explain: `${k} 个 ${fr(n, d)} 相加，用乘法表示就是 ${fr(n, d)} × ${k} = ${FS(fstr(n * k, d))}。` };
});
skill('fmulFrac', 1, '分数乘分数', () => {
  const a = pf6(10), b = pf6(10), r = fmul(a, b);
  return { q: `${FR(a)} × ${FR(b)} = ⟦⟧`, a: [fstr(...r)], eq: 'frac', keys: KF, explain: `分数乘分数，用分子相乘的积作分子，分母相乘的积作分母：${fr(`${a[0]} × ${b[0]}`, `${a[1]} × ${b[1]}`)} = ${FS(fstr(...r))}。能约分的先约分再乘，更简便。` };
});
skill('fmulOf', 1, '求一个数的几分之几是多少', () => {
  const [n, d] = pf6(9), v = ri(0, 2);
  if (v === 0) { const x = d * ri(2, 12), thing = rc([['L 水', 'L'], ['kg 面粉', 'kg'], ['个苹果', '个'], ['m 布', 'm']]); return { q: `有 ${x} ${thing[0]}，用去了 ${fr(n, d)}，用去了 ⟦⟧ ${thing[1]}。`, a: [x * n / d], explain: `求 ${x} 的 ${fr(n, d)} 是多少，用乘法：${x} × ${fr(n, d)} = ${x * n / d}。` }; }
  if (v === 1) { const b = pf6(9), r = fmul(b, [n, d]); return { q: `一块地有 ${FR(b)} 公顷，其中 ${fr(n, d)} 种土豆。种土豆的面积是 ⟦⟧ 公顷。`, a: [fstr(...r)], eq: 'frac', keys: KF, explain: `求 ${FR(b)} 公顷的 ${fr(n, d)} 是多少：${FR(b)} × ${fr(n, d)} = ${FS(fstr(...r))}（公顷）。` }; }
  const x = rc([2.4, 3.6, 4.8, 1.2, 6]), m = [3, 4][ri(0, 1)], r = fx(x * (m - 1) / m, 4); return { q: `松鼠的尾巴长度约是身体长度的 ${fr(m - 1, m)}，一只松鼠身体长 ${ds(x)} dm，尾巴约长 ⟦⟧ dm。`, a: [ds(r)], explain: `${ds(x)} × ${fr(m - 1, m)} = ${ds(r)}（dm）。可以把小数化成分数算，也可以把分数化成小数算。` };
});
skill('fmulCmp', 1, '积与因数的大小', () => {
  const x = pf6(9), b = rc([pf6(9), [ri(5, 9), ri(2, 4)], [1, 1]]), r = fmul(x, b), A = r[0] * x[1] > x[0] * r[1] ? '>' : r[0] * x[1] < x[0] * r[1] ? '<' : '=';
  return { type: 'choice', q: `不计算，比较大小：${FR(x)} × ${b[1] === 1 ? b[0] : FR(b)} ○ ${FR(x)}`, a: A, opts: ['>', '<', '='], explain: `一个数（0 除外）乘大于 1 的数，积比原数大；乘小于 1 的数，积比原数小；乘 1，积不变。` };
});
skill('fmulEasy', 1, '分数混合运算和简便计算', () => {
  const v = ri(0, 2);
  if (v === 0) { const [n, d] = pf6(9), k = d * ri(1, 3); const a = pf6(6), b = pf6(6); if (gcdN(a[1], b[1]) !== 1 && Math.random() < 0.5) return SK.fmulEasy.gen(); const L = a[1] * b[1], A = a[0] * b[1] + b[0] * a[1]; return { q: `(${FR(a)} + ${FR(b)}) × ${L} = ⟦⟧`, a: [String(A)], eq: 'frac', keys: KF, explain: `用乘法分配律：${FR(a)} × ${L} + ${FR(b)} × ${L} = ${a[0] * b[1]} + ${b[0] * a[1]} = ${A}。` }; }
  if (v === 1) { const [n, d] = pf6(9), k = ri(2, 9); return { q: `${fr(n, d)} × ${k} × ${fr(d, n)} = ⟦⟧`, a: [String(k)], eq: 'frac', keys: KF, explain: `用乘法交换律，先算 ${fr(n, d)} × ${fr(d, n)} = 1，再乘 ${k}：${k}。` }; }
  const [n, d] = pf6(9), k = d * ri(2, 9) - 1; return { q: `${k} × ${fr(n, d)} + ${fr(n, d)} = ⟦⟧`, a: [fstr((k + 1) * n, d)], eq: 'frac', keys: KF, explain: `用乘法分配律：(${k} + 1) × ${fr(n, d)} = ${k + 1} × ${fr(n, d)} = ${FS(fstr((k + 1) * n, d))}。` };
});
skill('fmulWord', 1, '分数乘法解决问题', () => {
  const v = ri(0, 2);
  if (v === 0) { const t = rc([480, 360, 240, 600, 720]), a = rc([[1, 2], [1, 3], [2, 3]]), b = rc([[1, 4], [1, 2], [3, 4], [1, 3]]), r = t * a[0] / a[1] * b[0] / b[1]; if (!Number.isInteger(r)) return SK.fmulWord.gen(); return { q: `一个大棚的面积是 ${t} m²，其中 ${FR(a)} 种萝卜，红萝卜地的面积占萝卜地的 ${FR(b)}。红萝卜地有 ⟦⟧ m²。`, a: [r], explain: `${t} × ${FR(a)} × ${FR(b)} = ${r}（m²）。也可以先算红萝卜地占大棚的 ${FR(a)} × ${FR(b)} = ${FS(fstr(...fmul(a, b)))}。` }; }
  const x = rc([60, 75, 80, 120, 150, 200]), [n, d] = rc([[1, 5], [2, 5], [4, 5], [1, 4], [3, 4], [1, 3]]), more = v === 1, r = more ? x * (d + n) / d : x * (d - n) / d;
  if (!Number.isInteger(r)) return SK.fmulWord.gen();
  return { q: `青少年每分钟心跳约 ${x} 次，${more ? '婴儿' : '老人'}每分钟心跳的次数比青少年${more ? '多' : '少'} ${fr(n, d)}。${more ? '婴儿' : '老人'}每分钟心跳约 ⟦⟧ 次。`, a: [r], explain: `把青少年的次数看作单位“1”，${more ? '婴儿' : '老人'}是它的 (1 ${more ? '+' : '−'} ${fr(n, d)})：${x} × (1 ${more ? '+' : '−'} ${fr(n, d)}) = ${r}（次）。也可以先求${more ? '多' : '少'}的部分 ${x} × ${fr(n, d)} = ${x * n / d}。` };
});

/* ───────────── 第 2 单元 位置与方向（二） ───────────── */
const DIR8 = [['北', '东'], ['东', '南'], ['南', '西'], ['西', '北']];
/** 方向示意图：从中心 O 出发，方向 bearing（以北为 0°，顺时针），标出点 P 和距离 */
function dirSVG(bear, len, lab, { km = '' } = {}) {
  return HK.svg(240, 240, g => { const C = 120, R = 92; D.line(g, C, 14, C, 226, { c: '#888', w: 1.5 }); D.line(g, 14, C, 226, C, { c: '#888', w: 1.5 }); [['北', C, 8], ['南', C, 236], ['西', 6, C], ['东', 234, C]].forEach(([t, x, y]) => D.text(g, x, y, t, { s: 13, w: 700 }));
    const a = bear * Math.PI / 180, x = C + R * len * Math.sin(a), y = C - R * len * Math.cos(a); D.line(g, C, C, x, y, { c: INK.red, w: 3 }); D.circ(g, x, y, 5, { f: INK.red, s: 'none' }); D.text(g, x + (x > C ? 10 : -10), y - 10, lab, { s: 14, w: 700, c: INK.red, a: x > C ? 'start' : 'end' }); D.circ(g, C, C, 4, { f: INK.ink, s: 'none' }); D.text(g, C - 8, C + 14, 'A', { s: 13, w: 700 }); if (km) D.text(g, (C + x) / 2 + 12, (C + y) / 2 + 12, km, { s: 12, w: 700, c: '#555' }); }, { width: 220 });
}
/** 方位角 → 课本说法：bearing 0~360（北 0°，顺时针）→ “东偏北 30°”或“北偏东 30°”（取和较近主方向的说法） */
function dirName(bear, first) {
  bear = ((bear % 360) + 360) % 360; if (bear % 90 === 0) return ['正北', '正东', '正南', '正西'][bear / 90];
  const q = Math.floor(bear / 90), off = bear - q * 90, [A, B] = DIR8[q];   // 北→东：北偏东 off，东偏北 90-off
  if (first === 'A' || (first !== 'B' && off <= 45)) return `${A}偏${B} ${off}°`;
  return `${B}偏${A} ${90 - off}°`;
}
skill('dirRead', 2, '根据方向和距离确定位置', () => {
  const bear = rc([30, 40, 45, 50, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]) + rc([0, 0, 5, -5]), u = rc([100, 50, 200]), k = ri(2, 5), first = rc(['A', 'B']);
  const nm = dirName(bear, first), alt = [dirName(bear, first === 'A' ? 'B' : 'A'), dirName(bear + 90, first), dirName(360 - bear, first), dirName(bear + 180, first)];
  return { type: 'choice', pic: dirSVG(bear, 0.8, 'P', { km: `${k * u} m` }), q: `点 P 在 A 的什么方向？（图上从北或东量角）`, a: nm, opts: shuffle(uniq([nm, ...alt.slice(1).filter(x => x !== nm && x !== alt[0])]).slice(0, 3)), explain: `先找到离得近的主方向，再看偏向哪边、偏了多少度：P 在 A 的${nm}（也可以说${alt[0]}），距离 ${k * u} m。` };
});
skill('dirScale', 2, '图上距离和实际距离', () => {
  const u = rc([100, 50, 200, 500]), unit = rc(['km', 'm']), cm = rc([2, 3, 4, 5, 6, 1.5, 2.5]), v = ri(0, 1);
  if (v === 0) return { q: `图上 1 cm 表示实际距离 ${u} ${unit}。图上量得两地相距 ${ds(cm)} cm，实际相距 ⟦⟧ ${unit}。`, a: [ds(cm * u)], explain: `${ds(cm)} 个 1 cm，就是 ${ds(cm)} 个 ${u} ${unit}：${ds(cm)} × ${u} = ${ds(cm * u)}（${unit}）。` };
  return { q: `图上 1 cm 表示实际距离 ${u} ${unit}。两地实际相距 ${ds(cm * u)} ${unit}，在图上应画 ⟦⟧ cm。`, a: [ds(cm)], explain: `${ds(cm * u)} ÷ ${u} = ${ds(cm)}（cm）。` };
});
skill('dirOpp', 2, '位置的相对性', () => {
  const bear = rc([20, 30, 35, 40, 45, 50, 60, 70]) + 90 * ri(0, 3), first = rc(['A', 'B']), d = ri(2, 9) * 100, nm = dirName(bear, first), back = dirName(bear + 180, first);
  const opts = shuffle(uniq([back, nm, dirName(360 - bear, first), dirName(bear + 90, first)])).slice(0, 4); if (!opts.includes(back)) opts[0] = back;
  return { type: 'choice', q: `学校在小明家${nm}方向 ${d} m 处，那么小明家在学校的什么方向？`, a: back, opts: shuffle(uniq(opts)), explain: `观测点换了，方向就反过来：东 ↔ 西，南 ↔ 北，角度不变，距离不变。小明家在学校${back}方向 ${d} m 处。` };
});
skill('dirRoute', 2, '描述路线', () => {
  const s = ri(2, 6) * 100, t = rc([30, 40, 45, 60]), a = rc(['东', '西']), b = rc(['北', '南']), nm = `${a}偏${b} ${t}°`, v = ri(0, 1);
  if (v === 0) return { type: 'choice', q: `小红从家出发，向${nm}方向走了 ${s} m 到书店。返回时，她应该向什么方向走 ${s} m？`, a: `${a === '东' ? '西' : '东'}偏${b === '北' ? '南' : '北'} ${t}°`, opts: shuffle([`${a === '东' ? '西' : '东'}偏${b === '北' ? '南' : '北'} ${t}°`, `${a}偏${b === '北' ? '南' : '北'} ${t}°`, `${a === '东' ? '西' : '东'}偏${b} ${t}°`]), explain: '原路返回，方向正好相反：东西互换，南北互换，度数不变。' };
  const sp = rc([10, 20, 25, 30]), d = sp * ri(4, 30); return { q: `台风中心距离 A 市 ${d} km，正以每小时 ${sp} km 的速度向 A 市移动，⟦⟧ 小时后到达 A 市。`, a: [d / sp], explain: `时间 = 路程 ÷ 速度：${d} ÷ ${sp} = ${d / sp}（时）。` };
});

/* ───────────── 第 3 单元 分数除法 ───────────── */
skill('recip', 3, '倒数', () => {
  const v = ri(0, 3);
  if (v === 0) { const [n, d] = pf6(15); return { q: `${fr(n, d)} 的倒数是 ⟦⟧`, a: [fstr(d, n)], eq: 'frac', keys: KF, explain: `乘积是 1 的两个数互为倒数。求一个分数的倒数，把分子、分母交换位置：${fr(n, d)} 的倒数是 ${fr(d, n)}${fstr(d, n) !== `${d}/${n}` ? ' = ' + FS(fstr(d, n)) : ''}。` }; }
  if (v === 1) { const k = ri(2, 30); return { q: `${k} 的倒数是 ⟦⟧`, a: [`1/${k}`], eq: 'frac', keys: KF, explain: `${k} 可以看作 ${fr(k, 1)}，分子、分母交换位置得 ${fr(1, k)}。` }; }
  if (v === 2) { const x = rc([0.25, 0.5, 0.2, 0.125, 0.75, 1.5, 2.5, 0.4]); return { q: `${ds(x)} 的倒数是 ⟦⟧`, a: [fstr(...[...ratV(String(x))].reverse())], eq: 'value', keys: KF, explain: `先把 ${ds(x)} 化成分数 ${FS(fstr(...ratV(String(x))))}，再交换分子和分母。` }; }
  const items = [['1 的倒数是（ ）', '1', ['1', '0', '没有倒数']], ['0 的倒数是（ ）', '0 没有倒数', ['0 没有倒数', '0', '1']], ['真分数的倒数一定（ ）1', '大于', ['大于', '小于', '等于']], ['假分数的倒数一定（ ）1', '小于或等于', ['小于或等于', '大于', '等于']]];
  const [q, a, o] = rc(items); return { type: 'choice', q, a, opts: shuffle(o), explain: '乘积是 1 的两个数互为倒数。1 的倒数是 1；0 乘任何数都得 0，所以 0 没有倒数。' };
});
skill('fdivInt', 3, '分数除以整数', () => {
  const [n, d] = pf6(12), k = ri(2, 9);
  return { q: `${fr(n, d)} ÷ ${k} = ⟦⟧`, a: [fstr(n, d * k)], eq: 'frac', keys: KF, explain: `把 ${fr(n, d)} 平均分成 ${k} 份，每份就是 ${fr(n, d)} 的 ${fr(1, k)}：${fr(n, d)} ÷ ${k} = ${fr(n, d)} × ${fr(1, k)} = ${FS(fstr(n, d * k))}。除以一个数（0 除外），等于乘这个数的倒数。` };
});
skill('fdivFrac', 3, '一个数除以分数', () => {
  const v = ri(0, 1), b = pf6(10);
  if (v === 0) { const a = pf6(10), r = [a[0] * b[1], a[1] * b[0]]; return { q: `${FR(a)} ÷ ${FR(b)} = ⟦⟧`, a: [fstr(...r)], eq: 'frac', keys: KF, explain: `除以 ${FR(b)}，等于乘它的倒数 ${fr(b[1], b[0])}：${FR(a)} × ${fr(b[1], b[0])} = ${FS(fstr(...r))}。` }; }
  const k = ri(2, 15); return { q: `${k} ÷ ${FR(b)} = ⟦⟧`, a: [fstr(k * b[1], b[0])], eq: 'frac', keys: KF, explain: `${k} ÷ ${FR(b)} = ${k} × ${fr(b[1], b[0])} = ${FS(fstr(k * b[1], b[0]))}。` };
});
skill('fdivCmp', 3, '商与被除数的大小', () => {
  const x = pf6(9), b = rc([pf6(9), [ri(5, 9), ri(2, 4)], [1, 1]]), A = b[0] < b[1] ? '>' : b[0] > b[1] ? '<' : '=';
  return { type: 'choice', q: `不计算，比较大小：${FR(x)} ÷ ${b[1] === 1 ? b[0] : FR(b)} ○ ${FR(x)}`, a: A, opts: ['>', '<', '='], explain: '一个数（0 除外）除以小于 1 的数，商比被除数大；除以大于 1 的数，商比被除数小；除以 1，商不变。' };
});
skill('fdivSpeed', 3, '分数除法：求 1 份是多少', () => {
  const [n, d] = rc([[2, 3], [3, 4], [1, 2], [2, 5], [5, 6], [1, 3]]), v = ri(2, 6) * n, s = v * d / n, v2 = ri(0, 1);
  if (v2 === 0) return { q: `小明 ${fr(n, d)} 小时走了 ${v} km，平均每小时走 ⟦⟧ km。`, a: [s], explain: `求 1 小时走多少，用路程 ÷ 时间：${v} ÷ ${fr(n, d)} = ${v} × ${fr(d, n)} = ${s}（km）。` };
  const tot = ri(2, 6) * 6, each = rc([[1, 2], [1, 3], [3, 4]]), t = ri(2, 3), per = fmul(each, [t, 1]), days = tot / (per[0] / per[1]);
  if (!Number.isInteger(days)) return SK.fdivSpeed.gen();
  return { q: `一盒药共 ${tot} 片，每次吃 ${FR(each)} 片，每天吃 ${t} 次。这盒药可以吃 ⟦⟧ 天。`, a: [days], explain: `每天吃 ${FR(each)} × ${t} = ${FS(fstr(...per))}（片），${tot} ÷ ${FS(fstr(...per))} = ${days}（天）。` };
});
skill('fdivWord', 3, '已知一个数的几分之几是多少，求这个数', () => {
  const [n, d] = rc([[4, 5], [2, 3], [3, 4], [3, 5], [5, 6], [2, 7]]), x = d * ri(3, 15), part = x * n / d, v = ri(0, 1);
  if (v === 0) return { q: `儿童体内的水分约占体重的 ${fr(n, d)}。小明体内约有 ${part} kg 水分，小明的体重约是 ⟦⟧ kg。`, a: [x], explain: `小明的体重 × ${fr(n, d)} = ${part}。设体重为 x kg：${fr(n, d)}x = ${part}，x = ${part} ÷ ${fr(n, d)} = ${x}。` };
  return { q: `一本书看了 ${fr(n, d)}，正好是 ${part} 页。这本书一共有 ⟦⟧ 页。`, a: [x], explain: `全书页数 × ${fr(n, d)} = ${part}，全书 = ${part} ÷ ${fr(n, d)} = ${x}（页）。` };
});
skill('fdivMore', 3, '比一个数多（少）几分之几，求这个数', () => {
  const [n, d] = rc([[1, 5], [2, 5], [1, 4], [8, 15], [1, 3], [2, 7]]), x = d * ri(3, 12), less = Math.random() < 0.6, y = less ? x * (d - n) / d : x * (d + n) / d;
  return { q: `小明的体重是 ${y} kg，比爸爸的体重${less ? '轻' : '重'} ${fr(n, d)}。爸爸的体重是 ⟦⟧ kg。`, a: [x], explain: `把爸爸的体重看作单位“1”，设为 x kg：x × (1 ${less ? '−' : '+'} ${fr(n, d)}) = ${y}，${fr(less ? d - n : d + n, d)}x = ${y}，x = ${x}。` };
});
skill('fdivSum', 3, '和倍问题（列方程）', () => {
  const k = rc([2, 3, 4]), x = ri(4, 30), tot = x * (k + 1), v = ri(0, 1);
  if (v === 0) return { q: `六（1）班全场得了 ${tot} 分，其中下半场得分是上半场的 ${fr(1, k)}。上半场得了 ⟦⟧ 分。`, a: [x * k], explain: `设上半场得 x 分，下半场 ${fr(1, k)}x 分：x + ${fr(1, k)}x = ${tot}，${fr(k + 1, k)}x = ${tot}，x = ${x * k}。` };
  return { q: `果园里梨树和苹果树一共 ${tot} 棵，苹果树的棵数是梨树的 ${k} 倍。梨树有 ⟦⟧ 棵。`, a: [x], explain: `设梨树 x 棵，苹果树 ${k}x 棵：x + ${k}x = ${tot}，${k + 1}x = ${tot}，x = ${x}。` };
});
skill('fdivWork', 3, '工程问题', () => {
  let a, b; do { a = ri(3, 30); b = ri(3, 30); } while (a === b);
  return { q: `一条路，甲队单独修 ${a} 天修完，乙队单独修 ${b} 天修完。两队合修，⟦⟧ 天修完。`, a: [fstr(a * b, a + b)], eq: 'value', keys: KF, explain: `把这条路看作单位“1”，甲每天修 ${fr(1, a)}，乙每天修 ${fr(1, b)}：1 ÷ (${fr(1, a)} + ${fr(1, b)}) = ${FS(mstr(a * b, a + b))}（天）。` };
});

/* ───────────── 第 4 单元 比 ───────────── */
skill('ratioValue', 4, '比的意义和比值', () => {
  const v = ri(0, 2), a = ri(2, 30), b = ri(2, 30);
  if (a === b) return SK.ratioValue.gen();
  if (v === 0) return { q: `${a} : ${b} 的比值是 ⟦⟧`, a: [fstr(a, b)], eq: 'frac', keys: KF, explain: `比的前项除以后项所得的商叫比值：${a} ÷ ${b} = ${FS(fstr(a, b))}。比值可以用分数、小数或整数表示。` };
  if (v === 1) { const d = ri(100, 900), t = rc([2, 4, 5, 10]); return { q: `汽车 ${t} 小时行驶 ${d * t} km，路程和时间的比是 ${d * t} : ${t}，比值是 ⟦⟧，表示汽车的速度。`, a: [d], explain: `${d * t} ÷ ${t} = ${d}，比值表示每小时行驶 ${d} km。` }; }
  return { type: 'choice', q: `a : b 中，b 不能是（ ）。`, a: '0', opts: ['0', '1', '分数'], explain: '比的后项相当于除数，0 不能作除数，所以比的后项不能是 0。' };
});
skill('ratioSimplify', 4, '化简比', () => {
  const v = ri(0, 2); let x, y;
  do { x = ri(1, 9); y = ri(1, 9); } while (x === y || gcdN(x, y) !== 1);
  if (v === 0) { const k = ri(2, 20); return { q: `化成最简单的整数比：${x * k} : ${y * k} = ⟦⟧`, a: [`${x}:${y}`], eq: 'ratio', explain: `前项和后项同时除以它们的最大公因数 ${k}：(${x * k} ÷ ${k}) : (${y * k} ÷ ${k}) = ${x} : ${y}。比的前项和后项同时乘或除以相同的数（0 除外），比值不变。` }; }
  if (v === 1) { const L = rc([6, 12, 18, 24, 20]); const A = [x, L], B = [y, L]; const a = fstr(x, L), b = fstr(y, L); if (a.indexOf('/') < 0 || b.indexOf('/') < 0) return SK.ratioSimplify.gen(); const g = gcdN(x, y); return { q: `化成最简单的整数比：${FS(a)} : ${FS(b)} = ⟦⟧`, a: [`${x / g}:${y / g}`], eq: 'ratio', explain: `前项和后项同时乘分母的最小公倍数 ${L}：${x} : ${y}${g > 1 ? `，再约简得 ${x / g} : ${y / g}` : ''}。` }; }
  const k = rc([10, 100]), a = x / k * rc([1, 5]), b = y / k * 1; const A = ds(a), B = ds(b), m = 10 ** Math.max(dpl(a), dpl(b)), p = Math.round(a * m), q = Math.round(b * m), g = gcdN(p, q);
  return { q: `化成最简单的整数比：${A} : ${B} = ⟦⟧`, a: [`${p / g}:${q / g}`], eq: 'ratio', explain: `先把前项和后项都乘 ${m}，变成整数 ${p} : ${q}，再同时除以 ${g}：${p / g} : ${q / g}。` };
});
skill('ratioPart', 4, '按比分配', () => {
  const [x, y] = rc([[1, 4], [1, 3], [2, 3], [3, 5], [1, 5], [3, 2], [4, 5], [5, 7]]), k = ri(2, 30) * 10, tot = (x + y) * k, v = ri(0, 1);
  if (v === 0) return { q: `用浓缩液和水按 ${x} : ${y} 配制 ${tot} mL 稀释液，需要浓缩液 ⟦⟧ mL，水 ⟦⟧ mL。`, a: [x * k, y * k], explain: `把总体积平均分成 ${x} + ${y} = ${x + y} 份，每份 ${tot} ÷ ${x + y} = ${k}（mL）；浓缩液 ${k} × ${x} = ${x * k}（mL），水 ${k} × ${y} = ${y * k}（mL）。也可以用 ${tot} × ${fr(x, x + y)}。` };
  return { q: `一个长方形的周长是 ${tot * 2} cm，长和宽的比是 ${Math.max(x, y)} : ${Math.min(x, y)}。长是 ⟦⟧ cm。`, a: [Math.max(x, y) * k], explain: `长 + 宽 = ${tot * 2} ÷ 2 = ${tot}（cm），长占 ${fr(Math.max(x, y), x + y)}：${tot} × ${fr(Math.max(x, y), x + y)} = ${Math.max(x, y) * k}（cm）。` };
});
skill('ratioRel', 4, '比、除法、分数的关系', () => {
  const items = [['比的前项相当于除法中的（ ）。', '被除数', ['被除数', '除数', '商']], ['比的后项相当于分数中的（ ）。', '分母', ['分母', '分子', '分数值']], ['比值相当于除法中的（ ）。', '商', ['商', '除数', '被除数']], ['比的基本性质和（ ）类似。', '商不变的规律、分数的基本性质', ['商不变的规律、分数的基本性质', '乘法分配律', '加法交换律']]];
  const v = ri(0, 1);
  if (v === 0) { const [q, a, o] = rc(items); return { type: 'choice', q, a, opts: shuffle(o), explain: '比、除法、分数可以互相改写：a : b = a ÷ b = b 分之 a（b ≠ 0）。前项↔被除数↔分子，后项↔除数↔分母，比值↔商↔分数值。' }; }
  const a = ri(2, 15), b = ri(2, 15), k = ri(2, 5); if (a === b) return SK.ratioRel.gen();
  return { q: `${a} : ${b} = ${a * k} : ⟦⟧`, a: [b * k], explain: `前项乘 ${k}，后项也要乘 ${k}，比值才不变：${b} × ${k} = ${b * k}。` };
});
