'use strict';
/* ============ 人教版数学五年级上册：本领（出题器）· 第 1～4 单元 ============ */
const O5 = HI.ch4;

/* ───────────── 第 1 单元 小数乘法 ───────────── */
skill('mulDecInt', 1, '小数乘整数', () => {
  const a = rdec(rc([9, 99]), ri(1, 2), 1), k = ri(2, 12), r = dmul(a, k);
  return { q: `${ds(a)} × ${k} = ⟦⟧`, a: [ds(r)], explain: `先按整数乘法算出 ${Math.round(a * 10 ** dpl(a))} × ${k} = ${Math.round(a * 10 ** dpl(a)) * k}；${ds(a)} 有 ${dpl(a)} 位小数，就从积的右边起数出 ${dpl(a)} 位，点上小数点：${ds(r)}。积末尾的 0 可以去掉。` };
});
skill('mulDecDec', 1, '小数乘小数', () => {
  const a = rdec(rc([9, 20]), ri(1, 2)), b = rdec(rc([0, 9]), ri(1, 2)), r = dmul(a, b), n = dpl(a) + dpl(b);
  if (!b) return SK.mulDecDec.gen();
  return { q: `${ds(a)} × ${ds(b)} = ⟦⟧`, a: [ds(r)], explain: `先按整数乘法算：${Math.round(a * 10 ** dpl(a))} × ${Math.round(b * 10 ** dpl(b))} = ${Math.round(a * 10 ** dpl(a)) * Math.round(b * 10 ** dpl(b))}。两个因数一共有 ${n} 位小数，从积的右边起数出 ${n} 位点上小数点（位数不够用 0 补足）：${ds(r)}。` };
});
skill('mulDecPlaces', 1, '积有几位小数', () => {
  const a = rdec(9, ri(1, 3)), b = rdec(rc([0, 9]), ri(1, 2)), n = dpl(a) + dpl(b);
  return { q: `不计算，${ds(a)} × ${ds(b)} 的积（末尾的 0 不去掉）有 ⟦⟧ 位小数`, a: [n], explain: `因数中一共有几位小数，积就有几位小数：${dpl(a)} + ${dpl(b)} = ${n}。` };
});
skill('mulDecCmp', 1, '积和因数比大小', () => {
  const a = rdec(99, 1, 2), b = rc([rdec(0, 2), rdec(0, 1), fx(1 + ri(1, 9) / 10, 1), fx(1 + ri(1, 99) / 100, 2), 1]), r = dmul(a, b), A = r > a ? '>' : r < a ? '<' : '=';
  return { type: 'choice', q: `不计算，比较大小：${ds(a)} × ${ds(b)} ○ ${ds(a)}`, a: A, opts: ['>', '<', '='], explain: `一个数（0 除外）乘大于 1 的数，积比原数大；乘小于 1 的数，积比原数小；乘 1，积等于原数。${ds(b)} ${b > 1 ? '大于' : b < 1 ? '小于' : '等于'} 1。` };
});
skill('mulDecApprox', 1, '积的近似数', () => {
  const a = rdec(9, 2), b = rdec(rc([9, 99]), 1, 1), r = dmul(a, b), d = ri(0, 2), N = Math.round(r * 1000), s = roundStr(N, 3, d);
  if (+s === 0) return SK.mulDecApprox.gen();
  return { q: `${ds(a)} × ${ds(b)} ≈ ⟦⟧（${['保留整数', '保留一位小数', '保留两位小数'][d]}）`, a: [s], eq: 'text', explain: `先算出积 ${ds(r)}，再看${['十分位', '百分位', '千分位'][d]}四舍五入：${s}。` };
});
skill('mulDecEasy', 1, '小数乘法的简便计算', () => {
  const v = ri(0, 3);
  if (v === 0) { const x = rdec(9, 2); return { q: `0.25 × ${ds(x)} × 4 = ⟦⟧`, a: [ds(x)], explain: `用乘法交换律：0.25 × 4 × ${ds(x)} = 1 × ${ds(x)} = ${ds(x)}。` }; }
  if (v === 1) { const x = rdec(9, 2), k = rc([101, 102, 99, 201]), r = dmul(x, k); return { q: `${ds(x)} × ${k} = ⟦⟧`, a: [ds(r)], explain: `${k} = ${Math.round(k / 100) * 100} ${k % 100 > 50 ? '−' : '+'} ${Math.abs(k - Math.round(k / 100) * 100)}，用乘法分配律：${ds(x)} × ${Math.round(k / 100) * 100} ${k % 100 > 50 ? '−' : '+'} ${ds(x)} × ${Math.abs(k - Math.round(k / 100) * 100)} = ${ds(r)}。` }; }
  if (v === 2) { const a = rdec(9, 1), b = fx(10 - a, 1), c = rdec(9, 1); if (b <= 0) return SK.mulDecEasy.gen(); return { q: `${ds(a)} × ${ds(c)} + ${ds(b)} × ${ds(c)} = ⟦⟧`, a: [ds(dmul(10, c))], explain: `(${ds(a)} + ${ds(b)}) × ${ds(c)} = 10 × ${ds(c)} = ${ds(dmul(10, c))}。` }; }
  const x = rdec(9, 1); return { q: `1.25 × ${ds(x)} × 8 = ⟦⟧`, a: [ds(dmul(10, x))], explain: `1.25 × 8 = 10，10 × ${ds(x)} = ${ds(dmul(10, x))}。` };
});
skill('taxiFare', 1, '分段计费', () => {
  const base = rc([7, 8, 10]), bk = 3, per = rc([1.5, 1.8, 2, 2.4]), km = fx(ri(31, 120) / 10, 1), extra = Math.ceil(km - bk), fare = dadd(base, dmul(per, extra));
  return { q: `出租车计价：${bk} km 及以内 ${base} 元；超过 ${bk} km 的部分，每千米 ${ds(per)} 元（不足 1 km 按 1 km 算）。乘坐 ${ds(km)} km，应付 ⟦⟧ 元。`, a: [ds(fare)],
    explain: `超过 ${bk} km 的部分是 ${ds(km)} − ${bk} = ${ds(dadd(km, -bk))} km，按 ${extra} km 算：${base} + ${ds(per)} × ${extra} = ${ds(fare)}（元）。` };
});

/* ───────────── 第 2 单元 位置 ───────────── */
/** 方格图：cols × rows，点 pts = [[列, 行, 名字]]（列、行从 0 开始，原点在左下角） */
function pairSVG(cols, rows, pts, { s = 34 } = {}) {
  return HK.svg(cols * s + 60, rows * s + 54, g => { const G = D.grid(g, 36, 12, cols, rows, s, { ls: 14 }); pts.forEach(([i, j, t], k) => { const [x, y] = G.P(i, j); D.circ(g, x, y, 6, { f: ['#E05A47', '#3D8FD1', '#2FA58A', '#8E6BCF', '#F2B135'][k % 5], s: '#fff', sw: 2 }); D.text(g, x + 8, y - 12, t, { s: 14, w: 700, a: 'start' }); }); }, { width: Math.min(420, cols * s + 60) });
}
const PLC5 = ['熊猫馆', '狮虎山', '猴山', '飞禽馆', '大象馆', '海洋馆', '长颈鹿园', '蝴蝶园'];
skill('pairRead', 2, '用数对表示位置', () => {
  const pts = [], used = new Set(); shuffle(PLC5).slice(0, 4).forEach(t => { let i, j; do { i = ri(0, 7); j = ri(0, 5); } while (used.has(i + ',' + j)); used.add(i + ',' + j); pts.push([i, j, t]); });
  const [i, j, t] = rc(pts);
  return { pic: pairSVG(8, 5, pts), q: `${t}的位置用数对表示是（⟦⟧，⟦⟧）`, a: [i, j], explain: `数对先写列，再写行：${t}在第 ${i} 列、第 ${j} 行，写作（${i}，${j}）。` };
});
skill('pairFind', 2, '根据数对找位置', () => {
  const pts = [], used = new Set(); shuffle(PLC5).slice(0, 4).forEach(t => { let i, j; do { i = ri(0, 7); j = ri(0, 5); } while (used.has(i + ',' + j) || used.has(j + ',' + i)); used.add(i + ',' + j); pts.push([i, j, t]); });
  const [i, j, t] = rc(pts);
  return { type: 'choice', pic: pairSVG(8, 5, pts), q: `数对（${i}，${j}）表示的是哪个地方？`, a: t, opts: pts.map(p => p[2]), explain: `（${i}，${j}）：先找第 ${i} 列，再往上找第 ${j} 行，是${t}。` };
});
skill('pairMove', 2, '数对的变化', () => {
  const i = ri(2, 8), j = ri(2, 8), v = ri(0, 3), k = ri(1, 3);
  const M = [['向右', [i + k, j]], ['向左', [i - k, j]], ['向上', [i, j + k]], ['向下', [i, j - k]]][v];
  return { q: `点 A 在（${i}，${j}），${M[0]}平移 ${k} 格后的位置是（⟦⟧，⟦⟧）`, a: M[1], explain: `左右平移，列数变，行数不变；上下平移，行数变，列数不变：（${M[1].join('，')}）。` };
});
skill('pairSame', 2, '同一列、同一行', () => {
  const i = ri(1, 9), j = ri(1, 9), v = ri(0, 1);
  if (v === 0) return { type: 'choice', q: `下面哪个数对和（${i}，${j}）在同一列？`, a: `（${i}，${j === 9 ? 1 : j + 1}）`, opts: shuffle([`（${i}，${j === 9 ? 1 : j + 1}）`, `（${j}，${i === j ? i + 1 : i}）`, `（${i === 9 ? 1 : i + 1}，${j}）`]).filter((x, k, a) => a.indexOf(x) === k), explain: '同一列的数对，第一个数（列）相同。' };
  return { type: 'choice', q: `下面哪个数对和（${i}，${j}）在同一行？`, a: `（${i === 9 ? 1 : i + 1}，${j}）`, opts: shuffle([`（${i === 9 ? 1 : i + 1}，${j}）`, `（${i}，${j === 9 ? 1 : j + 1}）`, `（${j === 9 ? 1 : j + 1}，${i}）`]).filter((x, k, a) => a.indexOf(x) === k), explain: '同一行的数对，第二个数（行）相同。' };
});

/* ───────────── 第 3 单元 小数除法 ───────────── */
skill('divDecInt', 3, '除数是整数的小数除法', () => {
  for (;;) { const k = ri(2, 16), q = rdec(rc([9, 30]), ri(1, 2), 0), a = dmul(q, k); if (a >= 1 || Math.random() < 0.3) return { q: `${ds(a)} ÷ ${k} = ⟦⟧`, a: [ds(q)], explain: `按整数除法的方法去除，商的小数点要和被除数的小数点对齐；整数部分不够商 1 的，要写 0 占位：${ds(a)} ÷ ${k} = ${ds(q)}。` }; }
});
skill('divAddZero', 3, '添 0 继续除', () => {
  const k = rc([4, 8, 16, 25, 5, 20]), q = fx(ri(11, 999) / rc([4, 8, 20, 40]), 4), a = fx(q * k, 4);
  if (!Number.isInteger(a) || dpl(q) === 0) return SK.divAddZero.gen();
  return { q: `${a} ÷ ${k} = ⟦⟧`, a: [ds(q)], explain: `整数部分除完还有余数时，在余数后面添 0 继续除：${a} ÷ ${k} = ${ds(q)}。` };
});
skill('divDecDec', 3, '除数是小数的除法', () => {
  const b = rdec(rc([0, 9]), ri(1, 2)), q = rc([ri(2, 60), rdec(9, 1, 1)]), a = dmul(b, q), sh = dpl(b);
  return { q: `${ds(a)} ÷ ${ds(b)} = ⟦⟧`, a: [ds(q)], explain: `先把除数 ${ds(b)} 的小数点向右移动 ${sh} 位，变成整数 ${ds(dmul(b, 10 ** sh))}；被除数的小数点也向右移动 ${sh} 位，变成 ${ds(dmul(a, 10 ** sh))}（位数不够用 0 补足）。再按除数是整数的除法计算：${ds(q)}。` };
});
skill('divDecApprox', 3, '商的近似数', () => {
  for (;;) {
    const A = ri(21, 999), a = A / 10, b = rc([3, 6, 7, 9, 11, 12, 13]), d = ri(1, 2), T = Math.floor(A * 10 ** d / b);   // T = 商 × 10^(d+1) 的整数部分
    if ((A * 10 ** d) % b === 0) continue;
    const s = roundStr(T, d + 1, d), t = (T / 10 ** (d + 1)).toFixed(d + 1);
    if (+s === 0) continue;
    return { q: `${ds(a)} ÷ ${b} ≈ ⟦⟧（保留${d === 1 ? '一' : '两'}位小数）`, a: [s], eq: 'text', explain: `求商的近似数，先除到比要保留的位数多一位：${t}……，再把最后一位四舍五入：${s}。` };
  }
});
skill('divDecCmp', 3, '商和被除数比大小', () => {
  const a = rdec(99, 1, 2), b = rc([rdec(0, 2), rdec(0, 1), fx(1 + ri(1, 9) / 10, 1), 1]), q = a / b, A = b < 1 ? '>' : b > 1 ? '<' : '=';
  return { type: 'choice', q: `不计算，比较大小：${ds(a)} ÷ ${ds(b)} ○ ${ds(a)}`, a: A, opts: ['>', '<', '='], explain: `一个数（0 除外）除以小于 1 的数，商比被除数大；除以大于 1 的数，商比被除数小；除以 1，商等于被除数。` };
});
skill('repeatDec', 3, '循环小数', () => {
  const v = ri(0, 2);
  if (v === 0) { const [a, b] = rc([[1, 3], [2, 3], [4, 9], [7, 9], [5, 6], [1, 11], [3, 11], [28, 18], [10, 3], [1, 7]]), s = (a / b).toFixed(6); return { type: 'choice', q: `${a} ÷ ${b} 的商是不是循环小数？`, a: '是', opts: ['是', '不是'], explain: `${a} ÷ ${b} = ${s}…… 小数部分有数字不断重复出现，是循环小数。` }; }
  if (v === 1) { const [a, b] = rc([[1, 4], [3, 8], [7, 20], [9, 25], [5, 16]]); return { type: 'choice', q: `${a} ÷ ${b} 的商是不是循环小数？`, a: '不是', opts: ['是', '不是'], explain: `${a} ÷ ${b} = ${ds(a / b)}，能除尽，不是循环小数。` }; }
  const k = ri(1, 10), s = String(k * 9).padStart(2, '0'); return { type: 'choice', q: `1 ÷ 11 = 0.0909…，2 ÷ 11 = 0.1818…，那么 ${k} ÷ 11 = ？`, a: `0.${s}${s}…`, opts: shuffle(uniq([`0.${s}${s}…`, `0.${String(k * 9 + 9).padStart(2, '0').slice(-2)}${String(k * 9 + 9).padStart(2, '0').slice(-2)}…`, `0.${String(k).padStart(2, '0')}${String(k).padStart(2, '0')}…`, `0.${k}${k}…`])), explain: `规律：几除以 11，商的循环节就是 9 乘几：${k} × 9 = ${k * 9}，所以 ${k} ÷ 11 = 0.${s}${s}…` };
});
skill('divRound', 3, '进一法和去尾法', () => {
  const v = ri(0, 1);
  if (v === 0) { const cap = rc([0.4, 0.5, 0.6, 0.8, 1.5, 2.5]), tot = fx(cap * ri(3, 12) + rc([0.1, 0.2, 0.3]) * (cap > 0.3 ? 1 : 0), 1), n = Math.ceil(fx(tot / cap, 6)); return { q: `${ds(tot)} kg 香油，每个瓶子最多装 ${ds(cap)} kg，至少需要 ⟦⟧ 个瓶子。`, a: [n], explain: `${ds(tot)} ÷ ${ds(cap)} = ${ds(fx(tot / cap, 3))}……，剩下的油也要装瓶，所以要用“进一法”：${n} 个。` }; }
  const each = rc([1.5, 1.2, 2.5, 0.8, 1.8]), tot = ri(10, 40), n = Math.floor(fx(tot / each, 6)); if (Number.isInteger(fx(tot / each, 6))) return SK.divRound.gen();
  return { q: `一根 ${tot} m 长的丝带，包装一个礼盒用 ${ds(each)} m，最多能包装 ⟦⟧ 个礼盒。`, a: [n], explain: `${tot} ÷ ${ds(each)} = ${ds(fx(tot / each, 3))}……，剩下的不够再包一个，用“去尾法”：${n} 个。` };
});

/* ───────────── 第 4 单元 可能性 ───────────── */
const PW = ['一定', '可能', '不可能'];
skill('probWord', 4, '一定、可能、不可能', () => {
  const r = ri(0, 6), y = ri(0, 6), c = rc(['红', '黄']); if (r + y === 0) return SK.probWord.gen();
  const n = c === '红' ? r : y, a = n === r + y ? '一定' : n === 0 ? '不可能' : '可能';
  return { type: 'choice', q: `盒子里有 ${r} 个红球、${y} 个黄球，任意摸一个，（ ）是${c}球。`, a, opts: PW, explain: n === r + y ? `盒子里全是${c}球，一定摸到${c}球。` : n === 0 ? `盒子里没有${c}球，不可能摸到。` : `盒子里有${c}球，也有别的颜色，可能摸到${c}球。` };
});
skill('probMore', 4, '可能性的大小', () => {
  const cols = shuffle(['红', '黄', '蓝', '绿']).slice(0, 3), ns = HI.distinct(3, 1, 9), mx = cols[ns.indexOf(Math.max(...ns))], mn = cols[ns.indexOf(Math.min(...ns))], v = ri(0, 1);
  return { type: 'choice', q: `袋子里有 ${cols.map((c, i) => `${ns[i]} 个${c}球`).join('、')}。任意摸一个，摸到哪种颜色的可能性${v ? '最小' : '最大'}？`, a: (v ? mn : mx) + '球', opts: cols.map(c => c + '球'), explain: `哪种颜色的球多，摸到它的可能性就大；少的可能性就小。` };
});
skill('probDesign', 4, '按要求放球', () => {
  const v = ri(0, 2), tot = ri(6, 12);
  if (v === 0) return { type: 'choice', q: `放 ${tot} 个球，要使摸到红球的可能性最大，下面哪种放法对？`, a: `红 ${tot - 2} 个，黄 2 个`, opts: shuffle([`红 ${tot - 2} 个，黄 2 个`, `红 2 个，黄 ${tot - 2} 个`, `红 ${tot / 2 | 0} 个，黄 ${tot - (tot / 2 | 0)} 个`]).filter((x, i, a) => a.indexOf(x) === i), explain: '红球放得最多，摸到红球的可能性就最大。' };
  if (v === 1) return { type: 'choice', q: '要使摸到红球和黄球的可能性一样大，应该怎样放？', a: `红、黄各 ${tot / 2 | 0} 个`, opts: [`红、黄各 ${tot / 2 | 0} 个`, `红 ${(tot / 2 | 0) + 1} 个，黄 ${(tot / 2 | 0) - 1} 个`, '全放红球'], explain: '两种颜色的球一样多，摸到的可能性就一样大。' };
  return { type: 'choice', q: '要使摸到的一定是黄球，应该怎样放？', a: '全部放黄球', opts: ['全部放黄球', '多放一些黄球', '黄球、红球一样多'], explain: '只有全是黄球，才一定摸到黄球。' };
});
