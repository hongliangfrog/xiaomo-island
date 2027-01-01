'use strict';
/* 三年级上册 第 6（实验室）～9 单元 */
lab(6, '🟦', '面积图看乘法', '把乘数拆成整十和一，看看两块合起来是多少', el => {
  const A = h('input', { type: 'range', min: 11, max: 39, value: 24 }), B = h('input', { type: 'range', min: 2, max: 9, value: 3 });
  const pic = h('div'), say = h('div', { class: 'explain', style: { background: '#fff' } });
  const draw = () => {
    const a = +A.value, b = +B.value, t = a - a % 10, o = a % 10, u = 18, W = a * u + 40;
    let s = `<svg viewBox="0 0 ${W} ${b * u + 60}" width="100%">`;
    s += `<rect x="20" y="30" width="${t * u}" height="${b * u}" fill="#9DC3E6" stroke="#3D8FD1" stroke-width="3"/><rect x="${20 + t * u}" y="30" width="${o * u}" height="${b * u}" fill="#FFD98A" stroke="#D9A21B" stroke-width="3"/>`;
    for (let i = 1; i < a; i++) s += `<line x1="${20 + i * u}" y1="30" x2="${20 + i * u}" y2="${30 + b * u}" stroke="#fff" stroke-opacity=".6"/>`;
    for (let j = 1; j < b; j++) s += `<line x1="20" y1="${30 + j * u}" x2="${20 + a * u}" y2="${30 + j * u}" stroke="#fff" stroke-opacity=".6"/>`;
    s += `<text x="${20 + t * u / 2}" y="22" text-anchor="middle" font-size="18">${t}</text><text x="${20 + t * u + o * u / 2}" y="22" text-anchor="middle" font-size="18">${o}</text>`;
    s += `<text x="${20 + t * u / 2}" y="${36 + b * u / 2}" text-anchor="middle" font-size="20" fill="#1d4f7a">${t}×${b}=${t * b}</text>` + (o ? `<text x="${20 + t * u + o * u / 2}" y="${36 + b * u / 2}" text-anchor="middle" font-size="16" fill="#7a5a10">${o}×${b}=${o * b}</text>` : '') + '</svg>';
    pic.innerHTML = s; say.innerHTML = `${a}×${b} = ${t}×${b} + ${o}×${b} = ${t * b} + ${o * b} = <b>${a * b}</b>。竖式里，先算的是右边小块，再算左边大块。`;
  };
  A.oninput = B.oninput = draw; el.append(h('div', { class: 'row' }, '两位数', A, '乘', B), pic, say); draw();
});

/* 7 长方形和正方形 */
skill('perimRect', 7, '长方形的周长', () => { const w = ri(3, 9), hh = ri(2, Math.max(2, w - 1)); return { pic: rectSVG(w, hh, { unit: 26 }), q: `这个长方形的周长是 ⟦⟧ 厘米。`, a: 2 * (w + hh), explain: `周长 = (长+宽)×2 = (${w}+${hh})×2 = ${2 * (w + hh)}（厘米）。也可以四条边加起来：${w}+${hh}+${w}+${hh}。` }; });
skill('perimSq', 7, '正方形的周长', () => { const a = ri(2, 9); return rc([{ pic: rectSVG(a, a, { unit: 26, label: [a + '厘米', ''] }), q: `正方形的边长是 ${a} 厘米，周长是 ⟦⟧ 厘米。`, a: 4 * a, explain: `正方形 4 条边一样长：${a}×4=${4 * a}（厘米）。` },
  { q: `一个正方形的周长是 ${4 * a} 厘米，它的边长是 ⟦⟧ 厘米。`, a, explain: `周长是 4 条边的和，边长 = 周长 ÷ 4 = ${4 * a}÷4=${a}（厘米）。` }]); });
lab(7, '🐜', '小蚂蚁绕一圈', '在方格纸上拖出一个长方形，看看周长怎么算', el => gridLab(el, { showArea: false }));

/* 8 分数的初步认识 */
skill('fracRead', 8, '认识几分之几', () => { const d = ri(2, 8), n = ri(1, d - 1); return { pic: fracSVG(n, d, rc(['circle', 'bar'])), q: `涂色部分占整个图形的 ⟦⟧ / ⟦⟧（先填分子，再填分母）`, a: [n, d], explain: `把整个图形平均分成 ${d} 份，涂了 ${n} 份，就是 ${n}/${d}。分母 ${d} 是"平均分成几份"，分子 ${n} 是"取了几份"。` }; });
skill('fracCmp', 8, '比较分数大小', () => {
  if (Math.random() < .5) { const d1 = ri(2, 9); let d2 = ri(2, 9); while (d2 === d1) d2 = ri(2, 9); const a = d1 < d2 ? '>' : '<'; return { type: 'choice', q: `1/${d1} ○ 1/${d2}`, a, opts: ['>', '<', '='], pic: `<div style="display:flex;gap:30px;justify-content:center">${fracSVG(1, d1, 'circle', 120)}${fracSVG(1, d2, 'circle', 120)}</div>`, explain: `同样大的饼，分的份数越多，每一份越小。所以 1/${d1} ${a} 1/${d2}。` }; }
  const d = ri(4, 9), n1 = ri(1, d - 1); let n2 = ri(1, d - 1); while (n2 === n1) n2 = ri(1, d - 1); const a = n1 > n2 ? '>' : '<';
  return { type: 'choice', q: `${n1}/${d} ○ ${n2}/${d}`, a, opts: ['>', '<', '='], explain: `分母一样，就是每份一样大，份数多的大：${n1}/${d} ${a} ${n2}/${d}。` };
});
skill('fracAdd', 8, '同分母分数加减', () => {
  const d = ri(4, 9), a = ri(1, d - 2), b = ri(1, d - 1 - a);
  return rc([{ q: `${a}/${d} + ${b}/${d} = ⟦⟧ / ⟦⟧`, a: [a + b, d], explain: `${a} 个 1/${d} 加 ${b} 个 1/${d} 是 ${a + b} 个 1/${d}，分母不变。` },
    { q: `1 − ${a}/${d} = ⟦⟧ / ⟦⟧`, a: [d - a, d], explain: `1 可以看成 ${d}/${d}，${d}/${d} − ${a}/${d} = ${d - a}/${d}。` }]);
});
skill('fracOf', 8, '求一个数的几分之一', () => { const d = rc([2, 3, 4, 5, 6]), k = ri(2, 5); return { q: `${d * k} 个苹果平均分成 ${d} 份，每份是这些苹果的 1/${d}，是 ⟦⟧ 个。`, a: k, pic: `<div style="font-size:26px;line-height:1.3">${Array.from({ length: d }, () => '<span class="ring">' + '🍎'.repeat(k) + '</span>').join('')}</div>`, explain: `${d * k}÷${d}=${k}（个）。` }; });
