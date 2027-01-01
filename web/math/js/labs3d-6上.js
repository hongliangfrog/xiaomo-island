'use strict';
/* ============ 人教版数学六年级上册：3D 实验室
   台风路径（三维地图上看方向和距离）、滚动的车轮（Blender 自行车轮 6上-wheel，看周长）、圆的面积（扇形块切开拼成近似长方形） ============ */

/* 2 台风路径 */
lab(2, '🌀', '3D 台风路径', '台风从生成地出发，一段一段地移动：每到一个转折点，就以它为观测点说方向和距离', el => {
  const g = lab3d(el, { cam: [3.3, 7.8, 6.2], target: [3.3, 0, 0.1], aspect: 0.56, ground: null, maxD: 22, minD: 4 }), st = g.st;
  const info = h('div', { style: { fontSize: '18px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const K = 1 / 150, P = (east, north) => new THREE.Vector3(east * K * 100, 0.06, -north * K * 100);   // 坐标单位：百千米
  st.add(TY.at(TY.box(24, 0.1, 16, '#BFE3F5'), 3, -0.05, 0.3));
  const land = TY.at(TY.box(6, 0.12, 6, '#CFE7B4'), -2.2, 0, -1.8); st.add(land);
  const bear = (deg, km) => [Math.sin(deg * Math.PI / 180) * km / 100, Math.cos(deg * Math.PI / 180) * km / 100];
  const A = [0, 0], P1 = bear(120, 600), G0 = [P1[0] + 5.4, P1[1]], B = bear(330, 200), Cc = bear(0, 300);
  const city = (p, t, c) => { const m = TY.at(TY.cyl(0.12, 0.12, 0.25, c), ...P(...p).toArray()); m.position.y = 0.15; st.add(m); const l = K3.label(t, { size: 0.44 }); l.position.copy(P(...p)).add(new THREE.Vector3(0, 0.7, 0)); st.add(l); };
  city(A, 'A 市', '#E05A47'); city(B, 'B 市', '#3D8FD1'); city(Cc, 'C 市', '#2FA58A'); city(G0, '台风生成地', '#8E6BCF');
  const compass = (p, s = 0.9) => { const o = P(...p); [[0, -1, '北'], [1, 0, '东'], [0, 1, '南'], [-1, 0, '西']].forEach(([x, z, t]) => { const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([o.clone(), o.clone().add(new THREE.Vector3(x * s, 0.02, z * s))]), new THREE.LineBasicMaterial({ color: '#555' })); st.add(ln); const l = K3.label(t, { size: 0.3, bg: null }); l.position.copy(o).add(new THREE.Vector3(x * (s + 0.18), 0.1, z * (s + 0.18))); st.add(l); }); };
  compass(A); compass(P1, 0.7);
  const swirl = new THREE.Group(); for (let k = 0; k < 3; k++) { const t = TY.tor(0.32 + k * 0.14, 0.05, K3.mat('#ffffff', { transparent: true, opacity: 0.85 - k * 0.2 }), Math.PI * 1.4); t.rotation.x = Math.PI / 2; t.rotation.z = k * 2; swirl.add(t); } swirl.add(TY.sph(0.12, '#ffffff')); swirl.position.copy(P(...G0)); swirl.position.y = 0.4; st.add(swirl);
  st.fr.push(() => { swirl.rotation.y += 0.05; });
  let trail = []; const seg = (a, b, c = '#E05A47') => { const ln = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(P(...a).setY(0.12), P(...b).setY(0.12)), 1, 0.07, 10), K3.mat(c)); st.add(ln); trail.push(ln); };
  const legs = [[G0, P1, '先沿正西方向移动了 540 km', '正西方向 540 km'], [P1, A, '然后改变方向，沿西偏北 30° 方向移动了 600 km，到达 A 市', '西偏北 30°，600 km'], [A, B, '接着又改变方向，沿北偏西 30° 方向移动了 200 km，到达 B 市', '北偏西 30°，200 km']];
  let k = 0;
  const go = async () => { if (g.busy || k >= legs.length) return; g.busy = true; const [a, b, say, short] = legs[k]; const to = P(...b); await st.tween(swirl.position, { x: to.x, z: to.z }, 1600); seg(a, b); g.say(`台风${say}。`); info.innerHTML += `<div>第 ${k + 1} 段：<b>${short}</b></div>`; k++; if (k === legs.length) { info.innerHTML += '<div style="color:#8E6BCF">B 市在 A 市北偏西 30° 方向 200 km 处；C 市在 A 市正北 300 km 处。</div>'; Sfx.ok(); } g.busy = false; };
  const reset = () => { trail.forEach(l => st.scene.remove(l)); trail = []; k = 0; swirl.position.copy(P(...G0)); swirl.position.y = 0.4; info.innerHTML = '<b>图上 1 格 ≈ 150 km</b>'; g.say('台风生成后会一段一段地移动。点“下一段”，看看它是怎样走的。描述时，每到一个转折点，就以那里为观测点。'); };
  g.btn('下一段', go); g.btn('全程', async () => { while (k < legs.length) await go(); }, 'btn soft sm'); g.btn('重来', reset, 'btn ghost sm');
  el._t = async () => { reset(); while (k < legs.length) await go(); return info.textContent; }; el._g = { go, reset, info: () => info.textContent };
  reset();
});

/* 5 滚动的车轮 */
lab(5, '🚲', '3D 滚动的车轮', '车轮滚动一圈，前进的距离就是车轮的周长：C = 2πr。换不同大小的车轮试一试', el => {
  const g = lab3d(el, { cam: [0, 2.6, 8], target: [0, 1, 0], aspect: 0.56, ground: '#D9CBA8', maxD: 16, minD: 4 }), st = g.st;
  const info = h('div', { style: { fontSize: '20px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const U = 2, X0 = -5;   // 1 m = 2 个单位
  st.add(TY.at(TY.box(12, 0.06, 1.2, '#8A8F98'), 0, 0.03, 0));
  const ruler = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.5), TY.texMat(TY.tex(2048, 96, (c, w, hh) => { c.fillStyle = '#F6E7B8'; c.fillRect(0, 0, w, hh); c.fillStyle = '#7a5a10'; c.font = 'bold 40px sans-serif'; for (let m = 0; m <= 6.001; m += 0.1) { const x = m / 6 * w; c.fillRect(x, 0, 2, Math.round(m * 10) % 10 === 0 ? hh * 0.6 : hh * 0.3); if (Math.round(m * 10) % 10 === 0) c.fillText(m.toFixed(0) + ' m', x + 6, hh - 10); } })));
  ruler.rotation.x = -Math.PI / 2; ruler.position.set(0, 0.065, 0.85); st.add(ruler);
  let wheel = null, r = 0.33, turns = 0, dots = [];
  const make = async () => { if (wheel) st.scene.remove(wheel); if (K3.glb['6上-wheel']) { try { wheel = await K3.obj('6上-wheel', 'Wheel'); el._glb = true; } catch (e) { wheel = null; } } if (!wheel) { wheel = new THREE.Group(); wheel.add(TY.tor(0.94, 0.07, '#2B2B2E')); wheel.add(TY.at(TY.box(0.1, 0.05, 0.02, '#E0402F'), 0.62, 0, 0)); }
    const holder = new THREE.Group(); holder.add(wheel); wheel.scale.setScalar(r * U); st.add(holder); wheel.userData.holder = holder; holder.position.set(X0, r * U + 0.06, 0); };
  const show = () => { const C = 2 * 3.14 * r; info.innerHTML = `半径 r = ${Math.round(r * 100)} cm<br>周长 C = 2 × 3.14 × ${Math.round(r * 100)} ≈ <b>${ds(fx(C * 100, 2))} cm</b><br>转了 <b style="color:#c0392b">${turns}</b> 圈<br>前进了约 <b>${ds(fx(C * turns, 2))} m</b>`; };
  const mark = () => { const hd = wheel.userData.holder, d = TY.at(TY.cyl(0.05, 0.05, 0.02, '#E0402F'), hd.position.x, 0.08, 0); st.add(d); dots.push(d); };
  const roll = async () => { if (g.busy) return; const hd = wheel.userData.holder, dist = 2 * Math.PI * r * U; if (hd.position.x + dist > 6) { g.say('前面没有路了，点“回到起点”。'); return; } g.busy = true; mark(); await Promise.all([st.tween(hd.position, { x: hd.position.x + dist }, 1600, 'inOut'), st.tween(wheel.rotation, { z: wheel.rotation.z - 2 * Math.PI }, 1600, 'inOut')]); turns++; mark(); show();
    g.say(`车轮滚动了 ${turns} 圈。两个红点之间的距离，正好是车轮的周长：2 × 3.14 × ${Math.round(r * 100)} ≈ ${ds(fx(2 * 3.14 * r * 100, 2))} cm。`); g.busy = false; };
  const restart = async (nr) => { if (nr) r = nr; dots.forEach(d => st.scene.remove(d)); dots = []; turns = 0; await make(); show(); g.say(`半径 ${Math.round(r * 100)} cm 的车轮。轮子上的红色反光片转回到最下面，就是滚了一圈。`); };
  g.btn('滚一圈', roll); g.btn('回到起点', () => restart(), 'btn ghost sm'); g.btn('课本：r = 33 cm', () => restart(0.33), 'btn soft sm'); g.btn('小轮：r = 20 cm', () => restart(0.2), 'btn ghost sm'); g.btn('大轮：r = 40 cm', () => restart(0.4), 'btn ghost sm');
  el._t = async () => { await restart(0.33); await roll(); return info.textContent; }; el._g = { roll, restart, info: () => info.textContent };
  restart(0.33);
});

/* 5 圆的面积：扇形块切开拼成近似的长方形 */
lab(5, '🍰', '3D 圆的面积', '把一个圆饼平均切成很多块，交错拼起来：近似长方形的长是 πr，宽是 r', el => {
  const g = lab3d(el, { cam: [0, 7, 5.6], target: [0, 0, 0.4], aspect: 0.56, ground: '#E9E1CF', maxD: 16, minD: 4 }), st = g.st;
  const info = h('div', { style: { fontSize: '19px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const R = 1.4, H = 0.2; let n = 16, parts = [], flat = false;
  const build = () => { parts.forEach(p => st.scene.remove(p)); parts = []; flat = false;
    for (let i = 0; i < n; i++) { const L = 2 * Math.PI / n, m = TY.mk(new THREE.CylinderGeometry(R, R, H, 6, 1, false, i * L, L), i < n / 2 ? '#F2A65A' : '#5DA9E9'); m.position.set(-2.4, H / 2, 0); m.userData.th = i * L + L / 2; st.add(m); parts.push(m); }
    info.innerHTML = `平均分成 <b>${n}</b> 份<br>半径 r，周长 C = 2πr`; g.say('这是一个圆饼，平均切成了 ' + n + ' 块。点“拼一拼”。'); };
  const arrange = async () => { if (g.busy || flat) return; g.busy = true; const step = Math.PI * R / n, x0 = 1.2 - Math.PI * R / 2;
    const top = parts.filter((_, i) => i < n / 2), bot = parts.filter((_, i) => i >= n / 2);
    const jobs = []; top.forEach((m, j) => { jobs.push(st.tween(m.position, { x: x0 + (2 * j + 0.5) * step, z: 0.6 - R / 2 - 0.1 }, 1300), st.tween(m.rotation, { y: -m.userData.th }, 1300)); });
    bot.forEach((m, j) => { jobs.push(st.tween(m.position, { x: x0 + (2 * j + 1.5) * step, z: 0.6 + R / 2 - 0.1 }, 1300), st.tween(m.rotation, { y: Math.PI - m.userData.th }, 1300)); });
    await Promise.all(jobs); flat = true;
    info.innerHTML = `平均分成 <b>${n}</b> 份<br>长 ≈ 周长的一半 = πr<br>宽 ≈ 半径 r<br><b style="color:#c0392b">S = πr × r = πr²</b>`; g.say(`拼成了一个近似的长方形：长约是圆周长的一半 πr，宽约是半径 r。分的份数越多，越接近长方形。所以圆的面积 S = πr²。`); Sfx.ok(); g.busy = false; };
  g.btn('拼一拼', arrange); g.btn('还原', () => build(), 'btn ghost sm'); [8, 16, 32].forEach(k => g.btn(`分成 ${k} 份`, () => { n = k; build(); }, 'btn ghost sm'));
  el._t = async () => { await arrange(); return info.textContent; }; el._g = { arrange, info: () => info.textContent };
  build();
});
