'use strict';
/* ============ 人教版数学六年级上册：2D 实验室（3D 的在 labs3d-6上.js） ============ */
const wait6 = ms => new Promise(r => setTimeout(r, ms));

/* 1 分数乘法面积图 */
lab(1, '▦', '2D 分数乘法面积图', '把一个正方形看作 1：先涂它的几分之几，再涂涂色部分的几分之几', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let a = [1, 2], b = [1, 4];
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const X = 60, Y = 40, S = 340;
    D.rect(L.svg, X, Y, S, S, { f: '#fff', s: '#555', sw: 2, r: 0 });
    D.rect(L.svg, X, Y, S * a[0] / a[1], S, { f: 'rgba(61,143,209,.35)', s: 'none', r: 0 }); D.rect(L.svg, X, Y + S * (1 - b[0] / b[1]), S * a[0] / a[1], S * b[0] / b[1], { f: 'rgba(224,90,71,.55)', s: 'none', r: 0 });
    for (let i = 1; i < a[1]; i++) D.line(L.svg, X + S * i / a[1], Y, X + S * i / a[1], Y + S, { c: '#555', w: 1.5 }); for (let j = 1; j < b[1]; j++) D.line(L.svg, X, Y + S * j / b[1], X + S, Y + S * j / b[1], { c: '#555', w: 1.5, dash: '6 4' });
    D.mline(L.svg, X + S * a[0] / a[1] / 2, Y + S + 24, `${a[0]}/${a[1]}`, { s: 22, c: INK.sky }); D.mline(L.svg, X - 28, Y + S * (1 - b[0] / b[1] / 2), `${b[0]}/${b[1]}`, { s: 22, c: INK.red });
    const r = [a[0] * b[0], a[1] * b[1]];
    D.mline(L.svg, 660, 120, `${a[0]}/${a[1]} × ${b[0]}/${b[1]} = ${r[0]}/${r[1]}${fstr(...r) !== `${r[0]}/${r[1]}` ? ' = ' + fstr(...r) : ''}`, { s: 30, c: INK.red });
    D.text(L.svg, 660, 210, `整个正方形被分成 ${a[1]} × ${b[1]} = ${r[1]} 格`, { s: 18, w: 700 }); D.text(L.svg, 660, 246, `红色有 ${a[0]} × ${b[0]} = ${r[0]} 格`, { s: 18, w: 700, c: INK.red });
    L.say(`先涂整个正方形的 ${a[1]} 分之 ${a[0]}（蓝色），再涂蓝色部分的 ${b[1]} 分之 ${b[0]}（红色）。红色是整个正方形的 ${r[1]} 分之 ${r[0]}：分子相乘作分子，分母相乘作分母。`);
  };
  const step = (f, k, dd) => { f[k] = Math.max(1, Math.min(dd, f[k] + 1 > dd ? 1 : f[k] + 1)); };
  L.btn('第一个分母', () => { a[1] = a[1] >= 6 ? 2 : a[1] + 1; a[0] = Math.min(a[0], a[1] - 1); draw(); }); L.btn('第一个分子', () => { a[0] = a[0] >= a[1] - 1 ? 1 : a[0] + 1; draw(); }, 'btn ghost sm');
  L.btn('第二个分母', () => { b[1] = b[1] >= 6 ? 2 : b[1] + 1; b[0] = Math.min(b[0], b[1] - 1); draw(); }); L.btn('第二个分子', () => { b[0] = b[0] >= b[1] - 1 ? 1 : b[0] + 1; draw(); }, 'btn ghost sm');
  el._t = () => `${a.join('/')}×${b.join('/')}`; draw();
});
/* 2 方向与距离 */
lab(2, '🧭', '2D 方向与距离', '拖动红点：它在观测点 A 的什么方向？有多远？（图上 1 cm 表示 100 km）', el => {
  const L = lab2d(el, { w: 900, hh: 460 }); const C = [300, 230], U = 34; let P = [C[0] + 130, C[1] + 75];
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 460, { f: '#EEF6FB', s: 'none', r: 0 }); for (let r = 1; r <= 6; r++) D.circ(L.svg, C[0], C[1], r * U, { f: 'none', s: '#cfe0ec', sw: 1 });
    D.line(L.svg, C[0], 20, C[0], 440, { c: '#777', w: 2 }); D.line(L.svg, 70, C[1], 530, C[1], { c: '#777', w: 2 }); [['北', C[0], 12], ['南', C[0], 450], ['西', 60, C[1]], ['东', 540, C[1]]].forEach(([t, x, y]) => D.text(L.svg, x, y, t, { s: 18, w: 700 }));
    const dx = P[0] - C[0], dy = C[1] - P[1], dist = Math.hypot(dx, dy) / U, bear = Math.round(((Math.atan2(dx, dy) * 180 / Math.PI) + 360) % 360), km = Math.round(dist * 100 / 10) * 10;
    const near = bear % 90 === 0 ? null : bear % 90 <= 45 ? 'A' : 'B', nm = dirName(bear, near || 'A');
    const a0 = Math.floor(bear / 90) * 90, a1 = bear, arc = (r, s, e) => { const p = t => [C[0] + r * Math.sin(t * Math.PI / 180), C[1] - r * Math.cos(t * Math.PI / 180)]; const [x0, y0] = p(s), [x1, y1] = p(e); return `M${x0} ${y0} A${r} ${r} 0 0 ${e > s ? 1 : 0} ${x1} ${y1}`; };
    if (bear % 90) { const off = bear - a0, start = off <= 45 ? a0 : a0 + 90; D.path(L.svg, arc(60, start, bear), { c: INK.red, w: 3 }); }
    D.line(L.svg, C[0], C[1], P[0], P[1], { c: INK.red, w: 3 }); D.circ(L.svg, C[0], C[1], 7, { f: INK.ink, s: 'none' }); D.text(L.svg, C[0] - 16, C[1] + 18, 'A', { s: 18, w: 700 });
    const hd = D.circ(L.svg, P[0], P[1], 13, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([x, y]) => { const ddx = x - C[0], ddy = C[1] - y, ang = Math.round(Math.atan2(ddx, ddy) * 180 / Math.PI / 5) * 5 * Math.PI / 180, r = Math.max(0.5, Math.min(6, Math.round(Math.hypot(ddx, ddy) / U * 2) / 2)) * U; P = [C[0] + r * Math.sin(ang), C[1] - r * Math.cos(ang)]; draw(); });
    D.text(L.svg, 720, 90, `${nm}`, { s: 30, w: 700, c: INK.red }); if (bear % 90) D.text(L.svg, 720, 135, `（也可以说${dirName(bear, near === 'A' ? 'B' : 'A')}）`, { s: 16, w: 700, c: '#777' });
    D.text(L.svg, 720, 200, `图上 ${ds(dist)} cm`, { s: 22, w: 700 }); D.text(L.svg, 720, 240, `实际 ${ds(dist)} × 100 = ${km} km`, { s: 22, w: 700, c: INK.sky });
    D.text(L.svg, 720, 320, '方向 + 距离', { s: 22, w: 700, c: INK.plum }); D.text(L.svg, 720, 352, '才能确定位置', { s: 22, w: 700, c: INK.plum });
    L.say(`红点在 A 的${nm}方向 ${km} km 处。先说离得近的主方向，再说偏向哪边、偏了多少度。`);
  };
  L.btn('课本：东偏南 30°，600 km', () => { const a = 120 * Math.PI / 180; P = [C[0] + 6 * U * Math.sin(a), C[1] - 6 * U * Math.cos(a)]; draw(); });
  el._t = () => { const a = 120 * Math.PI / 180; P = [C[0] + 6 * U * Math.sin(a), C[1] - 6 * U * Math.cos(a)]; draw(); return 'SE'; }; draw();
});
/* 3 折纸学分数除法 */
lab(3, '📄', '2D 折纸学分数除法', '把一张纸的几分之几平均分成几份，每份是这张纸的几分之几？', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let f = [4, 5], k = 2;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); const X = 60, Y = 60, W = 400, H = 240;
    for (let i = 0; i < f[1]; i++) for (let j = 0; j < k; j++) D.rect(L.svg, X + i * W / f[1], Y + j * H / k, W / f[1], H / k, { f: i < f[0] ? (j === k - 1 ? '#2FA58A' : '#BFE5D6') : '#fff', s: '#555', sw: 1.5, r: 0 });
    D.mline(L.svg, X + W / 2, Y + H + 30, `涂了这张纸的 ${f[0]}/${f[1]}，平均分成 ${k} 份`, { s: 20 });
    const r = [f[0], f[1] * k];
    D.mline(L.svg, 680, 110, `${f[0]}/${f[1]} ÷ ${k} = ${f[0]}/${f[1]} × 1/${k}`, { s: 28 }); D.mline(L.svg, 680, 180, `= ${r[0]}/${r[1]}${fstr(...r) !== `${r[0]}/${r[1]}` ? ' = ' + fstr(...r) : ''}`, { s: 30, c: INK.red });
    D.text(L.svg, 680, 260, '除以一个数（0 除外）', { s: 18, w: 700, c: INK.plum }); D.text(L.svg, 680, 290, '等于乘这个数的倒数', { s: 18, w: 700, c: INK.plum });
    L.say(`深绿色是每份：把 ${f[1]} 分之 ${f[0]} 平均分成 ${k} 份，每份就是它的 ${k} 分之 1，也就是这张纸的 ${r[1]} 分之 ${r[0]}。`);
  };
  L.btn('分成的份数 +1', () => { k = k >= 4 ? 2 : k + 1; draw(); }); L.btn('换一个分数', () => { const d = ri(3, 6); f = [ri(1, d - 1), d]; draw(); }, 'btn soft sm');
  el._t = () => `${f.join('/')}÷${k}`; draw();
});
/* 4 调配稀释液 */
lab(4, '🧪', '2D 调配稀释液', '按 浓缩液 : 水 的比，配制一瓶稀释液：每份多少毫升？浓缩液、水各多少？', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let ratio = [1, 4], tot = 500;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const n = ratio[0] + ratio[1], per = tot / n, X = 140, Y = 60, W = 150, H = 300;
    D.path(L.svg, `M${X} ${Y} L${X} ${Y + H} L${X + W} ${Y + H} L${X + W} ${Y}`, { c: '#7aa7c9', w: 4 });
    for (let i = 0; i < n; i++) { const y = Y + H - (i + 1) * H / n; D.rect(L.svg, X + 3, y, W - 6, H / n - 2, { f: i < ratio[0] ? '#3D8FD1' : '#CFE8F7', s: 'none', r: 0 }); D.text(L.svg, X + W + 16, y + H / n / 2, `${ds(per)} mL`, { s: 14, w: 700, a: 'start', c: '#555' }); }
    D.text(L.svg, X + W / 2, Y + H + 26, `${tot} mL`, { s: 20, w: 700 });
    D.text(L.svg, 620, 80, `浓缩液 : 水 = ${ratio[0]} : ${ratio[1]}`, { s: 26, w: 700 }); D.text(L.svg, 620, 140, `一共 ${ratio[0]} + ${ratio[1]} = ${n} 份`, { s: 22, w: 700 }); D.text(L.svg, 620, 180, `每份：${tot} ÷ ${n} = ${ds(per)}（mL）`, { s: 22, w: 700, c: INK.sky });
    D.text(L.svg, 620, 230, `浓缩液：${ds(per)} × ${ratio[0]} = ${ds(per * ratio[0])}（mL）`, { s: 22, w: 700, c: '#1f6aa3' }); D.text(L.svg, 620, 270, `水：${ds(per)} × ${ratio[1]} = ${ds(per * ratio[1])}（mL）`, { s: 22, w: 700, c: INK.jade });
    D.mline(L.svg, 620, 330, `也可以：${tot} × ${ratio[0]}/${n} = ${ds(per * ratio[0])}`, { s: 20, c: INK.plum });
    L.say(`${ratio[0]} : ${ratio[1]} 表示浓缩液占 ${ratio[0]} 份，水占 ${ratio[1]} 份。先求一共几份、每份是多少，再求各部分。`);
  };
  [[1, 3], [1, 4], [1, 5], [2, 3]].forEach(r => L.btn(`${r[0]} : ${r[1]}`, () => { ratio = r; draw(); }, 'btn ghost sm'));
  L.btn('总量 500 / 600 / 1000 mL', () => { tot = tot === 500 ? 600 : tot === 600 ? 1000 : 500; draw(); }, 'btn soft sm');
  el._t = () => `${ratio.join(':')} ${tot}`; draw();
});
/* 5 画圆 */
lab(5, '⭕', '2D 画圆', '拖动圆规的笔尖改变半径：圆心定位置，半径定大小。看看 d、C、S 怎样变', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); const C = [280, 220], U = 30; let r = 3, ang = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); for (let i = -8; i <= 8; i++) { D.line(L.svg, C[0] + i * U, 10, C[0] + i * U, 430, { c: '#eee', w: 1 }); D.line(L.svg, 40, C[1] + i * U, 520, C[1] + i * U, { c: '#eee', w: 1 }); }
    D.circ(L.svg, C[0], C[1], r * U, { f: 'rgba(61,143,209,.12)', s: INK.sky, sw: 3 });
    D.line(L.svg, C[0] - r * U, C[1], C[0] + r * U, C[1], { c: INK.jade, w: 2, dash: '6 4' }); const P = [C[0] + r * U * Math.cos(ang), C[1] - r * U * Math.sin(ang)];
    D.line(L.svg, C[0], C[1], P[0], P[1], { c: INK.red, w: 3 }); D.circ(L.svg, C[0], C[1], 6, { f: INK.ink, s: 'none' }); D.text(L.svg, C[0] - 14, C[1] + 18, 'O', { s: 18, w: 700 });
    D.path(L.svg, `M${C[0]} ${C[1]} L${C[0] + (P[0] - C[0]) / 2} ${C[1] - 120} L${P[0]} ${P[1]}`, { c: '#888', w: 4 }); D.circ(L.svg, C[0] + (P[0] - C[0]) / 2, C[1] - 120, 8, { f: '#ccc', s: '#888', sw: 2 });
    const hd = D.circ(L.svg, P[0], P[1], 12, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([x, y]) => { const dx = x - C[0], dy = C[1] - y; r = Math.max(1, Math.min(6, Math.round(Math.hypot(dx, dy) / U * 2) / 2)); ang = Math.atan2(dy, dx); draw(); });
    D.text(L.svg, 700, 70, `半径 r = ${ds(r)} cm`, { s: 24, w: 700, c: INK.red }); D.text(L.svg, 700, 115, `直径 d = 2r = ${ds(2 * r)} cm`, { s: 22, w: 700, c: INK.jade });
    D.text(L.svg, 700, 175, `周长 C = 2πr ≈ ${ds(fx(2 * 3.14 * r, 3))} cm`, { s: 22, w: 700, c: INK.sky }); D.text(L.svg, 700, 220, `面积 S = πr² ≈ ${ds(fx(3.14 * r * r, 3))} cm²`, { s: 22, w: 700, c: INK.plum });
    D.text(L.svg, 700, 300, '圆心决定位置', { s: 20, w: 700 }); D.text(L.svg, 700, 332, '半径决定大小', { s: 20, w: 700 });
    L.say('用圆规画圆：两脚分开的距离就是半径。同一个圆里，所有半径都相等，直径是半径的 2 倍。');
  };
  L.btn('r = 3 cm', () => { r = 3; draw(); }); L.btn('r = 5 cm', () => { r = 5; draw(); }, 'btn ghost sm');
  el._t = () => `r=${r}`; draw();
});
/* 5 圆周率 */
lab(5, '🛞', '2D 圆周率', '把圆在直尺上滚一圈：周长是直径的几倍？换几个大小不同的圆试一试', el => {
  const L = lab2d(el, { w: 900, hh: 380 }); let d = 2, t = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 380, { f: '#FFFDF7', s: 'none', r: 0 }); const U = 34, X0 = 60, Y = 300, R = d * U / 2, Cx = X0 + Math.PI * d * U * t;
    D.rect(L.svg, X0 - 20, Y, 820, 34, { f: '#F6E7B8', s: '#a8842c', sw: 2, r: 4 }); for (let k = 0; k <= 23; k++) { D.line(L.svg, X0 + k * U, Y, X0 + k * U, Y + (k % 1 ? 8 : 14), { c: '#7a5a10', w: 2 }); D.text(L.svg, X0 + k * U, Y + 26, k, { s: 12, c: '#7a5a10' }); }
    D.line(L.svg, X0, Y - 4, Cx, Y - 4, { c: INK.red, w: 5 });
    D.circ(L.svg, Cx, Y - R, R, { f: 'rgba(61,143,209,.25)', s: INK.sky, sw: 3 }); const a = -t * 2 * Math.PI + Math.PI / 2; D.circ(L.svg, Cx + R * Math.cos(a), Y - R + R * Math.sin(a), 6, { f: INK.red, s: 'none' }); D.line(L.svg, Cx - R, Y - R, Cx + R, Y - R, { c: INK.jade, w: 2, dash: '5 4' });
    D.text(L.svg, 450, 40, `直径 d = ${d} cm`, { s: 22, w: 700, c: INK.jade }); D.text(L.svg, 450, 78, t >= 1 ? `滚了一圈：周长 ≈ ${ds(fx(Math.PI * d, 2))} cm` : '点“滚一圈”', { s: 22, w: 700, c: INK.red });
    if (t >= 1) D.text(L.svg, 450, 116, `C ÷ d ≈ ${ds(fx(Math.PI * d, 2))} ÷ ${d} ≈ 3.14`, { s: 22, w: 700, c: INK.plum });
    L.say(t >= 1 ? '不管圆的大小，周长总是直径的 3 倍多一些。这个倍数叫圆周率，用 π 表示，π ≈ 3.14。C = πd。' : '圆上的红点贴着直尺，滚动一圈，红点再次碰到直尺时，走过的长度就是圆的周长。');
  };
  L.btn('滚一圈', async () => { for (t = 0; t <= 1.0001; t += 0.04) { draw(); await wait6(30); } t = 1; draw(); });
  [1, 2, 3, 4].forEach(k => L.btn(`d = ${k} cm`, () => { d = k; t = 0; draw(); }, 'btn ghost sm'));
  el._t = () => { t = 1; draw(); return 'pi'; }; draw();
});
/* 5 化圆为方 */
lab(5, '🍕', '2D 化圆为方', '把圆平均分成很多份，拼成一个近似的长方形：份数越多，越像长方形', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let n = 8; const R = 90;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const C = [140, 200];
    for (let i = 0; i < n; i++) { const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n; D.path(L.svg, `M${C[0]} ${C[1]} L${C[0] + R * Math.cos(a0)} ${C[1] + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${C[0] + R * Math.cos(a1)} ${C[1] + R * Math.sin(a1)} Z`, { f: i < n / 2 ? '#F2A65A' : '#5DA9E9', c: '#fff', w: 1.5 }); }
    const w = Math.PI * R / (n / 2), X0 = 330, Yb = 250;
    for (let i = 0; i < n; i++) { const up = i % 2 === 0, x = X0 + Math.floor(i / 2) * w + (up ? 0 : w / 2), half = Math.PI / n;
      if (up) D.path(L.svg, `M${x + w / 2} ${Yb - R} L${x + w / 2 + R * Math.sin(-half)} ${Yb - R + R * Math.cos(half)} A${R} ${R} 0 0 0 ${x + w / 2 + R * Math.sin(half)} ${Yb - R + R * Math.cos(half)} Z`, { f: '#F2A65A', c: '#fff', w: 1.5 });
      else D.path(L.svg, `M${x + w / 2} ${Yb} L${x + w / 2 + R * Math.sin(-half)} ${Yb - R * Math.cos(half)} A${R} ${R} 0 0 1 ${x + w / 2 + R * Math.sin(half)} ${Yb - R * Math.cos(half)} Z`, { f: '#5DA9E9', c: '#fff', w: 1.5 }); }
    D.brace(L.svg, X0, X0 + Math.PI * R, Yb + 14, { t: '长 ≈ 周长的一半 = πr', s: 18, c: INK.red }); D.text(L.svg, X0 - 12, Yb - R / 2, '宽 ≈ r', { s: 18, w: 700, a: 'end', c: INK.jade });
    D.text(L.svg, 600, 370, `分成 ${n} 份`, { s: 20, w: 700 }); D.text(L.svg, 450, 40, 'S = πr × r = πr²', { s: 28, w: 700, c: INK.plum });
    L.say(n >= 32 ? '分得越多，拼成的图形越接近长方形。长方形的长是圆周长的一半 πr，宽是半径 r，所以圆的面积 S = πr²。' : '把圆平均分成几份，一上一下交错拼起来。多分几份试试看。');
  };
  [8, 16, 32, 64].forEach(k => L.btn(`分成 ${k} 份`, () => { n = k; draw(); }, k === 8 ? 'btn sm' : 'btn ghost sm'));
  el._t = () => { n = 32; draw(); return 'n=32'; }; draw();
});
/* 6 百格图 */
lab(6, '💯', '2D 百格图', '点格子涂色：涂了百分之几？写成分数、小数是多少？', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); const on = new Set([...Array(14).keys()]);
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 38, X = 40, Y = 30;
    for (let k = 0; k < 100; k++) { const i = k % 10, j = Math.floor(k / 10), c = D.rect(L.svg, X + i * S, Y + j * S, S - 2, S - 2, { f: on.has(k) ? '#E05A47' : '#fff', s: '#c9d6e3', sw: 1, r: 3 }); c.style.cursor = 'pointer'; c.onclick = () => { on.has(k) ? on.delete(k) : on.add(k); draw(); }; }
    const n = on.size; D.text(L.svg, 640, 80, `涂了 ${n} 格`, { s: 24, w: 700 }); D.text(L.svg, 640, 140, `${n}%`, { s: 48, w: 700, c: INK.red });
    D.mline(L.svg, 640, 220, `= ${n}/100${n && fstr(n, 100) !== `${n}/100` ? ' = ' + fstr(n, 100) : ''}`, { s: 28, c: INK.sky }); D.text(L.svg, 640, 290, `= ${ds(n / 100)}`, { s: 28, w: 700, c: INK.jade });
    L.say(`把 100 个格子看作单位“1”，涂了 ${n} 格，就是 ${n}%（百分之${cnNum(n)}）。百分数表示一个数是另一个数的百分之几。`);
  };
  L.btn('涂一行（+10%）', () => { for (let k = 0; k < 100 && on.size < 100; k++) if (!on.has(k)) { for (let t = k; t < k + 10 && t < 100; t++) on.add(t); break; } draw(); }); L.btn('25%', () => { on.clear(); for (let k = 0; k < 25; k++) on.add(k); draw(); }, 'btn ghost sm'); L.btn('清空', () => { on.clear(); draw(); }, 'btn ghost sm');
  el._t = () => `${on.size}%`; draw();
});
/* 7 扇形统计图 */
lab(7, '🥧', '2D 扇形统计图', '改一改每项的人数，看看扇形统计图怎样变：各部分占总数的百分之几', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); const it = [['乒乓球', 12], ['足球', 8], ['跳绳', 5], ['踢毽子', 6], ['其他', 9]]; let pick = 0;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const tot = it.reduce((s, x) => s + x[1], 0), C = [230, 210], R = 160; let a = -Math.PI / 2;
    it.forEach(([t, v], k) => { const b = a + v / tot * 2 * Math.PI, m = (a + b) / 2, off = k === pick ? 14 : 0, cx = C[0] + off * Math.cos(m), cy = C[1] + off * Math.sin(m);
      const p = D.path(L.svg, `M${cx} ${cy} L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)} Z`, { f: PIEC[k], c: '#fff', w: 2 }); p.style.cursor = 'pointer'; p.onclick = () => { pick = k; draw(); };
      D.text(L.svg, cx + R * 0.62 * Math.cos(m), cy + R * 0.62 * Math.sin(m), `${t}`, { s: 15, w: 700, c: '#fff' }); D.text(L.svg, cx + R * 0.62 * Math.cos(m), cy + R * 0.62 * Math.sin(m) + 18, `${ds(fx(v / tot * 100, 1))}%`, { s: 14, w: 700, c: '#fff' }); a = b; });
    it.forEach(([t, v], k) => { D.rect(L.svg, 480, 60 + k * 50, 18, 18, { f: PIEC[k], s: 'none', r: 3 }); D.text(L.svg, 506, 69 + k * 50, `${t}：${v} 人，占 ${v} ÷ ${tot} = ${ds(fx(v / tot * 100, 1))}%`, { s: 17, w: k === pick ? 700 : 500, a: 'start', c: k === pick ? INK.red : INK.ink }); });
    D.text(L.svg, 620, 330, `全班 ${tot} 人；圆心角 = 360° × 百分比`, { s: 16, w: 700, c: INK.plum }); D.text(L.svg, 620, 360, `${it[pick][0]}：360° × ${ds(fx(it[pick][1] / tot * 100, 1))}% ≈ ${Math.round(it[pick][1] / tot * 360)}°`, { s: 16, w: 700, c: INK.plum });
    L.say('扇形统计图用整个圆表示总数，用扇形表示各部分占总数的百分比。点一个扇形，再用“+1 / −1”改它的人数。');
  };
  L.btn('选中的 +1', () => { it[pick][1]++; draw(); }); L.btn('选中的 −1', () => { it[pick][1] = Math.max(1, it[pick][1] - 1); draw(); }, 'btn ghost sm'); L.btn('课本数据', () => { [12, 8, 5, 6, 9].forEach((v, k) => it[k][1] = v); draw(); }, 'btn soft sm');
  el._t = () => 'pie'; draw();
});
/* 8 数与形 */
lab(8, '🔷', '2D 数与形', '一层一层加“⌐”形：1 + 3 + 5 + … 正好是正方形；一半加一半的一半……越来越接近 1', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let n = 3, mode = 'odd';
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 });
    if (mode === 'odd') { const S = Math.min(44, 340 / n), X = 60, Y = 380; for (let k = 1; k <= n; k++) for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (i === k - 1 || j === k - 1) D.rect(L.svg, X + i * S, Y - (j + 1) * S, S - 2, S - 2, { f: PIEC[(k - 1) % 6], s: '#fff', sw: 1, r: 3 });
      const terms = Array.from({ length: n }, (_, i) => 2 * i + 1); D.text(L.svg, 650, 120, terms.length <= 6 ? terms.join(' + ') : `1 + 3 + … + ${2 * n - 1}`, { s: 24, w: 700 }); D.text(L.svg, 650, 180, `= ${n}² = ${n * n}`, { s: 32, w: 700, c: INK.red });
      L.say(`每一个“⌐”形里的小正方形个数正好是一个奇数。${n} 层合起来，是边长 ${n} 的正方形：前 ${n} 个奇数的和是 ${n} 的平方。`); }
    else { const X = 60, Y = 40, S = 340; let x = X, y = Y, w = S, h = S, sum = [0, 1]; for (let k = 1; k <= n; k++) { const horiz = k % 2 === 1; if (horiz) { D.rect(L.svg, x, y, w / 2, h, { f: PIEC[(k - 1) % 6], s: '#fff', sw: 2, r: 0 }); D.mline(L.svg, x + w / 4, y + h / 2, `1/${2 ** k}`, { s: Math.max(12, 26 - k * 2), c: '#fff' }); x += w / 2; w /= 2; } else { D.rect(L.svg, x, y, w, h / 2, { f: PIEC[(k - 1) % 6], s: '#fff', sw: 2, r: 0 }); D.mline(L.svg, x + w / 2, y + h / 4, `1/${2 ** k}`, { s: Math.max(12, 26 - k * 2), c: '#fff' }); y += h / 2; h /= 2; } }
      D.rect(L.svg, X, Y, S, S, { f: 'none', s: '#555', sw: 2, r: 0 }); D.mline(L.svg, 650, 150, `和 = 1 − 1/${2 ** n} = ${2 ** n - 1}/${2 ** n}`, { s: 26, c: INK.red });
      L.say(`每次都取剩下部分的一半，剩下的越来越小：加到第 ${n} 项，只差 ${2 ** n} 分之 1 就是 1。`); }
  };
  L.btn('再加一层', () => { n = Math.min(mode === 'odd' ? 8 : 7, n + 1); draw(); }); L.btn('重来', () => { n = 1; draw(); }, 'btn ghost sm');
  L.btn('奇数和', () => { mode = 'odd'; n = 3; draw(); }, 'btn soft sm'); L.btn('一半加一半', () => { mode = 'half'; n = 3; draw(); }, 'btn soft sm');
  el._t = () => `${mode} ${n}`; draw();
});
