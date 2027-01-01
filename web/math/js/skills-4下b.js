'use strict';
/* ============ 人教版数学四年级下册：本领（出题器）· 第 6～9 单元 ============ */
/* ───────────── 第 6 单元 小数的加法和减法 ───────────── */
skill('decAdd', 6, '小数加法', () => {
  const a = rdec(99, ri(1, 2), 1), b = rdec(99, ri(1, 2), 1), r = dadd(a, b);
  return { q: `${ds(a)} + ${ds(b)} = ⟦⟧`, a: [ds(r)], explain: `先把小数点对齐（也就是相同数位对齐），再按整数加法来算，最后在得数里对齐小数点点上小数点：${ds(a)} + ${ds(b)} = ${ds(r)}。得数末尾有 0 的，可以去掉。` };
});
skill('decSub', 6, '小数减法', () => {
  const v = ri(0, 2);
  if (v === 2) { const a = ri(10, 100), b = rdec(a - 1, 2, 1), r = dadd(a, -b); return { q: `${a} − ${ds(b)} = ⟦⟧`, a: [ds(r)], explain: `整数可以看成 ${a}.00，小数点对齐后再减：${a} − ${ds(b)} = ${ds(r)}。` }; }
  const a = rdec(99, ri(1, 2), 10), b = rdec(Math.floor(a) - 1, ri(1, 2), 1), r = dadd(a, -b);
  if (r <= 0) return SK.decSub.gen();
  return { q: `${ds(a)} − ${ds(b)} = ⟦⟧`, a: [ds(r)], explain: `小数点对齐；被减数的小数位数不够，在末尾添 0 再减：${ds(a)} − ${ds(b)} = ${ds(r)}。` };
});
skill('decMix', 6, '小数加减混合运算', () => {
  const a = rdec(60, 2, 20), b = rdec(15, 1, 1), c = rdec(15, 2, 1), v = ri(0, 1);
  if (v === 0) { const r = dadd(a, b, c); return { q: `${ds(a)} + ${ds(b)} + ${ds(c)} = ⟦⟧`, a: [ds(r)], explain: `从左往右算：${ds(a)} + ${ds(b)} = ${ds(dadd(a, b))}，再加 ${ds(c)} 得 ${ds(r)}。` }; }
  const r = dadd(a, -b, c); return { q: `${ds(a)} − ${ds(b)} + ${ds(c)} = ⟦⟧`, a: [ds(r)], explain: `从左往右算：${ds(a)} − ${ds(b)} = ${ds(dadd(a, -b))}，再加 ${ds(c)} 得 ${ds(r)}。` };
});
skill('decEasy', 6, '小数的简便计算', () => {
  const v = ri(0, 2);
  if (v === 0) { const a = rdec(8, 1), a2 = dadd(ri(Math.ceil(a), 9), -a), b = rdec(9, 2), b2 = dadd(ri(Math.ceil(b) + 1, 12), -b); if (a2 <= 0 || b2 <= 0) return SK.decEasy.gen(); const r = dadd(a, a2, b, b2); return { q: `${ds(a)} + ${ds(b)} + ${ds(a2)} + ${ds(b2)} = ⟦⟧`, a: [ds(r)], explain: `用加法交换律和结合律凑整：(${ds(a)} + ${ds(a2)}) + (${ds(b)} + ${ds(b2)}) = ${ds(dadd(a, a2))} + ${ds(dadd(b, b2))} = ${ds(r)}。` }; }
  if (v === 1) { const a = rdec(30, 1, 15), b = rdec(5, 1, 1), c = dadd(ri(Math.ceil(b) + 1, 9), -b), r = dadd(a, -b, -c); return { q: `${ds(a)} − ${ds(b)} − ${ds(c)} = ⟦⟧`, a: [ds(r)], explain: `一个数连续减去两个数，等于减去它们的和：${ds(a)} − (${ds(b)} + ${ds(c)}) = ${ds(a)} − ${ds(dadd(b, c))} = ${ds(r)}。` }; }
  const a = rdec(9, 2, 1), b = rdec(20, 1, 1), c = dadd(ri(Math.ceil(a) + 1, 12), -a), r = dadd(a, b, c); return { q: `${ds(a)} + ${ds(b)} + ${ds(c)} = ⟦⟧`, a: [ds(r)], explain: `先把 ${ds(a)} 和 ${ds(c)} 加起来凑成整数：${ds(dadd(a, c))} + ${ds(b)} = ${ds(r)}。` };
});
const BOOKS4 = ['《童话选》', '《数学家的故事》', '《神奇的大自然》', '《科学画报》', '《成语故事》', '《昆虫记》'];
skill('decMoney', 6, '买东西：一共多少钱、找回多少钱', () => {
  const [x, y] = shuffle(BOOKS4).slice(0, 2), a = rdec(29, 2, 8), b = rdec(29, 1, 8), v = ri(0, 2);
  if (v === 0) return { q: `${x} ${ds(a)} 元，${y} ${ds(b)} 元。买这两本书一共要 ⟦⟧ 元。`, a: [ds(dadd(a, b))], explain: `${ds(a)} + ${ds(b)} = ${ds(dadd(a, b))}（元）。` };
  if (v === 1) { const big = Math.max(a, b), sm = Math.min(a, b); if (big === sm) return SK.decMoney.gen(); return { q: `${x} ${ds(big)} 元，${y} ${ds(sm)} 元。${x}比${y}贵 ⟦⟧ 元。`, a: [ds(dadd(big, -sm))], explain: `${ds(big)} − ${ds(sm)} = ${ds(dadd(big, -sm))}（元）。` }; }
  const pay = rc([50, 100]), r = dadd(pay, -a, -b); return { q: `买 ${x}（${ds(a)} 元）和 ${y}（${ds(b)} 元），付给售货员 ${pay} 元，应找回 ⟦⟧ 元。`, a: [ds(r)], explain: `${pay} − (${ds(a)} + ${ds(b)}) = ${pay} − ${ds(dadd(a, b))} = ${ds(r)}（元）。` };
});

/* ───────────── 第 7 单元 图形的运动（二） ───────────── */
/** 方格纸：cols × rows，格子边长 s；cells 涂色 [[列, 行]]（行从上往下）；axis = 竖着的对称轴在第几条线 */
function gridSVG(cols, rows, { s = 22, fill = [], fill2 = [], axis, dots = [], w } = {}) {
  return HK.svg(cols * s + 4, rows * s + 4, g => {
    for (let i = 0; i <= cols; i++) D.line(g, 2 + i * s, 2, 2 + i * s, 2 + rows * s, { c: '#9fd3e0', w: 1 });
    for (let j = 0; j <= rows; j++) D.line(g, 2, 2 + j * s, 2 + cols * s, 2 + j * s, { c: '#9fd3e0', w: 1 });
    fill.forEach(([i, j]) => D.rect(g, 2 + i * s, 2 + j * s, s, s, { f: '#F6B96B', s: '#c98a3b', sw: 1, r: 0 }));
    fill2.forEach(([i, j]) => D.rect(g, 2 + i * s, 2 + j * s, s, s, { f: '#9CC3EA', s: '#2d5f8f', sw: 1, r: 0, dash: '3 2' }));
    if (axis !== undefined) D.line(g, 2 + axis * s, 0, 2 + axis * s, rows * s + 4, { c: INK.red, w: 2.5, dash: '6 4' });
    dots.forEach(([i, j, t]) => { D.circ(g, 2 + i * s, 2 + j * s, 4, { f: INK.red, s: 'none' }); D.text(g, 2 + i * s + 9, 2 + j * s - 9, t, { s: 13, w: 700, c: INK.red }); });
  }, { width: w || Math.min(420, cols * s + 4) });
}
const SHAPES7 = [
  ['正方形', [[30, 30], [110, 30], [110, 110], [30, 110]], '4'], ['长方形', [[15, 40], [125, 40], [125, 100], [15, 100]], '2'], ['等边三角形', [[70, 18], [124, 112], [16, 112]], '3'],
  ['等腰三角形', [[70, 14], [110, 116], [30, 116]], '1'], ['平行四边形', [[40, 40], [130, 40], [100, 100], [10, 100]], '0'], ['等腰梯形', [[45, 40], [95, 40], [125, 100], [15, 100]], '1'], ['圆', null, '无数']];
skill('symAxis', 7, '对称轴有几条', () => {
  const [n, pts0, a] = rc(SHAPES7), k = ri(80, 115) / 100, dx = ri(-6, 6), pts = pts0 && pts0.map(([x, y]) => [70 + (x - 70) * k + dx, 65 + (y - 65) * k]), col = rc([['#DCEBFA', INK.sky], ['#FFE1C4', INK.gold], ['#DDF2E6', INK.jade], ['#F5DDE8', '#C2557E']]);
  const pic = HK.svg(140, 130, g => pts ? D.poly(g, pts, { f: col[0], c: col[1], w: 3 }) : D.circ(g, 70 + dx, 65, 52 * k, { f: col[0], s: col[1], sw: 3 }), { width: 150 });
  return { type: 'choice', pic, q: `这个${n}有几条对称轴？`, a: a === '0' ? '没有（不是轴对称图形）' : a === '无数' ? '无数条' : a + ' 条', opts: ['没有（不是轴对称图形）', '1 条', '2 条', '3 条', '4 条', '无数条'].filter((o, i, arr) => arr.length), explain: { 正方形: '正方形有 4 条对称轴：2 条对边中点的连线，2 条对角线。', 长方形: '长方形有 2 条对称轴：对边中点的连线。', 等边三角形: '等边三角形有 3 条对称轴：每个顶点到对边中点的连线。', 等腰三角形: '等腰三角形有 1 条对称轴：顶点到底边中点的连线。', 平行四边形: '平行四边形沿任何一条直线对折，两边都不能完全重合，不是轴对称图形。', 等腰梯形: '等腰梯形有 1 条对称轴：上下底中点的连线。', 圆: '圆有无数条对称轴：每一条直径所在的直线都是。' }[n] };
});
skill('symPoint', 7, '对称点到对称轴的距离', () => {
  const ax = ri(5, 7), k = ri(1, 4), row = ri(1, 4), v = ri(0, 1);
  if (v === 0) return { pic: gridSVG(12, 6, { axis: ax, dots: [[ax - k, row, 'A']] }), q: `点 A 的对称点 A′ 在对称轴右边第 ⟦⟧ 格的竖线上`, a: [k], explain: `对称点到对称轴的距离相等：A 在对称轴左边 ${k} 格，A′ 就在右边 ${k} 格。` };
  return { pic: gridSVG(12, 6, { axis: ax, dots: [[ax - k, row, 'A'], [ax + k, row, 'A′']] }), q: `点 A 和 A′ 关于对称轴对称，它们之间相距 ⟦⟧ 格`, a: [2 * k], explain: `两个点到对称轴都是 ${k} 格，加起来 ${k} + ${k} = ${2 * k} 格。` };
});
skill('symDraw', 7, '补全轴对称图形', () => {
  const ax = 6, n = ri(3, 6), cells = []; for (let t = 0; t < 30 && cells.length < n; t++) { const c = [ri(2, ax - 1), ri(0, 5)]; if (!cells.some(q => q[0] === c[0] && q[1] === c[1])) cells.push(c); }
  const tgt = rc(cells), mirror = 2 * ax - 1 - tgt[0];
  return { pic: gridSVG(12, 6, { axis: ax, fill: cells, dots: [[tgt[0] + 0.5, tgt[1] + 0.5, '★']] }), q: `补全这个轴对称图形。带 ★ 的格子在对称轴左边第 ${ax - tgt[0]} 格，它的对称格在对称轴右边第 ⟦⟧ 格`, a: [ax - tgt[0]], explain: `对应点到对称轴的距离相等，左边第 ${ax - tgt[0]} 格，对称格在右边第 ${ax - tgt[0]} 格（第 ${mirror + 1} 列）。` };
});
const DIR7 = { 右: [1, 0], 左: [-1, 0], 上: [0, -1], 下: [0, 1] };
skill('transMove', 7, '图形的平移', () => {
  const shape = rc([[[0, 0], [1, 0], [0, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]]]);
  const d = rc(Object.keys(DIR7)), k = ri(3, 5), [dx, dy] = DIR7[d], ox = d === '左' ? 7 : d === '右' ? 1 : 5, oy = d === '上' ? 6 : d === '下' ? 0 : 3;
  const A = shape.map(([x, y]) => [ox + x, oy + y]), B = A.map(([x, y]) => [x + dx * k, y + dy * k]);
  const a = `向${d}平移 ${k} 格`, opts = uniq([a, `向${d}平移 ${k + 1} 格`, `向${d}平移 ${k - 1} 格`, `向${{ 右: '左', 左: '右', 上: '下', 下: '上' }[d]}平移 ${k} 格`]);
  return { type: 'choice', pic: gridSVG(14, 10, { fill: A, fill2: B }), q: '橙色图形怎样平移，就到了蓝色虚线的位置？', a, opts: shuffle(opts), explain: `找一个对应点数一数：每个点都向${d}移动了 ${k} 格。不要数两个图形之间的空格。` };
});
skill('areaCut', 7, '用平移求面积', () => {
  const w = ri(4, 8), hh = ri(2, 5);
  const pic = HK.svg(260, 150, g => { const s = 24, X = 20, Y = 20, r = hh * s / 2; for (let i = 0; i <= 10; i++) D.line(g, X + i * s - s, Y - 4, X + i * s - s, Y + hh * s + 4, { c: '#d9eef3', w: 1 }); D.path(g, `M${X} ${Y} L${X + w * s} ${Y} A${r} ${r} 0 0 0 ${X + w * s} ${Y + hh * s} L${X} ${Y + hh * s} A${r} ${r} 0 0 1 ${X} ${Y} Z`, { f: '#F6C9B6', c: '#c0392b', w: 2.5 }); D.text(g, X + w * s / 2, Y + hh * s + 18, `${w} cm`, { s: 14, c: '#555' }); D.text(g, X + w * s + 14, Y + hh * s / 2, `${hh} cm`, { s: 14, c: '#555', a: 'start' }); }, { width: 300 });
  return { pic, q: `左边凸出来的半圆和右边凹进去的半圆一样大。这个图形的面积是 ⟦⟧ cm²`, a: [w * hh], explain: `把左边凸出的部分剪下来，向右平移 ${w} 格，正好补上右边凹进去的部分，变成长 ${w} cm、宽 ${hh} cm 的长方形：${w} × ${hh} = ${w * hh}（cm²）。` };
});

/* ───────────── 第 8 单元 平均数与条形统计图 ───────────── */
skill('avgCalc', 8, '求平均数', () => {
  const n = ri(3, 6), av = ri(8, 95), xs = Array.from({ length: n }, () => av + ri(-6, 6)); xs[n - 1] = av * n - xs.slice(0, -1).reduce((a, b) => a + b, 0);
  if (xs[n - 1] <= 0) return SK.avgCalc.gen();
  return { q: `${xs.join('、')} 这 ${n} 个数的平均数是 ⟦⟧`, a: [av], explain: `先求总数，再除以个数：(${xs.join(' + ')}) ÷ ${n} = ${av * n} ÷ ${n} = ${av}。` };
});
skill('avgCompare', 8, '用平均数比较', () => {
  const m = ri(4, 6), f = m === 4 ? 5 : 4, am = ri(14, 22), af = am + rc([-2, -1, 1, 2, 3]);
  const mk = (n, av) => { const xs = Array.from({ length: n }, () => av + ri(-4, 4)); xs[n - 1] = av * n - xs.slice(0, -1).reduce((a, b) => a + b, 0); return xs; };
  const A = mk(m, am), B = mk(f, af); if (A.concat(B).some(x => x <= 0)) return SK.avgCompare.gen();
  const sA = am * m, sB = af * f, win = am > af ? '男生队' : '女生队';
  return { type: 'choice', q: `踢毽比赛：男生队 ${m} 人，分别踢了 ${A.join('、')} 个；女生队 ${f} 人，分别踢了 ${B.join('、')} 个。哪个队的成绩更好？`, a: win, opts: ['男生队', '女生队'],
    explain: `人数不同，不能比总数，要比平均数。男生队 ${sA} ÷ ${m} = ${am}（个），女生队 ${sB} ÷ ${f} = ${af}（个），${win}的平均成绩更好。${(sA > sB) !== (am > af) ? `（只比总数的话会以为${sA > sB ? '男' : '女'}生队好，这就错了。）` : ''}` };
});
skill('avgTotal', 8, '平均数的应用', () => {
  const v = ri(0, 2);
  if (v === 0) { const n = ri(3, 9), av = ri(12, 60); return { q: `${n} 个小组平均每组收集了 ${av} 个空瓶，一共收集了 ⟦⟧ 个。`, a: [n * av], explain: `总数 = 平均数 × 份数：${av} × ${n} = ${n * av}（个）。` }; }
  if (v === 1) { const av = ri(80, 95), a = ri(78, 99), b = ri(78, 99), c = ri(78, 99), d = av * 4 - a - b - c; if (d < 60 || d > 100) return SK.avgTotal.gen(); return { q: `小红四次测验的平均分是 ${av} 分，前三次是 ${a}、${b}、${c} 分，第四次是 ⟦⟧ 分。`, a: [d], explain: `四次总分 ${av} × 4 = ${av * 4}，减去前三次：${av * 4} − ${a} − ${b} − ${c} = ${d}（分）。` }; }
  const xs = HI.distinct(4, 10, 40), av = xs.reduce((a, b) => a + b, 0) / 4; if (!Number.isInteger(av)) return SK.avgTotal.gen(); const mx = Math.max(...xs);
  return { q: `${xs.join('、')} 的平均数是 ${av}。要使这几个数“同样多”，最多的 ${mx} 要移出 ⟦⟧ 给少的。`, a: [mx - av], explain: `移多补少：${mx} 比平均数 ${av} 多 ${mx - av}，移出 ${mx - av} 就和平均数一样多了。` };
});
tfSkill('avgTF', 8, '理解平均数', [['平均数一定是这组数中的某一个数。', false, '平均数是“移多补少”后的数，不一定在这组数里。'], ['平均数一定比最大的数小，比最小的数大（数不全相等时）。', true, '移多补少以后，平均数在最大和最小之间。'],
  ['小河平均水深 1.2 m，身高 1.4 m 的小明下河游泳一定没有危险。', false, '平均水深 1.2 m，有的地方可能比 1.4 m 深得多。'], ['一组数据中的一个数变大了，平均数也会变大。', true, '总数变大了，个数不变，平均数就变大。'],
  ['人数不同的两个队比成绩，比平均数比较公平。', true, '总数受人数影响，平均数不受影响。'], ['四年级一班同学的平均身高是 140 cm，那么每个同学都是 140 cm。', false, '平均身高代表整体水平，不是每个人的身高。'], ['平均数能反映一组数据的整体水平。', true, '这是平均数的作用。'], ['求平均数的方法：总数 ÷ 份数。', true, '先求总数，再除以份数。'],
  ['5 个数的平均数是 10，这 5 个数的和是 50。', true, '和 = 平均数 × 个数 = 10 × 5 = 50。'], ['小明 3 次跳绳的平均成绩是 120 下，他每次都跳了 120 下。', false, '平均成绩是 120 下，每次可能多一些，也可能少一些。'],
  ['一组数据里再加进一个比平均数大的数，平均数会变大。', true, '新加的数比平均数大，移多补少后，平均数会变大。'], ['一组数据里每个数都加 2，平均数也加 2。', true, '每个数都多 2，总数多了 2 × 个数，平均数也多 2。'],
  ['平均数可能是小数。', true, '例如 1、2 的平均数是 1.5。'], ['两个班比成绩，人数多的班总分高，成绩就一定好。', false, '人数不同，要比平均分。']]);
/** 复式条形统计图 */
function dbarSVG(cats, A, B, { per = 10, rows = 6, la = '城镇', lb = '农村', ca = '#C9A98A', cb = '#9FCF8A', title = '' } = {}) {
  const W = 420, H = 250, L = 46, Bt = 40, T = 46, R = 10, gw = (W - L - R) / cats.length, gh = (H - T - Bt) / rows;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="480" style="max-width:100%;height:auto;background:#FFFDF7;border-radius:12px"><text x="${W / 2}" y="16" font-size="14" text-anchor="middle" font-weight="700">${title}</text>`;
  s += `<rect x="${W - 150}" y="24" width="12" height="12" fill="${ca}"/><text x="${W - 134}" y="34" font-size="12">${la}</text><rect x="${W - 80}" y="24" width="12" height="12" fill="${cb}"/><text x="${W - 64}" y="34" font-size="12">${lb}</text>`;
  for (let j = 0; j <= rows; j++) { const y = H - Bt - j * gh; s += `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="${j ? '#D6DEE8' : '#2F2A33'}" stroke-width="${j ? 1 : 2}"/><text x="${L - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#555">${j * per}</text>`; }
  cats.forEach((c, i) => { const x = L + i * gw + gw * 0.18, w = gw * 0.3; [[A[i], ca, 0], [B[i], cb, 1]].forEach(([v, col, k]) => { const hh = v / per * gh; s += `<rect x="${x + k * w}" y="${H - Bt - hh}" width="${w}" height="${hh}" fill="${col}"/><text x="${x + k * w + w / 2}" y="${H - Bt - hh - 3}" font-size="10" text-anchor="middle">${v}</text>`; }); s += `<text x="${x + w}" y="${H - Bt + 16}" font-size="12" text-anchor="middle">${c}</text>`; });
  return s + '</svg>';
}
skill('dbarRead', 8, '读复式条形统计图', () => {
  const cats = rc([['一组', '二组', '三组', '四组'], ['1980', '1990', '2000', '2010', '2020'], ['一月', '二月', '三月', '四月']]), [la, lb] = rc([['男生', '女生'], ['城镇', '农村'], ['上衣', '裤子']]);
  const A = cats.map(() => ri(1, 11) * 5), B = cats.map(() => ri(1, 11) * 5), i = ri(0, cats.length - 1), pic = dbarSVG(cats, A, B, { per: 10, rows: 6, la, lb, title: '统计图' }), v = ri(0, 2);
  if (v === 0) return { pic, q: `${cats[i]}的${la}是 ⟦⟧`, a: [A[i]], explain: `找到${cats[i]}，看左边（${la}）那根直条上标的数：${A[i]}。` };
  if (v === 1) return { pic, q: `${cats[i]}的${la}和${lb}相差 ⟦⟧`, a: [Math.abs(A[i] - B[i])], explain: `${cats[i]}：${la} ${A[i]}，${lb} ${B[i]}，相差 ${Math.abs(A[i] - B[i])}。` };
  const tot = A.reduce((a, b) => a + b, 0); return { pic, q: `${la}一共是 ⟦⟧`, a: [tot], explain: `把${la}的直条都加起来：${A.join(' + ')} = ${tot}。` };
});

/* ───────────── 第 9 单元 数学广角——鸡兔同笼 ───────────── */
skill('chickRabbit', 9, '鸡兔同笼', () => {
  const hd = ri(6, 35), r = ri(1, hd - 1), c = hd - r, ft = 2 * c + 4 * r, v = ri(0, 1);
  return { q: `笼子里有若干只鸡和兔。从上面数，有 ${hd} 个头；从下面数，有 ${ft} 只脚。鸡有 ⟦⟧ 只，兔有 ⟦⟧ 只。`, a: [c, r],
    explain: v ? `假设全是鸡：${hd} × 2 = ${2 * hd}（只脚），比实际少 ${ft} − ${2 * hd} = ${ft - 2 * hd}（只）。一只兔比一只鸡多 2 只脚，兔有 ${ft - 2 * hd} ÷ 2 = ${r}（只），鸡有 ${hd} − ${r} = ${c}（只）。`
      : `抬脚法：让每只鸡抬起 1 只脚、每只兔抬起 2 只脚，脚就少了一半，还剩 ${ft / 2} 只；这时鸡 1 只脚、兔 2 只脚，${ft / 2} − ${hd} = ${r} 就是兔的只数，鸡有 ${c} 只。` };
});
skill('chickVar', 9, '鸡兔同笼的变式', () => {
  const v = ri(0, 2);
  if (v === 0) { const n = ri(6, 20), t = ri(1, n - 1), b = n - t, w = 2 * b + 3 * t; return { q: `自行车和三轮车共 ${n} 辆，一共有 ${w} 个轮子。自行车有 ⟦⟧ 辆，三轮车有 ⟦⟧ 辆。`, a: [b, t], explain: `假设全是自行车：${n} × 2 = ${2 * n}，少了 ${w - 2 * n} 个轮子；每辆三轮车多 1 个，三轮车 ${w - 2 * n} 辆，自行车 ${b} 辆。` }; }
  if (v === 1) { const n = ri(6, 20), x = ri(1, n - 1), y = n - x, m = 5 * x + 2 * y; return { q: `5 角和 2 角的硬币共 ${n} 枚，一共 ${m} 角。5 角的有 ⟦⟧ 枚，2 角的有 ⟦⟧ 枚。`, a: [x, y], explain: `假设全是 2 角：${n} × 2 = ${2 * n}（角），少了 ${m - 2 * n} 角；每枚 5 角比 2 角多 3 角，5 角的有 ${m - 2 * n} ÷ 3 = ${x}（枚），2 角的有 ${y} 枚。` }; }
  const n = ri(5, 12), bg = ri(1, n - 1), sm = n - bg, p = 6 * bg + 4 * sm; return { q: `${p} 个同学正好坐满 ${n} 条船，大船每条坐 6 人，小船每条坐 4 人。大船有 ⟦⟧ 条，小船有 ⟦⟧ 条。`, a: [bg, sm], explain: `假设全是小船：${n} × 4 = ${4 * n}（人），少了 ${p - 4 * n} 人；每条大船多坐 2 人，大船 ${(p - 4 * n) / 2} 条，小船 ${sm} 条。` };
});
