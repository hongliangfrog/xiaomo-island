'use strict';
/* ============ 人教版数学四年级上册：本领（出题器）· 第 1～3 单元 ============
   每个本领每次随机出题（数字合理、答案唯一）；tools/t_hi_sx.py 每个出 300 道自检。
   答案写法、判对规则见 js/math.js 的"四到六年级"一段。 */
const O4 = HI.ch4;
const PL = PLACEN;   // 个 十 百 千 万 十万 百万 千万 亿 十亿 百亿 千亿
const ULB = ['一', '十', '百', '千', '万', '十万', '百万', '千万', '亿', '十亿', '百亿', '千亿'];   // 计数单位

/* ───────────── 第 1 单元 大数的认识 ───────────── */
skill('bigPlace', 1, '数位和计数单位', () => {
  const v = ri(0, 3);
  if (v === 0) {   // 某个数字在哪一位上
    const len = ri(7, 10), ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
    if (ds[0] === 0) [ds[0], ds[1]] = [ds[1], ds[0]];
    const i = ri(0, len - 1), pos = len - 1 - i, d = ds[i], a = PL[pos] + '位';
    return { type: 'choice', q: `在 ${sep4(ds.join(''))} 里，数字 ${d} 在哪一位上？`, a, opts: O4(a, PL.slice(0, len).map(x => x + '位')),
      explain: `从右边起数：个位、十位、百位、千位、万位、十万位、百万位、千万位、亿位……数字 ${d} 是从右数第 ${pos + 1} 位，在${a}上。` };
  }
  if (v === 1) {   // 10 个 X 是 Y
    const i = ri(0, 10), a = ULB[i + 1];
    return { type: 'choice', q: `10 个${ULB[i]}是（ ）。`, a, opts: O4(a, ULB.filter((x, j) => Math.abs(j - i) <= 3)), explain: `相邻两个计数单位之间的进率是十：10 个${ULB[i]}是 1 个${a}。` };
  }
  if (v === 2) {   // 某位上的数字表示多少个什么
    const d = ri(1, 9), pos = ri(3, 11), a = ULB[pos];
    return { type: 'choice', q: `一个数的${PL[pos]}位上是 ${d}，表示 ${d} 个（ ）。`, a, opts: O4(a, ULB.filter((x, j) => Math.abs(j - pos) <= 3)), explain: `${PL[pos]}位上的计数单位是${a}，所以 ${d} 表示 ${d} 个${a}。` };
  }
  const k = ri(5, 9), big = Math.random() < 0.5;
  return big ? { q: `最大的 ${k} 位数是 ⟦⟧。`, a: ['9'.repeat(k)], explain: `每一位上都是 9，最大：${'9'.repeat(k)}。它再加 1，就是最小的 ${k + 1} 位数。` }
    : { q: `最小的 ${k} 位数是 ⟦⟧。`, a: ['1' + '0'.repeat(k - 1)], explain: `最高位是 1，其余各位都是 0：${'1' + '0'.repeat(k - 1)}。` };
});

skill('bigRead', 1, '读大数', () => {
  const n = bigN(ri(5, 12), true), a = cnNum(n), s = String(n), pool = [];
  if (a.includes('零')) pool.push(a.replace('零', ''));
  const m = a.match(/(万|亿)(?!零)./); if (m && !a.includes(m[1] + '零')) pool.push(a.replace(m[1], m[1] + '零'));
  for (let t = 0; t < 50 && pool.length < 6; t++) {
    const i = ri(0, s.length - 1), d = ri(i ? 0 : 1, 9);
    if (String(d) === s[i]) continue;
    const r = cnNum(Number(s.slice(0, i) + d + s.slice(i + 1)));
    if (r !== a && !pool.includes(r)) pool.push(r);
  }
  const lv = []; const t = s.padStart(Math.ceil(s.length / 4) * 4, ' ');
  for (let i = 0; i < t.length; i += 4) lv.push(t.slice(i, i + 4).trim());
  return { type: 'choice', q: `${sep4(n)} 读作：`, a, opts: O4(a, pool),
    explain: `先分级：${lv.join(' | ')}。从最高级读起，读完亿级、万级的数，要加上"亿"或"万"；每一级末尾的 0 都不读，其余数位上不管有几个连续的 0，都只读一个"零"。所以读作${a}。` };
});

skill('bigWrite', 1, '写大数', () => {
  const n = bigN(ri(5, 11), true);
  return { q: `${cnNum(n)}　写作：⟦⟧`, a: [String(n)], explain: `先看有几级，再从最高级写起；哪个数位上一个单位也没有，就在那个数位上写 0。${cnNum(n)}写作 ${sep4(n)}，写的时候不用空格，连着写：${n}。` };
});

skill('bigCmp', 1, '比较大小', () => {
  const v = ri(0, 2); let a, b, why;
  if (v === 0) { const l = ri(6, 10); a = bigN(l, false); b = bigN(l + 1, false); why = `${l + 1} 位数比 ${l} 位数大：位数多的数就大。`; }
  else if (v === 1) {
    const l = ri(7, 11), s = String(bigN(l, false)), i = ri(1, l - 1), t = s.split(''), d = (+t[i] + ri(1, 8)) % 10;
    t[i] = String(d); a = Number(s); b = Number(t.join(''));
    why = `两个数位数相同，从最高位比起。一直到${PL[l - 1 - i]}位才不一样：${s[i]} 和 ${d}，${+s[i] > d ? s[i] + ' 大' : d + ' 大'}。`;
  } else {
    const x = ri(12, 99) * rc([1, 10, 100]), A = x * 1e4, c = ri(0, 2); a = A; b = c === 0 ? A : c === 1 ? A + rc([1000, 10000, 100000]) : A - rc([1000, 10000, 100000]);
    return { type: 'choice', q: `比较大小：${x} 万 ○ ${sep4(b)}`, a: a > b ? '>' : a < b ? '<' : '=', opts: ['>', '<', '='], explain: `${x} 万 = ${sep4(A)}，再和 ${sep4(b)} 比较。` };
  }
  return { type: 'choice', q: `比较大小：${sep4(a)} ○ ${sep4(b)}`, a: a > b ? '>' : a < b ? '<' : '=', opts: ['>', '<', '='], explain: why };
});

skill('bigWan', 1, '改写成用"万""亿"作单位的数', () => {
  const v = ri(0, 3);
  if (v === 0) { const k = ri(12, 99999); return { q: `${sep4(k * 1e4)} = ⟦⟧ 万`, a: [k], explain: `${sep4(k * 1e4)} 的末尾有 4 个 0，去掉这 4 个 0，换成"万"：${k} 万。` }; }
  if (v === 1) { const k = ri(12, 9999); return { q: `${sep4(k * 1e8)} = ⟦⟧ 亿`, a: [k], explain: `末尾有 8 个 0，去掉这 8 个 0，换成"亿"：${k} 亿。` }; }
  if (v === 2) { const k = ri(12, 9999); return { q: `${k} 万 = ⟦⟧`, a: [k * 1e4], explain: `${k} 万就是 ${k} 个一万，在 ${k} 后面写 4 个 0：${k * 1e4}。` }; }
  const k = ri(2, 999); return { q: `${k} 亿 = ⟦⟧`, a: [k * 1e8], explain: `${k} 亿就是 ${k} 个一亿，在 ${k} 后面写 8 个 0：${k * 1e8}。` };
});

skill('bigApprox', 1, '求近似数', () => {
  const yi = Math.random() < 0.45, len = yi ? ri(9, 11) : ri(6, 8), n = bigN(len, false), U = yi ? 1e8 : 1e4;
  const q = Math.floor(n / U), r = Math.floor((n % U) / (U / 10)), val = r >= 5 ? q + 1 : q, nm = yi ? '亿' : '万', pn = yi ? '千万' : '千';
  return { q: `省略${nm}位后面的尾数：${sep4(n)} ≈ ⟦⟧ ${nm}`, a: [val],
    explain: `看${nm}位后面的第一位（${pn}位）：是 ${r}，${r >= 5 ? '大于或等于 5，要向前一位进 1' : '小于 5，直接舍去'}。所以 ${sep4(n)} ≈ ${val} ${nm}。` };
});

skill('calc9', 1, '用计算器找规律', () => {
  const base = rc([99, 999, 9999, 99999]), k = ri(2, 9), r = base * k, big = base + 1;
  return { q: `${base} × ${k} = ⟦⟧`, a: [r], explain: `${base} 比 ${big} 少 1，所以 ${base} × ${k} = ${big} × ${k} − ${k} = ${big * k} − ${k} = ${r}。` };
});

/* ───────────── 第 2 单元 公顷和平方千米 ───────────── */
skill('haConv', 2, '公顷和平方米', () => {
  const v = ri(0, 3);
  if (v === 0) { const k = ri(2, 90); return { q: `${k} 公顷 = ⟦⟧ 平方米`, a: [k * 1e4], explain: `1 公顷 = 10000 平方米，${k} 公顷就是 ${k} 个 10000 平方米：${k} × 10000 = ${k * 1e4}。` }; }
  if (v === 1) { const k = ri(2, 60); return { q: `${k * 1e4} 平方米 = ⟦⟧ 公顷`, a: [k], explain: `每 10000 平方米是 1 公顷。${k * 1e4} ÷ 10000 = ${k}。` }; }
  if (v === 2) { const m = ri(2, 9), s = m * 100; return { q: `一块正方形的地，边长 ${s} 米，它的面积是 ⟦⟧ 公顷。`, a: [m * m], explain: `边长 100 米的正方形，面积是 1 公顷。边长 ${s} 米：${s} × ${s} = ${s * s} 平方米 = ${m * m} 公顷。` }; }
  const m = ri(2, 9), n = ri(2, 9); return { q: `一块长方形的地，长 ${m * 100} 米，宽 ${n * 100} 米，面积是 ⟦⟧ 公顷。`, a: [m * n], explain: `${m * 100} × ${n * 100} = ${m * n * 1e4} 平方米，${m * n * 1e4} ÷ 10000 = ${m * n} 公顷。` };
});

skill('km2Conv', 2, '平方千米', () => {
  const v = ri(0, 3), k = ri(2, 60);
  if (v === 0) return { q: `${k} 平方千米 = ⟦⟧ 公顷`, a: [k * 100], explain: `1 平方千米 = 100 公顷，${k} 平方千米 = ${k} × 100 = ${k * 100} 公顷。` };
  if (v === 1) return { q: `${k * 100} 公顷 = ⟦⟧ 平方千米`, a: [k], explain: `100 公顷 = 1 平方千米，${k * 100} ÷ 100 = ${k}。` };
  if (v === 2) { const j = ri(2, 9); return { q: `${j} 平方千米 = ⟦⟧ 平方米`, a: [j * 1e6], explain: `1 平方千米 = 1000000 平方米（边长 1000 米的正方形：1000 × 1000），${j} 平方千米 = ${j * 1e6} 平方米。` }; }
  const j = ri(2, 12); return { q: `一个正方形，边长 ${j} 千米，面积是 ⟦⟧ 平方千米。`, a: [j * j], explain: `边长 1 千米的正方形是 1 平方千米。边长 ${j} 千米：${j} × ${j} = ${j * j} 平方千米。` };
});

const AREA_ITEMS = [['一张邮票的面积约 4', '平方厘米'], ['指甲盖的面积约 1', '平方厘米'], ['课桌面的面积约 27', '平方分米'], ['一本数学书封面的面积约 5', '平方分米'], ['教室地面的面积约 60', '平方米'],
  ['黑板的面积约 4', '平方米'], ['篮球场的面积约 420', '平方米'], ['"鸟巢"的占地面积约 20', '公顷'], ['天安门广场的面积约 44', '公顷'], ['一个公园的占地面积约 30', '公顷'], ['一块农田的面积约 2', '公顷'],
  ['我国陆地领土面积约 960 万', '平方千米'], ['一个县的面积约 1500', '平方千米'], ['一个湖的面积约 80', '平方千米'], ['一个省的面积约 16 万', '平方千米']];
skill('areaPick', 2, '选合适的面积单位', () => {
  const [t, a] = rc(AREA_ITEMS), U = ['平方厘米', '平方分米', '平方米', '公顷', '平方千米'];
  const opts = shuffle(U.filter(u => u === a || Math.abs(U.indexOf(u) - U.indexOf(a)) <= 2)).slice(0, 4);
  if (!opts.includes(a)) opts[0] = a;
  return { type: 'choice', q: `${t}（ ）。填上合适的面积单位。`, a, opts: shuffle(opts),
    explain: `想一想 1 ${a}有多大：${{ 平方厘米: '指甲盖那么大', 平方分米: '手掌那么大', 平方米: '边长 1 米的正方形，比课桌大得多', 公顷: '边长 100 米的正方形，约一个足球场的 1.4 倍', 平方千米: '边长 1 千米的正方形，比 2 个天安门广场还大一些' }[a]}。` };
});

/* ───────────── 第 3 单元 角的度量 ───────────── */
tfSkill('lineKind', 3, '线段、直线、射线和角', [
  ['线段有 2 个端点。', true, '线段有两个端点，长度可以量出来。'], ['射线有 2 个端点。', false, '射线只有 1 个端点，向一端无限延长。'],
  ['直线没有端点。', true, '直线向两端无限延长，没有端点。'], ['射线可以量出长度。', false, '射线可以无限延长，量不出长度。'],
  ['直线比射线长。', false, '直线和射线都可以无限延长，没法比长短。'], ['线段是直线的一部分。', true, '把直线截取一段，两端有端点，就是线段。'],
  ['从一点引出两条射线所组成的图形叫作角。', true, '这个点是角的顶点，两条射线是角的边。'], ['角的两条边是线段。', false, '角的两条边是射线。'],
  ['把角的两边画得长一些，这个角就变大了。', false, '角的大小看两边张开的大小，和边的长短无关。'], ['过一点可以画无数条直线。', true, '过一点可以画无数条直线。'],
  ['过两点只能画一条直线。', true, '经过两点只能画一条直线。'], ['在两点之间的所有连线中，线段最短。', true, '两点之间，线段最短。'],
  ['角通常用符号"∠"来表示。', true, '例如 ∠1、∠A。'], ['一条射线长 5 厘米。', false, '射线没有长度，不能量。'], ['角的顶点是两条射线共同的端点。', true, '从一点引出两条射线，这个点就是顶点。']]);

const KIND5 = ['锐角', '直角', '钝角', '平角', '周角'];
const kindOfDeg = d => d < 90 ? '锐角' : d === 90 ? '直角' : d < 180 ? '钝角' : d === 180 ? '平角' : '周角';
skill('angKind', 3, '锐角、直角、钝角、平角、周角', () => {
  const r = Math.random(), d = r < 0.3 ? rc([20, 30, 35, 40, 45, 50, 60, 65, 70, 75, 80, 85]) : r < 0.4 ? 90 : r < 0.7 ? rc([95, 100, 110, 120, 125, 130, 135, 140, 150, 160, 170]) : r < 0.85 ? 180 : 360;
  const k = kindOfDeg(d), ex = `${{ 锐角: '小于 90° 的角是锐角', 直角: '等于 90° 的角是直角', 钝角: '大于 90° 而小于 180° 的角是钝角', 平角: '等于 180° 的角是平角（两条边成一条直线）', 周角: '等于 360° 的角是周角（两条边重合，转了一整圈）' }[k]}。`;
  if (Math.random() < 0.45) return { type: 'choice', q: `${d}° 的角是（ ）。`, a: k, opts: O4(k, KIND5), explain: ex };
  const rot = ri(0, 30), pic = HK.svg(240, 150, s => D.angle(s, 120, 128, 96, rot, rot + (d === 360 ? 359.95 : d), { arc: 30, label: undefined, arcC: INK.red, c: INK.ink }), { width: 250 });
  return { type: 'choice', pic, q: '这是什么角？', a: k, opts: O4(k, KIND5), explain: ex };
});

skill('angRel', 3, '角之间的关系', () => {
  const v = ri(0, 5);
  if (v === 0) return { q: '1 周角 = ⟦⟧ 平角 = ⟦⟧ 直角', a: [2, 4], explain: '周角 360°，平角 180°，直角 90°。360 ÷ 180 = 2，360 ÷ 90 = 4。' };
  if (v === 1) { const k = ri(2, 4); return { q: `${k} 个直角合起来是 ⟦⟧°`, a: [90 * k], explain: `1 个直角是 90°，${k} 个直角是 90 × ${k} = ${90 * k}°。` }; }
  if (v === 2) return { q: '1 平角 = ⟦⟧°，1 周角 = ⟦⟧°', a: [180, 360], explain: '平角的两条边成一条直线，是 180°；周角是平角的 2 倍，是 360°。' };
  if (v === 3) { const d = rc([180, 270, 360]); return { q: `${d}° 的角是 ⟦⟧ 个直角`, a: [d / 90], explain: `${d} ÷ 90 = ${d / 90}。` }; }
  if (v === 4) { const k = ri(2, 4); return { q: `${k} 个平角合起来是 ⟦⟧°`, a: [180 * k], explain: `1 个平角是 180°，${k} 个平角是 180 × ${k} = ${180 * k}°。` }; }
  const [x, y, nx, ny] = rc([[360, 180, '周角', '平角'], [180, 90, '平角', '直角'], [360, 90, '周角', '直角']]);
  return { q: `1 个${nx}比 1 个${ny}多 ⟦⟧°`, a: [x - y], explain: `${nx}是 ${x}°，${ny}是 ${y}°，${x} − ${y} = ${x - y}°。` };
});

skill('angCalc', 3, '角的计算', () => {
  const v = ri(0, 4), five = (a, b) => ri(a / 5, b / 5) * 5;
  if (v === 0) { const x = rc([30, 45, 60, 90]), y = rc([30, 45, 60, 90]); return { q: `一副三角尺里有 30°、45°、60°、90° 的角。用 ${x}° 的角和 ${y}° 的角拼在一起，得到 ⟦⟧° 的角。`, a: [x + y], explain: `${x} + ${y} = ${x + y}。` }; }
  if (v === 1) { const a = five(20, 160); return { q: `∠1 = ${a}°，∠1 和 ∠2 拼成一个平角，∠2 = ⟦⟧°`, a: [180 - a], explain: `平角是 180°，∠2 = 180° − ${a}° = ${180 - a}°。` }; }
  if (v === 2) { const a = five(10, 80); return { q: `∠1 = ${a}°，∠1 和 ∠2 拼成一个直角，∠2 = ⟦⟧°`, a: [90 - a], explain: `直角是 90°，∠2 = 90° − ${a}° = ${90 - a}°。` }; }
  if (v === 3) { const a = five(20, 100), b = five(20, 160 - a); return { q: `∠1 = ${a}°，∠2 = ${b}°，∠1、∠2、∠3 拼成一个平角，∠3 = ⟦⟧°`, a: [180 - a - b], explain: `180° − ${a}° − ${b}° = ${180 - a - b}°。` }; }
  const a = five(40, 300); return { q: `∠1 = ${a}°，∠1 和 ∠2 拼成一个周角，∠2 = ⟦⟧°`, a: [360 - a], explain: `周角是 360°，∠2 = 360° − ${a}° = ${360 - a}°。` };
});

skill('angRead', 3, '用量角器读角', () => {
  const d = ri(4, 32) * 5, left = Math.random() < 0.5, th = left ? 180 - d : d;
  const pic = HK.svg(300, 168, s => {
    D.protractor(s, 150, 150, 112);
    const rad = th * Math.PI / 180, L = 138;
    D.line(s, 150, 150, 150 + (left ? -L : L), 150, { c: INK.ink, w: 3 });
    D.line(s, 150, 150, 150 + Math.cos(rad) * L, 150 - Math.sin(rad) * L, { c: INK.red, w: 3 });
  }, { width: 440 });
  return { pic, q: `量角器的中心和角的顶点重合，一条边在 0° 刻度线上。这个角是 ⟦⟧°`, a: [d],
    explain: `一条边对着${left ? '左边' : '右边'}的 0° 刻度线，就读${left ? '里圈（左边是 0°）' : '外圈（右边是 0°）'}的刻度。另一条边正好对着 ${d}°。` };
});
