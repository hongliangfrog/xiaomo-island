'use strict';
/* ============ 四年级上册：例题讲解模板 · 第 7～8 单元 条形统计图、优化 ============ */

/** 统计表：表头 + 数据行，画在 (x, y)，每格宽 cw */
function H4table(par, x, y, head, vals, { cw = 110, ch = 44, c = INK.sky } = {}) {
  const g = D.g(x, y, 'main', 0);
  [head, vals].forEach((row, r) => row.forEach((t, i) => { D.rect(g, i * cw, r * ch, cw, ch, { f: r ? '#fff' : '#DDEEFB', s: '#9fb7d3', sw: 2, r: 0 }); D.text(g, i * cw + cw / 2, r * ch + ch / 2, t, { s: 22, w: r ? 600 : 700, c: r && i ? c : INK.ink }); }));
  return g;
}
const BCOL = ['#3D8FD1', '#F2B135', '#2FA58A', '#E05A47', '#8E6BCF'];

/** 条形统计图（一格代表 1 个单位）：天气、早餐…… data = [{t, v}] */
function T4_bar1({ data, title, story, unit = '天', what = '天气', per = 1, max, chartTitle }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const D2 = data.map((d, i) => Object.assign({ c: BCOL[i % 5] }, d)), most = [...D2].sort((a, b) => b.v - a.v), least = most[most.length - 1];
  const steps = [
    { say: story, do: async sc => { sc.m = H4table(sc, 480 - (data.length + 1) * 55, 160, [what, ...data.map(d => d.t)], [unit === '天' ? '天数' : '数量', ...data.map(d => d.v)], { cw: 110 }); await sc.m.pop(); sc.qq = await H4.pop(480, 360, `每种${what}各有多少${unit}？能把它们清楚地表示出来吗？`, { s: 28, w: 700, c: INK.plum }); } },
    { say: '除了统计表，还可以用条形统计图来表示：用直条的长短表示数量的多少。这里每一格表示 1 ' + unit + '。', do: async sc => { sc.m.fade(200); sc.qq?.fade(150); sc.g = D.g(0, 0, 'main'); const b = D.bars(sc.g, 170, 90, 620, 340, D2, { per, max: max || Math.max(...data.map(d => d.v)) + 1, unit: `${unit === '天' ? '天数' : '数量'}/${unit}`, title: chartTitle || title, ls: 22 }); sc.b = b; await b.grow(520); } },
    { say: `看图：${most[0].t}的直条最高，是 ${most[0].v} ${unit}，${least.t}的直条最矮，只有 ${least.v} ${unit}。`, do: async sc => { sc.mh = H4.mark(170, 70, 620, 380, '#FFF3C9', 0.35); },
      ask: { q: `哪种${what}最少？`, opts: shuffle(data.slice(0, 4).map(d => d.t).filter(t => t !== least.t).slice(0, 3).concat(least.t)), a: least.t, hint: '找最矮的直条。', ok: '对！', no: `${least.t}的直条最矮，是 ${least.v} ${unit}。` } },
    { say: `条形统计图能让我们一眼看出各种数量的多少。比一比：${most[0].t}比${least.t}多 ${most[0].v} − ${least.v} = ${most[0].v - least.v} ${unit}。`, do: async sc => { await H4.pop(480, 500, `${most[0].v} − ${least.v} = ${most[0].v - least.v}（${unit}）`, { s: 34, w: 700, c: INK.red }); } }];
  return { title, setup, steps, tryit: () => { const p = SK.barRead.gen(); return p.type === 'choice' ? { q: `<div>${p.pic}</div>${p.q}`, a: p.a, opts: p.opts, explain: p.explain } : (() => { const a = String(p.a[0]); return { q: `<div>${p.pic}</div>${p.q.replace('⟦⟧', '（ ）')}`, a, opts: H4.nums(a, [String(+a + 1), String(Math.max(1, +a - 1)), String(+a + 5), String(+a * 2)]).sort((x, y) => x - y), explain: p.explain }; })(); },
    why: '条形统计图用直条的长短表示数量的多少。看图时先看每格代表多少，再数一数直条有几格。', ask: '条形统计图和统计表比，有什么好处？' };
}

/** 一格代表多个单位：比较"每格 1"和"每格 2"，再看选哪种合适 */
function T4_bar2({ data, per2 = 2, title, story, what = '早餐' }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const D2 = data.map((d, i) => Object.assign({ c: BCOL[i % 5] }, d)), mx = Math.max(...data.map(d => d.v));
  const steps = [
    { say: story, do: async sc => { sc.m = H4table(sc, 480 - 2 * 110, 150, [`${what}种类`, ...data.map(d => d.t)], ['人数', ...data.map(d => d.v)], { cw: 110 }); await sc.m.pop(); sc.qq = await H4.pop(480, 360, '用条形统计图表示，每格代表几人合适？', { s: 28, w: 700, c: INK.plum }); } },
    { say: `左边的图每格代表 1 人，右边的图每格代表 ${per2} 人。先看左边：${data.map(d => d.t + ' ' + d.v + ' 格').join('，')}。`, do: async sc => { sc.m.fade(200); sc.qq?.fade(150); sc.g = D.g(0, 0, 'main'); sc.b1 = D.bars(sc.g, 90, 100, 330, 330, D2, { per: 1, max: mx, unit: '人数/人', title: '每格代表 1 人', ls: 17 }); await sc.b1.grow(450); } },
    { say: `再看右边，每格代表 ${per2} 人：${data.map(d => `${d.t} ${d.v} ÷ ${per2} = ${d.v / per2} 格`).join('，')}。`, do: async sc => { sc.b2 = D.bars(sc.g, 540, 100, 330, 330, D2, { per: per2, max: mx, unit: '人数/人', title: `每格代表 ${per2} 人`, ls: 17 }); await sc.b2.grow(450); },
      ask: { q: `每格代表 ${per2} 人，${data[1].t}有 ${data[1].v} 人，要画几格？`, opts: H4.nums(data[1].v / per2, [data[1].v, data[1].v / per2 + 2, data[1].v / per2 - 1]).map(String).sort((a, b) => a - b), a: String(data[1].v / per2), hint: `${data[1].v} ÷ ${per2}`, ok: '对！', no: `${data[1].v} ÷ ${per2} = ${data[1].v / per2} 格。` } },
    { say: `两幅图都能表示同样的数据，但数据比较大时，每格代表 ${per2} 人，图更短、更清楚。如果最喜欢${data[0].t}的有 5 人，在右图中就画 2 格半，半格代表 1 人。`, do: async sc => { await H4.pop(480, 490, `每格代表 ${per2} 人 → 半格代表 ${per2 / 2} 人`, { s: 32, w: 700, c: INK.red }); },
      ask: { q: `每格代表 ${per2} 人时，半格代表几人？`, opts: H4.nums(per2 / 2, [per2, per2 / 2 + 1, per2 * 2]).map(String).sort(), a: String(per2 / 2), hint: `半格是一格的一半。`, ok: '对！', no: `一格 ${per2} 人，半格就是 ${per2 / 2} 人。` } }];
  return { title, setup, steps, tryit: () => { const p = SK.barCount.gen(); return { q: p.q.replace(/⟦⟧/g, '（ ）'), a: String(p.a[0]), opts: H4.nums(p.a[0], [p.a[0] + 10, p.a[0] * 2, Math.max(1, p.a[0] - 1), p.a[0] + 1]).map(String).sort((x, y) => x - y), explain: p.explain }; },
    why: '数据比较大时，可以让一格代表 2、5、10……个单位。看图要先看每格代表多少；半格就是一格的一半。', ask: '怎样选每格代表的数量比较合适？' };
}

/** 选每格代表几：数据较大，一格代表 2 要画好多格 */
function T4_bar3({ data, data2, per = 5, per2 = 10, title, story, unit = '辆' }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const D2 = data.map((d, i) => Object.assign({ c: BCOL[i % 5] }, d)), mx = Math.max(...data.map(d => d.v));
  const steps = [
    { say: story, do: async sc => { sc.m = H4table(sc, 480 - 2.5 * 110, 150, ['机动车类型', ...data.map(d => d.t)], ['辆数', ...data.map(d => d.v)], { cw: 110 }); await sc.m.pop(); sc.qq = await H4.pop(480, 360, '用“一格代表 1 辆”或“一格代表 2 辆”画，行吗？', { s: 28, w: 700, c: INK.plum }); } },
    { say: `如果每格代表 2 辆，${data[0].t} ${data[0].v} 辆就要画 ${data[0].v / 2} 格，太多了，太麻烦！怎么办呢？`, do: async sc => { sc.m.fade(200); sc.qq?.fade(150); sc.g = D.g(0, 0, 'main'); sc.b1 = D.bars(sc.g, 90, 90, 330, 350, D2, { per: 2, max: mx + 1, unit: '辆数/辆', title: '每格代表 2 辆', ls: 17 }); await sc.b1.grow(500); } },
    { say: `可以让每格代表 ${per} 辆：${data.map(d => `${d.t} ${d.v} ÷ ${per} = ${d.v / per} 格`).join('，')}。格子少多了，一目了然。`, do: async sc => { sc.b2 = D.bars(sc.g, 540, 90, 330, 350, D2, { per, max: mx + per, unit: '辆数/辆', title: `每格代表 ${per} 辆`, ls: 17 }); await sc.b2.grow(500); },
      ask: { q: `每格代表 ${per} 辆，${data[2].t} ${data[2].v} 辆要画几格？`, opts: H4.nums(data[2].v / per, [data[2].v / 2, data[2].v / per + 1, data[2].v / per - 1]).map(String).sort((a, b) => a - b), a: String(data[2].v / per), hint: `${data[2].v} ÷ ${per}`, ok: '对！', no: `${data[2].v} ÷ ${per} = ${data[2].v / per} 格。` } },
    { say: `什么情况下用 1 格代表 ${per} 辆比较合适？数据都是 ${per} 的倍数，而且比较大的时候。如果统计结果是 ${data2.map(d => d.v).join('、')}，都是 ${per2} 的倍数，每格代表 ${per2} 辆就更合适：只需要 ${data2.map(d => d.v / per2).join('、')} 格。`, do: async sc => { await H4.pop(480, 500, `${data2.map(d => `${d.t}${d.v}`).join('　')}　→　每格代表 ${per2} 辆`, { s: 26, w: 700, c: INK.red }); },
      ask: { q: `数据是 ${data2.map(d => d.v).join('、')}，每格代表几辆比较合适？`, opts: [`${per} 辆`, `${per2} 辆`, '2 辆'], a: `${per2} 辆`, hint: '数据都是 10 的倍数。', ok: '对！格子最少，又能画准。', no: `数据都是 ${per2} 的倍数，每格代表 ${per2} 辆，格子最少，画起来最方便。` } }];
  return { title, setup, steps, tryit: () => { const p = SK.barScale.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; },
    why: '数据比较大时，一格可以代表 5、10、20……；选每格代表几，要能准确表示所有数据，格数又不要太多。', ask: '为什么不一直用“一格代表 1”？' };
}

/* ───────────── 第 8 单元 数学广角——优化 ───────────── */
/** 烧水沏茶的时间轴（甘特图）：横轴是分钟，每个任务一条 */
function H4gantt(par, x, y, unit, tasks, tmax, rowH = 40) {
  const g = (typeof Element !== 'undefined' && par instanceof Element) ? new Gx(par, 0, 0, 1) : D.g(0, 0, 'main', 0), W = unit * tmax;
  tasks.forEach((t, i) => { const yy = y + i * rowH; D.text(g, x - 12, yy + rowH / 2 - 3, t.n, { s: 20, a: 'end', w: 600 }); D.rect(g, x + t.s * unit, yy, t.d * unit - 3, rowH - 8, { f: t.c, s: 'none', r: 8 }); D.text(g, x + (t.s + t.d / 2) * unit - 1, yy + rowH / 2 - 4, t.d + '分', { s: 17, c: '#fff', w: 700 }); });
  for (let m = 0; m <= tmax; m += 1) { D.line(g, x + m * unit, y + tasks.length * rowH, x + m * unit, y + tasks.length * rowH + (m % 5 ? 5 : 10), { w: 2, c: '#8a8070' }); if (m % 5 === 0 || m === tmax) D.text(g, x + m * unit, y + tasks.length * rowH + 28, m, { s: 18, c: '#6D6472' }); }
  D.line(g, x, y + tasks.length * rowH, x + W, y + tasks.length * rowH, { w: 3, c: '#8a8070' }); return g;
}
function T4_tea({ T, title, story }) {
  // T: { wash:洗水壶, fill:接水, boil:烧水, cups:洗茶杯, leaf:找茶叶, brew:沏茶 }
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const col = { wash: '#7fb3e6', fill: '#5aa7d8', boil: '#e8715f', cups: '#8ccf9a', leaf: '#66b88a', brew: '#e0a63a' };
  const seq = [['洗水壶', 'wash'], ['接水', 'fill'], ['烧水', 'boil'], ['洗茶杯', 'cups'], ['找茶叶', 'leaf'], ['沏茶', 'brew']];
  let t = 0; const A = seq.map(([n, k]) => { const o = { n, s: t, d: T[k], c: col[k] }; t += T[k]; return o; }), TA = t;
  const B = [{ n: '洗水壶', s: 0, d: T.wash, c: col.wash }, { n: '接水', s: T.wash, d: T.fill, c: col.fill }, { n: '烧水', s: T.wash + T.fill, d: T.boil, c: col.boil }, { n: '洗茶杯', s: T.wash + T.fill, d: T.cups, c: col.cups }, { n: '找茶叶', s: T.wash + T.fill + T.cups, d: T.leaf, c: col.leaf }, { n: '沏茶', s: T.wash + T.fill + T.boil, d: T.brew, c: col.brew }], TB = T.wash + T.fill + T.boil + T.brew;
  const U = 52, X = 200, Y = 150;
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); seq.forEach(([n, k], i) => { D.rect(g, 90 + (i % 3) * 270, 130 + Math.floor(i / 3) * 110, 240, 80, { f: '#fff', s: col[k], sw: 4, r: 16 }); D.text(g, 90 + (i % 3) * 270 + 120, 130 + Math.floor(i / 3) * 110 + 40, `${n}：${T[k]} 分钟`, { s: 28, w: 700 }); }); await g.pop(); sc.cards = g; D.text(sc.cards, 480, 390, '怎样才能尽快让客人喝上茶？', { s: 34, w: 700, c: INK.plum }); } },
    { say: `一件一件做：${seq.map(([n, k]) => T[k]).join(' + ')} = ${TA} 分钟。烧水的时候，小明只是在等着，能不能做点别的事？`, do: async sc => { sc.cards.fade(200); sc.g = H4gantt(sc, X, Y, U, A, TA); await sc.g.pop(); sc.t14 = await H4.pop(480, 480, `一件一件做，要 ${TA} 分钟`, { s: 32, w: 700, c: INK.red }); } },
    { say: '要烧水，必须先洗水壶、再接水，这个过程可以用图表示：洗水壶 → 接水 → 烧水。等待水开的时间，可以做点什么呢？', do: async sc => { sc.g.fade(200); sc.t14?.fade(150); const g = D.g(0, 0, 'main', 0); [['洗水壶', 'wash'], ['接水', 'fill'], ['烧水', 'boil']].forEach(([n, k], i) => { D.rect(g, 100 + i * 270, 200, 200, 70, { f: '#fff', s: col[k], sw: 4, r: 14 }); D.text(g, 200 + i * 270, 235, n, { s: 30, w: 700 }); if (i < 2) D.text(g, 330 + i * 270, 235, '➜', { s: 40, c: INK.red }); }); await g.pop(); sc.fl = g; },
    ask: { q: '烧水的时候，等着水开的这段时间，可以做什么？', opts: ['洗茶杯、找茶叶', '什么也不做，等着', '先沏茶'], a: '洗茶杯、找茶叶', hint: '这两件事不需要等水开。', ok: '对！同时能做的事情同时做。', no: '洗茶杯和找茶叶不用等水开，可以在烧水的时候做。' } },
    { say: `合理安排：洗水壶 ${T.wash} 分钟，接水 ${T.fill} 分钟，然后烧水 ${T.boil} 分钟。烧水的同时，洗茶杯 ${T.cups} 分钟、找茶叶 ${T.leaf} 分钟（一共 ${T.cups + T.leaf} 分钟，没有超过烧水的 ${T.boil} 分钟）。水开了，立刻沏茶 ${T.brew} 分钟。`, do: async sc => { sc.fl.fade(200); sc.g = H4gantt(sc, X, Y, U, B, TA); await sc.g.pop(); } },
    { say: `这样只需要 ${T.wash} + ${T.fill} + ${T.boil} + ${T.brew} = ${TB} 分钟，比一件一件做省了 ${TA} − ${TB} = ${TA - TB} 分钟。`, do: async sc => { await H4.pop(480, 480, `${TB} 分钟　比　${TA} 分钟　省 ${TA - TB} 分钟`, { s: 34, w: 700, c: INK.jade }); } }];
  return { title, setup, steps, tryit: () => { const p = SK.optTea.gen(), a = String(p.a[0]); return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: H4.nums(a, [String(+a + 1), String(+a + 3), String(Math.max(2, +a - 1)), String(+a + 5)]).sort((x, y) => x - y), explain: p.explain }; },
    why: '同时能做的事情，同时做，就能节约时间；先做必须先做的事，等待的时间里去做别的事。', ask: '为什么洗茶杯可以放在烧水的时候做？' };
}

/** 烙饼：每次最多烙 2 张，每面 3 分钟，3 张饼怎样最快 */
function T4_cake({ n = 3, k = 2, t = 3, title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const pan = (g, x, y, label) => { D.circ(g, x, y, 110, { f: '#6D6A6A', s: '#2F2A33', sw: 6 }); D.circ(g, x, y, 92, { f: '#8A8686', s: 'none' }); D.text(g, x, y + 140, label, { s: 24, w: 700, c: INK.ink }); };
  const cake = (g, x, y, id, side) => { const c = side === 0 ? '#F6C86C' : '#C98A3B'; D.circ(g, x, y, 36, { f: c, s: '#8a5a1a', sw: 3 }); D.text(g, x, y, `${id}${side ? '反' : '正'}`, { s: 22, w: 700, c: '#4a2f0a' }); };
  const rounds = [[[1, 0], [2, 0]], [[1, 1], [3, 0]], [[2, 1], [3, 1]]];
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.text(g, 480, 160, '锅里每次最多烙 2 张饼，两面都要烙，每面烙 3 分钟。', { s: 30, w: 700 }); D.text(g, 480, 220, '爸爸、妈妈和我每人 1 张，怎样才能尽快吃上饼？', { s: 30, w: 700, c: INK.plum }); [[300, '爸爸'], [480, '妈妈'], [660, '我']].forEach(([x, n], i) => { cake(g, x, 330, i + 1, 0); D.text(g, x, 390, n, { s: 22 }); }); await g.pop(); sc.t = g; } },
    { say: '第一种方法：先烙 2 张，6 分钟；再烙 1 张，又是 6 分钟；一共 12 分钟。', do: async sc => { sc.t.fade(200); const g = D.g(0, 0, 'main', 0); pan(g, 250, 250, '先烙 2 张：6 分钟'); cake(g, 215, 250, 1, 0); cake(g, 285, 250, 2, 0); pan(g, 700, 250, '再烙 1 张：6 分钟'); cake(g, 700, 250, 3, 0); D.text(g, 480, 460, '一共 12 分钟，而且第二次锅里只有 1 张，锅空了一半！', { s: 28, w: 700, c: INK.red }); await g.pop(); sc.g = g; },
      ask: { q: '为什么烙 2 张饼和烙 1 张饼，都要用 6 分钟？', opts: ['两面都要烙，每面 3 分钟', '饼太大了', '锅太小了'], a: '两面都要烙，每面 3 分钟', hint: '正面 3 分钟，反面 3 分钟。', ok: '对！3 + 3 = 6。', no: '每张饼要烙两面，每面 3 分钟，所以烙一轮正反面是 6 分钟，不管 1 张还是 2 张。' } },
    { say: '第二种方法：每次都烙满 2 张，别让锅空着。第 1 次：烙 ① 的正面和 ② 的正面。', do: async sc => { sc.g.fade(200); sc.p = D.g(0, 0, 'main', 0); pan(sc.p, 480, 240, '第 1 次：3 分钟'); cake(sc.p, 445, 240, 1, 0); cake(sc.p, 515, 240, 2, 0); await sc.p.pop(); } },
    { say: '第 2 次：把 ② 拿出来，放进 ③ 的正面；① 翻过来，烙反面。', do: async sc => { sc.p.el.innerHTML = ''; pan(sc.p, 480, 240, '第 2 次：3 分钟'); cake(sc.p, 445, 240, 1, 1); cake(sc.p, 515, 240, 3, 0); await bwait(300); } },
    { say: '第 3 次：② 和 ③ 的反面。这样 3 张饼，只要烙 3 次，每次 3 分钟，一共 3 × 3 = 9 分钟。比第一种方法少 3 分钟。', do: async sc => { sc.p.el.innerHTML = ''; pan(sc.p, 480, 240, '第 3 次：3 分钟'); cake(sc.p, 445, 240, 2, 1); cake(sc.p, 515, 240, 3, 1); await bwait(300); await H4.pop(480, 480, '3 × 3 = 9 分钟（比 12 分钟省 3 分钟）', { s: 34, w: 700, c: INK.jade }); },
      ask: { q: '每次都烙满 2 张，3 张饼要烙几次？', opts: ['2 次', '3 次', '4 次'], a: '3 次', hint: '3 张饼有 6 个面，每次烙 2 个面。', ok: '对，6 ÷ 2 = 3 次。', no: '3 张饼共有 6 个面，每次烙 2 个面，要 6 ÷ 2 = 3 次。' } },
    { say: '如果要烙 4 张、5 张、6 张饼呢？每次都烙满 2 张，张数乘 2 个面，再除以每次烙的 2 个面：烙的次数就是饼的张数，时间是张数 × 3 分钟。', do: async sc => { sc.p.fade(200); const g = D.g(0, 0, 'main', 0); [[4, 12], [5, 15], [6, 18]].forEach(([nn, mm], i) => D.text(g, 480, 160 + i * 70, `${nn} 张饼：${nn} 次 × 3 = ${mm} 分钟`, { s: 36, w: 700, c: INK.plum })); D.text(g, 480, 410, '规律：每次都烙满，别让锅空着，时间最省', { s: 30, w: 700, c: INK.red }); await g.pop(); } }];
  return { title, setup, steps, tryit: () => { const p = SK.optPancake.gen(), a = String(p.a[0]); return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: H4.nums(a, [String(+a + 3), String(+a - 3 > 0 ? +a - 3 : +a + 6), String(+a * 2), String(+a + 1)]).sort((x, y) => x - y), explain: p.explain }; },
    why: '烙饼要让锅不空着，每次都烙满。n 张饼有 2n 个面，每次烙 2 个面，就要烙 n 次，时间最短。', ask: '为什么不能先把 2 张烙完，再烙第 3 张？' };
}

/** 田忌赛马：6 种应对策略 */
function T4_horse({ title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const R = { 齐上: 6, 田上: 5, 齐中: 4, 田中: 3, 齐下: 2, 田下: 1 }, Hs = ['上', '中', '下'], perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const res = perms.map(p => { const w = [0, 1, 2].map(i => R['田' + Hs[p[i]]] > R['齐' + Hs[i]] ? '田忌' : '齐王'); return { p, w, n: w.filter(x => x === '田忌').length }; });
  const best = res.findIndex(r => r.n === 2), X = 120, Y = 150, CW = [100, 110, 110, 110, 110];
  const tbl = (sc, rows, upto) => { sc.tb?.el.remove(); const g = D.g(0, 0, 'main'); sc.tb = g; const head = ['', '第一场', '第二场', '第三场', '获胜方'];
    head.forEach((h, i) => D.rect(g, X + CW.slice(0, i).reduce((a, b) => a + b, 0) + 40, Y, CW[i], 40, { f: '#DDEEFB', s: '#9fb7d3', sw: 2, r: 0 })); head.forEach((h, i) => D.text(g, X + 40 + CW.slice(0, i).reduce((a, b) => a + b, 0) + CW[i] / 2, Y + 20, h, { s: 20, w: 700 }));
    rows.forEach((rw, r) => rw.forEach((t, i) => { const x = X + 40 + CW.slice(0, i).reduce((a, b) => a + b, 0); D.rect(g, x, Y + 40 + r * 40, CW[i], 40, { f: rw.hl ? '#FFF3C9' : '#fff', s: '#9fb7d3', sw: 2, r: 0 }); D.text(g, x + CW[i] / 2, Y + 60 + r * 40, t, { s: 20, w: i === 0 || i === 4 ? 700 : 500, c: i === 4 ? (t === '田忌' ? INK.jade : INK.red) : INK.ink }); })); };
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.text(g, 480, 180, '齐王和田忌赛马，各有上等马、中等马、下等马。', { s: 32, w: 700 }); D.text(g, 480, 240, '齐王的每一等马都比田忌同等的马快一点。', { s: 28, c: '#6D6472' }); D.text(g, 480, 330, '田忌是怎样赢了齐王的？', { s: 40, w: 700, c: INK.plum }); await g.pop(); sc.t = g; } },
    { say: '按同等级对阵：上等马对上等马，中等马对中等马，下等马对下等马，田忌三场都输。', do: async sc => { sc.t.fade(200); tbl(sc, [['齐王', '上等马', '中等马', '下等马', ''], ['田忌', '上等马', '中等马', '下等马', ''], ['获胜', '齐王', '齐王', '齐王', '齐王']]); } },
    { say: '田忌用的策略是：第一场用下等马对齐王的上等马，第二场用上等马对齐王的中等马，第三场用中等马对齐王的下等马。结果输 1 场，赢 2 场。', do: async sc => { tbl(sc, [['齐王', '上等马', '中等马', '下等马', ''], ['田忌', '下等马', '上等马', '中等马', ''], ['获胜', '齐王', '田忌', '田忌', '田忌']]); },
      ask: { q: '田忌这样安排，赢了几场？', opts: ['1 场', '2 场', '3 场'], a: '2 场', hint: '看“本场胜者”那一行。', ok: '对！三场赢了两场，所以田忌获胜。', no: '田忌输了第一场，赢了后两场，三场两胜。' } },
    { say: '田忌所用的这种策略，是不是唯一能赢的方法？我们把田忌所有可能的对阵策略都列出来，一共有 6 种。', do: async sc => { tbl(sc, res.map((r, i) => [`田忌${i + 1}`, ...r.p.map(x => Hs[x] + '等马'), r.n >= 2 ? '田忌' : '齐王'])); },
      ask: { q: '田忌的 6 种策略里，能赢齐王的有几种？', opts: ['1 种', '2 种', '3 种'], a: '1 种', hint: '想想哪些策略能赢两场。', ok: '对！只有 1 种。', no: '只有“下对上、上对中、中对下”这 1 种能赢两场，其余的都不能赢。' } },
    { say: `只有第 ${best + 1} 种（下对上、上对中、中对下）能赢。可见，田忌用的这种策略是唯一能赢齐王的方法。`, do: async sc => { tbl(sc, res.map((r, i) => Object.assign([`田忌${i + 1}`, ...r.p.map(x => Hs[x] + '等马'), r.n >= 2 ? '田忌' : '齐王'], { hl: i === best }))); await H4.pop(480, 490, '用较差的马去对对方最好的马，换来后面两场都赢', { s: 28, w: 700, c: INK.red }); } }];
  return { title, setup, steps, tryit: () => ({ q: '田忌赢齐王，第一场他应该派出（ ）去比赛。', a: '下等马', opts: ['下等马', '中等马', '上等马'], explain: '第一场用下等马对齐王的上等马，先输一场，保住后面两场的胜利。' }), why: '要想赢，有时需要先“让一步”：用最差的马去对对方最好的马，把好马留下来赢后面两场。我们用列举的方法，把所有策略都找出来，才能确定哪一种能赢。', ask: '为什么要把 6 种策略都列出来？' };
}

/** 数位和计数单位：一万一万地数，数位顺序表里每个数字的含义 */
function T4_meaning({ n, title, story, unit = '人' }) {
  const s = String(n), L = s.length, heads = PLACEN.slice(0, L).reverse(), cw = Math.min(72, Math.floor(880 / L)), x0 = (960 - L * cw) / 2, ch = 52, ty = 150;
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const U = [['一万', '#F6D8A2'], ['十万', '#F3C77A'], ['一百万', '#EFB24F'], ['一千万', '#E89A2A'], ['一亿', '#D97F0B']];
  const steps = [
    { say: story, do: async sc => { sc.big = await H4.pop(480, 280, sep4(n) + ' ' + unit, { s: 66, w: 700, c: INK.plum }); sc.big2 = await H4.pop(480, 380, '你知道这个数里每个数字的含义吗？', { s: 30, c: '#6D6472' }); } },
    { say: '数大数的时候，一万一万地数：10 个一万是十万，10 个十万是一百万，10 个百万是一千万，10 个千万是一亿。', do: async sc => { sc.big.fade(200); sc.big2?.fade(200); sc.u = D.g(0, 0, 'main'); for (let i = 0; i < 5; i++) { const g = D.g(0, 0, 'main', 0), w = 120 + i * 8, h = 50 + i * 24; D.rect(g, 60 + i * 180, 400 - h, w, h, { f: U[i][1], s: '#8a5a10', sw: 3, r: 10 }); D.text(g, 60 + i * 180 + w / 2, 400 - h / 2, U[i][0], { s: 26, w: 700, c: '#4a2f0a' }); if (i) D.text(g, 60 + i * 180 - 24, 380, '×10', { s: 22, w: 700, c: INK.red }); await g.pop(250); } } },
    { say: '这些计数单位要按照一定的顺序排列起来，它们所占的位置叫作数位。个位在最右边，从右往左依次是十位、百位、千位、万位……', do: async sc => { sc.u.el.remove(); sc.T = D.places(D.g(0, 0, 'main'), x0, ty, heads, { cw, ch, s: Math.min(34, cw * 0.55) }); for (let i = 0; i < L; i++) { sc.T.put(i, s[i]); await bwait(80); } } },
    { say: `看最左边的 ${s[0]}：它在${PLACEN[L - 1]}位上，表示 ${s[0]} 个${ULB[L - 1]}，也就是 ${s[0]}${'0'.repeat(L - 1)}。`, do: async sc => { sc.mk = H4.mark(x0 + 2, ty - 4, cw - 4, ch * 1.8 + 8, '#FFD2CC', 1); await H4.pop(480, 380, `${s[0]} 个${ULB[L - 1]}`, { s: 40, w: 700, c: INK.red }); } },
    { say: `再看最右边的 ${s[L - 1]}：在个位上，表示 ${s[L - 1]} 个一。`, do: async sc => { sc.mk.fade(100); sc.mk = H4.mark(x0 + (L - 1) * cw + 2, ty - 4, cw - 4, ch * 1.8 + 8, '#CFEBD8', 1); await H4.pop(480, 440, `${s[L - 1]} 个一`, { s: 40, w: 700, c: INK.jade }); },
      ask: s.indexOf('0') > 0 ? { q: `${PLACEN[L - 1 - s.indexOf('0')]}位上的 0 表示什么？`, opts: [`0 个${ULB[L - 1 - s.indexOf('0')]}（一个也没有）`, `1 个${ULB[L - 1 - s.indexOf('0')]}`, '这一位不存在'], a: `0 个${ULB[L - 1 - s.indexOf('0')]}（一个也没有）`, hint: '0 表示这个数位上一个单位也没有。', ok: '对，用 0 占住这个数位。', no: '0 表示这个数位上一个单位也没有，但要写出来占位。' } : undefined },
    { say: '像这样每相邻两个计数单位之间的进率都是十的计数方法，叫作十进制计数法。', do: async sc => { await H4.pop(480, 490, '十进制：满十进一', { s: 38, w: 700, c: INK.plum }); } }];
  return { title, setup, steps, tryit: () => { const p = SK.bigPlace.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; },
    why: '每个数字都有自己的数位，数位不同，表示的大小就不同：同一个数字在不同数位上，表示的数不一样。每相邻两个计数单位之间的进率是十。', ask: '为什么 0 不能不写？' };
}
