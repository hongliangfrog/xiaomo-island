'use strict';
/* ============ 人教版数学六年级下册：3D 实验室
   圆柱的展开（Blender 罐头盒 + 会展开的商标纸）、圆柱切拼（切成扇形块拼成近似长方体）、瓶子倒过来（Blender 水瓶）、
   等底等高倒沙子（圆锥倒三次装满圆柱）、自行车里的数学（Blender 齿轮 + 六上的自行车车轮） ============ */
const glb6x = async (el, name) => { if (!K3.glb['6下-solids']) return null; try { const o = await K3.obj('6下-solids', name); el._glb = true; return o; } catch (e) { return null; } };
const SAND = '#E2C27A';

/* 3 圆柱的展开：商标纸沿高剪开，慢慢展平 */
lab(3, '🥫', '3D 圆柱的展开', '把罐头盒的商标纸沿高剪开再展开：得到一个长方形，长是底面周长，宽是圆柱的高', el => {
  const g = lab3d(el, { cam: [0.9, 1.7, 5.6], target: [0.9, 0.55, 0], aspect: 0.56, ground: '#E9E1CF', maxD: 12, minD: 3 }), st = g.st;
  const info = h('div', { style: { fontSize: '19px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const R = 0.505, H = 1.1, NS = 64; let u = 0, can = null;
  const tex = TY.tex(1024, 360, (c, w, hh) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#F6B93B'); gr.addColorStop(0.5, '#F39C12'); gr.addColorStop(1, '#F6B93B'); c.fillStyle = gr; c.fillRect(0, 0, w, hh); c.fillStyle = '#C0392B'; c.fillRect(0, 0, w, 44); c.fillRect(0, hh - 44, w, 44);
    c.fillStyle = '#fff'; c.font = 'bold 92px WenKaiM, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('黄 桃 罐 头', w / 2, hh / 2); c.font = 'bold 34px sans-serif'; c.fillText('YELLOW PEACH', w / 2, hh / 2 + 78);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(80 + i * 175, hh / 2 - 90, 16, 0, 7); c.fill(); } });
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NS + 1) * 2 * 3), uv = new Float32Array((NS + 1) * 2 * 2), idx = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j < 2; j++) { const k = i * 2 + j; uv[k * 2] = i / NS; uv[k * 2 + 1] = j; }
  for (let i = 0; i < NS; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
  geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const paper = new THREE.Mesh(geo, TY.texMat(tex, { side: THREE.DoubleSide, roughness: 0.6 })); paper.castShadow = true; st.add(paper);
  const shape = () => { const rho = u > 0.999 ? Infinity : R / (1 - u);
    for (let i = 0; i <= NS; i++) { const s = (i / NS - 0.5) * 2 * Math.PI * R; for (let j = 0; j < 2; j++) { const k = (i * 2 + j) * 3; if (rho === Infinity) { pos[k] = s; pos[k + 2] = R; } else { pos[k] = rho * Math.sin(s / rho); pos[k + 2] = R - rho + rho * Math.cos(s / rho); } pos[k + 1] = j * H; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); paper.position.set(1.4 * u, 0.002, 0.5 * u); if (can) can.position.x = -1.3 * u; };
  const PU = { get u() { return u; }, set u(v) { u = v; shape(); } };
  const labs = []; const clearL = () => { labs.forEach(l => st.scene.remove(l)); labs.length = 0; };
  const show = () => { clearL(); info.innerHTML = `罐头盒：底面半径 r = 5 cm，高 h = 11 cm<br>${u >= 1 ? `长方形的<b style="color:#c0392b">长 = 底面周长</b><br>= 2 × 3.14 × 5 = 31.4 cm<br>长方形的<b style="color:#2FA58A">宽 = 高</b> = 11 cm<br>侧面积 = 31.4 × 11 = <b>345.4 cm²</b>` : '点“剪开展开”'}`;
    if (u >= 1) { const a = K3.label('长 = 底面周长 31.4 cm', { size: 0.26, color: '#C0392B' }); a.position.set(1.4, -0.2, R + 0.6); st.add(a); labs.push(a); const b = K3.label('宽 = 高 11 cm', { size: 0.24, color: '#2FA58A' }); b.position.set(1.4 + Math.PI * R + 0.2, H / 2 - 0.25, R + 0.6); st.add(b); labs.push(b); } };
  const unroll = async () => { if (g.busy || u >= 1) return; g.busy = true; g.say('沿着圆柱的高把商标纸剪开……'); await st.tween(PU, { u: 1 }, 1800, 'inOut'); u = 1; shape(); show(); Sfx.ok();
    g.say('展开后是一个长方形：长方形的长就是圆柱底面的周长，宽就是圆柱的高。所以圆柱的侧面积 = 底面周长 × 高。'); g.busy = false; };
  const roll = async () => { if (g.busy || u <= 0) return; g.busy = true; clearL(); await st.tween(PU, { u: 0 }, 1400, 'inOut'); u = 0; shape(); show(); g.say('又包回去了：长方形的长正好绕底面一圈。'); g.busy = false; };
  g.btn('剪开展开', unroll); g.btn('包回去', roll, 'btn ghost sm');
  el._t = async () => { await unroll(); return info.textContent; }; el._g = { unroll, roll, info: () => info.textContent };
  (async () => { can = await glb6x(el, 'Can'); if (!can) can = TY.cyl(0.5, 0.5, 1.1, '#C9CED4'), can.position.y = 0.55; st.add(can); shape(); })();
  shape(); show(); g.say('这是一个圆柱形的罐头盒，侧面贴着商标纸。商标纸展开后是什么形状？');
});

/* 3 圆柱切拼：切成很多扇形块，拼成近似的长方体 */
lab(3, '🧀', '3D 圆柱切拼', '把圆柱的底面分成许多相等的扇形，把圆柱切开再拼起来：得到一个近似的长方体', el => {
  const g = lab3d(el, { cam: [0, 5.2, 6.2], target: [0, 0.4, 0.3], aspect: 0.56, ground: '#E9E1CF', maxD: 16, minD: 4 }), st = g.st;
  const info = h('div', { style: { fontSize: '19px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const R = 1.2, H = 1.1; let n = 16, parts = [], flat = false;
  const build = () => { parts.forEach(p => st.scene.remove(p)); parts = []; flat = false;
    for (let i = 0; i < n; i++) { const L = 2 * Math.PI / n, m = TY.mk(new THREE.CylinderGeometry(R, R, H, 6, 1, false, i * L, L), i < n / 2 ? '#F2C14E' : '#E58F2A'); m.position.set(-2.3, H / 2, 0); m.userData.th = i * L + L / 2; st.add(m); parts.push(m); }
    info.innerHTML = `圆柱：底面半径 r，高 h<br>平均分成 <b>${n}</b> 份`; g.say(`把圆柱的底面平均分成 ${n} 个扇形，沿高切开。点“拼一拼”。`); };
  const arrange = async () => { if (g.busy || flat) return; g.busy = true; const step = Math.PI * R / n, x0 = 1.3 - Math.PI * R / 2;
    const top = parts.filter((_, i) => i < n / 2), bot = parts.filter((_, i) => i >= n / 2), jobs = [];
    top.forEach((m, j) => { jobs.push(st.tween(m.position, { x: x0 + (2 * j + 0.5) * step, z: 0.4 - R / 2 }, 1300), st.tween(m.rotation, { y: -m.userData.th }, 1300)); });
    bot.forEach((m, j) => { jobs.push(st.tween(m.position, { x: x0 + (2 * j + 1.5) * step, z: 0.4 + R / 2 }, 1300), st.tween(m.rotation, { y: Math.PI - m.userData.th }, 1300)); });
    await Promise.all(jobs); flat = true;
    info.innerHTML = `平均分成 <b>${n}</b> 份<br>长方体的底面积 = 圆柱的底面积 S<br>长方体的高 = 圆柱的高 h<br><b style="color:#c0392b">V = Sh = πr²h</b>`;
    g.say('拼成了一个近似的长方体：它的底面积等于圆柱的底面积，高等于圆柱的高。分得越多，越接近长方体。长方体的体积 = 底面积 × 高，所以圆柱的体积 V = Sh。'); Sfx.ok(); g.busy = false; };
  g.btn('拼一拼', arrange); g.btn('还原', () => build(), 'btn ghost sm'); [8, 16, 32].forEach(k => g.btn(`分成 ${k} 份`, () => { if (g.busy) return; n = k; build(); }, 'btn ghost sm'));
  el._t = async () => { await arrange(); return info.textContent; }; el._g = { arrange, info: () => info.textContent };
  build();
});

/* 3 瓶子倒过来：水和空气的体积都不变 */
lab(3, '🍶', '3D 瓶子倒过来', '瓶子里水高 7 cm；拧紧瓶盖倒过来，无水部分是圆柱形，高 18 cm。瓶子的容积是多少？', el => {
  const g = lab3d(el, { cam: [0, 1.7, 5.6], target: [0, 1.3, 0], aspect: 0.56, ground: '#E9E1CF', maxD: 12, minD: 3 }), st = g.st;
  const info = h('div', { style: { fontSize: '19px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const RB = 0.39, TOP = 2.94; let flip = false, bottle = null;
  const grp = new THREE.Group(), inner = new THREE.Group(); grp.position.y = TOP / 2; inner.position.y = -TOP / 2; grp.add(inner); st.add(grp);
  const wm = K3.mat('#4FA3E0', { transparent: true, opacity: 0.72, roughness: 0.2 });
  const up = TY.mk(new THREE.CylinderGeometry(RB, RB, 0.7, 40), wm); up.position.y = 0.02 + 0.35; up.renderOrder = 1;
  const dn = new THREE.Group(); [[RB, RB, 0.4, 2.0], [0.165, RB, 0.3, 2.35], [0.165, 0.165, 0.24, 2.62]].forEach(([a, b, hh, y]) => { const m = TY.mk(new THREE.CylinderGeometry(a, b, hh, 40), wm); m.position.y = y; m.renderOrder = 1; dn.add(m); }); dn.visible = false;
  inner.add(up, dn);
  const marks = []; const clearM = () => { marks.forEach(m => st.scene.remove(m)); marks.length = 0; };
  const bar = (y0, y1, t, c) => { const ln = new THREE.Mesh(new THREE.BoxGeometry(0.03, y1 - y0, 0.03), K3.mat(c)); ln.position.set(0.75, (y0 + y1) / 2, 0); st.add(ln); marks.push(ln); [y0, y1].forEach(y => { const tk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), K3.mat(c)); tk.position.set(0.75, y, 0); st.add(tk); marks.push(tk); }); const l = K3.label(t, { size: 0.26, color: c }); l.position.set(1.75, (y0 + y1) / 2, 0); st.add(l); marks.push(l); };
  const show = () => { clearM(); if (!flip) bar(0.02, 0.72, '水高 7 cm', '#2D7FC1'); else bar(TOP - 1.8, TOP, '无水部分 18 cm', '#C0392B');
    info.innerHTML = `瓶子底面内直径 8 cm（r = 4 cm）<br>${flip ? '倒过来：无水部分高 <b style="color:#c0392b">18 cm</b>' : '正放：水高 <b style="color:#2D7FC1">7 cm</b>'}<br>容积 = 水的体积 + 无水部分的体积<br>= 3.14 × 4² × (7 + 18)<br>= <b>1256 cm³ = 1256 mL</b>`; };
  const turn = async () => { if (g.busy) return; g.busy = true; clearM(); up.visible = dn.visible = false;
    await st.tween(grp.rotation, { z: flip ? 0 : Math.PI }, 1300, 'inOut'); grp.rotation.z = flip ? 0 : Math.PI; flip = !flip; up.visible = !flip; dn.visible = flip; show();
    g.say(flip ? '倒过来以后，水跑到瓶口这边，无水部分正好是一个高 18 cm 的圆柱。水和空气的形状变了，体积都没变。' : '正放时，水是一个高 7 cm 的圆柱。'); g.busy = false; };
  g.btn('倒过来 / 正过来', turn);
  el._t = async () => { if (!flip) await turn(); return info.textContent; }; el._g = { turn, info: () => info.textContent };
  (async () => { bottle = await glb6x(el, 'Bottle'); if (!bottle) { bottle = TY.mk(new THREE.CylinderGeometry(0.41, 0.41, 2.2, 40), K3.mat('#DDF1FF', { transparent: true, opacity: 0.3 })); bottle.position.y = 1.1; }
    bottle.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (m.material.opacity < 0.99 || m.material.transparent) { m.material.transparent = true; m.material.depthWrite = false; } m.renderOrder = 2; m.castShadow = false; } }); inner.add(bottle); })();
  show(); g.say('瓶子里装着水，水高 7 cm。点“倒过来”，看看无水部分有多高。');
});

/* 3 等底等高倒沙子 */
lab(3, '⏳', '3D 等底等高倒沙子', '圆锥形容器装满沙子，倒进和它等底、等高的圆柱形容器：倒几次正好装满？', el => {
  const g = lab3d(el, { cam: [0, 2.6, 6.4], target: [0, 1.0, 0], aspect: 0.56, ground: '#E9E1CF', maxD: 14, minD: 3 }), st = g.st;
  const info = h('div', { style: { fontSize: '19px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const R = 0.7, H = 1.6, CX = 1.2; let k = 0;
  const glassM = K3.mat('#DDEFFF', { transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const cylG = TY.mk(new THREE.CylinderGeometry(R, R, H, 48, 1, true), glassM); cylG.position.set(CX, H / 2, 0); cylG.renderOrder = 2; st.add(cylG); st.add(TY.at(TY.cyl(R, R, 0.03, '#BFD8EE'), CX, 0.015, 0));
  const sandC = TY.mk(new THREE.CylinderGeometry(R * 0.98, R * 0.98, 1, 48), SAND); sandC.position.set(CX, 0.02, 0); sandC.scale.y = 0.001; st.add(sandC);
  const cone = new THREE.Group(); const coneG = TY.mk(new THREE.ConeGeometry(R, H, 48, 1, true), glassM); coneG.rotation.x = Math.PI; coneG.position.y = H / 2; coneG.renderOrder = 2; cone.add(coneG);
  const sandK = TY.mk(new THREE.ConeGeometry(R * 0.97, H * 0.97, 48), SAND); sandK.rotation.x = Math.PI; sandK.position.y = H * 0.97 / 2 + 0.02; cone.add(sandK);
  const stand = TY.at(TY.cyl(0.08, 0.3, 0.12, '#8B6B3A'), 0, 0.06, 0); const home = [-1.3, 0.12, 0]; cone.position.set(...home); st.add(cone, stand); stand.position.set(home[0], 0.06, 0);
  const lA = K3.label('圆锥', { size: 0.3 }); lA.position.set(home[0], H + 0.55, 0); const lB = K3.label('圆柱', { size: 0.3 }); lB.position.set(CX, H + 0.45, 0); st.add(lA, lB);
  const show = () => { info.innerHTML = `等底、等高<br>倒了 <b style="color:#c0392b">${k}</b> 次<br>${k >= 3 ? '正好倒满！<br><b>V圆锥 = ⅓ V圆柱 = ⅓Sh</b>' : `圆柱里的沙子是它的 ${['0', '⅓', '⅔'][k]}`}`; };
  const pour = async () => { if (g.busy || k >= 3) return; g.busy = true;
    await st.tween(cone.position, { x: CX - 1.2, y: H + 1.5 }, 700, 'inOut'); await st.tween(cone.rotation, { z: -2.3 }, 600, 'inOut');
    k++; const tgt = k / 3 * H * 0.98;
    await Promise.all([st.tween(sandK.scale, { x: 0.001, y: 0.001, z: 0.001 }, 700).catch(() => {}), st.tween(sandC.scale, { y: tgt }, 700).catch(() => {}), st.tween(sandC.position, { y: 0.02 + tgt / 2 }, 700).catch(() => {})]);
    await st.tween(cone.rotation, { z: 0 }, 500, 'inOut'); await st.tween(cone.position, { x: home[0], y: home[1] }, 600, 'inOut');
    if (k < 3) { sandK.scale.set(1, 1, 1); g.say(`倒了 ${k} 次，圆柱里的沙子高度是圆柱的 ${k === 1 ? '三分之一' : '三分之二'}。再把圆锥装满沙子，接着倒。`); } else { g.say('倒了 3 次，正好把圆柱装满！圆锥的体积是和它等底、等高的圆柱体积的三分之一：V = ⅓Sh。'); Sfx.ok(); }
    show(); g.busy = false; };
  const reset = () => { if (g.busy) return; k = 0; sandK.scale.set(1, 1, 1); sandC.scale.y = 0.001; sandC.position.y = 0.02; show(); g.say('左边的圆锥和右边的圆柱底面一样大、高也一样。圆锥装满沙子，倒进圆柱里。'); };
  g.btn('倒一次', pour); g.btn('倒满为止', async () => { while (k < 3) await pour(); }, 'btn soft sm'); g.btn('重来', reset, 'btn ghost sm');
  el._t = async () => { reset(); while (k < 3) await pour(); return info.textContent; }; el._g = { pour, reset, info: () => info.textContent };
  reset();
});

/* 4 自行车里的数学：前齿轮转一圈，后齿轮转几圈 */
lab(4, '🚲', '3D 自行车里的数学', '脚踏板蹬一圈，前齿轮转一圈，后齿轮（和后轮）转几圈？蹬一圈能走多远？', el => {
  const g = lab3d(el, { cam: [-0.6, 1.3, 6.4], target: [-0.6, 1.25, 0], aspect: 0.56, ground: '#D9CBA8', maxD: 14, minD: 3 }), st = g.st;
  const info = h('div', { style: { fontSize: '18px', lineHeight: '1.75', padding: '8px' } }); g.side.append(info);
  const FR = [48, 40], RR = [28, 24, 20, 18, 16, 14], RW = 1.6, FX = -2.5, Y = RW + 0.05; let fi = 0, ri0 = 4, front = null, rear = null, wheel = null, chain = [], turns = 0, dist = 0;
  const holderF = new THREE.Group(), holderR = new THREE.Group(); holderF.position.set(FX, Y - 0.45, 0.25); holderR.position.set(0, Y, 0.25); st.add(holderF, holderR);
  const crank = new THREE.Group(); crank.add(TY.at(TY.box(0.08, 0.9, 0.06, '#444'), 0, -0.45, 0.06), TY.at(TY.box(0.36, 0.1, 0.18, '#222'), 0, -0.9, 0.16)); holderF.add(crank);
  const frameM = K3.mat('#2F7DD1'); [[FX, Y - 0.45, 0, Y, 0.07], [FX, Y - 0.45, -0.6, Y + 1.0, 0.07], [-0.6, Y + 1.0, 0, Y, 0.06]].forEach(([x1, y1, x2, y2, r]) => { const m = TY.mk(new THREE.CylinderGeometry(r, r, Math.hypot(x2 - x1, y2 - y1), 12), frameM); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, -0.05); m.rotation.z = Math.atan2(x1 - x2, y2 - y1); st.add(m); });
  const fake = n => { const gp = new THREE.Group(); gp.add(TY.mk(new THREE.CylinderGeometry(n * 0.02, n * 0.02, 0.06, Math.max(24, n)), K3.mat('#B8BEC6', { metalness: 0.6 }))); gp.children[0].rotation.x = Math.PI / 2; return gp; };
  const gear = async n => (await glb6x(el, 'Gear' + n)) || fake(n);
  const drawChain = () => { chain.forEach(c => st.scene.remove(c)); chain = []; const rf = FR[fi] * 0.02, rr = RR[ri0] * 0.02, a = holderF.position, b = holderR.position;
    [[1, 1], [-1, -1]].forEach(([s1]) => { const p1 = new THREE.Vector3(a.x, a.y + s1 * (rf + 0.02), 0.25), p2 = new THREE.Vector3(b.x, b.y + s1 * (rr + 0.02), 0.25); const len = p1.distanceTo(p2), m = TY.mk(new THREE.CylinderGeometry(0.035, 0.035, len, 8), '#2B2B2E'); m.position.copy(p1.clone().add(p2).multiplyScalar(0.5)); m.rotation.z = Math.atan2(p1.x - p2.x, p2.y - p1.y); st.add(m); chain.push(m); }); };
  const show = () => { const f = FR[fi], r = RR[ri0], k = f / r, C = fx(2 * 3.14 * 33, 2); info.innerHTML = `前齿轮 <b>${f}</b> 齿，后齿轮 <b>${r}</b> 齿<br>蹬一圈：后齿轮转 ${f} ÷ ${r} ${Number.isInteger(k) ? '=' : '≈'} <b style="color:#c0392b">${ds(fx(k, 2))}</b> 圈<br>车轮半径 33 cm，周长 = 2 × 3.14 × 33 = ${C} cm<br>蹬一圈走 ${C} × ${ds(fx(k, 2))} ≈ <b>${ds(fx(C * k / 100, 2))} m</b><br>已经蹬了 ${turns} 圈，走了约 ${ds(fx(dist, 2))} m`; };
  const build = async () => { if (front) holderF.remove(front); if (rear) holderR.remove(rear); front = await gear(FR[fi]); rear = await gear(RR[ri0]); holderF.add(front); holderR.add(rear); drawChain(); show(); };
  const pedal = async () => { if (g.busy || !front) return; g.busy = true; const k = FR[fi] / RR[ri0], f0 = front.rotation.z, r0 = rear.rotation.z, w0 = wheel ? wheel.rotation.z : 0, c0 = crank.rotation.z; let T = 0;
    const PT = { get t() { return T; }, set t(v) { T = v; const a = -v * 2 * Math.PI; front.rotation.z = f0 + a; crank.rotation.z = c0 + a; rear.rotation.z = r0 + a * k; if (wheel) wheel.rotation.z = w0 + a * k; } };
    await st.tween(PT, { t: 1 }, 2200, 'inOut');
    turns++; dist += 2 * 3.14 * 0.33 * k; show(); g.say(`前齿轮转 1 圈，转过 ${FR[fi]} 个齿；后齿轮也要转过 ${FR[fi]} 个齿，${FR[fi]} ÷ ${RR[ri0]} ${Number.isInteger(k) ? '=' : '≈'} ${ds(fx(k, 2))} 圈。后轮和后齿轮一起转，所以蹬一圈走的路 = 车轮周长 × ${ds(fx(k, 2))}。`); g.busy = false; };
  g.btn('蹬一圈', pedal); g.btn('换前齿轮', async () => { if (g.busy) return; fi = 1 - fi; await build(); }, 'btn soft sm'); g.btn('换后齿轮', async () => { if (g.busy) return; ri0 = (ri0 + 1) % RR.length; await build(); }, 'btn soft sm');
  g.btn('走得最远的组合', async () => { if (g.busy) return; fi = 0; ri0 = 5; await build(); g.say('前齿轮最大（48 齿）、后齿轮最小（14 齿）时，48 ÷ 14 ≈ 3.43，蹬同样的圈数走得最远（但蹬起来最费力）。'); }, 'btn ghost sm');
  el._t = async () => { fi = 0; ri0 = 4; turns = 0; dist = 0; await build(); await pedal(); return info.textContent; }; el._g = { pedal, info: () => info.textContent };
  (async () => { if (K3.glb['6上-wheel']) { try { wheel = await K3.obj('6上-wheel', 'Wheel'); } catch (e) { wheel = null; } } if (!wheel) { wheel = new THREE.Group(); wheel.add(TY.tor(0.94, 0.07, '#2B2B2E')); } wheel.scale.setScalar(RW); wheel.position.set(0, Y, -0.1); st.add(wheel); await build(); })();
  show(); g.say('自行车的原理：脚踏板带动前齿轮，前齿轮用链条带动后齿轮，后齿轮带动后轮。点“蹬一圈”。');
});
