'use strict';
/* ============ 人教版数学五年级上册：3D 实验室（教室里找座位、转盘、方程天平） ============ */

/* 2 教室里找座位：6 列 5 行的课桌，点一张课桌看它的数对；"考考我"：找到指定数对的座位 */
lab(2, '🪑', '3D 教室里找座位', '从老师的位置看：竖排叫列，横排叫行。点课桌，看它的数对', el => {
  const g = lab3d(el, { cam: [0, 8.5, 9.5], target: [0, 0, -0.5], aspect: 0.56, ground: '#E7D9BE', maxD: 22, minD: 5 }), st = g.st, C = 6, R = 5, desks = []; let tgt = null, sel = null, score = 0;
  const info = h('div', { style: { fontSize: '22px', lineHeight: '1.8', padding: '10px' } }); g.side.append(info);
  const pos = (i, j) => [(i - (C + 1) / 2) * 1.5, 0, ((R + 1) / 2 - j) * 1.35 - 0.4];   // 第 i 列（从左往右）、第 j 行（从前往后）
  const board = TY.box(6, 1.6, 0.12, '#2F5D50'); board.position.set(0, 1.4, 4.2); st.add(board); const bl = K3.label('讲台 · 黑板', { size: 0.4 }); bl.position.set(0, 2.5, 4.2); st.add(bl);
  for (let i = 1; i <= C; i++) { const l = K3.label(`第${i}列`, { size: 0.3 }); const [x] = pos(i, 1); l.position.set(x, 0.15, 3.0); st.add(l); }
  for (let j = 1; j <= R; j++) { const l = K3.label(`第${j}行`, { size: 0.3 }); const [, , z] = pos(1, j); l.position.set(pos(1, j)[0] - 1.1, 0.15, z); st.add(l); }
  for (let i = 1; i <= C; i++) for (let j = 1; j <= R; j++) {
    const d = new THREE.Group(), top = TY.box(1.05, 0.08, 0.7, '#D9A86A'), leg = TY.box(0.9, 0.62, 0.05, '#8a6a40'); top.position.y = 0.7; leg.position.set(0, 0.36, -0.3); const chair = TY.box(0.6, 0.06, 0.5, '#3D8FD1'); chair.position.set(0, 0.42, -0.65);
    const kid = TY.sph(0.2, rc(['#F6D2B0', '#EFC39C'])); kid.position.set(0, 1.05, -0.65); const body = TY.cyl(0.18, 0.22, 0.45, rc(['#E05A47', '#2FA58A', '#F2B135', '#8E6BCF']), 14); body.position.set(0, 0.68, -0.65);
    d.add(top, leg, chair, body, kid); d.position.set(...pos(i, j)); d.userData = { i, j, top }; st.add(d); desks.push(d);
    st.pick(d, o => { sel = o; paint(); if (tgt) { if (o.userData.i === tgt[0] && o.userData.j === tgt[1]) { score++; Sfx.ok(); st.burst(o.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 30); g.say(`🎉 找对了！第 ${tgt[0]} 列、第 ${tgt[1]} 行，就是（${tgt[0]}，${tgt[1]}）。`); tgt = [ri(1, C), ri(1, R)]; setTimeout(paint, 900); } else { Sfx.bad(); g.say(`这是（${o.userData.i}，${o.userData.j}）。先数列（从左往右），再数行（从前往后）。`); } } else { Sfx.tap(); g.say(`这位同学在第 ${o.userData.i} 列、第 ${o.userData.j} 行，用数对表示是（${o.userData.i}，${o.userData.j}）。`); } });
  }
  const paint = () => { desks.forEach(d => { d.userData.top.material = K3.mat(d === sel ? '#F2B135' : '#D9A86A'); }); info.innerHTML = tgt ? `找到：<b style="color:#c0392b">（${tgt[0]}，${tgt[1]}）</b><br>已找到 ${score} 个` : sel ? `（${sel.userData.i}，${sel.userData.j}）` : '点一张课桌'; };
  g.btn('❓ 考考我', () => { tgt = [ri(1, C), ri(1, R)]; score = 0; paint(); g.say(`找到（${tgt[0]}，${tgt[1]}）的同学：先数第 ${tgt[0]} 列，再数第 ${tgt[1]} 行。`); });
  g.btn('从老师的位置看', () => st.fly([0, 4.2, 9], [0, 0.6, -0.5], 800), 'btn ghost sm'); g.btn('俯视', () => st.fly([0, 12, 0.5], [0, 0, -0.5], 800), 'btn ghost sm');
  el._t = () => { const d = desks.find(x => x.userData.i === 2 && x.userData.j === 3); d.userData.pickCb(d); return info.textContent; }; paint(); g.say('从老师的位置看，竖排叫作列，横排叫作行。一般从左往右数列，从前往后数行。');
});

/* 4 转盘：颜色区域大小不同，转很多次，看看指针停在哪种颜色的次数多 */
lab(4, '🎡', '3D 转盘', '转盘上红色占得多、黄色占得少：转 20 次、100 次，指针停在哪种颜色多？', el => {
  const g = lab3d(el, { cam: [0, 6.5, 5.5], target: [0, 0.3, 0], aspect: 0.56, ground: '#E8DFCC', maxD: 16, minD: 4 }), st = g.st; let parts = [5, 2, 1], disk = null, spinning = false, cnt = [0, 0, 0];
  const COL = ['#E05A47', '#F2B135', '#3D8FD1'], NM = ['红', '黄', '蓝'], info = h('div', { style: { fontSize: '20px', lineHeight: '1.8', padding: '10px' } }); g.side.append(info);
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 12), K3.mat('#2F2A33')); ptr.rotation.x = Math.PI / 2; ptr.position.set(0, 0.55, -2.15); st.add(ptr);
  const build = () => {
    if (disk) st.scene.remove(disk); disk = new THREE.Group(); const tot = parts.reduce((a, b) => a + b, 0); let a0 = 0;
    parts.forEach((p, k) => { if (!p) return; const ang = p / tot * Math.PI * 2, m = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.2, 48, 1, false, a0, ang), K3.mat(COL[k])); m.castShadow = m.receiveShadow = true; disk.add(m); a0 += ang; });
    const hub = TY.cyl(0.18, 0.18, 0.3, '#fff'); hub.position.y = 0.1; disk.add(hub); disk.position.y = 0.25; st.add(disk); paint();
  };
  const colorAt = rot => { const tot = parts.reduce((a, b) => a + b, 0); let a = (((Math.PI / 2 - rot) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), acc = 0; for (let k = 0; k < 3; k++) { acc += parts[k] / tot * 2 * Math.PI; if (a < acc) return k; } return 2; };
  const paint = () => { const n = cnt.reduce((a, b) => a + b, 0); info.innerHTML = NM.map((t, k) => parts[k] ? `<span style="color:${COL[k]}">■</span> ${t}：占 ${parts[k]} 份，停了 <b>${cnt[k]}</b> 次` : '').filter(Boolean).join('<br>') + `<br>共 ${n} 次`; };
  const spin = async () => { if (spinning) return; spinning = true; const to = disk.rotation.y + Math.PI * 2 * ri(3, 5) + Math.random() * Math.PI * 2; await st.tween(disk.rotation, { y: to }, 1800, 'out'); const k = colorAt(disk.rotation.y); cnt[k]++; spinning = false; paint(); g.say(`指针停在了${NM[k]}色。多转几次，看看哪种颜色出现得多。`); };
  const many = n => { for (let i = 0; i < n; i++) cnt[colorAt(Math.random() * Math.PI * 2)]++; paint(); const mx = cnt.indexOf(Math.max(...cnt)); g.say(`转了 ${cnt.reduce((a, b) => a + b, 0)} 次，${NM[mx]}色停得最多。哪种颜色占的面积大，指针停在它上面的可能性就大。`); };
  g.btn('转一次', spin); g.btn('快速转 20 次', () => many(20), 'btn soft sm'); g.btn('快速转 100 次', () => many(100), 'btn soft sm');
  g.btn('换转盘', () => { parts = rc([[5, 2, 1], [1, 1, 0], [3, 3, 2], [6, 1, 1], [2, 2, 4]]); cnt = [0, 0, 0]; build(); g.say('换了一个转盘。猜一猜：哪种颜色最容易被转到？'); }, 'btn ghost sm');
  el._t = () => { many(100); return `parts=${parts} cnt=${cnt}`; }; build(); g.say('点“转一次”。红色占 5 份，黄色占 2 份，蓝色占 1 份，猜猜指针停在哪种颜色的可能性最大？');
});

/* 5 方程天平：左边放 x 个盒子和砝码，右边放砝码；两边做同样的事，天平一直平衡 */
lab(5, '⚖️', '3D 方程天平', '天平平衡就是等式。两边同时减去、同时除以同一个数，天平仍然平衡，最后剩下 x', el => {
  const g = lab3d(el, { cam: [0, 3.6, 8.2], target: [0, 1.8, 0], aspect: 0.56, ground: '#E5D8BE', maxD: 18, minD: 4 }), st = g.st; let eq = null, beam = null, panL = null, panR = null, stuff = [], tilt = 0;
  const info = h('div', { style: { fontSize: '26px', fontWeight: 700, padding: '10px', lineHeight: '1.6' } }); g.side.append(info);
  const rig = new THREE.Group(); st.add(rig); const pivot = new THREE.Group(); pivot.position.y = 3.0; rig.add(pivot);
  const fallback = () => { const s = TY.box(3.2, 0.24, 1.2, '#9A6A3A'); s.position.y = 0.12; const p = TY.cyl(0.09, 0.09, 2.8, '#D9A441'); p.position.y = 1.6; rig.add(s, p); beam = TY.box(4.2, 0.12, 0.14, '#D9A441'); pivot.add(beam); const mk = () => { const pn = new THREE.Group(), d = TY.cyl(0.72, 0.66, 0.06, '#D9A441', 40); d.position.y = -1.38; pn.add(d); return pn; }; panL = mk(); panR = mk(); };
  const place = () => { panL.position.set(-2.05, 0, 0); panR.position.set(2.05, 0, 0); pivot.add(panL, panR); };
  const box = () => { const m = new THREE.Group(), b = TY.rb(0.42, 0.42, 0.42, 0.06, '#8E6BCF'); b.position.y = 0.21; const l = K3.label('x', { size: 0.32, bold: true, bg: null, color: '#fff' }); l.position.set(0, 0.24, 0.24); m.add(b, l); return m; };
  const wt = (v) => { const m = new THREE.Group(), c = TY.cyl(0.17, 0.2, 0.3, '#9AA3AD', 20, { metalness: 0.6, roughness: 0.35 }); c.position.y = 0.15; const l = K3.label(String(v), { size: 0.24, bg: 'rgba(255,255,255,.9)' }); l.position.y = 0.48; m.add(c, l); return m; };
  const fill = () => {
    stuff.forEach(o => o.parent && o.parent.remove(o)); stuff = [];
    const put = (pan, items) => items.forEach((o, i) => { o.position.set(((i % 3) - 1) * 0.45, -1.32, (Math.floor(i / 3) - 0.5) * 0.4); pan.add(o); stuff.push(o); });
    const L = [], R = []; for (let i = 0; i < eq.m; i++) L.push(box()); if (eq.k) L.push(wt(eq.k)); R.push(wt(eq.c)); put(panL, L); put(panR, R);
    info.innerHTML = `${eq.m > 1 ? eq.m : ''}x${eq.k ? ' + ' + eq.k : ''} = ${eq.c}`;
    pivot.rotation.z = 0; panL.rotation.z = panR.rotation.z = 0;
  };
  const setTilt = async t => { await st.tween(pivot.rotation, { z: t }, 500, 'back'); panL.rotation.z = panR.rotation.z = -pivot.rotation.z; };
  const newEq = (m, x, k) => { eq = { m, x, k, c: m * x + k }; fill(); g.say(`天平平衡，表示等式 ${info.textContent}。盒子里的 x 是多少？用“两边同时……”让天平保持平衡，最后只剩一个 x。`); };
  const sub = async () => { if (!eq.k) { g.say('左边已经没有砝码了。'); return; } g.say(`先只拿走左边的 ${eq.k}：天平就不平衡了！`); const k = eq.k; eq = { ...eq, k: 0 }; const tmp = { ...eq, c: eq.c }; fill(); info.innerHTML = `${eq.m > 1 ? eq.m : ''}x ≠ ${eq.c}`; await setTilt(-0.18); await st.wait(700); eq = { ...eq, c: eq.c - k }; fill(); await setTilt(0); info.innerHTML = `${eq.m > 1 ? eq.m : ''}x = ${eq.c}`; g.say(`右边也拿走 ${k}，天平又平衡了：两边同时减去 ${k}，${eq.m > 1 ? eq.m : ''}x = ${eq.c}。`); };
  const div = async () => { if (eq.k) { g.say('先把左边的砝码拿掉（两边同时减去它），再分。'); return; } if (eq.m === 1) { g.say(`已经只剩一个 x 了：x = ${eq.c}。`); return; } const m = eq.m; eq = { ...eq, m: 1, c: eq.c / m }; fill(); g.say(`把两边都平均分成 ${m} 份，各留 1 份：两边同时除以 ${m}，x = ${eq.c}。检验：${m} × ${eq.c}${eq0.k ? ' + ' + eq0.k : ''} = ${m * eq.c + eq0.k}。`); info.innerHTML = `x = ${eq.c}`; st.burst(new THREE.Vector3(-2, 2, 0), 40); Sfx.ok(); };
  let eq0 = null;
  const start = (m, x, k) => { newEq(m, x, k); eq0 = { ...eq }; };
  const go = () => { if (K3.glb['5上-balance']) K3.load('5上-balance').then(async () => { const S = await K3.obj('5上-balance', 'Stand'); S.position.y = 0.12; rig.add(S); beam = await K3.obj('5上-balance', 'Beam'); pivot.add(beam); const P = await K3.obj('5上-balance', 'Pan'); P.position.y = -1.38; panL = new THREE.Group(); panL.add(P); panR = panL.clone(true);   /* 模型里秤盘的原点在盘面上、底座的原点在底板中心：挪一挪，让挂钩在横梁两端 */ place(); el._glb = true; start(3, 12, 4); }).catch(e => { console.warn('天平模型没加载上', e); fallback(); place(); start(3, 12, 4); }); else { fallback(); place(); start(3, 12, 4); } };
  g.btn('两边同时减去砝码', sub); g.btn('两边同时平均分', div); g.btn('🎲 换一道方程', () => start(ri(1, 4), ri(2, 9), rc([0, ri(1, 9)])), 'btn soft sm'); g.btn('课本：x + 3 = 9', () => start(1, 6, 3), 'btn ghost sm');
  el._t = async () => { await sub(); await div(); return info.textContent; }; el._g = { sub, div, info: () => info.textContent, start }; go();
});
