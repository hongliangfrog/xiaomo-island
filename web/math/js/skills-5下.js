'use strict';
/* ============ 人教版数学五年级下册：本领（出题器）· 第 1～3 单元（观察物体（三）、因数和倍数、长方体和正方体） ============ */
const V5D = { front: '前面', left: '左面', top: '上面' };
/* factors、isPrime、lcmN、fstr、mstr、FS、KF 在 hi-kit.js（六年级也要用） */

/* ───────────── 第 1 单元 观察物体（三） ───────────── */
const vkey = c => ['front', 'left', 'top'].map(k => NEWED.key(NEWED.views(c)[k])).join('|');
const v3pic = v => `<div class="row" style="gap:22px;justify-content:center;align-items:flex-end">${['front', 'left', 'top'].map(k => `<div style="text-align:center">${NEWED.grid(v[k], 22)}<div style="font-size:16px">从${V5D[k]}看</div></div>`).join('')}</div>`;
skill('view3', 1, '根据三个方向看到的图形找几何体', () => {
  const b = NEWED.build(), K = vkey(b.cells), others = [];
  for (let t = 0; t < 80 && others.length < 2; t++) { const o = NEWED.build().cells, k2 = vkey(o); if (k2 !== K && !others.some(x => vkey(x) === k2)) others.push(o); }
  return { type: 'choice', pic: v3pic(b.v), q: '上面是从三个方向观察同一个几何体看到的图形。是下面哪个几何体？', a: NEWED.cubes(b.cells, 18), opts: shuffle([b.cells, ...others]).map(c => NEWED.cubes(c, 18)),
    explain: '先根据从前面看到的图形，想好有几列、每列有几层；再看从左面看到的，确定前后有几排；最后用从上面看到的图形检查每个位置有没有方块。' };
});
skill('viewSame', 1, '从同一个方向看，形状相同吗', () => {
  const d = rc(['front', 'left', 'top']), b = NEWED.build(), k0 = NEWED.key(b.v[d]); let same = null, diff = [];
  for (let t = 0; t < 200 && (!same || diff.length < 2); t++) { const o = NEWED.build(); if (vkey(o.cells) === vkey(b.cells)) continue; const k = NEWED.key(o.v[d]); if (k === k0 && !same) same = o.cells; else if (k !== k0 && diff.length < 2 && !diff.some(x => NEWED.key(NEWED.views(x)[d]) === k)) diff.push(o.cells); }
  if (!same || diff.length < 2) return SK.viewSame.gen();
  return { type: 'choice', pic: NEWED.cubes(b.cells, 22), q: `下面哪个几何体，从<b>${V5D[d]}</b>看到的图形和上面这个几何体相同？`, a: NEWED.cubes(same, 16), opts: shuffle([same, ...diff]).map(c => NEWED.cubes(c, 16)),
    explain: `不同的几何体，从同一个方向看，看到的图形可能相同。想象自己站在${V5D[d]}，只看每一列（或每一排）最高有几层。` };
});
skill('viewMin', 1, '最少用几个小正方体', () => {
  const cols = ri(2, 4), hs = Array.from({ length: cols }, () => ri(1, 3)), v = ri(0, 1);
  const front = []; hs.forEach((hh, x) => { for (let z = 0; z < hh; z++) front.push([x, z]); });
  const tot = hs.reduce((a, b) => a + b, 0);
  if (v === 0) return { pic: `<div style="text-align:center">${NEWED.grid(front, 24)}<div style="font-size:16px">从前面看</div></div>`, q: '用同样的小正方体摆一个几何体，从前面看是上面的图形。最少要用 ⟦⟧ 个小正方体。', a: [tot], explain: `从前面看，每一列最高有几层，这一列至少就要摆几个：${hs.join(' + ')} = ${tot}（个）。后面还可以藏着别的小正方体，所以说“最少”。` };
  const rows = ri(2, 3), max = hs.reduce((a, b) => a + b, 0) * rows;
  return { pic: `<div class="row" style="gap:22px;justify-content:center;align-items:flex-end"><div style="text-align:center">${NEWED.grid(front, 22)}<div style="font-size:16px">从前面看</div></div><div style="text-align:center">${NEWED.grid(Array.from({ length: cols * rows }, (_, k) => [k % cols, Math.floor(k / cols)]), 22)}<div style="font-size:16px">从上面看</div></div></div>`,
    q: `从前面看和从上面看分别是上面的图形。这个几何体最多用 ⟦⟧ 个小正方体。`, a: [max], explain: `从上面看有 ${rows} 排、每排 ${cols} 个位置，每个位置最多摆到这一列从前面看的高度：(${hs.join(' + ')}) × ${rows} = ${max}（个）。` };
});

/* ───────────── 第 2 单元 因数和倍数 ───────────── */
skill('factorIs', 2, '因数和倍数的意义', () => {
  const b = ri(2, 15), k = ri(2, 12), a = b * k, yes = Math.random() < 0.55, A = yes ? a : a + ri(1, b - 1), v = ri(0, 1);
  const q = v ? `${b} 是 ${A} 的因数吗？` : `${A} 是 ${b} 的倍数吗？`;
  return { type: 'choice', q, a: yes ? '是' : '不是', opts: ['是', '不是'], explain: yes ? `${A} ÷ ${b} = ${A / b}，商是整数，没有余数，所以 ${b} 是 ${A} 的因数，${A} 是 ${b} 的倍数。` : `${A} ÷ ${b} = ${Math.floor(A / b)}……${A % b}，有余数，所以不是。` };
});
skill('factorCount', 2, '找一个数的因数', () => {
  const n = rc([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 72, 80, 84, 90, 96, 100]), f = factors(n), v = ri(0, 1);
  const pairs = f.filter(x => x * x <= n).map(x => `${x} × ${n / x}`).join('，');
  if (v === 0) return { q: `${n} 一共有 ⟦⟧ 个因数。`, a: [f.length], explain: `一对一对地找：${pairs}。${n} 的因数有 ${f.join('，')}，一共 ${f.length} 个。` };
  const x = rc(f.slice(1, -1).length ? f.slice(1, -1) : f), no = [...Array(n).keys()].map(i => i + 1).filter(i => n % i && i < n), opts = shuffle([x, ...shuffle(no).slice(0, 3)]);
  return { type: 'choice', q: `下面哪个数是 ${n} 的因数？`, a: String(x), opts: opts.map(String), explain: `${n} ÷ ${x} = ${n / x}，没有余数。${n} 的因数有：${f.join('，')}。` };
});
skill('multipleFind', 2, '找一个数的倍数', () => {
  const k = ri(2, 15), v = ri(0, 2);
  if (v === 0) { const m = ri(3, 9); return { q: `${k} 的第 ${m} 个倍数（从小到大数）是 ⟦⟧。`, a: [k * m], explain: `${k} 的倍数：${k} × 1 = ${k}，${k} × 2 = ${k * 2}，……第 ${m} 个是 ${k} × ${m} = ${k * m}。` }; }
  if (v === 1) { const lim = ri(4, 12) * k + ri(0, k - 1); return { q: `${lim} 以内（包括 ${lim}）${k} 的倍数有 ⟦⟧ 个。`, a: [Math.floor(lim / k)], explain: `${lim} ÷ ${k} = ${Math.floor(lim / k)}……${lim % k}，所以 ${k} × 1 到 ${k} × ${Math.floor(lim / k)} 都不超过 ${lim}，有 ${Math.floor(lim / k)} 个。` }; }
  const x = k * ri(2, 12), no = []; for (let t = 0; no.length < 3 && t < 100; t++) { const y = x + ri(-k * 2, k * 2); if (y > 0 && y % k && !no.includes(y)) no.push(y); }
  return { type: 'choice', q: `下面哪个数是 ${k} 的倍数？`, a: String(x), opts: shuffle([x, ...no]).map(String), explain: `${x} ÷ ${k} = ${x / k}，没有余数，${x} 是 ${k} 的倍数。` };
});
skill('factorMinMax', 2, '最小因数、最大因数和最小倍数', () => {
  const n = ri(6, 99), v = ri(0, 2);
  if (v === 0) return { q: `${n} 的最小因数是 ⟦⟧，最大因数是 ⟦⟧。`, a: [1, n], explain: `一个数的最小因数是 1，最大因数是它本身：1 和 ${n}。` };
  if (v === 1) return { q: `${n} 的最小倍数是 ⟦⟧。`, a: [n], explain: `一个数的最小倍数是它本身，没有最大的倍数：${n}。` };
  return { type: 'choice', q: `${n} 的倍数有多少个？`, a: '无数个', opts: ['无数个', `${n} 个`, `${factors(n).length} 个`].filter((x, i, a) => a.indexOf(x) === i), explain: `一个数的倍数的个数是无限的：${n}，${n * 2}，${n * 3}，……一直写不完。因数的个数才是有限的。` };
});
skill('mult25', 2, '2、5 的倍数的特征', () => {
  const v = ri(0, 2), want = [[2, '2 的倍数', x => x % 2 === 0], [5, '5 的倍数', x => x % 5 === 0], [10, '既是 2 的倍数又是 5 的倍数', x => x % 10 === 0]][v];
  let a; do { a = ri(10, 999); } while (!want[2](a));
  const pool = []; for (let t = 0; pool.length < 3 && t < 200; t++) { const x = ri(10, 999); if (!want[2](x) && !pool.includes(x) && (v < 2 || x % 2 === 0 || x % 5 === 0)) pool.push(x); }
  return { type: 'choice', q: `下面哪个数是${want[1]}？`, a: String(a), opts: shuffle([a, ...pool]).map(String), explain: ['个位上是 0，2，4，6 或 8 的数，都是 2 的倍数。', '个位上是 0 或 5 的数，都是 5 的倍数。', '个位上是 0 的数，既是 2 的倍数，又是 5 的倍数。'][v] + `${a} 的个位是 ${a % 10}。` };
});
skill('mult3', 2, '3 的倍数的特征', () => {
  const v = ri(0, 1);
  if (v === 0) { let a; do { a = ri(100, 9999); } while (a % 3); const no = []; while (no.length < 3) { const x = ri(100, 9999); if (x % 3 && !no.includes(x)) no.push(x); } const s = String(a).split('').join(' + ');
    return { type: 'choice', q: '下面哪个数是 3 的倍数？', a: String(a), opts: shuffle([a, ...no]).map(String), explain: `一个数各位上的数的和是 3 的倍数，这个数就是 3 的倍数：${s} = ${String(a).split('').reduce((t, c) => t + +c, 0)}。` }; }
  const d1 = ri(1, 9), d3 = ri(0, 9), s0 = d1 + d3, m = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find(x => (s0 + x) % 3 === 0);
  return { q: `${d1}□${d3} 是 3 的倍数，□里最小可以填 ⟦⟧。`, a: [m], explain: `${d1} + ${d3} = ${s0}，再加上□里的数要是 3 的倍数：${s0} + ${m} = ${s0 + m}。所以最小填 ${m}（还可以填 ${m + 3}${m + 6 <= 9 ? '、' + (m + 6) : ''}${m + 9 <= 9 ? '、' + (m + 9) : ''}）。` };
});
skill('oddEven', 2, '奇数和偶数', () => {
  const n = ri(0, 9999), v = ri(0, 1);
  if (v === 0) return { type: 'choice', q: `${n} 是奇数还是偶数？`, a: n % 2 ? '奇数' : '偶数', opts: ['奇数', '偶数'], explain: `看个位：${n} 的个位是 ${n % 10}，${n % 2 ? '不是 2 的倍数，是奇数' : '是 2 的倍数，是偶数'}。${n === 0 ? '0 也是偶数。' : ''}` };
  const k = ri(2, 9), odd = Math.random() < 0.5, st = odd ? 2 * ri(5, 40) + 1 : 2 * ri(5, 40);
  return { q: `${k} 个连续的${odd ? '奇' : '偶'}数，最小的是 ${st}，最大的是 ⟦⟧。`, a: [st + 2 * (k - 1)], explain: `相邻的两个${odd ? '奇' : '偶'}数相差 2：${st} + 2 × ${k - 1} = ${st + 2 * (k - 1)}。` };
});
skill('primeComp', 2, '质数和合数', () => {
  const n = rc([1, 2, ri(3, 99), ri(3, 99), ri(3, 99), rc([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]), rc([9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93])]);
  const a = n === 1 ? '既不是质数也不是合数' : isPrime(n) ? '质数' : '合数', f = factors(n);
  return { type: 'choice', q: `${n} 是质数还是合数？`, a, opts: ['质数', '合数', '既不是质数也不是合数'], explain: n === 1 ? '1 只有一个因数，它既不是质数，也不是合数。' : isPrime(n) ? `${n} 只有 1 和它本身两个因数，是质数。` : `${n} 的因数有 ${f.join('，')}，除了 1 和它本身还有别的因数，是合数。` };
});
skill('primeCount', 2, '找质数', () => {
  const lo = ri(1, 8) * 10, hi = lo + rc([10, 20]), ps = []; for (let i = lo + 1; i <= hi; i++) if (isPrime(i)) ps.push(i);
  if (!ps.length) return SK.primeCount.gen();
  return { q: `${lo} 到 ${hi} 之间（不含 ${lo}）有 ⟦⟧ 个质数。`, a: [ps.length], explain: `先划去 2、3、5、7 的倍数，剩下的就是质数：${ps.join('，')}，一共 ${ps.length} 个。` };
});
skill('oddEvenSum', 2, '和的奇偶性', () => {
  const v = ri(0, 2);
  if (v === 0) { const [k, a, b] = rc([['奇数 + 偶数', 1, 0], ['奇数 + 奇数', 1, 1], ['偶数 + 偶数', 0, 0], ['偶数 − 奇数', 0, 1], ['奇数 − 偶数', 1, 0], ['奇数 − 奇数', 1, 1]]); const r = (a + b) % 2 ? '奇数' : '偶数', x = 2 * ri(10, 60) + (k.startsWith('奇') ? 1 : 0), y = 2 * ri(1, 9) + (k.endsWith('奇数') ? 1 : 0);
    return { type: 'choice', q: `${k} 的结果是奇数还是偶数？`, a: r, opts: ['奇数', '偶数'], explain: `奇数除以 2 余 1，偶数除以 2 没有余数。${k} = ${r}。比如 ${x} ${k.includes('+') ? '+' : '−'} ${y} = ${k.includes('+') ? x + y : x - y}。` }; }
  if (v === 1) { const nums = Array.from({ length: ri(3, 6) }, () => ri(10, 99)), s = nums.reduce((a, b) => a + b, 0), odd = nums.filter(x => x % 2).length;
    return { type: 'choice', q: `不计算，判断 ${nums.join(' + ')} 的和是奇数还是偶数。`, a: s % 2 ? '奇数' : '偶数', opts: ['奇数', '偶数'], explain: `看有几个奇数：有 ${odd} 个奇数。偶数个奇数相加得偶数，奇数个奇数相加得奇数，加上偶数不改变奇偶。所以和是${s % 2 ? '奇数' : '偶数'}。` }; }
  const n = ri(3, 12), r = n % 2 ? '奇数' : '偶数';
  return { type: 'choice', q: `${n} 个奇数相加，和是奇数还是偶数？`, a: r, opts: ['奇数', '偶数'], explain: `两个奇数相加是偶数。${n} 个奇数，${n % 2 ? '配成对还多出一个，和是奇数' : '正好两两配对，和是偶数'}。` };
});

/* ───────────── 第 3 单元 长方体和正方体 ───────────── */
const U5x = () => rc(['cm', 'dm', 'm']);
/** 长方体示意图（标上长宽高） */
function boxSVG(l, w, hh, { u = '', cube = false } = {}) {
  return HK.svg(260, 170, g => { const k = Math.min(16, 150 / (l + w * 0.36), 110 / (hh + w * 0.36)), b = D.box3d(g, 40, 150 - hh * k - 10, l, w, hh, { s: k, f: cube ? '#FFE1C4' : '#DCEBFA', top: cube ? '#FFF0DF' : '#EEF5FC', side: cube ? '#F6C89A' : '#BFD8F0' }), P = b.pts;
    D.text(g, (P.A[0] + P.B[0]) / 2, P.A[1] + 14, `${l}${u}`, { s: 14, w: 700 }); D.text(g, (P.B[0] + P.G[0]) / 2 + 12, (P.B[1] + P.G[1]) / 2 + 8, `${w}${u}`, { s: 14, w: 700, a: 'start' }); D.text(g, P.A[0] - 6, (P.A[1] + P.D[1]) / 2, `${hh}${u}`, { s: 14, w: 700, a: 'end' }); }, { width: 260 });
}
skill('cuboidParts', 3, '长方体和正方体的特征', () => {
  const items = [['长方体有（ ）个面。', '6', ['6', '8', '12']], ['长方体有（ ）条棱。', '12', ['12', '8', '6']], ['长方体有（ ）个顶点。', '8', ['8', '6', '12']], ['长方体相对的面（ ）。', '完全相同', ['完全相同', '都是正方形', '不一定相同']],
    ['长方体相对的棱的长度（ ）。', '相等', ['相等', '不相等', '不一定相等']], ['长方体的 12 条棱可以分成（ ）组。', '3', ['3', '4', '6']], ['正方体的 6 个面（ ）。', '完全相同', ['完全相同', '只有相对的相同', '都不同']],
    ['正方体的 12 条棱（ ）。', '长度都相等', ['长度都相等', '分成 3 组', '有长有短']], ['正方体是（ ）都相等的长方体。', '长、宽、高', ['长、宽、高', '长和宽', '宽和高']], ['相交于同一顶点的三条棱的长度，叫作长方体的（ ）。', '长、宽、高', ['长、宽、高', '棱长', '周长']],
    ['长方体中，最多可以有（ ）个面是正方形。', '2', ['2', '4', '6']], ['长方体中，如果有两个相对的面是正方形，其余 4 个面（ ）。', '完全相同', ['完全相同', '也是正方形', '都不同']], ['一个长方体，从一个顶点出发的棱有（ ）条。', '3', ['3', '2', '4']]];
  const [q, a, o] = rc(items); return { type: 'choice', q, a, opts: shuffle(o), explain: '长方体有 6 个面（相对的面完全相同）、12 条棱（相对的棱长度相等，分成 3 组）、8 个顶点。正方体是长、宽、高都相等的长方体，6 个面完全相同，12 条棱长度都相等。' };
});
skill('cuboidEdge', 3, '棱长总和', () => {
  const u = U5x(), v = ri(0, 2), l = ri(4, 20), w = ri(2, l - 1), hh = ri(2, 15);
  if (v === 0) return { pic: boxSVG(l, w, hh, { u }), q: `这个长方体的棱长总和是 ⟦⟧ ${u}。`, a: [(l + w + hh) * 4], explain: `长方体有 4 条长、4 条宽、4 条高：(${l} + ${w} + ${hh}) × 4 = ${(l + w + hh) * 4}（${u}）。` };
  if (v === 1) { const a = ri(2, 25); return { q: `一个正方体的棱长是 ${a} ${u}，它的棱长总和是 ⟦⟧ ${u}。`, a: [a * 12], explain: `正方体 12 条棱都相等：${a} × 12 = ${a * 12}（${u}）。` }; }
  return { q: `用一根 ${(l + w + hh) * 4} ${u} 长的铁丝做一个长 ${l} ${u}、宽 ${w} ${u} 的长方体框架，高是 ⟦⟧ ${u}。`, a: [hh], explain: `长 + 宽 + 高 = ${(l + w + hh) * 4} ÷ 4 = ${l + w + hh}（${u}），高 = ${l + w + hh} − ${l} − ${w} = ${hh}（${u}）。` };
});
skill('surfCuboid', 3, '长方体的表面积', () => {
  const u = U5x(), l = ri(3, 15), w = ri(2, 10), hh = ri(2, 12), S = 2 * (l * w + l * hh + w * hh), v = ri(0, 1);
  if (v === 0) return { pic: boxSVG(l, w, hh, { u }), q: `这个长方体的表面积是 ⟦⟧ ${u}²。`, a: [S], explain: `相对的面面积相等：(${l} × ${w} + ${l} × ${hh} + ${w} × ${hh}) × 2 = (${l * w} + ${l * hh} + ${w * hh}) × 2 = ${S}（${u}²）。` };
  const f = rc([['上', l * w, `${l} × ${w}`], ['前', l * hh, `${l} × ${hh}`], ['左', w * hh, `${w} × ${hh}`]]);
  return { pic: boxSVG(l, w, hh, { u }), q: `这个长方体${f[0]}面的面积是 ⟦⟧ ${u}²。`, a: [f[1]], explain: `${f[0]}面的长和宽是 ${f[2].replace(' × ', ' 和 ')}：${f[2]} = ${f[1]}（${u}²）。` };
});
skill('surfCube', 3, '正方体的表面积', () => {
  const u = U5x(), a = ri(2, 20), v = ri(0, 1);
  if (v === 0) return { pic: boxSVG(a, a, a, { u, cube: true }), q: `这个正方体的表面积是 ⟦⟧ ${u}²。`, a: [6 * a * a], explain: `正方体 6 个面都相同：${a} × ${a} × 6 = ${6 * a * a}（${u}²）。` };
  return { q: `一个正方体的表面积是 ${6 * a * a} ${u}²，它的一个面的面积是 ⟦⟧ ${u}²。`, a: [a * a], explain: `6 个面面积相等：${6 * a * a} ÷ 6 = ${a * a}（${u}²）。所以棱长是 ${a} ${u}。` };
});
skill('surfOpen', 3, '表面积的实际问题', () => {
  const v = ri(0, 2), l = ri(4, 12), w = ri(3, 8), hh = ri(3, 10);
  if (v === 0) { const S = l * w + 2 * (l * hh + w * hh); return { q: `做一个长 ${l} dm、宽 ${w} dm、高 ${hh} dm 的无盖玻璃鱼缸，至少需要玻璃 ⟦⟧ dm²。`, a: [S], explain: `鱼缸没有上面：下面 ${l} × ${w} = ${l * w}，前后 ${l} × ${hh} × 2 = ${l * hh * 2}，左右 ${w} × ${hh} × 2 = ${w * hh * 2}，合起来 ${S}（dm²）。` }; }
  if (v === 1) { const S = 2 * (l * hh + w * hh); return { q: `一个长方体通风管，长 ${hh} dm，横截面是长 ${l} dm、宽 ${w} dm 的长方形。做这样一节通风管（两头不封口）至少要铁皮 ⟦⟧ dm²。`, a: [S], explain: `通风管两头空着，只有 4 个面：(${l} + ${w}) × 2 × ${hh} = ${S}（dm²）。` }; }
  const a = ri(2, 8), n = rc([2, 3]), S0 = 6 * a * a, S1 = (4 * n + 2) * a * a;
  return { q: `把 ${n} 个棱长 ${a} cm 的正方体拼成一个长方体，表面积是 ⟦⟧ cm²。`, a: [S1], explain: `拼成的长方体长 ${a * n} cm、宽 ${a} cm、高 ${a} cm：(${a * n} × ${a} + ${a * n} × ${a} + ${a} × ${a}) × 2 = ${S1}（cm²）。也可以想：${n} 个正方体共 ${S0 * n} cm²，每拼一处少 2 个面，${S0 * n} − ${2 * (n - 1)} × ${a * a} = ${S1}。` };
});
skill('volCuboid', 3, '长方体的体积', () => {
  const u = U5x(), l = ri(2, 15), w = ri(2, 10), hh = ri(2, 12), V = l * w * hh, v = ri(0, 2);
  if (v === 0) return { pic: boxSVG(l, w, hh, { u }), q: `这个长方体的体积是 ⟦⟧ ${u}³。`, a: [V], explain: `长方体的体积 = 长 × 宽 × 高：V = abh = ${l} × ${w} × ${hh} = ${V}（${u}³）。` };
  if (v === 1) return { q: `一个长方体的体积是 ${V} ${u}³，长 ${l} ${u}，宽 ${w} ${u}，高是 ⟦⟧ ${u}。`, a: [hh], explain: `高 = 体积 ÷ (长 × 宽) = ${V} ÷ ${l * w} = ${hh}（${u}）。` };
  return { q: `一个长方体的底面积是 ${l * w} ${u}²，高 ${hh} ${u}，体积是 ⟦⟧ ${u}³。`, a: [V], explain: `长方体的体积 = 底面积 × 高：V = Sh = ${l * w} × ${hh} = ${V}（${u}³）。` };
});
skill('volCube', 3, '正方体的体积', () => {
  const u = U5x(), a = ri(2, 12), v = ri(0, 1);
  if (v === 0) return { pic: boxSVG(a, a, a, { u, cube: true }), q: `这个正方体的体积是 ⟦⟧ ${u}³。`, a: [a ** 3], explain: `正方体的体积 = 棱长 × 棱长 × 棱长：V = a³ = ${a} × ${a} × ${a} = ${a ** 3}（${u}³）。a³ 读作“a 的立方”。` };
  const n = rc([2, 3]); return { q: `一个正方体的棱长扩大到原来的 ${n} 倍，体积扩大到原来的 ⟦⟧ 倍。`, a: [n ** 3], explain: `棱长、棱长、棱长都乘 ${n}：${n} × ${n} × ${n} = ${n ** 3}（倍）。比如棱长 1 → ${n}，体积 1 → ${n ** 3}。` };
});
skill('volUnit', 3, '体积单位和容积单位的换算', () => {
  const v = ri(0, 5), x = rc([ri(2, 9), fx(ri(11, 99) / 10, 1), fx(ri(101, 999) / 100, 2)]), xs = ds(x);
  const T = [['m³', 'dm³', 1000], ['dm³', 'cm³', 1000], ['L', 'mL', 1000], ['dm³', 'L', 1], ['cm³', 'mL', 1], ['m³', 'L', 1000]][v];
  if (Math.random() < 0.5) return { q: `${xs} ${T[0]} = ⟦⟧ ${T[1]}`, a: [ds(dmul(x, T[2]))], explain: T[2] === 1 ? `1 ${T[0]} = 1 ${T[1]}，所以 ${xs} ${T[0]} = ${xs} ${T[1]}。` : `1 ${T[0]} = ${T[2]} ${T[1]}，大单位换成小单位乘进率：${xs} × ${T[2]} = ${ds(dmul(x, T[2]))}。` };
  const big = ri(1, 99) * 10 * rc([1, 10, 100]); if (T[2] === 1) return SK.volUnit.gen();
  return { q: `${big} ${T[1]} = ⟦⟧ ${T[0]}`, a: [ds(big / T[2])], explain: `1 ${T[0]} = ${T[2]} ${T[1]}，小单位换成大单位除以进率：${big} ÷ ${T[2]} = ${ds(big / T[2])}。` };
});
skill('capacity', 3, '容积', () => {
  const l = ri(3, 12), w = ri(2, 8), hh = ri(2, 10), V = l * w * hh, v = ri(0, 1);
  if (v === 0) return { q: `一个长方体油箱，从里面量长 ${l} dm、宽 ${w} dm、高 ${hh} dm，可以装油 ⟦⟧ L。`, a: [V], explain: `容积 = ${l} × ${w} × ${hh} = ${V}（dm³），1 dm³ = 1 L，可以装 ${V} L。` };
  const c = ri(5, 30) * 10, k = ri(2, 6) * 2; return { q: `一个长方体鱼缸，从里面量长 ${c} cm、宽 ${k * 10} cm，水深 ${hh * 2} cm。鱼缸里有水 ⟦⟧ L。`, a: [ds(c * k * 10 * hh * 2 / 1000)], explain: `水的体积 = ${c} × ${k * 10} × ${hh * 2} = ${c * k * 10 * hh * 2}（cm³），1000 cm³ = 1 L：${ds(c * k * 10 * hh * 2 / 1000)} L。` };
});
skill('volIrreg', 3, '不规则物体的体积（排水法）', () => {
  const v = ri(0, 1);
  if (v === 0) { const w0 = ri(20, 40) * 10, s = ri(5, 25) * 10; return { q: `量杯里原来有 ${w0} mL 水，放入一个土豆后（完全浸没），水面升到 ${w0 + s} mL。土豆的体积是 ⟦⟧ cm³。`, a: [s], explain: `上升的那部分水的体积就是土豆的体积：${w0 + s} − ${w0} = ${s}（mL），1 mL = 1 cm³，所以是 ${s} cm³。` }; }
  const l = ri(2, 6) * 5, w = ri(2, 4) * 5, up = ri(1, 6); return { q: `一个长方体玻璃缸，从里面量长 ${l} cm、宽 ${w} cm。放入一块石头（完全浸没）后，水面上升了 ${up} cm。石头的体积是 ⟦⟧ cm³。`, a: [l * w * up], explain: `石头的体积 = 上升的水的体积 = ${l} × ${w} × ${up} = ${l * w * up}（cm³）。` };
});
skill('cubeNet5', 3, '正方体的展开图', () => {
  const good = Math.random() < 0.55, rows = good ? rc(NEWED.NETS) : rc(NEWED.BAD), t = ri(0, 3), R = r => t & 1 ? r.map(s => [...s].reverse().join('')) : r, rr = t & 2 ? R(rows).slice().reverse() : R(rows);
  return { type: 'choice', pic: NEWED.net(rr, 24), q: '这个图形能折成一个正方体吗？', a: good ? '能' : '不能', opts: ['能', '不能'], explain: good ? '想象把中间的一个面当作底，其他的面依次折起来，没有重叠，正好围成正方体。' : '折起来会有两个面重叠，或者有一面空着，不能围成正方体。“一”字连着 4 个以上、“田”字形的，都不能折成正方体。' };
});
