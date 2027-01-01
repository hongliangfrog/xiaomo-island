'use strict';
/* 三年级上册 第 4（实验室）～7 单元 */
lab(4, '🧱', '计数块：满十进一', '用计数块摆一摆，看竖式里的"进位"是怎么来的', el => {
  let A = 368, B = 257, stage = 0;
  const blocks = h('div'), col = h('div', { class: 'explain', style: { background: '#fff' } }), msg = h('div', { class: 'narr' });
  const pvRow = (n, lbl) => { const d = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; return h('div', null, h('div', { class: 'pv-lbl' }, lbl), h('div', { class: 'pv' }, h('div', { class: 'grp' }, ...Array.from({ length: d[0] }, () => h('i', { class: 'h' }))), h('div', { class: 'grp' }, ...Array.from({ length: d[1] }, () => h('i', { class: 't' }))), h('div', { class: 'grp' }, ...Array.from({ length: d[2] }, () => h('i', { class: 'o' }))))); };
  const steps = () => {
    const o = A % 10 + B % 10, t = Math.floor(A / 10) % 10 + Math.floor(B / 10) % 10 + (o >= 10 ? 1 : 0), hd = Math.floor(A / 100) + Math.floor(B / 100) + (t >= 10 ? 1 : 0);
    return [`先摆出 ${A} 和 ${B}：蓝色是百，黄色是十，红色是一。`,
      `个位：${A % 10}+${B % 10}=${o}。${o >= 10 ? `满 10 个一，换成 1 个十，个位写 ${o % 10}，向十位进 1。` : '不满十，直接写。'}`,
      `十位：${Math.floor(A / 10) % 10}+${Math.floor(B / 10) % 10}${o >= 10 ? '+1' : ''}=${t}。${t >= 10 ? `满 10 个十，换成 1 个百，十位写 ${t % 10}，向百位进 1。` : ''}`,
      `百位：${Math.floor(A / 100)}+${Math.floor(B / 100)}${t >= 10 ? '+1' : ''}=${hd}。所以 ${A}+${B}=${A + B}。`];
  };
  const draw = () => {
    blocks.innerHTML = ''; blocks.append(pvRow(A, '第一个数 ' + A), pvRow(B, '第二个数 ' + B));
    if (stage >= 3) blocks.append(pvRow(A + B, '合起来 ' + (A + B)));
    msg.textContent = steps()[stage]; col.innerHTML = colExplain(A, B, '+').split('<br>').slice(0, stage + 1).join('<br>');
  };
  el.append(h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', onclick: () => { A = ri(105, 689); B = ri(105, 999 - A); stage = 0; draw(); } }, '🎲 换两个数'),
    h('button', { class: 'btn', onclick: () => { stage = Math.min(3, stage + 1); Sfx.pop(); draw(); } }, '下一步 →'), h('button', { class: 'btn ghost sm', onclick: () => { stage = 0; draw(); } }, '重来')), msg, blocks, col);
  draw();
});

/* 5 倍的认识 */
function dotRows(a, k) {
  if (a * k > 45) return '';
  const one = c => `<span class="counter" style="--c:${c}"></span>`;
  return `<div style="text-align:left;font-size:18px;display:inline-block">🔵 <span class="ring">${one('#3D8FD1').repeat(a)}</span><br>🟡 ${Array.from({ length: k }, () => '<span class="ring">' + one('#F2B135').repeat(a) + '</span>').join('')}</div>`;
}
skill('timesOf', 5, '求一个数的几倍', () => { const a = ri(2, 9), k = ri(2, 9); return { q: `${a} 的 ${k} 倍是 ⟦⟧。`, a: a * k, pic: dotRows(a, k), explain: `${a} 的 ${k} 倍就是 ${k} 个 ${a}，${a}×${k}=${a * k}。` }; });
skill('howManyTimes', 5, '求一个数是另一个数的几倍', () => { const a = ri(2, 9), k = ri(2, 9); return { q: `${a * k} 是 ${a} 的 ⟦⟧ 倍。`, a: k, pic: dotRows(a, k), explain: `看 ${a * k} 里面有几个 ${a}，用除法：${a * k}÷${a}=${k}。` }; });
lab(5, '🫘', '圈一圈：几倍', '第二行有几个第一行那么多，就是几倍', el => {
  const A = h('input', { type: 'range', min: 2, max: 6, value: 3 }), K = h('input', { type: 'range', min: 1, max: 6, value: 4 });
  const box = h('div', { style: { fontSize: '20px', minHeight: '140px' } }), say = h('div', { class: 'big-num', style: { fontSize: '30px' } });
  const draw = () => { const a = +A.value, k = +K.value; box.innerHTML = dotRows(a, k); say.textContent = `🟡 是 🔵 的 ${k} 倍：${a}×${k}=${a * k}，${a * k}÷${a}=${k}`; };
  A.oninput = K.oninput = draw;
  el.append(h('div', { class: 'row' }, '一份有', A, '几份', K), box, say); draw();
});

/* 6 多位数乘一位数 */
skill('mulOral', 6, '口算乘法', () => rc([
  (() => { const a = ri(2, 9) * 10, b = ri(2, 9); return { q: `${a} × ${b} = ⟦⟧`, a: a * b, explain: `${a / 10} 个十乘 ${b} 是 ${a / 10 * b} 个十，就是 ${a * b}。` }; })(),
  (() => { const a = ri(2, 9) * 100, b = ri(2, 4); return { q: `${a} × ${b} = ⟦⟧`, a: a * b, explain: `${a / 100} 个百乘 ${b} 是 ${a / 100 * b} 个百，就是 ${a * b}。` }; })(),
  (() => { const a = ri(11, 34), b = ri(2, 3); return { q: `${a} × ${b} = ⟦⟧`, a: a * b, explain: `把 ${a} 分成 ${a - a % 10} 和 ${a % 10}：${a - a % 10}×${b}=${(a - a % 10) * b}，${a % 10}×${b}=${a % 10 * b}，合起来 ${a * b}。` }; })()]));
skill('colMul', 6, '乘法竖式', () => {
  const a = Math.random() < .5 ? ri(23, 98) : ri(112, 489), b = ri(2, 9);
  return { type: 'col', col: { top: a, bot: b, op: '×', res: a * b }, q: '用竖式计算', explain: `${a}×${b}=${a * b}。先用 ${b} 乘个位 ${a % 10} 得 ${a % 10 * b}，${a % 10 * b >= 10 ? '个位写 ' + a % 10 * b % 10 + '，向十位进 ' + Math.floor(a % 10 * b / 10) : '直接写'}；再乘十位，别忘了加上进上来的数。` };
});
