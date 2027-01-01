'use strict';
/* ============ 三年级上册：本领（出题器）和实验室 ============ */
const opts4 = (ans, cands) => shuffle(uniq([ans, ...shuffle(cands.filter(c => String(c) !== String(ans)))]).slice(0, 4));
const tstr = (h1, m) => `${h1}时${m ? String(m).padStart(2, '0') + '分' : '整'}`;

/* 1 时、分、秒 */
skill('readclock', 1, '认读钟面', () => {
  const hh = ri(1, 12), mm = rc([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, ri(1, 59)]);
  const a = tstr(hh, mm), wrong = [tstr(hh === 12 ? 1 : hh + 1, mm), tstr(hh, (mm + 5) % 60), tstr(Math.round(mm / 5) || 12, hh * 5 % 60), tstr(hh === 1 ? 12 : hh - 1, mm)];
  return { type: 'choice', pic: clockSVG(hh, mm), q: '钟面上是几时几分？', a, opts: opts4(a, wrong), ex: { h: hh, m: mm }, explain: `先看时针：它走过了 ${hh}，是 ${hh} 时多；再看分针：从 12 起走了 ${mm / 5 | 0} 个大格${mm % 5 ? '多 ' + mm % 5 + ' 小格' : ''}，是 ${mm} 分。` };
});
skill('timeconv', 1, '时、分、秒换算', () => {
  const a = ri(2, 5), b = ri(5, 50);
  return rc([
    { q: `${a}时 = ⟦⟧分`, a: a * 60, explain: `1时=60分，${a}时就是 ${a} 个 60 分，${a}×60=${a * 60}。` },
    { q: `${a}分 = ⟦⟧秒`, a: a * 60, explain: `1分=60秒，${a}分=${a * 60}秒。` },
    { q: `${a * 60}秒 = ⟦⟧分`, a, explain: `60秒是1分，${a * 60}里面有 ${a} 个 60。` },
    { q: `1时${b}分 = ⟦⟧分`, a: 60 + b, explain: `1时=60分，60+${b}=${60 + b}分。` },
    { q: `1分${b}秒 = ⟦⟧秒`, a: 60 + b, explain: `1分=60秒，60+${b}=${60 + b}秒。` }]);
});
skill('elapsed', 1, '经过的时间', () => {
  const hh = ri(7, 16), m0 = rc([0, 5, 10, 15, 20, 30]), d = rc([10, 15, 20, 25, 30, 35, 40, 45]), m1 = m0 + d;
  const end = m1 >= 60 ? tstr(hh + 1, m1 - 60) : tstr(hh, m1);
  return { q: `从 ${tstr(hh, m0)} 到 ${end}，经过了⟦⟧分。`, a: d, pic: `<div style="display:flex;gap:30px;justify-content:center">${clockSVG(hh, m0, 150)}<span style="align-self:center;font-size:40px">→</span>${clockSVG(m1 >= 60 ? hh + 1 : hh, m1 % 60, 150)}</div>`,
    explain: `分针从 ${m0} 分走到 ${m1 % 60} 分${m1 >= 60 ? '（中间过了一个整点）' : ''}，一共走了 ${d} 个小格，就是 ${d} 分。` };
});
lab(1, '🕒', '拨钟表', '拖动红色分针，时针会跟着走', el => {
  let mm = 10 * 60 + 10;
  const face = h('div', { style: { touchAction: 'none', cursor: 'grab' } }), read = h('div', { class: 'big-num' }), tip = h('div', { class: 'muted' });
  let target = null;
  const draw = () => { face.innerHTML = clockSVG(Math.floor(mm / 60) % 12 || 12, mm % 60, 300); read.textContent = tstr(Math.floor(mm / 60) % 12 || 12, mm % 60);
    if (target != null && Math.abs(mm - target % 720) <= 1) { mm = target % 720; target = null; Sfx.ok(); confetti(50); tip.textContent = '拨对啦！'; face.innerHTML = clockSVG(Math.floor(mm / 60) % 12 || 12, mm % 60, 300); } };
  const ang = e => { const r = face.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return (Math.atan2(x, -y) / Math.PI * 180 + 360) % 360; };
  let dragging = false, lastA = 0;
  face.onpointerdown = e => { dragging = true; lastA = ang(e); face.setPointerCapture(e.pointerId); };
  face.onpointermove = e => { if (!dragging) return; const a = ang(e); let d = a - lastA; if (d > 180) d -= 360; if (d < -180) d += 360; lastA = a; mm = (mm + d / 6 + 720) % 720; mm = Math.round(mm); draw(); };
  face.onpointerup = () => { dragging = false; };
  const ask = () => { target = rc([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) * 60 + rc([0, 5, 15, 20, 30, 40, 45, 50]); tip.textContent = `请把钟拨到：${tstr(Math.floor(target / 60), target % 60)}`; Sfx.tap(); };
  el.append(h('div', { class: 'lab-row' }, face, h('div', { class: 'lab-stats' }, read, tip, h('div', { class: 'step-btns' }, h('button', { onclick: () => { mm = (mm + 715) % 720; draw(); } }, '−'), '5分', h('button', { onclick: () => { mm = (mm + 5) % 720; draw(); } }, '+')),
    h('button', { class: 'btn', onclick: ask }, '🎯 给我出一个时间'), h('p', { class: 'muted' }, '分针走一圈是 60 分 = 1 时，这时时针正好走一大格。'))));
  draw();
});
lab(1, '⏱️', '1分钟有多长', '跟着秒针数 60 秒，试试 1 分钟能做多少事', el => {
  let s = 0, t = null;
  const face = h('div'), info = h('div', { class: 'big-num' }, '0 秒');
  const draw = () => { face.innerHTML = clockSVG(10, 0, 280, { sec: s }); info.textContent = s + ' 秒'; };
  const start = () => { clearInterval(t); s = 0; draw(); t = setInterval(() => { s++; draw(); Sfx.tap(); if (s >= 60) { clearInterval(t); Sfx.star(); toast('1 分钟到！你做了多少？'); } }, 1000); };
  el.append(h('div', { class: 'lab-row' }, face, h('div', { class: 'lab-stats' }, info, h('p', null, '秒针走一小格是 1 秒，走一圈是 60 秒，也就是 1 分。'),
    h('p', { class: 'muted' }, '挑一件事：拍手、跳绳、写数字……看看 1 分钟能做多少次？'), h('button', { class: 'btn big', onclick: start }, '▶ 开始 1 分钟'))));
  draw(); onLeave(() => clearInterval(t));
});

/* 2 万以内的加法和减法（一） */
skill('mental2', 2, '两位数加减口算', () => {
  if (Math.random() < .5) { const a = ri(12, 78), b = ri(11, 99 - a); return { q: `${a} + ${b} = ⟦⟧`, a: a + b, explain: `可以先算 ${a} + ${b - b % 10} = ${a + b - b % 10}，再加 ${b % 10}，得 ${a + b}。` }; }
  const a = ri(31, 99), b = ri(11, a - 5); return { q: `${a} − ${b} = ⟦⟧`, a: a - b, explain: `可以先算 ${a} − ${b - b % 10} = ${a - b + b % 10}，再减 ${b % 10}，得 ${a - b}。` };
});
skill('hundreds', 2, '几百几十加减', () => {
  const a = ri(1, 6) * 100 + ri(1, 9) * 10, b = ri(1, 3) * 100 + ri(1, 9) * 10;
  return Math.random() < .5 ? { q: `${a} + ${b} = ⟦⟧`, a: a + b, explain: `${a / 10} 个十加 ${b / 10} 个十是 ${(a + b) / 10} 个十，就是 ${a + b}。` } :
    { q: `${a + b} − ${b} = ⟦⟧`, a, explain: `${(a + b) / 10} 个十减 ${b / 10} 个十是 ${a / 10} 个十，就是 ${a}。` };
});
skill('estimate', 2, '估算', () => {
  const a = ri(1, 6) * 100 + rc([-2, -1, 1, 2, 3, -3]), b = ri(1, 3) * 100 + rc([-2, -1, 1, 2, 4]), ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
  return { type: 'choice', q: `估一估：${a} + ${b} 大约是多少？`, a: ra + rb, opts: opts4(ra + rb, [ra + rb + 100, ra + rb - 100, ra + rb + 200, a + b]), explain: `${a} 接近 ${ra}，${b} 接近 ${rb}，${ra}+${rb}=${ra + rb}。` };
});
lab(2, '🦘', '数轴跳一跳', '在数轴上先跳整十，再跳几个一', el => {
  const A = h('input', { type: 'range', min: 10, max: 60, value: 36 }), B = h('input', { type: 'range', min: 11, max: 39, value: 27 });
  const box = h('div'), eq = h('div', { class: 'big-num' });
  const draw = () => {
    const a = +A.value, b = +B.value, tens = b - b % 10, W = 820, x = v => 20 + v * 8;
    let s = `<svg viewBox="0 0 ${W} 170" width="100%"><line x1="20" y1="120" x2="${x(100)}" y2="120" stroke="#555" stroke-width="3"/>`;
    for (let v = 0; v <= 100; v++) s += `<line x1="${x(v)}" y1="${v % 10 ? 114 : 106}" x2="${x(v)}" y2="${v % 10 ? 126 : 134}" stroke="#555" stroke-width="${v % 10 ? 1 : 2}"/>` + (v % 10 ? '' : `<text x="${x(v)}" y="156" text-anchor="middle" font-size="16">${v}</text>`);
    let cur = a, d = 0;
    for (let i = 0; i < tens / 10; i++, cur += 10, d++) s += `<path d="M${x(cur)} 112 Q${x(cur + 5)} 40 ${x(cur + 10)} 112" fill="none" stroke="#3D8FD1" stroke-width="4" style="animation:popin .3s ${d * .25}s both"/><text x="${x(cur + 5)}" y="62" text-anchor="middle" font-size="15" fill="#3D8FD1">+10</text>`;
    if (b % 10) s += `<path d="M${x(cur)} 112 Q${x(cur + b % 10 / 2)} 70 ${x(cur + b % 10)} 112" fill="none" stroke="#E05A47" stroke-width="4"/><text x="${x(cur + b % 10 / 2)}" y="84" text-anchor="middle" font-size="15" fill="#E05A47">+${b % 10}</text>`;
    s += `<circle cx="${x(a)}" cy="120" r="8" fill="#F2B135"/><circle cx="${x(a + b)}" cy="120" r="8" fill="#2FA58A"/></svg>`;
    box.innerHTML = s; eq.textContent = `${a} + ${b} = ${a + b}`;
  };
  A.oninput = B.oninput = draw;
  el.append(h('div', { class: 'row' }, '第一个数', A, '加上', B), box, eq, h('p', { class: 'muted' }, `先加整十（蓝色跳），再加个位（红色跳）。这就是口算的好办法。`)); draw();
});
