'use strict';
/* ============ 四年级上册：例题讲解模板 · 第 6 单元 除数是两位数的除法 ============ */

/** 口算除法：几个十除以几个十（一捆小棒 = 10 根） */
function T4_divOral({ a, b, title, story, extra = [] }) {
  const n = a / 10, k = b / 10, q = a / b, per = Math.min(n, k * Math.max(1, Math.floor(8 / k))), setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const bundle = (g, x, y, c) => { D.rect(g, x, y, 44, 76, { f: c, s: '#8a6a30', sw: 2, r: 8 }); for (let i = 1; i < 5; i++) D.line(g, x + 4, y + i * 15, x + 40, y + i * 15, { c: '#8a6a3066', w: 1.5 }); D.rect(g, x - 2, y + 30, 48, 12, { f: '#E8C27A', s: '#8a6a30', sw: 1.5, r: 3 }); };
  const gap = n / per > 2 ? 82 : 100, pos = i => [70 + (i % per) * 56 + Math.floor((i % per) / k) * 10, 100 + Math.floor(i / per) * gap];
  const steps = [
    { say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.text(g, 480, 100, `${a} ÷ ${b} = ？`, { s: 54, w: 700, c: INK.plum }); await g.pop(); sc.t = g; } },
    { say: `${a} 根小棒，10 根扎成一捆，就是 ${n} 捆。每 ${b} 根（${k} 捆）分给一个班。`, do: async sc => { sc.t.to({ y: -20 }, 300); sc.bd = []; for (let i = 0; i < n; i++) { const g = D.g(0, 0, 'main', 0); bundle(g, pos(i)[0], pos(i)[1] + 40, '#F6D8A2'); sc.bd.push(g); g.pop(180); await bwait(60); } D.text(sc.m, 480, 80, `${a} 根 = ${n} 个十`, { s: 28, w: 700, c: '#a8680c' }); } },
    { say: `${k} 捆分给一个班，看看一共能分给几个班：每 ${k} 捆圈一圈。`, do: async sc => { for (let j = 0; j < q; j++) { const [x0, y0] = pos(j * k), [x1] = pos(j * k + k - 1); const g = D.g(0, 0, 'top', 0); D.rect(g, x0 - 8, y0 + 32, x1 - x0 + 60, 92, { f: 'none', s: INK.red, sw: 3, r: 14 }); D.text(g, (x0 + x1 + 44) / 2, y0 + 140, `第 ${j + 1} 个班`, { s: 20, w: 700, c: INK.red }); await g.pop(); await bwait(250); } },
      ask: { q: `${a} 里面有几个 ${b}？`, opts: H4.nums(q, [q + 1, q * 2, Math.max(1, q - 1)]).map(String).sort(), a: String(q), hint: `${n} 个十里面有几个 ${k} 个十？`, ok: '对！', no: `${n} 个十里面有 ${q} 个 ${k} 个十。` } },
    { say: `用算式表示：${n} 个十 ÷ ${k} 个十 = ${q}，也就是 ${n} ÷ ${k} = ${q}，所以 ${a} ÷ ${b} = ${q}。整十数除以整十数，可以看成几个十除以几个十。`, do: async sc => { await H4.pop(480, 445, `${n} ÷ ${k} = ${q}　所以　${a} ÷ ${b} = ${q}`, { s: 40, w: 700, c: INK.red }); } }];
  extra.forEach(e => steps.push({ say: e.say, do: async sc => { sc.ex?.fade(100); sc.ex = await H4.pop(480, 498, e.t, { s: 32, w: 700, c: INK.sky }); } }));
  return { title, setup, steps, tryit: () => { const B = ri(2, 9) * 10, Q = ri(2, 9); return { q: `${B * Q} ÷ ${B} = ？`, a: String(Q), opts: H4.nums(Q, [Q + 1, Q * 10, Math.max(1, Q - 1), Q + 2]).map(String).sort(), explain: `${B * Q / 10} 个十 ÷ ${B / 10} 个十 = ${Q}。` }; },
    why: '整十数除以整十数，可以看成几个十除以几个十：把末尾的 0 先放一放，用表内除法算，商不变。遇到不是整十的除数，就把它看作接近的整十数来估商。', ask: `为什么 ${a} ÷ ${b} 可以想成 ${n} ÷ ${k}？` };
}

/** 笔算除法的演示：plan 由每道题自己写（试商、调商、商 0 都能表示） */
function T4_ldiv({ probs, title, story, tryit, why, ask }) {
  const cw = 46, X0 = 470, rowY = r => 215 + r * 62, xd = i => X0 + i * cw, setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const init = (sc, pr) => {
    sc.cur?.el.remove(); const g = D.g(0, 0, 'main'); sc.cur = g; sc.reg = {}; sc.pr = pr; const s = String(pr.a), L = s.length;
    D.text(g, X0 - cw / 2 - 52, rowY(0), String(pr.b), { s: 40, w: 700, c: INK.sky });
    D.path(g, `M${X0 - cw / 2 - 14} ${rowY(0) + 26} Q${X0 - cw / 2 - 2} ${rowY(0)} ${X0 - cw / 2} ${rowY(0) - 26} L${X0 + L * cw - cw / 2 + 4} ${rowY(0) - 26}`, { c: INK.ink, w: 3 });
    sc.dd = s.split('').map((d, i) => D.text(g, xd(i), rowY(0), d, { s: 40, w: 700 }));
  };
  const put = (sc, key, x, y, t, o) => { sc.reg[key]?.el.remove(); const e = D.g(0, 0, 'main', 0); sc.reg[key] = e; D.text(e, x, y, t, o); return e.pop(220); };
  const num = (sc, key, val, end, r, o = {}) => { sc.reg[key]?.el.remove(); const e = D.g(0, 0, 'main', 0); sc.reg[key] = e; const str = String(val); str.split('').forEach((d, i) => D.text(e, xd(end - (str.length - 1 - i)), rowY(r), d, { s: 40, w: 700, c: o.bring && i === str.length - 1 ? INK.sky : (o.c || INK.ink) }));
    if (o.line) D.line(e, xd(end - str.length + 1) - cw * 0.5 - 8, rowY(r) - 27, xd(end) + cw * 0.5, rowY(r) - 27, { w: 3 }); if (o.sign) D.text(e, xd(end - str.length) - 6, rowY(r), '−', { s: 34, c: INK.red, w: 700 });
    if (o.bring !== undefined) { const ar = D.g(0, 0, 'main', 0); sc.reg[key + 'a'] = ar; D.path(ar, `M${xd(o.bring)} ${rowY(0) + 26} L${xd(o.bring)} ${rowY(r) - 26}`, { c: INK.sky, w: 2, dash: '4 4' }); ar.pop(200); } return e.pop(220); };
  const O = {
    async q(sc, i, d, c) { await put(sc, 'q' + i, xd(i), rowY(0) - 62, d, { s: 40, w: 700, c: c || INK.red }); },
    async prod(sc, val, end, r, c) { await num(sc, 'p' + r, val, end, r, { sign: true, c: c || INK.ink }); },
    async rem(sc, val, end, r, o) { await num(sc, 'm' + r, val, end, r, Object.assign({ line: true, c: INK.jade }, o || {})); },
    async del(sc, key) { const e = sc.reg[key]; if (e) { await e.to({ o: 0 }, 250); e.el.remove(); delete sc.reg[key]; if (sc.reg[key + 'a']) { sc.reg[key + 'a'].el.remove(); delete sc.reg[key + 'a']; } } },
    async hl(sc, i0, i1, c) { sc.reg.hl?.el.remove(); const e = H4.mark(xd(i0) - cw / 2, rowY(0) - 30, (i1 - i0 + 1) * cw, 60, c || '#FFE07A', 0.7); sc.reg.hl = e; },
    async note(sc, key, t, x, y, o) { await put(sc, key, x, y, t, Object.assign({ s: 24, w: 700, c: INK.plum, a: 'start' }, o || {})); }
  };
  const run = async (sc, ops) => { for (const [name, ...args] of ops) await O[name](sc, ...args); };
  const steps = [];
  probs.forEach((pr, pi) => pr.steps.forEach((st, si) => steps.push({ say: st.say || (si === 0 && pi === 0 ? story : ''), ask: st.ask, do: async sc => { if (si === 0) init(sc, pr); if (st.ops) await run(sc, st.ops); } })));
  return { title, setup, steps, tryit, why, ask };
}

/** 商的变化规律：一行一行算，用箭头标出被除数、除数、商是怎么变的 */
function T4_divPat({ groups, title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const steps = [{ say: story }];
  groups.forEach((gp, gi) => {
    const n = gp.rows.length, Y = k => 125 + k * (n > 3 ? 78 : 92);
    steps.push({ say: gp.intro, do: async sc => { sc.m?.el.remove(); sc.m = D.g(0, 0, 'main'); const g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.text(g, 480, Y(0), gp.rows[0], { s: 42, w: 700 }); await g.pop(); } });
    for (let r = 1; r < n; r++) steps.push({ say: gp.say[r - 1], do: async sc => {
      const y = Y(r), ar = gp.arrows[r - 1], g = D.g(0, 0, 'main', 0); sc.m.el.append(g.el); D.text(g, 480, y, gp.rows[r], { s: 42, w: 700 }); await g.pop();
      const mk = (x, t, c) => { if (!t) return; const A = D.arc(sc.m, x, Y(r - 1) + 24, x, y - 30, { c, up: -1, h: 30 }); A.p.setAttribute('opacity', 0.9); D.text(sc.m, x + 62, (Y(r - 1) + y) / 2, t, { s: 24, w: 700, c }); };
      mk(ar.lx ?? 340, ar.l, INK.sky); mk(ar.rx ?? 650, ar.r, INK.red); },
      ask: gp.asks && gp.asks[r - 1] });
    steps.push({ say: gp.rule, do: async sc => { await H4.pop(480, Y(n - 1) + 62, gp.ruleShort, { s: 30, w: 700, c: INK.plum }); }, ask: gp.ask });
  });
  return { title, setup, steps, tryit: () => { const b = ri(2, 9) * 10, k = rc([2, 3, 4, 5]), q = ri(2, 9), a = b * q, t = rc([0, 1]);
      return t ? { q: `${a} ÷ ${b} = ${q}，那么 ${a * k} ÷ ${b * k} = （ ）`, a: String(q), opts: H4.nums(q, [q * k, q + k, q + 2, q + 1]).map(String).sort(), explain: `被除数和除数同时乘 ${k}，商不变，还是 ${q}。` }
        : { q: `${a} ÷ ${b} = ${q}，那么 ${a * k} ÷ ${b} = （ ）`, a: String(q * k), opts: H4.nums(q * k, [q, q + k, q * k + 10]).map(String).sort((x, y) => x - y), explain: `除数不变，被除数乘 ${k}，商也乘 ${k}：${q} × ${k} = ${q * k}。` }; },
    why: '被除数不变，除数乘（除以）几，商反而除以（乘）几；除数不变，被除数乘（除以）几，商也乘（除以）几；被除数和除数同时乘或除以同一个数（0 除外），商不变。', ask: '为什么同乘或同除以的数不能是 0？' };
}
