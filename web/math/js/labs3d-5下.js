'use strict';
/* ============ 人教版数学五年级下册：3D 实验室
   长方体的展开（three.js 现搭，6 个面绕棱转开）、排水法求体积（土豆、石块、橡皮泥是 Blender 模型 5下-water）、
   天平找次品（借用五年级上册的 Blender 天平 5上-balance） ============ */

/* 3 长方体的展开 */
lab(3, '📦', '3D 长方体的展开', '把长方体沿着棱剪开、展平：6 个面就是表面积。相对的面完全相同', el => {
  const g = lab3d(el, { cam: [0, 8.6, 6.4], target: [0, 0.4, -0.9], aspect: 0.56, ground: '#E9E1CF', maxD: 20, minD: 4 }), st = g.st; let dim = [6, 5, 4], rig = null, H = {}, open = false;
  const info = h('div', { style: { fontSize: '18px', lineHeight: '1.8', padding: '8px' } }); g.side.append(info);
  const COL = { 上: '#F2A65A', 下: '#F2A65A', 前: '#5DA9E9', 后: '#5DA9E9', 左: '#4CB98A', 右: '#4CB98A' }, K = 0.46;
  const face = (w, hh, c, name, sz) => { const m = new THREE.Group(), b = TY.box(w, hh, 0.04, c); m.add(b); const t = K3.label(`${name}  ${sz}`, { size: 0.36, bg: 'rgba(255,255,255,.92)', bold: true }); t.position.z = 0.05; m.add(t); return m; };
  const build = () => {
    if (rig) st.scene.remove(rig); rig = new THREE.Group(); st.add(rig); const [l, w, hh] = dim, L = l * K, W = w * K, Hh = hh * K;
    const bottom = face(L, W, COL.下, '下', `${l}×${w}`); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.03; rig.add(bottom);
    const hinge = (x, z) => { const o = new THREE.Group(); o.position.set(x, 0.03, z); rig.add(o); return o; };
    H.front = hinge(0, W / 2); const f = face(L, Hh, COL.前, '前', `${l}×${hh}`); f.position.y = Hh / 2; H.front.add(f);
    H.back = hinge(0, -W / 2); const b = face(L, Hh, COL.后, '后', `${l}×${hh}`); b.position.y = Hh / 2; b.rotation.y = Math.PI; H.back.add(b);
    H.left = hinge(-L / 2, 0); const lf = face(W, Hh, COL.左, '左', `${w}×${hh}`); lf.position.y = Hh / 2; lf.rotation.y = -Math.PI / 2; H.left.add(lf);
    H.right = hinge(L / 2, 0); const rf = face(W, Hh, COL.右, '右', `${w}×${hh}`); rf.position.y = Hh / 2; rf.rotation.y = Math.PI / 2; H.right.add(rf);
    H.top = new THREE.Group(); H.top.position.y = Hh; H.back.add(H.top); const tp = face(L, W, COL.上, '上', `${l}×${w}`); tp.rotation.x = -Math.PI / 2; tp.position.z = W / 2; H.top.add(tp);
    const S1 = l * w, S2 = l * hh, S3 = w * hh, S = 2 * (S1 + S2 + S3);
    info.innerHTML = `长 ${l} dm，宽 ${w} dm，高 ${hh} dm<br><span style="color:#a8680c">上、下：${l} × ${w} = ${S1}</span><br><span style="color:#1f6aa3">前、后：${l} × ${hh} = ${S2}</span><br><span style="color:#2a8a64">左、右：${w} × ${hh} = ${S3}</span><br><b style="color:#c0392b">表面积：(${S1} + ${S2} + ${S3}) × 2 = ${S} dm²</b>`;
    open = false;
  };
  const unfold = async (t) => { const a = t ? Math.PI / 2 : 0; if (!t) await st.tween(H.top.rotation, { x: 0 }, 500); await Promise.all([st.tween(H.front.rotation, { x: a }, 900), st.tween(H.back.rotation, { x: -a }, 900), st.tween(H.left.rotation, { z: a }, 900), st.tween(H.right.rotation, { z: -a }, 900)]); if (t) await st.tween(H.top.rotation, { x: -a }, 600); open = t; };
  g.btn('展开', async () => { await unfold(true); g.say('沿着棱剪开，6 个面展平了：上下、前后、左右，相对的两个面完全相同。6 个面的面积之和就是表面积。'); });
  g.btn('合上', async () => { await unfold(false); g.say('合起来又是长方体：有 6 个面、12 条棱、8 个顶点。'); });
  g.btn('课本：6 × 5 × 4', () => { dim = [6, 5, 4]; build(); g.say('课本例 1 的长方体保温箱：长 6 dm、宽 5 dm、高 4 dm。'); }, 'btn ghost sm');
  g.btn('正方体 5 × 5 × 5', () => { dim = [5, 5, 5]; build(); g.say('正方体 6 个面完全相同：表面积 = 棱长 × 棱长 × 6。'); }, 'btn ghost sm');
  g.btn('🎲 换尺寸', () => { dim = [ri(4, 8), ri(2, 6), ri(2, 6)]; build(); g.say('换了一个长方体，展开看看每个面的长和宽。'); }, 'btn soft sm');
  el._t = async () => { await unfold(true); return info.textContent; }; el._g = { unfold, info: () => info.textContent };
  build(); g.say('这是一个长方体纸盒。点“展开”，看看它的 6 个面。');
});

/* 3 排水法求体积 */
lab(3, '🥔', '3D 排水法求体积', '把土豆放进量杯：水面升高了多少毫升，土豆的体积就是多少立方厘米', el => {
  const g = lab3d(el, { cam: [0, 3.4, 7.4], target: [0, 1.6, 0], aspect: 0.56, ground: '#E5D8BE', maxD: 16, minD: 4 }), st = g.st;
  const info = h('div', { style: { fontSize: '20px', lineHeight: '1.8', padding: '8px', fontWeight: 600 } }); g.side.append(info);
  const R = 1.0, Y0 = 0.1, HMAX = 2.8, CAP = 500, mlY = v => Y0 + v / CAP * HMAX; let water = 250, cur = null, objs = {};
  const VOL = { 土豆: 150, 石块: 80, 橡皮泥: 120 };
  st.add(TY.at(TY.cyl(R + 0.06, R + 0.06, 0.08, TY.glass('#dff1ff', 0.5)), 0, 0.06, 0));
  st.add(TY.at(TY.cyl(R + 0.05, R + 0.05, 3.0, TY.glass('#dff1ff', 0.22)), 0, 1.6, 0));
  const ticks = TY.decal(1.0, 3.0, (c, w, hh) => { c.fillStyle = '#1f4f80'; c.font = 'bold 40px sans-serif'; for (let v = 0; v <= CAP; v += 50) { const y = hh - (Y0 + v / CAP * HMAX - 0.1) / 3.0 * hh; c.fillRect(0, y - 3, v % 100 ? 50 : 90, 6); if (v % 100 === 0 && v) c.fillText(String(v), 100, y + 14); } });
  ticks.position.set(0.25, 1.6, R + 0.07); st.add(ticks); const ml = K3.label('量杯（mL）', { size: 0.3 }); ml.position.set(0, 3.45, 0.4); st.add(ml);
  const wat = TY.at(TY.cyl(R - 0.02, R - 0.02, 1, TY.glass('#5aa9e6', 0.55)), 0, 0, 0); st.add(wat);
  const setW = v => { const top = mlY(v); wat.scale.y = top - 0.1; wat.position.y = 0.1 + (top - 0.1) / 2; };
  const fallback = () => { objs.土豆 = TY.sph(0.42, '#C79A5B'); objs.土豆.scale.set(1.15, 0.7, 0.82); objs.石块 = TY.sph(0.35, '#8C8F94'); objs.橡皮泥 = TY.sph(0.36, '#4F8FE0'); };
  const place = () => { Object.entries(objs).forEach(([k, o], i) => { o.position.set(2.4 + i * 0.05, 0.4, -0.6 + i * 0.9); o.userData.home = o.position.clone(); st.add(o); st.pick(o, () => drop(k)); }); };
  const show = () => { info.innerHTML = `水：<b>${water} mL</b>${cur ? `<br>放入${cur}后：<b style="color:#c0392b">${water + VOL[cur]} mL</b><br>${cur}的体积：<br>${water + VOL[cur]} − ${water} = <b style="color:#c0392b">${VOL[cur]} cm³</b>` : ''}`; };
  const out = async () => { if (!cur) return; const o = objs[cur]; await st.tween(o.position, { y: 3.8 }, 500); await Promise.all([st.tween(o.position, { x: o.userData.home.x, y: o.userData.home.y, z: o.userData.home.z }, 600), st.tween(wat.scale, { y: mlY(water) - 0.1 }, 600), st.tween(wat.position, { y: 0.1 + (mlY(water) - 0.1) / 2 }, 600)]); cur = null; show(); };
  const drop = async k => { if (g.busy) return; g.busy = true; await out(); const o = objs[k]; cur = k; await st.tween(o.position, { x: 0, y: 3.9, z: 0 }, 600); await st.tween(o.position, { y: mlY(water) + 0.1 }, 500, 'in');
    const top = mlY(water + VOL[k]); await Promise.all([st.tween(o.position, { y: 0.5 }, 700), st.tween(wat.scale, { y: top - 0.1 }, 700), st.tween(wat.position, { y: 0.1 + (top - 0.1) / 2 }, 700)]); show(); Sfx.ok();
    g.say(`${k}完全浸没在水里，水面从 ${water} mL 升到 ${water + VOL[k]} mL。上升的这部分水的体积，就是${k}的体积：${VOL[k]} mL = ${VOL[k]} cm³。`); g.busy = false; };
  const squash = async () => { if (g.busy) return; g.busy = true; await out(); const o = objs.橡皮泥; await st.tween(o.position, { x: 0.2, y: 3.4, z: 2.2 }, 600); const b = TY.rb(0.6, 0.4, 0.5, 0.03, '#4F8FE0'); b.position.copy(o.position); b.scale.setScalar(0.01); st.add(b); await Promise.all([st.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 500), st.tween(b.scale, { x: 1, y: 1, z: 1 }, 500)]);
    g.say('橡皮泥可以改变形状：把它捏成长 6 cm、宽 5 cm、高 4 cm 的长方体，体积 = 6 × 5 × 4 = 120（cm³）。和排水法得到的一样！'); info.innerHTML = '捏成长方体：<br>6 × 5 × 4 = <b style="color:#c0392b">120 cm³</b>'; await st.wait(2200); st.scene.remove(b); await st.tween(o.scale, { x: 1, y: 1, z: 1 }, 400); g.busy = false; };
  g.btn('放入土豆', () => drop('土豆')); g.btn('放入石块', () => drop('石块')); g.btn('放入橡皮泥', () => drop('橡皮泥')); g.btn('拿出来', () => out(), 'btn ghost sm'); g.btn('把橡皮泥捏成长方体', squash, 'btn soft sm');
  el._t = async () => { await drop('土豆'); return info.textContent; }; el._g = { drop, info: () => info.textContent };
  setW(water); show(); g.say('量杯里有 250 mL 水。土豆的形状不规则，不能用公式算体积。点一个物体（或按钮），把它放进水里。');
  const go = () => { if (K3.glb['5下-water']) K3.load('5下-water').then(async () => { objs.土豆 = await K3.obj('5下-water', 'Potato'); objs.石块 = await K3.obj('5下-water', 'Stone'); objs.橡皮泥 = await K3.obj('5下-water', 'Clay'); el._glb = true; place(); }).catch(e => { console.warn('排水法模型没加载上', e); fallback(); place(); }); else { fallback(); place(); } };
  go();
});

/* 8 天平找次品 */
lab(8, '⚖️', '3D 天平找次品', '点瓶子把它放到左盘、右盘或拿回桌上，再“称一称”。至少称几次能保证找出次品？', el => {
  const g = lab3d(el, { cam: [0, 4.2, 8.6], target: [0, 1.9, 0.6], aspect: 0.56, ground: '#E5D8BE', maxD: 18, minD: 4 }), st = g.st;
  const info = h('div', { style: { fontSize: '19px', lineHeight: '1.7', padding: '8px' } }); g.side.append(info);
  const rig = new THREE.Group(); st.add(rig); const pivot = new THREE.Group(); pivot.position.y = 3.0; rig.add(pivot); let beam, panL, panR;
  let N = 8, bad = 0, heavy = true, items = [], where = [], cand = [], times = 0;
  const fallback = () => { const s = TY.box(3.2, 0.24, 1.2, '#9A6A3A'); s.position.y = 0.12; const p = TY.cyl(0.09, 0.09, 2.8, '#D9A441'); p.position.y = 1.6; rig.add(s, p); beam = TY.box(4.2, 0.12, 0.14, '#D9A441'); pivot.add(beam); const mk = () => { const pn = new THREE.Group(), d = TY.cyl(0.72, 0.66, 0.06, '#D9A441', 40); d.position.y = -1.38; pn.add(d); return pn; }; panL = mk(); panR = mk(); };
  const placePans = () => { panL.position.set(-2.05, 0, 0); panR.position.set(2.05, 0, 0); pivot.add(panL, panR); };
  st.add(TY.at(TY.box(6.4, 0.16, 1.1, '#C9A46A'), 0, 0.5, 2.3), TY.at(TY.box(0.12, 0.5, 0.12, '#8a6a3a'), -3, 0.25, 2.3), TY.at(TY.box(0.12, 0.5, 0.12, '#8a6a3a'), 3, 0.25, 2.3));
  const bottle = k => { const m = new THREE.Group(), b = TY.cyl(0.17, 0.17, 0.42, '#FFFFFF', 20, { roughness: 0.3 }), c = TY.cyl(0.12, 0.12, 0.1, ['#3D8FD1', '#2FA58A', '#E05A47', '#8E6BCF'][k % 4]); b.position.y = 0.21; c.position.y = 0.47; const l = K3.label(String(k + 1), { size: 0.24, bg: 'rgba(255,255,255,.92)' }); l.position.set(0, 0.24, 0.2); m.add(b, c, l); return m; };
  const layout = () => {
    const cnt = { L: 0, R: 0, T: 0 };
    items.forEach((o, k) => { const w = where[k]; o.parent && o.parent.remove(o);
      if (w === 'T') { const i = cnt.T++; o.position.set(-2.9 + i * (5.8 / Math.max(1, N - 1)), 0.58, 2.3); st.add(o); }
      else { const pan = w === 'L' ? panL : panR, i = cnt[w]++; o.position.set(((i % 3) - 1) * 0.36, -1.35, (Math.floor(i / 3) - 0.5) * 0.36); pan.add(o); } });
    paint();
  };
  const paint = () => { info.innerHTML = `${N} 瓶里有 1 瓶次品（${heavy ? '重' : '轻'}一些）<br>左盘：${where.map((w, k) => w === 'L' ? k + 1 : '').filter(Boolean).join('、') || '—'}<br>右盘：${where.map((w, k) => w === 'R' ? k + 1 : '').filter(Boolean).join('、') || '—'}<br>可能是次品的：<b>${cand.map(k => k + 1).join('、')}</b><br>已经称了 <b style="color:#c0392b">${times}</b> 次`; };
  const tilt = t => Promise.all([st.tween(pivot.rotation, { z: t }, 600, 'back'), st.tween(panL.rotation, { z: -t }, 600, 'back'), st.tween(panR.rotation, { z: -t }, 600, 'back')]);
  const reset = (n, hv) => { N = n; heavy = hv; bad = ri(0, n - 1); times = 0; items.forEach(o => o.parent && o.parent.remove(o)); st.picks = st.picks.filter(p => !items.includes(p)); items = Array.from({ length: n }, (_, k) => st.pick(bottle(k), () => cycle(k))); where = items.map(() => 'T'); cand = items.map((_, k) => k); if (pivot) { pivot.rotation.z = 0; if (panL) panL.rotation.z = panR.rotation.z = 0; } layout();
    g.say(`${n} 瓶${n === 3 ? '钙片' : '零件'}里有 1 个次品，次品${hv ? '重' : '轻'}一些。点瓶子把它放到天平上（再点一次换到另一边），然后“称一称”。`); };
  const cycle = k => { if (g.busy) return; where[k] = { T: 'L', L: 'R', R: 'T' }[where[k]]; tilt(0); layout(); };
  const weigh = async () => {
    const Ls = where.map((w, k) => w === 'L' ? k : -1).filter(k => k >= 0), Rs = where.map((w, k) => w === 'R' ? k : -1).filter(k => k >= 0);
    if (!Ls.length || Ls.length !== Rs.length) { g.say('天平两边要放同样多的瓶子，才能比较。'); return; }
    g.busy = true; times++; const wt = k => 1 + (k === bad ? (heavy ? 0.1 : -0.1) : 0), sl = Ls.reduce((s, k) => s + wt(k), 0), sr = Rs.reduce((s, k) => s + wt(k), 0);
    await tilt(sl > sr + 1e-9 ? 0.16 : sr > sl + 1e-9 ? -0.16 : 0);
    const off = where.map((w, k) => w === 'T' ? k : -1).filter(k => k >= 0);
    if (Math.abs(sl - sr) < 1e-9) { cand = cand.filter(k => off.includes(k)); g.say(`天平平衡：两边都是正品，次品在桌上的瓶子里（${cand.map(k => k + 1).join('、')}）。`); }
    else { const down = sl > sr ? Ls : Rs, up = sl > sr ? Rs : Ls; cand = cand.filter(k => (heavy ? down : up).includes(k)); g.say(`天平不平衡：${heavy ? '下沉' : '上翘'}的一边${heavy ? '重' : '轻'}，次品就在这一边（${cand.map(k => k + 1).join('、')}）。`); }
    if (cand.length === 1) { g.say(`找到了！${cand[0] + 1} 号是次品，一共称了 ${times} 次。尽量平均分成 3 份来称，次数最少。`); st.burst(new THREE.Vector3(0, 2.5, 1), 40); Sfx.ok(); }
    paint(); g.busy = false;
  };
  /** 小墨示范：把可能的次品尽量平均分成 3 份，两份放天平上 */
  const auto = async () => {
    while (cand.length > 1) { const c = cand.slice(), a = Math.ceil(c.length / 3), k = c.length - 2 * a >= 0 ? a : Math.floor(c.length / 2); where = where.map(() => 'T'); c.slice(0, k).forEach(i => where[i] = 'L'); c.slice(k, 2 * k).forEach(i => where[i] = 'R'); await tilt(0); layout(); await st.wait(500); await weigh(); await st.wait(700); }
    return `称了 ${times} 次，次品 ${cand[0] + 1}`;
  };
  g.btn('称一称', weigh); g.btn('🤖 小墨示范', auto, 'btn soft sm'); g.btn('3 瓶钙片（轻）', () => reset(3, false), 'btn ghost sm'); g.btn('8 个零件（重）', () => reset(8, true), 'btn ghost sm'); g.btn('9 个零件（重）', () => reset(9, true), 'btn ghost sm');
  el._t = async () => { reset(8, true); return auto(); }; el._g = { auto, reset, weigh, info: () => info.textContent, times: () => times };
  const go = () => { if (K3.glb['5上-balance']) K3.load('5上-balance').then(async () => { const S = await K3.obj('5上-balance', 'Stand'); S.position.y = 0.12; rig.add(S); beam = await K3.obj('5上-balance', 'Beam'); pivot.add(beam); const P = await K3.obj('5上-balance', 'Pan'); P.position.y = -1.38; panL = new THREE.Group(); panL.add(P); panR = panL.clone(true); placePans(); el._glb = true; reset(8, true); }).catch(e => { console.warn('天平模型没加载上', e); fallback(); placePans(); reset(8, true); }); else { fallback(); placePans(); reset(8, true); } };
  go();
});
