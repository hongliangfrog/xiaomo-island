'use strict';
/* ============ 四年级上册：例题讲解模板 · 第 1～3 单元 ============
   每个模板用这道课本例题自己的数和情境来讲：情境 → 具体（画一画、摆一摆）→ 抽象（算式、规律）；
   中间 ask 让孩子猜一猜；讲完 tryit 让孩子试一试；why 是"说说为什么"。 */
const H4 = {
  /** 在 (x, y) 弹出一行字，返回可以淡出的组 */
  async pop(x, y, t, o = {}) { const g = D.g(x, y, o.layer || 'main', 0); D.text(g, 0, 0, t, o); await g.pop(); return g; },
  /** 一格一个数字（右对齐在 xr，每过一级多空一点）；返回 [{ r, t, x, idx }] */
  cells(par, xr, y, str, { cw = 56, ch = 64, s = 36, gap = 14, f = 'none', c = INK.ink, sw = 2 } = {}) {
    const L = str.length, out = [];
    for (let i = 0; i < L; i++) {
      const idx = L - 1 - i, x = xr - idx * cw - Math.floor(idx / 4) * gap;
      const r = D.rect(par, x - cw / 2 + 2, y, cw - 4, ch, { f, s: '#CFC3A8', sw, r: 8 });
      const t = D.text(par, x, y + ch / 2, str[i], { s, c, w: 700 });
      out.push({ r, t, x, idx, y, cw, ch });
    }
    return out;
  },
  /** 高亮框（放在最上层，半透明，可淡出） */
  mark(x, y, w, hh, c = INK.hl, o = 0.55) { const g = D.g(0, 0, 'top', 0); D.rect(g, x, y, w, hh, { f: c, s: 'none', r: 10, o }); g.to({ o: 1 }, 220); return g; },
  /** 选择题的干扰项 */
  nums(a, extra) { const o = shuffle(uniq(extra.filter(x => x !== a && x >= 0 && String(x) !== String(a)))).slice(0, 3); return shuffle([a, ...o]); }
};
const LVN = ['个级', '万级', '亿级', '万亿级'], LVU = ['', '万', '亿', '万亿'], LVC = ['#2FA58A', '#3D8FD1', '#E05A47', '#8E6BCF'];

/** 数位顺序表：读数（mode 'read'）或写数（mode 'write'） */
function T4_place({ n, mode = 'read', title, story, unit = '' }) {
  const s = String(n), L = s.length, heads = PLACEN.slice(0, L).reverse(), full = cnNum(n);
  const cw = Math.min(72, Math.floor(880 / L)), x0 = (960 - L * cw) / 2, ch = 52, ty = 92, by = ty + ch * 1.8 + 8;
  const groups = []; for (let e = L; e > 0; e -= 4) groups.unshift([Math.max(0, e - 4), e]);
  const lvOf = j => groups.length - 1 - j, names = groups.map((g, j) => LVN[lvOf(j)]).join('、');
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const table = sc => (sc.T ??= D.places(D.g(0, 0, 'main'), x0, ty, heads, { cw, ch, s: Math.min(34, cw * 0.55) }));
  const brackets = async sc => {
    const g = D.g(0, 0, 'main', 0);
    groups.forEach(([a, b], j) => { const T = table(sc), xa = T.X(a) - cw / 2 + 3, xb = T.X(b - 1) + cw / 2 - 3, c = LVC[lvOf(j)];
      D.path(g, `M${xa} ${by} L${xa} ${by + 9} L${xb} ${by + 9} L${xb} ${by}`, { c, w: 3 }); D.text(g, (xa + xb) / 2, by + 30, LVN[lvOf(j)], { s: 22, c, w: 700 }); });
    await g.pop(); sc.br = g;
  };
  const zeroPos = s.indexOf('0') > 0 ? L - 1 - s.indexOf('0') : -1;
  const steps = [];
  if (mode === 'read') {
    steps.push({ say: story, do: async sc => { sc.big = await H4.pop(480, 280, sep4(n) + unit, { s: 64, w: 700, c: INK.plum }); } });
    steps.push({ say: '先把这个数写进数位顺序表：每个数字写在自己的数位上，个位在最右边。', do: async sc => {
      if (sc.big) { await sc.big.fade(250); sc.big = null; }
      const T = table(sc); for (let i = 0; i < L; i++) { T.put(i, s[i]); await bwait(80); } } });
    steps.push({ say: `从右往左，每四个数位是一级：${names}。`, do: brackets });
    const reads = groups.map(([a, b], j) => ({ a, b, j, gs: s.slice(a, b), v: +s.slice(a, b), lv: lvOf(j) })).filter(g => g.v);
    reads.forEach((g, k) => {
      const lead0 = g.j > 0 && g.gs[0] === '0', rd = cnNum(g.v) + LVU[g.lv], notes = [];
      if (lead0) notes.push(`${PLACEN[L - 1 - g.a]}位上一个单位也没有，要读一个“零”`);
      else if (/0/.test(g.gs.replace(/0+$/, ''))) notes.push('中间有 0，连续几个 0 只读一个“零”');
      if (/0$/.test(g.gs)) notes.push('每一级末尾的 0 都不读');
      const how = g.lv ? `读${LVN[g.lv]}的数，按个级的读法来读，再在后面加上一个“${LVU[g.lv]}”字` : '个级的数，按平时的读法来读';
      const st = { say: `${k ? '再读' : '先读'}${LVN[g.lv]}：${g.gs.replace(/^0+/, '')}。${how}，读作“${(lead0 ? '零' : '') + rd}”。${notes.length ? notes.join('；') + '。' : ''}`, do: async sc => {
        const T = table(sc), xa = T.X(g.a) - cw / 2, w = cw * (g.b - g.a);
        const m = H4.mark(xa + 2, ty - 4, w - 4, ch * 1.8 + 8, LVC[g.lv] + '33', 1); sc.mk = (sc.mk || []).concat(m);
        await H4.pop(xa + w / 2, by + 78 + (k % 2) * 0, (lead0 ? '零' : '') + rd, { s: Math.min(30, w / 3.2), w: 700, c: LVC[g.lv] }); } };
      if (k === reads.length - 1) {
        const zc = (full.match(/零/g) || []).length;
        st.ask = zc ? { q: `读这个数的时候，一共要读几个“零”？`, opts: H4.nums(zc, [0, 1, 2, 3]).sort(), a: zc, hint: '数一数读出来的字里有几个“零”。', ok: `对，要读 ${zc} 个“零”。`, no: `要读 ${zc} 个“零”：每一级末尾的 0 不读，数位上连续的 0 只读一个“零”。` }
          : { q: '这个数一共分成了几级？', opts: ['1', '2', '3'], a: String(groups.length), ok: '对！', no: `每四位一级，${L} 位数分成 ${groups.length} 级。` };
      }
      steps.push(st);
    });
    steps.push({ say: `把各级连起来：${sep4(n)}${unit} 读作“${full}”。`, do: async sc => { await H4.pop(480, 440, `读作：${full}`, { s: Math.min(40, 900 / (full.length + 3)), w: 700, c: INK.red }); } });
  } else {
    steps.push({ say: story, do: async sc => { sc.big = await H4.pop(480, 270, full, { s: Math.min(54, 900 / full.length), w: 700, c: INK.plum }); } });
    steps.push({ say: `先看有几级：这个数里有${names}。再从最高级写起。`, do: async sc => { if (sc.big) { sc.big.to({ y: 240, s: 0.7 }, 300); } table(sc); await brackets(sc); } });
    groups.forEach(([a, b], j) => {
      const gs = s.slice(a, b), v = +gs, lv = lvOf(j), rd = v ? cnNum(v) + LVU[lv] : '';
      const note = !v ? `这一级读法里一个字也没有，四个数位上一个单位也没有，都写 0` : /^0/.test(gs) && j > 0 ? `读法里说了“零”，就是${PLACEN[L - 1 - a]}位上一个单位也没有，要写 0` : /0/.test(gs) ? '读法里没有读到的数位，就在那个数位上写 0' : '';
      const st = { say: `${j ? '再写' : '先写'}${LVN[lv]}：${rd || '没有'}${v ? `，写作 ${gs.replace(/^0+(?=\d)/, '')}` : ''}。${note}${note ? '。' : ''}`, do: async sc => {
        const T = table(sc); for (let i = a; i < b; i++) { T.put(i, s[i], s[i] === '0' ? INK.red : INK.ink); await bwait(120); } } };
      if (zeroPos >= 0 && j === groups.findIndex(([x, y]) => zeroPos <= L - 1 - x && zeroPos > L - 1 - y)) {
        st.ask = { q: `读法里没有读到${PLACEN[zeroPos]}位，这个数位上要写几？`, opts: ['0', '1', '空着不写'], a: '0', hint: '一个单位也没有，要用 0 占位。', ok: '对，用 0 占住这个数位。', no: '一个单位也没有，要写 0 占住这个数位，不能空着，否则整个数就变了。' };
      }
      steps.push(st);
    });
    steps.push({ say: `${full} 写作：${sep4(n)}。`, do: async sc => { await H4.pop(480, 440, `写作：${n}`, { s: 44, w: 700, c: INK.red }); } });
  }
  const wr = () => { const m = bigN(ri(5, 10), true), a = String(m), o = H4.nums(a, [a.replace('0', ''), a + '0', a.slice(0, -1), a.length > 3 ? a.slice(0, 2) + '0' + a.slice(2) : a + '00', a.split('').reverse().join('')].filter(x => x && x !== a)); return { q: `${cnNum(m)} 写作：`, a, opts: o.length >= 3 ? o : [a, a + '0', '1' + a], explain: `按级写，哪一位上一个单位也没有就写 0。${cnNum(m)}写作 ${a}。` }; };
  return { title, setup, steps, tryit: mode === 'read' ? () => { const p = SK.bigRead.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; } : wr,
    why: mode === 'read' ? '先分级，从高位读起。读万级、亿级的数要加上“万”“亿”；每一级末尾的 0 不读，其他数位上连续几个 0 只读一个“零”。' : '按级写，从最高级写起；哪个数位上一个单位也没有，就在那个数位上写 0 占位。', ask: '为什么 0 不能随便省略？' };
}

/** 比较大小：位数不同比位数；位数相同从最高位比起 */
function T4_cmp({ list, pairs, title, story, unit = '吨' }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const row = (sc, A, B) => { sc.m?.el?.remove(); sc.m = D.g(0, 0, 'main'); const out = {};
    [[A, 190], [B, 320]].forEach(([it, y], k) => { D.text(sc.m, 60, y + 32, it.t, { s: 26, w: 700, a: 'start', c: k ? INK.sky : INK.red }); out[k] = H4.cells(sc.m, 850, y, String(it.n), { cw: 56, ch: 64, s: 36 }); });
    return out; };
  const steps = [{ say: story, do: async sc => { sc.m = D.g(0, 0, 'main', 0); list.forEach(([t, n], i) => D.text(sc.m, 130 + (i % 2) * 400, 160 + Math.floor(i / 2) * 90, `${t}：${n} ${unit}`, { s: 34, a: 'start', w: 700, c: [INK.red, INK.sky, INK.jade, INK.plum][i] })); await sc.m.pop(); } }];
  const [P1, P2] = pairs;
  steps.push({ say: `先比位数：${P1[0].t} ${P1[0].n} 是 ${String(P1[0].n).length} 位数，${P1[1].t} ${P1[1].n} 是 ${String(P1[1].n).length} 位数。`, do: async sc => { sc.m.el.remove(); sc.m = null; const c = row(sc, P1[0], P1[1]); sc.c1 = c;
    await H4.pop(900, 222, `${String(P1[0].n).length} 位`, { s: 24, c: INK.red, w: 700, a: 'end' }); await H4.pop(900, 352, `${String(P1[1].n).length} 位`, { s: 24, c: INK.sky, w: 700, a: 'end' }); } });
  const big1 = P1[0].n > P1[1].n ? P1[0] : P1[1];
  steps.push({ say: `位数多的数就大。${big1.t}的产量大：${P1[0].n} ${P1[0].n > P1[1].n ? '>' : '<'} ${P1[1].n}。`, do: async sc => { await H4.pop(480, 470, `${P1[0].n} ${P1[0].n > P1[1].n ? '>' : '<'} ${P1[1].n}`, { s: 40, w: 700, c: INK.plum }); } });
  const a2 = P2[0], b2 = P2[1], sa = String(a2.n), sb = String(b2.n);
  steps.push({ say: `再比 ${a2.t} ${a2.n} 和 ${b2.t} ${b2.n}。它们都是 ${sa.length} 位数，位数相同的两个数，怎么比呢？`, do: async sc => { sc.m.el.remove(); sc.m = null; sc.c2 = row(sc, a2, b2); },
    ask: { q: '位数相同的两个数，应该怎样比较？', opts: ['从最高位比起', '从个位比起', '看哪个数字多'], a: '从最高位比起', hint: '想一想比较两个三位数的时候是怎么比的。', ok: '对，从最高位比起。', no: '位数相同，要从最高位比起：最高位上的数大，这个数就大。' } });
  let d = 0; while (d < sa.length && sa[d] === sb[d]) d++;
  for (let i = 0; i <= d && i < sa.length; i++) {
    const same = i < d, place = PLACEN[sa.length - 1 - i];
    steps.push({ say: same ? `${place}位上，都是 ${sa[i]}，相同，再比下一位。` : `${place}位上，${sa[i]} ${+sa[i] > +sb[i] ? '>' : '<'} ${sb[i]}，所以 ${a2.n} ${a2.n > b2.n ? '>' : '<'} ${b2.n}。`, do: async sc => {
      const A = sc.c2[0][i], B = sc.c2[1][i], m = H4.mark(A.x - A.cw / 2, 180, A.cw, 214, same ? '#CFEBD8' : '#FFD2CC', 0.8); sc.mm = (sc.mm || []).concat(m);
      if (!same) await H4.pop(A.x, 420, +sa[i] > +sb[i] ? '>' : '<', { s: 46, w: 700, c: INK.red }); } });
  }
  steps.push({ say: '比较大小：位数多的数就大；位数相同，从最高位比起，最高位上的数大的那个数就大，最高位相同，再比下一位……', do: async sc => { await H4.pop(480, 480, `${a2.n} ${a2.n > b2.n ? '>' : '<'} ${b2.n}`, { s: 40, w: 700, c: INK.plum }); } });
  return { title, setup, steps, tryit: () => { const p = SK.bigCmp.gen(); return { q: p.q, a: p.a, opts: p.opts, explain: p.explain }; }, why: '位数多的数就大；位数相同，就从最高位比起，哪一位上的数大，这个数就大。', ask: '为什么位数相同要从最高位比起？' };
}

/** 改写成用"万"或"亿"作单位的数：划掉末尾的 0（4 个或 8 个），换成单位 */
function T4_wan({ items, unit = '万', title, story, per = '' }) {
  const Z = unit === '万' ? 4 : 8, setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const steps = [{ say: story }];
  items.forEach((it, k) => {
    const s = String(it.n), q = it.n / 10 ** Z, ok = Number.isInteger(q);
    steps.push({ say: `${sep4(it.n)}${per}：末尾有 ${s.length - s.replace(/0+$/, '').length} 个 0，其中 ${Z} 个 0 对应一个“${unit}”。`, do: async sc => {
      sc.m?.el?.remove(); sc.m = D.g(0, 0, 'main'); sc.cc = H4.cells(sc.m, 880, 150, s, { cw: Math.min(56, 760 / s.length), ch: 64, s: 34 });
      const n = sc.cc.length; for (let i = n - Z; i < n; i++) sc.cc[i].r.setAttribute('fill', '#FFE9D6'); await bwait(500); },
      ask: k === 1 && ok ? { q: `${sep4(it.n)}${per} = （ ）${unit}${per}`, opts: H4.nums(q, [q * 10, Math.max(1, q / 10 | 0), q + 1, q * 100]).map(String).sort((a, b) => a - b), a: String(q), hint: `去掉末尾的 ${Z} 个 0。`, ok: '对！', no: `去掉末尾的 ${Z} 个 0，换成“${unit}”字：${q} ${unit}。` } : undefined });
    steps.push({ say: `去掉末尾的 ${Z} 个 0，换成“${unit}”字：${sep4(it.n)}${per} = ${q}${unit}${per}。`, do: async sc => {
      const n = sc.cc.length; for (let i = n - Z; i < n; i++) { sc.cc[i].t.setAttribute('opacity', 0.25); D.line(sc.m, sc.cc[i].x - 18, 150 + 32, sc.cc[i].x + 18, 150 + 32, { c: INK.red, w: 4 }); }
      await H4.pop(480, 290, `${sep4(it.n)}${per} = ${q}${unit}${per}`, { s: 48, w: 700, c: INK.red }); } });
  });
  return { title, setup, steps, tryit: () => { const q = unit === '万' ? ri(12, 9999) : ri(12, 999), n = q * 10 ** Z; return { q: `${sep4(n)} = （ ）${unit}`, a: String(q), opts: H4.nums(String(q), [String(q * 10), String(q + 1), String(Math.max(2, q - 1)), String(q * 100)]).sort(), explain: `去掉末尾的 ${Z} 个 0，换成“${unit}”字：${q}${unit}。` }; },
    why: `整${unit}的数，末尾有 ${Z} 个 0。去掉这 ${Z} 个 0，换成“${unit}”字，数没有变，只是读写更方便。`, ask: `为什么去掉 ${Z} 个 0 以后要加上“${unit}”字？` };
}

/** 求近似数（四舍五入）：在数轴上看离谁近 */
function T4_approx({ items, unit = '万', title, story, per = '' }) {
  const U = unit === '万' ? 1e4 : 1e8, setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const steps = [{ say: story }];
  items.forEach((it, k) => {
    const s = String(it.n), lo = Math.floor(it.n / U), hi = lo + 1, r = Math.floor((it.n % U) / (U / 10)), val = r >= 5 ? hi : lo, pn = PLACEN[s.length - 1 - String(lo).length];
    const idx = String(lo).length;   // 取近似数时看的那一位在数字串里的下标
    steps.push({ say: `要把 ${sep4(it.n)}${per}省略${unit}位后面的尾数，写成用“${unit}”作单位的近似数。`, do: async sc => {
      sc.m?.el?.remove(); sc.m = D.g(0, 0, 'main'); const cw = Math.min(56, 760 / s.length); sc.cc = H4.cells(sc.m, 880, 120, s, { cw, ch: 64, s: 34 });
      for (let i = idx; i < s.length; i++) sc.cc[i].r.setAttribute('fill', '#F4EAD7'); D.text(sc.m, 480, 218, `这部分是${unit}后面的“尾数”`, { s: 20, c: '#8a8070' }); await bwait(400); } });
    steps.push({ say: `看${unit}位后面的第一位，就是${pn}位：是 ${s[idx]}。${r >= 5 ? `${r} 大于或等于 5，要向前一位进 1` : `${r} 小于 5，把后面的尾数全舍去`}。`, do: async sc => {
      sc.hm = H4.mark(sc.cc[idx].x - 28, 112, 56, 80, '#FFD2CC', 0.9);
      const x0 = 130, x1 = 830, y = 340, px = v => x0 + (v - lo * U) / U * (x1 - x0); const g = D.g(0, 0, 'main', 0);
      D.line(g, x0 - 20, y, x1 + 20, y, { w: 3 }); [[lo * U, `${lo}${unit}`], [lo * U + U / 2, '一半'], [hi * U, `${hi}${unit}`]].forEach(([v, t], i) => { D.line(g, px(v), y - 12, px(v), y + 12, { w: 3 }); D.text(g, px(v), y + 36, t, { s: i === 1 ? 20 : 26, c: i === 1 ? '#8a8070' : INK.ink, w: i === 1 ? 400 : 700 }); });
      D.circ(g, px(it.n), y, 9, { f: INK.red, s: '#fff', sw: 3 }); D.text(g, px(it.n), y - 30, sep4(it.n), { s: 20, c: INK.red, w: 700 }); await g.pop(); sc.nl = g; },
      ask: k === items.length - 1 && items.length > 1 ? { q: `${sep4(it.n)} 在 ${lo}${unit} 和 ${hi}${unit} 之间，离哪一个近？`, opts: [`${lo}${unit}`, `${hi}${unit}`], a: `${val}${unit}`, hint: '看它在“一半”的左边还是右边。', ok: '对！', no: `它在“一半”的${r >= 5 ? '右' : '左'}边，离 ${val}${unit} 更近。` } : undefined });
    steps.push({ say: `所以 ${sep4(it.n)}${per} ≈ ${val}${unit}${per}。${unit === '万' && r >= 5 ? '' : ''}`, do: async sc => { await H4.pop(480, 470, `${sep4(it.n)}${per} ≈ ${val}${unit}${per}`, { s: 44, w: 700, c: INK.plum }); } });
  });
  return { title, setup, steps, tryit: () => { const p = SK.bigApprox.gen(), a = String(p.a[0]); return { q: p.q.replace('⟦⟧', '（ ）'), a, opts: H4.nums(a, [String(+a + 1), String(Math.max(1, +a - 1)), String(+a * 10), String(+a + 10)]).sort(), explain: p.explain }; },
    why: `求近似数要看省略部分的最高位：小于 5 就舍去，大于或等于 5 就向前一位进 1，这叫四舍五入。写的时候别忘了加上“${unit}”字。`, ask: '为什么是“四舍五入”？' };
}

/** 计算器：按键一个一个按，屏幕显示出来 */
function H4calc(par, x, y) {
  const g = D.g(x, y, 'main'), W = 260, Hh = 360, keys = {}, rows = [['7', '8', '9', '÷'], ['4', '5', '6', '×'], ['1', '2', '3', '−'], ['0', '.', '=', '+']];
  D.rect(g, 0, 0, W, Hh, { f: '#DCE6F0', s: '#8aa0b8', sw: 3, r: 22 }); D.rect(g, 16, 18, W - 32, 62, { f: '#CFE8D4', s: '#6a8a74', sw: 2, r: 8 });
  const disp = D.text(g, W - 28, 50, '0', { s: 40, a: 'end', w: 700, c: '#274030', f: 'monospace' });
  rows.forEach((r, i) => r.forEach((k, j) => { const kx = 16 + j * 58, ky = 100 + i * 62; keys[k] = D.rect(g, kx, ky, 50, 52, { f: '#fff', s: '#9aa9b8', sw: 2, r: 10 }); D.text(g, kx + 25, ky + 27, k, { s: 26, w: 700, c: /[÷×−+=]/.test(k) ? INK.red : INK.ink }); }));
  let cur = '', acc = null, op = null;
  const show = t => { disp.textContent = String(t).slice(0, 10); };
  const calc = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
  return { g, async press(k) {
    keys[k].setAttribute('fill', INK.hl); if (k === '=') {
      const r = calc(acc, op, +cur); show(r); cur = String(r); acc = null; op = null;
    } else if ('+−×÷'.includes(k)) { acc = +cur; op = k; cur = ''; }
    else { cur += k; show(cur); }
    await bwait(300); keys[k].setAttribute('fill', '#fff'); },
    reset() { cur = ''; acc = null; op = null; show(0); }, show };
}
function T4_calc({ problems, title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const run = async (sc, expr) => {
    sc.calc.reset(); sc.ch?.el?.remove(); sc.ch = D.g(0, 0, 'main'); D.text(sc.ch, 400, 130, '依次按键：', { s: 24, a: 'start', c: '#8a8070' });
    const keys = expr.match(/\d+|[+−×÷=]/g).flatMap(t => /\d/.test(t) ? t.split('') : [t]);
    let kx = 400, ky = 175;
    for (const k of keys) { if (kx > 900) { kx = 400; ky += 56; } const c = D.g(kx, ky, 'main', 0); D.rect(c, -20, -22, 40, 44, { f: '#fff', s: INK.sky, sw: 2, r: 8 }); D.text(c, 0, 0, k, { s: 26, w: 700, c: /[+−×÷=]/.test(k) ? INK.red : INK.ink }); c.pop(160); kx += 48; await sc.calc.press(k); }
  };
  const steps = [{ say: story, do: async sc => { sc.calc = H4calc(null, 90, 110); await sc.calc.g.pop(); } }];
  problems.forEach((p, i) => {
    const ans = p.r;
    steps.push({ say: i ? `再算一道：${p.e} = ？` : `用计算器算 ${p.e}：按键的顺序和写算式的顺序一样。`, do: async sc => { sc.calc ??= H4calc(null, 90, 110); await run(sc, p.e + '='); sc.res?.el?.remove(); sc.res = await H4.pop(660, 420, `${p.e} = ${ans}`, { s: 40, w: 700, c: INK.red }); },
      ask: i === 1 ? { q: `${p.e} = ？先猜一猜，再看屏幕。`, opts: H4.nums(ans, [ans + 10, ans - 100, ans * 10, Math.abs(ans - 9)]).map(String).sort((a, b) => a - b), a: String(ans), hint: `估一估：结果大约是多少？`, ok: '对！计算器算得又快又准。', no: `屏幕上显示 ${ans}。` } : undefined });
  });
  steps.push({ say: '用计算器算完以后，别忘了用估算检查一下结果合不合理，避免按错键。', do: async sc => { await H4.pop(660, 480, '算完用估算检查', { s: 30, w: 700, c: INK.plum }); } });
  return { title, setup, steps, tryit: () => { const a = ri(120, 880), b = ri(21, 99), r = a + b; return { q: `用计算器算 ${a} + ${b} = ？`, a: String(r), opts: H4.nums(r, [r + 10, r - 10, r + 100, r - 1]).map(String).sort(), explain: `${a} + ${b} = ${r}。` }; },
    why: '计算器按键的顺序要和算式的顺序一样；算完最好用估算检查一下结果。', ask: '用了计算器还要检查吗？' };
}

/** 9999 × 几：用计算器找规律 */
function T4_nine({ title, story, base = 9999 }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const L = String(base).length, big = base + 1, rows = [];
  for (let k = 1; k <= 9; k++) rows.push([k, base * k]);
  const steps = [{ say: story, do: async sc => { sc.m = D.g(0, 0, 'main'); for (let i = 0; i < 9; i++) { const [k, r] = rows[i]; D.text(sc.m, 200, 100 + i * 46, `${base} × ${k} =`, { s: 30, a: 'start', c: INK.ink }); sc.rs ??= []; const t = D.text(sc.m, 470, 100 + i * 46, i < 3 ? r : '', { s: 30, a: 'start', w: 700, c: INK.red }); sc.rs.push(t); if (i < 3) await bwait(260); } } },
    { say: '继续用计算器算下去，把积都填上。看看每个积有什么特点？', do: async sc => { for (let i = 3; i < 9; i++) { sc.rs[i].textContent = rows[i][1]; await bwait(200); } } },
    { say: `从第二道起，积的最高位是乘数减 1，中间是 ${L - 1} 个 9，最后一位是 10 减乘数。例如 ${base} × 4 = ${base * 4}：3、${'9'.repeat(L - 1)}、6。`, do: async sc => { const g = D.g(0, 0, 'top', 0); rows.slice(1).forEach(([k, r], i) => { const s = String(r); D.text(g, 760, 100 + (i + 1) * 46, `${k - 1} | ${s.slice(1, -1)} | ${10 - k}`, { s: 24, a: 'start', c: INK.sky, w: 600 }); }); await g.pop(); },
      ask: { q: `不用计算器，${base} × 7 等于多少？`, opts: H4.nums(base * 7, [base * 7 + 6, base * 7 + 10, base * 6, base * 8]).map(String).sort(), a: String(base * 7), hint: '最高位是 6，然后是 999，最后一位是 3。', ok: `对，${base * 7}！`, no: `${base} × 7 = ${base * 7}：最高位 6，中间 ${'9'.repeat(L - 1)}，末位 3。` } },
    { say: `为什么有这个规律？因为 ${base} 比 ${big} 少 1：${base} × 7 = ${big} × 7 − 7 = ${big * 7} − 7 = ${base * 7}。`, do: async sc => { await H4.pop(480, 500, `${base} × 7 = ${big} × 7 − 7 = ${base * 7}`, { s: 32, w: 700, c: INK.plum }); } }];
  return { title, setup, steps, tryit: () => { const k = ri(2, 9), b = rc([99, 999, 9999]); return { q: `不用计算器：${b} × ${k} = ？`, a: String(b * k), opts: H4.nums(b * k, [b * k + 10, b * k - 10, (b + 1) * k, b * (k + 1)]).map(String).sort(), explain: `${b} × ${k} = ${(b + 1) * k} − ${k} = ${b * k}。` }; },
    why: `${base} 就是 ${big} 少 1，所以乘几，积就是 ${big} × 几，再减去几。找到规律，不用计算器也能很快写出积。`, ask: '这个规律是怎么来的？' };
}

/* ───────────── 第 2 单元 ───────────── */
/** 公顷：边长 100 米的正方形 = 10000 平方米；平方千米：边长 1 千米的正方形 = 100 公顷 */
function T4_area({ kind = 'ha', title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); return sc; };
  const grid = (par, x0, y0, n, s, f) => { const cells = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push(D.rect(par, x0 + j * s, y0 + i * s, s, s, { f, s: '#9fb7d3', sw: 1, r: 0 })); return cells; };
  const steps = [];
  if (kind === 'ha') {
    steps.push({ say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.rect(g, 90, 120, 340, 220, { f: '#EFD9B0', s: '#8a6a30', sw: 4, r: 110 }); D.rect(g, 190, 180, 140, 100, { f: '#7DBE6E', s: '#fff', sw: 3, r: 4 }); D.text(g, 260, 230, '鸟巢', { s: 28, w: 700, c: '#fff' }); D.text(g, 260, 370, '占地面积约 20 公顷', { s: 30, w: 700, c: INK.red }); await g.pop(); sc.m = g; } });
    steps.push({ say: '测量土地的面积，可以用“公顷”作单位。边长是 100 米的正方形，面积是 1 公顷。', do: async sc => { sc.m.fade(200); const g = D.g(0, 0, 'main', 0); sc.sq = g; sc.cells = grid(g, 540, 120, 10, 30, '#DCEFD3'); D.rect(g, 540, 120, 300, 300, { f: 'none', s: '#2f7d32', sw: 5, r: 0 }); D.text(g, 690, 100, '100 米', { s: 26, w: 700, c: '#2f7d32' }); D.text(g, 500, 270, '100 米', { s: 26, w: 700, c: '#2f7d32' }).setAttribute('transform', 'rotate(-90 500 270)'); D.text(g, 690, 450, '1 公顷', { s: 40, w: 700, c: INK.red }); await g.pop(); } });
    steps.push({ say: '把它分成一个一个边长 10 米的小正方形：每行 10 个，一共 10 行，100 个。每个小正方形是 10 × 10 = 100 平方米。', do: async sc => { for (let i = 0; i < 100; i++) { sc.cells[i].setAttribute('fill', i % 2 ? '#C6E5B8' : '#DCEFD3'); if (i % 10 === 9) await bwait(90); } D.text(sc.sq, 690, 280, '100 个 100 平方米', { s: 26, w: 700, c: INK.ink }); },
      ask: { q: '100 个 100 平方米，一共是多少平方米？', opts: ['1000', '10000', '100000'], a: '10000', hint: '100 × 100 = ?', ok: '对！100 × 100 = 10000。', no: '100 × 100 = 10000 平方米。' } });
    steps.push({ say: '所以 1 公顷 = 10000 平方米。', do: async sc => { await H4.pop(250, 470, '1 公顷 = 10000 平方米', { s: 36, w: 700, c: INK.red }); } });
    steps.push({ say: '“鸟巢”占地约 20 公顷，也就是 20 个这样的正方形：20 × 10000 = 200000 平方米。400 米跑道围起来的部分，面积大约是 1 公顷。', ask: { q: '20 公顷 = （ ）平方米', opts: ['20000', '200000', '2000000'], a: '200000', hint: '20 × 10000', ok: '对！', no: '20 × 10000 = 200000 平方米。' }, do: async sc => { await H4.pop(250, 510, '20 × 10000 = 200000 平方米', { s: 30, w: 700, c: INK.plum }); } });
  } else {
    steps.push({ say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.path(g, 'M120 200 Q200 120 300 170 T470 160 Q520 260 440 330 Q330 400 230 360 Q130 320 120 200 Z', { f: '#CFE8C6', c: '#4a8a3c', w: 4 }); D.text(g, 300, 250, '我国陆地领土', { s: 30, w: 700, c: '#2f6d22' }); D.text(g, 300, 290, '约 960 万平方千米', { s: 30, w: 700, c: INK.red }); await g.pop(); sc.m = g; } });
    steps.push({ say: '计量比较大的土地面积，常用“平方千米”作单位。边长是 1 千米的正方形，面积是 1 平方千米。1 千米 = 1000 米。', do: async sc => { sc.m.fade(200); const g = D.g(0, 0, 'main', 0); sc.cells = grid(g, 540, 120, 10, 30, '#DCEFD3'); D.rect(g, 540, 120, 300, 300, { f: 'none', s: '#2f7d32', sw: 5, r: 0 }); D.text(g, 690, 100, '1 千米 = 1000 米', { s: 24, w: 700, c: '#2f7d32' }); D.text(g, 690, 450, '1 平方千米', { s: 38, w: 700, c: INK.red }); sc.sq = g; await g.pop(); } });
    steps.push({ say: '每个小方格是边长 100 米的正方形，面积是 1 公顷。10 行 × 10 个，一共 100 个，所以 1 平方千米 = 100 公顷。', do: async sc => { for (let i = 0; i < 100; i++) { sc.cells[i].setAttribute('fill', i % 2 ? '#C6E5B8' : '#DCEFD3'); if (i % 10 === 9) await bwait(90); } D.text(sc.sq, 690, 280, '100 个 1 公顷', { s: 28, w: 700, c: INK.ink }); },
      ask: { q: '1 平方千米 = （ ）公顷', opts: ['10', '100', '1000'], a: '100', hint: '一共 10 行，每行 10 个公顷。', ok: '对！10 × 10 = 100。', no: '10 行 × 10 个 = 100 个公顷。' } });
    steps.push({ say: '再换算成平方米：1000 × 1000 = 1000000 平方米。所以 1 平方千米 = 100 公顷 = 1000000 平方米。', do: async sc => { await H4.pop(250, 330, '1 平方千米', { s: 34, w: 700, c: INK.red }); await H4.pop(250, 380, '= 100 公顷', { s: 34, w: 700, c: INK.red }); await H4.pop(250, 430, '= 1000000 平方米', { s: 34, w: 700, c: INK.red }); } });
    steps.push({ say: '天安门广场的面积是 44 公顷，2 个天安门广场是 88 公顷，还不到 100 公顷。所以 1 平方千米比 2 个天安门广场还要大一些。', do: async sc => { await H4.pop(250, 490, '44 × 2 = 88（公顷）< 100 公顷', { s: 30, w: 700, c: INK.plum }); }, ask: { q: '1 平方千米和 2 个天安门广场比，哪个大？', opts: ['1 平方千米大', '2 个天安门广场大', '一样大'], a: '1 平方千米大', hint: '2 个天安门广场是 88 公顷。', ok: '对！100 公顷 > 88 公顷。', no: '1 平方千米 = 100 公顷，2 个天安门广场 = 88 公顷，所以 1 平方千米大。' } });
  }
  return { title, setup, steps, tryit: kind === 'ha' ? () => { const k = ri(2, 9); return { q: `${k} 公顷 = （ ）平方米`, a: String(k * 1e4), opts: H4.nums(k * 1e4, [k * 1e3, k * 1e5, k * 100]).map(String).sort((a, b) => a - b), explain: `1 公顷 = 10000 平方米，${k} 公顷 = ${k * 1e4} 平方米。` }; }
    : () => { const k = ri(2, 9); return { q: `${k} 平方千米 = （ ）公顷`, a: String(k * 100), opts: H4.nums(k * 100, [k * 10, k * 1000, k * 1e6]).map(String).sort((a, b) => a - b), explain: `1 平方千米 = 100 公顷，${k} 平方千米 = ${k * 100} 公顷。` }; },
    why: kind === 'ha' ? '边长 100 米的正方形面积是 100 × 100 = 10000 平方米，这就是 1 公顷。' : '边长 1 千米的正方形，一行有 10 个“1 公顷”，共 10 行，所以 1 平方千米 = 100 公顷 = 1000000 平方米。', ask: '为什么 1 公顷是 10000 平方米，而 1 平方千米是 100 公顷？' };
}

/* ───────────── 第 3 单元 角的度量 ───────────── */
/** 扇形（从 0° 开始逆时针转 a 度），用来表示"转过的角" */
function H4sector(par, cx, cy, r, a, { f = 'rgba(61,143,209,.28)', c = INK.sky } = {}) {
  if (a <= 0.01) return null;
  if (a >= 359.9) return D.circ(par, cx, cy, r, { f, s: c, sw: 2 });
  const rad = a * Math.PI / 180;
  return D.path(par, `M${cx} ${cy} L${cx + r} ${cy} A${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${cx + r * Math.cos(rad)} ${cy - r * Math.sin(rad)} Z`, { f, c, w: 2 });
}
/** 用量角器量角（mode 'measure'）或画角（mode 'draw'） */
function T4_prot({ mode = 'measure', degs = [30, 80], title, story }) {
  const O = [330, 410], R = 150, RL = 270, setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const P = (a, L) => [O[0] + Math.cos(a * Math.PI / 180) * L, O[1] - Math.sin(a * Math.PI / 180) * L];
  const ray = (sc, a, c = INK.ink) => D.line(sc.m, O[0], O[1], P(a, RL)[0], P(a, RL)[1], { c, w: 4 });
  const prot = async (sc, rot = 0, t = 0) => { sc.pt = D.g(O[0], O[1], 'top', 0.85); sc.pt.r = -rot; D.protractor(sc.pt, 0, 0, R, {}); sc.pt.ap(); if (t) await sc.pt.to({ x: O[0], y: O[1], r: 0 }, t); };
  const steps = [];
  if (mode === 'measure') {
    degs.forEach((d, k) => {
      const nm = '∠' + (k + 1);
      steps.push({ say: k ? `用同样的方法量 ${nm}。先画出 ${nm}。` : story, do: async sc => {
        sc.m.el.innerHTML = ''; sc.pt?.el.remove(); sc.pt = null; sc.mk?.forEach(g => g.el.remove()); ray(sc, 0); ray(sc, d, INK.red); D.circ(sc.m, O[0], O[1], 5, { f: INK.red, s: 'none' });
        D.path(sc.m, `M${O[0] + 50} ${O[1]} A50 50 0 0 0 ${P(d, 50)[0]} ${P(d, 50)[1]}`, { c: INK.red, w: 3 }); D.text(sc.m, P(d / 2, 72)[0], P(d / 2, 72)[1], nm, { s: 24, w: 700, c: INK.red }); D.text(sc.m, O[0] - 6, O[1] + 28, '顶点', { s: 20, c: '#8a8070' });
        sc.mk = []; if (k) { sc.pt = null; } } });
      steps.push({ say: `第一步：把量角器的中心和角的顶点重合。第二步：让 0° 刻度线和角的一条边重合。`, do: async sc => {
        sc.pt = D.g(O[0] + 240, O[1] - 250, 'top', 0); sc.pt.r = 16; D.protractor(sc.pt, 0, 0, R, {}); sc.pt.ap(); await sc.pt.to({ o: 0.85 }, 250);
        await sc.pt.to({ x: O[0] + 10, y: O[1] + 6, r: 4 }, 800); await sc.pt.to({ x: O[0], y: O[1], r: 0 }, 500); } });
      steps.push({ say: `0° 刻度线在右边，就看外圈的刻度。角的另一条边对着 ${d}°，所以 ${nm} = ${d}°。`, do: async sc => {
        const [px, py] = P(d, R - 16); const g = D.g(0, 0, 'top', 0); D.circ(g, px, py, 17, { f: 'none', s: INK.red, sw: 4 }); D.text(g, P(d, R + 54)[0], P(d, R + 54)[1], `${d}°`, { s: 38, w: 700, c: INK.red }); await g.pop(); sc.mk.push(g); await D.draw(D.line(g, O[0], O[1], P(d, R + 18)[0], P(d, R + 18)[1], { c: INK.red, w: 2, dash: '5 4' }), 400); },
        ask: k === 0 ? { q: '0° 刻度线对着角的右边这条边，读数时要看内圈还是外圈？', opts: ['外圈', '内圈'], a: '外圈', hint: '看哪一圈的 0° 在右边。', ok: '对！哪一圈的 0° 对着这条边，就读那一圈。', no: '0° 在右边，就读外圈；0° 在左边，就读内圈。' } : undefined });
    });
    if (degs.length > 1) steps.push({ say: `∠1 = ${degs[0]}°，∠2 = ${degs[1]}°，∠2 比 ∠1 大 ${degs[1]} − ${degs[0]} = ${degs[1] - degs[0]}°。这样就能准确地知道大多少了。`, do: async sc => { await H4.pop(700, 150, `${degs[1]}° − ${degs[0]}° = ${degs[1] - degs[0]}°`, { s: 40, w: 700, c: INK.plum }); } });
  } else {
    const d = degs[0];
    steps.push({ say: story, do: async sc => { await H4.pop(620, 200, `画一个 ${d}° 的角`, { s: 44, w: 700, c: INK.plum }); } });
    steps.push({ say: '第一步：画一条射线，使量角器的中心和射线的端点重合，0° 刻度线和射线重合。', do: async sc => { ray(sc, 0); D.circ(sc.m, O[0], O[1], 5, { f: INK.red, s: 'none' }); await prot(sc, 20, 700); } });
    steps.push({ say: `第二步：在量角器 ${d}° 刻度线的地方点一个点。`, do: async sc => { const [px, py] = P(d, R - 16); sc.dot = D.g(0, 0, 'top', 0); D.circ(sc.dot, px, py, 6, { f: INK.red, s: '#fff', sw: 2 }); D.text(sc.dot, P(d, R + 36)[0], P(d, R + 36)[1], `${d}°`, { s: 30, w: 700, c: INK.red }); await sc.dot.pop(); } });
    steps.push({ say: '第三步：以画出的射线的端点为端点，通过刚才画的点，再画一条射线。', do: async sc => { await sc.pt.fade(300); sc.pt = null; const l = D.line(sc.m, O[0], O[1], P(d, RL)[0], P(d, RL)[1], { c: INK.red, w: 4 }); await D.draw(l, 700); },
      ask: { q: `画好的角是 ${d}°，它是什么角？`, opts: ['锐角', '直角', '钝角'], a: kindOfDeg(d), hint: '和 90° 比一比。', ok: '对！', no: `${d}° ${d < 90 ? '小于' : d === 90 ? '等于' : '大于'} 90°，是${kindOfDeg(d)}。` } });
    steps.push({ say: `最后标出角的度数：${d}°。画角和量角用的是同样的办法：中心对顶点，0° 刻度线对一条边。`, do: async sc => { D.path(sc.m, `M${O[0] + 50} ${O[1]} A50 50 0 0 0 ${P(d, 50)[0]} ${P(d, 50)[1]}`, { c: INK.red, w: 3 }); D.text(sc.m, P(d / 2, 76)[0], P(d / 2, 76)[1], `${d}°`, { s: 28, w: 700, c: INK.red }); } });
  }
  const tr = () => { const d = ri(3, 33) * 5 === 90 ? 85 : ri(3, 33) * 5; return { q: `量角器的中心对着顶点，一条边对着右边的 0° 刻度线，另一条边对着外圈的 ${d}°。这个角是多少度？`, a: String(d), opts: H4.nums(d, [180 - d, d + 10, d - 10, d + 5, 90 - d % 90]).map(String).sort((a, b) => a - b), explain: `哪一圈的 0° 对着这条边，就读哪一圈：${d}°。` }; };
  return { title, setup, steps, tryit: mode === 'measure' ? tr : () => { const d = rc([20, 35, 60, 75, 105, 135, 150]); return { q: `画一个 ${d}° 的角，画好的角是（ ）。`, a: kindOfDeg(d), opts: ['锐角', '直角', '钝角'], explain: `${d}° ${d < 90 ? '小于' : '大于'} 90°，是${kindOfDeg(d)}。` }; },
    why: mode === 'measure' ? '量角三步：中心对顶点，0° 刻度线对一条边，读另一条边对着的刻度（哪一圈的 0° 对着边，就读哪一圈）。' : '画角：先画射线，中心对端点、0° 刻度线对射线，在需要的刻度处点点，再过这个点画另一条射线。', ask: '为什么量角器上有两圈数？' };
}

/** 认识 1°、直角、平角、周角，以及锐角、钝角和它们的关系 */
function T4_kinds({ title, story }) {
  const C = [330, 380], setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const spin = async (sc, from, to, ms, lbl) => { const o = { a: from }; const g = sc.sp; await tween(o, { a: to }, ms, 'io', () => { g.el.innerHTML = ''; H4sector(g, C[0], C[1], 130, o.a); D.line(g, C[0], C[1], C[0] + 150, C[1], { w: 3 }); const r = o.a * Math.PI / 180; D.line(g, C[0], C[1], C[0] + 150 * Math.cos(r), C[1] - 150 * Math.sin(r), { c: INK.red, w: 4 }); D.circ(g, C[0], C[1], 5, { f: INK.red, s: 'none' }); }); };
  const steps = [
    { say: story, do: async sc => { sc.m.el.innerHTML = ''; const g = D.g(0, 0, 'main', 0); const sq = (x, y) => D.path(g, `M${x} ${y} L${x + 170} ${y} L${x} ${y - 130} Z`, { f: '#CFE9F5', c: '#2E7FA8', w: 3 }); sq(190, 300); D.path(g, 'M205 300 L205 285 L190 285', { c: INK.red, w: 2.5 }); D.text(g, 240, 340, '三角尺上的直角', { s: 24, w: 700, c: '#2E7FA8' }); await g.pop(); } },
    { say: '用量角器量一量，三角尺上的直角是 90°。1 直角 = 90°。', do: async sc => { sc.tx = [await H4.pop(640, 190, '1 直角 = 90°', { s: 48, w: 700, c: INK.red }), await H4.pop(640, 245, '直角是 90°', { s: 26, c: INK.ink })]; } },
    { say: '角可以看作由一条射线绕着它的端点，从一个位置旋转到另一个位置所形成的图形。我们让红色射线绕端点转一转。', do: async sc => { sc.m.el.innerHTML = ''; (sc.tx || []).forEach(g => g.fade(200)); sc.sp = D.g(0, 0, 'main'); await spin(sc, 1, 90, 1100); D.path(sc.sp, `M${C[0] + 22} ${C[1]} L${C[0] + 22} ${C[1] - 22} L${C[0]} ${C[1] - 22}`, { c: INK.red, w: 3 }); D.text(sc.sp, 640, 250, '转了 1/4 圈：直角 90°', { s: 28, w: 700, c: INK.jade, a: 'start' }); } },
    { say: '继续转，转到了半周，射线和起点射线成一条直线。这样的角叫作平角，1 平角 = 180°。', do: async sc => { await spin(sc, 90, 180, 1100); D.text(sc.sp, 640, 305, '转了半圈：平角 180°', { s: 28, w: 700, c: INK.sky, a: 'start' }); },
      ask: { q: '1 个平角是几个直角？', opts: ['2 个', '3 个', '4 个'], a: '2 个', hint: '180 ÷ 90 = ?', ok: '对！180° ÷ 90° = 2。', no: '平角 180°，直角 90°，180 ÷ 90 = 2，所以是 2 个直角。' } },
    { say: '接着转，转了一整周，射线又回到起点。这样的角叫作周角，1 周角 = 360°。', do: async sc => { await spin(sc, 180, 359.9, 1400); D.text(sc.sp, 640, 360, '转了一圈：周角 360°', { s: 28, w: 700, c: INK.red, a: 'start' }); } },
    { say: '再把五种角比一比：小于 90° 的是锐角，等于 90° 是直角，大于 90° 而小于 180° 是钝角，然后是平角、周角。', do: async sc => { sc.sp.el.remove(); sc.sp = null; sc.m.el.innerHTML = '';
      const G = [[40, '锐角', INK.sky], [90, '直角', INK.jade], [135, '钝角', INK.gold], [180, '平角', INK.plum], [359.9, '周角', INK.red]]; const g = D.g(0, 0, 'main', 0); sc.m = g;
      G.forEach(([d, n, c], i) => { const x = 120 + i * 180; D.angle(g, x, 280, 70, 0, d, { c: INK.ink, arc: 26, arcC: c, w: 3 }); D.text(g, x, 340, n, { s: 28, w: 700, c }); D.text(g, x, 372, { 锐角: '小于 90°', 直角: '90°', 钝角: '90°～180°', 平角: '180°', 周角: '360°' }[n], { s: 18, c: '#6D6472' }); }); await g.pop(); },
      ask: { q: '比 90° 大、比 180° 小的角叫什么角？', opts: ['锐角', '钝角', '平角'], a: '钝角', hint: '锐角比直角小。', ok: '对，是钝角。', no: '比直角大又比平角小的角是钝角。' } },
    { say: '它们之间的关系：1 周角 = 2 平角 = 4 直角。', do: async sc => { const g = D.g(0, 0, 'main', 0); const u = 2.2; [['1 周角', 360, [INK.red]], ['2 平角', 360, [INK.plum, INK.plum]], ['4 直角', 360, [INK.jade, INK.jade, INK.jade, INK.jade]]].forEach(([t, tot, cs], i) => { const y = 420 + i * 36; D.text(g, 120, y + 12, t, { s: 22, w: 700, a: 'end' }); cs.forEach((c, j) => D.rect(g, 140 + j * (tot / cs.length) * u, y, (tot / cs.length) * u - 4, 26, { f: c, s: 'none', r: 5, o: 0.85 })); });
      D.text(g, 140 + 360 * u + 14, 458, '都是 360°', { s: 22, w: 700, a: 'start', c: INK.ink }); await g.pop(); } }];
  return { title, setup, steps, tryit: () => { const d = rc([25, 60, 90, 100, 150, 180, 360]), k = kindOfDeg(d); return { q: `${d}° 的角是（ ）。`, a: k, opts: H4.nums(k, KIND5), explain: `${d}° ${k === '锐角' ? '小于 90°' : k === '直角' ? '等于 90°' : k === '钝角' ? '大于 90° 小于 180°' : k === '平角' ? '等于 180°' : '等于 360°'}，是${k}。` }; },
    why: '角的大小看射线转过的多少：不到 1/4 圈是锐角，1/4 圈是直角 90°，再多一些是钝角，半圈是平角 180°，一整圈是周角 360°。1 周角 = 2 平角 = 4 直角。', ask: '为什么说 1 周角等于 4 个直角？' };
}

/** 1 度有多大：把圆平均分成 360 份 */
function T4_oneDeg({ title, story }) {
  const setup = () => { const sc = {}; topEq(sc, title, 36, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story, do: async sc => { const g = D.g(0, 0, 'main', 0); D.text(g, 480, 200, '下面两个角哪个大一些？大多少？', { s: 34, w: 700 }); D.angle(g, 250, 420, 190, 0, 30, { arc: 40, arcC: INK.red, label: '1', ls: 22 }); D.angle(g, 640, 420, 190, 0, 80, { arc: 40, arcC: INK.red, label: '2', ls: 22 }); await g.pop(); sc.m = g; } },
    { say: '要准确测量一个角的大小，应该用一个合适的角作单位来量。人们把圆平均分成 360 份，其中 1 份所对的角，就是 1 度，记作 1°。', do: async sc => { sc.m.fade(200); const g = D.g(0, 0, 'main', 0); const C = [330, 300], r = 190; D.circ(g, C[0], C[1], r, { f: '#E5F1FB', s: INK.sky, sw: 3 }); for (let i = 0; i < 360; i += 2) { const a = i * Math.PI / 180; D.line(g, C[0] + r * Math.cos(a), C[1] - r * Math.sin(a), C[0] + (r - (i % 10 ? 8 : 16)) * Math.cos(a), C[1] - (r - (i % 10 ? 8 : 16)) * Math.sin(a), { c: INK.sky, w: 1.2 }); }
      D.angle(g, C[0], C[1], r, 0, 1, { arc: 0, c: INK.red, w: 4, dot: true }); D.text(g, C[0] + r + 40, C[1] - 6, '1°', { s: 34, w: 700, c: INK.red }); D.text(g, 700, 220, '圆平均分成 360 份', { s: 30, w: 700 }); D.text(g, 700, 270, '每 1 份所对的角是 1°', { s: 26, c: INK.red, w: 700 }); await g.pop(); sc.m = g; },
      ask: { q: '一个圆平均分成多少份，每份所对的角是 1°？', opts: ['180 份', '360 份', '90 份'], a: '360 份', hint: '1 周角是 360°。', ok: '对！', no: '把圆平均分成 360 份，其中 1 份所对的角就是 1°。' } },
    { say: '量角器是把半圆分成 180 等份制成的，所以它的刻度从 0° 到 180°。', do: async sc => { sc.m.fade(200); const g = D.g(0, 0, 'main', 0); sc.m = g; D.protractor(g, 480, 400, 220, {}); D.text(g, 480, 430, '中心', { s: 22, c: INK.red }); D.text(g, 750, 430, '0° 刻度线', { s: 22, c: INK.red }); await g.pop(); } }];
  return { title, setup, steps, tryit: () => ({ q: '量角器是把（ ）分成 180 等份制成的。', a: '半圆', opts: ['半圆', '整个圆', '四分之一圆'], explain: '量角器是半圆，分成 180 份，每份 1°。' }), why: '1 度就是把圆平均分成 360 份后，其中 1 份所对的角。量角器是半圆，所以是 180 份。', ask: '为什么量角器上最大是 180°？' };
}
