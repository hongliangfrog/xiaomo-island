'use strict';
/* 三年级上册 第 8（实验室）～9 单元 */
lab(8, '🍕', '切蛋糕', '选平均分成几份，再点一点涂色', el => {
  const D = h('input', { type: 'range', min: 2, max: 10, value: 4 }); let shaded = new Set(), kind = 'circle';
  const pic = h('div', { style: { cursor: 'pointer' } }), say = h('div', { class: 'big-num' });
  const draw = () => {
    const d = +D.value; shaded = new Set([...shaded].filter(i => i < d));
    pic.innerHTML = fracSVG(0, d, kind, 300);
    $$('[data-i]', pic).forEach(p => { if (shaded.has(+p.dataset.i)) p.setAttribute('fill', '#F2B135'); p.onclick = () => { const i = +p.dataset.i; shaded.has(i) ? shaded.delete(i) : shaded.add(i); Sfx.tap(); draw(); }; });
    say.innerHTML = shaded.size ? `涂色部分是 ${shaded.size}/${d}` + (shaded.size === d ? '，也就是 1 个整体！' : '') : `平均分成 ${d} 份，每份是 1/${d}`;
  };
  D.oninput = draw;
  el.append(h('div', { class: 'row' }, '平均分成', D, '份', h('button', { class: 'btn ghost sm', onclick: () => { kind = kind === 'circle' ? 'bar' : 'circle'; draw(); } }, '换成长条 / 圆')), h('div', { class: 'lab-row' }, pic, say)); draw();
});

/* 9 数学广角——集合 */
skill('venn', 9, '重叠问题', () => {
  const both = ri(2, 6), a = both + ri(2, 8), b = both + ri(2, 8), names = rc([['跳绳', '踢毽子'], ['美术组', '音乐组'], ['语文100分', '数学100分']]);
  const pic = `<svg viewBox="0 0 360 190" width="360"><circle cx="135" cy="95" r="80" fill="#3D8FD155" stroke="#3D8FD1" stroke-width="3"/><circle cx="225" cy="95" r="80" fill="#F2B13555" stroke="#D9A21B" stroke-width="3"/>
    <text x="95" y="20" font-size="16">${names[0]} ${a}人</text><text x="200" y="20" font-size="16">${names[1]} ${b}人</text><text x="180" y="100" text-anchor="middle" font-size="18">都参加 ${both}</text></svg>`;
  return { pic, q: `参加${names[0]}的有 ${a} 人，参加${names[1]}的有 ${b} 人，两项都参加的有 ${both} 人。一共有 ⟦⟧ 人。`, a: a + b - both, explain: `两项都参加的 ${both} 人被算了两次，要减去一次：${a}+${b}−${both}=${a + b - both}（人）。` };
});
lab(9, '⭕', '会飞还是会游', '把动物放进圆圈：会飞、会游泳、都会', el => {
  const items = [['🐦', 'f'], ['🦋', 'f'], ['🐝', 'f'], ['🐟', 's'], ['🐠', 's'], ['🐧', 's'], ['🦆', 'b'], ['🦢', 'b']];
  let sel = null, left = items.length;
  const pool = h('div', { class: 'combo-pick' }), zoneEls = {};
  const stage = h('div', { style: { position: 'relative', width: '440px', maxWidth: '100%', height: '260px' }, html: `<svg viewBox="0 0 440 260" width="100%" style="position:absolute;inset:0"><circle cx="160" cy="130" r="115" fill="#3D8FD133" stroke="#3D8FD1" stroke-width="3"/><circle cx="280" cy="130" r="115" fill="#2FA58A33" stroke="#2FA58A" stroke-width="3"/></svg>` });
  for (const [k, t, st] of [['f', '只会飞', { left: '50px', top: '70px', width: '90px', height: '120px' }], ['b', '都会', { left: '180px', top: '70px', width: '80px', height: '120px' }], ['s', '只会游', { left: '300px', top: '70px', width: '90px', height: '120px' }]]) {
    zoneEls[k] = h('div', { style: { fontSize: '28px' } });
    stage.append(h('button', { style: Object.assign({ position: 'absolute', border: 0, background: 'transparent', cursor: 'pointer' }, st), onclick: () => {
      if (!sel) return toast('先点一个动物');
      if (sel.k === k) { Sfx.ok(); zoneEls[k].append(sel.e); sel.b.remove(); sel = null; if (!--left) { confetti(); toast('鸭子和天鹅既会飞又会游，放在两个圈重叠的地方！'); } } else { Sfx.bad(); shake(sel.b); }
    } }, h('div', { style: { fontSize: '16px' } }, t), zoneEls[k]));
  }
  items.forEach(([e, k]) => { const b = h('button', null, e); b.onclick = () => { $$('button', pool).forEach(x => x.classList.remove('on')); b.classList.add('on'); sel = { e, k, b }; Sfx.tap(); }; pool.append(b); });
  el.append(pool, stage);
});
