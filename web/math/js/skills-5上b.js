'use strict';
/* ============ 人教版数学五年级上册：本领（出题器）· 第 5～7 单元 ============
   方程的答案都由"先定解、再造方程"得到，保证有唯一的解。 */

/* ───────────── 第 5 单元 简易方程 ───────────── */
skill('letterExpr', 5, '用字母表示数', () => {
  const v = ri(0, 4), k = ri(2, 40);
  if (v === 0) return { type: 'choice', q: `小红今年 a 岁，爸爸比她大 ${k} 岁。爸爸今年（ ）岁。`, a: `a + ${k}`, opts: shuffle([`a + ${k}`, `a − ${k}`, `${k}a`, `${k} − a`]), explain: `爸爸比小红大 ${k} 岁，用小红的年龄加 ${k}：a + ${k}。` };
  if (v === 1) { const m = ri(2, 9); return { type: 'choice', q: `每本练习本 x 元，买 ${m} 本要（ ）元。`, a: `${m}x`, opts: shuffle([`${m}x`, `x + ${m}`, `x${m}`, `${m} + x`]), explain: `单价 × 数量 = 总价：x × ${m}，省略乘号时数字写在字母前面，写成 ${m}x。` }; }
  if (v === 2) { const tot = ri(5, 30) * 100, m = ri(2, 5); return { type: 'choice', q: `一大杯果汁 ${tot} g，倒出 ${m} 小杯，每小杯 x g。还剩（ ）g。`, a: `${tot} − ${m}x`, opts: shuffle([`${tot} − ${m}x`, `${tot} − x`, `${m}x − ${tot}`, `${tot} + ${m}x`]), explain: `${m} 小杯一共 ${m}x g，还剩 ${tot} − ${m}x。` }; }
  if (v === 3) return { type: 'choice', q: '正方形的边长是 a，它的面积 S = （ ）。', a: 'a²', opts: ['a²', '2a', '4a', 'a + a'], explain: 'S = a × a，写成 a²，读作“a 的平方”，表示两个 a 相乘。' };
  return { type: 'choice', q: '正方形的边长是 a，它的周长 C = （ ）。', a: '4a', opts: ['4a', 'a²', 'a + 4', '2a'], explain: 'C = a × 4，写成 4a。' };
});
skill('letterEval', 5, '求含有字母的式子的值', () => {
  const v = ri(0, 3), x = ri(2, 20);
  if (v === 0) { const k = ri(10, 50); return { q: `当 a = ${x} 时，a + ${k} = ⟦⟧`, a: [x + k], explain: `把 a = ${x} 代入：${x} + ${k} = ${x + k}。` }; }
  if (v === 1) { const k = ri(2, 9); return { q: `当 x = ${x} 时，${k}x = ⟦⟧`, a: [k * x], explain: `${k}x 就是 ${k} × x：${k} × ${x} = ${k * x}。` }; }
  if (v === 2) { const t = ri(5, 30) * 100, m = ri(2, 5), y = ri(5, Math.floor(t / m / 10)) * 10; return { q: `当 x = ${y} 时，${t} − ${m}x = ⟦⟧`, a: [t - m * y], explain: `${t} − ${m} × ${y} = ${t} − ${m * y} = ${t - m * y}。` }; }
  const a = ri(2, 15); return { q: `当 a = ${a} 时，a² = ⟦⟧`, a: [a * a], explain: `a² = a × a = ${a} × ${a} = ${a * a}。` };
});
skill('letterSimplify', 5, '化简含有字母的式子', () => {
  const p = ri(2, 9), q = ri(2, 9), v = ri(0, 2);
  if (v === 0) return { q: `${p}x + ${q}x = ⟦⟧x`, a: [p + q], explain: `用乘法分配律：(${p} + ${q})x = ${p + q}x。` };
  if (v === 1) { const P = p + q; return { q: `${P}x − ${q}x = ⟦⟧x`, a: [p], explain: `(${P} − ${q})x = ${p}x。` }; }
  return { q: `x + x + ${p}x = ⟦⟧x`, a: [p + 2], explain: `x 就是 1x：(1 + 1 + ${p})x = ${p + 2}x。` };
});
skill('eqJudge', 5, '认识方程', () => {
  const x = ri(2, 30), k = ri(2, 30), items = [[`x + ${k} = ${x + k}`, true], [`${k}x = ${k * x}`, true], [`x − ${k} > ${x - k - 1}`, false], [`${x} + ${k} = ${x + k}`, false], [`${k}x + ${x}`, false], [`${x + k} − x = ${k}`, true], [`y ÷ ${k} = ${x}`, true]];
  const [t, ok] = rc(items);
  return { type: 'choice', q: `${t} 是方程吗？`, a: ok ? '是' : '不是', opts: ['是', '不是'], explain: ok ? '含有未知数的等式叫作方程，它既有未知数，又是等式。' : (/[xy]/.test(t) ? '方程必须是等式（要有“=”）。' : '没有未知数，只是等式，不是方程。') };
});
skill('eqSolve1', 5, '解简单的方程', () => {
  const v = ri(0, 4), x = rc([ri(2, 99), rdec(30, 1, 1)]), k = rc([ri(2, 60), rdec(20, 1, 1)]);
  if (v === 0) return { q: `x + ${ds(k)} = ${ds(dadd(x, k))}，x = ⟦⟧`, a: [ds(x)], explain: `等式两边同时减去 ${ds(k)}：x = ${ds(dadd(x, k))} − ${ds(k)} = ${ds(x)}。` };
  if (v === 1) return { q: `x − ${ds(k)} = ${ds(x)}，x = ⟦⟧`, a: [ds(dadd(x, k))], explain: `等式两边同时加上 ${ds(k)}：x = ${ds(x)} + ${ds(k)} = ${ds(dadd(x, k))}。` };
  if (v === 2) { const m = ri(2, 9); return { q: `${m}x = ${ds(dmul(m, x))}，x = ⟦⟧`, a: [ds(x)], explain: `等式两边同时除以 ${m}：x = ${ds(dmul(m, x))} ÷ ${m} = ${ds(x)}。` }; }
  if (v === 3) { const m = ri(2, 9); return { q: `x ÷ ${m} = ${ds(x)}，x = ⟦⟧`, a: [ds(dmul(m, x))], explain: `等式两边同时乘 ${m}：x = ${ds(x)} × ${m} = ${ds(dmul(m, x))}。` }; }
  const tot = dadd(x, k); return { q: `${ds(tot)} − x = ${ds(k)}，x = ⟦⟧`, a: [ds(x)], explain: `两边同时加上 x，变成 ${ds(k)} + x = ${ds(tot)}，再两边减去 ${ds(k)}：x = ${ds(x)}。` };
});
skill('eqSolve2', 5, '解稍复杂的方程', () => {
  const x = ri(2, 30), m = ri(2, 9), k = ri(2, 40), v = ri(0, 3);
  if (v === 0) return { q: `${m}x + ${k} = ${m * x + k}，x = ⟦⟧`, a: [x], explain: `把 ${m}x 看作一个整体：两边减去 ${k}，${m}x = ${m * x}；两边除以 ${m}，x = ${x}。` };
  if (v === 1) return { q: `${m}x − ${k} = ${m * x - k}，x = ⟦⟧`, a: [x], explain: `两边加上 ${k}：${m}x = ${m * x}；两边除以 ${m}：x = ${x}。` };
  if (v === 2) { const y = x + k; return { q: `${m}(x − ${k}) = ${m * x}，x = ⟦⟧`, a: [y], explain: `把 (x − ${k}) 看作一个整体：两边除以 ${m}，x − ${k} = ${x}；两边加上 ${k}，x = ${y}。` }; }
  const p = ri(2, 6), q = ri(2, 6); return { q: `${p}x + ${q}x = ${(p + q) * x}，x = ⟦⟧`, a: [x], explain: `先化简：(${p} + ${q})x = ${p + q}x = ${(p + q) * x}；两边除以 ${p + q}：x = ${x}。` };
});
skill('eqCheck', 5, '检验方程的解', () => {
  const x = ri(2, 30), m = ri(2, 9), k = ri(2, 40), c = m * x + k, y = rc([x, x + 1, x - 1, x + 2]);
  return { type: 'choice', q: `x = ${y} 是方程 ${m}x + ${k} = ${c} 的解吗？`, a: y === x ? '是' : '不是', opts: ['是', '不是'], explain: `把 x = ${y} 代入左边：${m} × ${y} + ${k} = ${m * y + k}，${m * y + k === c ? '等于' : '不等于'}右边的 ${c}，${y === x ? '是' : '不是'}方程的解。` };
});
skill('eqWord', 5, '列方程解决问题', () => {
  const v = ri(0, 3);
  if (v === 0) { const x = ri(8, 20), w = 2 * x - 4; return { q: `足球上白色皮有 ${w} 块，比黑色皮的 2 倍少 4 块。设黑色皮有 x 块，2x − 4 = ${w}，x = ⟦⟧`, a: [x], explain: `2x − 4 = ${w}，2x = ${w + 4}，x = ${x}。` }; }
  if (v === 1) { const p = fx(ri(20, 60) / 10, 1), x = fx(ri(20, 90) / 10, 1), kg = ri(2, 4), tot = dmul(dadd(p, x), kg); return { q: `苹果和梨各买 ${kg} kg，共花 ${ds(tot)} 元。梨每千克 ${ds(p)} 元，苹果每千克 ⟦⟧ 元。`, a: [ds(x)], explain: `设苹果每千克 x 元：${kg}x + ${ds(p)} × ${kg} = ${ds(tot)}，${kg}x = ${ds(dadd(tot, -dmul(p, kg)))}，x = ${ds(x)}。` }; }
  if (v === 2) { const s1 = rc([200, 250, 150]), s2 = rc([250, 300, 350]), t = ri(4, 15), d = (s1 + s2) * t; return { q: `两人相距 ${d / 1000} km，同时相向而行，一人每分钟走 ${s1} m，另一人每分钟走 ${s2} m，⟦⟧ 分钟后相遇。`, a: [t], explain: `设 x 分钟后相遇：${s1}x + ${s2}x = ${d}，${s1 + s2}x = ${d}，x = ${t}。` }; }
  const x = fx(ri(10, 30) / 10, 1), k = rc([2, 3, 4]), tot = dmul(x, k + 1); return { q: `甲、乙两数的和是 ${ds(tot)}，乙数是甲数的 ${k} 倍。甲数是 ⟦⟧。`, a: [ds(x)], explain: `设甲数为 x，乙数为 ${k}x：x + ${k}x = ${ds(tot)}，${k + 1}x = ${ds(tot)}，x = ${ds(x)}。` };
});

/* ───────────── 第 6 单元 多边形的面积 ───────────── */
/** 图形示意（标上数据）：kind = 'para' | 'tri' | 'trap' */
function shapeSVG(kind, a, hgt, b) {
  return HK.svg(260, 150, g => {
    const k = Math.min(18, 200 / Math.max(a, b || 0, 1), 110 / hgt), X = 30, Y = 130, H = hgt * k, A = a * k, sh = kind === 'para' ? 30 : 0;
    if (kind === 'para') { D.poly(g, [[X, Y], [X + A, Y], [X + A + sh, Y - H], [X + sh, Y - H]], { f: '#DCEBFA', c: INK.sky, w: 3 }); }
    else if (kind === 'tri') { D.poly(g, [[X, Y], [X + A, Y], [X + A * 0.35, Y - H]], { f: '#FFE1C4', c: INK.gold, w: 3 }); }
    else { const B = b * k, off = (A - B) / 2; D.poly(g, [[X, Y], [X + A, Y], [X + off + B, Y - H], [X + off, Y - H]], { f: '#DDF2E6', c: INK.jade, w: 3 }); D.text(g, X + off + B / 2, Y - H - 12, `${b}`, { s: 15, w: 700 }); }
    const hx = kind === 'tri' ? X + A * 0.35 : kind === 'trap' ? X + (A - b * k) / 2 : X + sh; D.line(g, hx, Y, hx, Y - H, { c: INK.red, w: 2, dash: '5 4' }); D.text(g, hx + 6, Y - H / 2, `${hgt}`, { s: 15, w: 700, c: INK.red, a: 'start' }); D.text(g, X + A / 2, Y + 14, `${a}`, { s: 15, w: 700 });
  }, { width: 270 });
}
const U5 = () => rc(['cm', 'm', 'dm']);
skill('areaPara', 6, '平行四边形的面积', () => {
  const a = rc([ri(3, 30), rdec(20, 1, 2)]), hh = ri(2, 20), u = U5(), v = ri(0, 2), S = dmul(a, hh);
  if (v === 2) return { pic: shapeSVG('para', a, hh), q: `平行四边形的面积是 ${ds(S)} ${u}²，底是 ${ds(a)} ${u}，高是 ⟦⟧ ${u}`, a: [hh], explain: `高 = 面积 ÷ 底：${ds(S)} ÷ ${ds(a)} = ${hh}（${u}）。` };
  return { pic: shapeSVG('para', a, hh), q: `平行四边形的底是 ${ds(a)} ${u}，高是 ${hh} ${u}，面积是 ⟦⟧ ${u}²`, a: [ds(S)], explain: `平行四边形的面积 = 底 × 高：S = ah = ${ds(a)} × ${hh} = ${ds(S)}（${u}²）。` };
});
skill('areaTri', 6, '三角形的面积', () => {
  const a = ri(2, 30), hh = ri(2, 20) * (a % 2 ? 2 : 1), u = U5(), v = ri(0, 2), S = a * hh / 2;
  if (v === 2) return { pic: shapeSVG('tri', a, hh), q: `三角形的面积是 ${ds(S)} ${u}²，底是 ${a} ${u}，高是 ⟦⟧ ${u}`, a: [hh], explain: `高 = 面积 × 2 ÷ 底：${ds(S)} × 2 ÷ ${a} = ${hh}（${u}）。别忘了乘 2！` };
  return { pic: shapeSVG('tri', a, hh), q: `三角形的底是 ${a} ${u}，高是 ${hh} ${u}，面积是 ⟦⟧ ${u}²`, a: [ds(S)], explain: `三角形的面积 = 底 × 高 ÷ 2：S = ah ÷ 2 = ${a} × ${hh} ÷ 2 = ${ds(S)}（${u}²）。` };
});
skill('areaTrap', 6, '梯形的面积', () => {
  const b = ri(2, 20), a = b + ri(2, 20), hh = ri(2, 16) * ((a + b) % 2 ? 2 : 1), u = U5(), S = (a + b) * hh / 2, v = ri(0, 2);
  if (v === 2) return { pic: shapeSVG('trap', a, hh, b), q: `梯形的面积是 ${ds(S)} ${u}²，上底 ${b} ${u}，下底 ${a} ${u}，高是 ⟦⟧ ${u}`, a: [hh], explain: `高 = 面积 × 2 ÷ (上底 + 下底)：${ds(S)} × 2 ÷ ${a + b} = ${hh}（${u}）。` };
  return { pic: shapeSVG('trap', a, hh, b), q: `梯形的上底是 ${b} ${u}，下底是 ${a} ${u}，高是 ${hh} ${u}，面积是 ⟦⟧ ${u}²`, a: [ds(S)], explain: `梯形的面积 = (上底 + 下底) × 高 ÷ 2：(${b} + ${a}) × ${hh} ÷ 2 = ${ds(S)}（${u}²）。` };
});
skill('areaCompose', 6, '组合图形的面积', () => {
  const v = ri(0, 1);
  if (v === 0) { const a = ri(4, 10), hh = ri(2, 6) * (a % 2 ? 2 : 1); const pic = HK.svg(200, 190, g => { const k = 120 / a, X = 40, Y = 180; D.rect(g, X, Y - a * k, a * k, a * k, { f: '#DCEBFA', s: INK.sky, sw: 3, r: 0 }); D.poly(g, [[X, Y - a * k], [X + a * k, Y - a * k], [X + a * k / 2, Y - a * k - hh * k * 0.5]], { f: '#FFE1C4', c: INK.gold, w: 3 }); D.text(g, X + a * k / 2, Y + 12, `${a} m`, { s: 14, w: 700 }); D.text(g, X + a * k + 6, Y - a * k - hh * k * 0.25, `高 ${hh} m`, { s: 13, w: 700, a: 'start', c: INK.red }); }, { width: 220 });
    return { pic, q: `房子侧面墙由一个边长 ${a} m 的正方形和一个高 ${hh} m 的三角形组成，面积是 ⟦⟧ m²`, a: [a * a + a * hh / 2], explain: `正方形 ${a} × ${a} = ${a * a}，三角形 ${a} × ${hh} ÷ 2 = ${a * hh / 2}，合起来 ${a * a + a * hh / 2}（m²）。` }; }
  const L = ri(8, 16), W = ri(5, 10), c = ri(2, Math.min(L, W) - 2); return { q: `一个长方形长 ${L} cm、宽 ${W} cm，剪去一个边长 ${c} cm 的正方形，剩下的面积是 ⟦⟧ cm²`, a: [L * W - c * c], explain: `用减法：${L} × ${W} − ${c} × ${c} = ${L * W} − ${c * c} = ${L * W - c * c}（cm²）。` };
});
skill('areaRel', 6, '面积公式的推导', () => {
  const items = [['把平行四边形沿着高剪开，平移拼成一个（ ）。', '长方形', ['长方形', '三角形', '梯形'], '平行四边形的底就是长方形的长，高就是宽，所以 S = ah。'],
    ['两个完全一样的三角形可以拼成一个（ ）。', '平行四边形', ['平行四边形', '梯形', '正方形'], '拼成的平行四边形的底和高就是三角形的底和高，所以三角形面积 = ah ÷ 2。'],
    ['两个完全一样的梯形可以拼成一个（ ）。', '平行四边形', ['平行四边形', '长方形', '三角形'], '拼成的平行四边形的底是梯形上底与下底的和，所以梯形面积 = (a + b)h ÷ 2。'],
    ['等底等高的三角形和平行四边形，三角形的面积是平行四边形的（ ）。', '一半', ['一半', '2 倍', '相等'], '三角形面积 = ah ÷ 2，平行四边形面积 = ah。'],
    ['把一个长方形框架拉成平行四边形，面积（ ）。', '变小了', ['变小了', '不变', '变大了'], '边长不变，但高变短了，所以面积变小。'],
    ['等底等高的两个平行四边形，面积（ ）。', '相等', ['相等', '不一定相等', '不相等'], '面积都等于底 × 高，所以相等，形状可以不同。']];
  const v = ri(0, 2);
  if (v === 1) { const S = ri(3, 40) * 2, k = rc(['三角形', '平行四边形']); return k === '三角形' ? { type: 'choice', q: `一个三角形和一个平行四边形等底等高，平行四边形的面积是 ${S} cm²，三角形的面积是（ ）cm²。`, a: String(S / 2), opts: shuffle(uniq([String(S / 2), String(S), String(S * 2), String(S / 2 + 1)])), explain: `等底等高的三角形面积是平行四边形的一半：${S} ÷ 2 = ${S / 2}（cm²）。` }
    : { type: 'choice', q: `一个三角形和一个平行四边形等底等高，三角形的面积是 ${S} cm²，平行四边形的面积是（ ）cm²。`, a: String(S * 2), opts: shuffle(uniq([String(S * 2), String(S), String(S / 2), String(S * 2 + 2)])), explain: `平行四边形的面积是等底等高三角形的 2 倍：${S} × 2 = ${S * 2}（cm²）。` }; }
  if (v === 2) { const a = ri(3, 15), b = a + ri(2, 12), hh = ri(2, 12); return { type: 'choice', q: `两个完全一样的梯形（上底 ${a} cm，下底 ${b} cm，高 ${hh} cm）拼成一个平行四边形，这个平行四边形的底是（ ）cm。`, a: String(a + b), opts: shuffle(uniq([String(a + b), String(b), String(a * 2), String((a + b) * 2)])), explain: `拼成的平行四边形的底 = 上底 + 下底 = ${a} + ${b} = ${a + b}（cm），高还是 ${hh} cm。` }; }
  const [q, a, opts, ex] = rc(items); return { type: 'choice', q, a, opts: shuffle(opts), explain: ex };
});

/* ───────────── 第 7 单元 数学广角——植树问题 ───────────── */
skill('treeBoth', 7, '两端都栽', () => {
  const d = rc([2, 3, 4, 5, 6, 8, 10]), n = ri(5, 30), L = d * n, v = ri(0, 1);
  if (v === 0) return { q: `在长 ${L} m 的小路一边植树，每隔 ${d} m 栽一棵（两端都要栽），一共要栽 ⟦⟧ 棵。`, a: [n + 1], explain: `间隔数 ${L} ÷ ${d} = ${n}，两端都栽：棵数 = 间隔数 + 1 = ${n + 1}（棵）。` };
  return { q: `一条路的一边从头到尾一共栽了 ${n + 1} 棵树，相邻两棵相距 ${d} m，这条路长 ⟦⟧ m。`, a: [L], explain: `${n + 1} 棵树之间有 ${n} 个间隔：${n} × ${d} = ${L}（m）。` };
});
skill('treeNone', 7, '两端都不栽', () => {
  const d = rc([2, 3, 4, 5, 6]), n = ri(5, 30), L = d * n, two = Math.random() < 0.5;
  return { q: `两馆相距 ${L} m，要在两馆间的小路${two ? '两旁' : '一旁'}栽树（两端都不栽），相邻两棵相距 ${d} m，一共要栽 ⟦⟧ 棵。`, a: [(n - 1) * (two ? 2 : 1)], explain: `间隔数 ${L} ÷ ${d} = ${n}，两端都不栽：一旁 ${n} − 1 = ${n - 1} 棵${two ? `，两旁 ${n - 1} × 2 = ${(n - 1) * 2} 棵` : ''}。` };
});
skill('treeCircle', 7, '封闭图形上植树', () => {
  const d = rc([5, 10, 4, 6, 8]), n = ri(6, 30), L = d * n, kind = rc(['圆形池塘', '正方形花坛', '圆形广场']);
  return { q: `在${kind}周围栽树，周长是 ${L} m，每隔 ${d} m 栽一棵，一共要栽 ⟦⟧ 棵。`, a: [n], explain: `封闭的图形，首尾相接，棵数 = 间隔数：${L} ÷ ${d} = ${n}（棵）。就像在直线上一端栽、一端不栽。` };
});
skill('treeLike', 7, '生活中的植树问题', () => {
  const v = ri(0, 2);
  if (v === 0) { const f = ri(2, 12); return { q: `从 1 楼走到 ${f + 1} 楼，要走 ⟦⟧ 层楼梯。`, a: [f], explain: `楼层像树，楼梯像间隔：从 1 楼到 ${f + 1} 楼，有 ${f + 1} − 1 = ${f} 层楼梯。` }; }
  if (v === 1) { const k = ri(3, 12), t = ri(2, 6); return { q: `把一根木头锯成 ${k} 段，每锯一次用 ${t} 分钟，一共要 ⟦⟧ 分钟。`, a: [(k - 1) * t], explain: `锯成 ${k} 段只要锯 ${k} − 1 = ${k - 1} 次：${k - 1} × ${t} = ${(k - 1) * t}（分钟）。` }; }
  const k = ri(5, 20), d = rc([2, 3, 5]); return { q: `${k} 个同学排成一队，相邻两人相距 ${d} m，这队长 ⟦⟧ m。`, a: [(k - 1) * d], explain: `${k} 个人之间有 ${k - 1} 个间隔：${k - 1} × ${d} = ${(k - 1) * d}（m）。` };
});
