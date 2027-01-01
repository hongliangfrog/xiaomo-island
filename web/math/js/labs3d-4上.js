'use strict';
/* ============ 人教版数学四年级上册：3D 实验室 ============
   用 lab3d()（labs3d.js 里的公共框架：舞台 + 旁白 + 按钮行）。看不见时不画，静止时降帧（Stage 里已做）。 */
const M3 = (c, o) => K3.mat(c, o);
const mesh3 = (geo, color, o) => { const m = new THREE.Mesh(geo, typeof color === 'object' ? color : M3(color, o)); m.castShadow = m.receiveShadow = true; return m; };
/** 小人：身体 + 头，高度 hgt */
function person3(hgt = 1.6, shirt = '#E05A47') {
  const g = new THREE.Group(), s = hgt / 1.6;
  const body = mesh3(new THREE.CapsuleGeometry(0.2 * s, 0.7 * s, 6, 14), shirt), head = mesh3(new THREE.SphereGeometry(0.2 * s, 20, 14), '#F6D2B0'), legL = mesh3(new THREE.CylinderGeometry(0.08 * s, 0.08 * s, 0.55 * s, 10), '#3D5A80'), legR = legL.clone();
  body.position.y = 0.95 * s; head.position.y = 1.5 * s; legL.position.set(-0.1 * s, 0.28 * s, 0); legR.position.set(0.1 * s, 0.28 * s, 0); g.add(body, head, legL, legR); return g;
}
/** 一摞纸：高度 H，横向 w × d；横向的浅蓝细线表示一张一张的纸 */
function paper3(H, w = 2, d = 1.5) {
  const tex = TY.tex(64, 256, (c, W, Hh) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#9CC3EA'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(0, i * Hh / 24); c.lineTo(W, i * Hh / 24); c.stroke(); } });
  const side = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), top = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), [side, side, top, top, side, side]); m.castShadow = m.receiveShadow = true; return m;
}

/* 1 一亿张纸有多高 */
lab(1, '📚', '3D 一亿张纸有多高', '100 张纸约厚 1 厘米。堆 1 万张、100 万张、1 亿张，会有多高？', el => {
  const g = lab3d(el, { cam: [10, 7, 21], target: [0.6, 3.6, 0], aspect: 0.56, ground: '#CBE3B5', maxD: 60, minD: 8 }), st = g.st, TH = 6;
  const STEPS = [
    { n: '1 万张', real: '1 米', H: 1, ref: 'person', say: '100 张纸厚约 1 厘米，所以 1 万张纸（100 个 100 张）厚约 100 厘米，也就是 1 米，大约到小明的胸口。' },
    { n: '10 万张', real: '10 米', H: 10, ref: 'person', say: '10 万张纸是 10 个 1 万张，厚约 10 米，差不多是 3 层楼那么高，小明站在旁边变成了一个小不点。' },
    { n: '100 万张', real: '100 米', H: 100, ref: 'building', say: '100 万张纸厚约 100 米，和一幢 30 多层的高楼差不多高。' },
    { n: '1 亿张', real: '10000 米', H: 10000, ref: 'everest', say: '1 亿张纸是 100 个 100 万张，厚约 10000 米，也就是 10 千米！比珠穆朗玛峰（约 8848 米）还要高。' }];
  let cur = null, grp = null;
  const lab = (t, y, size = 0.7) => { const s = K3.label(t, { size, bold: true }); s.position.set(0, y, 0); return s; };
  const build = i => {
    if (grp) st.scene.remove(grp); const S = STEPS[i], k = TH / S.H; grp = new THREE.Group(); st.add(grp);
    const tower = paper3(TH, 2.2, 1.7); tower.position.set(-2.4, TH / 2, 0); grp.add(tower); const tl = lab(`${S.n}纸 ≈ ${S.real}`, TH + 0.9); tl.position.x = -2.4; grp.add(tl);
    if (S.ref === 'person') { const p = person3(1.6 * k, '#E05A47'); p.position.set(3.4, 0, 0); grp.add(p); const l = lab('小明 1.6 米', 1.6 * k + 0.9, 0.7); l.position.x = 3.4; grp.add(l); }
    if (S.ref === 'building') { const b = mesh3(new THREE.BoxGeometry(2.2, TH, 2), '#9DB4C8'); b.position.set(2.6, TH / 2, 0); grp.add(b); for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) { const w = mesh3(new THREE.BoxGeometry(0.34, 0.2, 0.05), '#FFF3C9', { emissive: '#F2D27A' }); w.position.set(1.95 + c * 0.45, 0.5 + r * 0.38, 1.03); grp.add(w); } const l = lab('30 多层的高楼 ≈ 100 米', TH + 0.9, 0.7); l.position.x = 2.6; grp.add(l); }
    if (S.ref === 'everest') { const m = mesh3(new THREE.ConeGeometry(3.4, TH * 8848 / 10000, 6), '#8E8E9A', { roughness: 0.95 }), cap = mesh3(new THREE.ConeGeometry(1.05, TH * 8848 / 10000 * 0.3, 6), '#FFFFFF'); m.position.set(4.2, TH * 8848 / 10000 / 2, 0); cap.position.set(4.2, TH * 8848 / 10000 * 0.85, 0); grp.add(m, cap); const l = lab('珠穆朗玛峰 8848 米', TH * 8848 / 10000 + 0.9, 0.7); l.position.x = 4.2; grp.add(l);
      const plane = mesh3(new THREE.ConeGeometry(0.18, 0.7, 8), '#E05A47'); plane.rotation.z = -Math.PI / 2; plane.position.set(-0.6, TH + 0.1, 0); grp.add(plane); const l2 = lab('客机飞行高度 ≈ 10000 米', TH + 1.9, 0.7); l2.position.x = 0.4; grp.add(l2); }
    tower.scale.y = 0.02; tower.position.y = 0.06; st.tween(tower.scale, { y: 1 }, 1000, 'out'); st.tween(tower.position, { y: TH / 2 }, 1000, 'out');
    g.say(S.say); cur = i; el._i = i; mark(i);
  };
  const bs = STEPS.map((S, i) => g.btn(S.n, () => build(i), 'btn soft sm')); const mark = i => bs.forEach((b, j) => { b.className = j === i ? 'btn' : 'btn soft sm'; });
  g.side.append(h('div', { class: 'muted', style: { fontSize: '16px', lineHeight: '1.7', padding: '8px' } }, h('b', null, '想一想'), h('br'), '100 张纸 ≈ 1 厘米', h('br'), '1 万张 = 100 个 100 张', h('br'), '1 亿张 = 100 个 100 万张', h('br'), '拖动画面可以转着看，滚轮可以拉近、拉远。'));
  g.btn('一页纸有多厚？', () => g.say('100 张纸约厚 1 厘米，那 1 张纸的厚度只有大约 0.1 毫米。1 亿张纸排起来，就是一个惊人的高度！'), 'btn ghost sm');
  el._t = () => `step=${cur}`; build(0);
});

/* 2 平方千米有多大 */
lab(2, '🗺️', '3D 平方千米有多大', '1 平方千米里有 100 个“1 公顷”，放得下 2 个天安门广场吗？', el => {
  const g = lab3d(el, { cam: [9, 12, 11], target: [0, 0, 0], aspect: 0.55, ground: '#CFE0BD', maxD: 36, minD: 6 }), st = g.st; let painted = 0, sq = 0; const tiles = [];
  const field = new THREE.Group(); st.add(field);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const t = mesh3(new THREE.BoxGeometry(0.96, 0.08, 0.96), (i + j) % 2 ? '#B7DCA4' : '#D4EBC3'); t.position.set(i - 4.5, 0.04, j - 4.5); t.userData.on = false; field.add(t); tiles.push(t); st.pick(t, o => { o.userData.on = !o.userData.on; o.material = M3(o.userData.on ? '#F2B135' : ((Math.round(o.position.x + 4.5) + Math.round(o.position.z + 4.5)) % 2 ? '#B7DCA4' : '#D4EBC3')); painted += o.userData.on ? 1 : -1; info(); st.tween(o.position, { y: o.userData.on ? 0.2 : 0.04 }, 250); }); }
  const frame = mesh3(new THREE.BoxGeometry(10.2, 0.04, 10.2), '#2f7d32'); frame.position.y = 0.0; frame.scale.y = 0.4; field.add(frame);
  const l1 = K3.label('边长 1 千米 = 1000 米', { size: 0.7, bold: true }); l1.position.set(0, 0.8, 5.9); st.add(l1);
  const sqs = []; const info = () => g.say(`1 平方千米 = 100 公顷。${painted ? `你点亮了 ${painted} 个 1 公顷，还有 ${100 - painted} 个。` : '点一点小方块，每个小方块是边长 100 米的 1 公顷。'}${sq ? `　天安门广场约 44 公顷，${sq} 个就是 ${sq * 44} 公顷${sq * 44 < 100 ? '，还没装满 1 平方千米' : '，放不下了'}。` : ''}`);
  const addSq = () => { if (sq >= 2) { g.say('再放就超出 1 平方千米了：2 个天安门广场是 88 公顷，还不到 100 公顷，但已经几乎装满了。'); return; } const b = mesh3(new THREE.BoxGeometry(8.8, 0.5, 5), sq ? '#E8715F' : '#F2B135', { transparent: true, opacity: 0.88 }); b.position.set(0.0, 6, sq ? 2.5 : -2.5); st.add(b); sqs.push(b); const lb = K3.label('天安门广场 44 公顷', { size: 0.55 }); lb.position.set(0, 1.2, 0); b.add(lb); st.tween(b.position, { y: 0.34 }, 700, 'bounce'); sq++; info(); };
  g.side.append(h('div', { class: 'muted', style: { fontSize: '16px', lineHeight: '1.7', padding: '8px' } }, h('b', null, '记一记'), h('br'), '1 公顷 = 10000 平方米', h('br'), '1 平方千米 = 100 公顷', h('br'), '1 平方千米 = 1000000 平方米', h('br'), '天安门广场 ≈ 44 公顷'));
  g.btn('放 1 个天安门广场', addSq); g.btn('清空', () => { sqs.forEach(b => st.scene.remove(b)); sqs.length = 0; sq = 0; tiles.forEach((t, i) => { if (t.userData.on) { t.userData.on = false; t.material = M3(((i / 10 | 0) + (i % 10)) % 2 ? '#B7DCA4' : '#D4EBC3'); t.position.y = 0.04; } }); painted = 0; info(); }, 'btn ghost sm');
  g.btn('俯视图', () => st.fly([0.01, 17, 0.01], [0, 0, 0], 800), 'btn ghost sm'); g.btn('斜着看', () => st.fly([9, 12, 11], [0, 0, 0], 800), 'btn ghost sm');
  el._t = () => `painted=${painted} sq=${sq}`; info();
});

/* 3 开门的角 */
lab(3, '🚪', '3D 开门的角', '推开门：门转过的角，是锐角、直角、钝角、平角，还是周角？', el => {
  const g = lab3d(el, { cam: [4.5, 8.5, 8.2], target: [0.8, 0, 0.6], aspect: 0.56, ground: '#E9E0CC', maxD: 24, minD: 5 }), st = g.st; let deg = 45, sector = null, lbl = null;
  g.side.append(h('div', { class: 'muted', style: { fontSize: '16px', lineHeight: '1.7', padding: '8px' } }, h('b', null, '五种角'), h('br'), '锐角 < 90°', h('br'), '直角 = 90°', h('br'), '钝角：90° ～ 180°', h('br'), '平角 = 180°', h('br'), '周角 = 360°', h('br'), h('br'), '蓝色扇形就是门转过的角。'));
  const floor = mesh3(new THREE.CylinderGeometry(5.2, 5.2, 0.1, 64), '#F4EBD8'); floor.position.y = -0.05; st.add(floor);
  const WH = 2.6, wallL = mesh3(new THREE.BoxGeometry(4, WH, 0.3), '#D9C3A0'), wallR = mesh3(new THREE.BoxGeometry(3, WH, 0.3), '#D9C3A0'); wallL.position.set(-2.0, WH / 2, 0); wallR.position.set(2.8 + 1.5, WH / 2, 0); st.add(wallL, wallR);
  const lintel = mesh3(new THREE.BoxGeometry(2.9, 0.2, 0.3), '#D9C3A0'); lintel.position.set(1.4, WH + 0.1, 0); st.add(lintel);
  const post = mesh3(new THREE.CylinderGeometry(0.07, 0.07, WH, 12), '#6D6A6A'); post.position.set(0, WH / 2, 0); st.add(post);
  const pivot = new THREE.Group(); st.add(pivot); const door = mesh3(new THREE.BoxGeometry(2.8, WH - 0.05, 0.12), '#C98A3B'); door.position.set(1.4, (WH - 0.05) / 2, 0); pivot.add(door); const knob = mesh3(new THREE.SphereGeometry(0.09, 14, 10), '#F2D27A'); knob.position.set(2.5, 1.2, 0.1); pivot.add(knob);
  const kindOf = d => d < 90 ? ['锐角', '#2E86C1'] : d === 90 ? ['直角', '#1E8449'] : d < 180 ? ['钝角', '#C0392B'] : d === 180 ? ['平角', '#8E6BCF'] : ['周角', '#E05A47'];
  const sl = h('input', { type: 'range', min: 1, max: 360, value: 45, style: { width: '220px' }, oninput: e => { deg = +e.target.value; upd(); } });
  const upd = () => {
    pivot.rotation.y = -deg * Math.PI / 180; if (sector) { st.scene.remove(sector); sector.geometry.dispose(); sector.material.dispose(); }
    const [k, c] = kindOf(deg); sector = new THREE.Mesh(new THREE.CircleGeometry(2.8, 72, 0, Math.min(deg, 359.9) * Math.PI / 180), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); sector.rotation.x = -Math.PI / 2; sector.scale.y = -1; sector.position.y = 0.04; st.add(sector);
    const mid = deg / 2 * Math.PI / 180; if (lbl) { st.scene.remove(lbl); lbl.material.map.dispose(); lbl.material.dispose(); }
    lbl = K3.label(`${Math.round(deg)}° ${k}`, { size: 0.8, bold: true, color: c }); lbl.position.set(Math.cos(mid) * 1.5 + 0.2, 0.9, Math.sin(mid) * 1.5 + 0.3); st.add(lbl); sl.value = Math.round(deg);
    g.say(`门从关着的位置转过了 <b style="color:${c}">${Math.round(deg)}°</b>：${{ 锐角: '比直角小，是锐角', 直角: '正好是直角，门和墙垂直', 钝角: '比直角大、比平角小，是钝角', 平角: '门和墙成一条直线，是平角（180°）', 周角: '门转了整整一圈，回到原来的位置，是周角（360°）' }[k]}。`);
  };
  const to = async d => { const o = { get v() { return deg; }, set v(x) { deg = x; upd(); } }; await st.tween(o, { v: d }, 900, 'inOut'); deg = d; upd(); };
  [['锐角 45°', 45], ['直角 90°', 90], ['钝角 135°', 135], ['平角 180°', 180], ['周角 360°', 360]].forEach(([t, d]) => g.btn(t, () => to(d), 'btn soft sm'));
  g.tools.append(h('span', { class: 'muted' }, '拖一拖：'), sl);
  el._t = () => `deg=${Math.round(deg)} kind=${kindOf(deg)[0]}`; upd();
});

/* 8 烙饼 */
lab(8, '🥞', '3D 烙饼', '锅里每次最多烙 2 张，每面 3 分钟。点饼选一选，几次能烙完 3 张？', el => {
  const g = lab3d(el, { cam: [0.6, 8.5, 8.6], target: [0.8, 0, 0.4], aspect: 0.56, ground: '#E8DCC4', maxD: 20, minD: 5 }), st = g.st;
  const pan = new THREE.Group(); st.add(pan); const dish = mesh3(new THREE.CylinderGeometry(2.1, 1.9, 0.3, 48), '#4a4a50', { metalness: 0.4, roughness: 0.45 }); dish.position.y = 0.15; const inner = mesh3(new THREE.CylinderGeometry(1.85, 1.85, 0.05, 48), '#2e2e33'); inner.position.y = 0.3; const hdl = mesh3(new THREE.BoxGeometry(2.2, 0.16, 0.34), '#8a5a2b'); hdl.position.set(3.0, 0.3, 0); pan.add(dish, inner, hdl); pan.position.set(-1.4, 0, -1.4);
  const plate = mesh3(new THREE.CylinderGeometry(2.6, 2.4, 0.12, 48), '#F7F2E8'); plate.position.set(2.4, 0.06, 1.9); st.add(plate);
  g.side.append(h('div', { class: 'muted', style: { fontSize: '16px', lineHeight: '1.7', padding: '8px' } }, h('b', null, '规则'), h('br'), '每次最多烙 2 张', h('br'), '每面 3 分钟', h('br'), '一共 6 个面', h('br'), '点饼选一选；烙过的面变成焦黄色。'));
  const RAW = '#F6E3A8', DONE = '#B9651F'; let rounds = 0, sel = new Set(), busy = false; const cakes = [];
  const mkCake = i => {
    const c = new THREE.Group(), inner = new THREE.Group(), body = mesh3(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 36), '#E8C77A'), top = mesh3(new THREE.CylinderGeometry(0.6, 0.6, 0.03, 36), RAW), bot = mesh3(new THREE.CylinderGeometry(0.6, 0.6, 0.03, 36), RAW); top.position.y = 0.095; bot.position.y = -0.095; inner.add(body, top, bot); c.add(inner);
    const lb = K3.label(String(i + 1), { size: 0.4, bold: true }); lb.position.y = 0.55; c.add(lb);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 8, 36), new THREE.MeshBasicMaterial({ color: 0x3D8FD1 })); ring.rotation.x = Math.PI / 2; ring.visible = false; c.add(ring);
    c.userData = { id: i, faces: [false, false], up: 0, top, bot, inner, ring, body, home: new THREE.Vector3(0.95 + i * 1.45, 0.27, 1.9) };   /* top = 第 0 面，bot = 第 1 面；up = 现在朝上的是哪一面 */
    c.position.copy(c.userData.home); st.add(c); st.pick(c, () => flipOrSel(c)); return c;
  };
  const paintCake = c => { const u = c.userData; u.top.material = M3(u.faces[0] ? DONE : RAW); u.bot.material = M3(u.faces[1] ? DONE : RAW); };
  const flipOrSel = c => { if (busy) return; const u = c.userData; if (sel.has(c)) { sel.delete(c); u.ring.visible = false; } else { if (sel.size >= 2) { g.say('锅里每次最多烙 2 张，先取消一张再选。'); return; } sel.add(c); u.ring.visible = true; } Sfx.tap(); info(); };
  const info = () => { const done = cakes.every(c => c.userData.faces[0] && c.userData.faces[1]); const faces = cakes.map(c => c.userData.faces.filter(Boolean).length).reduce((a, b) => a + b, 0);
    g.say(done ? `🎉 3 张饼 6 个面都烙好了！用了 ${rounds} 次，共 ${rounds * 3} 分钟。${rounds === 3 ? '这是最省时间的烙法：每次都烙满 2 张，别让锅空着！' : '想一想：能不能只用 3 次、9 分钟？点“重来”再试。'}` : `已烙 ${rounds} 次（${rounds * 3} 分钟），烙好 ${faces} / 6 个面。${sel.size ? `选了 ${sel.size} 张，点“放进锅里烙 3 分钟”。` : '点饼来选，最多选 2 张。烙过的一面变成焦黄色。'}`); };
  const cook = async () => {
    if (busy) return; if (!sel.size) { g.say('先点饼选 1～2 张。'); return; } busy = true; const list = [...sel]; sel.clear(); rounds++;
    await Promise.all(list.map((c, k) => { c.userData.ring.visible = false; return st.tween(c.position, { x: -1.4 + (k ? 0.62 : -0.62), y: 0.5, z: -1.4 }, 600, 'inOut'); }));
    await st.wait(300); list.forEach(c => { const u = c.userData; u.faces[1 - u.up] = true; paintCake(c); }); g.say(`烙了 3 分钟：贴着锅的那一面变成焦黄色。`); await st.wait(900);
    await Promise.all(list.map(c => st.tween(c.position, { x: c.userData.home.x, y: c.userData.home.y, z: c.userData.home.z }, 600, 'inOut'))); busy = false; info();
    if (cakes.every(c => c.userData.faces[0] && c.userData.faces[1])) { st.burst(new THREE.Vector3(0, 2, 0), 60); Sfx.ok(); }
  };
  const flip = async () => { if (busy) return; const list = [...sel]; if (!list.length) { g.say('先选好要翻面的饼。'); return; } busy = true; await Promise.all(list.map(c => st.tween(c.userData.inner.rotation, { x: c.userData.inner.rotation.x + Math.PI }, 500, 'inOut'))); list.forEach(c => { c.userData.up = 1 - c.userData.up; }); busy = false; info(); };
  const reset = () => { rounds = 0; sel.clear(); cakes.forEach(c => { const u = c.userData; u.faces = [false, false]; u.up = 0; u.ring.visible = false; u.inner.rotation.set(0, 0, 0); c.position.copy(u.home); paintCake(c); }); busy = false; info(); };
  for (let i = 0; i < 3; i++) { const c = mkCake(i); cakes.push(c); paintCake(c); }
  /* Blender 建的模型（tools/sx_hi_4s_blender.py）：加载成功就换掉上面用几何体拼的锅、盘子和饼身 */
  if (K3.glb['4上-pan']) K3.load('4上-pan').then(async () => {
    const P = await K3.obj('4上-pan', 'Pan'), Pl = await K3.obj('4上-pan', 'Plate'), Cb = await K3.obj('4上-pan', 'CakeBody'), Cd = await K3.obj('4上-pan', 'CakeDisc'); let dg = null; Cd.traverse(o => { if (o.isMesh && !dg) dg = o.geometry; });
    pan.remove(dish, inner, hdl); pan.add(P); st.scene.remove(plate); Pl.position.copy(plate.position); st.add(Pl);
    cakes.forEach(c => { const u = c.userData; u.inner.remove(u.body); u.inner.add(Cb.clone(true)); if (dg) { u.top.geometry = dg; u.bot.geometry = dg; } }); el._glb = true;
  }).catch(e => console.warn('烙饼模型没加载上，继续用几何体拼的', e));
  g.btn('放进锅里烙 3 分钟', cook, 'btn'); g.btn('翻面', flip, 'btn soft sm'); g.btn('重来', reset, 'btn ghost sm');
  g.btn('提示', () => g.say('每次都放满 2 张：第 1 次烙 ① ② 的正面；第 2 次，把 ② 先拿出来，放进 ③，再把 ① 翻面；第 3 次烙 ② ③ 的反面。'), 'btn ghost sm');
  el._t = () => `rounds=${rounds} faces=${cakes.map(c => c.userData.faces.filter(Boolean).length).join('')}`; el._g = { cook, flip, reset, pick: i => flipOrSel(cakes[i]), rounds: () => rounds }; info();
});
