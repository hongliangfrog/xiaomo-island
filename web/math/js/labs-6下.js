'use strict';
/* ============ 人教版数学六年级下册：2D 实验室（3D 的在 labs3d-6下.js） ============ */
const wait7 = ms => new Promise(r => setTimeout(r, ms));
const BG7 = (L, c = '#FFFDF7') => D.rect(L.svg, 0, 0, L.w, L.hh, { f: c, s: 'none', r: 0 });

/* 1 温度计 */
lab(1, '🌡️', '2D 温度计', '拖动红色液柱改变温度；点右边的城市，看看课本里六个城市的最高、最低气温', el => {
  const L = lab2d(el, { w: 900, hh: 460 }); let t = -6, pick = -1, hiLo = 0;
  const X = 120, Y = v => 380 - (v + 30) / 60 * 320;
  const draw = () => {
    L.clear(); BG7(L);
    D.rect(L.svg, X - 13, 44, 26, 350, { f: '#fff', s: '#888', sw: 2, r: 13 }); D.circ(L.svg, X, 412, 26, { f: INK.red, s: '#888', sw: 2 }); D.rect(L.svg, X - 7, Y(t), 14, 412 - Y(t), { f: INK.red, s: 'none', r: 0 });
    for (let v = -30; v <= 30; v += 2) { const big = v % 10 === 0; D.line(L.svg, X + 15, Y(v), X + (big ? 38 : 26), Y(v), { c: '#555', w: big ? 2.5 : 1.2 }); if (big) D.text(L.svg, X + 62, Y(v), ng(v), { s: 18, w: 700, c: v < 0 ? INK.sky : v > 0 ? INK.red : INK.ink }); }
    D.line(L.svg, X - 40, Y(0), X + 40, Y(0), { c: INK.ink, w: 2, dash: '5 4' }); D.text(L.svg, X - 34, 44, '℃', { s: 20, w: 700 });
    const hd = D.circ(L.svg, X, Y(t), 15, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([, y]) => { t = Math.max(-30, Math.min(30, Math.round((380 - y) / 320 * 60 - 30))); pick = -1; draw(); });
    const x0 = 300, bw = 90;
    for (let v = -30; v <= 30; v += 10) { D.line(L.svg, x0 - 10, Y(v), 860, Y(v), { c: v ? '#e3e8ee' : INK.red, w: v ? 1 : 1.5, dash: v ? null : '6 4' }); D.text(L.svg, x0 - 18, Y(v), ng(v), { s: 13, a: 'end', c: '#777' }); }
    CITY.forEach(([nm, hi, lo], i) => { const cx = x0 + 20 + i * bw, sel = i === pick; const r = D.rect(L.svg, cx, Y(hi), 44, Math.max(4, Y(lo) - Y(hi)), { f: sel ? '#F7C1B9' : '#CFE3F5', s: sel ? INK.red : INK.sky, sw: sel ? 3 : 1.5, r: 6 }); r.style.cursor = 'pointer';
      r.onclick = () => { if (pick === i) hiLo = 1 - hiLo; else { pick = i; hiLo = 1; } t = hiLo ? lo : hi; draw(); };
      D.text(L.svg, cx + 22, Y(hi) - 12, ng(hi), { s: 14, w: 700, c: INK.red }); D.text(L.svg, cx + 22, Y(lo) + 13, ng(lo), { s: 14, w: 700, c: INK.sky }); D.text(L.svg, cx + 22, 410, nm, { s: 16, w: 700 }); });
    const rd = t < 0 ? `零下 ${-t} 摄氏度，读作负${cnNum(-t)}摄氏度` : t > 0 ? `零上 ${t} 摄氏度，读作${cnNum(t)}摄氏度（也可以说正${cnNum(t)}摄氏度）` : '0 摄氏度：冰水混合物的温度';
    D.text(L.svg, 580, 28, `${ng(t)} ℃：${rd}`, { s: 20, w: 700, c: t < 0 ? INK.sky : INK.red });
    L.say(pick >= 0 ? `${CITY[pick][0]}：最高 ${ng(CITY[pick][1])} ℃，最低 ${ng(CITY[pick][2])} ℃，温差 ${CITY[pick][1] - CITY[pick][2]} ℃。再点一次切换最高 / 最低。` : '比 0 ℃ 低的温度叫零下温度，在数字前面加“−”；比 0 ℃ 高的叫零上温度，“+”可以省略。零下温度越往下越冷：−18 ℃ 比 −3 ℃ 低。');
  };
  L.btn('课本：−6 ℃', () => { t = -6; pick = -1; draw(); }); L.btn('0 ℃', () => { t = 0; pick = -1; draw(); }, 'btn ghost sm'); L.btn('冰箱冷冻室 −18 ℃', () => { t = -18; pick = -1; draw(); }, 'btn ghost sm');
  el._t = () => { pick = 1; hiLo = 1; t = -26; draw(); return 'harbin'; }; draw();
});

/* 1 数轴上的正负数 */
lab(1, '↔️', '2D 数轴上的正负数', '以树为起点，向东为正、向西为负：拖动红点，看它在数轴上表示几', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let p = 2.5, kids = false;
  const X = v => 450 + v * 62, Y0 = 270;
  const KIDS = [['小雯', -4, INK.plum], ['小天', -2, INK.sky], ['小芳', 2, INK.jade], ['小东', 4, '#E58F2A']];
  const draw = () => {
    L.clear(); BG7(L, '#F3FAF1'); D.rect(L.svg, 0, Y0 + 40, 900, 110, { f: '#E7DCC0', s: 'none', r: 0 });
    D.rect(L.svg, X(0) - 7, Y0 - 90, 14, 90, { f: '#8B5A2B', s: 'none', r: 3 }); D.circ(L.svg, X(0), Y0 - 112, 42, { f: '#5DAA55', s: '#3E8A3A', sw: 2 }); D.circ(L.svg, X(0) - 28, Y0 - 90, 26, { f: '#6BBF60', s: 'none' }); D.circ(L.svg, X(0) + 30, Y0 - 92, 26, { f: '#6BBF60', s: 'none' });
    D.numline(L.svg, X(-6), X(6), Y0, -6, 6, { s: 18 });
    D.text(L.svg, 70, 40, '← 西', { s: 22, w: 700, c: INK.sky }); D.text(L.svg, 830, 40, '东 →', { s: 22, w: 700, c: INK.red });
    if (kids) KIDS.forEach(([n, v, c]) => { D.circ(L.svg, X(v), Y0 - 34, 14, { f: c, s: '#fff', sw: 2 }); D.text(L.svg, X(v), Y0 - 62, n, { s: 16, w: 700, c }); D.text(L.svg, X(v), Y0 + 62, v > 0 ? `+${v} m` : `−${-v} m`, { s: 16, w: 700, c }); });
    D.line(L.svg, X(0), Y0 - 6, X(p), Y0 - 6, { c: p < 0 ? INK.sky : INK.red, w: 6 });
    const hd = D.circ(L.svg, X(p), Y0, 14, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([x]) => { p = Math.max(-6, Math.min(6, Math.round((x - 450) / 62 * 2) / 2)); draw(); });
    const tx = p > 0 ? `在树的东边 ${ds(p)} m，记作 +${ds(p)} m` : p < 0 ? `在树的西边 ${ds(-p)} m，记作 −${ds(-p)} m` : '就在树下，记作 0';
    D.text(L.svg, 450, 380, `红点${tx}`, { s: 24, w: 700, c: p < 0 ? INK.sky : INK.red });
    L.say('数学中，常用带箭头的直线上的点表示数：0 右边的数是正数，0 左边的数是负数。在数轴上，右边的数总比左边的数大，0 是正数和负数的分界点。');
  };
  L.btn('课本：四名同学', () => { kids = !kids; draw(); }); L.btn('向西 3 m', () => { p = -3; draw(); }, 'btn ghost sm'); L.btn('向东 1.5 m', () => { p = 1.5; draw(); }, 'btn ghost sm');
  el._t = () => { kids = true; p = -3; draw(); return 'west 3'; }; draw();
});

/* 2 打折和满减 */
lab(2, '🏷️', '2D 打折和满减', '同一件商品：A 商场打折，B 商场“每满 100 元减”。改一改标价，看看哪边更省钱', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let P = 230, ki = 0, mi = 0; const KS = [55, 60, 70, 80, 85, 90], MS = [50, 40, 30, 20];
  const draw = () => {
    L.clear(); BG7(L); const k = KS[ki], m = MS[mi], A = fx(P * k / 100, 2), n = Math.floor(P / 100), B = P - n * m, sc = 560 / 500, x0 = 240;
    const bar = (y, v, c, t, sub) => { D.text(L.svg, x0 - 16, y + 22, t, { s: 20, w: 700, a: 'end' }); D.rect(L.svg, x0, y, v * sc, 44, { f: c, s: 'none', r: 6 }); D.text(L.svg, x0 + v * sc + 12, y + 22, `${ds(v)} 元`, { s: 20, w: 700, a: 'start', c }); if (sub) D.text(L.svg, x0, y + 62, sub, { s: 16, a: 'start', c: '#666' }); };
    bar(40, P, '#B9C2CC', '标价', ''); bar(130, A, INK.red, `A：${ZHE[k]}`, `${P} × ${k}% = ${ds(A)}（元）`); bar(240, B, INK.sky, `B：满 100 减 ${m}`, `${P} 里有 ${n} 个 100：${P} − ${m} × ${n} = ${B}（元）`);
    const best = A < B ? 'A' : A > B ? 'B' : ''; D.text(L.svg, 450, 360, best ? `${best} 商场更省钱，便宜 ${ds(fx(Math.abs(A - B), 2))} 元` : '两个商场一样', { s: 24, w: 700, c: INK.plum });
    L.say(`几折就是百分之几十：${ZHE[k]}就是按原价的 ${k}% 卖。“每满 100 元减 ${m} 元”只减整百部分，不满 100 元的零头不优惠。`);
  };
  L.btn('标价 −10', () => { P = Math.max(100, P - 10); draw(); }); L.btn('标价 +10', () => { P = Math.min(500, P + 10); draw(); }); L.btn('换折扣', () => { ki = (ki + 1) % KS.length; draw(); }, 'btn soft sm'); L.btn('换满减', () => { mi = (mi + 1) % MS.length; draw(); }, 'btn soft sm'); L.btn('课本：230 元', () => { P = 230; ki = 0; mi = 0; draw(); }, 'btn ghost sm');
  el._t = () => { P = 230; ki = 0; mi = 0; draw(); return 'A 126.5 B 130'; }; draw();
});

/* 2 存钱和利息 */
lab(2, '🏦', '2D 存钱和利息', '选本金和存期：利息 = 本金 × 利率 × 存期。存得越久，利率越高', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let p = 5000, ti = 4;
  const R = [['活期', 0.35, 1], ['三个月', 1.1, 0.25], ['六个月', 1.3, 0.5], ['一年', 1.5, 1], ['二年', 2.1, 2], ['三年', 2.75, 3]];
  const draw = () => {
    L.clear(); BG7(L); const [nm, r, t] = R[ti], I = fx(p * r * t / 100, 2), mx = Math.max(...R.map(x => p * x[1] * x[2] / 100));
    D.text(L.svg, 230, 30, `本金 ${p} 元，存不同的期限能得多少利息`, { s: 18, w: 700 });
    R.forEach(([n, rr, tt], i) => { const v = p * rr * tt / 100, H = v / mx * 240, x = 40 + i * 66, sel = i === ti; const b = D.rect(L.svg, x, 320 - H, 46, H, { f: sel ? INK.red : '#9CC8EE', s: 'none', r: 4 }); b.style.cursor = 'pointer'; b.onclick = () => { ti = i; draw(); };
      D.text(L.svg, x + 23, 312 - H, ds(fx(v, 2)), { s: 13, w: 700, c: sel ? INK.red : '#555' }); D.text(L.svg, x + 23, 340, n, { s: 14, w: sel ? 700 : 500 }); D.text(L.svg, x + 23, 362, `${ds(rr)}%`, { s: 13, c: '#777' }); });
    D.line(L.svg, 30, 320, 440, 320, { c: INK.ink, w: 2 });
    D.text(L.svg, 680, 70, `${nm}定期，年利率 ${ds(r)}%`, { s: 22, w: 700, c: INK.sky });
    D.text(L.svg, 680, 130, `利息 = ${p} × ${ds(r)}% × ${ds(t)}`, { s: 22, w: 700 }); D.text(L.svg, 680, 172, `= ${ds(I)}（元）`, { s: 28, w: 700, c: INK.red });
    D.text(L.svg, 680, 240, `到期取出：${p} + ${ds(I)} = ${ds(fx(p + I, 2))}（元）`, { s: 20, w: 700, c: INK.plum });
    D.text(L.svg, 680, 300, '（利率是中国人民银行 2015 年 10 月公布的）', { s: 14, c: '#888' });
    L.say('存入银行的钱叫本金，取款时银行多支付的钱叫利息，单位时间内利息与本金的比率叫利率。点柱子换存期，点按钮换本金。');
  };
  [1000, 5000, 8000, 10000].forEach(v => L.btn(`本金 ${v} 元`, () => { p = v; draw(); }, v === 5000 ? 'btn sm' : 'btn ghost sm'));
  el._t = () => { p = 5000; ti = 4; draw(); return '210'; }; draw();
});

/* 3 圆柱的展开图 */
lab(3, '🧻', '2D 圆柱的展开图', '改变圆柱的底面半径和高：侧面展开的长方形，长是底面周长，宽是高', el => {
  const L = lab2d(el, { w: 900, hh: 450 }); let r = 2, hc = 5, t = 1;
  const draw = () => {
    L.clear(); BG7(L); const C = fx(2 * PI * r, 4), U = Math.min(24, 390 / (2 * Math.PI * r), 390 / (4 * r + hc)), Uc = Math.min(U * 1.1, 180 / hc, 80 / r);
    D.cyl(L.svg, 150, 100, r * Uc, hc * Uc, { f: '#CFE6F7', c: INK.sky }); D.text(L.svg, 150, 50, `r = ${r} cm，h = ${ds(hc)} cm`, { s: 18, w: 700 });
    const X0 = 360, Y0 = 30 + r * U * 2, W = C * U * t, H = hc * U;
    D.circ(L.svg, X0 + r * U, Y0 - r * U, r * U, { f: '#E3F1FB', s: INK.sky, sw: 2 }); D.circ(L.svg, X0 + r * U, Y0 + H + r * U, r * U, { f: '#E3F1FB', s: INK.sky, sw: 2 });
    D.rect(L.svg, X0, Y0, Math.max(2, W), H, { f: '#FBE3C8', s: '#a8743c', sw: 2, r: 0 });
    if (t >= 1) { D.line(L.svg, X0, Y0, X0 + W, Y0, { c: INK.red, w: 4 }); D.text(L.svg, X0 + W / 2 + (W > 300 ? 40 : 0), Y0 + Math.min(H / 2, 22), `长 = 底面周长 = ${ds(C)} cm`, { s: 15, w: 700, c: INK.red }); D.line(L.svg, X0 + W, Y0, X0 + W, Y0 + H, { c: INK.jade, w: 4 }); D.text(L.svg, X0 + W + 10, Y0 + H / 2, `宽 = 高 = ${ds(hc)} cm`, { s: 15, w: 700, a: 'start', c: INK.jade }); }
    const side = fx(C * hc, 4), base = fx(PI * r * r, 4);
    D.text(L.svg, 24, 330, `侧面积 = ${ds(C)} × ${ds(hc)} = ${ds(side)} cm²`, { s: 16, w: 700, a: 'start' });
    D.text(L.svg, 24, 362, `底面积 = 3.14 × ${r}² = ${ds(base)} cm²`, { s: 16, w: 700, a: 'start' });
    D.text(L.svg, 24, 400, `表面积 = ${ds(side)} + ${ds(base)} × 2`, { s: 16, w: 700, a: 'start', c: INK.red }); D.text(L.svg, 24, 428, `　　　= ${ds(fx(side + 2 * base, 4))} cm²`, { s: 16, w: 700, a: 'start', c: INK.red });
    L.say(Math.abs(C - hc) < 0.005 ? '底面周长和高相等，侧面展开正好是一个正方形！' : '把圆柱的侧面沿高剪开，展开后是一个长方形：长等于圆柱的底面周长，宽等于圆柱的高。圆柱的表面积 = 侧面积 + 两个底面的面积。');
  };
  L.btn('展开', async () => { for (t = 0; t <= 1.0001; t += 0.05) { draw(); await wait7(30); } t = 1; draw(); });
  L.btn('r − 1', () => { r = Math.max(1, r - 1); draw(); }, 'btn ghost sm'); L.btn('r + 1', () => { r = Math.min(5, r + 1); draw(); }, 'btn ghost sm');
  L.btn('h − 1', () => { hc = Math.max(1, Math.round(hc) - 1); draw(); }, 'btn ghost sm'); L.btn('h + 1', () => { hc = Math.min(12, Math.round(hc) + 1); draw(); }, 'btn ghost sm');
  L.btn('展开是正方形', () => { r = 1; hc = 6.28; draw(); }, 'btn soft sm');
  el._t = () => { r = 5; hc = 10; t = 1; draw(); return 'S=471'; }; draw();
});

/* 4 正比例图象 */
lab(4, '📈', '2D 正比例图象', '彩带的单价一定，总价和数量成正比例：点都在一条经过 0 点的直线上。拖动红点读图', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let k = 3.5, x = 9, extra = false;
  const draw = () => {
    L.clear(); BG7(L); const X0 = 70, Y0 = 390, sx = 26, top = Math.ceil(k * 14 / 7) * 7, sy = 340 / top;
    for (let i = 0; i <= 14; i += 2) { D.line(L.svg, X0 + i * sx, Y0, X0 + i * sx, Y0 - top * sy, { c: '#e3e8ee', w: 1 }); D.text(L.svg, X0 + i * sx, Y0 + 18, i, { s: 13 }); }
    const step = top / 7; for (let j = 0; j <= 7; j++) { D.line(L.svg, X0, Y0 - j * step * sy, X0 + 14 * sx, Y0 - j * step * sy, { c: '#e3e8ee', w: 1 }); if (j) D.text(L.svg, X0 - 8, Y0 - j * step * sy, ds(fx(j * step, 2)), { s: 13, a: 'end' }); }
    D.line(L.svg, X0, Y0, X0 + 14 * sx + 18, Y0, { c: INK.ink, w: 2 }); D.line(L.svg, X0, Y0, X0, Y0 - top * sy - 16, { c: INK.ink, w: 2 }); D.text(L.svg, X0 + 14 * sx + 10, Y0 + 36, '数量/m', { s: 14, a: 'end' }); D.text(L.svg, X0 + 6, 18, '总价/元', { s: 14, a: 'start' });
    D.line(L.svg, X0, Y0, X0 + 14 * sx, Y0 - 14 * k * sy, { c: INK.red, w: 2.5 });
    for (let i = 1; i <= 8; i++) D.circ(L.svg, X0 + i * sx, Y0 - i * k * sy, 4, { f: INK.red, s: 'none' });
    if (extra) [[10, 35], [12, 42]].forEach(([a, b]) => { D.circ(L.svg, X0 + a * sx, Y0 - b * sy, 7, { f: 'none', s: INK.plum, sw: 3 }); D.text(L.svg, X0 + a * sx + 34, Y0 - b * sy + 14, `(${a}, ${b})`, { s: 14, w: 700, c: INK.plum }); });
    const px = X0 + x * sx, py = Y0 - x * k * sy; D.line(L.svg, px, Y0, px, py, { c: INK.sky, w: 2, dash: '5 4' }); D.line(L.svg, X0, py, px, py, { c: INK.sky, w: 2, dash: '5 4' });
    const hd = D.circ(L.svg, px, py, 12, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([mx]) => { x = Math.max(0.5, Math.min(14, Math.round((mx - X0) / sx * 2) / 2)); draw(); });
    const tx = 520; D.text(L.svg, tx + 170, 40, `单价一定：${ds(k)} 元/m`, { s: 20, w: 700, c: INK.sky });
    [1, 2, 3, 4, 5].forEach((i, c) => { D.rect(L.svg, tx + 60 + c * 60, 70, 60, 32, { f: '#fff', s: '#9db', sw: 1.2, r: 0 }); D.rect(L.svg, tx + 60 + c * 60, 102, 60, 32, { f: '#fff', s: '#9db', sw: 1.2, r: 0 }); D.text(L.svg, tx + 90 + c * 60, 86, i, { s: 15 }); D.text(L.svg, tx + 90 + c * 60, 118, ds(fx(i * k, 2)), { s: 15, c: INK.red }); });
    D.text(L.svg, tx + 30, 86, '数量/m', { s: 13, w: 700 }); D.text(L.svg, tx + 30, 118, '总价/元', { s: 13, w: 700 });
    D.mline(L.svg, tx + 190, 180, `[${ds(fx(k, 2))}]/[1] = [${ds(fx(2 * k, 2))}]/[2] = [${ds(fx(3 * k, 2))}]/[3] = … = ${ds(k)}`, { s: 20, c: INK.plum });
    D.text(L.svg, tx + 190, 250, `红点：${ds(x)} m → ${ds(fx(x * k, 2))} 元`, { s: 24, w: 700, c: INK.red });
    D.text(L.svg, tx + 190, 290, `${ds(fx(x * k, 2))} ÷ ${ds(x)} = ${ds(k)}（比值一定）`, { s: 18, w: 700 });
    L.say('总价随着数量的变化而变化，总价与数量的比值（单价）一定，总价和数量成正比例。正比例关系的图象是一条经过 0 点的直线，可以直接从图上读出数据。');
  };
  [3.5, 2, 5].forEach(v => L.btn(`单价 ${v} 元${v === 3.5 ? '（课本）' : ''}`, () => { k = v; extra = false; draw(); }, v === 3.5 ? 'btn sm' : 'btn ghost sm'));
  L.btn('描出 (10, 35) 和 (12, 42)', () => { k = 3.5; extra = true; draw(); }, 'btn soft sm');
  el._t = () => { k = 3.5; x = 9; extra = true; draw(); return '31.5'; }; draw();
});

/* 4 反比例：面积不变的长方形 */
lab(4, '📉', '2D 反比例：面积不变的长方形', '倒进容器的水的体积一定：底面积 × 水高 = 300。拖动红点，长方形的面积始终是 300', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let K = 300, x = 20, pts = false;
  const draw = () => {
    L.clear(); BG7(L); const X0 = 70, Y0 = 390, sx = 6.6, sy = 340 / 60;
    for (let i = 0; i <= 60; i += 10) { D.line(L.svg, X0 + i * sx, Y0, X0 + i * sx, Y0 - 60 * sy, { c: '#e3e8ee', w: 1 }); D.text(L.svg, X0 + i * sx, Y0 + 18, i, { s: 13 }); D.line(L.svg, X0, Y0 - i * sy, X0 + 60 * sx, Y0 - i * sy, { c: '#e3e8ee', w: 1 }); if (i) D.text(L.svg, X0 - 8, Y0 - i * sy, i, { s: 13, a: 'end' }); }
    D.line(L.svg, X0, Y0, X0 + 60 * sx + 18, Y0, { c: INK.ink, w: 2 }); D.line(L.svg, X0, Y0, X0, Y0 - 60 * sy - 16, { c: INK.ink, w: 2 }); D.text(L.svg, X0 + 60 * sx + 14, Y0 + 36, '底面积/cm²', { s: 14, a: 'end' }); D.text(L.svg, X0 + 6, 18, '水的高度/cm', { s: 14, a: 'start' });
    const y = K / x; D.rect(L.svg, X0, Y0 - Math.min(60, y) * sy, x * sx, Math.min(60, y) * sy, { f: 'rgba(61,143,209,.28)', s: INK.sky, sw: 2, r: 0 });
    let d = ''; for (let v = K / 60; v <= 60.001; v += 0.5) d += (d ? 'L' : 'M') + (X0 + v * sx).toFixed(1) + ' ' + (Y0 - Math.min(60, K / v) * sy).toFixed(1); D.path(L.svg, d, { c: INK.red, w: 2.5 });
    if (pts) [10, 15, 20, 30, 60].forEach(v => D.circ(L.svg, X0 + v * sx, Y0 - K / v * sy, 5, { f: INK.plum, s: 'none' }));
    const hd = D.circ(L.svg, X0 + x * sx, Y0 - Math.min(60, y) * sy, 12, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([mx]) => { x = Math.max(Math.ceil(K / 60), Math.min(60, Math.round((mx - X0) / sx))); draw(); });
    D.text(L.svg, 700, 60, `底面积 ${x} cm²`, { s: 22, w: 700, c: INK.sky }); D.text(L.svg, 700, 100, `水高 ${ds(fx(y, 2))} cm`, { s: 22, w: 700, c: INK.sky });
    D.text(L.svg, 700, 160, `${x} × ${ds(fx(y, 2))} = ${K}`, { s: 30, w: 700, c: INK.red }); D.text(L.svg, 700, 205, '（乘积一定 = 水的体积）', { s: 16, c: '#666' });
    D.text(L.svg, 700, 270, '底面积变大，水高变小', { s: 18, w: 700, c: INK.plum }); D.text(L.svg, 700, 300, '两种量成反比例：xy = k', { s: 18, w: 700, c: INK.plum });
    L.say('底面积和水的高度是两种相关联的量，底面积变大，水高变小，而且乘积总是一定的，它们成反比例。反比例关系的图象是一条光滑的曲线；蓝色长方形的面积就是乘积，一直不变。');
  };
  L.btn('课本数据', () => { K = 300; pts = !pts; draw(); }); L.btn('体积 300 cm³', () => { K = 300; x = Math.max(5, x); draw(); }, 'btn ghost sm'); L.btn('体积 120 cm³', () => { K = 120; x = Math.max(2, Math.min(x, 60)); draw(); }, 'btn ghost sm');
  el._t = () => { K = 300; x = 30; pts = true; draw(); return '30x10'; }; draw();
});

/* 4 比例尺地图 */
lab(4, '🗺️', '2D 比例尺地图', '拖动两个图钉量图上距离（图上 1 cm 画成一格），换比例尺算实际距离', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let A = [120, 300], B = [420, 140], si = 0;
  const SC = [[60000, '0 ⟶ 600 m', 600, 'm'], [5000000, '0 ⟶ 50 km', 50, 'km'], [30000, '0 ⟶ 300 m', 300, 'm'], [10000000, '0 ⟶ 100 km', 100, 'km']], CM = 40;
  const draw = () => {
    L.clear(); BG7(L, '#EEF6E8'); const [n, lab1, per, u] = SC[si];
    D.path(L.svg, 'M24 210 C140 170 220 260 360 230 S560 120 612 150', { c: '#7FB7E6', w: 22 }); D.path(L.svg, 'M60 410 L200 60 M24 122 L616 328', { c: '#D8CBA7', w: 10 });
    for (let i = 0; i <= 15; i++) D.line(L.svg, 20 + i * CM, 20, 20 + i * CM, 420, { c: 'rgba(0,0,0,.05)', w: 1 }); for (let j = 0; j <= 10; j++) D.line(L.svg, 20, 20 + j * CM, 620, 20 + j * CM, { c: 'rgba(0,0,0,.05)', w: 1 });
    D.rect(L.svg, 20, 20, 600, 400, { f: 'none', s: '#999', sw: 2, r: 0 });
    D.line(L.svg, A[0], A[1], B[0], B[1], { c: INK.red, w: 3, dash: '8 5' });
    [[A, '河西村', INK.jade, p => { A = p; }], [B, '汽车站', INK.plum, p => { B = p; }]].forEach(([P, t, c, set]) => { const pin = D.circ(L.svg, P[0], P[1], 12, { f: c, s: '#fff', sw: 3 }); pin.style.cursor = 'grab'; D.text(L.svg, P[0], P[1] - 24, t, { s: 16, w: 700, c }); L.drag(pin, ([x, y]) => { set([Math.max(30, Math.min(610, x)), Math.max(30, Math.min(410, y))]); draw(); }); });
    const cm = fx(Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / CM * 10) / 10, 1), realCm = fx(cm * n, 2), real = u === 'km' ? fx(realCm / 100000, 3) : fx(realCm / 100, 2);
    D.rect(L.svg, 40, 380, 3 * CM, 10, { f: '#fff', s: INK.ink, sw: 1.5, r: 0 }); D.rect(L.svg, 40, 380, CM, 10, { f: INK.ink, s: 'none', r: 0 }); D.rect(L.svg, 40 + 2 * CM, 380, CM, 10, { f: INK.ink, s: 'none', r: 0 });
    D.text(L.svg, 40, 372, '0', { s: 12 }); D.text(L.svg, 40 + CM, 372, per, { s: 12 }); D.text(L.svg, 40 + 3 * CM + 8, 386, u, { s: 12, a: 'start' });
    D.text(L.svg, 760, 50, `比例尺 1 : ${n}`, { s: 22, w: 700, c: INK.sky }); D.text(L.svg, 760, 84, `（线段比例尺 ${lab1}）`, { s: 15, c: '#666' });
    D.text(L.svg, 760, 150, `图上距离 ≈ ${ds(cm)} cm`, { s: 20, w: 700 });
    D.text(L.svg, 760, 200, `实际距离 = ${ds(cm)} × ${n}`, { s: 18, w: 700 }); D.text(L.svg, 760, 232, `= ${ds(realCm)} cm`, { s: 18, w: 700 });
    D.text(L.svg, 760, 280, `≈ ${ds(real)} ${u}`, { s: 30, w: 700, c: INK.red });
    D.text(L.svg, 760, 340, '图上距离 : 实际距离 = 比例尺', { s: 16, w: 700, c: INK.plum });
    L.say(`比例尺 1 : ${n} 表示图上 1 cm 相当于实际 ${per} ${u}。实际距离 = 图上距离 ÷ 比例尺；算的时候单位要统一，再换成 ${u}。`);
  };
  SC.forEach(([n], i) => L.btn(`1 : ${n}`, () => { si = i; draw(); }, i ? 'btn ghost sm' : 'btn sm'));
  el._t = () => { si = 0; A = [100, 300]; B = [420, 300]; draw(); return '8 cm 4800 m'; }; draw();
});

/* 4 放大与缩小 */
lab(4, '🔍', '2D 放大与缩小', '在方格纸上按比放大：各边都变成原来的几倍，角不变，形状不变', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let shape = 0, k = 2;
  const SH = [['正方形', [[0, 0], [3, 0], [3, 3], [0, 3]]], ['长方形', [[0, 0], [4, 0], [4, 2], [0, 2]]], ['直角三角形', [[0, 0], [4, 0], [0, 3]]]];
  const draw = () => {
    L.clear(); BG7(L); const S = 30, X = 20, Y = 20, cols = 21, rows = 12;
    for (let i = 0; i <= cols; i++) D.line(L.svg, X + i * S, Y, X + i * S, Y + rows * S, { c: '#cfe0ec', w: 1 }); for (let j = 0; j <= rows; j++) D.line(L.svg, X, Y + j * S, X + cols * S, Y + j * S, { c: '#cfe0ec', w: 1 });
    const [nm, pts] = SH[shape], P = (p, ox, f) => [X + (ox + p[0] * f) * S, Y + (rows - 1 - p[1] * f) * S];
    D.poly(L.svg, pts.map(p => P(p, 1, 1)), { f: 'rgba(61,143,209,.3)', c: INK.sky, w: 3 });
    D.poly(L.svg, pts.map(p => P(p, 7, k)), { f: 'rgba(224,90,71,.25)', c: INK.red, w: 3 });
    const sides = pts.map((p, i) => Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1])), C0 = sides.reduce((a, b) => a + b, 0);
    const area0 = shape === 2 ? 6 : pts[1][0] * pts[2][1];
    D.text(L.svg, 790, 60, `${nm}按 ${k} : 1 放大`, { s: 18, w: 700, c: INK.red, a: 'middle' });
    D.text(L.svg, 790, 110, `边长：原来的 ${k} 倍`, { s: 17, w: 700 }); D.text(L.svg, 790, 145, `周长：${ds(C0)} → ${ds(C0 * k)}（${k} 倍）`, { s: 17, w: 700 });
    D.text(L.svg, 790, 180, `面积：${area0} → ${area0 * k * k}（${k * k} 倍）`, { s: 17, w: 700, c: INK.plum }); D.text(L.svg, 790, 215, '角的大小：不变', { s: 17, w: 700, c: INK.jade });
    D.text(L.svg, 790, 270, '（单位：格）', { s: 14, c: '#888' });
    L.say(`按 ${k} : 1 放大，就是把各边的长都放大到原来的 ${k} 倍。放大后的图形和原来的图形形状一样，大小不同；周长变成 ${k} 倍，面积变成 ${k} × ${k} = ${k * k} 倍。`);
  };
  SH.forEach(([n], i) => L.btn(n, () => { shape = i; draw(); }, i ? 'btn ghost sm' : 'btn sm'));
  [2, 3].forEach(v => L.btn(`${v} : 1 放大`, () => { k = v; draw(); }, 'btn soft sm'));
  el._t = () => { shape = 2; k = 2; draw(); return 'tri 2:1'; }; draw();
});

/* 5 鸽巢放放看 */
lab(5, '🕊️', '2D 鸽巢放放看', '把铅笔放进笔筒：不管怎么放，总有一个笔筒至少有几支？也可以试试摸球', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let m = 4, n = 3, put = [2, 1, 1], mode = 'pen', balls = [];
  const COL = ['#E05A47', '#3D8FD1', '#F2B135', '#2FA58A'];
  const draw = () => {
    L.clear(); BG7(L);
    if (mode === 'pen') {
      const cw = 150, x0 = 450 - n * cw / 2;
      for (let i = 0; i < n; i++) { const cx = x0 + i * cw + cw / 2; for (let j = 0; j < put[i]; j++) { const px = cx - 36 + (j % 6) * 14, ph = 140 - Math.floor(j / 6) * 10; D.rect(L.svg, px, 330 - ph, 9, ph, { f: COL[j % 4], s: '#555', sw: 1, r: 2 }); D.path(L.svg, `M${px} ${330 - ph} L${px + 4.5} ${316 - ph} L${px + 9} ${330 - ph} Z`, { f: '#F6D7A8', c: '#555', w: 1 }); }
        D.rect(L.svg, cx - 52, 250, 104, 110, { f: 'rgba(142,107,207,.85)', s: '#5b4590', sw: 2, r: 8 }); D.text(L.svg, cx, 305, `${put[i]} 支`, { s: 22, w: 700, c: '#fff' }); }
      const mx = Math.max(...put), at = Math.ceil(m / n);
      D.text(L.svg, 450, 40, `${m} 支铅笔放进 ${n} 个笔筒`, { s: 24, w: 700 }); D.text(L.svg, 450, 80, `这次最多的笔筒有 ${mx} 支`, { s: 20, w: 700, c: INK.plum });
      D.text(L.svg, 450, 395, `${m} ÷ ${n} = ${Math.floor(m / n)}……${m % n}：不管怎么放，总有 1 个笔筒至少有 ${at} 支`, { s: 20, w: 700, c: INK.red });
      L.say(`先尽量平均分：每个笔筒放 ${Math.floor(m / n)} 支，${m % n ? `还多 ${m % n} 支，不管放进哪个笔筒，那个笔筒就至少有 ${at} 支` : `正好分完，每个都是 ${at} 支`}。多点几次“随便放”，看看是不是总有一个笔筒至少 ${at} 支。`);
    } else {
      D.text(L.svg, 450, 40, `盒子里有 ${n} 种颜色的球，一次摸一个（最“倒霉”的摸法）`, { s: 20, w: 700 });
      balls.forEach((c, i) => D.circ(L.svg, 120 + i * 80, 200, 30, { f: COL[c], s: '#fff', sw: 3 }));
      const same = balls.length > n; D.text(L.svg, 450, 330, same ? `摸到第 ${n + 1} 个，一定和前面某个同色！` : `已经摸了 ${balls.length} 个，颜色都不一样`, { s: 22, w: 700, c: same ? INK.red : INK.sky });
      L.say(`有 ${n} 种颜色，最倒霉时前 ${n} 个颜色都不同；第 ${n + 1} 个一定和其中一个同色。只要摸出的球数比颜色种数多 1，就能保证有 2 个同色。`);
    }
  };
  const rand = () => { put = Array(n).fill(0); for (let i = 0; i < m; i++) put[ri(0, n - 1)]++; };
  const even = () => { put = Array(n).fill(0); for (let i = 0; i < m; i++) put[i % n]++; };
  L.btn('随便放', () => { mode = 'pen'; rand(); draw(); }); L.btn('尽量平均放', () => { mode = 'pen'; even(); draw(); }, 'btn soft sm');
  L.btn('铅笔 +1', () => { mode = 'pen'; m = Math.min(12, m + 1); even(); draw(); }, 'btn ghost sm'); L.btn('铅笔 −1', () => { mode = 'pen'; m = Math.max(n + 1, m - 1); even(); draw(); }, 'btn ghost sm');
  L.btn('笔筒 2 / 3 / 4', () => { mode = 'pen'; n = n >= 4 ? 2 : n + 1; m = Math.max(m, n + 1); even(); draw(); }, 'btn ghost sm');
  L.btn('摸球', async () => { mode = 'ball'; n = Math.min(n, 4); balls = []; for (let i = 0; i <= n; i++) { balls.push(i < n ? i : ri(0, n - 1)); draw(); await wait7(380); } });
  el._t = () => { mode = 'pen'; m = 7; n = 3; even(); draw(); return 'at 3'; }; draw();
});

/* 6 面积公式一家 */
lab(6, '🌳', '2D 面积公式一家', '平面图形的面积公式都是从长方形“推”出来的：点一个图形，看它是怎样转化的', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let pick = 2, t = 1;
  const N = [['长方形', 'S = ab', 90, 220], ['正方形', 'S = a²', 250, 90], ['平行四边形', 'S = ah', 250, 220], ['圆', 'S = πr²', 250, 350], ['三角形', 'S = ah ÷ 2', 410, 160], ['梯形', 'S = (a + b)h ÷ 2', 410, 290]];
  const E7 = [[0, 1], [0, 2], [0, 3], [2, 4], [2, 5]];
  const demo = (g, k) => {
    const X = 520, Y = 120, c1 = INK.sky, c2 = INK.red, f1 = 'rgba(61,143,209,.3)', f2 = 'rgba(224,90,71,.3)';
    if (k === 0) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) D.rect(g, X + i * 50, Y + j * 50, 50, 50, { f: f1, s: c1, sw: 1.5, r: 0 }); D.text(g, X + 150, Y + 230, '6 × 4 = 24 个面积单位', { s: 18, w: 700 }); return; }
    if (k === 1) { D.rect(g, X + 50, Y, 200, 200, { f: f1, s: c1, sw: 3, r: 0 }); D.text(g, X + 150, Y + 230, '长和宽相等的长方形：a × a', { s: 18, w: 700 }); return; }
    if (k === 2) { const dx = 240 * t; D.poly(g, [[X + 60, Y], [X + 300, Y], [X + 240, Y + 180], [X + 60, Y + 180]], { f: f1, c: c1, w: 3 });
      D.poly(g, [[X + dx, Y + 180], [X + 60 + dx, Y], [X + 60 + dx, Y + 180]], { f: f2, c: c2, w: 3 });
      D.line(g, X + 60, Y, X + 60, Y + 180, { c: INK.jade, w: 2, dash: '5 4' }); D.text(g, X + 170, Y + 220, t >= 1 ? '剪下三角形平移过去，拼成长方形：底 × 高' : '沿高剪开……', { s: 18, w: 700 }); return; }
    if (k === 3) { const n = 16, R = 70, w = Math.PI * R / (n / 2), X0 = X, Yb = Y + 150; for (let i = 0; i < n; i++) { const up = i % 2 === 0, x = X0 + Math.floor(i / 2) * w + (up ? 0 : w / 2), half = Math.PI / n; if (up) D.path(g, `M${x + w / 2} ${Yb - R} L${x + w / 2 - R * Math.sin(half)} ${Yb - R + R * Math.cos(half)} A${R} ${R} 0 0 0 ${x + w / 2 + R * Math.sin(half)} ${Yb - R + R * Math.cos(half)} Z`, { f: '#F2A65A', c: '#fff', w: 1.2 }); else D.path(g, `M${x + w / 2} ${Yb} L${x + w / 2 - R * Math.sin(half)} ${Yb - R * Math.cos(half)} A${R} ${R} 0 0 1 ${x + w / 2 + R * Math.sin(half)} ${Yb - R * Math.cos(half)} Z`, { f: '#5DA9E9', c: '#fff', w: 1.2 }); }
      D.text(g, X + 110, Yb + 40, '长 ≈ πr，宽 ≈ r：S = πr × r = πr²', { s: 18, w: 700 }); return; }
    if (k === 4) { const a = t * 180; D.poly(g, [[X, Y + 180], [X + 160, Y + 180], [X + 60, Y]], { f: f1, c: c1, w: 3 });
      const g2 = sv('g', { transform: `rotate(${a} ${X + 110} ${Y + 90})` }, g.el || g); D.poly(g2, [[X, Y + 180], [X + 160, Y + 180], [X + 60, Y]].map(p => [p[0] + 0, p[1]]), { f: f2, c: c2, w: 3, o: 0.85 });
      D.text(g, X + 150, Y + 230, t >= 1 ? '两个完全一样的三角形拼成平行四边形：ah ÷ 2' : '再拿一个一样的三角形，转一转……', { s: 18, w: 700 }); return; }
    const a = t * 180, tr = [[X, Y + 160], [X + 200, Y + 160], [X + 140, Y + 20], [X + 50, Y + 20]]; D.poly(g, tr, { f: f1, c: c1, w: 3 });
    const g2 = sv('g', { transform: `rotate(${a} ${X + 170} ${Y + 90})` }, g.el || g); D.poly(g2, tr, { f: f2, c: c2, w: 3, o: 0.85 });
    D.text(g, X + 170, Y + 230, t >= 1 ? '两个完全一样的梯形拼成平行四边形：底是 (a + b)' : '再拿一个一样的梯形，转一转……', { s: 18, w: 700 });
  };
  const draw = () => {
    L.clear(); BG7(L); E7.forEach(([a, b]) => D.line(L.svg, N[a][2] + 60, N[a][3], N[b][2] - 60, N[b][3], { c: '#aab', w: 2 }));
    N.forEach(([nm, f, x, y], i) => { const sel = i === pick, b = D.rect(L.svg, x - 62, y - 32, 124, 64, { f: sel ? '#FCE3DF' : '#fff', s: sel ? INK.red : '#9db', sw: sel ? 3 : 1.5, r: 12 }); b.style.cursor = 'pointer'; b.onclick = () => go(i);
      D.text(L.svg, x, y - 10, nm, { s: 17, w: 700, c: sel ? INK.red : INK.ink }); D.text(L.svg, x, y + 14, f, { s: 13, w: 700, c: INK.sky }); });
    D.line(L.svg, 490, 30, 490, 410, { c: '#e3e8ee', w: 2 }); demo(L.svg, pick); D.text(L.svg, 690, 60, `${N[pick][0]}：${N[pick][1]}`, { s: 24, w: 700, c: INK.red });
    L.say('这些公式都是用“转化”推导出来的：把新图形变成已经会算的图形。平行四边形剪拼成长方形，两个三角形、两个梯形拼成平行四边形，圆分割后拼成近似的长方形。');
  };
  const go = async i => { pick = i; for (t = 0; t <= 1.0001; t += 0.05) { draw(); await wait7(30); } t = 1; draw(); };
  L.btn('平行四边形', () => go(2)); L.btn('三角形', () => go(4), 'btn ghost sm'); L.btn('梯形', () => go(5), 'btn ghost sm'); L.btn('圆', () => go(3), 'btn ghost sm');
  el._t = () => { pick = 5; t = 1; draw(); return 'trap'; }; draw();
});
