'use strict';
/* ============ 小墨讲题 · 讲解模板（二）：量、时间、图形、分数、方向、统计、搭配 ============ */
/** 钟面：t 是从 0 时起的秒数，可以 tween */
function clockFace(cx, cy, R, { sec = false, layer = 'main' } = {}) {
  const g = D.g(0, 0, layer); D.circ(g, cx, cy, R, { f: '#fff', s: INK.ink, sw: 4 });
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r1 = R - (big ? 14 : 7); D.line(g, cx + Math.sin(a) * r1, cy - Math.cos(a) * r1, cx + Math.sin(a) * (R - 3), cy - Math.cos(a) * (R - 3), { w: big ? 3 : 1.3 }); }
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; D.text(g, cx + Math.sin(a) * (R - 32), cy - Math.cos(a) * (R - 32), i, { s: R / 6.5, w: 700 }); }
  const hand = (len, w, c) => D.line(g, cx, cy + len * 0.12, cx, cy - len, { w, c });
  const H = hand(R * 0.5, 7, INK.ink), M = hand(R * 0.78, 4.5, INK.sky), S = sec ? hand(R * 0.86, 2, INK.red) : null; D.circ(g, cx, cy, 6, { f: INK.ink, s: 'none' });
  const o = { g, t: 0, apply() { const t = o.t; H.setAttribute('transform', `rotate(${(t / 120) % 360} ${cx} ${cy})`); M.setAttribute('transform', `rotate(${(t / 10) % 360} ${cx} ${cy})`); if (S) S.setAttribute('transform', `rotate(${(t * 6) % 360} ${cx} ${cy})`); },
    set(h, m = 0, s = 0) { o.t = h * 3600 + m * 60 + s; o.apply(); }, to(h, m = 0, s = 0, ms = 1200) { return tween(o, { t: h * 3600 + m * 60 + s }, ms, 'io', () => o.apply()); } };
  return o;
}
const hm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
/** 时、分、秒的关系：sec=1分=60秒；conv=几时是多少分 */
function T_clock({ mode, n = 2, h = 8, m = 25, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.C = clockFace(300, 300, 200, { sec: mode === 'sec' }); sc.C.set(mode === 'read' ? 0 : 3, 0, 0); return sc; };
  const steps = [{ say: story }];
  if (mode === 'read') {   /* 认读钟面：先看时针，再看分针（1 大格 5 分） */
    const big = Math.floor(m / 5), sm = m % 5, nx = h % 12 + 1;
    steps.push({ say: m ? `先看时针，就是又短又粗的针：它已经走过了 ${h}，还没到 ${nx}，所以是 ${h} 时多。` : `先看时针，就是又短又粗的针：它正指着 ${h}。`, do: async sc => { await sc.C.to(h, m, 0, 1800); const a = (h % 12 + m / 60) / 12 * Math.PI * 2; const c = D.circ(D.g(0, 0, 'top'), 300 + Math.sin(a) * 100, 300 - Math.cos(a) * 100, 24, { f: 'none', s: INK.red, sw: 3 }); c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); } });
    steps.push({ say: m ? `再看分针，就是又细又长的针：从 12 起，每走 1 个大格是 5 分。一起数：${big ? Array.from({ length: big }, (_, i) => (i + 1) * 5).join('、') : '还不到 1 大格'}${sm ? `，再走 ${sm} 小格是 ${m}` : ''}。` : '分针正指着 12，说明是整时，0 分。',
      do: async sc => { const g = D.g(0, 0, 'top'); for (let i = 1; i <= big; i++) { const a = i / 12 * Math.PI * 2; D.text(g, 300 + Math.sin(a) * 224, 300 - Math.cos(a) * 224, i * 5, { s: 20, w: 700, c: INK.sky }); await bwait(220); } },
      ask: { q: '分针指的是几分？', opts: shuffle(uniq([m, big || 12, (m + 5) % 60])), a: m, ok: `对，是 ${m} 分。`, no: `${big} 个大格是 ${big * 5} 分${sm ? `，再加 ${sm} 小格，是 ${m} 分` : ''}。分针指着数字 ${big || 12}，可不是 ${big || 12} 分哦！` } });
    steps.push({ say: `合起来：${h} 时 ${m} 分，写作 ${hm(h, m)}。读钟面要先读时、再读分。`, do: async sc => topEq(sc, `${h} 时 ${m} 分 = ${hm(h, m)}`) });
    return { title, setup, steps, why: '认读钟面：时针走过了几，就是几时多；分针从 12 起，每 1 大格是 5 分，每 1 小格是 1 分。', ask: '时针指在两个数中间时，该读哪个数？为什么？' };
  }
  if (mode === 'sec') {
    steps.push({ say: '最细最长的红针是秒针。秒针走 1 小格是 1 秒。我们看它走一圈。', do: async sc => { const g = D.g(720, 220, 'main'); const tx = D.text(g, 0, 0, '0 秒', { s: 48, w: 700, c: INK.red }); const o = { v: 0 }; await tween(o, { v: 60 }, 6000, 'lin', () => { sc.C.t = 3 * 3600 + o.v; sc.C.apply(); tx.textContent = Math.round(o.v) + ' 秒'; }); } });
    steps.push({ say: '秒针走了一圈，60 小格，就是 60 秒。这时候分针走了几小格？', ask: { q: '秒针走一圈，分针走了几小格？', opts: [1, 5, 60], a: 1, ok: '对！分针只走了 1 小格，就是 1 分。', no: '分针只走了 1 小格，就是 1 分。' } });
    steps.push({ say: '所以 1 分 = 60 秒。为什么不是 100？因为 60 能平均分成 2、3、4、5、6 份，用起来很方便，这是很久以前人们的约定。', do: async sc => topEq(sc, '1 分 = 60 秒') });
  } else {
    steps.push({ say: '分针走一圈，是 60 分，时针正好走 1 大格，就是 1 时。', do: async sc => { await sc.C.to(4, 0, 0, 3000); } });
    steps.push({ say: `${n} 时，就是 ${n} 个 60 分。`, ask: { q: `${n} 时 = 多少分？`, opts: shuffle(uniq([n * 60, n * 100, n * 10])), a: n * 60, ok: `对，${n} 个 60 分是 ${n * 60} 分。`, no: `${n} 个 60 分是 ${n * 60} 分，不是 ${n * 100}，因为 1 时是 60 分。` } });
    steps.push({ say: `所以 ${n} 时 = ${n * 60} 分。反过来，${n * 60} 分里面有 ${n} 个 60 分，就是 ${n} 时。秒也一样：3 分 = 3 个 60 秒 = 180 秒。`, do: async sc => topEq(sc, `${n} 时 = ${n} × 60 分 = ${n * 60} 分`) });
  }
  return { title, setup, steps, why: '1 时 = 60 分，1 分 = 60 秒。大单位换成小单位，就看有几个 60。', ask: '1 时为什么不是 100 分？' };
}
/** 经过的时间：两个钟面 + 时间线，数一数，再算一算 */
function T_elapsed({ from, to, story, title, who = '' }) {
  const m0 = from[0] * 60 + from[1], m1 = to[0] * 60 + to[1], d = m1 - m0;
  const setup = () => { const sc = {}; topEq(sc, title); sc.A = clockFace(200, 230, 130); sc.A.set(...from); sc.B2 = clockFace(560, 230, 130); sc.B2.set(...to); D.text(D.g(0, 0, 'main'), 200, 385, `${hm(...from)} ${who ? '出发' : '开始'}`, { s: 26, w: 700 }); D.text(D.g(0, 0, 'main'), 560, 385, `${hm(...to)} 到达`, { s: 26, w: 700 }); return sc; };
  const steps = [{ say: story },
    { say: '看分针：从开始到到达，分针走了几个大格？1 个大格是 5 分钟。', do: async sc => { const C = clockFace(820, 230, 110, { layer: 'top' }); C.set(...from); await C.to(to[0], to[1], 0, 2400); } },
    { say: `分针走了 ${d / 5} 个大格，${d / 5} 个 5 分钟，是 ${d} 分钟。`, ask: { q: `${d / 5} 个 5 分钟是多少分钟？`, opts: shuffle(uniq([d, d / 5, d + 5])), a: d, ok: `对，是 ${d} 分钟。`, no: `${d / 5} × 5 = ${d}，是 ${d} 分钟。` } },
    { say: `也可以直接算：${to[0] === from[0] ? `${to[1]} − ${from[1]} = ${d}（分）` : `从 ${hm(...from)} 到 ${hm(...to)}，一共 ${d} 分`}。用"结束时刻减开始时刻"就能求经过的时间。`, do: async sc => topEq(sc, to[0] === from[0] ? `${to[1]} − ${from[1]} = ${d}（分）` : `经过 ${d} 分`) }];
  return { title, setup, steps, why: '求经过的时间，可以在钟面上数一数分针走了几大格，也可以用结束时刻减开始时刻。', ask: '钟面上数和用减法算，哪种方法更快？为什么？' };
}
/** 24 时计时法：时间线 0—24，下午几时就是几加 12 时 */
function T_h24({ from = 9, to = 18, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); const g = D.g(0, 0, 'bg'), x0 = 60, x1 = 900, px = h => x0 + h / 24 * (x1 - x0); sc.px = px; D.rect(g, px(0), 240, px(12) - px(0), 40, { f: '#FFF1C9', s: 'none', r: 6 }); D.rect(g, px(12), 240, px(24) - px(12), 40, { f: '#DCE7F7', s: 'none', r: 6 }); D.text(g, px(6), 225, '上午（0～12 时）', { s: 20 }); D.text(g, px(18), 225, '下午（12～24 时）', { s: 20 });
    for (let h = 0; h <= 24; h++) { D.line(g, px(h), 280, px(h), 292, { w: 2 }); D.text(g, px(h), 310, h, { s: 16, w: h % 6 ? 400 : 700 }); if (h > 12) D.text(g, px(h), 335, `下午${h - 12}`, { s: 12, c: '#6D6472' }); } return sc; };
  const steps = [{ say: story }, { say: '一天有 24 小时。时针一天要走两圈：上午一圈，下午一圈。', do: async sc => { const b = D.g(0, 0, 'main'); const r = D.rect(b, sc.px(0), 250, 1, 20, { f: INK.gold, s: 'none' }); const o = { w: 1 }; await tween(o, { w: sc.px(24) - sc.px(0) }, 2000, 'lin', () => r.setAttribute('width', o.w)); } },
    { say: `下午 ${to - 12} 时，用 24 时计时法表示，就是 ${to - 12} + 12 = ${to} 时。`, ask: { q: `下午 ${to - 12} 时是几时？`, opts: shuffle(uniq([to, to - 12, to + 12 > 24 ? to - 1 : to + 1])), a: to, ok: `对，是 ${to} 时。`, no: `下午的时刻要加 12：${to - 12} + 12 = ${to}。` } },
    { say: `从 ${from} 时到 ${to} 时，经过了 ${to} − ${from} = ${to - from} 小时。`, do: async sc => { const g = D.g(0, 0, 'main'); const A = D.arc(g, sc.px(from), 236, sc.px(to), 236, { c: INK.red, h: 70 }); await D.draw(A.p, 900); D.text(g, A.mx, A.my - 10, `${to - from} 小时`, { s: 26, c: INK.red, w: 700 }); topEq(sc, `${to} − ${from} = ${to - from}（小时）`); } }];
  return { title, setup, steps, why: '24 时计时法：上午的时刻不变，下午的时刻加 12。用它算经过的时间，直接相减就行。', ask: '为什么下午的时刻要加 12？' };
}
/** 尺子：0..n 厘米，每厘米 u 像素，带毫米刻度 */
function ruler(x, y, n, u, layer = 'main') {
  const g = D.g(0, 0, layer); D.rect(g, x - 16, y - 10, n * u + 32, 70, { f: '#FBE9A9', s: '#C9A23A', sw: 2, r: 6 });
  for (let i = 0; i <= n * 10; i++) { const cm = i % 10 === 0, half = i % 5 === 0; D.line(g, x + i * u / 10, y - 10, x + i * u / 10, y - 10 + (cm ? 28 : half ? 20 : 12), { w: cm ? 2 : 1, c: '#5a4a1a' }); if (cm) D.text(g, x + i * u / 10, y + 32, i / 10, { s: 18, c: '#5a4a1a', w: 700 }); }
  return g;
}
/** 长度单位：mm=认识毫米；dm=认识分米和米 */
function T_len({ mode, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const steps = [{ say: story }];
  if (mode === 'mm') {
    steps.push({ say: '把尺子放大看：1 厘米中间，还有很多小格。', do: async sc => { sc.R = ruler(90, 200, 5, 150); await sc.R.pop(); } });
    steps.push({ say: '数一数，从 0 到 1 厘米，有几个小格？', do: async () => { const g = D.g(0, 0, 'top'); for (let i = 1; i <= 10; i++) { D.rect(g, 90 + (i - 1) * 15, 186, 15, 30, { f: i % 2 ? '#FFE07A' : '#FFD24C', s: 'none', o: 0.8 }); D.text(g, 90 + (i - 0.5) * 15, 160, i, { s: 15, c: INK.red, w: 700 }); await bwait(220); } },
      ask: { q: '1 厘米里有几个小格？', opts: [10, 5, 100], a: 10, ok: '对，10 个小格，每个小格是 1 毫米。', no: '是 10 个小格，每个小格长 1 毫米。' } });
    steps.push({ say: '1 厘米 = 10 毫米。量很短的东西，比如数学书的厚度、一枚硬币的厚度，常用毫米作单位。3 厘米就是 3 个 10 毫米，是 30 毫米。', do: async sc => topEq(sc, '1 厘米 = 10 毫米　　3 厘米 = 30 毫米') });
  } else {
    steps.push({ say: '在尺子上，从 0 到 10 厘米，这么长就是 1 分米。', do: async sc => { sc.R = ruler(110, 170, 10, 70); await sc.R.pop(); const g = D.g(0, 0, 'top'); const r = D.rect(g, 110, 150, 1, 14, { f: INK.red, s: 'none' }); const o = { w: 1 }; await tween(o, { w: 700 }, 1200, 'out', () => r.setAttribute('width', o.w)); D.text(g, 460, 132, '10 厘米 = 1 分米', { s: 26, c: INK.red, w: 700 }); } });
    steps.push({ say: '再看 1 米长的米尺，一共有几个 1 分米？', do: async () => { const g = D.g(0, 0, 'main'); for (let i = 0; i < 10; i++) { D.rect(g, 80 + i * 80, 330, 78, 34, { f: i % 2 ? '#FFE9B0' : '#FFD98A', s: '#C9A23A', r: 4 }); D.text(g, 119 + i * 80, 347, '1 分米', { s: 15 }); await bwait(140); } D.text(g, 480, 395, '1 米', { s: 24, w: 700 }); },
      ask: { q: '1 米 = 几分米？', opts: [10, 100, 1000], a: 10, ok: '对！1 米 = 10 分米，也是 100 厘米。', no: '1 米里有 10 个 1 分米，1 米 = 10 分米。' } });
    steps.push({ say: '用手比一比 1 分米有多长：大约是手掌的宽。1 米 = 10 分米，1 分米 = 10 厘米，1 厘米 = 10 毫米。相邻的两个长度单位，都是 10 倍的关系。', do: async sc => topEq(sc, '1 米 = 10 分米　1 分米 = 10 厘米　1 厘米 = 10 毫米', 40, 28) });
  }
  return { title, setup, steps, why: '毫米、厘米、分米、米，每相邻两个单位之间都是 10：1 米 = 10 分米，1 分米 = 10 厘米，1 厘米 = 10 毫米。', ask: '你身边有什么东西大约长 1 分米？' };
}
/** 单位换算：n 个大单位 = n × f 个小单位（up = 反过来，小单位换大单位） */
function T_conv({ big, small, f, n, up = false, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const v = n * f, steps = [{ say: story },
    { say: up ? `${v} ${small}里面有几个 ${f} ${small}？每个 ${f} ${small}就是 1 ${big}。` : `1 ${big}是 ${f} ${small}，${n} ${big}就是 ${n} 个 ${f} ${small}。`, do: async () => { const g = D.g(0, 0, 'main'), w = Math.min(170, 820 / n); for (let i = 0; i < n; i++) { D.rect(g, 70 + i * w, 170, w - 10, 110, { f: i % 2 ? '#E7F0FA' : '#FBF1D8', s: '#c9c2b4', r: 14 }); D.text(g, 70 + i * w + (w - 10) / 2, 205, `1 ${big}`, { s: 24, w: 700 }); D.text(g, 70 + i * w + (w - 10) / 2, 245, `${f} ${small}`, { s: 20, c: INK.sky }); await bwait(220); } } },
    { say: up ? `有 ${n} 个 ${f}，所以 ${v} ${small} = ${n} ${big}。` : `${n} 个 ${f} 是 ${v}，所以 ${n} ${big} = ${v} ${small}。`, ask: { q: up ? `${v} ${small} = 几${big}？` : `${n} ${big} = 多少${small}？`, opts: shuffle(uniq(up ? [n, v / 10, v / 100] : [v, n * 10, n * 100])), a: up ? n : v, ok: '对！', no: up ? `${v} 里有 ${n} 个 ${f}，是 ${n} ${big}。` : `${n} × ${f} = ${v}。` }, after: null },
    { say: `大单位换小单位，看有几个"${f}"，就乘 ${f}；小单位换大单位，看里面有几个"${f}"。`, do: async sc => topEq(sc, up ? `${v} ${small} = ${n} ${big}` : `${n} ${big} = ${v} ${small}`) }];
  return { title, setup, steps, why: `1 ${big} = ${f} ${small}。换算时想：有几个 ${f}？`, ask: `为什么 ${n} ${big}要乘 ${f}？` };
}
/** 1 千米有多长：操场跑道 400 米一圈，跑两圈半 */
function T_km({ story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); const g = D.g(0, 0, 'bg'); D.path(g, 'M260 140 H620 A110 110 0 0 1 620 360 H260 A110 110 0 0 1 260 140 Z', { c: '#C0533E', w: 26 }); D.path(g, 'M260 140 H620 A110 110 0 0 1 620 360 H260 A110 110 0 0 1 260 140 Z', { c: '#fff', w: 2, dash: '10 8' }); D.rect(g, 270, 170, 340, 160, { f: '#8BC56B', s: 'none', r: 60 }); return sc; };
  const track = 'M260 140 H620 A110 110 0 0 1 620 360 H260 A110 110 0 0 1 260 140 Z';
  const steps = [{ say: story }, { say: '运动场的跑道，跑一圈是 400 米。小墨跑两圈半，看看一共多少米。', do: async sc => { const p = D.path(D.g(0, 0, 'bg'), track, { c: 'none', w: 1 }), L = p.getTotalLength(), dot = D.g(0, 0, 'top'); D.text(dot, 0, 0, '🏃', { s: 34 }); const tx = D.text(D.g(0, 0, 'top'), 440, 250, '0 米', { s: 40, w: 700 }); const o = { v: 0 };
    await tween(o, { v: 1000 }, BD.fast ? 0 : 6000, 'lin', () => { const pt = p.getPointAtLength((o.v % 400) / 400 * L); dot.x = pt.x; dot.y = pt.y; dot.ap(); tx.textContent = Math.round(o.v / 10) * 10 + ' 米'; }); } },
    { say: '两圈半是 400 + 400 + 200 = 1000 米。1000 米用大一点的单位来说，就是 1 千米。', ask: { q: '1 千米 = 多少米？', opts: [1000, 100, 10], a: 1000, ok: '对，1 千米 = 1000 米。', no: '1 千米 = 1000 米。' } },
    { say: '10 个 100 米也是 1 千米。走一走 100 米大约要 2 分钟，1 千米大约要走 20 分钟。计量比较长的路程，用千米作单位，千米也叫公里。', do: async sc => topEq(sc, '1 千米 = 1000 米') }];
  return { title, setup, steps, why: '1 千米 = 1000 米。计量很长的路程用千米。', ask: '从你家到学校，大约有多少米？是不是超过 1 千米？' };
}
/** 1 吨有多重：40 名 25 千克的同学 */
function T_ton({ story, title, each = 25, n = 40 }) {
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const steps = [{ say: story }, { say: `一名同学大约重 ${each} 千克。一个一个加起来，看看多少名同学重 1000 千克。`, do: async () => { const g = D.g(0, 0, 'main'), tx = D.text(D.g(0, 0, 'top'), 800, 480, '0 千克', { s: 32, w: 700, c: INK.red }); for (let i = 0; i < n; i++) { D.text(g, 90 + (i % 10) * 70, 140 + Math.floor(i / 10) * 80, '🧒', { s: 44 }); tx.textContent = (i + 1) * each + ' 千克'; await bwait(90); } } },
    { say: `${n} 名同学一共重 ${n * each} 千克，就是 1 吨。`, ask: { q: '1 吨 = 多少千克？', opts: [1000, 100, 40], a: 1000, ok: '对，1 吨 = 1000 千克。', no: '1 吨 = 1000 千克。' } },
    { say: '10 袋 100 千克的大米，也是 1 吨。计量很重的东西，比如汽车、大象、一车煤，用吨作单位。', do: async sc => topEq(sc, '1 吨 = 1000 千克') }];
  return { title, setup, steps, why: '1 吨 = 1000 千克。计量很重的东西用吨。', ask: '一头大象大约重几吨？你怎么估？' };
}
/** 运煤方案：列表，有顺序地一个一个试（不重复、不遗漏） */
function T_plan({ a = 8, b = 6, total = 36, story, title }) {
  const rows = []; for (let x = Math.floor(total / a); x >= 0; x--) { const restMax = Math.ceil((total - x * a) / b); for (let y = Math.max(0, restMax - 1); y <= restMax; y++) { const t = x * a + y * b; if (t >= total && t < total + Math.min(a, b) + 1 && !rows.some(r => r[0] === x)) rows.push([x, y, t]); } }
  const setup = () => { const sc = {}; topEq(sc, title, 40, 28); const g = D.g(0, 0, 'main'); ['方案', `${a} 吨车`, `${b} 吨车`, '一共运'].forEach((t, i) => { D.rect(g, 170 + i * 160, 90, 156, 44, { f: '#E7F0FA', s: '#c9c2b4', r: 4 }); D.text(g, 248 + i * 160, 112, t, { s: 22, w: 700 }); }); sc.g = g; return sc; };
  const steps = [{ say: story }, { say: `怎么才能不漏掉？列个表，按顺序试：${a} 吨的车先运 ${rows[0][0]} 次，再一次一次减少。`, do: async sc => { for (let i = 0; i < rows.length; i++) { const [x, y, t] = rows[i], ok = t === total; [`${'①②③④⑤⑥⑦'[i]}`, `${x} 次`, `${y} 次`, `${t} 吨`].forEach((v, j) => { D.rect(sc.g, 170 + j * 160, 138 + i * 50, 156, 46, { f: ok ? '#E6F5EF' : '#fff', s: '#c9c2b4', r: 4 }); D.text(sc.g, 248 + j * 160, 161 + i * 50, v, { s: 22, c: ok && j === 3 ? INK.jade : INK.ink, w: ok ? 700 : 400 }); }); await bwait(500); } } },
    { say: `看最后一列：哪些方案正好是 ${total} 吨？`, ask: { q: `正好运完 ${total} 吨的有几种方案？`, opts: [rows.filter(r => r[2] === total).length, rows.length, 1].filter((v, i, s) => s.indexOf(v) === i), a: rows.filter(r => r[2] === total).length, ok: '对！', no: `有 ${rows.filter(r => r[2] === total).length} 种。` } },
    { say: `${rows.filter(r => r[2] === total).map(([x, y]) => `${a} × ${x} + ${b} × ${y} = ${total}`).join('；')}。列表时按顺序，一个一个试，就不会重复，也不会遗漏。`, do: async sc => topEq(sc, '有序列表：不重复、不遗漏', 40, 28) }];
  return { title, setup, steps, why: '有很多种可能的问题，可以列表，按一定的顺序一个一个试，这样不重复、不遗漏。', ask: '为什么要按顺序列表？' };
}
/** 估路程：用步数、站数、时间来估 */
function T_estDist({ story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const L = [['👣', '走 100 米大约 200 步。从家到学校走了 600 步，600 里面有 3 个 200，大约 300 米。'], ['🚌', '坐 3 站公共汽车，每站大约 500 米，3 × 500 = 1500 米。'], ['⏱️', '走 100 米大约 2 分钟，走了 10 分钟，大约 500 米。']];
  const steps = [{ say: story }, ...L.map(([e, t], i) => ({ say: t, do: async () => { const g = D.g(0, 0, 'main', 0); D.text(g, 120, 150 + i * 110, e, { s: 52 }); D.text(g, 170, 150 + i * 110, t, { s: 22, a: 'start' }); await g.to({ o: 1 }, 400); } })),
    { say: '先知道一个小的"标准"有多长，比如 100 米走多少步，再用它去量长的路程，这就是估一估的好办法。', do: async sc => topEq(sc, '用"标准"去估：步数、站数、时间') }];
  return { title, setup, steps, why: '先记住一个"标准"（100 米大约走多少步、要几分钟），再用它来估计长的路程。', ask: '你走 100 米大约要多少步？试一试！' };
}
const poly = (par, pts, o = {}) => D.path(par, 'M' + pts.map(p => p.join(' ')).join(' L') + (o.open ? '' : ' Z'), Object.assign({ w: 3.5, f: '#E7F0FA' }, o));
/** 四边形：圈一圈，找特点 */
function T_quad({ story, title }) {
  const S = [[[[0, 0], [120, 0], [120, 80], [0, 80]], 1], [[[20, 0], [130, 0], [110, 90], [0, 90]], 1], [[[60, 0], [120, 90], [0, 90]], 0], [[[0, 20], [90, 0], [120, 90], [10, 70]], 1], [[[0, 0], [90, 0], [90, 90], [0, 90]], 1], [[[60, 0], [120, 45], [60, 90], [0, 45]], 1], 'circle', [[[0, 0], [110, 10], [60, 90]], 0]];
  const setup = () => { const sc = { sh: [] }; topEq(sc, title); S.forEach((s, i) => { const g = D.g(80 + (i % 4) * 210, 110 + Math.floor(i / 4) * 190, 'main'); if (s === 'circle') D.circ(g, 60, 45, 46, { f: '#FBF1D8', s: INK.ink, sw: 3.5 }); else poly(g, s[0], { f: '#FBF1D8' }); sc.sh.push(g); }); return sc; };
  const steps = [{ say: story }, { say: '四边形有什么特点？数一数它们的边和角。', ask: { q: '下面哪一句说得对？', opts: shuffle(['四边形有 4 条直的边、4 个角', '四边形的 4 条边一样长', '四边形一定有直角']), a: '四边形有 4 条直的边、4 个角', ok: '对！只要是 4 条直直的边围成的图形，就是四边形。', no: '四边形有 4 条直的边、4 个角。边不一定一样长，也不一定有直角。' } },
    { say: '把四边形圈出来：三角形只有 3 条边，圆没有直的边，它们都不是四边形。', do: async sc => { for (let i = 0; i < S.length; i++) { const ok = S[i] !== 'circle' && S[i][1]; const g = sc.sh[i]; if (ok) { const r = D.rect(g, -14, -14, 152, 120, { f: 'none', s: INK.jade, sw: 4, r: 30, dash: '8 6' }); await D.draw(r, 300); } else await g.to({ o: 0.3 }, 300); } } },
    { say: '长方形、正方形、平行四边形、梯形，都是四边形。', do: async sc => topEq(sc, '四边形：4 条直的边，4 个角') }];
  return { title, setup, steps, why: '由 4 条直的边围成的图形是四边形，它有 4 条边、4 个角。', ask: '一个图形有 4 个角，它一定是四边形吗？为什么？' };
}
/** 长方形、正方形的特点：量一量边，看一看角 */
function T_rect({ story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.r = D.g(80, 140, 'main'); D.rect(sc.r, 0, 0, 320, 180, { f: '#E7F0FA', s: INK.ink, sw: 4, r: 0 }); sc.q = D.g(560, 140, 'main'); D.rect(sc.q, 0, 0, 200, 200, { f: '#FBF1D8', s: INK.ink, sw: 4, r: 0 }); D.text(sc.r, 160, -22, '长方形', { s: 24, w: 700 }); D.text(sc.q, 100, -22, '正方形', { s: 24, w: 700 }); return sc; };
  const mark = (g, x, y, rot) => { const m = D.path(g, `M${x} ${y + 18} L${x} ${y} L${x + 18} ${y}`, { c: INK.red, w: 3 }); m.setAttribute('transform', `rotate(${rot} ${x} ${y})`); };
  const steps = [{ say: story }, { say: '量一量长方形的四条边：上下两条一样长，左右两条一样长。长方形的对边相等，长的叫长，短的叫宽。', do: async sc => { for (const [x1, y1, x2, y2, c, t, tx, ty] of [[0, 0, 320, 0, INK.sky, '长', 160, -50], [0, 180, 320, 180, INK.sky, '长', 160, 210], [0, 0, 0, 180, INK.gold, '宽', -24, 90], [320, 0, 320, 180, INK.gold, '宽', 346, 90]]) { const l = D.line(sc.r, x1, y1, x2, y2, { c, w: 8 }); await D.draw(l, 350); D.text(sc.r, tx, ty, t, { s: 22, c, w: 700 }); } } },
    { say: '正方形呢？4 条边都相等，每条边都叫边长。', do: async sc => { for (const [x1, y1, x2, y2] of [[0, 0, 200, 0], [200, 0, 200, 200], [200, 200, 0, 200], [0, 200, 0, 0]]) { const l = D.line(sc.q, x1, y1, x2, y2, { c: INK.jade, w: 8 }); await D.draw(l, 300); } } },
    { say: '用三角尺比一比角：长方形和正方形的 4 个角都是直角。', ask: { q: '正方形是不是一种特殊的长方形？', opts: ['是', '不是'], a: '是', ok: '对！正方形也是对边相等、4 个角都是直角，只是 4 条边都一样长。', no: '是的：正方形满足长方形的所有特点，只是长和宽一样长。', after: async sc => { [[0, 0, 0], [320, 0, 90], [320, 180, 180], [0, 180, 270]].forEach(([x, y, r]) => mark(sc.r, x, y, r)); [[0, 0, 0], [200, 0, 90], [200, 200, 180], [0, 200, 270]].forEach(([x, y, r]) => mark(sc.q, x, y, r)); } } }];
  return { title, setup, steps, why: '长方形：对边相等，4 个角都是直角。正方形：4 条边都相等，4 个角都是直角。正方形是特殊的长方形。', ask: '怎样检查一个图形是不是长方形？' };
}
/** 什么是周长：小蚂蚁沿着边爬一圈 */
function T_perimDef({ story, title }) {
  const leaf = 'M480 120 C600 120 680 220 640 320 C610 400 520 430 480 430 C420 430 330 400 310 320 C280 220 360 120 480 120 Z';
  const setup = () => { const sc = {}; topEq(sc, title); sc.lf = D.path(D.g(0, 0, 'bg'), leaf, { c: '#3E9B4F', w: 3, f: '#CDEBC5' }); return sc; };
  const steps = [{ say: story }, { say: '小蚂蚁从一个点出发，沿着树叶的边爬一圈，又回到出发的地方。', do: async sc => { const p = D.path(D.g(0, 0, 'main'), leaf, { c: INK.red, w: 6 }); const ant = D.g(0, 0, 'top'); D.text(ant, 0, 0, '🐜', { s: 30 }); const L = p.getTotalLength(), o = { v: 0 }; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; await tween(o, { v: 1 }, 3200, 'lin', () => { const pt = p.getPointAtLength(o.v * L); ant.x = pt.x; ant.y = pt.y; ant.ap(); p.style.strokeDashoffset = L * (1 - o.v); }); } },
    { say: '小蚂蚁爬过的这一圈的长度，就是树叶的周长。', ask: { q: '下面哪个说的是周长？', opts: shuffle(['封闭图形一周的长度', '图形里面有多大', '图形最长的一条边']), a: '封闭图形一周的长度', ok: '对！封闭图形一周的长度，是它的周长。', no: '周长是封闭图形一周的长度；"里面有多大"是面积，以后会学。' } },
    { say: '要想知道周长，可以用尺子量一量每条边再加起来；弯弯的边可以用线绕一圈，再把线拉直量。', do: async sc => topEq(sc, '周长：封闭图形一周的长度') }];
  return { title, setup, steps, why: '封闭图形一周的长度，就是它的周长。量周长要沿着边量一整圈。', ask: '不封闭的图形，有周长吗？为什么？' };
}
/** 长方形、正方形的周长：四条边拉直接成一条线 */
function T_perim({ w, h, sq = false, story, title }) {
  const U = Math.min(48, 560 / (w + h)), X = 480 - w * U / 2, Y = 120;
  const sides = [[X, Y, X + w * U, Y, w], [X + w * U, Y, X + w * U, Y + h * U, h], [X + w * U, Y + h * U, X, Y + h * U, w], [X, Y + h * U, X, Y, h]];
  const setup = () => { const sc = {}; topEq(sc, title); const g = D.g(0, 0, 'bg'); D.rect(g, X, Y, w * U, h * U, { f: '#EEF5E8', s: '#c9c2b4', sw: 1, r: 0 }); for (let i = 1; i < w; i++) D.line(g, X + i * U, Y, X + i * U, Y + h * U, { c: '#d9e4cf', w: 1 }); for (let j = 1; j < h; j++) D.line(g, X, Y + j * U, X + w * U, Y + j * U, { c: '#d9e4cf', w: 1 }); D.text(g, X + w * U / 2, Y - 18, `${w} 厘米`, { s: 22 }); D.text(g, X - 12, Y + h * U / 2, `${h} 厘米`, { s: 22, a: 'end' }); sc.seg = sides.map((s, i) => { const gg = D.g(0, 0, 'main'); D.line(gg, s[0], s[1], s[2], s[3], { c: [INK.red, INK.sky, INK.red, INK.sky][i], w: 7 }); return gg; }); return sc; };
  const tot = 2 * (w + h), Lx = 480 - tot * U * 0.5 / 2, LY = 470;
  const steps = [{ say: story }, { say: `${sq ? '正方形' : '长方形'}的周长，就是四条边的长度加起来。我们把四条边拉直，接成一条线。`, do: async sc => { let acc = 0; for (let i = 0; i < 4; i++) { const s = sides[i], g = sc.seg[i], len = s[4]; g.el.innerHTML = ''; D.line(g, 0, 0, len * U * 0.5, 0, { c: [INK.red, INK.sky, INK.red, INK.sky][i], w: 7 }); g.x = s[0]; g.y = s[1]; g.ap(); await g.to({ x: Lx + acc * U * 0.5, y: LY }, 600); D.text(g, len * U * 0.25, -18, len, { s: 20, w: 700 }); acc += len; } } },
    { say: sq ? `正方形 4 条边一样长：${w} + ${w} + ${w} + ${w} = ${tot}，也就是 ${w} × 4 = ${tot}（厘米）。` : `${w} + ${h} + ${w} + ${h} = ${tot}（厘米）。`, ask: sq ? null : { q: `长方形有两条长、两条宽，还可以怎样算？`, opts: shuffle([`(${w} + ${h}) × 2`, `${w} × ${h}`, `${w} + ${h}`]), a: `(${w} + ${h}) × 2`, ok: `对！一条长加一条宽是周长的一半，再乘 2。`, no: `${w} × ${h} 算的是面积，${w} + ${h} 只是一半。应该是 (${w} + ${h}) × 2。` } },
    { say: sq ? `正方形的周长 = 边长 × 4。` : `长方形的周长 = (长 + 宽) × 2 = (${w} + ${h}) × 2 = ${tot}（厘米）。`, do: async sc => topEq(sc, sq ? `${w} × 4 = ${tot}（厘米）` : `(${w} + ${h}) × 2 = ${tot}（厘米）`) }].map(s => { if (s.ask === null) delete s.ask; return s; });
  const w2 = ri(4, 9), h2 = ri(2, w2 - 1);
  return { title, setup, steps, why: '长方形的周长 = (长 + 宽) × 2；正方形的周长 = 边长 × 4。都是把一圈的边加起来。', ask: '求长方形周长，为什么要乘 2？',
    tryit: () => ({ q: `长 ${w2} 厘米、宽 ${h2} 厘米的长方形，周长是多少厘米？`, a: (w2 + h2) * 2, opts: shuffle(uniq([(w2 + h2) * 2, w2 * h2, w2 + h2, w2 * 2 + h2])).slice(0, 4), explain: `(${w2} + ${h2}) × 2 = ${(w2 + h2) * 2}（厘米）。` }) };
}
/** 16 张正方形纸拼长方形：怎样拼周长最短（列出所有拼法，比一比） */
function T_tiles({ n = 16, story, title }) {
  const ways = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) ways.push([n / a, a]);
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const steps = [{ say: story }];
  ways.forEach(([w, h], i) => {
    const U = Math.min(26, 760 / w), y0 = 100 + i * 130, x0 = 100;
    steps.push({ say: `${i ? '再换一种' : '先试一种'}：每行 ${w} 张，拼 ${h} 行。周长是 (${w} + ${h}) × 2 = ${2 * (w + h)} 分米。`, do: async () => { const g = D.g(0, 0, 'main'); for (let k = 0; k < n; k++) { D.rect(g, x0 + (k % w) * U, y0 + Math.floor(k / w) * U, U - 2, U - 2, { f: ['#FBE5E1', '#E7F0FA', '#E6F5EF', '#FBF1D8'][i % 4], s: '#9aa3ad', sw: 1, r: 2 }); if (!BD.fast && k % 2) await bwait(25); } D.text(g, x0 + w * U + 20, y0 + h * U / 2, `周长 ${2 * (w + h)} 分米`, { s: 24, a: 'start', w: 700, c: [INK.red, INK.sky, INK.jade][i % 3] }); } });
  });
  const best = ways[ways.length - 1];
  steps.push({ say: '还有别的拼法吗？', ask: { q: `用 ${n} 张拼长方形（或正方形），哪种拼法周长最短？`, opts: ways.map(([w, h]) => `${w} × ${h}`), a: `${best[0]} × ${best[1]}`, ok: '对！', no: `是 ${best[0]} × ${best[1]}。` } });
  steps.push({ say: `面积都是 ${n} 个小正方形，可是周长不一样！拼得越接近正方形，周长越短；拼得越长越细，周长越长。`, do: async sc => topEq(sc, `面积一样，周长不一定一样：越接近正方形，周长越短`, 40, 26) });
  return { title, setup, steps, why: '同样多的小正方形，拼法不同，周长也不同。越接近正方形周长越短。这告诉我们：面积和周长是两回事。', ask: '要用篱笆围一块菜地，篱笆一样长，围成什么形状地最大？猜一猜。' };
}
/** 分数：一个圆（或长方形）平均分成 d 份，涂其中 shade 份 */
function fracPic(par, cx, cy, d, shade, { kind = 'circle', R = 90, W = 240, H = 120, c = INK.gold, hideLines = false } = {}) {
  const g = new Gx(par.el || par, 0, 0), parts = [];
  for (let i = 0; i < d; i++) {
    let el;
    if (kind === 'circle') { const a0 = -Math.PI / 2 + i / d * Math.PI * 2, a1 = a0 + Math.PI * 2 / d; el = d === 1 ? D.circ(g, cx, cy, R, { f: '#fff', s: INK.ink, sw: 3 }) : D.path(g, `M${cx} ${cy} L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`, { f: '#fff', w: hideLines ? 0 : 3 }); }
    else el = D.rect(g, cx - W / 2 + i * W / d, cy - H / 2, W / d, H, { f: '#fff', s: INK.ink, sw: 3, r: 0 });
    parts.push(el);
  }
  const paint = k => parts.forEach((p, i) => p.setAttribute('fill', i < k ? c : '#fff'));
  paint(shade); return { g, parts, paint };
}
const fracTxt = (par, x, y, n, d, c = INK.ink, s = 40) => { const g = new Gx(par.el || par, 0, 0); D.text(g, x, y - s * 0.62, n, { s, c, w: 700 }); D.line(g, x - s * 0.5, y, x + s * 0.5, y, { c, w: 3 }); D.text(g, x, y + s * 0.62, d, { s, c, w: 700 }); return g; };
/** 分数的认识与计算：unit / fold / cmpUnit / many / tenth / cmpSame / add / sub / one */
function T_frac({ mode, a = 1, b = 2, d = 4, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  if (mode === 'unit') {
    S('把一个月饼平均分成 2 份，每份是它的一半。', async sc => { sc.p = fracPic(sc.m, 300, 260, 2, 0, { c: '#E9A04B' }); await bwait(400); sc.p.paint(1); });
    S('这一半，就是这个月饼的二分之一，写作 1/2。先写中间的横线，表示平均分；再写下面的 2，表示分成 2 份；最后写上面的 1，表示取 1 份。', async sc => { const g = fracTxt(sc.m, 640, 260, 1, 2, INK.red, 54); await g.pop(); });
    S('平均分成 4 份，每份是它的四分之一，写作 1/4。', async sc => { sc.m.el.innerHTML = ''; fracPic(sc.m, 300, 260, 4, 1, { c: '#E9A04B' }); await fracTxt(sc.m, 640, 260, 1, 4, INK.red, 54).pop(); },
      { q: '一个圆平均分成 3 份，每份是它的几分之一？', opts: ['1/3', '1/2', '3/1'], a: '1/3', ok: '对，三分之一，写作 1/3。', no: '平均分成 3 份，每份是三分之一，写作 1/3。' });
    S('注意：一定要"平均分"，每份一样大，才能用几分之一来表示。像 1/2、1/4、1/3 这样的数，都是分数。', async sc2 => topEq(sc2, '平均分成几份，每份就是它的几分之一'));
  } else if (mode === 'fold') {
    S('拿一张正方形纸，对折，再对折，打开看看，平均分成了几份？', async sc => { sc.p = fracPic(sc.m, 300, 260, 4, 0, { kind: 'rect', W: 240, H: 240 }); for (let i = 1; i <= 4; i++) { sc.p.paint(i); await bwait(250); } sc.p.paint(1); });
    S('平均分成了 4 份，涂上 1 份，就是它的 1/4。还可以斜着折，也能折出 1/4！', async sc => { const g = D.g(0, 0, 'main'); D.rect(g, 540, 140, 240, 240, { f: '#fff', s: INK.ink, sw: 3, r: 0 }); D.path(g, 'M540 140 L780 380 M780 140 L540 380', { w: 3 }); D.path(g, 'M540 140 L660 260 L780 140 Z', { f: INK.gold, w: 3 }); });
    S('折法不一样，可是只要平均分成 4 份，每份都是这张纸的 1/4。', async sc => topEq(sc, '平均分成 4 份，每份是 1/4'));
  } else if (mode === 'cmpUnit') {
    S(`同样大的两个月饼，一个平均分成 ${a} 份，一个平均分成 ${b} 份，各取 1 份。`, async sc => { fracPic(sc.m, 260, 250, a, 1, { c: '#E9A04B' }); fracPic(sc.m, 660, 250, b, 1, { c: '#E9A04B' }); await fracTxt(sc.m, 260, 420, 1, a, INK.ink, 34).pop(); await fracTxt(sc.m, 660, 420, 1, b, INK.ink, 34).pop(); },
      { q: `1/${a} 和 1/${b}，哪个大？`, opts: [`1/${a}`, `1/${b}`, '一样大'], a: `1/${Math.min(a, b)}`, hint: '看图，哪一块更大？', ok: '对！', no: `是 1/${Math.min(a, b)}：分的份数少，每份反而大。` });
    S(`分的份数越多，每一份就越小。所以 1/${Math.min(a, b)} > 1/${Math.max(a, b)}。不能只看下面的数大就以为分数大哦！`, async sc => topEq(sc, `1/${Math.min(a, b)} > 1/${Math.max(a, b)}`));
  } else if (mode === 'many') {
    S('把一张纸平均分成 4 份，每份是它的 1/4。', async sc => { sc.p = fracPic(sc.m, 300, 260, 4, 1, { kind: 'rect', W: 320, H: 160 }); });
    S('涂 2 份，就是 2 个 1/4，是它的四分之二，写作 2/4。', async sc => { sc.p.paint(2); await fracTxt(sc.m, 640, 260, 2, 4, INK.red, 50).pop(); });
    S('涂 3 份，是 3 个 1/4，就是 3/4。', async sc => { sc.p.paint(3); sc.m.el.lastChild.remove(); await fracTxt(sc.m, 640, 260, 3, 4, INK.red, 50).pop(); },
      { q: '3/4 里面有几个 1/4？', opts: [3, 4, 1], a: 3, ok: '对，有 3 个 1/4。', no: '3/4 是 3 个 1/4。' });
    S('分数的下面叫分母，表示平均分成几份；上面叫分子，表示取了几份；中间的线叫分数线。', async sc => topEq(sc, '分子 / 分母：取几份 / 平均分成几份', 40, 28));
  } else if (mode === 'tenth') {
    S('把 1 分米长的彩条平均分成 10 份，每份是 1 厘米，是 1 分米的 1/10。', async sc => { sc.p = fracPic(sc.m, 480, 220, 10, 0, { kind: 'rect', W: 700, H: 70, c: INK.sky }); for (let i = 1; i <= 10; i++) { sc.p.paint(i); await bwait(120); } sc.p.paint(1); });
    S('涂 3 份是 3/10，涂 7 份是 7/10。10 份都涂满，就是 10/10，也就是整个彩条。', async sc => { sc.p.paint(3); await bwait(700); sc.p.paint(7); await bwait(700); sc.p.paint(10); });
    S('像 1/10、3/10、7/10 这样的数，也都是分数。', async sc => topEq(sc, '1 分米的 1/10 是 1 厘米'));
  } else if (mode === 'cmpSame') {
    S(`同样大的长方形都平均分成 ${d} 份，一个涂 ${a} 份，一个涂 ${b} 份。`, async sc => { fracPic(sc.m, 260, 230, d, a, { kind: 'rect', W: 300, H: 110 }); fracPic(sc.m, 680, 230, d, b, { kind: 'rect', W: 300, H: 110 }); await fracTxt(sc.m, 260, 380, a, d, INK.ink, 34).pop(); await fracTxt(sc.m, 680, 380, b, d, INK.ink, 34).pop(); },
      { q: `${a}/${d} 和 ${b}/${d}，哪个大？`, opts: [`${a}/${d}`, `${b}/${d}`, '一样大'], a: `${Math.max(a, b)}/${d}`, ok: '对！', no: `是 ${Math.max(a, b)}/${d}。` });
    S(`分母一样，每份就一样大，取的份数多，分数就大：${Math.max(a, b)}/${d} > ${Math.min(a, b)}/${d}。`, async sc => topEq(sc, `分母相同，分子大的分数大`));
  } else {
    const isAdd = mode === 'add', isOne = mode === 'one', A0 = isOne ? d : a, R = isAdd ? a + b : A0 - b;
    S(isOne ? `1 可以看作 ${d} 个 1/${d}，就是 ${d}/${d}。` : `${a}/${d} 是 ${a} 个 1/${d}。`, async sc => { sc.p = fracPic(sc.m, 300, 250, d, A0, { kind: isAdd ? 'circle' : 'rect', R: 120, W: 360, H: 150, c: isAdd ? '#E8424A' : INK.sky }); });
    S(isAdd ? `再加 ${b}/${d}，就是再加 ${b} 个 1/${d}。` : `去掉 ${b}/${d}，就是去掉 ${b} 个 1/${d}。`, async sc => { if (isAdd) { for (let i = a; i < a + b; i++) sc.p.parts[i].setAttribute('fill', INK.gold); } else { for (let i = A0 - b; i < A0; i++) { sc.p.parts[i].setAttribute('fill', '#fff'); sc.p.parts[i].setAttribute('stroke-dasharray', '6 5'); } } },
      { q: isAdd ? `${a} 个 1/${d} 加 ${b} 个 1/${d}，是几个 1/${d}？` : `${A0} 个 1/${d} 去掉 ${b} 个，还剩几个？`, opts: shuffle(uniq([R, isAdd ? a + b + 1 : R + 1, d])), a: R, ok: `对，是 ${R} 个 1/${d}。`, no: `是 ${R} 个 1/${d}。` });
    S(`${R} 个 1/${d} 就是 ${R}/${d}。所以 ${isOne ? '1' : `${a}/${d}`} ${isAdd ? '+' : '−'} ${b}/${d} = ${R}/${d}。分母不变，只是分子相${isAdd ? '加' : '减'}——因为每份一样大，只是份数在变。`, async sc => topEq(sc, `${isOne ? '1' : `${a}/${d}`} ${isAdd ? '+' : '−'} ${b}/${d} = ${R}/${d}`));
  }
  return { title, setup, steps, why: { add: '同分母分数相加，分母不变，分子相加：几个 1/d 加几个 1/d。', sub: '同分母分数相减，分母不变，分子相减。', one: '1 可以看作分母和分子一样的分数，比如 4/4，再减。' }[mode] || '分数先要"平均分"；分母表示平均分成几份，分子表示取了几份。', ask: mode === 'add' ? '为什么分母不能也加起来？' : '分母越大，分数越大吗？为什么？' };
}
/** 一些东西的几分之几：total 个平均分成 d 份，k 份是多少 */
function T_fracSet({ total, d, k = 1, e = '🍎', story, title, people }) {
  const per = total / d, cols = Math.min(total, 12), U = 64;
  const setup = () => { const sc = { it: [] }; topEq(sc, title); for (let i = 0; i < total; i++) { const g = D.g(140 + (i % cols) * U, 150 + Math.floor(i / cols) * 70, 'main'); D.text(g, 0, 0, e, { s: 44 }); sc.it.push(g); } return sc; };
  const steps = [{ say: story }, { say: `把 ${total} 个${people ? '人' : ''}平均分成 ${d} 份，每份几个？`, do: async sc => { for (let p = 0; p < d; p++) for (let j = 0; j < per; j++) { const g = sc.it[p * per + j]; await g.to({ x: 140 + p * (720 / d) + (j % 3) * 56, y: 190 + Math.floor(j / 3) * 64 }, 260); } const g = D.g(0, 0, 'bg'); for (let p = 0; p < d; p++) D.rect(g, 110 + p * (720 / d), 150, 720 / d - 24, 90 + Math.ceil(per / 3) * 64 - 40, { f: '#FFF8E6', s: INK.gold, r: 24, dash: '8 6' }); },
      ask: { q: `${total} ÷ ${d} = ？`, opts: shuffle(uniq([per, d, total - d])), a: per, ok: `对，每份 ${per} 个。`, no: `${total} ÷ ${d} = ${per}，每份 ${per} 个。` } },
    { say: `1 份是总数的 1/${d}，就是 ${per} 个。${k > 1 ? `${k} 份是总数的 ${k}/${d}，就是 ${per} × ${k} = ${per * k} 个。` : ''}`, do: async () => { const g = D.g(0, 0, 'hl'); for (let p = 0; p < k; p++) D.rect(g, 110 + p * (720 / d), 150, 720 / d - 24, 90 + Math.ceil(per / 3) * 64 - 40, { f: '#FFE07A', s: 'none', r: 24, o: 0.6 }); } },
    { say: `求 ${total} 的 ${k}/${d} 是多少：先把 ${total} 平均分成 ${d} 份，求出 1 份是 ${per}，${k > 1 ? `再求 ${k} 份是 ${per * k}` : '就是答案'}。`, do: async sc => topEq(sc, k > 1 ? `${total} ÷ ${d} × ${k} = ${per * k}` : `${total} ÷ ${d} = ${per}`) }];
  return { title, setup, steps, why: '求一个数的几分之几是多少：先平均分，求出 1 份是多少，再求几份是多少。', ask: `${total} 的 1/${d} 和 1/${d} 个${e}，一样吗？` };
}
/** 集合：两张名单有重复的人，用圈（韦恩图）来数 */
function T_venn({ A, B, an = '跳绳', bn = '踢毽', story, title }) {
  const both = A.filter(x => B.includes(x)), onlyA = A.filter(x => !B.includes(x)), onlyB = B.filter(x => !A.includes(x)), tot = A.length + B.length - both.length;
  const setup = () => { const sc = { tags: {} }; topEq(sc, title); const g = D.g(0, 0, 'main'); [...A.map(n => [n, 'A']), ...B.filter(n => !A.includes(n)).map(n => [n, 'B'])].forEach(([n], i) => { const t = D.g(90 + (i % 7) * 120, 460 + Math.floor(i / 7) * 36, 'main'); D.rect(t, -48, -15, 96, 30, { f: '#fff', s: '#c9c2b4', r: 15 }); D.text(t, 0, 0, n, { s: 18 }); sc.tags[n] = t; }); return sc; };
  const steps = [{ say: story }, { say: `参加${an}的有 ${A.length} 人，参加${bn}的有 ${B.length} 人。${A.length} + ${B.length} = ${A.length + B.length}，参加的一共有 ${A.length + B.length} 人吗？`, ask: { q: `一共是 ${A.length + B.length} 人吗？`, opts: ['是', '不是，有人两项都参加了'], a: '不是，有人两项都参加了', ok: '你发现了！有的同学两项都参加了。', no: '仔细看名单：有的同学两项都参加了，被数了两次！' } },
    { say: `画两个圈：左边是参加${an}的，右边是参加${bn}的。两项都参加的，放在两个圈重叠的地方。`, do: async sc => { const g = D.g(0, 0, 'bg'); D.circ(g, 360, 250, 170, { f: '#FBE5E1', s: INK.red, sw: 3, o: 0.85 }); D.circ(g, 600, 250, 170, { f: '#E7F0FA', s: INK.sky, sw: 3, o: 0.85 }); D.text(g, 280, 70, an, { s: 24, c: INK.red, w: 700 }); D.text(g, 680, 70, bn, { s: 24, c: INK.sky, w: 700 });
      const place = async (list, cx) => { for (let i = 0; i < list.length; i++) { await sc.tags[list[i]].to({ x: cx, y: 150 + i * 42 }, 300); } }; await place(onlyA, 290); await place(both, 480); await place(onlyB, 670); } },
    { say: `两项都参加的有 ${both.length} 人：${both.join('、')}。他们在两张名单里都出现了，被数了两次，要减去一次。`, do: async () => { const h = D.hl(420, 130, 120, both.length * 42 + 20); await bwait(800); } },
    { say: `${A.length} + ${B.length} − ${both.length} = ${tot}（人）。所以参加这两项比赛的一共有 ${tot} 人。`, do: async sc => topEq(sc, `${A.length} + ${B.length} − ${both.length} = ${tot}（人）`) }];
  return { title, setup, steps, why: '两部分有重复的，合起来数时要减去重复的部分。用两个圈（集合图）一画就清楚了。', ask: '为什么要减去两项都参加的人数？' };
}
/** 用 1 平方厘米的小方块铺满长方形：g 里画 w×h 个格子，返回格子数组 */
function tileGrid(par, x, y, w, h, U, c = '#8BC56B') { const cells = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = D.rect(par, x + i * U + 1, y + j * U + 1, U - 2, U - 2, { f: c, s: 'none', r: 3, o: 0 }); cells.push(r); } return cells; }
async function showCells(cells, every = 40) { for (let i = 0; i < cells.length; i++) { cells[i].setAttribute('opacity', 1); if (!BD.fast && i % Math.max(1, Math.round(cells.length / 40)) === 0) await bwait(every); } }
/** 面积：meaning 意义 / compare 比大小 / units 单位 / rect 长×宽 / dm2 进率 / sign 交通牌 / floor 铺地砖 / desk 估课桌 */
function T_area({ mode, w = 5, h = 3, rl = 6, rw = 3, ts = 3, room = '客厅', story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  if (mode === 'meaning') {
    S('摸一摸黑板面和课桌面：黑板的面大，课桌的面小。', async sc => { const a = D.rect(sc.m, 90, 130, 420, 230, { f: '#2F5D50', s: '#8B5A2B', sw: 8, r: 6 }), b = D.rect(sc.m, 600, 230, 230, 130, { f: '#C98B53', s: '#8B5A2B', sw: 4, r: 4 }); D.text(sc.m, 300, 390, '黑板面', { s: 22 }); D.text(sc.m, 715, 390, '课桌面', { s: 22 }); for (const r of [a, b]) { r.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 900 }); await bwait(500); } });
    S('物体表面的大小，叫做它们的面积。黑板面的面积比课桌面的面积大。封闭图形的大小，也叫它们的面积。', async sc => topEq(sc, '物体表面或封闭图形的大小，叫面积'),
      { q: '"一张数学书封面有多大"，说的是什么？', opts: shuffle(['面积', '周长', '长度']), a: '面积', ok: '对，是封面的面积。', no: '说的是封面的大小，就是面积。周长是一周有多长。' });
  } else if (mode === 'compare') {
    S('这两个长方形，哪个面积大？重叠起来比，也看不出来。', async sc => { D.rect(sc.m, 150, 150, 4 * 50, 3 * 50, { f: '#FBE5E1', s: INK.red, sw: 3, r: 0 }); D.rect(sc.m, 520, 150, 5 * 50, 2 * 50, { f: '#E7F0FA', s: INK.sky, sw: 3, r: 0 }); });
    S('用同样大的小正方形去摆一摆、数一数。', async sc => { const a = tileGrid(sc.m, 150, 150, 4, 3, 50, '#F2A69A'), b = tileGrid(sc.m, 520, 150, 5, 2, 50, '#9CC3EA'); await showCells(a, 120); await showCells(b, 120); D.text(sc.m, 250, 340, '12 个', { s: 28, w: 700, c: INK.red }); D.text(sc.m, 645, 290, '10 个', { s: 28, w: 700, c: INK.sky }); },
      { q: '哪个面积大？', opts: ['左边（12 个）', '右边（10 个）', '一样大'], a: '左边（12 个）', ok: '对！小方块一样大，数一数个数就能比。', no: '左边 12 个，右边 10 个，左边大。' });
    S('要比较面积，可以用同样大的"小方块"作标准去量。这个标准，就是面积单位。', async sc => topEq(sc, '用统一的小正方形去量面积'));
  } else if (mode === 'units') {
    S('边长 1 厘米的正方形，面积是 1 平方厘米，大约和手指甲一样大。', async sc => { D.rect(sc.m, 140, 200, 38, 38, { f: INK.gold, s: INK.ink, sw: 2, r: 0 }); D.text(sc.m, 159, 270, '1 平方厘米', { s: 20, w: 700 }); D.text(sc.m, 159, 300, 'cm²　（手指甲）', { s: 16 }); });
    S('边长 1 分米的正方形，面积是 1 平方分米，大约是手掌那么大。', async sc => { D.rect(sc.m, 300, 140, 150, 150, { f: INK.sky, s: INK.ink, sw: 2, r: 0, o: 0.85 }); D.text(sc.m, 375, 320, '1 平方分米', { s: 20, w: 700 }); D.text(sc.m, 375, 350, 'dm²　（手掌）', { s: 16 }); });
    S('边长 1 米的正方形，面积是 1 平方米，大约能站下 4 个小朋友。', async sc => { D.rect(sc.m, 560, 100, 330, 330, { f: '#E6F5EF', s: INK.jade, sw: 3, r: 0, dash: '10 6' }); for (let i = 0; i < 4; i++) D.text(sc.m, 640 + (i % 2) * 160, 190 + Math.floor(i / 2) * 150, '🧒', { s: 60 }); D.text(sc.m, 725, 460, '1 平方米 m²', { s: 22, w: 700 }); },
      { q: '一枚邮票的面积大约是 6 平方（ ）？', opts: ['厘米', '分米', '米'], a: '厘米', ok: '对！邮票很小，用平方厘米。', no: '邮票很小，应该是 6 平方厘米。' });
  } else if (mode === 'rect') {
    S(`一个长方形，长 ${w} 厘米，宽 ${h} 厘米。它的面积是多少？用 1 平方厘米的小方块来摆。`, async sc => { D.rect(sc.m, 240, 130, w * 56, h * 56, { f: '#fff', s: INK.ink, sw: 3, r: 0 }); D.text(sc.m, 240 + w * 28, 110, `${w} 厘米`, { s: 22 }); D.text(sc.m, 225, 130 + h * 28, `${h} 厘米`, { s: 22, a: 'end' }); });
    S(`每行摆 ${w} 个，摆了 ${h} 行。`, async sc => { const c = tileGrid(sc.m, 240, 130, w, h, 56); for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) c[j * w + i].setAttribute('opacity', 1); await bwait(450); } },
      { q: '一共有几个 1 平方厘米？', opts: shuffle(uniq([w * h, w + h, (w + h) * 2])), a: w * h, ok: `对，${w} × ${h} = ${w * h} 个。`, no: `每行 ${w} 个，${h} 行，${w} × ${h} = ${w * h} 个。` });
    S(`每行的个数正好是长，行数正好是宽。所以长方形的面积 = 长 × 宽 = ${w} × ${h} = ${w * h}（平方厘米）。正方形的面积 = 边长 × 边长。`, async sc => topEq(sc, `长方形面积 = 长 × 宽 = ${w * h} 平方厘米`));
  } else if (mode === 'dm2') {
    S('1 平方分米的正方形，边长是 1 分米，也就是 10 厘米。', async sc => { D.rect(sc.m, 330, 110, 300, 300, { f: '#fff', s: INK.ink, sw: 3, r: 0 }); D.text(sc.m, 480, 92, '1 分米 = 10 厘米', { s: 22 }); });
    S('用 1 平方厘米的小方块铺满它：每行 10 个，铺 10 行。', async sc => { await showCells(tileGrid(sc.m, 330, 110, 10, 10, 30, '#9CC3EA'), 30); },
      { q: '1 平方分米 = 多少平方厘米？', opts: [100, 10, 1000], a: 100, ok: '对！10 × 10 = 100。', no: '每行 10 个，10 行，10 × 10 = 100。不是 10 哦！' });
    S('1 平方分米 = 100 平方厘米。同样，1 平方米 = 100 平方分米。面积单位的进率是 100，不是 10！', async sc => topEq(sc, '1 dm² = 100 cm²　1 m² = 100 dm²'));
  } else if (mode === 'sign') {
    S(`交通标志牌近似正方形，边长 ${w} 厘米。面积：${w} × ${w} = ${w * w}（平方厘米）。`, async sc => { const g = D.g(0, 0, 'main'); D.rect(g, 330, 120, 300, 300, { f: '#3D8FD1', s: '#fff', sw: 8, r: 18 }); D.text(g, 480, 270, 'P', { s: 160, c: '#fff', w: 700 }); D.text(g, 480, 445, `${w} 厘米`, { s: 22 }); });
    S(`${w * w} 平方厘米合多少平方分米？100 平方厘米是 1 平方分米，${w * w} 里有 ${w * w / 100} 个 100。`, async sc => topEq(sc, `${w * w} cm² = ${w * w / 100} dm²`),
      { q: `${w * w} 平方厘米 = 多少平方分米？`, opts: shuffle(uniq([w * w / 100, w * w / 10, w])), a: w * w / 100, ok: '对！', no: `${w * w} ÷ 100 = ${w * w / 100}。` });
  } else if (mode === 'floor') {
    const A = rl * 10, B = rw * 10, cx = A / ts, cy = B / ts, n = cx * cy, k = Math.min(600 / A, 300 / B), RW = A * k, RH = B * k, X = 450 - RW / 2, ar = rl * rw * 100;
    S(`${room}长 ${rl} 米、宽 ${rw} 米，用边长 ${ts} 分米的正方形地砖铺满，要多少块？先换成同样的单位：${rl} 米 = ${A} 分米，${rw} 米 = ${B} 分米。`, async sc => { D.rect(sc.m, X, 120, RW, RH, { f: '#F7F3EA', s: INK.ink, sw: 3, r: 0 }); D.text(sc.m, 450, 100, `${rl} 米 = ${A} 分米`, { s: 22 }); D.text(sc.m, X - 15, 120 + RH / 2, `${rw} 米 = ${B} 分米`, { s: 20, a: 'end' }); });
    S(`沿着长边，${A} ÷ ${ts} = ${cx}，能铺 ${cx} 块；沿着宽边，${B} ÷ ${ts} = ${cy}，能铺 ${cy} 行。`, async sc => { await showCells(tileGrid(sc.m, X, 120, cx, cy, ts * k, '#D8C3A0'), 15); },
      { q: '一共要多少块地砖？', opts: shuffle(uniq([n, cx + cy, rl * rw * 10])), a: n, ok: `对，${cx} × ${cy} = ${n} 块。`, no: `每行 ${cx} 块，${cy} 行，${cx} × ${cy} = ${n} 块。` });
    if (ts * ts < 10) S(`另一种方法：${room}面积 ${rl} × ${rw} = ${rl * rw} 平方米 = ${ar} 平方分米，一块地砖 ${ts} × ${ts} = ${ts * ts} 平方分米，${ar} ÷ ${ts * ts} = ${n}（块）。两种方法都对！`, async sc => topEq(sc, `${cx} × ${cy} = ${n}（块）　${ar} ÷ ${ts * ts} = ${n}（块）`, 40, 28));
    else S(`每行 ${cx} 块，铺 ${cy} 行：${cx} × ${cy} = ${n}（块）。关键是先把米换成分米，单位统一了才能除。想一想：地砖边长换成 2 分米，要多少块？`, async sc => topEq(sc, `${cx} × ${cy} = ${n}（块）`));
  } else {
    S('数学书封面长约 26 厘米、宽约 18 厘米，面积大约 26 × 18 = 468 平方厘米，约 5 平方分米。', async sc => { D.rect(sc.m, 360, 140, 130, 180, { f: '#E7F0FA', s: INK.sky, sw: 3, r: 4 }); D.text(sc.m, 425, 230, '📘', { s: 60 }); });
    S('把数学书放在课桌上，看看课桌面大约有几本书那么大。有几本，课桌面就大约是几个封面的面积。', async sc => { D.rect(sc.m, 150, 110, 660, 300, { f: 'none', s: '#8B5A2B', sw: 5, r: 6, dash: '12 6' }); });
    S('用一个已经知道大小的"标准"去估更大的面积，这就是估一估。量一量你的课桌，算一算！', async sc => topEq(sc, '用"标准"去估面积'));
  }
  return { title, setup, steps, why: { rect: '长方形面积 = 长 × 宽，因为每行的个数是长，行数是宽。', dm2: '1 平方分米 = 100 平方厘米，面积单位相邻的进率是 100。', floor: '铺地砖：先统一单位，再看长边、宽边各能铺几块。' }[mode] || '面积是物体表面或封闭图形的大小；量面积要用面积单位（平方厘米、平方分米、平方米）。', ask: mode === 'dm2' ? '为什么面积单位的进率是 100，长度单位却是 10？' : '面积和周长有什么不一样？' };
}
/** 方向：face 面向东说四方 / map 平面图上北下南 / eight 八个方向 */
function T_dir({ mode, places, story, title, qs = [] }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  const rose = (g, cx, cy, R, eight) => { const L = eight ? ['北', '东北', '东', '东南', '南', '西南', '西', '西北'] : ['北', '东', '南', '西']; L.forEach((t, i) => { const a = i / L.length * Math.PI * 2; D.line(g, cx, cy, cx + Math.sin(a) * R, cy - Math.cos(a) * R, { c: t === '北' ? INK.red : '#9aa3ad', w: t.length > 1 ? 2 : 3 }); D.text(g, cx + Math.sin(a) * (R + 26), cy - Math.cos(a) * (R + 26), t, { s: t.length > 1 ? 20 : 26, w: 700, c: t === '北' ? INK.red : INK.ink }); }); };
  if (mode === 'face') {
    S('早晨，太阳从东方升起。我们面向太阳站好，前面就是东。', async sc => { D.text(sc.m, 760, 140, '🌅', { s: 70 }); const kid = D.g(480, 300, 'main'); D.text(kid, 0, 0, '🧍', { s: 80 }); await kid.pop(); D.text(sc.m, 700, 300, '前：东', { s: 30, w: 700, c: INK.red }); });
    S('背对着的方向是西；左手边是北，右手边是南。', async sc => { D.text(sc.m, 260, 300, '后：西', { s: 30, w: 700 }); D.text(sc.m, 480, 160, '左：北', { s: 30, w: 700 }); D.text(sc.m, 480, 440, '右：南', { s: 30, w: 700 }); },
      { q: '东和哪个方向相对？', opts: ['西', '南', '北'], a: '西', ok: '对，东与西相对，南与北相对。', no: '东与西相对，北与南相对。' });
    S('东与西相对，南与北相对。你转个身，东南西北变了吗？没有变！变的是前后左右。', async sc => topEq(sc, '东 ↔ 西　　南 ↔ 北'));
  } else {
    const P = places; // [{n, x, y}] x,y 是 -1..1 的格子位置（北在上）
    S(mode === 'eight' ? '在东和北的中间是东北，东和南的中间是东南，西和北的中间是西北，西和南的中间是西南。' : '地图通常按"上北下南、左西右东"来画，右上角的箭头指的方向就是北。', async sc => { rose(sc.m, 820, 140, 60, mode === 'eight'); });
    S('看示意图，把每个地方放到它的位置上。', async sc => { for (const p of P) { const g = D.g(380 + p.x * 210, 290 + p.y * 150, 'main', 0); D.rect(g, -66, -28, 132, 56, { f: p.c || '#FBF1D8', s: '#c9c2b4', r: 14 }); D.text(g, 0, 0, p.n, { s: 22, w: 700 }); await g.pop(260); } });
    for (const q of qs) S(q.say, async sc => { const a = P.find(p => p.n === q.from), b = P.find(p => p.n === q.to); if (a && b) { const A = D.arc(D.g(0, 0, 'top'), 380 + a.x * 210, 290 + a.y * 150, 380 + b.x * 210, 290 + b.y * 150, { c: INK.red, h: 30 }); await D.draw(A.p, 600); } }, q.ask);
    S(mode === 'eight' ? '八个方向：东、南、西、北、东北、东南、西北、西南。说"在……的……方向"时，要先找准"谁是中心"。' : '说位置时，要说清楚"谁在谁的哪一面"：教学楼在操场的北面，反过来，操场在教学楼的南面。', async sc => topEq(sc, mode === 'eight' ? '八个方向' : '上北下南　左西右东'));
  }
  return { title, setup, steps, why: '地图上一般是上北下南、左西右东；东与西相对，南与北相对。说位置要先找准中心（观察点）。', ask: '"A 在 B 的东面"，那 B 在 A 的哪一面？为什么？' };
}
/** 年、月、日：months 大月小月（拳头记法）/ leap 平年闰年 */
function T_cal({ mode, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  if (mode === 'months') {
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    S('一年有 12 个月。有的月 31 天，叫大月；有的月 30 天，叫小月；2 月最特别。', async sc => { days.forEach((d, i) => { const g = D.g(90 + (i % 6) * 135, 130 + Math.floor(i / 6) * 120, 'main', 0); D.rect(g, -55, -40, 110, 84, { f: d === 31 ? '#FBE5E1' : d === 30 ? '#E7F0FA' : '#FBF1D8', s: '#c9c2b4', r: 12 }); D.text(g, 0, -14, `${i + 1} 月`, { s: 22, w: 700 }); D.text(g, 0, 18, d === 28 ? '28/29 天' : `${d} 天`, { s: 18 }); g.pop(); }); await bwait(600); });
    S('用拳头记：从食指的骨节数起，凸起来的是大月，凹下去的是小月。数到小指以后，再从食指的骨节开始数。', async sc => { const g = D.g(0, 0, 'main'); const ks = [1, 0, 1, 0, 1, 0, 1]; const seq = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; for (let i = 0; i < 7; i++) { const x = 230 + i * 70, up = ks[i]; D.circ(g, x, 430 - (up ? 30 : 0), up ? 26 : 16, { f: up ? '#F2A69A' : '#E7D7C3', s: '#b5654a', sw: 2 }); } for (let k = 0; k < 12; k++) { const i = k < 7 ? k : k - 7, x = 230 + i * 70, up = ks[i]; D.text(g, x, 430 - (up ? 30 : 0) + (k < 7 ? 0 : 0) - (k >= 7 ? 46 : 0) - 0, seq[k], { s: 18, w: 700, c: up ? INK.red : INK.sky }); await bwait(200); } },
      { q: '7 月和 8 月是大月还是小月？', opts: ['都是大月', '7 月大，8 月小', '都是小月'], a: '都是大月', ok: '对！7 月、8 月连着两个大月，都是 31 天。', no: '7 月和 8 月都是大月，各 31 天。' });
    S('还可以背儿歌："一三五七八十腊，三十一天永不差。"腊月就是 12 月。', async sc => topEq(sc, '大月：1、3、5、7、8、10、12 月（31 天）', 40, 28));
  } else {
    const ys = []; for (let y = 2013; y <= 2024; y++) ys.push(y);
    S('看看 2013 年到 2024 年，每年 2 月有几天。', async sc => { ys.forEach((y, i) => { const leap = y % 4 === 0, g = D.g(110 + (i % 6) * 140, 150 + Math.floor(i / 6) * 120, 'main', 0); D.rect(g, -60, -40, 120, 84, { f: leap ? '#FFE07A' : '#fff', s: '#c9c2b4', r: 12 }); D.text(g, 0, -14, `${y} 年`, { s: 20, w: 700 }); D.text(g, 0, 18, `2 月 ${leap ? 29 : 28} 天`, { s: 18, c: leap ? INK.red : INK.ink }); g.pop(); }); await bwait(800); },
      { q: '2 月有 29 天的年份，每隔几年出现一次？', opts: ['4 年', '2 年', '10 年'], a: '4 年', ok: '对，每 4 年一次！', no: '2016、2020、2024，每 4 年一次。' });
    S('2 月有 28 天的是平年，有 29 天的是闰年。平年全年 365 天，闰年全年 366 天。', async sc => topEq(sc, '平年 365 天　闰年 366 天'));
    S('公历年份是 4 的倍数的，一般是闰年。2016 ÷ 4 = 504，没有余数，2016 年是闰年。（整百的年份要是 400 的倍数才是闰年，比如 2000 年。）为什么要有闰年？地球绕太阳一圈大约是 365 天 6 小时，4 年多出来大约 1 天。', async sc => topEq(sc, '年份 ÷ 4 没有余数 → 一般是闰年', 40, 28));
  }
  return { title, setup, steps, why: mode === 'months' ? '大月 31 天：1、3、5、7、8、10、12 月；小月 30 天：4、6、9、11 月；2 月平年 28 天，闰年 29 天。' : '平年 365 天，2 月 28 天；闰年 366 天，2 月 29 天；年份是 4 的倍数的一般是闰年。', ask: '为什么每 4 年要多出一天？' };
}
/** 小数：m 几米几分米 / cmp 比大小排名次 / money 元角加减 / change 够不够 */
function T_dec({ mode, story, title, list, have = 10, spent = 6.8, b = 2.5, c = 0.6 }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  if (mode === 'm') {
    S('把 1 米平均分成 10 份，每份是 1 分米。1 分米是 1 米的 1/10，还可以写成 0.1 米。', async sc => { const p = fracPic(sc.m, 480, 200, 10, 0, { kind: 'rect', W: 760, H: 60, c: INK.sky }); for (let i = 1; i <= 10; i++) D.text(sc.m, 100 + (i - 0.5) * 76, 250, `0.${i === 10 ? '' : i}`.replace(/^0\.$/, '1'), { s: 16, c: '#6D6472' }); p.paint(1); D.text(sc.m, 138, 150, '0.1 米', { s: 22, c: INK.sky, w: 700 }); });
    S('3 分米是 3/10 米，写成 0.3 米。', async sc => { const p = fracPic(sc.m, 480, 330, 10, 3, { kind: 'rect', W: 760, H: 50, c: INK.gold }); D.text(sc.m, 214, 380, '0.3 米', { s: 22, c: '#b98315', w: 700 }); },
      { q: '1 米 3 分米，只用"米"作单位，是多少米？', opts: ['1.3 米', '13 米', '1.03 米'], a: '1.3 米', ok: '对！1 米加 0.3 米，就是 1.3 米。', no: '1 米 3 分米 = 1 米 + 0.3 米 = 1.3 米。' });
    S('1.3 读作"一点三"。小数点左边是整数部分，右边是小数部分。像 0.1、0.3、1.3 这样的数，都是小数。', async sc => topEq(sc, '1 米 3 分米 = 1.3 米'));
  } else if (mode === 'cmp') {
    const L = list, x0 = 120, x1 = 860, px = v => x0 + v / 1.5 * (x1 - x0);
    S('把成绩都放到"米尺"上看一看。', async sc => { D.line(sc.m, x0, 300, x1, 300, { w: 3 }); for (let v = 0; v <= 15; v++) { D.line(sc.m, px(v / 10), 290, px(v / 10), 310, { w: v % 10 ? 1.5 : 3 }); if (v % 5 === 0) D.text(sc.m, px(v / 10), 330, (v / 10).toFixed(1).replace('.0', ''), { s: 18 }); } for (const [n, v] of L) { const g = D.g(px(v), 300, 'main', 0); D.circ(g, 0, 0, 8, { f: INK.red, s: '#fff', sw: 2 }); D.text(g, 0, -28, `${n} ${v}`, { s: 18, w: 700 }); g.pop(); await bwait(250); } });
    S('越往右越大。也可以先比整数部分：1.2 和 1.1 的整数部分都是 1，再比小数部分，2 比 1 大。0.8 和 0.9 的整数部分是 0，比 1 点几都小。', async () => { },
      { q: '谁跳得最高？', opts: L.map(x => x[0]), a: [...L].sort((p, q) => q[1] - p[1])[0][0], ok: '对！', no: '看最右边的那个。' });
    S(`名次：${[...L].sort((p, q) => q[1] - p[1]).map(x => `${x[0]} ${x[1]}`).join(' > ')}。比较小数，先比整数部分，整数部分一样再比小数部分。`, async sc => topEq(sc, [...L].sort((p, q) => q[1] - p[1]).map(x => x[1]).join(' > ')));
  } else if (mode === 'money') {
    S('0.8 元是 8 角，0.6 元是 6 角。8 角 + 6 角 = 14 角。', async sc => { for (let i = 0; i < 14; i++) { const g = D.g(140 + (i % 10) * 70, 170 + Math.floor(i / 10) * 80, 'main', 0); D.circ(g, 0, 0, 26, { f: i < 8 ? INK.gold : '#E9C46A', s: '#b98315', sw: 2 }); D.text(g, 0, 0, '1角', { s: 15, w: 700 }); g.pop(); await bwait(60); } });
    S('14 角里有 10 角，10 角是 1 元，还剩 4 角，所以是 1.4 元。', async sc => { const h = D.hl(105, 140, 705, 64); }, { q: '0.8 + 0.6 = ？', opts: ['1.4', '0.14', '14'], a: '1.4', ok: '对！', no: '14 角 = 1 元 4 角 = 1.4 元。' });
    S('列竖式时，小数点要对齐，也就是相同数位对齐，再像整数一样计算，最后点上小数点：0.8 + 0.6 = 1.4，0.8 − 0.6 = 0.2。', async sc => topEq(sc, '0.8 + 0.6 = 1.4　　0.8 − 0.6 = 0.2'));
  } else {
    const t = v => Math.round(v * 10), f = v => (v / 10).toFixed(1).replace(/\.0$/, ''), H = t(have), P = t(spent), Bv = t(b), Cv = t(c), R = H - P, Wt = Bv + Cv, ok = Wt <= R, cmp = Wt < R ? '<' : Wt > R ? '>' : '=';
    S(`小丽有 ${f(H)} 元，买了一个 ${f(P)} 元的东西，还剩多少？${f(H)} − ${f(P)} = ${f(R)}（元）。`, async sc => { const g = D.g(480, 200, 'main', 0); D.text(g, 0, 0, `${f(H)} − ${f(P)} = ${f(R)}（元）`, { s: 40, w: 700 }); await g.pop(); });
    S(`她还想买 ${f(Bv)} 元和 ${f(Cv)} 元的两样东西，钱够吗？可以先算这两样一共多少：${f(Bv)} + ${f(Cv)} = ${f(Wt)}（元）。`, async sc => { const g = D.g(480, 290, 'main', 0); D.text(g, 0, 0, `${f(Bv)} + ${f(Cv)} = ${f(Wt)}（元）`, { s: 36, w: 700, c: INK.sky }); await g.pop(); },
      { q: `${f(Wt)} 元和剩下的 ${f(R)} 元比，够吗？`, opts: ['够', '不够'], a: ok ? '够' : '不够', ok: `对，${f(Wt)} ${cmp} ${f(R)}，钱${ok ? '够了' : '不够'}。`, no: `${f(Wt)} ${cmp} ${f(R)}，钱${ok ? '是够的' : '不够'}。` });
    S(ok ? `也可以接着减：${f(R)} − ${f(Bv)} = ${f(R - Bv)}（元），${f(R - Bv)} 元不比 ${f(Cv)} 元少，也够。想一想：如果第二样换成 ${f(R - Bv + 3)} 元的，还够吗？` : `还差 ${f(Wt)} − ${f(R)} = ${f(Wt - R)}（元）。想一想：只买其中一样，够吗？`, async sc => topEq(sc, `${f(Wt)} ${cmp} ${f(R)}，钱${ok ? '够了' : '不够'}`));
  }
  return { title, setup, steps, why: '1 分米 = 0.1 米，1 角 = 0.1 元。比较小数先比整数部分；小数加减要把小数点对齐。', ask: '为什么小数加减要把小数点对齐？' };
}
/** 搭配：digits 用数字组两位数 / clothes 上装配下装 / games 每两个班赛一场 */
function T_combo({ mode, nums = [0, 1, 3, 5], A = 2, B = 3, n = 4, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  if (mode === 'digits') {
    const tens = nums.filter(x => x), all = [];
    tens.forEach(t => nums.filter(o => o !== t).forEach(o => all.push(t * 10 + o)));
    S(`${nums.includes(0) ? '十位上不能是 0（不然就不是两位数了）。' : ''}先把 ${tens[0]} 写在十位上，个位上可以写剩下的数。`, async sc => { tens.forEach((t, i) => { D.circ(sc.m, 180 + i * 260, 150, 30, { f: '#FBE5E1', s: INK.red, sw: 2 }); D.text(sc.m, 180 + i * 260, 150, t, { s: 28, w: 700 }); }); for (let i = 0; i < tens.length; i++) { const t = tens[i], os = nums.filter(o => o !== t); for (let j = 0; j < os.length; j++) { const x = 100 + i * 260 + j * 80, l = D.line(sc.m, 180 + i * 260, 180, x, 290, { c: '#c9c2b4', w: 2 }); await D.draw(l, 200); D.text(sc.m, x, 320, t * 10 + os[j], { s: 26, w: 700, c: INK.sky }); } } },
      { q: '一共能组成几个没有重复数字的两位数？', opts: shuffle(uniq([all.length, nums.length * (nums.length - 1), nums.length * nums.length])), a: all.length, ok: `对，${all.length} 个！`, no: `数一数：${all.join('、')}，一共 ${all.length} 个。` });
    S(`${tens.length} 个数可以放十位，每个十位对应 ${nums.length - 1} 个个位：${tens.length} × ${nums.length - 1} = ${all.length}。按顺序写，就能不重不漏。`, async sc => topEq(sc, `${tens.length} × ${nums.length - 1} = ${all.length}（个）`));
  } else if (mode === 'clothes') {
    S(`有 ${A} 件上装、${B} 件下装，每次各选 1 件。用 A 表示上装，B 表示下装，一条线表示一种搭配。`, async sc => { for (let i = 0; i < A; i++) { D.rect(sc.m, 300 + i * 300 - 50, 120, 100, 60, { f: '#FBE5E1', s: INK.red, r: 14 }); D.text(sc.m, 300 + i * 300, 150, `A${i + 1} 👕`, { s: 22, w: 700 }); } for (let j = 0; j < B; j++) { D.rect(sc.m, 200 + j * 280 - 50, 380, 100, 60, { f: '#E7F0FA', s: INK.sky, r: 14 }); D.text(sc.m, 200 + j * 280, 410, `B${j + 1} 👖`, { s: 22, w: 700 }); } });
    S(`每件上装都可以和 ${B} 件下装搭配，连一连。`, async sc => { let k = 0; for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const l = D.line(sc.m, 300 + i * 300, 180, 200 + j * 280, 380, { c: [INK.red, INK.plum][i % 2], w: 3 }); await D.draw(l, 300); k++; } },
      { q: '一共有几种搭配方法？', opts: shuffle(uniq([A * B, A + B, A * B + 1])), a: A * B, ok: `对，${A} × ${B} = ${A * B} 种。`, no: `数一数连线：${A * B} 条，${A} × ${B} = ${A * B} 种。` });
    S(`一件上装配 ${B} 种，${A} 件上装就是 ${A} 个 ${B}：${A} × ${B} = ${A * B}（种）。`, async sc => topEq(sc, `${A} × ${B} = ${A * B}（种）`));
  } else {
    const pts = Array.from({ length: n }, (_, i) => [480 + Math.cos(i / n * Math.PI * 2 - Math.PI / 2) * 170, 280 + Math.sin(i / n * Math.PI * 2 - Math.PI / 2) * 170]), pairs = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
    S(`${n} 个班，每 2 个班踢一场。1 班要和其他 ${n - 1} 个班各踢一场。`, async sc => { pts.forEach(([x, y], i) => { D.circ(sc.m, x, y, 34, { f: '#FBF1D8', s: '#b98315', sw: 3 }); D.text(sc.m, x, y, `${i + 1}班`, { s: 20, w: 700 }); }); });
    S('把每两个班连一条线，一条线就是一场。注意 1 班和 2 班踢，就是 2 班和 1 班踢，不能重复数！', async sc => { for (const [i, j] of pairs) { const l = D.line(D.g(0, 0, 'bg'), pts[i][0], pts[i][1], pts[j][0], pts[j][1], { c: INK.jade, w: 3 }); await D.draw(l, 320); } },
      { q: '一共要踢几场？', opts: shuffle(uniq([pairs.length, n * (n - 1), n])), a: pairs.length, ok: `对，${pairs.length} 场。`, no: `数连线：${pairs.length} 条，${pairs.length} 场。${n} × ${n - 1} = ${n * (n - 1)} 把每场数了两次。` });
    S(`1 班踢 ${n - 1} 场，2 班再踢 ${n - 2} 场（和 1 班的已经算过了）……${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${pairs.length}（场）。`, async sc => topEq(sc, `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${pairs.length}（场）`));
  }
  return { title, setup, steps, why: '搭配问题要有顺序地想：先固定一个，再一个一个配，这样不重复、不遗漏。', ask: mode === 'games' ? `为什么不能用 ${n} × ${n - 1} 来算比赛场数？` : '怎样才能保证不漏掉、不重复？' };
}
/** 复式统计表：两张单式表合成一张 */
function T_table({ items = ['足球', '篮球', '游泳', '乒乓球', '跳绳', '踢毽子'], a = [8, 6, 3, 4, 2, 1], b = [2, 1, 4, 5, 7, 6], na = '男生', nb = '女生', story, title }) {
  const cw = 92, x0 = 190;
  const tbl = (g, y, head, rows) => { rows.forEach((r, ri) => r.forEach((v, ci) => { const x = ci ? x0 + (ci - 1) * cw : x0 - 120; D.rect(g, x, y + ri * 44, ci ? cw : 120, 44, { f: ri === 0 ? '#E7F0FA' : '#fff', s: '#c9c2b4', r: 0 }); D.text(g, x + (ci ? cw : 120) / 2, y + ri * 44 + 22, v, { s: ci || ri ? 19 : 17, w: ri === 0 || ci === 0 ? 700 : 400 }); })); if (head) D.text(g, 480, y - 18, head, { s: 20, w: 700 }); };
  const setup = () => { const sc = {}; topEq(sc, title); sc.t1 = D.g(0, 0, 'main'); tbl(sc.t1, 110, `${na}最喜欢的运动项目`, [['项目', ...items], ['人数', ...a]]); sc.t2 = D.g(0, 0, 'main'); tbl(sc.t2, 250, `${nb}最喜欢的运动项目`, [['项目', ...items], ['人数', ...b]]); return sc; };
  const steps = [{ say: story }, { say: '这两张表有什么一样的地方？', ask: { q: '两张表哪里一样？', opts: shuffle(['运动项目一样', '人数一样', '都没有一样的']), a: '运动项目一样', ok: '对！项目都一样，只是调查的人不一样。', no: '项目是一样的，只是一张是男生、一张是女生。' } },
    { say: `项目一样，就可以合成一张表：第一行写项目，下面一行写${na}，再一行写${nb}，还可以加一行"合计"。`, do: async sc => { await Promise.all([sc.t1.to({ o: 0 }, 400), sc.t2.to({ o: 0 }, 400)]); const g = D.g(0, 0, 'main', 0); tbl(g, 130, `${na}、${nb}最喜欢的运动项目`, [['项目', ...items], [na, ...a], [nb, ...b], ['合计', ...a.map((v, i) => v + b[i])]]); await g.to({ o: 1 }, 500); sc.t3 = g; } },
    { say: `合在一起，一眼就能比较：${na}最喜欢${items[a.indexOf(Math.max(...a))]}，${nb}最喜欢${items[b.indexOf(Math.max(...b))]}，合起来最喜欢的是${items[a.map((v, i) => v + b[i]).indexOf(Math.max(...a.map((v, i) => v + b[i])))]}。`, ask: { q: '复式统计表比两张单式表好在哪里？', opts: shuffle(['方便比较', '字更少', '数字更大']), a: '方便比较', ok: '对！放在一起，方便比较和分析。', no: '复式统计表把数据放在一起，方便比较。' } },
    { say: '从表里你还能发现什么？你能提一个用表里数据解决的问题吗？比如"喜欢跳绳的女生比男生多几人？"', do: async sc => topEq(sc, '复式统计表：方便比较') }];
  return { title, setup, steps, why: '把项目相同的几张单式统计表合成一张复式统计表，数据放在一起，更方便比较和分析。', ask: '你能根据这张表提出一个数学问题吗？' };
}
/** 线段图：more 比一个数多几（求大数）/ rest 总数去掉一部分（求剩下的） */
function T_bar({ mode = 'more', a, b, A = '故事书', B = '科技书', u = '本', story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], S = (say, f, ask) => steps.push(ask ? { say, do: f, ask } : { say, do: f });
  const k = 560 / (a + b), x0 = 230;
  const bar = async (x, y, len, c, t) => { const r = D.rect(D.g(0, 0, 'main'), x, y, 1, 40, { f: c, s: 'none', r: 4 }); const o = { w: 1 }; await tween(o, { w: len }, 700, 'out', () => r.setAttribute('width', o.w)); if (t !== '') D.text(D.g(0, 0, 'main'), x + len / 2, y + 20, t, { s: 20, w: 700, c: '#fff' }); };
  if (mode === 'more') {
    S(`先画${A}：${a} ${u}，用一条线段表示。`, async sc => { D.text(sc.m, x0 - 14, 170, A, { s: 22, w: 700, a: 'end' }); await bar(x0, 150, a * k, INK.gold, a); });
    S(`${B}比${A}多 ${b} ${u}：先画和${A}一样长的一段，再接上多出来的 ${b} ${u}。`, async sc => { D.text(sc.m, x0 - 14, 270, B, { s: 22, w: 700, a: 'end' }); await bar(x0, 250, a * k, INK.sky, a); await bar(x0 + a * k + 2, 250, b * k, INK.red, b); D.brace(sc.m, x0 + a * k + 2, x0 + (a + b) * k + 2, 296, { t: `多 ${b} ${u}`, s: 20 }); },
      { q: `${B}有多少${u}，怎样列式？`, opts: shuffle([`${a} + ${b}`, `${a} − ${b}`, `${a} + ${a}`]), a: `${a} + ${b}`, ok: '对！和它一样多的部分，加上多出来的部分。', no: `看线段图：${B} = 和${A}一样多的 ${a}，再加多出来的 ${b}。` });
    S(`${a} + ${b} = ${a + b}（${u}）。求"比一个数多几"的数，用加法。可要小心：看到"多"不一定都用加法，要先看清楚谁多、要求的是谁。`, async sc => topEq(sc, `${a} + ${b} = ${a + b}（${u}）`));
  } else {
    S(`一共 ${a + b} ${u}，画一条长线段表示总数。`, async sc => { await bar(x0, 220, (a + b) * k, '#b9b2a6', ''); D.brace(sc.m, x0, x0 + (a + b) * k, 210, { down: -1, t: `一共 ${a + b} ${u}`, s: 20 }); });
    S(`已经付了 ${a} ${u}，把这一段涂上颜色；剩下的一段，就是还要付的。`, async sc => { await bar(x0, 220, a * k, INK.gold, a); D.brace(sc.m, x0 + a * k, x0 + (a + b) * k, 268, { t: '还要付？', s: 20, tc: INK.red }); },
      { q: '还要付多少，怎样列式？', opts: shuffle([`${a + b} − ${a}`, `${a + b} + ${a}`, `${a} − ${b}`]), a: `${a + b} − ${a}`, ok: '对！从总数里去掉已经付的。', no: `总数 ${a + b} 去掉已经付的 ${a}：${a + b} − ${a}。` });
    S(`${a + b} − ${a} = ${b}（${u}）。从总数里去掉一部分，求另一部分，用减法。验算：${b} + ${a} = ${a + b}。`, async sc => topEq(sc, `${a + b} − ${a} = ${b}（${u}）`));
  }
  return { title, setup, steps, why: '画线段图，把数量之间的关系画出来：求比一个数多几的数用加法；从总数里去掉一部分求另一部分用减法。', ask: '画线段图有什么好处？' };
}
/** 数字编码：把一串数字分成几段，每段表示一种信息 */
function T_code({ code, parts, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }], cols = [INK.red, INK.sky, INK.jade, INK.gold, INK.plum], W = Math.min(84, 820 / code.length), X = 480 - code.length * W / 2;
  steps.push({ say: `这是一串编码：${code.split('').join(' ')}。一下子看不懂，我们把它分成几段。`, do: async sc => { for (let i = 0; i < code.length; i++) { D.text(sc.m, X + i * W + W / 2, 200, code[i], { s: 36, w: 700 }); if (!BD.fast) await bwait(60); } } });
  let at = 0; const segs = parts.map(([n, t], i) => { const s = { from: at, n, t, c: cols[i % cols.length], txt: code.slice(at, at + n) }; at += n; return s; });
  steps.push({ say: segs.map(s => `${s.txt} 表示${s.t}`).join('；') + '。', do: async sc => { for (let i = 0; i < segs.length; i++) { const s = segs[i], x1 = X + s.from * W + 3, x2 = X + (s.from + s.n) * W - 3; D.rect(D.g(0, 0, 'bg'), x1, 170, x2 - x1, 60, { f: s.c, s: 'none', r: 8, o: 0.22 }); D.brace(sc.m, x1, x2, x2 - x1 < 120 && i % 2 ? 300 : 240, { t: s.t, s: x2 - x1 < 120 ? 17 : 19, tc: s.c, c: s.c }); await bwait(BD.fast ? 0 : 400); } } });
  const pick = segs[Math.min(1, segs.length - 1)];
  steps.push({ say: '编码有规律：每一段放什么都是先规定好的。', ask: { q: `"${pick.txt}" 这一段表示什么？`, opts: shuffle(segs.slice(0, 3).map(s => s.t)), a: pick.t, ok: '对！', no: `这一段表示${pick.t}。` } });
  steps.push({ say: '用数字编码，又短又清楚，还不会重复。你能给自己设计一个学号吗？', do: async sc => topEq(sc, '编码：分段表示信息') });
  return { title, setup, steps, why: '数字编码把一串数字分成几段，每段表示一种信息（比如年份、班级、座号、性别），规定好了就能看懂。', ask: '为什么学号、身份证号不能重复？' };
}
