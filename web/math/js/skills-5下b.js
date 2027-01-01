'use strict';
/* ============ 人教版数学五年级下册：本领（出题器）· 第 4～8 单元
   分数的答案写成 '3/4'、'2又1/3'；p.eq = 'frac' 要求最简，'value' 只看大小，'text' 写法要一样（通分）。 ============ */

/* ───────────── 第 4 单元 分数的意义和性质 ───────────── */
skill('fracMeaning', 4, '分数的意义', () => {
  const d = rc([3, 4, 5, 6, 8, 10, 12]), n = ri(1, d - 1), kind = rc(['circle', 'bar']);
  return { pic: fracSVG(n, d, kind, kind === 'bar' ? 240 : 150), q: '涂色部分占整个图形的 ⟦⟧（用分数表示）。', a: [`${n}/${d}`], eq: 'value', keys: KF, explain: `把整个图形看作单位“1”，平均分成 ${d} 份，涂色的有 ${n} 份，就是 ${fr(n, d)}。` };
});
skill('fracGroup', 4, '把一些物体看作一个整体', () => {
  const d = rc([2, 3, 4, 5, 6]), per = ri(2, 6), tot = d * per, n = ri(1, d - 1), thing = rc(['个苹果', '块糖', '支铅笔', '个粽子', '本书', '个皮球']);
  return { q: `把 ${tot} ${thing}平均分成 ${d} 份，${n} 份是这些${thing.slice(1)}的 ⟦⟧，${n} 份有 ⟦⟧ ${thing[0]}。`, a: [`${n}/${d}`, n * per], eq: 'value', keys: KF,
    explain: `把 ${tot} ${thing}看作一个整体（单位“1”），平均分成 ${d} 份，${n} 份是它的 ${fr(n, d)}。每份 ${tot} ÷ ${d} = ${per}，${n} 份是 ${per} × ${n} = ${n * per}。` };
});
skill('fracUnit', 4, '分数单位', () => {
  const d = ri(3, 15), n = ri(1, d + 6), v = ri(0, 1);
  if (n === d) return SK.fracUnit.gen();
  if (v === 0) return { q: `${fr(n, d)} 的分数单位是 ⟦⟧，它有 ⟦⟧ 个这样的分数单位。`, a: [`1/${d}`, n], eq: 'value', keys: KF, explain: `把单位“1”平均分成 ${d} 份，表示其中一份的数 ${fr(1, d)} 叫作分数单位。${fr(n, d)} 里有 ${n} 个 ${fr(1, d)}。` };
  const m = ri(1, d - 1); return { q: `${fr(m, d)} 再添上 ⟦⟧ 个它的分数单位就是 1。`, a: [d - m], keys: KF, explain: `1 = ${fr(d, d)}，${d} − ${m} = ${d - m}，要再添 ${d - m} 个 ${fr(1, d)}。` };
});
skill('fracDiv', 4, '分数与除法', () => {
  const a = ri(1, 12), b = ri(2, 15), v = ri(0, 2);
  if (a === b) return SK.fracDiv.gen();
  if (v === 0) return { q: `${a} ÷ ${b} = ⟦⟧（结果用分数表示）`, a: [`${a}/${b}`], eq: 'value', keys: KF, explain: `被除数 ÷ 除数 = 除数分之被除数：${a} ÷ ${b} = ${fr(a, b)}。` };
  if (v === 1) return { q: `把 ${a} m 长的绳子平均分成 ${b} 段，每段长 ⟦⟧ m。`, a: [`${a}/${b}`], eq: 'value', keys: KF, explain: `求每段多长，用 ${a} ÷ ${b} = ${fr(a, b)}（m）。` };
  return { q: `把 ${a} m 长的绳子平均分成 ${b} 段，每段是全长的 ⟦⟧。`, a: [`1/${b}`], eq: 'value', keys: KF, explain: `把全长看作单位“1”，平均分成 ${b} 段，每段是全长的 ${fr(1, b)}。不管绳子有多长，都是 ${fr(1, b)}。` };
});
skill('fracTimes', 4, '一个数是另一个数的几分之几', () => {
  const [A, B] = rc([['鹅', '鸭'], ['男生', '女生'], ['红花', '黄花'], ['苹果树', '梨树'], ['小明的邮票', '小红的邮票']]), a = ri(2, 30), b = ri(2, 30);
  if (a === b) return SK.fracTimes.gen();
  const unit = /生/.test(A) ? '人' : /花/.test(A) ? '朵' : /树/.test(A) ? '棵' : /邮票/.test(A) ? '张' : '只';
  return { q: `${A}有 ${a} ${unit}，${B}有 ${b} ${unit}。${A}的数量是${B}的 ⟦⟧。`, a: [fstr(a, b)], eq: 'frac', keys: KF, explain: `求“${A}是${B}的几分之几”，用 ${a} ÷ ${b} = ${fr(a, b)}${fstr(a, b) !== `${a}/${b}` ? ' = ' + FS(fstr(a, b)) : ''}。` };
});
skill('fracKind', 4, '真分数和假分数', () => {
  const d = ri(2, 12), n = rc([ri(1, d - 1), d, ri(d + 1, 3 * d)]);
  return { type: 'choice', q: `${fr(n, d)} 是真分数还是假分数？`, a: n < d ? '真分数' : '假分数', opts: ['真分数', '假分数'], explain: n < d ? `分子 ${n} 比分母 ${d} 小，是真分数，真分数小于 1。` : `分子 ${n} ${n === d ? '等于' : '大于'}分母 ${d}，是假分数，假分数大于或等于 1。` };
});
skill('toMixed', 4, '假分数化成整数或带分数', () => {
  const d = ri(2, 9), n = ri(d + 1, d * 6);
  return { q: `${fr(n, d)} = ⟦⟧（化成整数或带分数）`, a: [mstr(n, d)], eq: 'frac', mixed: true, keys: KF,
    explain: n % d ? `用分子除以分母：${n} ÷ ${d} = ${Math.floor(n / d)}……${n % d}，商是整数部分，余数作分子，分母不变：${FS(mstr(n, d))}。` : `分子是分母的倍数：${n} ÷ ${d} = ${n / d}。` };
});
skill('toImproper', 4, '带分数化成假分数', () => {
  const d = ri(2, 9), w = ri(1, 6); let r; do { r = ri(1, d - 1); } while (gcdN(r, d) !== 1);
  return { q: `${fr(r, d, w)} = ⟦⟧（化成假分数）`, a: [`${w * d + r}/${d}`], eq: 'frac', mixed: false, keys: KF, explain: `整数部分 ${w} = ${fr(w * d, d)}，再加上 ${fr(r, d)}：分母不变，分子是 ${w} × ${d} + ${r} = ${w * d + r}，得 ${fr(w * d + r, d)}。` };
});
skill('fracBasic', 4, '分数的基本性质', () => {
  const b = ri(2, 9), a = ri(1, b - 1), k = ri(2, 6), v = ri(0, 1);
  if (v === 0) return { q: `${fr(a, b)} = ${fr('?', b * k)}，? 处填 ⟦⟧`, a: [a * k], explain: `分母 ${b} 乘 ${k} 得 ${b * k}，分子也要乘 ${k}：${a} × ${k} = ${a * k}。分数的分子和分母同时乘或者除以相同的数（0 除外），分数的大小不变。` };
  return { q: `${fr(a * k, b * k)} = ${fr('?', b)}，? 处填 ⟦⟧`, a: [a], explain: `分母 ${b * k} 除以 ${k} 得 ${b}，分子也要除以 ${k}：${a * k} ÷ ${k} = ${a}。` };
});
const gcdPair = () => { for (;;) { const g = ri(2, 12), x = ri(1, 9), y = ri(1, 9); if (x !== y && gcdN(x, y) === 1 && g * Math.max(x, y) <= 100) return [g * x, g * y, g]; } };
skill('gcdFind', 4, '最大公因数', () => {
  const [a, b, g] = gcdPair(), v = ri(0, 1);
  if (v === 0) return { q: `${a} 和 ${b} 的最大公因数是 ⟦⟧。`, a: [g], explain: `${a} 的因数：${factors(a).join('，')}；${b} 的因数：${factors(b).join('，')}。公有的因数里最大的是 ${g}。` };
  return { q: `${a} 和 ${b} 的公因数有 ⟦⟧ 个。`, a: [factors(g).length], explain: `两个数的公因数都是它们的最大公因数 ${g} 的因数：${factors(g).join('，')}，一共 ${factors(g).length} 个。` };
});
skill('gcdApply', 4, '用最大公因数解决问题', () => {
  const [a, b, g] = gcdPair(), v = ri(0, 1);
  if (v === 0) return { q: `一块长方形地面长 ${Math.max(a, b)} dm、宽 ${Math.min(a, b)} dm，用边长是整分米数的正方形地砖正好铺满（都是整块的），地砖的边长最大是 ⟦⟧ dm。`, a: [g], explain: `地砖的边长既要是 ${Math.max(a, b)} 的因数，又要是 ${Math.min(a, b)} 的因数，是它们的公因数；最大是最大公因数 ${g}。` };
  return { q: `有 ${a} 支铅笔和 ${b} 块橡皮，平均分给一些小朋友，正好都分完。最多能分给 ⟦⟧ 个小朋友。`, a: [g], explain: `人数既要是 ${a} 的因数，又要是 ${b} 的因数，最多是它们的最大公因数 ${g}。` };
});
skill('reduceFrac', 4, '约分', () => {
  const [n, d, g] = gcdPair(), N = Math.min(n, d), D = Math.max(n, d);
  return { q: `把 ${fr(N, D)} 约成最简分数：⟦⟧`, a: [fstr(N, D)], eq: 'frac', keys: KF, explain: `用分子和分母的最大公因数 ${g} 去除：${fr(N, D)} = ${fr(`${N} ÷ ${g}`, `${D} ÷ ${g}`)} = ${FS(fstr(N, D))}。分子和分母只有公因数 1 的分数是最简分数。` };
});
skill('simplest', 4, '最简分数', () => {
  let a, b; do { b = ri(5, 30); a = ri(1, b - 1); } while (gcdN(a, b) !== 1);
  const no = []; for (let t = 0; no.length < 3 && t < 200; t++) { const k = ri(2, 5), y = ri(2, 12), x = ri(1, y - 1); const s = `${x * k}/${y * k}`; if (x * k < 100 && y * k < 100 && !no.includes(s)) no.push(s); }
  return { type: 'choice', q: '下面哪个分数是最简分数？', a: fr(a, b), opts: shuffle([`${a}/${b}`, ...no]).map(FS), explain: `${fr(a, b)} 的分子和分母只有公因数 1，是最简分数；其他的分子和分母都还有别的公因数，还能约分。` };
});
const lcmPair = () => { for (;;) { const a = ri(2, 20), b = ri(2, 20), L = lcmN(a, b); if (a !== b && L <= 180 && (L !== Math.max(a, b) || Math.random() < 0.2)) return [a, b, L]; } };
skill('lcmFind', 4, '最小公倍数', () => {
  const [a, b, L] = lcmPair(), v = ri(0, 1);
  if (v === 0) return { q: `${a} 和 ${b} 的最小公倍数是 ⟦⟧。`, a: [L], explain: `在 ${Math.max(a, b)} 的倍数里找 ${Math.min(a, b)} 的倍数：${[1, 2, 3, 4].map(k => Math.max(a, b) * k).join('，')}，……第一个是 ${Math.min(a, b)} 的倍数的是 ${L}。` };
  return { q: `${a} 和 ${b} 的公倍数中，从小到大第 2 个是 ⟦⟧。`, a: [L * 2], explain: `两个数的公倍数都是最小公倍数 ${L} 的倍数：${L}，${L * 2}，${L * 3}，……第 2 个是 ${L * 2}。` };
});
skill('lcmApply', 4, '用最小公倍数解决问题', () => {
  const [a, b, L] = lcmPair(), v = ri(0, 1);
  if (v === 0 && Math.max(a, b) <= 10) return { q: `用长 ${Math.max(a, b)} dm、宽 ${Math.min(a, b)} dm 的长方形地砖铺成一个正方形（都用整块），正方形的边长最小是 ⟦⟧ dm。`, a: [L], explain: `正方形的边长既要是 ${Math.max(a, b)} 的倍数，又要是 ${Math.min(a, b)} 的倍数，最小是最小公倍数 ${L}。` };
  return { q: `两路公交车早上 6:00 同时发车，一路每 ${a} 分钟一班，另一路每 ${b} 分钟一班。至少再过 ⟦⟧ 分钟两路车又同时发车。`, a: [L], explain: `再次同时发车的时间既是 ${a} 的倍数，又是 ${b} 的倍数，至少是最小公倍数 ${L} 分钟。` };
});
skill('fracCmp', 4, '分数的大小比较', () => {
  const v = ri(0, 3); let a, b, c, d;
  if (v === 0) { d = b = ri(5, 20); a = ri(1, b - 1); do { c = ri(1, b - 1); } while (c === a); }
  else if (v === 1) { a = c = ri(1, 9); b = ri(a + 1, 20); do { d = ri(a + 1, 20); } while (d === b); }
  else if (v === 2) { b = ri(2, 12); d = ri(2, 12); a = ri(1, b - 1); c = ri(1, d - 1); if (b === d || a * d === b * c) return SK.fracCmp.gen(); }
  else { b = ri(2, 9); a = ri(1, b - 1); const k = ri(2, 4); c = a * k; d = b * k; }
  const L = a * d, R = c * b, A = L > R ? '>' : L < R ? '<' : '=';
  const ex = v === 0 ? '分母相同的分数，分子大的分数比较大。' : v === 1 ? '分子相同的分数，分母小的分数反而大（每份更大）。' : v === 2 ? `分母不同，先通分：${fr(a * lcmN(b, d) / b, lcmN(b, d))} 和 ${fr(c * lcmN(b, d) / d, lcmN(b, d))}，再比分子。` : `${fr(c, d)} 约分后就是 ${fr(a, b)}，两个分数相等。`;
  return { type: 'choice', q: `比较大小：${fr(a, b)} ○ ${fr(c, d)}`, a: A, opts: ['>', '<', '='], explain: ex };
});
skill('commonDen', 4, '通分', () => {
  let b, d, a, c; do { b = ri(2, 12); d = ri(2, 12); } while (b === d || lcmN(b, d) > 60);
  do { a = ri(1, b - 1); } while (gcdN(a, b) !== 1); do { c = ri(1, d - 1); } while (gcdN(c, d) !== 1);
  const L = lcmN(b, d);
  return { q: `把 ${fr(a, b)} 和 ${fr(c, d)} 通分（用分母的最小公倍数作公分母）：⟦⟧ 和 ⟦⟧`, a: [`${a * L / b}/${L}`, `${c * L / d}/${L}`], eq: 'text', keys: KF, eqTip: '分母写成两个分母的最小公倍数。',
    explain: `${b} 和 ${d} 的最小公倍数是 ${L}。${fr(a, b)} = ${fr(`${a} × ${L / b}`, `${b} × ${L / b}`)} = ${fr(a * L / b, L)}，${fr(c, d)} = ${fr(`${c} × ${L / d}`, `${d} × ${L / d}`)} = ${fr(c * L / d, L)}。` };
});
skill('decToFrac', 4, '小数化成分数', () => {
  const dp = ri(1, 3), N = ri(1, 10 ** dp - 1), D = 10 ** dp; if (N % 10 === 0) return SK.decToFrac.gen();
  const x = ds(N / D);
  return { q: `${x} = ⟦⟧（化成最简分数）`, a: [fstr(N, D)], eq: 'frac', keys: KF, explain: `${dp} 位小数表示${['十', '百', '千'][dp - 1]}分之几：${x} = ${fr(N, D)}${fstr(N, D) !== `${N}/${D}` ? ' = ' + FS(fstr(N, D)) : ''}。` };
});
skill('fracToDec', 4, '分数化成小数', () => {
  const v = ri(0, 1);
  if (v === 0) { const d = rc([2, 4, 5, 8, 10, 20, 25, 40, 50]), n = ri(1, d * 2 - 1); if (n % d === 0) return SK.fracToDec.gen(); return { q: `${fr(n, d)} = ⟦⟧（化成小数）`, a: [ds(n / d)], explain: `用分子除以分母：${n} ÷ ${d} = ${ds(n / d)}。` }; }
  const d = rc([3, 6, 7, 9, 11, 12, 13, 14]), n = ri(1, d - 1); if (gcdN(n, d) !== 1) return SK.fracToDec.gen();
  const r = (Math.round(n / d * 100) / 100).toFixed(2);
  return { q: `${fr(n, d)} ≈ ⟦⟧（化成小数，保留两位小数）`, a: [r], eq: 'text', explain: `${n} ÷ ${d} = ${(n / d).toFixed(4)}……，除不尽，按“四舍五入”法保留两位小数：${r}。` };
});

/* ───────────── 第 5 单元 图形的运动（三） ───────────── */
/** 钟面：指针从 a 指向 b（b 为空就只画一根） */
function dialSVG(a, b) {
  return HK.svg(180, 180, g => { D.circ(g, 90, 90, 80, { f: '#fff', s: '#555', sw: 3 }); for (let k = 1; k <= 12; k++) { const t = k * Math.PI / 6; D.text(g, 90 + 64 * Math.sin(t), 90 - 64 * Math.cos(t), k, { s: 15, w: 700 }); }
    const hand = (k, c, dash) => { const t = k * Math.PI / 6; D.line(g, 90, 90, 90 + 50 * Math.sin(t), 90 - 50 * Math.cos(t), { c, w: 4, dash }); };
    hand(a, '#2F2A33'); if (b !== undefined) hand(b, INK.red, '6 4'); D.circ(g, 90, 90, 5, { f: INK.red, s: 'none' }); D.text(g, 98, 104, 'O', { s: 13, w: 700, c: INK.red }); }, { width: 170 });
}
skill('rotClock', 5, '旋转的角度', () => {
  const a = ri(1, 12), k = ri(1, 9), cw = Math.random() < 0.7, b = ((cw ? a + k : a - k) + 11) % 12 + 1, v = ri(0, 1);
  if (v === 0) return { pic: dialSVG(a, b), q: `钟面上的指针从“${a}”绕点 O 按${cw ? '顺' : '逆'}时针方向旋转到“${b}”，旋转了 ⟦⟧°。`, a: [k * 30], explain: `钟面上相邻两个数之间是 360° ÷ 12 = 30°。从“${a}”${cw ? '顺' : '逆'}时针转到“${b}”经过 ${k} 格：30° × ${k} = ${k * 30}°。` };
  return { pic: dialSVG(a), q: `指针从“${a}”绕点 O 按${cw ? '顺' : '逆'}时针方向旋转 ${k * 30}°，指向 ⟦⟧。`, a: [b], explain: `${k * 30}° 是 ${k} 个 30°，${cw ? '顺' : '逆'}时针数 ${k} 格：指向“${b}”。` };
});
skill('rotDir', 5, '旋转的方向', () => {
  const a = ri(1, 12), k = ri(1, 5), cw = Math.random() < 0.5, b = ((cw ? a + k : a - k) + 11) % 12 + 1;
  return { type: 'choice', pic: dialSVG(a, b), q: `指针绕点 O 从“${a}”旋转到“${b}”，旋转了 ${k * 30}°。它是按什么方向旋转的？`, a: cw ? '顺时针' : '逆时针', opts: ['顺时针', '逆时针'], explain: `顺时针是和钟表指针转动相同的方向。从“${a}”${cw ? '顺' : '逆'}时针转 ${k} 格（${k * 30}°）正好到“${b}”；反方向要转 ${360 - k * 30}°。` };
});
skill('rotGrid', 5, '在方格纸上旋转 90°', () => {
  let dx, dy; do { dx = ri(-3, 3); dy = ri(-3, 3); } while ((!dx && !dy) || dx === dy || dx === -dy);
  const cw = Math.random() < 0.5, R = cw ? [dy, -dx] : [-dy, dx], cand = [R, cw ? [-dy, dx] : [dy, -dx], [-dx, -dy], [dx, -dy]].filter((p, i, a) => a.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i && !(p[0] === dx && p[1] === dy));
  const order = shuffle(cand.map((p, i) => i)), lab = '①②③④', ans = lab[order.indexOf(0)];
  const pic = HK.svg(260, 260, g => { const S = 30, O = [130, 130], P = ([x, y]) => [O[0] + x * S, O[1] - y * S]; for (let i = -4; i <= 4; i++) { D.line(g, O[0] + i * S, 10, O[0] + i * S, 250, { c: '#cde1ee', w: 1 }); D.line(g, 10, O[1] + i * S, 250, O[1] + i * S, { c: '#cde1ee', w: 1 }); }
    const A = P([dx, dy]); D.line(g, O[0], O[1], A[0], A[1], { c: INK.sky, w: 4 }); D.circ(g, O[0], O[1], 5, { f: INK.red, s: 'none' }); D.text(g, O[0] - 12, O[1] + 14, 'O', { s: 15, w: 700, c: INK.red });
    D.circ(g, A[0], A[1], 5, { f: INK.sky, s: 'none' }); D.text(g, A[0] + 10, A[1] - 10, 'A', { s: 15, w: 700, c: INK.sky });
    order.forEach((ci, k) => { const q = P(cand[ci]); D.circ(g, q[0], q[1], 11, { f: '#FFF3C9', s: INK.gold, sw: 2 }); D.text(g, q[0], q[1], lab[k], { s: 15, w: 700 }); }); }, { width: 250 });
  return { type: 'choice', pic, q: `把线段 OA 绕点 O 按${cw ? '顺' : '逆'}时针方向旋转 90°，点 A 转到了哪个位置？`, a: ans, opts: lab.slice(0, cand.length).split(''), explain: `旋转时点 O 不动；OA′ 和 OA 一样长，而且 OA′ 和 OA 互相垂直。按${cw ? '顺' : '逆'}时针方向转 90°，是位置 ${ans}。` };
});
skill('rotProp', 5, '旋转的特征', () => {
  const n = ri(2, 9), k = rc([1, 2, 3]), deg = k * 90, v = ri(0, 1);
  if (v === 0) return { q: `线段 OA 长 ${n} 格，绕点 O 旋转 ${deg}° 后得到线段 OA′。OA′ 长 ⟦⟧ 格，OA 和 OA′ 所成的角（旋转的角度）是 ⟦⟧°。`, a: [n, deg], explain: `旋转时，图形的形状、大小都不变：OA′ 还是 ${n} 格；对应线段 OA 和 OA′ 的夹角就是旋转的角度 ${deg}°。` };
  const s = ri(3, 12), a = ri(30, 80); return { q: `一个三角形绕一个顶点旋转 ${deg}° 后，原来长 ${s} cm 的边变成了 ⟦⟧ cm，原来 ${a}° 的角变成了 ⟦⟧°。`, a: [s, a], explain: '旋转只改变图形的位置和方向，形状、大小都不变，所以边长和角的大小都不变。' };
});

/* ───────────── 第 6 单元 分数的加法和减法 ───────────── */
const fadd = (a, b, c, d) => [a * d + c * b, b * d];          // a/b + c/d（没约分）
const fsub = (a, b, c, d) => [a * d - c * b, b * d];
const pickF = (dmax = 12) => { for (;;) { const d = ri(2, dmax), n = ri(1, d - 1); if (gcdN(n, d) === 1) return [n, d]; } };
skill('fracAddSame', 6, '同分母分数加法', () => {
  const d = ri(3, 16), a = ri(1, d - 1), b = ri(1, d - 1);
  return { q: `${fr(a, d)} + ${fr(b, d)} = ⟦⟧`, a: [fstr(a + b, d)], eq: 'frac', keys: KF, explain: `分数单位相同，分母不变，分子相加：${fr(`${a} + ${b}`, d)} = ${fr(a + b, d)}${fstr(a + b, d) !== `${a + b}/${d}` ? ' = ' + FS(fstr(a + b, d)) : ''}。计算的结果能约分的要约成最简分数。` };
});
skill('fracSubSame', 6, '同分母分数减法', () => {
  const d = ri(3, 16), a = ri(2, d), b = ri(1, a - 1), one = a === d && Math.random() < 0.6;
  return { q: `${one ? '1' : fr(a, d)} − ${fr(b, d)} = ⟦⟧`, a: [fstr(a - b, d)], eq: 'frac', keys: KF, explain: `${one ? `先把 1 看作 ${fr(d, d)}，` : ''}分母不变，分子相减：${fr(`${a} − ${b}`, d)} = ${fr(a - b, d)}${fstr(a - b, d) !== `${a - b}/${d}` ? ' = ' + FS(fstr(a - b, d)) : ''}。` };
});
skill('fracAddDiff', 6, '异分母分数加法', () => {
  let [a, b] = pickF(), [c, d] = pickF(); if (b === d || lcmN(b, d) > 48) return SK.fracAddDiff.gen();
  const L = lcmN(b, d), N = a * L / b + c * L / d;
  return { q: `${fr(a, b)} + ${fr(c, d)} = ⟦⟧`, a: [fstr(N, L)], eq: 'frac', keys: KF, explain: `分母不同，先通分：${fr(a * L / b, L)} + ${fr(c * L / d, L)} = ${fr(N, L)}${fstr(N, L) !== `${N}/${L}` ? ' = ' + FS(fstr(N, L)) : ''}。` };
});
skill('fracSubDiff', 6, '异分母分数减法', () => {
  let [a, b] = pickF(), [c, d] = pickF(); if (b === d || lcmN(b, d) > 48 || a * d <= c * b) return SK.fracSubDiff.gen();
  const L = lcmN(b, d), N = a * L / b - c * L / d;
  return { q: `${fr(a, b)} − ${fr(c, d)} = ⟦⟧`, a: [fstr(N, L)], eq: 'frac', keys: KF, explain: `先通分：${fr(a * L / b, L)} − ${fr(c * L / d, L)} = ${fr(N, L)}${fstr(N, L) !== `${N}/${L}` ? ' = ' + FS(fstr(N, L)) : ''}。` };
});
skill('fracMix', 6, '分数加减混合运算', () => {
  for (;;) {
    const fs = [pickF(10), pickF(10), pickF(10)], ops = [rc(['+', '−']), rc(['+', '−'])], par = Math.random() < 0.4;
    const ap = (x, op, y) => op === '+' ? fadd(...x, ...y) : fsub(...x, ...y);
    const r1 = par ? ap(fs[1], ops[1], fs[2]) : ap(fs[0], ops[0], fs[1]), r = par ? ap(fs[0], ops[0], r1) : ap(r1, ops[1], fs[2]);
    if (r1[0] <= 0 || r[0] <= 0 || lcmN(lcmN(fs[0][1], fs[1][1]), fs[2][1]) > 40) continue;
    const t = fs.map(([n, d]) => fr(n, d)), q = par ? `${t[0]} ${ops[0]} (${t[1]} ${ops[1]} ${t[2]})` : `${t[0]} ${ops[0]} ${t[1]} ${ops[1]} ${t[2]}`;
    return { q: `${q} = ⟦⟧`, a: [fstr(r[0], r[1])], eq: 'frac', keys: KF, explain: `分数加减混合运算的顺序和整数一样：${par ? '先算括号里面的' : '从左往右依次计算'}。异分母的先通分，结果约成最简分数：${FS(fstr(r[0], r[1]))}。` };
  }
});
skill('fracEasy', 6, '分数加法的简便运算', () => {
  const [a, b] = pickF(9), [c, d] = pickF(9), v = ri(0, 1);
  if (b === d) return SK.fracEasy.gen();
  if (v === 0) return { q: `${fr(a, b)} + ${fr(c, d)} + ${fr(b - a, b)} = ⟦⟧`, a: [fstr(d + c, d)], eq: 'frac', keys: KF, explain: `用加法交换律和结合律，先把同分母的凑成 1：(${fr(a, b)} + ${fr(b - a, b)}) + ${fr(c, d)} = 1 + ${fr(c, d)} = ${FS(fstr(d + c, d))}。` };
  return { q: `${fr(c, d)} + (${fr(a, b)} + ${fr(d - c, d)}) = ⟦⟧`, a: [fstr(b + a, b)], eq: 'frac', keys: KF, explain: `先交换、再结合：(${fr(c, d)} + ${fr(d - c, d)}) + ${fr(a, b)} = 1 + ${fr(a, b)} = ${FS(fstr(b + a, b))}。整数加法的运算律对分数加法同样适用。` };
});
skill('fracWord', 6, '分数加减法解决问题', () => {
  const v = ri(0, 2), [a, b] = pickF(8), [c, d] = pickF(8);
  if (b === d || a * d + c * b >= b * d) return SK.fracWord.gen();
  const S = fadd(a, b, c, d), R = [b * d - S[0], b * d];
  if (v === 0) return { q: `一根绳子长 1 m，第一次用去 ${fr(a, b)} m，第二次用去 ${fr(c, d)} m，还剩 ⟦⟧ m。`, a: [fstr(...R)], eq: 'frac', keys: KF, explain: `1 − ${fr(a, b)} − ${fr(c, d)} = 1 − (${fr(a, b)} + ${fr(c, d)}) = 1 − ${FS(fstr(...S))} = ${FS(fstr(...R))}（m）。` };
  if (v === 1) return { q: `小区的生活垃圾中，有害垃圾占 ${fr(a, b)}，其他垃圾占 ${fr(c, d)}。有害垃圾和其他垃圾共占 ⟦⟧。`, a: [fstr(...S)], eq: 'frac', keys: KF, explain: `${fr(a, b)} + ${fr(c, d)}，分母不同先通分：${FS(fstr(...S))}。` };
  return { q: `一块地，${fr(a, b)} 种玉米，${fr(c, d)} 种大豆，其余种花生。种花生的占这块地的 ⟦⟧。`, a: [fstr(...R)], eq: 'frac', keys: KF, explain: `把这块地看作单位“1”：1 − ${fr(a, b)} − ${fr(c, d)} = ${FS(fstr(...R))}。` };
});

/* ───────────── 第 7 单元 折线统计图 ───────────── */
/** 折线统计图（SVG 字符串）：labels 横轴，series = [{ v: [...], c, name }]，每格 per */
function lineSVG(labels, series, { per, unit = '', title = '', vals = true } = {}) {
  const W = 420, H = 250, L = 52, B = 40, T = title ? 34 : 18, R = 14, mx = Math.max(...series.flatMap(s => s.v)), rows = Math.ceil(mx / per) + 1, gw = (W - L - R) / labels.length, gh = (H - T - B) / rows;
  return HK.svg(W, H, g => {
    if (title) D.text(g, W / 2, 16, title, { s: 15, w: 700 });
    for (let j = 0; j <= rows; j++) { const y = H - B - j * gh; D.line(g, L, y, W - R, y, { c: j ? '#e3e8ee' : '#555', w: j ? 1 : 2 }); D.text(g, L - 6, y, j * per, { s: 12, a: 'end', c: '#555' }); }
    D.line(g, L, H - B, L, T - 6, { c: '#555', w: 2 }); D.text(g, L - 4, T - 12, unit, { s: 12, a: 'end', c: '#555' });
    labels.forEach((t, i) => D.text(g, L + (i + 0.5) * gw, H - B + 16, t, { s: 12, c: '#333' }));
    series.forEach(s => { const P = s.v.map((v, i) => [L + (i + 0.5) * gw, H - B - v / per * gh]); D.path(g, 'M' + P.map(p => p.join(' ')).join(' L'), { c: s.c || INK.sky, w: 3 }); P.forEach((p, i) => { D.circ(g, p[0], p[1], 4, { f: s.c || INK.sky, s: '#fff', sw: 1.5 }); if (vals) D.text(g, p[0], p[1] - 12, s.v[i], { s: 11, w: 700, c: s.c || INK.sky }); }); });
    if (series.length > 1) series.forEach((s, k) => { D.line(g, W - 120, T + 4 + k * 18, W - 100, T + 4 + k * 18, { c: s.c, w: 3 }); D.text(g, W - 96, T + 4 + k * 18, s.name, { s: 12, a: 'start', c: s.c }); });
  }, { width: 420 });
}
const YEARS = s => Array.from({ length: ri(5, 7) }, (_, i) => String(s + i));
const series5 = (n, base, step, shape) => Array.from({ length: n }, (_, i) => Math.max(step, base + step * (shape === 'up' ? i : shape === 'down' ? n - 1 - i : Math.min(i, n - 1 - i) * 2) + rc([0, step, -step]) * (Math.random() < 0.3 ? 1 : 0)));
skill('lineRead', 7, '看折线统计图', () => {
  const ys = YEARS(ri(2015, 2019)), per = rc([10, 20, 50]), v = series5(ys.length, per * ri(2, 4), per, rc(['up', 'down', 'mid'])), what = rc([['某校学生人数', '人'], ['某地年降水量', 'mm'], ['某商店月销售量', '台'], ['图书馆借书量', '本']]), k = ri(0, 2);
  if (new Set(v).size < v.length) return SK.lineRead.gen();
  const pic = lineSVG(ys.map(y => y.slice(2) + '年'), [{ v, c: INK.sky }], { per, unit: what[1], title: what[0] });
  if (k === 0) { const i = v.indexOf(Math.max(...v)); return { type: 'choice', pic, q: `${what[0]}哪一年最多？`, a: ys[i] + ' 年', opts: shuffle(uniq([i, 0, ys.length - 1, Math.floor(ys.length / 2)]).slice(0, 4)).map(j => ys[j] + ' 年').filter((x, j, a) => a.indexOf(x) === j), explain: `折线上最高的点在 ${ys[i]} 年，是 ${v[i]} ${what[1]}。` }; }
  if (k === 1) { const i = ri(1, ys.length - 1), j = ri(0, i - 1); return { pic, q: `${ys[i]} 年比 ${ys[j]} 年${v[i] >= v[j] ? '多' : '少'} ⟦⟧ ${what[1]}。`, a: [Math.abs(v[i] - v[j])], explain: `${ys[i]} 年是 ${v[i]}，${ys[j]} 年是 ${v[j]}，相差 ${Math.abs(v[i] - v[j])}。` }; }
  const d = v.slice(1).map((x, i) => x - v[i]), i = d.indexOf(Math.max(...d)); if (d[i] <= 0 || d.filter(x => x === d[i]).length > 1) return SK.lineRead.gen();
  return { type: 'choice', pic, q: '哪两年之间增长得最多？', a: `${ys[i]}～${ys[i + 1]} 年`, opts: shuffle([i, ...shuffle(d.map((_, j) => j).filter(j => j !== i)).slice(0, 3)]).map(j => `${ys[j]}～${ys[j + 1]} 年`), explain: `看折线：哪一段往上最陡，哪一段增长得最多。${ys[i]} 年到 ${ys[i + 1]} 年增加了 ${d[i]}。` };
});
skill('lineTrend', 7, '折线统计图的变化趋势', () => {
  const shape = rc(['up', 'down', 'mid']), ys = YEARS(2016), per = rc([5, 10, 20]);
  const v = Array.from({ length: ys.length }, (_, i) => per * (shape === 'up' ? 2 + i : shape === 'down' ? 2 + ys.length - i : 2 + Math.min(i, ys.length - 1 - i) * 2) + rc([0, 0, per / 5]));
  const A = { up: '逐年上升', down: '逐年下降', mid: '先上升后下降' }[shape], what = rc(['某地的气温', '小树的高度', '某厂的产量', '体育馆的观众人数']);
  return { type: 'choice', pic: lineSVG(ys.map(y => y.slice(2) + '年'), [{ v, c: INK.jade }], { per, title: what, vals: false }), q: `${what}的变化趋势是（ ）。`, a: A, opts: ['逐年上升', '逐年下降', '先上升后下降'], explain: '折线统计图不但能表示数量的多少，还能清楚地看出数量的增减变化：线往上走是增加，往下走是减少。' };
});
skill('lineWhich', 7, '选择统计图', () => {
  const items = [['记录一个病人一天的体温变化', '折线统计图'], ['比较四个班的人数', '条形统计图'], ['反映小树 6 个月里的生长情况', '折线统计图'], ['比较几种水果的销售量', '条形统计图'], ['表示某地一年中每月平均气温的变化', '折线统计图'], ['比较五年级各班的捐书本数', '条形统计图'],
    ['表示小明 1～6 年级的身高变化', '折线统计图'], ['比较同学们最喜欢的几种运动的人数', '条形统计图'], ['表示一个城市近十年人口的变化', '折线统计图'], ['比较几个城市今年的降水量', '条形统计图'], ['表示一天中气温的变化', '折线统计图'], ['比较几种动物的寿命', '条形统计图'], ['反映某股市一周的涨跌情况', '折线统计图'], ['比较各小组收集的废纸数量', '条形统计图']];
  const [t, a] = rc(items); return { type: 'choice', q: `${t}，选用哪种统计图比较合适？`, a, opts: ['条形统计图', '折线统计图'], explain: '条形统计图容易看出数量的多少，便于比较；折线统计图不但能看出数量的多少，还能清楚地看出数量的增减变化。' };
});
skill('lineDouble', 7, '复式折线统计图', () => {
  const ys = YEARS(2017), per = 10, A = series5(ys.length, 30, 10, 'up'), B = series5(ys.length, 60, 6, 'down').map(x => Math.round(x / 2) * 2), k = ri(0, 1);
  const [na, nb] = rc([['甲', '乙'], ['城市', '农村'], ['男生', '女生']]);
  const pic = lineSVG(ys.map(y => y.slice(2) + '年'), [{ v: A, c: INK.red, name: na }, { v: B, c: INK.sky, name: nb }], { per, unit: '人' });
  const diff = A.map((x, i) => Math.abs(x - B[i])), i = diff.indexOf(Math.max(...diff));
  if (k === 0) { if (diff.filter(x => x === diff[i]).length > 1) return SK.lineDouble.gen(); return { type: 'choice', pic, q: `哪一年${na}和${nb}相差最多？`, a: ys[i] + ' 年', opts: shuffle(uniq([i, 0, ys.length - 1, 1]).slice(0, 4)).map(j => ys[j] + ' 年'), explain: `两条线离得最远的地方相差最多：${ys[i]} 年，${A[i]} 和 ${B[i]} 相差 ${diff[i]}。` }; }
  const j = ri(0, ys.length - 1); return { pic, q: `${ys[j]} 年${na}比${nb}${A[j] >= B[j] ? '多' : '少'} ⟦⟧ 人。`, a: [Math.abs(A[j] - B[j])], explain: `${ys[j]} 年：${na} ${A[j]} 人，${nb} ${B[j]} 人，相差 ${Math.abs(A[j] - B[j])} 人。复式折线统计图能比较两组数据的变化。` };
});

/* ───────────── 第 8 单元 数学广角——找次品 ───────────── */
const weighN = n => { let k = 0, m = 1; while (m < n) { m *= 3; k++; } return k; };
skill('oddMin', 8, '至少称几次', () => {
  const n = ri(3, 243);
  return { q: `${n} 个零件里有 1 个次品（次品轻一些）。用天平称，至少称 ⟦⟧ 次能保证找出次品。`, a: [weighN(n)], explain: `把零件尽量平均分成 3 份来称最快。称 1 次最多能在 3 个里找，2 次 9 个，3 次 27 个，4 次 81 个，5 次 243 个。${n} 个要 ${weighN(n)} 次。` };
});
skill('oddSplit', 8, '怎样分最好', () => {
  const n = ri(5, 30), best = weighN(n), w = s => 1 + Math.max(weighN(s[0]), weighN(s[2])), all = []; for (let a = 1; 2 * a <= n; a++) all.push([a, a, n - 2 * a]);
  const good = all.filter(s => w(s) === best), bad = all.filter(s => w(s) > best); if (!good.length || bad.length < 2) return SK.oddSplit.gen();
  const g = rc(good), bs = shuffle(bad).slice(0, 2), T = s => `（${s.join('，')}）`;
  return { type: 'choice', q: `${n} 个零件里有 1 个次品（次品重一些）。第一次称，把零件分成下面哪样的 3 份（前两份放在天平两边），能用最少的次数保证找出次品？`, a: T(g), opts: shuffle([g, ...bs]).map(T), explain: `尽量平均分成 3 份，这样不管天平平不平衡，剩下要找的零件都最少。按${T(g)}分，最多称 ${best} 次。` };
});
skill('oddTable', 8, '找次品的规律', () => {
  const k = ri(1, 5), v = ri(0, 1);
  if (v === 0) return { q: `用天平找次品（只有 1 个次品，知道它轻一些），称 ${k} 次最多能保证从 ⟦⟧ 个物品里找出次品。`, a: [3 ** k], explain: `每多称一次，能找的个数就乘 3：${Array.from({ length: k }, () => 3).join(' × ')} = ${3 ** k}。` };
  const n = 3 * ri(2, 27); return { q: `${n} 个物品里有 1 个次品（轻一些），把它们平均分成 3 份，第一次称时天平每边放 ⟦⟧ 个。`, a: [n / 3], explain: `平均分成 3 份，每份 ${n} ÷ 3 = ${n / 3} 个，天平两边各放一份，剩下一份放在外面。` };
});
