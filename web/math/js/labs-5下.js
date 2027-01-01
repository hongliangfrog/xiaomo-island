'use strict';
/* ============ 人教版数学五年级下册：2D 实验室（3D 的在 labs3d-5下.js；"3D 从不同方向看"借用三年级 labs-新.js 的 viewLab） ============ */
if (typeof viewLab === 'function') lab(1, '🧊', '3D 从不同方向看', '小方块搭成的物体，从前面、左面、上面看；也可以自己搭', viewLab);

/* 2 摆长方形找因数 */
lab(2, '▦', '2D 摆长方形找因数', '用 n 个同样的小正方形摆成长方形，有几种摆法？长和宽就是 n 的因数', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let n = 12, k = 0;
  const draw = () => {
    const ps = factors(n).filter(a => a * a <= n), [a, b] = [ps[k % ps.length], n / ps[k % ps.length]];
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); const S = Math.min(52, 500 / b, 280 / a), X = 90, Y = 80;
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) D.rect(L.svg, X + j * S, Y + i * S, S - 2, S - 2, { f: ['#F6C89A', '#9CC8EE', '#A8DCC5', '#F7B2A8'][k % 4], s: '#7a6a50', sw: 1.2, r: 4 });
    D.text(L.svg, X + b * S / 2, Y - 22, `${b} 个`, { s: 20, w: 700 }); D.text(L.svg, X - 10, Y + a * S / 2, `${a} 行`, { s: 20, w: 700, a: 'end' });
    D.text(L.svg, 700, 90, `${n} = ${a} × ${b}`, { s: 36, w: 700, c: INK.red }); D.text(L.svg, 700, 150, `第 ${k % ps.length + 1} 种摆法（一共 ${ps.length} 种）`, { s: 20, w: 700, c: INK.plum });
    const found = ps.slice(0, k % ps.length + 1).flatMap(x => x * x === n ? [x] : [x, n / x]).sort((x, y) => x - y);
    D.text(L.svg, 700, 210, `已找到的因数：`, { s: 20, w: 700 }); D.text(L.svg, 700, 246, found.join('，'), { s: 22, w: 700, c: INK.sky });
    if (k % ps.length === ps.length - 1) D.text(L.svg, 700, 300, ps.length === 1 ? `${n} 只有 1 和 ${n} 两个因数，是质数` : `${n} 的因数一共 ${factors(n).length} 个`, { s: 20, w: 700, c: INK.jade });
    L.say(`${n} 个小正方形摆成 ${a} 行、每行 ${b} 个：${a} × ${b} = ${n}，所以 ${a} 和 ${b} 都是 ${n} 的因数，${n} 是 ${a} 和 ${b} 的倍数。`);
  };
  L.btn('换一种摆法', () => { k++; draw(); }); L.btn('n − 1', () => { n = Math.max(2, n - 1); k = 0; draw(); }, 'btn ghost sm'); L.btn('n + 1', () => { n = Math.min(48, n + 1); k = 0; draw(); }, 'btn ghost sm'); L.btn('🎲 随便一个数', () => { n = ri(6, 40); k = 0; draw(); }, 'btn soft sm');
  el._t = () => { k = factors(n).filter(a => a * a <= n).length - 1; draw(); return `n=${n} 因数 ${factors(n).length}`; }; draw();
});
/* 2 百数表找倍数 */
lab(2, '💯', '2D 百数表找倍数', '在百数表上圈出 2、5、3 的倍数，找找它们的特征；点一个数，看看它是谁的倍数', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); const on = { 2: false, 5: false, 3: false }; let pick = 36;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 40, X = 30, Y = 20;
    for (let v = 0; v < 100; v++) { const x = X + (v % 10) * S, y = Y + Math.floor(v / 10) * S, g = D.g(0, 0, 'main'); L.svg.append(g.el);
      D.rect(g, x, y, S - 2, S - 2, { f: on[3] && v % 3 === 0 ? '#FFE7A3' : v === pick ? '#E3EFFA' : '#fff', s: '#c9d6e3', sw: 1, r: 4 });
      if (on[2] && v % 2 === 0) D.rect(g, x + 3, y + 3, S - 8, S - 8, { f: 'none', s: INK.sky, sw: 2.5, r: 3 });
      if (on[5] && v % 5 === 0) D.circ(g, x + S / 2 - 1, y + S / 2 - 1, S / 2 - 5, { f: 'none', s: INK.red, sw: 2.5 });
      D.text(g, x + S / 2 - 1, y + S / 2, v, { s: 16, w: 600 }); g.el.style.cursor = 'pointer'; g.el.onclick = () => { pick = v; draw(); }; }
    const ds2 = String(pick).split('').reduce((t, c) => t + +c, 0), tags = [2, 3, 5].filter(k => pick % k === 0);
    D.text(L.svg, 650, 50, `${pick}`, { s: 44, w: 700, c: INK.plum });
    D.text(L.svg, 650, 110, `个位是 ${pick % 10}`, { s: 22, w: 700 }); D.text(L.svg, 650, 150, `各位数字的和：${String(pick).split('').join(' + ')} = ${ds2}`, { s: 18, w: 700 });
    D.text(L.svg, 650, 200, tags.length ? `是 ${tags.join('、')} 的倍数` : '不是 2、3、5 的倍数', { s: 22, w: 700, c: tags.length ? INK.red : '#777' }); D.text(L.svg, 650, 240, pick % 2 ? '奇数' : '偶数', { s: 22, w: 700, c: INK.sky });
    const tip = [on[2] && '蓝框：2 的倍数，个位是 0、2、4、6、8', on[5] && '红圈：5 的倍数，个位是 0 或 5', on[3] && '黄色：3 的倍数，各位数字的和是 3 的倍数'].filter(Boolean);
    tip.forEach((t, i) => D.text(L.svg, 650, 300 + i * 34, t, { s: 15, w: 700, c: [INK.sky, INK.red, '#a8680c'][[on[2], on[5], on[3]].map((x, j) => x ? j : -1).filter(j => j >= 0)[i]] }));
    L.say(on[2] && on[5] ? '又有蓝框又有红圈的数，个位都是 0：它们既是 2 的倍数，又是 5 的倍数。' : '点按钮圈出倍数，看看个位有什么规律；3 的倍数要看各位上数的和。');
  };
  L.btn('框出 2 的倍数', () => { on[2] = !on[2]; draw(); }); L.btn('圈出 5 的倍数', () => { on[5] = !on[5]; draw(); }); L.btn('涂出 3 的倍数', () => { on[3] = !on[3]; draw(); }); L.btn('清空', () => { on[2] = on[5] = on[3] = false; draw(); }, 'btn ghost sm');
  el._t = () => { on[2] = on[5] = on[3] = true; pick = 60; draw(); return 'all'; }; draw();
});
/* 2 筛质数 */
lab(2, '🧹', '2D 筛质数', '先划去 1，再依次划去 2、3、5、7 的倍数（它们自己除外），剩下的就是 100 以内的质数', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let step = 0; const P = [0, 2, 3, 5, 7];
  const crossed = v => step >= 1 && (v === 1 || P.slice(1, step + 1).some(p => v !== p && v % p === 0));
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); const S = 40, X = 30, Y = 20; let left = 0;
    for (let v = 1; v <= 100; v++) { const x = X + ((v - 1) % 10) * S, y = Y + Math.floor((v - 1) / 10) * S, c = crossed(v), pr = isPrime(v);
      if (!c && v > 1) left++;
      D.rect(L.svg, x, y, S - 2, S - 2, { f: !c && step >= 4 && pr ? '#FFE07A' : '#fff', s: '#c9d6e3', sw: 1, r: 4 }); D.text(L.svg, x + S / 2 - 1, y + S / 2, v, { s: 16, w: 600, c: c ? '#bbb' : INK.ink });
      if (c) D.line(L.svg, x + 6, y + S - 8, x + S - 8, y + 6, { c: INK.red, w: 2 }); }
    D.text(L.svg, 660, 60, ['还没开始', '划去了 1 和 2 的倍数', '又划去了 3 的倍数', '又划去了 5 的倍数', '又划去了 7 的倍数'][step], { s: 22, w: 700, c: INK.plum });
    D.text(L.svg, 660, 110, `还剩 ${step ? left : 99} 个数（不算 1）`, { s: 22, w: 700 });
    if (step >= 4) { D.text(L.svg, 660, 170, '剩下的都是质数！', { s: 24, w: 700, c: INK.red }); D.text(L.svg, 660, 210, '100 以内一共 25 个', { s: 22, w: 700, c: INK.red }); D.text(L.svg, 660, 270, '为什么划到 7 就够了？', { s: 18, w: 700 }); D.text(L.svg, 660, 300, '11 × 11 = 121 > 100', { s: 18, w: 700, c: INK.sky }); }
    L.say(step ? `${P[step]} 是质数，留下它，把它的其他倍数都划去——它们除了 1 和本身，还有因数 ${P[step]}，是合数。` : '1 既不是质数也不是合数，先划去。2 是最小的质数。');
  };
  L.btn('下一步：划一划', () => { step = Math.min(4, step + 1); draw(); }); L.btn('重来', () => { step = 0; draw(); }, 'btn ghost sm');
  el._t = () => { step = 4; draw(); return 'primes 25'; }; draw();
});
/* 3 摆小正方体求体积 */
lab(3, '🧊', '2D 摆小正方体求体积', '用 1 cm³ 的小正方体摆长方体：每层几个、摆几层，一共几个？', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let l = 4, w = 3, hh = 2, show = 99;
  const cube = (x, y, s, c) => { const d = s * 0.5; D.poly(L.svg, [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], { f: c[0], c: '#5b4a2b', w: 1.2 }); D.poly(L.svg, [[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], { f: c[1], c: '#5b4a2b', w: 1.2 }); D.poly(L.svg, [[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]], { f: c[2], c: '#5b4a2b', w: 1.2 }); };
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const s = Math.min(42, 380 / (l + w * 0.5), 300 / (hh + w * 0.5)), X0 = 60, Y0 = 380 - s;
    const COL = [['#F6B96B', '#FFD08A', '#E8A35A'], ['#9CC8EE', '#C8E2F7', '#79AEDD'], ['#A8DCC5', '#CDEBD9', '#7FC4A6'], ['#F7B2A8', '#FBD3CC', '#E58C80']];
    for (let z = 0; z < Math.min(hh, show); z++) for (let y = w - 1; y >= 0; y--) for (let x = 0; x < l; x++) cube(X0 + x * s + y * s * 0.5, Y0 - z * s - y * s * 0.5, s, COL[z % 4]);
    D.text(L.svg, 690, 70, `长 ${l} cm，宽 ${w} cm，高 ${hh} cm`, { s: 22, w: 700 });
    D.text(L.svg, 690, 130, `每层：${l} × ${w} = ${l * w}（个）`, { s: 24, w: 700, c: INK.sky }); D.text(L.svg, 690, 180, `${hh} 层：${l * w} × ${hh} = ${l * w * hh}（个）`, { s: 24, w: 700, c: '#a8680c' });
    D.text(L.svg, 690, 250, `V = ${l} × ${w} × ${hh} = ${l * w * hh} cm³`, { s: 26, w: 700, c: INK.red }); D.text(L.svg, 690, 300, '长方体的体积 = 长 × 宽 × 高', { s: 20, w: 700, c: INK.plum });
    L.say(`每个小正方体的体积是 1 cm³。长 ${l} 个、宽 ${w} 排，每层 ${l * w} 个；摆 ${hh} 层，一共 ${l * w * hh} 个，体积就是 ${l * w * hh} cm³。`);
  };
  [['长', () => l], ['宽', () => w], ['高', () => hh]].forEach(([t], i) => { L.btn(`${t} +1`, () => { if (i === 0) l = Math.min(7, l + 1); else if (i === 1) w = Math.min(5, w + 1); else hh = Math.min(5, hh + 1); show = 99; draw(); }); L.btn(`${t} −1`, () => { if (i === 0) l = Math.max(1, l - 1); else if (i === 1) w = Math.max(1, w - 1); else hh = Math.max(1, hh - 1); show = 99; draw(); }, 'btn ghost sm'); });
  L.btn('一层一层摆', async () => { for (show = 1; show <= hh; show++) { draw(); await new Promise(r => setTimeout(r, 500)); } show = 99; draw(); }, 'btn soft sm');
  el._t = () => `V=${l * w * hh}`; draw();
});
/* 4 分饼：分数与除法 */
lab(4, '🥧', '2D 分饼', '把几个饼平均分给几个人，每人分得多少个？看看分数和除法的关系', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let a = 3, b = 4;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); const COL = ['#E05A47', '#3D8FD1', '#2FA58A', '#F2B135', '#8E6BCF', '#E58FB8'], R = Math.min(64, 520 / a / 2.4);
    for (let i = 0; i < a; i++) { const cx = 70 + R + i * R * 2.4, cy = 130; for (let j = 0; j < b; j++) { const a0 = j / b * 2 * Math.PI - Math.PI / 2, a1 = (j + 1) / b * 2 * Math.PI - Math.PI / 2; D.path(L.svg, b === 1 ? `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0` : `M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}A${R} ${R} 0 ${1 / b > 0.5 ? 1 : 0} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z`, { f: COL[j % 6], c: '#fff', w: 2 }); } }
    const sector = (cx, cy, r, a0, a1, c) => D.path(L.svg, `M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`, { f: c, c: '#fff', w: 1.5 });
    const pw = Math.min(140, 820 / b); for (let j = 0; j < b; j++) { const x = 40 + j * pw + pw / 2; D.text(L.svg, x, 250, `第 ${j + 1} 人`, { s: 16, w: 700, c: COL[j % 6] }); for (let i = 0; i < a; i++) { const cx = x + (i - (a - 1) / 2) * Math.min(26, pw / a), a0 = -Math.PI / 2 - Math.PI / b; sector(cx, 312, 24, a0, a0 + 2 * Math.PI / b, COL[j % 6]); } D.text(L.svg, x, 340, `${a} 块`, { s: 15, w: 700 }); }
    D.mline(L.svg, 450, 380, `${a} ÷ ${b} = ${a}/${b}（个）`, { s: 28, c: INK.red });
    L.say(`每个饼平均分成 ${b} 块，每人从每个饼里拿 1 块，一共拿 ${a} 块，就是 ${a} 个 ${b} 分之一，也就是 ${b} 分之 ${a} 个。所以 ${a} ÷ ${b} = ${b} 分之 ${a}。`);
  };
  L.btn('饼 +1', () => { a = Math.min(5, a + 1); draw(); }); L.btn('饼 −1', () => { a = Math.max(1, a - 1); draw(); }, 'btn ghost sm'); L.btn('人 +1', () => { b = Math.min(6, b + 1); draw(); }); L.btn('人 −1', () => { b = Math.max(2, b - 1); draw(); }, 'btn ghost sm');
  el._t = () => `${a}/${b}`; draw();
});
/* 4 分数墙 */
lab(4, '🧱', '2D 分数墙', '点一行里的格子，涂几份；同样长的就是相等的分数（分数的基本性质、约分、通分）', el => {
  const L = lab2d(el, { w: 900, hh: 470 }); const sel = { 2: 1 }; let row = 2;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 470, { f: '#FFFDF7', s: 'none', r: 0 }); const X = 90, W = 560, RH = 36, D0 = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12];
    const v = (sel[row] || 0) / row;
    D0.forEach((d, r) => { const y = 14 + r * (RH + 8); D.text(L.svg, X - 14, y + RH / 2, d === 1 ? '1' : `÷${d}`, { s: 15, w: 700, a: 'end', c: '#6D6472' });
      for (let k = 0; k < d; k++) { const g = D.g(0, 0, 'main'); L.svg.append(g.el); const on = d === row ? k < (sel[row] || 0) : false, eqk = Math.abs((k + 1) / d - v) < 1e-9;
        D.rect(g, X + k * W / d, y, W / d - 2, RH, { f: on ? '#F2B135' : eqk && v > 0 && d !== row ? '#BFE0F7' : '#fff', s: '#b9a77f', sw: 1.5, r: 4 });
        if (d > 1) D.mline(g, X + (k + 0.5) * W / d, y + RH / 2, `1/${d}`, { s: Math.min(18, W / d / 2.2), c: '#6D6472' }); else D.text(g, X + W / 2, y + RH / 2, '1', { s: 18, w: 700 });
        g.el.style.cursor = 'pointer'; g.el.onclick = () => { row = d; sel[d] = k + 1; draw(); }; } });
    if (v > 0) { D.line(L.svg, X + v * W, 8, X + v * W, 14 + D0.length * (RH + 8), { c: INK.red, w: 2.5, dash: '6 4' }); const eqs = D0.filter(d => Math.abs(Math.round(v * d) - v * d) < 1e-9).map(d => d === 1 ? '1' : `${Math.round(v * d)}/${d}`);
      D.text(L.svg, 780, 40, '和它相等的：', { s: 18, w: 700 }); eqs.forEach((t, i) => D.mline(L.svg, 780, 90 + i * 56, t, { s: 26, c: i === eqs.findIndex(x => x === fstr(Math.round(v * row), row)) ? INK.red : INK.sky }));
      D.mline(L.svg, 780, 440, `最简：${fstr(sel[row], row)}`, { s: 22, c: INK.red }); }
    L.say(v > 0 ? `涂了 ${row} 分之 ${sel[row]}。红线对齐的格子一样长：分子和分母同时乘或者除以相同的数（0 除外），分数的大小不变。` : '点一点任意一行的格子。');
  };
  L.btn('🎲 随便涂一个', () => { row = rc([2, 3, 4, 5, 6, 8, 9, 10, 12]); sel[row] = ri(1, row - 1); draw(); }, 'btn soft sm'); L.btn('清空', () => { for (const k in sel) delete sel[k]; draw(); }, 'btn ghost sm');
  el._t = () => { row = 4; sel[4] = 2; draw(); return '2/4'; }; draw();
});
/* 4 数轴上的分数 */
lab(4, '📏', '2D 数轴上的分数', '拖动小红点：看看它表示的分数是真分数还是假分数，能化成带分数、小数吗', el => {
  const L = lab2d(el, { w: 900, hh: 360 }); let d = 4, n = 5;
  const X0 = 80, X1 = 820, MAX = 3, X = v => X0 + v / MAX * (X1 - X0), Y = 170;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 360, { f: '#FFFDF7', s: 'none', r: 0 }); D.line(L.svg, X0 - 10, Y, X1 + 20, Y, { w: 4 });
    for (let k = 0; k <= MAX * d; k++) { const big = k % d === 0; D.line(L.svg, X(k / d), Y - (big ? 14 : 8), X(k / d), Y + (big ? 14 : 8), { w: big ? 3 : 2 }); if (big) D.text(L.svg, X(k / d), Y + 34, k / d, { s: 22, w: 700 }); else D.mline(L.svg, X(k / d), Y + 40, `${k}/${d}`, { s: 18, c: '#6D6472' }); }
    D.rect(L.svg, X0, Y - 6, X(Math.min(1, n / d)) - X0, 12, { f: '#BFE0F7', s: 'none', r: 3 }); if (n > d) D.rect(L.svg, X(1), Y - 6, X(n / d) - X(1), 12, { f: '#F7C6BF', s: 'none', r: 3 });
    const hd = D.circ(L.svg, X(n / d), Y, 13, { f: INK.red, s: '#fff', sw: 3 }); hd.style.cursor = 'grab';
    L.drag(hd, ([x]) => { const k = Math.round((x - X0) / (X1 - X0) * MAX * d); n = Math.max(1, Math.min(MAX * d, k)); draw(); });
    const kind = n < d ? '真分数（小于 1）' : '假分数（大于或等于 1）', dec = [2, 4, 5, 8, 10].includes(d) ? ds(n / d) : null;
    D.mline(L.svg, 200, 70, `${n}/${d}`, { s: 40, c: INK.red }); D.text(L.svg, 330, 70, kind, { s: 22, w: 700, c: n < d ? INK.sky : '#c0392b', a: 'start' });
    if (n >= d) D.mline(L.svg, 450, 280, `${n}/${d} = ${mstr(n, d)}`, { s: 30, c: INK.plum }); if (dec) D.text(L.svg, 450, 330, `= ${dec}（小数）`, { s: 22, w: 700, c: INK.jade });
    L.say(n < d ? `分子 ${n} 比分母 ${d} 小，在 0 和 1 之间，是真分数。` : `分子 ${n} ${n === d ? '等于' : '大于'}分母 ${d}，在 1 的${n === d ? '位置' : '右边'}，是假分数${n % d ? `，可以写成带分数` : `，就是整数 ${n / d}`}。`);
  };
  [2, 3, 4, 5, 6, 8].forEach(k => L.btn(`分母 ${k}`, () => { n = Math.max(1, Math.round(n / d * k)); d = k; draw(); }, k === 4 ? 'btn sm' : 'btn ghost sm'));
  el._t = () => { n = 7; d = 4; draw(); return mstr(7, 4); }; draw();
});
/* 4 铺地砖：公因数、公倍数 */
lab(4, '🟫', '2D 铺地砖', '正方形地砖铺长方形（找公因数）；长方形地砖拼正方形（找公倍数）。整块铺满才算成功', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let mode = 'gcd', A = 16, B = 12, s = 3, ta = 3, tb = 2, side = 4;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 });
    if (mode === 'gcd') { const k = Math.min(30, 560 / A, 360 / B), X = 30, Y = 30; D.rect(L.svg, X, Y, A * k, B * k, { f: '#F3E9D6', s: '#7a5a2b', sw: 3, r: 0 }); const nx = Math.floor(A / s), ny = Math.floor(B / s);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) D.rect(L.svg, X + i * s * k + 1, Y + j * s * k + 1, s * k - 2, s * k - 2, { f: (i + j) % 2 ? '#E8B97A' : '#D9A060', s: '#8a5a2b', sw: 1, r: 2 });
      const ok = A % s === 0 && B % s === 0; if (!ok) { if (A % s) D.rect(L.svg, X + nx * s * k, Y, (A - nx * s) * k, B * k, { f: '#F7B2A8', s: 'none', r: 0, o: 0.8 }); if (B % s) D.rect(L.svg, X, Y + ny * s * k, A * k, (B - ny * s) * k, { f: '#F7B2A8', s: 'none', r: 0, o: 0.8 }); }
      D.text(L.svg, X + A * k / 2, Y + B * k + 22, `${A} dm`, { s: 18, w: 700 }); D.text(L.svg, X + A * k + 8, Y + B * k / 2, `${B} dm`, { s: 18, w: 700, a: 'start' });
      D.text(L.svg, 760, 70, `地砖边长 ${s} dm`, { s: 22, w: 700 }); D.text(L.svg, 760, 120, ok ? '正好铺满 ✓' : '铺不满 ✗', { s: 26, w: 700, c: ok ? INK.jade : INK.red });
      D.text(L.svg, 760, 180, `${A} 的因数？${A % s ? '不是' : '是'}`, { s: 18, w: 700 }); D.text(L.svg, 760, 214, `${B} 的因数？${B % s ? '不是' : '是'}`, { s: 18, w: 700 }); D.text(L.svg, 760, 280, `最大能用 ${gcdN(A, B)} dm`, { s: 20, w: 700, c: INK.plum });
      L.say(ok ? `${s} 既是 ${A} 的因数，又是 ${B} 的因数，是它们的公因数，所以能正好铺满。` : `${s} 不是 ${A} 和 ${B} 的公因数，红色的地方铺不上整块的砖。`); }
    else { const k = Math.min(24, 340 / side), X = 40, Y = 30; D.rect(L.svg, X, Y, side * k, side * k, { f: '#F3E9D6', s: '#7a5a2b', sw: 3, r: 0 }); const nx = Math.floor(side / ta), ny = Math.floor(side / tb);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) D.rect(L.svg, X + i * ta * k + 1, Y + j * tb * k + 1, ta * k - 2, tb * k - 2, { f: (i + j) % 2 ? '#9CC8EE' : '#7FB3E6', s: '#2d5f8f', sw: 1, r: 2 });
      const ok = side % ta === 0 && side % tb === 0; if (side % ta) D.rect(L.svg, X + nx * ta * k, Y, (side - nx * ta) * k, side * k, { f: '#F7B2A8', s: 'none', r: 0, o: 0.8 }); if (side % tb) D.rect(L.svg, X, Y + ny * tb * k, side * k, (side - ny * tb) * k, { f: '#F7B2A8', s: 'none', r: 0, o: 0.8 });
      D.text(L.svg, X + side * k / 2, Y + side * k + 22, `边长 ${side} dm`, { s: 18, w: 700 });
      D.text(L.svg, 700, 70, `地砖：长 ${ta} dm，宽 ${tb} dm`, { s: 22, w: 700 }); D.text(L.svg, 700, 120, ok ? '拼成了正方形 ✓' : '拼不成 ✗', { s: 26, w: 700, c: ok ? INK.jade : INK.red });
      D.text(L.svg, 700, 180, `${side} 是 ${ta} 的倍数？${side % ta ? '不是' : '是'}`, { s: 18, w: 700 }); D.text(L.svg, 700, 214, `${side} 是 ${tb} 的倍数？${side % tb ? '不是' : '是'}`, { s: 18, w: 700 }); D.text(L.svg, 700, 280, `边长最小是 ${lcmN(ta, tb)} dm`, { s: 20, w: 700, c: INK.plum });
      L.say(ok ? `${side} 既是 ${ta} 的倍数，又是 ${tb} 的倍数，是它们的公倍数。` : `正方形的边长要既是 ${ta} 的倍数又是 ${tb} 的倍数才行。`); }
  };
  L.btn('正方形砖铺地面', () => { mode = 'gcd'; draw(); }); L.btn('长方形砖拼正方形', () => { mode = 'lcm'; draw(); });
  L.btn('边长 +1', () => { if (mode === 'gcd') s = Math.min(B, s + 1); else side = Math.min(24, side + 1); draw(); }, 'btn soft sm'); L.btn('边长 −1', () => { if (mode === 'gcd') s = Math.max(1, s - 1); else side = Math.max(1, side - 1); draw(); }, 'btn ghost sm');
  L.btn('🎲 换一换', () => { if (mode === 'gcd') { const [a, b] = gcdPair(); A = Math.max(a, b); B = Math.min(a, b); if (A > 24) { A = 16; B = 12; } s = 1; } else { ta = ri(2, 5); tb = ri(2, 4); side = 1; } draw(); }, 'btn ghost sm');
  el._t = () => { mode = 'gcd'; s = 4; draw(); return 'gcd 4'; }; draw();
});
/* 5 钟面上的旋转 */
lab(5, '🕐', '2D 钟面上的旋转', '让指针绕点 O 转一转：顺时针还是逆时针？转了多少度？', el => {
  const L = lab2d(el, { w: 900, hh: 400 }); let start = 12, pos = 12, turned = 0;
  const draw = (ang) => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 400, { f: '#FFFDF7', s: 'none', r: 0 }); const C = [230, 200], R = 170; D.circ(L.svg, C[0], C[1], R, { f: '#fff', s: '#555', sw: 5 });
    for (let k = 1; k <= 12; k++) { const t = k * Math.PI / 6; D.text(L.svg, C[0] + (R - 30) * Math.sin(t), C[1] - (R - 30) * Math.cos(t), k, { s: 26, w: 700 }); }
    for (let k = 0; k < 60; k++) { const t = k * Math.PI / 30; D.line(L.svg, C[0] + (R - 6) * Math.sin(t), C[1] - (R - 6) * Math.cos(t), C[0] + (R - (k % 5 ? 12 : 18)) * Math.sin(t), C[1] - (R - (k % 5 ? 12 : 18)) * Math.cos(t), { c: '#999', w: k % 5 ? 1 : 2.5 }); }
    const hand = (a, c, w, dash) => D.line(L.svg, C[0], C[1], C[0] + (R - 54) * Math.sin(a), C[1] - (R - 54) * Math.cos(a), { c, w, dash });
    hand(start * Math.PI / 6, '#aaa', 5, '8 6'); hand(ang ?? pos * Math.PI / 6, INK.red, 7); D.circ(L.svg, C[0], C[1], 9, { f: INK.ink, s: 'none' }); D.text(L.svg, C[0] + 16, C[1] + 20, 'O', { s: 20, w: 700, c: INK.red });
    D.text(L.svg, 640, 90, `从“${start}”到“${pos}”`, { s: 28, w: 700 }); D.text(L.svg, 640, 150, turned === 0 ? '还没转' : `${turned > 0 ? '顺' : '逆'}时针旋转了 ${Math.abs(turned)}°`, { s: 28, w: 700, c: INK.red });
    D.text(L.svg, 640, 220, '每走 1 个数：30°', { s: 20, w: 700, c: INK.sky }); D.text(L.svg, 640, 260, '旋转三要素：', { s: 20, w: 700 }); D.text(L.svg, 640, 294, '中心（点 O）、方向、角度', { s: 20, w: 700, c: INK.plum });
    L.say('描述旋转，要说清楚绕哪个点、按什么方向、旋转了多少度。钟面上相邻两个数之间是 30°。');
  };
  const turn = async deg => { const a0 = pos * Math.PI / 6, k = deg / 30; for (let t = 1; t <= 12; t++) { draw(a0 + deg * Math.PI / 180 * t / 12); await new Promise(r => setTimeout(r, 25)); } pos = ((pos + k - 1) % 12 + 12) % 12 + 1; turned += deg; draw(); };
  L.btn('顺时针 30°', () => turn(30)); L.btn('顺时针 90°', () => turn(90)); L.btn('逆时针 30°', () => turn(-30), 'btn soft sm'); L.btn('逆时针 90°', () => turn(-90), 'btn soft sm'); L.btn('从这里重新开始', () => { start = pos; turned = 0; draw(); }, 'btn ghost sm');
  el._t = () => { pos = 3; turned = 90; draw(); return '12→3 cw 90'; }; draw();
});
/* 5 方格纸上旋转 */
lab(5, '📐', '2D 方格纸上旋转', '三角形 AOB 绕点 O 旋转 90°：先找点 A′、B′，再连线。旋转后形状大小不变', el => {
  const L = lab2d(el, { w: 900, hh: 440 }); let ang = 0, A = [0, 4], B = [2, 0];
  const S = 34, O = [300, 220], P = ([x, y], a) => { const r = -a * Math.PI / 180, X = x * Math.cos(r) - y * Math.sin(r), Y = x * Math.sin(r) + y * Math.cos(r); return [O[0] + X * S, O[1] - Y * S]; };
  const draw = (a = ang) => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 440, { f: '#FFFDF7', s: 'none', r: 0 }); for (let i = -6; i <= 6; i++) { D.line(L.svg, O[0] + i * S, O[1] - 6 * S, O[0] + i * S, O[1] + 6 * S, { c: '#d7e6f0', w: 1 }); D.line(L.svg, O[0] - 6 * S, O[1] + i * S, O[0] + 6 * S, O[1] + i * S, { c: '#d7e6f0', w: 1 }); }
    D.poly(L.svg, [O, P(A, 0), P(B, 0)], { f: 'none', c: '#aaa', w: 2.5, dash: '6 5' });
    D.poly(L.svg, [O, P(A, a), P(B, a)], { f: 'rgba(242,177,53,.45)', c: '#c0392b', w: 3 });
    const Aa = P(A, a), Bb = P(B, a); D.text(L.svg, P(A, 0)[0] - 14, P(A, 0)[1] - 12, 'A', { s: 18, w: 700, c: '#999' }); D.text(L.svg, P(B, 0)[0] + 12, P(B, 0)[1] + 16, 'B', { s: 18, w: 700, c: '#999' });
    if (a) { D.text(L.svg, Aa[0] + 14, Aa[1] - 12, 'A′', { s: 18, w: 700, c: INK.red }); D.text(L.svg, Bb[0] + 14, Bb[1] + 14, 'B′', { s: 18, w: 700, c: INK.red }); }
    D.circ(L.svg, O[0], O[1], 7, { f: INK.ink, s: 'none' }); D.text(L.svg, O[0] - 16, O[1] + 18, 'O', { s: 18, w: 700 });
    const lab2 = ang % 360 === 0 ? '原来的位置' : `${ang > 0 ? '顺' : '逆'}时针 ${Math.abs(ang)}°`;
    D.text(L.svg, 690, 70, lab2, { s: 26, w: 700, c: INK.red }); D.text(L.svg, 690, 130, `OA = OA′ = ${Math.hypot(...A)} 格`, { s: 20, w: 700 }); D.text(L.svg, 690, 166, `OB = OB′ = ${Math.hypot(...B)} 格`, { s: 20, w: 700 });
    D.text(L.svg, 690, 220, '点 O 的位置不变', { s: 20, w: 700, c: INK.sky }); D.text(L.svg, 690, 256, '每条边都转了同样的角度', { s: 20, w: 700, c: INK.sky }); D.text(L.svg, 690, 292, '形状、大小不变', { s: 20, w: 700, c: INK.sky });
    L.say('画旋转后的图形：先找关键点。点 A′ 要在 OA 转过 90° 的方向上，OA′ 和 OA 一样长；点 B′ 也一样。最后连线。');
  };
  const rot = async d => { const a0 = ang; for (let t = 1; t <= 15; t++) { draw(a0 + d * t / 15); await new Promise(r => setTimeout(r, 30)); } ang = a0 + d; draw(); };
  L.btn('顺时针 90°', () => rot(90)); L.btn('逆时针 90°', () => rot(-90), 'btn soft sm'); L.btn('回到原处', () => { ang = 0; draw(); }, 'btn ghost sm'); L.btn('🎲 换一个三角形', () => { A = [0, ri(2, 5)]; B = [ri(2, 5), 0]; ang = 0; draw(); }, 'btn ghost sm');
  el._t = () => { ang = 90; draw(); return 'cw 90'; }; draw();
});
/* 6 分数加减 */
lab(6, '➕', '2D 分数加减', '两个分数相加（相减）：分母不同，先通分，把分数单位变成一样的', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); let f1 = [1, 8], f2 = [1, 4], op = '+', tong = false;
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); const Lc = lcmN(f1[1], f2[1]), X = 70, W = 560, H = 46;
    const bar = (y, n, d, c, t) => { const dd = tong ? Lc : d, nn = tong ? n * Lc / d : n; D.fbar(L.svg, X, y, W, H, nn, dd, { f: c }); D.mline(L.svg, X + W + 70, y + H / 2, t || `${nn}/${dd}`, { s: 26, c }); };
    bar(40, f1[0], f1[1], '#F2B135'); bar(130, f2[0], f2[1], '#3D8FD1');
    const N = op === '+' ? f1[0] * Lc / f1[1] + f2[0] * Lc / f2[1] : f1[0] * Lc / f1[1] - f2[0] * Lc / f2[1];
    D.text(L.svg, X - 34, 153, op, { s: 34, w: 700 });
    if (tong) { if (N >= 0 && N <= Lc) { D.fbar(L.svg, X, 240, W, H, N, Lc, { f: INK.red }); } D.mline(L.svg, 450, 340, `${f1[0]}/${f1[1]} ${op === '+' ? '+' : '−'} ${f2[0]}/${f2[1]} = ${f1[0] * Lc / f1[1]}/${Lc} ${op === '+' ? '+' : '−'} ${f2[0] * Lc / f2[1]}/${Lc} = ${N}/${Lc}${fstr(N, Lc) !== `${N}/${Lc}` ? ' = ' + mstr(N, Lc) : ''}`, { s: 26, c: INK.red }); }
    else D.text(L.svg, 450, 300, f1[1] === f2[1] ? '分母相同，可以直接加减分子' : '分数单位不同，不能直接加减。点“通分”', { s: 22, w: 700, c: INK.plum });
    L.say(tong ? `${f1[1]} 和 ${f2[1]} 的最小公倍数是 ${Lc}：把两个分数都化成以 ${Lc} 为分母的分数，分数单位相同了，分子就能直接${op === '+' ? '相加' : '相减'}。` : '看看两条分数条：它们的每一小格一样大吗？');
  };
  L.btn('通分', () => { tong = true; draw(); }); L.btn('+ / −', () => { op = op === '+' ? '−' : '+'; if (op === '−' && f1[0] / f1[1] < f2[0] / f2[1]) [f1, f2] = [f2, f1]; draw(); }, 'btn soft sm');
  L.btn('🎲 换两个分数', () => { const p = () => { for (;;) { const d = rc([2, 3, 4, 5, 6, 8, 10, 12]), n = ri(1, d - 1); if (gcdN(n, d) === 1) return [n, d]; } }; for (;;) { f1 = p(); f2 = p(); if (lcmN(f1[1], f2[1]) <= 24) break; } if (op === '−' && f1[0] / f1[1] < f2[0] / f2[1]) [f1, f2] = [f2, f1]; tong = false; draw(); }, 'btn ghost sm');
  el._t = () => { tong = true; draw(); return '1/8+1/4=3/8'; }; draw();
});
/* 7 画折线统计图 */
lab(7, '📈', '2D 画折线统计图', '上下拖动每一年的点，画出折线统计图；看看数量是怎样变化的', el => {
  const L = lab2d(el, { w: 900, hh: 420 }); const yrs = ['2010', '2012', '2014', '2016', '2018', '2020'], book = [1574, 1635, 1667, 1786, 1523, 1200]; let v = [1000, 1000, 1000, 1000, 1000, 1000];
  const X0 = 110, X1 = 640, Y0 = 370, Y1 = 50, MAX = 2000, Xi = i => X0 + (i + 0.5) * (X1 - X0) / yrs.length, Yv = x => Y0 - x / MAX * (Y0 - Y1);
  const draw = () => {
    L.clear(); D.rect(L.svg, 0, 0, 900, 420, { f: '#FFFDF7', s: 'none', r: 0 }); D.text(L.svg, (X0 + X1) / 2, 24, '全国出生人口数（万人）', { s: 18, w: 700 });
    for (let k = 0; k <= 4; k++) { const y = Yv(k * 500); D.line(L.svg, X0, y, X1, y, { c: k ? '#e3e8ee' : '#555', w: k ? 1 : 2 }); D.text(L.svg, X0 - 8, y, k * 500, { s: 14, a: 'end', c: '#555' }); }
    yrs.forEach((t, i) => D.text(L.svg, Xi(i), Y0 + 22, t, { s: 15 }));
    D.path(L.svg, 'M' + v.map((x, i) => `${Xi(i)} ${Yv(x)}`).join(' L'), { c: INK.red, w: 3 });
    v.forEach((x, i) => { const c = D.circ(L.svg, Xi(i), Yv(x), 11, { f: INK.red, s: '#fff', sw: 3 }); c.style.cursor = 'ns-resize'; D.text(L.svg, Xi(i), Yv(x) - 22, x, { s: 14, w: 700, c: INK.red });
      L.drag(c, ([, y]) => { v[i] = Math.max(0, Math.min(MAX, Math.round((Y0 - y) / (Y0 - Y1) * MAX / 10) * 10)); draw(); }); });
    const d = v.slice(1).map((x, i) => x - v[i]), up = d.indexOf(Math.max(...d)), dn = d.indexOf(Math.min(...d));
    D.text(L.svg, 770, 80, '变化：', { s: 20, w: 700 }); D.text(L.svg, 770, 120, d[up] > 0 ? `增长最多：${yrs[up]}～${yrs[up + 1]}` : '没有增长', { s: 16, w: 700, c: INK.jade }); D.text(L.svg, 770, 156, d[dn] < 0 ? `下降最多：${yrs[dn]}～${yrs[dn + 1]}` : '没有下降', { s: 16, w: 700, c: INK.red });
    L.say('折线统计图：先描点，再按顺序连线。线往上是增加，往下是减少；越陡，变化越大。点“课本数据”看看真实的变化。');
  };
  L.btn('课本数据', () => { v = book.slice(); draw(); }); L.btn('重来', () => { v = v.map(() => 1000); draw(); }, 'btn ghost sm');
  el._t = () => { v = book.slice(); draw(); return 'book'; }; draw();
});
