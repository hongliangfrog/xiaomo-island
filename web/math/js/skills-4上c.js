'use strict';
/* ============ 人教版数学四年级上册：本领（出题器）· 第 7～8 单元 ============ */

/* ───────────── 第 7 单元 条形统计图 ───────────── */
const BAR_SETS = [
  { title: '最喜欢的水果', names: ['苹果', '香蕉', '西瓜', '橙子', '葡萄'], unit: '人数/人', what: '人数' }, { title: '各种机动车通过的辆数', names: ['轿车', '面包车', '大客车', '卡车'], unit: '辆数/辆', what: '辆数' },
  { title: '某商场一周电视机销售量', names: ['一', '二', '三', '四', '五', '六', '日'], unit: '销售量/台', what: '销售量', pre: '星期' }, { title: '最喜欢的动物', names: ['猫', '狗', '兔', '乌龟', '鱼'], unit: '人数/人', what: '人数' },
  { title: '四（1）班同学上学的方式', names: ['步行', '骑车', '公交', '私家车'], unit: '人数/人', what: '人数' }, { title: '各小组收集的废电池', names: ['一组', '二组', '三组', '四组', '五组'], unit: '数量/节', what: '数量' }];
function barData(per) {
  const S = rc(BAR_SETS), n = S.names.length, rows = ri(8, 11), vals = shuffle(Array.from({ length: rows - 1 }, (_, i) => i + 1)).slice(0, n).map(k => k * per);
  return { S, items: S.names.map((t, i) => ({ t, v: vals[i] })), rows };
}
skill('barRead', 7, '读条形统计图', () => {
  const per = rc([1, 2, 5, 10]), { S, items, rows } = barData(per), pic = barSVG(items, per, rows, { title: S.title, unit: S.unit }), by = [...items].sort((a, b) => b.v - a.v), v = ri(0, 3);
  if (v === 0) { const it = rc(items); return { pic, q: `${S.pre || ''}${it.t}的${S.what}是 ⟦⟧`, a: [it.v], explain: `看${it.t}的柱子顶端对着纵轴的数：每格代表 ${per}，柱子是 ${it.v / per} 格，${it.v / per} × ${per} = ${it.v}。` }; }
  if (v === 1) return { type: 'choice', pic, q: `统计图中，${S.what}最大的是（ ）。`, a: (S.pre || '') + by[0].t, opts: O4((S.pre || '') + by[0].t, items.map(x => (S.pre || '') + x.t)), explain: `柱子最高的是${by[0].t}，一共 ${by[0].v}。` };
  if (v === 2) return { pic, q: `最大的比最小的多 ⟦⟧`, a: [by[0].v - by[by.length - 1].v], explain: `最大的是${by[0].t} ${by[0].v}，最小的是${by[by.length - 1].t} ${by[by.length - 1].v}，${by[0].v} − ${by[by.length - 1].v} = ${by[0].v - by[by.length - 1].v}。` };
  const [A, B] = shuffle(items).slice(0, 2); return { pic, q: `${A.t}和${B.t}合起来是 ⟦⟧`, a: [A.v + B.v], explain: `${A.t} ${A.v}，${B.t} ${B.v}，${A.v} + ${B.v} = ${A.v + B.v}。` };
});

skill('barScale', 7, '选每格代表的数', () => {
  const P = rc([2, 5, 10, 20]), n = ri(4, 6), ks = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, n); if (!ks.some(k => k % 2)) ks[0] = rc([3, 5, 7, 9, 11]);
  const vals = ks.map(k => k * P), mx = Math.max(...vals), C = [1, 2, 5, 10, 20, 50, 100].filter(c => vals.every(v => v % c === 0) && mx / c <= 14), a = Math.max(...C);
  const opts = [a, ...shuffle([1, 2, 5, 10, 20, 50].filter(c => c !== a)).slice(0, 3)];
  return { type: 'choice', q: `要画条形统计图表示这些数据：${vals.join('、')}。每格代表几比较合适？`, a: String(a), opts: shuffle(opts).map(String),
    explain: `数据都是 ${a} 的倍数，最大的 ${mx} 只要 ${mx / a} 格，所以每格代表 ${a} 比较合适。${a > 1 ? `如果比 ${a} 更小，格子会很多，画起来很麻烦；如果比 ${a} 大，有的数据就表示不准确。` : ''}` };
});

skill('barCount', 7, '格数和数量', () => {
  const per = rc([2, 5, 10, 20, 50]), k = ri(2, 12), v = ri(0, 2);
  if (v === 0) return { q: `条形统计图里每格代表 ${per}，一个柱子有 ${k} 格，它表示 ⟦⟧`, a: [per * k], explain: `${k} 格，每格代表 ${per}：${per} × ${k} = ${per * k}。` };
  if (v === 1) return { q: `条形统计图里每格代表 ${per}，要画 ${per * k}，需要画 ⟦⟧ 格`, a: [k], explain: `${per * k} ÷ ${per} = ${k}（格）。` };
  const k2 = ri(1, 5); return { q: `每格代表 ${per}，一个柱子画了 ${k2 * 2 + 1} 个半格，也就是 ${k2} 格半，它表示 ⟦⟧`, a: [per * k2 + per / 2], explain: `${k2} 格半 = ${k2} 格 + 半格。${k2} × ${per} + ${per / 2} = ${per * k2 + per / 2}。` };
});

/* ───────────── 第 8 单元 数学广角——优化 ───────────── */
skill('optTea', 8, '烧水沏茶：合理安排时间', () => {
  const a = ri(1, 2), b = ri(1, 2), c = ri(6, 10), d = ri(1, 3), e = ri(1, 3), f = ri(1, 2);
  const dd = Math.min(d, Math.floor(c / 2)), ee = Math.min(e, c - dd), total = a + b + c + f, naive = a + b + c + dd + ee + f;
  return { q: `烧水泡茶：洗水壶 ${a} 分钟，接水 ${b} 分钟，烧水 ${c} 分钟，洗茶杯 ${dd} 分钟，找茶叶 ${ee} 分钟，沏茶 ${f} 分钟。怎样安排最省时间？最少要 ⟦⟧ 分钟。`, a: [total],
    explain: `烧水的 ${c} 分钟里，人不用守着，可以同时洗茶杯（${dd} 分钟）和找茶叶（${ee} 分钟）。所以：洗水壶 ${a} + 接水 ${b} + 烧水 ${c} + 沏茶 ${f} = ${total} 分钟。要是一件一件做，要 ${naive} 分钟。` };
});

skill('optPancake', 8, '烙饼问题', () => {
  const k = rc([2, 2, 2, 3]), n = k === 2 ? ri(1, 6) : ri(2, 7), t = rc([2, 3, 4, 5]), rounds = n <= k ? 2 : Math.ceil(2 * n / k), total = rounds * t;
  return { q: `锅里每次最多同时烙 ${k} 张饼，饼的两面都要烙，每面 ${t} 分钟。烙 ${n} 张饼，最少要 ⟦⟧ 分钟。`, a: [total],
    explain: `${n} 张饼有 ${2 * n} 个面，锅每次最多烙 ${k} 个面。${n <= k ? `${n} 张饼一次放进去，烙完正面再烙反面，共 2 次` : `${2 * n} 个面 ÷ ${k} = ${(2 * n / k).toFixed(2).replace(/\.?0+$/, '')}，至少烙 ${rounds} 次，别让锅空着`}。每次 ${t} 分钟：${rounds} × ${t} = ${total} 分钟。` };
});

skill('optMeal', 8, '做饭：同时做能省时间', () => {
  const a = ri(2, 5), c = ri(15, 25), d = ri(3, 8), e = ri(4, 10), f = ri(2, 4), total = a + c + f;
  return { q: `做饭：淘米 ${a} 分钟，用电饭锅煮饭 ${c} 分钟（不用看着），洗菜 ${d} 分钟，炒菜 ${e} 分钟，摆碗筷 ${f} 分钟。煮饭的时候可以洗菜、炒菜。最快 ⟦⟧ 分钟能开饭。`, a: [total],
    explain: `煮饭的 ${c} 分钟里，可以同时洗菜（${d}）、炒菜（${e}），一共 ${d + e} 分钟，没有超过 ${c} 分钟。所以：淘米 ${a} + 煮饭 ${c} + 摆碗筷 ${f} = ${total} 分钟。` };
});

skill('optHorse', 8, '田忌赛马：用策略取胜', () => {
  // 齐王：a1 > a2 > a3；田忌：a1 > b1 > a2 > b2 > a3 > b3
  const a = [ri(88, 99), ri(70, 79), ri(52, 61)], b = [ri(81, 87), ri(63, 69), ri(40, 51)], v = ri(0, 3);
  const info = `齐王的三匹马速度是 ${a.join('、')}，田忌的三匹马速度是 ${b.join('、')}（单位：米/秒，数大的跑得快）。每场两人各出一匹马，每匹马只能比一次，三场两胜者赢。`;
  if (v === 0) return { q: `${info}田忌要赢，第一场应该派速度是多少的马去对齐王速度 ${a[0]} 的马？ ⟦⟧`, a: [b[2]], explain: `用最慢的马（${b[2]}）去对齐王最快的马（${a[0]}），输这一场；然后 ${b[0]} 胜 ${a[1]}，${b[1]} 胜 ${a[2]}，田忌赢两场。` };
  if (v === 1) return { q: `${info}田忌要赢，第二场应该派速度是多少的马去对齐王速度 ${a[1]} 的马？ ⟦⟧`, a: [b[0]], explain: `田忌最快的马 ${b[0]} 比齐王的中等马 ${a[1]} 快，所以第二场用 ${b[0]} 去赢。` };
  if (v === 2) return { q: `${info}如果双方都按“快对快、中对中、慢对慢”出场，田忌能赢几场？ ⟦⟧`, a: [0], explain: `${b[0]} < ${a[0]}，${b[1]} < ${a[1]}，${b[2]} < ${a[2]}，田忌每场都输，一场也赢不了。` };
  return { q: `${info}田忌用最好的策略，最多能赢几场？ ⟦⟧`, a: [2], explain: `先用最慢的 ${b[2]} 去对 ${a[0]}（输），再用 ${b[0]} 对 ${a[1]}（赢），${b[1]} 对 ${a[2]}（赢），最多赢 2 场。` };
});
