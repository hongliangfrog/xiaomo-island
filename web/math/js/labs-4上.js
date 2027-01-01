'use strict';
/* ============ 人教版数学四年级上册：2D 实验室（3D 的在 labs3d-4上.js） ============
   lab2d(el) 在 hi-kit.js：上面一排按钮，中间一块 SVG 画板，下面一行旁白。 */
const L4 = {
  btn: (t, f, cls = 'btn sm') => h('button', { class: cls, onclick: f }, t),
  /** 画板上的指针位置 → 画板坐标；在 SVG 上按下后拖动 */
  press(L, onMove, hit) {
    let on = false; const mv = e => { if (on) { e.preventDefault(); onMove(L.pt(e)); } }, up = () => { on = false; };
    L.svg.addEventListener('pointerdown', e => { const p = L.pt(e); if (!hit || hit(p)) { on = true; e.preventDefault(); onMove(p); } });
    addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up);
    onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); });
  }
};

/* 1 大数：数位顺序表 */
lab(1, '📋', '数位顺序表', '拨一拨每一位上的数字，读一读、写一写大数', el => {
  const N = 12, v = Array(N).fill(0); let quiz = null;
  const num = () => Number(v.slice().reverse().join('')), setNum = n => String(n).padStart(N, '0').split('').forEach((d, i) => { v[N - 1 - i] = +d; });
  const read = h('div', { style: { fontSize: '30px', fontWeight: 700, color: '#c0392b', minHeight: '1.4em', textAlign: 'center' } }), write = h('div', { class: 'big-num', style: { textAlign: 'center' } }), ap = h('div', { class: 'muted', style: { textAlign: 'center', fontSize: '18px' } }), msg = h('div', { class: 'narr' });
  const digs = [], LC = ['#E05A47', '#3D8FD1', '#2FA58A'], secs = [];
  for (let s = 2; s >= 0; s--) {
    const sec = h('div', { style: { background: LC[2 - s] + '18', border: `2px solid ${LC[2 - s]}55`, borderRadius: '16px', padding: '6px 8px', textAlign: 'center' } }, h('div', { style: { fontWeight: 700, color: LC[2 - s], fontSize: '17px' } }, ['个级', '万级', '亿级'][s]));
    const row = h('div', { class: 'row', style: { gap: '4px', justifyContent: 'center', flexWrap: 'nowrap' } });
    for (let pos = s * 4 + 3; pos >= s * 4; pos--) {
      const d = h('div', { style: { fontSize: '34px', fontWeight: 700, width: '42px', height: '48px', display: 'grid', placeItems: 'center', background: '#fff', borderRadius: '10px', boxShadow: 'var(--sh)' } }, '0'); digs[pos] = d;
      row.append(h('div', { style: { display: 'grid', gap: '2px', justifyItems: 'center' } }, h('div', { style: { fontSize: '12px', color: '#6D6472' } }, PLACEN[pos] + '位'),
        h('button', { class: 'icon-btn sm', onclick: () => { v[pos] = (v[pos] + 1) % 10; Sfx.tap(); paint(); } }, '▲'), d, h('button', { class: 'icon-btn sm', onclick: () => { v[pos] = (v[pos] + 9) % 10; Sfx.tap(); paint(); } }, '▼')));
    }
    sec.append(row); secs.push(sec);
  }
  function paint() {
    const n = num(), top = v.findLastIndex ? v.findLastIndex(x => x) : (() => { let t = -1; v.forEach((x, i) => { if (x) t = i; }); return t; })();
    for (let p = 0; p < N; p++) { digs[p].textContent = v[p]; digs[p].style.color = p > top ? '#cfc3a8' : INK.ink; }
    write.textContent = n ? sep4(n) : '0'; read.textContent = n ? cnNum(n) : '零';
    const w = Math.round(n / 1e4), y = Math.round(n / 1e8); ap.innerHTML = n >= 1e5 ? `改写成“万”作单位 ≈ <b>${w}</b> 万` + (n >= 1e9 ? `　　省略亿位后面的尾数 ≈ <b>${y}</b> 亿` : '') : '';
    if (quiz !== null && n === quiz) { msg.innerHTML = '🎉 对啦！你拨出了这个数。点“考考我”再来一个。'; Sfx.ok(); burst(innerWidth / 2, innerHeight / 2, '#2FA58A'); quiz = null; }
  }
  const tools = h('div', { class: 'row' },
    L4.btn('🎲 换一个数', () => { quiz = null; setNum(bigN(ri(5, 11), true)); msg.textContent = '读一读：先分级，从最高级读起，每级末尾的 0 不读。'; paint(); }), L4.btn('清零', () => { quiz = null; v.fill(0); msg.textContent = ''; paint(); }, 'btn ghost sm'),
    L4.btn('❓ 考考我', () => { quiz = bigN(ri(5, 9), true); v.fill(0); msg.innerHTML = `把“<b>${cnNum(quiz)}</b>”拨出来：用 ▲▼ 调每一位上的数。`; paint(); if (window.XVoice) XVoice.say(cnNum(quiz)); }));
  setNum(21893095); msg.textContent = '点 ▲▼ 改变每个数位上的数字，下面会自动读出来。试试把中间的数位拨成 0。';
  el.append(tools, h('div', { class: 'row', style: { justifyContent: 'center', gap: '10px', overflowX: 'auto', padding: '10px 0' } }, ...secs), read, write, ap, msg); paint();
});

/* 2 公顷 */
lab(2, '🟩', '2D 公顷有多大', '一块一块铺，凑出 20 公顷的“鸟巢”', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); const C = 5, Rw = 4, S = 66, X0 = 470, Y0 = 70, on = Array(C * Rw).fill(false);
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 });
    D.rect(L.svg, 40, 70, 330, 330, { f: '#DCEFD3', s: '#2f7d32', sw: 5, r: 0 }); for (let i = 1; i < 10; i++) { D.line(L.svg, 40 + i * 33, 70, 40 + i * 33, 400, { c: '#9fd08f', w: 1 }); D.line(L.svg, 40, 70 + i * 33, 370, 70 + i * 33, { c: '#9fd08f', w: 1 }); }
    D.text(L.svg, 205, 52, '边长 100 米', { s: 24, w: 700, c: '#2f7d32' }); D.text(L.svg, 205, 425, '1 公顷 = 100 × 100 = 10000 平方米', { s: 22, w: 700, c: INK.red });
    D.text(L.svg, X0 + C * S / 2, 48, '“鸟巢”占地约 20 公顷：点一点，每块是 1 公顷', { s: 22, w: 700, c: INK.plum });
    on.forEach((o, i) => { const r = D.rect(L.svg, X0 + (i % C) * S, Y0 + Math.floor(i / C) * S, S - 4, S - 4, { f: o ? '#7DBE6E' : '#fff', s: o ? '#2f7d32' : '#b9c7b2', sw: 2, r: 6 }); r.style.cursor = 'pointer'; r.addEventListener('pointerdown', e => { e.stopPropagation(); on[i] = !on[i]; Sfx.tap(); draw(); }); if (o) D.text(L.svg, X0 + (i % C) * S + (S - 4) / 2, Y0 + Math.floor(i / C) * S + (S - 4) / 2, '1', { s: 26, w: 700, c: '#fff' }); });
    const n = on.filter(Boolean).length; D.text(L.svg, X0 + C * S / 2, Y0 + Rw * S + 40, `${n} 公顷 = ${n} × 10000 = ${n * 1e4} 平方米`, { s: 26, w: 700, c: INK.ink });
    L.say(n === 20 ? '🎉 铺满了：20 公顷 = 200000 平方米，这就是“鸟巢”的占地面积。' : `已经铺了 ${n} 公顷，还差 ${20 - n} 公顷。`);
  };
  L.btn('全部铺满', () => { on.fill(true); draw(); }); L.btn('清空', () => { on.fill(false); draw(); }, 'btn ghost sm'); draw();
});

/* 3 角的度量 */
lab(3, '📐', '2D 量角器', '拖动红色射线，量一量、画一画各种角', el => {
  const L = lab2d(el, { w: 900, hh: 470 }), O = [450, 410], R = 235; let th = 60, flip = false, mode = 'free', target = 0, show = true, hide = false, inp = null;
  const rad = t => t * Math.PI / 180, val = () => flip ? 180 - th : th, tip = () => [O[0] + Math.cos(rad(th)) * (R + 70), O[1] - Math.sin(rad(th)) * (R + 70)];
  const info = h('div', { class: 'big-num', style: { textAlign: 'center', minHeight: '1.4em' } }); L.side.append(info);
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 470, { f: '#FFFDF7', s: 'none', r: 0 }); if (show) D.protractor(L.svg, O[0], O[1], R);
    D.line(L.svg, O[0], O[1], O[0] + (flip ? -1 : 1) * (R + 70), O[1], { c: INK.ink, w: 4 }); const t = tip(); D.line(L.svg, O[0], O[1], t[0], t[1], { c: INK.red, w: 4 });
    D.circ(L.svg, t[0], t[1], 13, { f: INK.gold, s: '#7a5b00', sw: 3 }); D.circ(L.svg, O[0], O[1], 6, { f: INK.red, s: '#fff', sw: 2 });
    const d = val(), k = kindOfDeg(d); info.innerHTML = hide ? '<span class="muted">这个角是多少度？</span>' : `<span style="color:${INK.red}">${d}°</span>　<span style="font-size:22px">${k}</span>`;
    if (mode === 'draw') L.say(`画一个 <b>${target}°</b> 的角：拖动红色射线，对准刻度。${d === target ? '✅ 对了！' : ''}`);
  };
  const setFrom = ([x, y]) => { if (hide) return; let a = Math.atan2(O[1] - y, x - O[0]) * 180 / Math.PI; if (a < 0) a = a > -90 ? 0 : 180; a = Math.round(a); [0, 90, 180].forEach(s => { if (Math.abs(a - s) <= 2) a = s; }); th = flip ? 180 - Math.round(180 - a) : a; draw(); };
  L4.press(L, setFrom);
  const free = () => { mode = 'free'; hide = false; target = 0; quizBox.style.display = 'none'; L.say('拖动红色射线，看看读数怎么变。哪一圈的 0° 对着底边，就读哪一圈。'); draw(); };
  const quizBox = h('div', { class: 'q', style: { display: 'none', marginTop: '8px', textAlign: 'center' } }); L.side.append(quizBox);
  L.btn('自由量角', free); L.btn('翻转：0° 在左边', () => { flip = !flip; th = 180 - th; draw(); L.say(flip ? '现在底边在左边，要读内圈（左边是 0°）的刻度。' : '底边在右边，读外圈（右边是 0°）的刻度。'); }, 'btn ghost sm');
  L.btn('隐藏/显示量角器', () => { show = !show; draw(); }, 'btn ghost sm');
  L.btn('❓ 量一量', () => { mode = 'measure'; hide = true; flip = Math.random() < 0.5; const d = ri(4, 32) * 5; th = flip ? 180 - d : d; target = d; draw(); inp = h('input', { type: 'number', style: { width: '90px', fontSize: '24px', textAlign: 'center' } });
    quizBox.style.display = 'block'; quizBox.innerHTML = ''; quizBox.append(inp, h('span', null, '°　'), L4.btn('检查', () => { if (+inp.value === target) { hide = false; Sfx.ok(); L.say(`🎉 对！这个角是 ${target}°，是${kindOfDeg(target)}。`); burst(innerWidth / 2, innerHeight / 2, '#3D8FD1'); draw(); } else { Sfx.bad(); L.say('再看看：哪一圈的 0° 对着底边？另一条边对着哪个刻度？'); } })); L.say('量一量：这个角是多少度？填在右边，点“检查”。'); });
  L.btn('✏️ 画一画', () => { mode = 'draw'; hide = false; flip = false; target = rc([30, 45, 60, 75, 105, 120, 135, 150]); th = 90; quizBox.style.display = 'block'; quizBox.innerHTML = ''; quizBox.append(L4.btn('检查', () => { if (Math.abs(val() - target) <= 2) { Sfx.ok(); burst(innerWidth / 2, innerHeight / 2, '#2FA58A'); L.say(`🎉 画得对！${target}° 是${kindOfDeg(target)}。`); } else { Sfx.bad(); L.say(`现在是 ${val()}°，还差一点，再调一调。`); } })); draw(); });
  el._t = () => `th=${th} val=${val()} kind=${kindOfDeg(val())}`; free();
});

/* 4 三位数乘两位数：面积图 */
lab(4, '▦', '2D 乘法面积图', '用面积图看懂“为什么第二部分积要错开一位”', el => {
  const L = lab2d(el, { w: 900, hh: 450 }); let a = 145, b = 12;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 450, { f: '#FFFDF7', s: 'none', r: 0 }); const t = Math.floor(b / 10) * 10, g = b % 10, X = 90, Y = 90, W = 400, H = 280, h1 = H * t / b, h2 = H - h1;
    D.rect(L.svg, X, Y, W, h1, { f: '#FFE9D6', s: INK.gold, sw: 3, r: 6 }); D.rect(L.svg, X, Y + h1, W, h2, { f: '#DDEEFB', s: INK.sky, sw: 3, r: 6 });
    D.text(L.svg, X + W / 2, Y - 22, `${a}`, { s: 28, w: 700 }); D.text(L.svg, X - 14, Y + h1 / 2, `${t}`, { s: 28, w: 700, a: 'end' }); D.text(L.svg, X - 14, Y + h1 + h2 / 2, `${g}`, { s: 28, w: 700, a: 'end' });
    D.text(L.svg, X + W / 2, Y + h1 / 2, `${a} × ${t} = ${a * t}`, { s: 28, w: 700, c: '#a8680c' }); D.text(L.svg, X + W / 2, Y + h1 + h2 / 2, `${a} × ${g} = ${a * g}`, { s: Math.min(26, h2 * 0.7), w: 700, c: '#1f6aa3' });
    const xr = 790, cw = 40, row = (s, y, c, shift = 0) => String(s).split('').forEach((d, i, arr) => D.text(L.svg, xr - (arr.length - 1 - i + shift) * cw, y, d, { s: 36, w: 700, c }));
    row(a, 120, INK.ink); row(b, 175, INK.ink); D.text(L.svg, xr - 4 * cw, 175, '×', { s: 32 }); D.line(L.svg, xr - 5 * cw, 205, xr + 20, 205, { w: 3 }); row(a * g, 245, '#1f6aa3'); row(a * (t / 10), 305, '#a8680c', 1); D.line(L.svg, xr - 5 * cw, 335, xr + 20, 335, { w: 3 }); row(a * b, 375, INK.red);
    D.text(L.svg, xr + 20, 305, '←十位对齐', { s: 15, a: 'start', c: '#8a8070' }); L.say(`${a} × ${b} = ${a * g} + ${a * t} = ${a * b}。用十位上的 ${t / 10} 去乘得到的 ${a * (t / 10)} 表示 ${a * (t / 10)} 个十，所以要错开一位。`);
  };
  L.btn('🎲 换一题', () => { a = ri(101, 989); b = ri(11, 98); draw(); }); L.btn('第一个数 ±10', () => { a = a + 10 > 999 ? 101 : a + 10; draw(); }, 'btn ghost sm'); L.btn('第二个数 +1', () => { b = b + 1 > 98 ? 11 : b + 1; draw(); }, 'btn ghost sm'); draw();
});

/* 5 平行线和垂线 */
lab(5, '〓', '2D 平行线和垂线', '转一转红线：什么时候互相垂直？什么时候互相平行？', el => {
  const L = lab2d(el, { w: 900, hh: 450 }); let mode = 'perp', ang = 60; const S = 30;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 450, { f: '#FFFDF7', s: 'none', r: 0 }); const rad = ang * Math.PI / 180, C = mode === 'perp' ? [450, 225] : [450, 130], len = 330;
    const a = mode === 'perp' ? [450, 225] : [450, 320]; D.line(L.svg, a[0] - 380, a[1], a[0] + 380, a[1], { c: INK.ink, w: 5 }); D.text(L.svg, 850, a[1] - 18, 'a', { s: 28, w: 700 });
    const p1 = [C[0] - Math.cos(rad) * len / 2, C[1] + Math.sin(rad) * len / 2], p2 = [C[0] + Math.cos(rad) * len / 2, C[1] - Math.sin(rad) * len / 2]; D.line(L.svg, p1[0], p1[1], p2[0], p2[1], { c: INK.red, w: 5 }); D.text(L.svg, p2[0] + 20, p2[1], 'b', { s: 28, w: 700, c: INK.red });
    D.circ(L.svg, p2[0], p2[1], 14, { f: INK.gold, s: '#7a5b00', sw: 3 });
    let msg;
    if (mode === 'perp') { const d = Math.round(((ang % 180) + 180) % 180); msg = d === 90 ? '✅ 相交成直角：a 与 b 互相垂直，记作 a ⊥ b。' : `相交成的角是 ${d}° 和 ${180 - d}°，不是直角，不垂直。`; if (d === 90) H4right(L.svg, 450, 225, 0, 90, 26); }
    else { const d = Math.round(((ang % 180) + 180) % 180); if (d === 0) { msg = '✅ b 和 a 方向相同，永不相交：a ∥ b。量一量：它们之间的垂直线段处处一样长。'; [200, 450, 700].forEach(x => { D.line(L.svg, x, 130, x, 320, { c: INK.jade, w: 3, dash: '6 5' }); D.text(L.svg, x + 12, 225, ((320 - 130) / S).toFixed(1).replace('.0', '') + ' cm', { s: 18, c: INK.jade, w: 700, a: 'start' }); }); } else msg = `b 和 a 不平行（差 ${d}°），把它们延长，会相交。`; }
    L.say(msg);
  };
  L4.press(L, ([x, y]) => { const C = mode === 'perp' ? [450, 225] : [450, 130]; let a = Math.atan2(C[1] - y, x - C[0]) * 180 / Math.PI; a = Math.round(((a % 180) + 180) % 180); [0, 90, 180].forEach(s => { if (Math.abs(a - s) <= 2) a = s; }); ang = a === 180 ? 0 : a; draw(); });
  L.btn('转一转：垂直', () => { mode = 'perp'; ang = 60; draw(); }); L.btn('转一转：平行', () => { mode = 'para'; ang = 30; draw(); });
  L.btn('一键对准', () => { ang = mode === 'perp' ? 90 : 0; draw(); }, 'btn ghost sm'); el._t = () => `mode=${mode} ang=${ang}`; draw();
});

/* 5 平行四边形拉一拉 */
lab(5, '▱', '2D 平行四边形拉一拉', '拖动上边：边长不变，形状、高和面积都变了', el => {
  const L = lab2d(el, { w: 900, hh: 450 }); const A = [250, 390], B = [570, 390], S = 40, SIDE = 220; let sh = 100;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 450, { f: '#FFFDF7', s: 'none', r: 0 }); const hh = Math.sqrt(Math.max(1, SIDE * SIDE - sh * sh)), D1 = [A[0] + sh, A[1] - hh], C = [B[0] + sh, B[1] - hh];
    D.poly(L.svg, [A, B, C, D1], { f: '#E6F0FB', c: INK.sky, w: 5 }); D.line(L.svg, D1[0], D1[1], D1[0], A[1], { c: INK.red, w: 3, dash: '8 6' }); H4right(L.svg, D1[0], A[1], sh >= 0 ? 0 : 180, 90, 16); D.text(L.svg, D1[0] - 14, (D1[1] + A[1]) / 2, '高', { s: 24, w: 700, c: INK.red, a: 'end' });
    [A, B, C, D1].forEach(p => D.circ(L.svg, p[0], p[1], 8, { f: INK.gold, s: '#8a6a30', sw: 2 })); D.circ(L.svg, D1[0], D1[1], 15, { f: 'none', s: INK.red, sw: 3 });
    const ht = hh / S, area = 8 * ht; D.text(L.svg, (A[0] + B[0]) / 2, 425, '底 8 cm', { s: 22, c: '#6D6472' }); D.text(L.svg, A[0] + sh / 2 - 36, (A[1] + D1[1]) / 2 + 10, `${SIDE / S} cm`, { s: 22, c: '#6D6472', a: 'end' });
    D.text(L.svg, 740, 150, '周长 = 27 cm（不变）', { s: 24, w: 700, c: INK.ink, a: 'middle' }); D.text(L.svg, 740, 205, `高 = ${ht.toFixed(1)} cm`, { s: 26, w: 700, c: INK.red }); D.text(L.svg, 740, 260, `面积 = 8 × ${ht.toFixed(1)} = ${area.toFixed(1)} cm²`, { s: 24, w: 700, c: INK.plum });
    L.say(Math.abs(sh) < 3 ? '拉成了长方形：高最高，面积最大。' : `两组对边仍然平行、仍然相等，但角的大小和高变了。越“歪”，高越矮，面积越小。`);
  };
  L4.press(L, ([x]) => { sh = Math.max(-170, Math.min(170, Math.round(x - A[0]))); if (Math.abs(sh) < 6) sh = 0; draw(); });
  L.btn('拉成长方形', () => { sh = 0; draw(); }); L.btn('拉歪一点', () => { sh = 120; draw(); }, 'btn ghost sm'); L.btn('拉到另一边', () => { sh = -110; draw(); }, 'btn ghost sm'); el._t = () => `sh=${sh}`; draw();
});

/* 5 梯形 */
lab(5, '⏢', '2D 认识梯形', '拖动上底的两个端点，看它什么时候是等腰梯形、直角梯形', el => {
  const L = lab2d(el, { w: 900, hh: 450 }); const A = [200, 380], B = [700, 380], Y = 170, S = 40; let tl = 330, tr = 590, dragging = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 450, { f: '#FFFDF7', s: 'none', r: 0 }); const T1 = [tl, Y], T2 = [tr, Y];
    D.poly(L.svg, [A, B, T2, T1], { f: '#E6F0FB', c: INK.sky, w: 5 }); D.line(L.svg, T1[0], T1[1], T1[0], A[1], { c: INK.plum, w: 3, dash: '8 6' }); H4right(L.svg, T1[0], A[1], tl >= A[0] ? 0 : 180, 90, 16);
    [T1, T2].forEach(p => { D.circ(L.svg, p[0], p[1], 15, { f: INK.gold, s: '#7a5b00', sw: 3 }); }); [A, B].forEach(p => D.circ(L.svg, p[0], p[1], 7, { f: INK.sky, s: '#fff', sw: 2 }));
    const top = Math.abs(tr - tl), bot = B[0] - A[0], ll = Math.hypot(tl - A[0], A[1] - Y), rr = Math.hypot(B[0] - tr, B[1] - Y), cm = v => (v / S).toFixed(1).replace('.0', '');
    D.text(L.svg, (tl + tr) / 2, Y - 24, `上底 ${cm(top)} cm`, { s: 22, w: 700, c: INK.red }); D.text(L.svg, 450, A[1] + 34, `下底 ${cm(bot)} cm`, { s: 22, w: 700, c: INK.red }); D.text(L.svg, (tl + A[0]) / 2 - 14, 275, `腰 ${cm(ll)}`, { s: 20, w: 700, c: INK.jade, a: 'end' }); D.text(L.svg, (tr + B[0]) / 2 + 14, 275, `腰 ${cm(rr)}`, { s: 20, w: 700, c: INK.jade, a: 'start' }); D.text(L.svg, tl + 12, 275, `高 ${cm(A[1] - Y)}`, { s: 20, w: 700, c: INK.plum, a: 'start' });
    let kind = '梯形（上底和下底平行）'; const iso = Math.abs(ll - rr) < 3, rt = Math.abs(tl - A[0]) < 3 || Math.abs(tr - B[0]) < 3;
    if (top === bot) kind = '两组对边都平行：这是平行四边形，不是梯形'; else if (iso) kind = '两腰相等：这是等腰梯形'; else if (rt) kind = '有一个直角：这是直角梯形';
    L.say(`${kind}。${top > bot ? '（上底比下底长了，把它倒过来看）' : ''}`);
  };
  L4.press(L, ([x, y]) => { if (dragging === 0) dragging = Math.abs(x - tl) < Math.abs(x - tr) ? 1 : 2; if (dragging === 1) tl = Math.max(80, Math.min(820, Math.round(x / 5) * 5)); else tr = Math.max(80, Math.min(820, Math.round(x / 5) * 5)); draw(); }, p => Math.hypot(p[0] - tl, p[1] - Y) < 40 || Math.hypot(p[0] - tr, p[1] - Y) < 40);
  addEventListener('pointerup', () => { dragging = 0; });
  L.btn('变成等腰梯形', () => { tl = 330; tr = 570; draw(); }); L.btn('变成直角梯形', () => { tl = 200; tr = 540; draw(); }, 'btn'); L.btn('一般梯形', () => { tl = 300; tr = 620; draw(); }, 'btn ghost sm'); el._t = () => `tl=${tl} tr=${tr}`; draw();
});

/* 6 试商小助手 */
lab(6, '➗', '2D 试商小助手', '把除数看作整十数试商：商大了改小，商小了改大', el => {
  let a, b, q = 5, tries = 0, done = false;
  const msg = h('div', { class: 'narr' }), box = h('div', { style: { textAlign: 'center', fontSize: '40px', fontWeight: 700, margin: '10px 0' } }), calc = h('div', { style: { textAlign: 'center', fontSize: '30px', minHeight: '3.2em', lineHeight: '1.6' } }), qd = h('div', { style: { fontSize: '54px', fontWeight: 700, color: '#c0392b', width: '80px', textAlign: 'center' } });
  const gen = () => { for (;;) { b = ri(15, 98); const qq = ri(2, 9), r = ri(0, b - 1); a = b * qq + r; if (a >= 100 && a < b * 10) { const qc = Math.floor(a / b); q = Math.max(1, Math.min(9, Math.round(a / (Math.round(b / 10) * 10)))); if (q === qc) q = qc < 9 ? qc + 1 : qc - 1; break; } } tries = 0; done = false; };
  const paint = () => {
    const b0 = Math.round(b / 10) * 10; box.innerHTML = `${a} ÷ ${b} = ?　<span style="font-size:20px;color:#6D6472">（把 ${b} 看作 ${b0} 来试商）</span>`; qd.textContent = q;
    const p = b * q, r = a - p; let t;
    if (p > a) t = `<span style="color:#c0392b">${b} × ${q} = ${p}，比 ${a} 大 → 商大了，改小一点</span>`;
    else if (r >= b) t = `<span style="color:#c0392b">${b} × ${q} = ${p}，${a} − ${p} = ${r}，余数 ${r} ≥ ${b} → 商小了，改大一点</span>`;
    else t = `<span style="color:#1c7f66">${b} × ${q} = ${p}，${a} − ${p} = ${r}，余数 ${r} < ${b} ✅</span>`;
    calc.innerHTML = t; if (p <= a && r < b && !done) { done = true; msg.innerHTML = `🎉 试商 ${tries} 次成功！${a} ÷ ${b} = ${q} …… ${r}。验算：${q} × ${b} + ${r} = ${a}。`; Sfx.ok(); burst(innerWidth / 2, innerHeight / 2, '#2FA58A'); }
    else if (!done) msg.textContent = '点 ＋ 或 － 换一个商，看看积和余数。';
  };
  const step = d => { if (done) return; q = Math.max(0, Math.min(9, q + d)); tries++; Sfx.tap(); paint(); };
  el.append(box, h('div', { class: 'row', style: { justifyContent: 'center', alignItems: 'center', gap: '16px' } }, L4.btn('－', () => step(-1), 'btn big'), qd, L4.btn('＋', () => step(1), 'btn big')), calc, h('div', { class: 'row', style: { justifyContent: 'center' } }, L4.btn('🎲 换一题', () => { gen(); paint(); })), msg);
  el._t = () => `${a}/${b} q=${q}`; gen(); paint();
});

/* 7 做条形统计图 */
lab(7, '📊', '2D 做条形统计图', '选每格代表几，点一点把直条画出来', el => {
  const L = lab2d(el, { w: 900, hh: 450 }); let per = 5, data, hs, R = 12;
  const newData = () => { const S = rc(BAR_SETS), k = rc([2, 5, 10]); data = S.names.slice(0, 4).map((t, i) => ({ t: (S.pre || '') + t, v: ri(2, 12) * k })); hs = data.map(() => 0); per = 5; };
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 450, { f: '#FFFDF7', s: 'none', r: 0 }); const X0 = 150, Y0 = 400, W = 600, H = 320, gw = W / data.length, gh = H / R;
    for (let j = 0; j <= R; j++) { D.line(L.svg, X0, Y0 - j * gh, X0 + W, Y0 - j * gh, { c: j ? '#D6DEE8' : INK.ink, w: j ? 1 : 3 }); D.text(L.svg, X0 - 10, Y0 - j * gh, j * per, { s: 16, a: 'end', c: '#555' }); }
    D.line(L.svg, X0, Y0 - H - 10, X0, Y0, { w: 3 });
    data.forEach((d, i) => { const x = X0 + i * gw + gw * 0.15, w = gw * 0.7; if (hs[i]) D.rect(L.svg, x, Y0 - hs[i] * gh, w, hs[i] * gh, { f: BCOL[i % 5], s: 'none', r: 3 }); D.text(L.svg, x + w / 2, Y0 + 24, d.t, { s: 20, w: 700 }); D.text(L.svg, x + w / 2, Y0 + 50, `${d.v}`, { s: 18, c: '#6D6472' });
      for (let j = 1; j <= R; j++) { const c = D.rect(L.svg, x, Y0 - j * gh, w, gh, { f: 'transparent', s: 'none', r: 0 }); c.style.cursor = 'pointer'; c.addEventListener('pointerdown', e => { e.stopPropagation(); hs[i] = hs[i] === j ? j - 1 : j; Sfx.tap(); draw(); }); } });
    const need = data.map(d => d.v / per); const maxNeed = Math.max(...need);
    L.say(maxNeed > R ? `每格代表 ${per}，最大的数 ${Math.max(...data.map(d => d.v))} 要 ${maxNeed} 格，画板上放不下，换个大一点的格值。` : data.some(d => d.v % per) ? `每格代表 ${per}：有的数不是 ${per} 的倍数，画不准，换个小一点的格值。` : `每格代表 ${per}：${data.map(d => `${d.t} ${d.v / per} 格`).join('，')}。点直条所在的格子，把每个直条画出来。`);
  };
  [1, 2, 5, 10].forEach(p => L.btn(`每格代表 ${p}`, () => { per = p; hs = data.map(() => 0); draw(); }, p === 5 ? 'btn sm' : 'btn ghost sm'));
  L.btn('✓ 检查', () => { const ok = data.every((d, i) => d.v % per === 0 && hs[i] === d.v / per); if (ok) { Sfx.ok(); burst(innerWidth / 2, innerHeight / 2, '#3D8FD1'); L.say('🎉 画对了！'); } else { Sfx.bad(); L.say('还有的直条不对，数一数：数量 ÷ 每格代表的数 = 格数。'); } });
  L.btn('🎲 换一组', () => { newData(); draw(); }, 'btn soft sm'); el._t = () => `per=${per} data=${data.map(d => d.v)}`; newData(); draw();
});

/* 8 烧水泡茶时间轴 */
lab(8, '🍵', '2D 烧水泡茶时间轴', '勾一勾，哪些事可以在烧水的时候做？看看总共要几分钟', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let T = { wash: 1, fill: 1, boil: 8, cups: 2, leaf: 1, brew: 1 }, par = { cups: false, leaf: false };
  const col = { wash: '#7fb3e6', fill: '#5aa7d8', boil: '#e8715f', cups: '#8ccf9a', leaf: '#66b88a', brew: '#e0a63a' }, nm = { wash: '洗水壶', fill: '接水', boil: '烧水', cups: '洗茶杯', leaf: '找茶叶', brew: '沏茶' };
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); let t = T.wash + T.fill; const tasks = [{ n: nm.wash, s: 0, d: T.wash, c: col.wash }, { n: nm.fill, s: T.wash, d: T.fill, c: col.fill }, { n: nm.boil, s: t, d: T.boil, c: col.boil }];
    let after = t + T.boil, side = t, ok = true;
    ['cups', 'leaf'].forEach(k => { if (par[k]) { if (side + T[k] > t + T.boil) ok = false; tasks.push({ n: nm[k], s: side, d: T[k], c: col[k] }); side += T[k]; } });
    let cur = Math.max(after, side); ['cups', 'leaf'].forEach(k => { if (!par[k]) { tasks.push({ n: nm[k], s: cur, d: T[k], c: col[k] }); cur += T[k]; } }); tasks.push({ n: nm.brew, s: cur, d: T.brew, c: col.brew }); cur += T.brew;
    H4gantt(L.svg, 190, 40, 46, tasks, Math.max(cur, 14));
    const all = Object.values(T).reduce((a, b) => a + b, 0);
    L.say(`${ok ? '' : '⚠️ 烧水的时间不够做完这些事。'}总共要 <b>${cur}</b> 分钟（一件一件做要 ${all} 分钟，省了 ${all - cur} 分钟）。${par.cups && par.leaf && ok ? '🎉 这是最省时间的安排！' : ''}`);
  };
  L.btn('洗茶杯：烧水时做', () => { par.cups = !par.cups; draw(); }); L.btn('找茶叶：烧水时做', () => { par.leaf = !par.leaf; draw(); }); L.btn('🎲 换一组数', () => { T = { wash: ri(1, 2), fill: ri(1, 2), boil: ri(6, 10), cups: ri(1, 3), leaf: ri(1, 3), brew: ri(1, 2) }; draw(); }, 'btn ghost sm'); el._t = () => JSON.stringify(par); draw();
});

/* 8 田忌赛马 */
lab(8, '🐎', '2D 田忌赛马', '安排田忌的三匹马，找出能赢齐王的出场顺序', el => {
  const R = { 齐上: 6, 田上: 5, 齐中: 4, 田中: 3, 齐下: 2, 田下: 1 }, H = ['上', '中', '下']; const tried = new Set(); let win = false;
  const sels = [0, 1, 2].map(i => h('select', { style: { fontSize: '22px', padding: '4px 10px' } }, ...H.map((x, j) => h('option', { value: j, selected: j === i }, x + '等马')))), res = h('div', { style: { fontSize: '22px', lineHeight: '1.8', textAlign: 'center', minHeight: '3em' } }), log = h('div', { class: 'muted', style: { textAlign: 'center' } }), msg = h('div', { class: 'narr' });
  const go = () => {
    const p = sels.map(s => +s.value); if (new Set(p).size < 3) { msg.textContent = '三匹马要各出场一次，不能重复哦。'; Sfx.bad(); return; }
    const w = [0, 1, 2].map(i => R['田' + H[p[i]]] > R['齐' + H[i]]), n = w.filter(Boolean).length; tried.add(p.join(''));
    res.innerHTML = [0, 1, 2].map(i => `第${i + 1}场　齐王${H[i]}等马 对 田忌${H[p[i]]}等马 → <b style="color:${w[i] ? '#1c7f66' : '#c0392b'}">${w[i] ? '田忌胜' : '齐王胜'}</b>`).join('<br>') + `<br><b>田忌赢了 ${n} 场${n >= 2 ? ' ✅ 三场两胜！' : ''}</b>`;
    log.textContent = `已经试了 ${tried.size} / 6 种出场顺序`; if (n >= 2 && !win) { win = true; Sfx.ok(); burst(innerWidth / 2, innerHeight / 2, '#F2B135'); msg.textContent = '🎉 找到了！用下等马对上等马，上等马对中等马，中等马对下等马。把 6 种都试一试，看看是不是只有这一种能赢。'; }
    else if (!win) msg.textContent = '没赢。换一种顺序试试，一共 6 种。';
  };
  el.append(h('div', { style: { textAlign: 'center', fontSize: '20px', margin: '6px 0' } }, '齐王的马：第一场上等马，第二场中等马，第三场下等马。每一等，齐王的马都比田忌同等的马快一点。'),
    h('div', { class: 'row', style: { justifyContent: 'center', gap: '18px', margin: '10px 0' } }, ...sels.map((s, i) => h('div', null, h('div', { class: 'muted', style: { textAlign: 'center' } }, `第 ${i + 1} 场田忌出`), s))), h('div', { class: 'row', style: { justifyContent: 'center' } }, L4.btn('🏁 比赛', go, 'btn big')), res, log, msg);
  el._t = () => `tried=${tried.size}`; msg.textContent = '用三个下拉框安排田忌的出场顺序，点“比赛”。';
});
