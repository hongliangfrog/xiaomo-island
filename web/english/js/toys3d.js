'use strict';
/* ============ 英语岛：3D 单词玩具（全部用 three.js 基本几何体现搭，不需要模型文件） ============ */
/* ---------- 每个单元的 3D 小屋 ---------- */
const NUMW = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const BCOL = ['#E2574C', '#F2B134', '#3FAE49', '#3D8FD1', '#8E6BCF', '#F49AA8', '#2FA58A', '#F28C28', '#5DB0E8', '#D45D8C'];
const T3item = (w, make, o = {}) => Object.assign({ w, make }, o);
window.TOY3D = {
  '上1': { name: '文具小屋', mode: 'find', items: ['ruler', 'pencil', 'eraser', 'crayon', 'bag', 'pen', 'pencil box', 'book'].map(w => T3item(w, TOYS[w], { q: `Show me your ${w}.` })) },
  '上2': { name: '颜料工坊', mode: 'find', items: [['red', '#E2574C'], ['green', '#3FAE49'], ['yellow', '#F7D34A'], ['blue', '#3D8FD1'], ['black', '#2B2B2B'], ['brown', '#8B5A2B'], ['white', '#F4F4EE'], ['orange', '#F28C28']].map(([w, c]) => T3item(w, () => TOYS.paint(c), { q: `Show me ${w}.` })) },
  '上3': { name: '我的身体', mode: 'body', parts: ['head', 'face', 'ear', 'eye', 'nose', 'mouth', 'arm', 'hand', 'body', 'leg', 'foot'] },
  '上4': { name: '动物乐园', mode: 'find', items: ['duck', 'pig', 'cat', 'bear', 'dog', 'elephant', 'monkey', 'bird', 'tiger', 'panda'].map(w => T3item(w, () => TOYS[w]())) },
  '上5': { name: '美食餐桌', mode: 'find', items: ['bread', 'juice', 'egg', 'milk', 'water', 'cake', 'fish', 'rice'].map(w => T3item(w, () => TOYS[w]())) },
  '上6': { name: '数字气球', mode: 'find', items: NUMW.map((w, i) => T3item(w, () => TOYS.balloon(i + 1, BCOL[i]), { q: `Show me ${w}.` })) },
  '下1': { name: '地球仪', mode: 'globe' },
  '下2': { name: '我的家人', mode: 'find', items: ['sister', 'brother', 'grandmother', 'grandfather', 'mother', 'father', 'woman', 'man'].map(w => T3item(w, () => avatarFig(...FAMILY[w]), { fb: w === 'man' || w === 'woman' ? `This is a ${w}.` : `This is my ${w}.`, size: FAMILY[w][1].scale, fit: 'h' })) },
  '下3': { name: '动物园', mode: 'find', items: [['tall', () => TOYS.giraffe(), 1.55], ['short', () => TOYS.bear(0.62), 0.7], ['fat', () => { const g = TOYS.pig(); g.scale.set(1.4, 1.1, 1.3); return g; }, 1], ['thin', () => TOYS.monkey(0.55), 1],
    ['big', () => TOYS.elephant(), 1.5], ['small', () => TOYS.bird(), 0.5], ['long', () => TOYS.snake(), 1.6]].map(([w, make, size]) => T3item(w, make, { q: `It's ${w}.`, size })) },
  '下4': { name: '我的房间', mode: 'where' },
  '下5': { name: '水果店', mode: 'find', items: ['pear', 'apple', 'orange', 'banana', 'strawberry', 'grape', 'watermelon'].map(w => T3item(w, () => TOYS[w]())) },
  '下6': { name: '数一数', mode: 'count' }
};
/** 找某个单词/句子的读音：单元单词 → 课本里的句子 → 3D 小屋补录的句子 */
const SAYS = (() => { const m = {}; for (const u of ES.units) for (const s of u.secs) for (const sh of s.shots) for (const it of sh.items) if (it.a && !m[it.t]) m[it.t] = it.a; return m; })();
function sayKey(t) { if (!t) return null; const w = allWords().find(x => x.w.toLowerCase() === t.toLowerCase()); return (window.ESAY && ESAY[t]) || SAYS[t] || (w && w.a) || null; }
const wordZh = t => { const w = allWords().find(x => x.w.toLowerCase() === String(t).toLowerCase()); return w ? w.zh : ''; };
/** 3D 小屋页签 */
async function tab3D(panel, u) {
  const C = TOY3D[(window.TOYK || VOL) + u.n]; if (!C) return;   // 外研社新版用 外1…外6
  const status = h('div', { class: 't3-status' }, '加载中……'), chips = h('div', { class: 't3-chips' }), tools = h('div', { class: 'bk-tools' });
  const box = h('div', { class: 't3-stage' });
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🧸 3D ' + C.name), h('span', { class: 'muted' }, '拖动可以转动视角，点一点里面的东西听读音')), tools, box, status, chips);
  const st = new Stage(box, { cam: [0, 3.6, 7.2], target: [0, 0.7, 0], aspect: 0.52, minD: 3, maxD: 12, shadowSize: 6, bg: null, exposure: 0.82, hemi: 0.4, sunI: 1.35 });
  const T = { st, C, status, chips, tools, u, objs: [], tk: 0 };
  st.add(TY.at(TY.cyl(4.2, 4.4, 0.16, '#D8BC8E'), 0, -0.08, 0)); st.ground(30, '#B9D9A6', -0.16);
  const say = (t, el) => { const k = sayKey(t); if (k) return Voice.play(k); return Promise.resolve(); };
  T.say = say;
  const msg = (t, zh = '') => { status.innerHTML = ''; status.append(h('b', null, t), zh ? h('span', { class: 'muted' }, '　' + zh) : ''); };
  T.msg = msg;
  try {
    if (C.mode === 'body') await t3Body(T); else if (C.mode === 'globe') await t3Globe(T); else if (C.mode === 'where') await t3Where(T); else if (C.mode === 'count') await t3Count(T); else await t3Find(T);
  } catch (e) { console.error(e); msg('3D 场景加载失败：' + e.message); }
  onLeave(() => { T.tk++; });
}
/** 摆一圈东西，点了会跳一下、说出单词；"听音找一找"游戏 */
async function t3Find(T) {
  const { st, C } = T, n = C.items.length, two = n > 6, nf = two ? Math.ceil(n / 2) : n, CZ = 3.6, R = 3.4;
  st.camera.position.set(0, 2.7, 5.3); st.controls.target.set(0, 0.5, 0.2);
  for (let i = 0; i < n; i++) {
    const it = C.items[i], raw = await it.make(), o = fitToy(raw, it.size || 1, it.fit);
    const back = two && i >= nf, k = back ? i - nf : i, step = 0.4, rr = back ? R + 1.3 : R;
    const a = back ? (k - (n - nf - 1) / 2) * step * R / rr * (nf > n - nf ? 1 : 1) + (nf === n - nf ? step * R / rr / 2 : 0) : (k - (nf - 1) / 2) * step;
    o.position.set(Math.sin(a) * rr, 0, CZ - Math.cos(a) * rr); o.rotation.y = -a;
    const lb = K3.label(it.w, { size: 0.42 }); lb.position.y = o.userData.h + 0.35; lb.visible = false; o.add(lb);
    o.userData.it = it; o.userData.lb = lb; st.add(o); T.objs.push(o);
    st.pick(o, () => tapObj(o));
  }
  st.onFrame(dt => { if (!T.spin) return; st.scene.rotation.y += dt * 0.25; });
  const tapObj = o => { if (T.game) return T.game(o); hop(st, o); showLb(o); T.msg(o.userData.it.w, wordZh(o.userData.it.w)); T.say(o.userData.it.w); };
  const showLb = (o, ms = 2600) => { o.userData.lb.visible = true; clearTimeout(o.userData.t); o.userData.t = setTimeout(() => { o.userData.lb.visible = false; }, ms); };
  T.objs.forEach(o => T.chips.append(h('button', { class: 'word-chip', onclick: () => tapObj(o) }, o.userData.it.w)));
  T.tools.append(h('button', { class: 'btn sm', onclick: () => findGame(T, showLb) }, '🎯 听音找一找'),
    h('button', { class: 'btn soft sm', onclick: async () => { const tk = ++T.tk; for (const o of T.objs) { if (tk !== T.tk) return; hop(st, o); showLb(o, 1800); await T.say(o.userData.it.w); await sleep(250); } } }, '🔊 全部读一遍'),
    h('button', { class: 'btn ghost sm', onclick: e => { T.spin = !T.spin; e.target.classList.toggle('on', T.spin); } }, '↻ 转起来'));
  T.msg('点一点圆台上的东西，听听它的英文名字。', '也可以点下面的单词');
}
async function findGame(T, showLb) {
  const tk = ++T.tk, { st } = T, qs = shuffle(T.objs).slice(0, Math.min(6, T.objs.length));
  let good = 0;
  for (let k = 0; k < qs.length; k++) {
    if (tk !== T.tk) return;
    const o = qs[k], it = o.userData.it; let miss = 0;
    T.msg(`👂 第 ${k + 1} / ${qs.length} 题：听一听，点出它！`, '');
    const play = () => T.say(it.q && sayKey(it.q) ? it.q : it.w);
    await play();
    await new Promise(res => {
      T.game = x => {
        if (x === o) { T.game = null; res(); return; }
        miss++; shake3d(st, x); Sfx.bad(); if (miss === 2) { hop(st, o, true); showLb(o); }
      };
      T.status.append(h('button', { class: 'btn ghost sm', style: { marginLeft: '10px' }, onclick: play }, '🔊 再听'));
    });
    if (tk !== T.tk) return;
    if (!miss) good++;
    SRS.grade('w:' + it.w, miss === 0, T.u.n);
    hop(st, o, true); showLb(o); st.burst(o.position.clone().add(new THREE.Vector3(0, 1, 0)), 30); Sfx.ok();
    T.msg('✅ ' + it.w, wordZh(it.w)); await T.say(it.fb || it.w); await sleep(500);
  }
  T.game = null;
  T.msg(`🎉 一次就找对 ${good} / ${qs.length} 个！`, good >= qs.length - 1 ? '太厉害了！' : '再玩一次会更好');
  if (good >= qs.length - 1) { Store.d.stars++; Store.save(); Sfx.star(); }
}
/** 上册 Unit 3：在自己的闯关人物身上点身体部位；"Touch your ..." 游戏 */
async function t3Body(T) {
  const { st, C } = T, fig = await avatarFig(Quest.d.eq, { extra: [TY.at(TY.sph(0.04, '#F4BFA0'), 0, 1.46, 0.6)] });
  fig.scale.setScalar(1.55); st.add(fig); st.controls.target.set(0, 1.75, 0); st.camera.position.set(0, 2.1, 6.4);
  const dot = TY.sph(0.06, '#FFE07A', { emissive: '#FFB52E', emissiveIntensity: 1.2 }); dot.visible = false; st.add(dot);
  const lb = K3.label('', { size: 0.4 }); lb.visible = false; st.add(lb);
  const show = (part, p) => { dot.position.copy(p); dot.visible = true; st.scene.remove(lb); const l2 = K3.label(part, { size: 0.42 }); l2.position.copy(p).add(new THREE.Vector3(0, 0.35, 0.2)); st.add(l2); setTimeout(() => st.scene.remove(l2), 1800); };
  st.pick(fig, (o, p) => {
    const loc = fig.worldToLocal(p.clone()), part = bodyPart(loc);
    if (T.game) return T.game(part, p);
    show(part, p); T.msg(part, wordZh(part)); T.say(part);
  });
  C.parts.forEach(w => T.chips.append(h('button', { class: 'word-chip', onclick: () => { T.msg(w, wordZh(w)); T.say(w); } }, w)));
  T.tools.append(h('button', { class: 'btn sm', onclick: async () => {
    const tk = ++T.tk, qs = shuffle(C.parts).slice(0, 6); let good = 0;
    for (let k = 0; k < qs.length; k++) {
      if (tk !== T.tk) return;
      const w = qs[k], q = `Touch your ${w}.`; let miss = 0;
      T.msg(`👂 第 ${k + 1} / ${qs.length} 题：听口令，点点人物的那个部位`, '');
      await T.say(sayKey(q) ? q : w);
      await new Promise(res => { T.game = (part, p) => { if (part === w) { T.game = null; show(part, p); res(); } else { miss++; Sfx.bad(); show(part + ' ✗', p); if (miss === 2) T.msg('提示：' + w, wordZh(w)); } }; });
      if (tk !== T.tk) return;
      if (!miss) good++; SRS.grade('w:' + w, miss === 0, T.u.n); Sfx.ok(); T.msg('✅ ' + w, wordZh(w)); await T.say(w); await sleep(400);
    }
    T.game = null; T.msg(`🎉 一次就点对 ${good} / ${qs.length} 个！`, '');
  } }, '🎯 Touch your ...'));
  T.msg('这是你的闯关人物！点点它的头、眼睛、手、脚……', '装备越多越威风');
}
/** 下册 Unit 1：地球仪上的国家 */
async function t3Globe(T) {
  const { st } = T, g = globeToy(); st.add(g); st.controls.target.set(0, 1.25, 0); st.camera.position.set(0, 2.0, 4.6);
  const ball = g.children[0], pins = {};
  for (const [name, [lat, lon]] of Object.entries(COUNTRY)) {
    const pin = flagPin(COUNTRY[name][2]), p = latLon(lat, lon, 0.9);
    pin.position.copy(p); pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); ball.add(pin); pins[name] = pin;
    st.pick(pin, () => tap(name));
  }
  ball.rotation.y = -1.2; let spin = true;
  st.onFrame(dt => { if (spin) ball.rotation.y += dt * 0.15; });
  const tap = name => { if (T.game) return T.game(name); hop(st, pins[name]); T.msg(COUNTRY[name][2] + ' ' + name, wordZh(name)); T.say(name).then(() => T.say(`I'm from ${name === 'UK' || name === 'USA' ? 'the ' + name : name}.`)); };
  Object.keys(COUNTRY).forEach(n => T.chips.append(h('button', { class: 'word-chip', onclick: () => tap(n) }, COUNTRY[n][2] + ' ' + n)));
  T.tools.append(h('button', { class: 'btn ghost sm', onclick: () => { spin = !spin; } }, '⏯ 转/停'), h('button', { class: 'btn sm', onclick: async () => {
    const tk = ++T.tk, qs = shuffle(Object.keys(COUNTRY)); spin = false;
    for (const name of qs) {
      if (tk !== T.tk) return;
      T.msg('👂 听一听，在地球仪上点出这个国家的小旗子（可以拖动转地球）', ''); await T.say(name);
      await new Promise(res => { T.game = n => { if (n === name) { T.game = null; res(); } else Sfx.bad(); }; });
      Sfx.ok(); SRS.grade('w:' + name, true, T.u.n); T.msg('✅ ' + COUNTRY[name][2] + ' ' + name, wordZh(name)); await T.say(`I'm from ${name === 'UK' || name === 'USA' ? 'the ' + name : name}.`); await sleep(300);
    }
    T.game = null; spin = true; T.msg('🎉 四个国家都找到了！', '');
  } }, '🎯 找国家'));
  T.msg('拖动可以转地球。点小旗子，听听这是哪个国家。', 'UK 英国 · Canada 加拿大 · USA 美国 · China 中国');
}
/** 下册 Unit 4：on / in / under。先点玩具，再点要放的地方；"Put the ... " 游戏 */
const PLACES = { 'on the desk': [-1.3, 0.81, 0], 'in the desk': [-1.3, 0.62, -0.05], 'under the desk': [-1.3, 0, 0.05], 'on the chair': [0.45, 0.49, 0.1], 'under the chair': [0.45, 0, 0.1], 'in the toy box': [1.85, 0.06, 0.25] };
async function t3Where(T) {
  const { st } = T;
  const desk = fitToy(TOYS.desk(), 1.35); desk.position.set(-1.3, 0, 0); const chair = fitToy(TOYS.chair(), 1.0); chair.position.set(0.45, 0, 0.1); chair.rotation.y = -0.35;
  const tb = fitToy(TOYS.box(), 0.95); tb.position.set(1.85, 0, 0.25); tb.rotation.y = -0.3;
  st.camera.position.set(0, 3.0, 5.6); st.controls.target.set(0.2, 0.45, 0.6);
  st.add(desk, chair, tb);
  // 家具缩放后重新量一下摆放高度
  const top = new THREE.Box3().setFromObject(desk).max.y, seat = 0.46 * (chair.children[0].scale.x);
  PLACES['on the desk'][1] = top; PLACES['in the desk'][1] = top * 0.78; PLACES['on the chair'][1] = seat + 0.03;
  const zone = (name, [x, y, z], s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0, depthWrite: false })); m.position.set(x, y + s[1] / 2, z); m.userData.place = name; st.add(m); st.pick(m, () => tapPlace(name, m)); return m; };
  zone('on the desk', PLACES['on the desk'], [1.3, 0.35, 0.7]); zone('in the desk', [-1.3, PLACES['in the desk'][1] - 0.06, 0], [1.2, 0.14, 0.65]); zone('under the desk', [-1.3, 0, 0], [1.1, 0.5, 0.6]);
  zone('on the chair', [0.45, PLACES['on the chair'][1], 0.1], [0.55, 0.3, 0.5]); zone('under the chair', [0.45, 0, 0.1], [0.5, 0.36, 0.5]); zone('in the toy box', [1.85, 0.06, 0.25], [0.85, 0.5, 0.55]);
  const things = {}; let sel = null;
  ['car', 'ball', 'cap', 'boat'].forEach((w, i) => { const o = fitToy(TOYS[w](), 0.36); o.position.set(-1.2 + i * 0.8, 0, 2.1); o.userData.w = w; o.userData.place = null; st.add(o); things[w] = o; st.pick(o, () => tapThing(w)); });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 32), new THREE.MeshBasicMaterial({ color: 0xF2B940, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.visible = false; st.add(ring);
  st.onFrame(() => { if (sel) { ring.visible = true; ring.position.set(things[sel].position.x, things[sel].position.y + 0.02, things[sel].position.z); } else ring.visible = false; });
  const tapThing = w => { sel = w; hop(st, things[w]); T.msg(`选中了 ${w}，再点一个地方：桌子上 / 桌子里 / 桌子下 / 椅子上 / 椅子下 / 玩具箱里`, wordZh(w)); T.say(w); };
  const moveTo = async (w, place) => {
    const o = things[w], [x, y, z] = PLACES[place], k = Object.values(things).filter(t => t !== o && t.userData.place === place).length;
    o.userData.place = place; o.userData.y0 = undefined;
    await st.tween(o.position, { x: x + k * 0.3 - 0.2, y: y + 0.9, z }, 450, 'out'); await st.tween(o.position, { y }, 380, 'bounce');
  };
  const tapPlace = async name => {
    if (!sel) { T.msg('先点一个玩具（car / ball / cap / boat），再点地方。', ''); return; }
    const w = sel; sel = null; await moveTo(w, name);
    if (T.game) return T.game(w, name);
    T.msg(`The ${w} is ${name}.`, `${wordZh(w)}在${PZH[name]}`); await T.say(`It's ${name}.`);
  };
  T.tools.append(h('button', { class: 'btn sm', onclick: async () => {
    const tk = ++T.tk; let good = 0; const qs = [];
    for (let i = 0; i < 5; i++) qs.push([['car', 'ball', 'cap', 'boat'][Math.random() * 4 | 0], Object.keys(PLACES)[Math.random() * 6 | 0]]);
    for (let k = 0; k < qs.length; k++) {
      if (tk !== T.tk) return;
      const [w, place] = qs[k], q = `Put the ${w} ${place}.`; let miss = 0;
      T.msg(`👂 第 ${k + 1} / 5 题：听口令，把玩具放到对的地方`, '先点玩具，再点地方'); await T.say(q);
      await new Promise(res => { T.game = (w2, p2) => { if (w2 === w && p2 === place) { T.game = null; res(); } else { miss++; Sfx.bad(); T.msg(`不对哦，再听一遍：${miss >= 2 ? q : ''}`, miss >= 2 ? `${wordZh(w)} → ${PZH[place]}` : ''); T.say(q); } }; });
      if (tk !== T.tk) return;
      if (!miss) good++; Sfx.ok(); st.burst(things[w].position.clone().add(new THREE.Vector3(0, 0.5, 0)), 24); T.msg('✅ ' + q, `${wordZh(w)}放在${PZH[place]}`); await T.say(`It's ${place}.`); await sleep(400);
    }
    T.game = null; T.msg(`🎉 一次就放对 ${good} / 5 个！`, '');
  } }, '🎯 听口令放玩具'));
  ['on', 'in', 'under', 'desk', 'chair', 'box'].forEach(w => T.chips.append(h('button', { class: 'word-chip', onclick: () => { T.msg(w, wordZh(w)); T.say(w); } }, w)));
  T.msg('先点一个玩具，再点桌子、椅子或者玩具箱，听听它在哪儿。', 'on 在……上面 · in 在……里面 · under 在……下面');
}
const PZH = { 'on the desk': '书桌上', 'in the desk': '书桌里', 'under the desk': '书桌下', 'on the chair': '椅子上', 'under the chair': '椅子下', 'in the toy box': '玩具箱里' };
/** 下册 Unit 6：数一数 11—20 */
const NUM2 = ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
async function t3Count(T) {
  const { st } = T; st.camera.position.set(0, 2.4, 8.5); st.controls.target.set(0, 2.0, 0);
  let group = null;
  st.onFrame((dt, now) => { if (group) group.children.forEach(o => { o.rotation.z = Math.sin(now / 700 + o.userData.ph) * 0.12; }); });
  const round = async (kind) => {
    if (group) st.scene.remove(group);
    group = new THREE.Group(); st.add(group);
    const n = 11 + (Math.random() * 10 | 0);
    for (let i = 0; i < n; i++) {
      const o = kind === 'kite' ? fitToy(TOYS.kite(BCOL[i % 10], BCOL[(i + 3) % 10]), 0.8) : fitToy(TOYS.balloon('', BCOL[i % 10]), 0.75);
      const col = i % 6, row = i / 6 | 0; o.position.set((col - 2.5) * 1.05 + (row % 2) * 0.45, kind === 'kite' ? 1.3 + row * 1.15 : 0.1 + row * 0.25, kind === 'kite' ? -row * 0.4 : 1 - row * 1.1);
      o.userData.ph = Math.random() * 6; group.add(o);
    }
    return n;
  };
  const play = async kind => {
    const tk = ++T.tk; let good = 0;
    for (let k = 0; k < 5; k++) {
      if (tk !== T.tk) return;
      const n = await round(kind), q = kind === 'kite' ? 'How many kites do you see?' : 'How many balloons do you see?';
      T.msg(`👂 第 ${k + 1} / 5 题：${q}`, '数一数，点下面的数字'); T.chips.innerHTML = '';
      const opts = shuffle(uniq([n, Math.max(11, n - 1 - (Math.random() * 2 | 0)), Math.min(20, n + 1 + (Math.random() * 2 | 0))]));
      await T.say(q);
      let miss = 0;
      await new Promise(res => opts.forEach(x => T.chips.append(h('button', { class: 'word-chip big', onclick: e => { T.say(NUM2[x - 11]); if (x === n) res(); else { miss++; Sfx.bad(); e.target.disabled = true; } } }, `${x} ${NUM2[x - 11]}`))));
      if (tk !== T.tk) return;
      if (!miss) good++; SRS.grade('w:' + NUM2[n - 11], miss === 0, T.u.n); Sfx.ok(); T.msg(`✅ I see ${NUM2[n - 11]}!`, `${n}`); await sleep(1200);
    }
    T.msg(`🎉 数对了 ${good} / 5 次！`, ''); T.chips.innerHTML = ''; NUM2.forEach((w, i) => T.chips.append(h('button', { class: 'word-chip', onclick: () => T.say(w) }, `${i + 11} ${w}`)));
  };
  await round('kite');
  T.tools.append(h('button', { class: 'btn sm', onclick: () => play('kite') }, '🪁 数风筝'), h('button', { class: 'btn soft sm', onclick: () => play('balloon') }, '🎈 数气球'));
  NUM2.forEach((w, i) => T.chips.append(h('button', { class: 'word-chip', onclick: () => T.say(w) }, `${i + 11} ${w}`)));
  T.msg('天上有好多风筝！点"数风筝"，数一数有几个。', '');
}
