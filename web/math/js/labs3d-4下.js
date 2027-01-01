'use strict';
/* ============ 人教版数学四年级下册：3D 实验室（三角形的稳定性、鸡兔同笼抬脚法） ============ */
const M3x = (c, o) => K3.mat(c, o);
/** 两点之间的一根圆木条 */
function rod3(a, b, r = 0.07, color = '#B9874E') {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 14), M3x(color));
  m.position.copy(A.clone().add(B).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.castShadow = true; return m;
}
const nail3 = p => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), M3x('#8a8f98', { metalness: 0.6, roughness: 0.3 })); m.position.set(...p); m.castShadow = true; return m; };

/* 5 三角形的稳定性 */
lab(5, '🔺', '3D 三角形的稳定性', '用木条钉一个三角形和一个四边形，推一推：谁会变形？', el => {
  const g = lab3d(el, { cam: [0, 4.2, 9.5], target: [0, 1.4, 0], aspect: 0.56, ground: '#E2D3B5', maxD: 18, minD: 5 }), st = g.st; let shear = 0, brace = false, tri = null, quad = null;
  g.side.append(h('div', { class: 'muted', style: { fontSize: '16px', lineHeight: '1.7', padding: '8px' } }, h('b', null, '想一想'), h('br'), '三角形三条边的长度定了，形状就定了。', h('br'), '四边形四条边定了，角的大小还能变。', h('br'), '自行车架、屋顶、电线塔为什么用三角形？'));
  const table = TY.box(9, 0.2, 3.4, '#C9A06A'); table.position.set(0, 0.1, 0); st.add(table);
  const build = () => {
    [tri, quad].forEach(o => o && st.scene.remove(o));
    tri = new THREE.Group(); const T = [[-4, 0.25, 0], [-1.2, 0.25, 0], [-2.6, 2.7, 0]]; T.forEach((p, i) => { tri.add(rod3(p, T[(i + 1) % 3])); tri.add(nail3(p)); }); st.add(tri);
    quad = new THREE.Group(); const s = shear, Q = [[1, 0.25, 0], [3.8, 0.25, 0], [3.8 + s, 2.6 - Math.abs(s) * 0.35, 0], [1 + s, 2.6 - Math.abs(s) * 0.35, 0]];
    Q.forEach((p, i) => { quad.add(rod3(p, Q[(i + 1) % 4], 0.07, '#9C6B3A')); quad.add(nail3(p)); }); if (brace) quad.add(rod3(Q[0], Q[2], 0.06, '#E05A47')); st.add(quad);
  };
  const push = async () => {
    if (brace) { g.say('加了一根斜木条，四边形被分成了两个三角形，推不动了！'); for (const x of [0.06, -0.06, 0]) { quad.position.x = x; tri.position.x = x * 0.5; await st.wait(70); } return; }
    g.say('用同样的力推一推：三角形纹丝不动，四边形一推就歪了。');
    for (const x of [0.05, -0.05, 0.03, 0]) { tri.position.x = x; await st.wait(60); }
    const to = shear === 0 ? 1.1 : 0, o = { get v() { return shear; }, set v(x) { shear = x; build(); } }; await st.tween(o, { v: to }, 900, 'inOut'); shear = to; build();
  };
  build();
  const lt = K3.label('三角形', { size: 0.5, bold: true }); lt.position.set(-2.6, 3.3, 0); st.add(lt); const lq = K3.label('四边形', { size: 0.5, bold: true }); lq.position.set(2.4, 3.3, 0); st.add(lq);
  g.btn('👉 推一推', push, 'btn'); g.btn('加一根斜木条', () => { brace = !brace; shear = 0; build(); g.say(brace ? '在四边形里加一根斜木条，它就变成了两个三角形。再推推看！' : '拿掉斜木条，四边形又容易变形了。'); }, 'btn soft sm'); g.btn('扶正', () => { shear = 0; build(); }, 'btn ghost sm');
  el._t = () => `shear=${shear} brace=${brace}`; g.say('点“推一推”，比一比三角形和四边形。');
});

/* 9 鸡兔同笼：抬脚法 */
lab(9, '🐔', '3D 鸡兔同笼：抬脚法', '让鸡和兔一起抬脚：头和脚的数一变，答案就出来了', el => {
  const g = lab3d(el, { cam: [0, 5.4, 6.8], target: [0, 0.5, 0.3], aspect: 0.56, ground: '#D9C9A8', maxD: 20, minD: 4 }), st = g.st; let H = 8, F = 26, animals = [], lifted = 0, glb = null;
  const info = h('div', { style: { fontSize: '22px', lineHeight: '1.8', padding: '10px' } }); g.side.append(info);
  const legGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.5, 10), footMatC = M3x('#F39A2B'), footMatR = M3x('#C9A98A');
  const makeAnimal = (kind, x, z) => {
    const grp = new THREE.Group(), body = new THREE.Group(); grp.add(body); grp.position.set(x, 0, z); grp.rotation.y = Math.PI / 2 * 0 + (Math.random() - 0.5) * 0.4;
    if (glb) { const m = glb[kind].clone(true); m.scale.setScalar(0.9); body.add(m); body.position.y = kind === 'c' ? 0.86 : 0.8; }
    else if (kind === 'c') { const b = TY.sph(0.4, '#FBF7EE'); b.position.y = 0.95; const hd = TY.sph(0.22, '#FBF7EE'); hd.position.set(0.32, 1.3, 0); const cb = TY.sph(0.08, '#E0483C'); cb.position.set(0.35, 1.52, 0); body.add(b, hd, cb); }
    else { const b = TY.sph(0.45, '#C9A98A'); b.scale.set(1.25, 0.9, 0.95); b.position.y = 0.92; const hd = TY.sph(0.28, '#C9A98A'); hd.position.set(0.5, 1.25, 0); const e1 = TY.sph(0.08, '#C9A98A'); e1.scale.set(0.7, 2.8, 0.6); e1.position.set(0.47, 1.72, 0.12); const e2 = e1.clone(); e2.position.z = -0.12; body.add(b, hd, e1, e2); }
    const n = kind === 'c' ? 2 : 4, legs = [];
    for (let i = 0; i < n; i++) { const lg = new THREE.Mesh(legGeo, kind === 'c' ? footMatC : footMatR); lg.castShadow = true; const px = kind === 'c' ? 0 : (i < 2 ? 0.32 : -0.32), pz = kind === 'c' ? (i ? 0.14 : -0.14) : (i % 2 ? 0.2 : -0.2); lg.position.set(px, 0.25, pz); lg.userData.home = lg.position.y; grp.add(lg); legs.push(lg); }
    st.add(grp); return { kind, grp, legs };
  };
  const build = () => {
    animals.forEach(a => st.scene.remove(a.grp)); animals = []; lifted = 0;
    const r = (F - 2 * H) / 2, c = H - r, list = shuffle([...Array(c).fill('c'), ...Array(r).fill('r')]), cols = Math.ceil(Math.sqrt(H * 1.8));
    list.forEach((k, i) => animals.push(makeAnimal(k, (i % cols - (cols - 1) / 2) * 1.35, (Math.floor(i / cols) - (Math.ceil(H / cols) - 1) / 2) * 1.5)));
    paint();
  };
  const standing = () => animals.reduce((s, a) => s + a.legs.filter(l => !l.userData.up).length, 0);
  const paint = () => { info.innerHTML = `头：<b>${H}</b> 个<br>站在地上的脚：<b style="color:#c0392b">${standing()}</b> 只`; };
  const lift = async (perC, perR) => {
    const ps = []; animals.forEach(a => { const want = a.kind === 'c' ? perC : perR; let k = 0; a.legs.forEach(l => { if (!l.userData.up && k < want) { l.userData.up = true; k++; ps.push(st.tween(l.position, { y: 0.62 }, 600, 'back')); ps.push(st.tween(l.rotation, { z: 1.1 }, 600, 'back')); } }); });
    await Promise.all(ps); lifted++; paint();
  };
  const step1 = async () => { if (lifted) return; await lift(1, 2); g.say(`第一步：每只鸡抬起 1 只脚，每只兔抬起 2 只脚，地上的脚正好少了一半：${F} ÷ 2 = ${F / 2}（只）。现在每只鸡 1 只脚，每只兔 2 只脚。`); };
  const step2 = async () => { if (lifted !== 1) { if (!lifted) g.say('先点第一步。'); return; } await lift(1, 1); const r = F / 2 - H; g.say(`第二步：再让每只动物都抬起 1 只脚（抬掉 ${H} 只）：鸡就没有脚着地了，每只兔还剩 1 只脚。${F / 2} − ${H} = ${r}，所以兔有 ${r} 只，鸡有 ${H} − ${r} = ${H - r} 只！`); animals.filter(a => a.kind === 'r').forEach(a => st.tween(a.grp.position, { y: 0.35 }, 400, 'back')); };
  const reset = () => { build(); g.say(`笼子里有 ${H} 个头，${F} 只脚。鸡和兔各有几只？点“第一步”。`); };
  g.btn('第一步：抬起一半的脚', step1, 'btn'); g.btn('第二步：每只再抬 1 只', step2, 'btn'); g.btn('重来', reset, 'btn ghost sm');
  g.btn('🎲 换一题', () => { H = ri(5, 12); const r = ri(1, H - 1); F = 2 * (H - r) + 4 * r; reset(); }, 'btn soft sm');
  if (K3.glb['4下-animals']) K3.load('4下-animals').then(async () => { glb = { c: await K3.obj('4下-animals', 'Chicken'), r: await K3.obj('4下-animals', 'Rabbit') }; const cage = await K3.obj('4下-animals', 'Cage'); cage.scale.setScalar(1.25); st.add(cage); el._glb = true; reset(); }).catch(e => { console.warn('动物模型没加载上', e); });
  el._t = () => `H=${H} F=${F} stand=${standing()}`; el._g = { step1, step2 }; reset();
});
