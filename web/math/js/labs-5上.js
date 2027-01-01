'use strict';
/* ============ 人教版数学五年级上册：2D 实验室（3D 的在 labs3d-5上.js） ============ */

/* 1 小数乘法面积图：2.4 × 0.8，1 平方米分成 100 个小格 */
lab(1, '▦', '2D 小数乘法面积图', '调长和宽，看小数乘小数的积：每个小方格是 0.01', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let a = 2.4, b = 0.8;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); const U = 160, X = 40, Y = 60;
    for (let i = 0; i < 3; i++) D.rect(L.svg, X + i * U, Y, U, U, { f: 'none', s: '#9fb7d3', sw: 2, r: 0 });
    for (let k = 1; k < 30; k++) D.line(L.svg, X + k * U / 10, Y, X + k * U / 10, Y + U, { c: '#dde6ef', w: 1 }); for (let k = 1; k < 10; k++) D.line(L.svg, X, Y + k * U / 10, X + 3 * U, Y + k * U / 10, { c: '#dde6ef', w: 1 });
    D.rect(L.svg, X, Y, a * U, b * U, { f: 'rgba(242,177,53,.6)', s: INK.gold, sw: 3, r: 0 });
    D.text(L.svg, X + a * U / 2, Y + U + 26, `${ds(a)} m`, { s: 22, w: 700, c: '#a8680c' }); D.text(L.svg, X + 3 * U + 14, Y + b * U / 2, `${ds(b)} m`, { s: 22, w: 700, c: '#a8680c', a: 'start' });
    D.text(L.svg, X + 1.5 * U, Y + U + 64, '每个大正方形是 1 m²，每个小格是 0.01 m²', { s: 18, c: '#6D6472' });
    const n = Math.round(a * 10) * Math.round(b * 10), r = dmul(a, b);
    D.text(L.svg, 750, 120, `${ds(a)} × ${ds(b)} = ?`, { s: 32, w: 700 }); D.text(L.svg, 750, 175, `${Math.round(a * 10)} × ${Math.round(b * 10)} = ${n}（个小格）`, { s: 24, c: INK.sky, w: 700 });
    D.text(L.svg, 750, 225, `${n} 个 0.01 = ${ds(r)}`, { s: 28, c: INK.red, w: 700 }); D.text(L.svg, 750, 290, `一位小数 × 一位小数 → 两位小数`, { s: 18, c: INK.plum, w: 700 });
    L.say(`涂色部分有 ${Math.round(a * 10)} 列、${Math.round(b * 10)} 行小格，共 ${n} 个 0.01 m²：${ds(a)} × ${ds(b)} = ${ds(r)}（m²）。`);
  };
  L.btn('长 +0.1', () => { a = fx(Math.min(3, a + 0.1), 1); draw(); }); L.btn('长 −0.1', () => { a = fx(Math.max(0.1, a - 0.1), 1); draw(); }, 'btn ghost sm'); L.btn('宽 +0.1', () => { b = fx(Math.min(1, b + 0.1), 1); draw(); }); L.btn('宽 −0.1', () => { b = fx(Math.max(0.1, b - 0.1), 1); draw(); }, 'btn ghost sm');
  el._t = () => `${a}×${b}`; draw();
});

/* 1 出租车计价器 */
lab(1, '🚕', '2D 出租车计价器', '拖动小车：3 km 以内起步价，超过的部分按每千米算（不足 1 km 按 1 km）', el => {
  const L = lab2d(el, { w: 900, hh: 360 }); let km = 6.3; const base = 7, per = 1.5;
  L.side.append(LNOTE('计价标准', '3 km 及以内：7 元', '超过 3 km 的部分：每千米 1.5 元', '不足 1 km，按 1 km 计算'));
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 360, { f: '#EAF4E2', s: 'none', r: 0 }); const X0 = 60, X1 = 860, Y = 220, px = k => X0 + k / 10 * (X1 - X0);
    D.rect(L.svg, X0, Y - 16, X1 - X0, 32, { f: '#8a8f98', s: 'none', r: 8 }); for (let k = 0; k <= 10; k++) { D.line(L.svg, px(k), Y + 18, px(k), Y + 30, { w: 2 }); D.text(L.svg, px(k), Y + 46, k + ' km', { s: 15, c: '#555' }); }
    D.rect(L.svg, X0, Y - 16, px(3) - X0, 32, { f: '#F2B135', s: 'none', r: 8, o: 0.7 }); D.text(L.svg, (X0 + px(3)) / 2, Y, '起步 7 元', { s: 16, w: 700, c: '#7a4a00' });
    const ex = Math.max(0, Math.ceil(fx(km - 3, 6))); for (let k = 0; k < ex; k++) { const x0 = px(3 + k), x1 = px(Math.min(km, 3 + k + 1)); D.rect(L.svg, x0 + 2, Y - 12, px(3 + k + 1) - x0 - 4, 24, { f: k + 3 + 1 > km ? 'rgba(61,143,209,.35)' : 'rgba(61,143,209,.75)', s: 'none', r: 6 }); D.text(L.svg, (x0 + px(4 + k)) / 2, Y, '1.5', { s: 14, w: 700, c: '#fff' }); }
    D.text(L.svg, px(km), Y - 46, '🚕', { s: 40 }); D.text(L.svg, px(km), Y - 84, `${ds(km)} km`, { s: 20, w: 700, c: INK.red });
    const fare = km <= 3 ? base : dadd(base, dmul(per, ex));
    D.text(L.svg, 450, 60, km <= 3 ? `${ds(km)} km ≤ 3 km：只付起步价 7 元` : `7 + 1.5 × ${ex} = ${ds(fare)}（元）`, { s: 30, w: 700, c: INK.ink });
    L.say(km <= 3 ? '3 km 以内都只收 7 元。' : `超过 3 km 的部分是 ${ds(dadd(km, -3))} km，不足 1 km 按 1 km 算，按 ${ex} km 收费：7 + 1.5 × ${ex} = ${ds(fare)} 元。`);
  };
  press4(L, p => { if (!p) return; km = fx(Math.max(0.5, Math.min(10, (p[0] - 60) / 80)), 1); draw(); });
  L.btn('课本：6.3 km', () => { km = 6.3; draw(); }); L.btn('🎲 随机', () => { km = fx(ri(10, 100) / 10, 1); draw(); }, 'btn soft sm'); el._t = () => `km=${km}`; draw();
});

/* 2 数对寻宝 */
lab(2, '🗺️', '2D 数对寻宝', '小墨说一个数对，你在方格图上点出那个位置；也可以点一点，看它的数对', el => {
  const L = lab2d(el, { w: 900, hh: 460 }), C = 10, R = 7, S = 50, X0 = 120, Y0 = 40; let tgt = null, found = 0, last = null;
  const P = (i, j) => [X0 + i * S, Y0 + (R - j) * S];
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 460, { f: '#FFFDF7', s: 'none', r: 0 }); D.grid(L.svg, X0, Y0, C, R, S, { ls: 16 }); D.text(L.svg, X0 + C * S + 20, Y0 + R * S, '列', { s: 18, w: 700, a: 'start' }); D.text(L.svg, X0 - 26, Y0 - 16, '行', { s: 18, w: 700 });
    if (last) { const [x, y] = P(...last); D.circ(L.svg, x, y, 12, { f: tgt && last[0] === tgt[0] && last[1] === tgt[1] ? INK.jade : INK.red, s: '#fff', sw: 3 }); D.text(L.svg, x + 16, y - 16, `（${last[0]}，${last[1]}）`, { s: 20, w: 700, a: 'start' }); D.line(L.svg, x, y, x, Y0 + R * S, { c: INK.sky, w: 2, dash: '5 4' }); D.line(L.svg, X0, y, x, y, { c: INK.gold, w: 2, dash: '5 4' }); }
    if (tgt) D.text(L.svg, 450, 440, `找到（${tgt[0]}，${tgt[1]}）　已找到 ${found} 个`, { s: 22, w: 700, c: INK.plum });
  };
  L.svg.addEventListener('pointerdown', e => { const [x, y] = L.pt(e), i = Math.round((x - X0) / S), j = R - Math.round((y - Y0) / S); if (i < 0 || i > C || j < 0 || j > R) return; last = [i, j];
    if (tgt) { if (i === tgt[0] && j === tgt[1]) { found++; Sfx.ok(); L.say(`🎉 对了！先找第 ${i} 列，再往上数到第 ${j} 行。`); tgt = [ri(0, C), ri(0, R)]; } else { Sfx.bad(); L.say(`你点的是（${i}，${j}）：第 ${i} 列、第 ${j} 行。要找的是（${tgt[0]}，${tgt[1]}）：先写列，再写行。`); } }
    else { Sfx.tap(); L.say(`这个点在第 ${i} 列、第 ${j} 行，用数对表示是（${i}，${j}）。`); } draw(); });
  L.btn('🔍 开始寻宝', () => { tgt = [ri(0, C), ri(0, R)]; found = 0; last = null; L.say(`在方格图上点出（${tgt[0]}，${tgt[1]}）。`); draw(); }); L.btn('自由点', () => { tgt = null; draw(); L.say('点一点格点，看它的数对。'); }, 'btn ghost sm');
  el._t = () => `tgt=${tgt} found=${found}`; L.say('点一点格点，看它的数对。也可以点“开始寻宝”。'); draw();
});

/* 3 循环小数探秘 */
lab(3, '🔁', '2D 循环小数探秘', '选一个除数，一位一位往下除：余数重复出现，商就开始循环', el => {
  let a = 1, b = 7;
  const out = h('div', { style: { fontSize: '30px', fontWeight: 700, textAlign: 'center', margin: '10px', letterSpacing: '2px', minHeight: '1.5em' } }), rems = h('div', { style: { textAlign: 'center', fontSize: '18px', color: '#555', lineHeight: '1.8' } }), msg = h('div', { class: 'narr' });
  const run = () => {
    const seen = {}; let r = a % b, q = String(Math.floor(a / b)) + '.', k = 0, rep = -1; const rl = [];
    while (k < 24) { if (r === 0) break; if (seen[r] !== undefined) { rep = seen[r]; break; } seen[r] = k; rl.push(r); r *= 10; q += Math.floor(r / b); r %= b; k++; }
    const ip = q.split('.')[0], fp = q.split('.')[1] || '';
    out.innerHTML = r === 0 ? `${a} ÷ ${b} = ${ip}${fp ? '.' + fp : ''}` : `${a} ÷ ${b} = ${ip}.${fp.slice(0, rep)}<span style="color:#c0392b;text-decoration:overline">${fp.slice(rep)}</span><span style="color:#c0392b">${fp.slice(rep)}</span>…`;
    rems.innerHTML = '每一步的余数：' + rl.map((x, i) => `<b style="color:${rep >= 0 && i >= rep ? '#c0392b' : '#333'}">${x}</b>`).join(' → ') + (r ? ` → <b style="color:#c0392b">${r}</b>（又出现了！）` : ' → 0');
    msg.innerHTML = r === 0 ? '余数变成了 0，除尽了，不是循环小数。' : `余数 ${r} 又出现了，后面的商就会重复：${fp.slice(rep)} 不断出现，这样的小数叫<b>循环小数</b>。`;
  };
  const sel = h('select', { style: { fontSize: '22px' }, onchange: e => { b = +e.target.value; run(); } }, ...[3, 6, 7, 9, 11, 12, 13, 4, 8].map(n => h('option', { value: n, selected: n === b }, '÷ ' + n)));
  const na = h('select', { style: { fontSize: '22px' }, onchange: e => { a = +e.target.value; run(); } }, ...[1, 2, 3, 4, 5, 10, 28, 400].map(n => h('option', { value: n }, n)));
  el.append(h('div', { class: 'row', style: { justifyContent: 'center', alignItems: 'center', gap: '10px' } }, h('span', null, '被除数'), na, h('span', null, '除数'), sel), out, rems, msg); el._t = () => out.textContent.slice(0, 30); run();
});

/* 3 进一法还是去尾法 */
lab(3, '🫙', '2D 进一法还是去尾法', '装香油要几个瓶子？丝带能包几个礼盒？拖一拖，看看剩下的怎么办', el => {
  const L = lab2d(el, { w: 900, hh: 380 }); let mode = 'oil', tot = 2.5, each = 0.4;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 380, { f: '#FFFDF7', s: 'none', r: 0 }); const q = tot / each, full = Math.floor(fx(q, 6)), rest = fx(tot - full * each, 2), n = mode === 'oil' ? Math.ceil(fx(q, 6)) : full;
    if (mode === 'oil') { for (let i = 0; i < Math.ceil(fx(q, 6)); i++) { const x = 70 + i * 80, lvl = i < full ? 1 : rest / each; D.rect(L.svg, x, 120, 50, 140, { f: '#fff', s: '#7aa7c7', sw: 3, r: 10 }); D.rect(L.svg, x + 3, 120 + 137 * (1 - lvl), 44, 137 * lvl, { f: '#F2C14E', s: 'none', r: 8 }); D.text(L.svg, x + 25, 290, i < full ? `${ds(each)} kg` : `${ds(rest)} kg`, { s: 15, c: '#555' }); } }
    else { const W = 760, k = W / tot; D.rect(L.svg, 70, 170, tot * k, 22, { f: '#E58FB8', s: 'none', r: 4 }); for (let i = 1; i <= full; i++) D.line(L.svg, 70 + i * each * k, 160, 70 + i * each * k, 202, { c: INK.ink, w: 2 }); D.rect(L.svg, 70 + full * each * k, 170, rest * k, 22, { f: '#ccc', s: 'none', r: 4 }); D.text(L.svg, 70 + (full * each + rest / 2) * k, 225, `剩 ${ds(rest)} m`, { s: 16, c: INK.red, w: 700 }); }
    D.text(L.svg, 450, 50, `${ds(tot)} ÷ ${ds(each)} = ${ds(fx(q, 3))}${Number.isInteger(fx(q, 6)) ? '' : '……'}`, { s: 30, w: 700 });
    D.text(L.svg, 450, 340, mode === 'oil' ? `剩下的油也要装：用进一法，需要 ${n} 个瓶子` : `剩下的不够包一个：用去尾法，能包 ${n} 个礼盒`, { s: 24, w: 700, c: INK.red });
    L.say(mode === 'oil' ? `每个瓶子最多装 ${ds(each)} kg。${full} 个瓶子只能装 ${ds(dmul(full, each))} kg，还剩 ${ds(rest)} kg 没地方放，所以要 ${n} 个。` : `每个礼盒用 ${ds(each)} m 丝带。包 ${full + 1} 个要 ${ds(dmul(full + 1, each))} m，丝带不够了，所以只能包 ${n} 个。`);
  };
  L.btn('装香油', () => { mode = 'oil'; tot = 2.5; each = 0.4; draw(); }); L.btn('包礼盒', () => { mode = 'gift'; tot = 25; each = 1.5; draw(); });
  L.btn('🎲 换数', () => { if (mode === 'oil') { each = rc([0.4, 0.5, 0.6, 0.8]); tot = fx(each * ri(3, 9) + 0.1, 1); } else { each = rc([1.2, 1.5, 1.8, 2.5]); tot = ri(10, 30); } draw(); }, 'btn soft sm'); el._t = () => `${mode} ${tot}/${each}`; draw();
});

/* 4 摸球实验 */
lab(4, '🎱', '2D 摸球实验', '盒子里放几个红球、几个黄球，摸 20 次、100 次，看看哪种颜色摸到的多', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let R = 4, Y = 1, cnt = [0, 0], last = null;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); D.rect(L.svg, 60, 90, 280, 220, { f: '#F4EAD7', s: '#a08850', sw: 4, r: 18 });
    for (let i = 0; i < R + Y; i++) D.circ(L.svg, 100 + (i % 5) * 50, 150 + Math.floor(i / 5) * 60, 20, { f: i < R ? '#E05A47' : '#F2B135', s: '#fff', sw: 2 });
    if (last !== null) D.circ(L.svg, 200, 50, 24, { f: last ? '#F2B135' : '#E05A47', s: '#333', sw: 2 });
    const tot = cnt[0] + cnt[1], mx = Math.max(10, ...cnt); [[0, '红球', '#E05A47'], [1, '黄球', '#F2B135']].forEach(([k, t, c]) => { const x = 480 + k * 160, hh = cnt[k] / mx * 220; D.rect(L.svg, x, 330 - hh, 90, hh, { f: c, s: 'none', r: 6 }); D.text(L.svg, x + 45, 352, t, { s: 20, w: 700 }); D.text(L.svg, x + 45, 316 - hh, cnt[k], { s: 22, w: 700, c }); });
    L.say(tot ? `摸了 ${tot} 次：红球 ${cnt[0]} 次，黄球 ${cnt[1]} 次。盒子里红球 ${R} 个、黄球 ${Y} 个，${R > Y ? '红球多，摸到红球的可能性大' : R < Y ? '黄球多，摸到黄球的可能性大' : '一样多，可能性差不多'}。` : '每次摸一个，记下颜色，再放回去摇匀。');
  };
  const draw1 = n => { for (let i = 0; i < n; i++) { last = Math.random() < Y / (R + Y) ? 1 : 0; cnt[last]++; } Sfx.tap(); draw(); };
  L.btn('摸 1 次', () => draw1(1)); L.btn('摸 20 次', () => draw1(20)); L.btn('摸 100 次', () => draw1(100), 'btn soft sm'); L.btn('红 +1', () => { R = Math.min(10, R + 1); cnt = [0, 0]; draw(); }, 'btn ghost sm'); L.btn('黄 +1', () => { Y = Math.min(10, Y + 1); cnt = [0, 0]; draw(); }, 'btn ghost sm'); L.btn('重来', () => { R = 4; Y = 1; cnt = [0, 0]; last = null; draw(); }, 'btn ghost sm');
  el._t = () => { draw1(100); return `R=${R} Y=${Y} cnt=${cnt}`; }; draw();
});

/* 5 小棒摆图形：用字母表示 */
lab(5, '🥢', '2D 小棒摆图形', '摆 x 个三角形和 x 个正方形，一共用了多少根小棒？', el => {
  const L = lab2d(el, { w: 900, hh: 380 }); let x = 3;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 380, { f: '#FFFDF7', s: 'none', r: 0 }); const s = Math.min(70, 760 / (x * 2.3));
    for (let i = 0; i < x; i++) { const X = 40 + i * 2.2 * s, Y = 220; D.poly(L.svg, [[X, Y], [X + s, Y], [X + s / 2, Y - s * 0.87]], { f: 'none', c: '#C98A3B', w: 5 }); D.rect(L.svg, X + 1.1 * s, Y - s, s, s, { f: 'none', s: '#3D8FD1', sw: 5, r: 0 }); }
    D.text(L.svg, 450, 50, `摆了 ${x} 个三角形和 ${x} 个正方形`, { s: 28, w: 700 }); D.text(L.svg, 450, 290, `3x + 4x = 7x　　当 x = ${x}：7 × ${x} = ${7 * x}（根）`, { s: 28, w: 700, c: INK.red });
    L.say(`三角形用了 3 × ${x} = ${3 * x} 根，正方形用了 4 × ${x} = ${4 * x} 根，一共 ${7 * x} 根。用字母表示：3x + 4x = (3 + 4)x = 7x，这里用了乘法分配律。`);
  };
  L.btn('多摆一组', () => { x = Math.min(8, x + 1); draw(); }); L.btn('少摆一组', () => { x = Math.max(1, x - 1); draw(); }, 'btn ghost sm'); el._t = () => `x=${x}`; draw();
});

/* 6 平行四边形剪拼 */
lab(6, '✂️', '2D 平行四边形剪拼', '沿着高剪下一个三角形，平移到右边：平行四边形变成了长方形', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let a = 6, hh = 4, sh = 2, t = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 50, X = 120, Y = 330;
    for (let i = 0; i <= a + sh + 1; i++) D.line(L.svg, X + i * S, Y - hh * S - 10, X + i * S, Y + 6, { c: '#e3edf3', w: 1 }); for (let j = 0; j <= hh; j++) D.line(L.svg, X, Y - j * S, X + (a + sh + 1) * S, Y - j * S, { c: '#e3edf3', w: 1 });
    D.poly(L.svg, [[X + sh * S, Y], [X + a * S, Y], [X + (a + sh) * S, Y - hh * S], [X + sh * S, Y - hh * S]], { f: '#DCEBFA', c: INK.sky, w: 3 });
    const g = sv('g', { transform: `translate(${t * a * S} 0)` }, L.svg); D.poly(g, [[X, Y], [X + sh * S, Y], [X + sh * S, Y - hh * S]], { f: '#FFD9A8', c: INK.gold, w: 3 });
    D.line(L.svg, X + sh * S, Y, X + sh * S, Y - hh * S, { c: INK.red, w: 3, dash: '8 6' }); D.text(L.svg, X + sh * S - 8, Y - hh * S / 2, `高 ${hh}`, { s: 20, w: 700, c: INK.red, a: 'end' }); D.text(L.svg, X + (a / 2) * S, Y + 26, `底 ${a}`, { s: 20, w: 700, c: INK.sky });
    D.text(L.svg, 720, 80, t >= 1 ? `长方形：长 ${a}，宽 ${hh}` : '平行四边形', { s: 24, w: 700, c: INK.plum }); D.text(L.svg, 720, 120, `面积 = ${a} × ${hh} = ${a * hh}`, { s: 26, w: 700, c: INK.red });
    L.say(t >= 1 ? `拼成的长方形，长就是平行四边形的底 ${a}，宽就是高 ${hh}。所以平行四边形的面积 = 底 × 高，S = ah。` : '点“剪下来平移”，看看会变成什么图形。');
  };
  const go = async () => { const o = { t: 0 }; await tween(o, { t: 1 }, 1200, 'io', () => { t = o.t; draw(); }); t = 1; draw(); };
  L.btn('✂️ 剪下来平移', go); L.btn('复原', () => { t = 0; draw(); }, 'btn ghost sm'); L.btn('🎲 换一个', () => { a = ri(4, 8); hh = ri(2, 5); sh = ri(1, 3); t = 0; draw(); }, 'btn soft sm'); el._t = () => { t = 1; draw(); return `a=${a} h=${hh}`; }; draw();
});

/* 6 三角形和梯形拼一拼 */
lab(6, '🔷', '2D 三角形和梯形拼一拼', '两个完全一样的三角形（梯形），转一转、移一移，拼成平行四边形', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let kind = 'tri', t = 0, a = 6, b = 3, hh = 4;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 46, X = 110, Y = 340;
    const A = kind === 'tri' ? [[0, 0], [a, 0], [1.5, hh]] : [[0, 0], [a, 0], [a - 1, hh], [a - 1 - b, hh]];
    const pt = (p, rot) => { if (!rot) return [X + p[0] * S, Y - p[1] * S]; const cx = kind === 'tri' ? (a + 1.5) / 2 : (2 * a - 1) / 2, cy = hh / 2; const q = [2 * cx - p[0], 2 * cy - p[1]]; return [X + q[0] * S, Y - q[1] * S]; };
    D.poly(L.svg, A.map(p => pt(p)), { f: '#FFE1C4', c: INK.gold, w: 3 });
    const B = A.map(p => pt(p, true)), off = (1 - t) * 320; D.poly(L.svg, B.map(([x, y]) => [x + off, y - (1 - t) * 0]), { f: '#D6EAF8', c: INK.sky, w: 3, o: 0.9 });
    const base = kind === 'tri' ? a : a + b, S2 = kind === 'tri' ? a * hh / 2 : (a + b) * hh / 2;
    D.text(L.svg, 740, 70, kind === 'tri' ? `三角形：底 ${a}，高 ${hh}` : `梯形：上底 ${b}，下底 ${a}，高 ${hh}`, { s: 22, w: 700 }); D.text(L.svg, 740, 110, `拼成平行四边形：底 ${base}，高 ${hh}`, { s: 22, w: 700, c: INK.plum });
    D.text(L.svg, 740, 160, kind === 'tri' ? `一个三角形 = ${a} × ${hh} ÷ 2 = ${S2}` : `一个梯形 = (${b} + ${a}) × ${hh} ÷ 2 = ${S2}`, { s: 22, w: 700, c: INK.red });
    L.say(t >= 1 ? (kind === 'tri' ? `两个完全一样的三角形拼成了平行四边形，底是三角形的底，高是三角形的高。一个三角形的面积是它的一半：S = ah ÷ 2。` : `两个完全一样的梯形拼成了平行四边形，底是梯形的上底加下底 ${b} + ${a} = ${a + b}，高不变。一个梯形面积 = (a + b)h ÷ 2。`) : '点“转过来拼上”。');
  };
  const go = async () => { const o = { t: 0 }; await tween(o, { t: 1 }, 1200, 'io', () => { t = o.t; draw(); }); t = 1; draw(); };
  L.btn('三角形', () => { kind = 'tri'; t = 0; draw(); }); L.btn('梯形', () => { kind = 'trap'; t = 0; draw(); }); L.btn('🔄 转过来拼上', go, 'btn soft sm'); el._t = () => { t = 1; draw(); return kind; }; draw();
});

/* 6 数方格估面积 */
lab(6, '🍃', '2D 数方格估面积', '数一数叶子盖住的方格：满格算 1 格，不满一格的算半格', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let showFull = false, showHalf = false, seed = 0;
  const leaf = (x, y) => { const cx = 6, cy = 4, dx = (x - cx) / 4.6, dy = (y - cy) / 2.9 - 0.25 * Math.sin(dx * 2 + seed); return dx * dx + dy * dy <= 1; };
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 38, X = 40, Y = 56; let full = 0, part = 0;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { let c = 0; for (let u = 0; u < 4; u++) for (let v = 0; v < 4; v++) c += leaf(i + (u + 0.5) / 4, j + (v + 0.5) / 4) ? 1 : 0; const f = c === 16 ? 'full' : c ? 'part' : ''; if (f === 'full') full++; else if (f) part++; D.rect(L.svg, X + i * S, Y + j * S, S, S, { f: f === 'full' && showFull ? 'rgba(47,165,138,.45)' : f === 'part' && showHalf ? 'rgba(242,177,53,.45)' : 'none', s: '#bfe0ea', sw: 1, r: 0 }); }
    let d = ''; for (let k = 0; k <= 60; k++) { const a = k / 60 * 2 * Math.PI, dx = Math.cos(a) * 4.6, r = 2.9; const dy = Math.sin(a) * r + 0.25 * Math.sin(Math.cos(a) * 2 + seed) * r; d += (k ? 'L' : 'M') + (X + (6 + dx) * S).toFixed(1) + ' ' + (Y + (4 + dy) * S).toFixed(1); }
    D.path(L.svg, d + 'Z', { f: 'rgba(76,160,80,.25)', c: '#3c8a3c', w: 3 });
    D.text(L.svg, 540, 90, `满格：${showFull ? full : '?'} 格`, { s: 22, w: 700, c: INK.jade, a: 'start' }); D.text(L.svg, 540, 130, `不满一格：${showHalf ? part : '?'} 格`, { s: 22, w: 700, c: '#a8680c', a: 'start' });
    if (showFull && showHalf) { D.text(L.svg, 540, 180, `面积在 ${full}～${full + part} cm² 之间`, { s: 20, w: 700, a: 'start' }); D.text(L.svg, 540, 220, `${full} + ${part} ÷ 2 ≈ ${full + part / 2} cm²`, { s: 22, w: 700, c: INK.red, a: 'start' }); }
    L.say('每个小方格是 1 cm²。先数满格的，再数不满一格的（按半格算），就能估出叶子的面积。');
  };
  L.btn('数满格', () => { showFull = true; draw(); }); L.btn('数不满一格的', () => { showHalf = true; draw(); }); L.btn('🎲 换一片叶子', () => { seed = Math.random() * 6; showFull = showHalf = false; draw(); }, 'btn soft sm'); el._t = () => { showFull = showHalf = true; draw(); return 'ok'; }; draw();
});

/* 7 植树 */
lab(7, '🌳', '2D 植树', '选一选：两端都栽、两端都不栽、一端栽（围成一圈）。数一数间隔和棵数', el => {
  const L = lab2d(el, { w: 900, hh: 360 }); let len = 20, d = 5, mode = 'both';
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 360, { f: '#EAF4E2', s: 'none', r: 0 }); const n = len / d, X0 = 80, X1 = 820, px = k => X0 + k / n * (X1 - X0), Y = 220;
    if (mode === 'circle') { const C = [450, 190], R = 120; D.circ(L.svg, C[0], C[1], R, { f: '#9CCBEA', s: '#5b8fb5', sw: 4 }); for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI; D.text(L.svg, C[0] + Math.cos(a) * (R + 22), C[1] + Math.sin(a) * (R + 22), '🌳', { s: 30 }); } }
    else { D.rect(L.svg, X0, Y, X1 - X0, 18, { f: '#C9A27A', s: 'none', r: 6 }); for (let k = 0; k < n; k++) { D.brace(L.svg, px(k) + 3, px(k + 1) - 3, Y + 26, { t: `${d} m`, s: 14 }); } for (let k = 0; k <= n; k++) { const plant = mode === 'both' || (mode === 'none' && k > 0 && k < n) || (mode === 'one' && k < n); if (plant) D.text(L.svg, px(k), Y - 22, '🌳', { s: 38 }); else D.circ(L.svg, px(k), Y - 10, 6, { f: '#fff', s: '#999', sw: 2 }); } }
    const trees = mode === 'both' ? n + 1 : mode === 'none' ? n - 1 : n;
    D.text(L.svg, 450, 50, `全长 ${len} m，每隔 ${d} m：间隔数 ${len} ÷ ${d} = ${n}`, { s: 26, w: 700 }); D.text(L.svg, 450, 92, `棵数 = 间隔数 ${mode === 'both' ? '+ 1' : mode === 'none' ? '− 1' : ''} = ${trees}`, { s: 26, w: 700, c: INK.red });
    L.say({ both: '两端都栽：棵数比间隔数多 1。', none: '两端都不栽：棵数比间隔数少 1。', one: '只栽一端：棵数和间隔数相等。', circle: '围成一圈：首尾相接，棵数和间隔数相等，就像只栽一端。' }[mode]);
  };
  [['两端都栽', 'both'], ['两端都不栽', 'none'], ['只栽一端', 'one'], ['围成一圈', 'circle']].forEach(([t, m]) => L.btn(t, () => { mode = m; draw(); }, 'btn sm'));
  L.btn('🎲 换长度', () => { d = rc([2, 4, 5, 10]); len = d * ri(3, 8); draw(); }, 'btn soft sm'); el._t = () => `${mode} ${len}/${d}`; draw();
});
