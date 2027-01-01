'use strict';
/* 上下册共用的实验室：方格纸（周长 / 面积） */
function gridLab(el, { showArea }) {
  const N = 14, U = 34, cv = h('canvas', { class: 'gridlab', width: N * U + 2, height: 10 * U + 2, style: { maxWidth: '100%' } });
  const st = h('div', { class: 'lab-stats' }), found = new Set(), list = h('div', { class: 'chips' });
  const goal = showArea ? 12 : 16, need = showArea ? 3 : 4;
  let a = null, b = null, ant = 0, raf = 0;
  const ctx = cv.getContext('2d');
  const cell = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(N, Math.round((e.clientX - r.left) / r.width * N))), Math.max(0, Math.min(10, Math.round((e.clientY - r.top) / r.height * 10)))]; };
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.strokeStyle = '#d9e6f2'; ctx.lineWidth = 1;
    for (let i = 0; i <= N; i++) { ctx.beginPath(); ctx.moveTo(i * U + 1, 0); ctx.lineTo(i * U + 1, 10 * U + 1); ctx.stroke(); }
    for (let j = 0; j <= 10; j++) { ctx.beginPath(); ctx.moveTo(0, j * U + 1); ctx.lineTo(N * U + 1, j * U + 1); ctx.stroke(); }
    if (!a || !b) { st.innerHTML = '<b>拖一拖</b>在方格纸上按住拖动，画一个长方形。每小格边长 1 厘米。'; return; }
    const x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), w = Math.abs(a[0] - b[0]), hh = Math.abs(a[1] - b[1]);
    if (showArea) {
      ctx.fillStyle = '#E3EFFA'; ctx.fillRect(x0 * U + 1, y0 * U + 1, w * U, hh * U); ctx.fillStyle = '#3D8FD1'; ctx.font = '14px sans-serif';
      for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) ctx.fillText(j * w + i + 1, x0 * U + i * U + 8, y0 * U + j * U + 22);
    }
    ctx.strokeStyle = '#E05A47'; ctx.lineWidth = 4; ctx.strokeRect(x0 * U + 1, y0 * U + 1, w * U, hh * U);
    const P = 2 * (w + hh);
    if (P && !showArea) {
      const seg = [w, hh, w, hh], pts = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + hh], [x0, y0 + hh]];
      let left = ant % P, i = 0; while (left > seg[i]) { left -= seg[i]; i = (i + 1) % 4; }
      const [px, py] = pts[i], [qx, qy] = pts[(i + 1) % 4], t = seg[i] ? left / seg[i] : 0;
      ctx.font = '22px serif'; ctx.fillText('🐜', (px + (qx - px) * t) * U - 10, (py + (qy - py) * t) * U + 8);
    }
    st.innerHTML = `长 <b>${w}</b> 厘米，宽 <b>${hh}</b> 厘米<br>周长 = (${w}+${hh})×2 = <b>${P}</b> 厘米` + (showArea ? `<br>面积 = ${w}×${hh} = <b>${w * hh}</b> 平方厘米` : '') + (w === hh && w ? '<br>这是一个正方形！' : '');
  }
  let down = false;
  cv.onpointerdown = e => { down = true; a = cell(e); b = a; cv.setPointerCapture(e.pointerId); draw(); };
  cv.onpointermove = e => { if (down) { b = cell(e); draw(); } };
  cv.onpointerup = () => {
    down = false; if (!a || !b) return;
    const w = Math.abs(a[0] - b[0]), hh = Math.abs(a[1] - b[1]), k = [Math.max(w, hh), Math.min(w, hh)].join('×');
    const hit = showArea ? w * hh === goal : 2 * (w + hh) === goal;
    if (w && hh && hit && !found.has(k)) { found.add(k); Sfx.ok(); list.append(h('span', { class: 'chip' }, k)); if (found.size === need) { confetti(); toast(`一共能画出 ${need} 种！`); } }
  };
  const loop = () => { ant += 0.05; draw(); raf = requestAnimationFrame(loop); }; loop(); onLeave(() => cancelAnimationFrame(raf));
  el.append(h('div', { class: 'lab-row' }, cv, h('div', null, st, h('div', { class: 'q-card', style: { marginTop: '12px' } },
    showArea ? '🎯 挑战：画出面积是 12 平方厘米的长方形，能画出几种？（长和宽都是整厘米）' : '🎯 挑战：画出周长是 16 厘米的长方形，能画出几种？', list))));
}
