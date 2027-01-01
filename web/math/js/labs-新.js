'use strict';
/* ============ 新版（2024）三年级上册的实验室：
   🧊 3D 从不同方向看（观察物体）、📦 3D 纸盒展开（正方体展开图）、⛵ 3D 曹冲称象（等量替换）、
   🧮 算式拆一拆（运算顺序）、📐 线和角（锐角、直角、钝角）。3D 用省电舞台，模型很少。 ============ */
/* ---------------- 🧊 3D 从不同方向看 ---------------- */
function viewLab(el) {
  const L = lab3d(el, { cam: [5.2, 4.4, 7.2], target: [0, 0.6, 0], ground: '#E9D3B0', maxD: 16 }), { st } = L, S = 0.9;
  let grp = null, cur = null, quizDir = null;
  const DIRS = { front: { name: '正面', who: '🧒 小明', cam: [0, 0.9, 9], lb: [0, 0.3, 3.2] }, left: { name: '左面', who: '👧 小红', cam: [-9, 0.9, 0.01], lb: [-3.2, 0.3, 0] }, top: { name: '上面', who: '🦅 小鸟', cam: [0, 10, 0.02], lb: [0, 3.6, 0] } };
  const LB = {}; for (const [k, d] of Object.entries(DIRS)) { const s = K3.label(d.who + ' 从' + d.name + '看', { size: 0.34 }); s.position.set(...d.lb); st.add(s); LB[k] = s; }
  const build = () => {
    if (grp) { st.scene.remove(grp); grp.traverse(o => o.geometry && o.geometry.dispose()); }
    cur = NEWED.build(); grp = new THREE.Group();
    for (const [x, y, z] of cur.cells) { const m = TY.box(S * 0.97, S * 0.97, S * 0.97, ['#F6B96B', '#F2A93B', '#E8A35A'][(x + y + z) % 3]); m.castShadow = true; grp.add(TY.at(m, (x - 1) * S, S / 2 + z * S, (0.5 - y) * S)); }
    st.add(grp); quiz();
  };
  const look = async k => { const d = DIRS[k]; for (const [j, s] of Object.entries(LB)) s.visible = j !== k;   // 自己的牌子会挡住镜头，先藏起来
    await st.fly(d.cam, [0, 0.6, 0], 900); L.say(`现在是${d.who}从<b>${d.name}</b>看到的样子：${k === 'top' ? '从上往下看，只看得见每一摞最上面的面' : '前面的方块挡住了后面的，只看得见外面一层'}。`); };
  const quiz = () => {
    quizDir = rc(Object.keys(DIRS));
    L.side.innerHTML = '';
    L.side.append(h('div', { style: { fontSize: '18px', marginBottom: '6px' } }, '🤔 这个形状是从哪面看到的？'), h('div', { html: NEWED.grid(cur.v[quizDir], 30) }),
      h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap', marginTop: '8px' } }, ...Object.entries(DIRS).map(([k, d]) => h('button', { class: 'btn sm soft', onclick: async () => {
        if (k === quizDir) { Sfx.ok(); st.burst(new THREE.Vector3(0, 2, 0), 24); await look(k); L.say(`🌟 对！是从<b>${d.name}</b>看到的。转一转镜头，再从别的方向看看，形状一样吗？`); if (window.Brain) Brain.ev('lab', { n: 'view', ok: 1 }); }
        else { Sfx.bad(); await look(k); L.say(`从${d.name}看是现在这样，和题目里的形状比一比，不一样吧？再试试别的方向。`); }
      } }, '从' + d.name))));
    L.say('先猜一猜右边的形状是从哪面看到的，再点按钮，镜头会飞过去让你看个清楚。也可以用手指拖动画面，自己转着看。');
  };
  L.btn('🧒 从正面看', () => look('front'), 'btn ghost sm'); L.btn('👧 从左面看', () => look('left'), 'btn ghost sm'); L.btn('🦅 从上面看', () => look('top'), 'btn ghost sm');
  L.btn('🔄 换一个', () => { build(); Object.values(LB).forEach(s => { s.visible = true; }); st.fly([5.2, 4.4, 7.2], [0, 0.6, 0], 700); }, 'btn ghost sm');
  el._g3 = { look, quiz: () => quizDir, cur: () => cur };
  build();
}
/* ---------------- 📦 3D 纸盒展开：正方体展开图折一折 ---------------- */
function netLab(el) {
  const L = lab3d(el, { cam: [3.6, 5.2, 5.6], target: [0, 0.4, 0], ground: '#D8E6F0', maxD: 14 }), { st } = L;
  const COLS = ['#F2A69A', '#9CC3EA', '#A8DCB4', '#FFD08A', '#C9B6EA', '#F7C6DA'], NAMES = ['下', '前', '右', '后', '左', '上'];
  let root = null, pivots = [], faces = [], netRows = null, folded = 0, busy = false;
  const cellsOf = rows => { const c = []; rows.forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && c.push([i, j]))); return c; };
  const make = rows => {
    if (root) { st.scene.remove(root); root.traverse(o => o.geometry && o.geometry.dispose()); }
    netRows = rows; folded = 0; pivots = []; faces = [];
    const cells = cellsOf(rows), key = c => c.join(','), has = new Set(cells.map(key));
    const nb = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [c[0] + dx, c[1] + dz, dx, dz]).filter(n => has.has(n[0] + ',' + n[1]));
    const r0 = cells.reduce((b, c) => nb(c).length > nb(b).length ? c : b, cells[0]);
    // 每个面上下各贴一个编号：铺平时看得见上面的，折好后看得见朝外的（被挡住的不显示）
    const mkFace = (i) => { const m = TY.box(0.98, 0.04, 0.98, COLS[i % 6]); m.castShadow = true; m.userData.base = COLS[i % 6]; for (const y of [0.11, -0.11]) { const lb = K3.label(String(i + 1), { size: 0.36, bg: null, bold: true }); lb.material.depthTest = true; lb.position.set(0, y, 0); m.add(lb); } faces.push(m); return m; };
    root = new THREE.Group(); root.position.y = 0.05; st.add(root);
    const seen = new Set([key(r0)]), q = [[r0, root]]; root.add(mkFace(0));
    // 宽度优先：每个新面挂在旁边已经放好的面上，铰链就在公共边上
    while (q.length) {
      const [c, par] = q.shift();
      for (const [x, z, dx, dz] of nb(c)) {
        const k = x + ',' + z; if (seen.has(k)) continue; seen.add(k);
        const pv = new THREE.Group(); pv.position.set(dx * 0.5, 0, dz * 0.5); par.add(pv);
        const f = mkFace(faces.length); f.position.set(dx * 0.5, 0, dz * 0.5); pv.add(f);
        const g = new THREE.Group(); f.add(g);   // 下一层挂在这个面上（面中心）
        pv.userData = { axis: dx ? 'z' : 'x', sign: dx ? (dx > 0 ? 1 : -1) : (dz > 0 ? -1 : 1) };
        pivots.push(pv); q.push([[x, z], g]);
      }
    }
    const xs = cells.map(c => c[0]), zs = cells.map(c => c[1]);   // 铺平时让整张展开图在画面中间
    root.position.x = -((Math.min(...xs) + Math.max(...xs)) / 2 - r0[0]); root.position.z = -((Math.min(...zs) + Math.max(...zs)) / 2 - r0[1]);
    side();
  };
  const setT = t => { for (const pv of pivots) { const { axis, sign } = pv.userData; pv.rotation.set(0, 0, 0); pv.rotation[axis] = sign * t * Math.PI / 2; } };
  const check = () => {   // 折好以后：每个面中心在哪里？有重叠就折不成
    root.updateMatrixWorld(true);
    const pos = faces.map(f => { const v = new THREE.Vector3(); f.getWorldPosition(v); return [Math.round(v.x * 2), Math.round((v.y - 0.05) * 2), Math.round(v.z * 2)].join(','); });
    const dup = pos.filter((p, i) => pos.indexOf(p) !== i);
    faces.forEach((f, i) => { f.material.color.set(dup.includes(pos[i]) ? '#E74C3C' : f.userData.base).convertSRGBToLinear(); });
    return dup.length === 0;
  };
  const fold = async () => {
    if (busy) return; busy = true;
    const p = { _t: folded, get t() { return this._t; }, set t(v) { this._t = v; setT(v); } };
    const to = folded ? 0 : 1;
    await st.tween(p, { t: to }, 1600, 'inOut'); folded = to; busy = false;
    if (folded) {
      const ok = check(); if (ok) { Sfx.ok(); st.burst(new THREE.Vector3(0, 1, 0), 30); }  else Sfx.bad();
      L.say(ok ? '🌟 折成了一个正方体！6 个面正好围起来，没有重叠。数一数：哪两个面是相对的？它们在展开图里连在一起吗？' : '❌ 折不成！红色的两个面叠在一起了，正方体就会缺一个面。看看展开图：哪几块挤在同一边了？');
      if (window.Brain) Brain.ev('lab', { n: 'net', ok: ok ? 1 : 0 });
    } else { faces.forEach(f => f.material.color.set(f.userData.base).convertSRGBToLinear()); L.say('展开了。先想一想：这个图形能折成正方体吗？想好了再点"折一折"。'); }
  };
  const side = () => {
    L.side.innerHTML = '';
    L.side.append(h('div', { style: { fontSize: '17px', marginBottom: '6px' } }, '选一个展开图，先猜，再折一折：'),
      h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } }, ...[...NEWED.NETS.slice(0, 6), ...NEWED.BAD.slice(0, 4), ...NEWED.NETS.slice(6)].map(rows => h('button', { class: 'btn ghost sm', style: { padding: '4px' }, title: '用这个展开图', onclick: () => { if (!busy) { make(rows); L.say('先猜一猜：能折成正方体吗？再点"折一折"看看。'); } }, html: NEWED.net(rows, 9) }))));
  };
  L.btn('📦 折一折 / 展开', fold); L.btn('🎲 随机换一个', () => !busy && make(Math.random() < .6 ? rc(NEWED.NETS) : rc(NEWED.BAD)), 'btn ghost sm');
  el._g3 = { fold, make, check, folded: () => folded };
  make(NEWED.NETS[0]);
  L.say('这是正方体纸盒剪开后铺平的样子。点"折一折"，看看它怎样围成正方体。右边还有好多展开图，有的能折成，有的不能——先猜一猜！');
}
/* ---------------- ⛵ 3D 曹冲称象：等量替换 ---------------- */
function swapLab(el) {
  const L = lab3d(el, { cam: [0, 3.2, 8.2], target: [0, 0.4, 0], ground: null, maxD: 14 }), { st } = L;
  const water = TY.box(30, 0.05, 14, '#5FA8D3', { transparent: true, opacity: 0.82, roughness: 0.2 }); water.position.y = -0.03; st.add(water);
  st.add(TY.at(TY.box(6, 0.6, 6, '#C9B48A'), -6.2, 0.0, 0));   // 岸
  const boat = new THREE.Group(); st.add(boat);
  boat.add(TY.at(TY.box(3.2, 0.7, 1.4, '#8B5A2B'), 0, 0.15, 0)); boat.add(TY.at(TY.box(3.0, 0.08, 1.2, '#C98B53'), 0, 0.5, 0));
  const mark = TY.box(3.24, 0.03, 1.44, '#E74C3C'); mark.visible = false; boat.add(mark);
  const ele = new THREE.Group(); st.add(ele);
  const gray = '#9AA3AD'; ele.add(TY.at(TY.sph(0.55, gray), 0, 0.85, 0)); ele.add(TY.at(TY.sph(0.34, gray), 0.62, 1.05, 0)); ele.add(TY.at(TY.cyl(0.08, 0.06, 0.6, gray), 0.95, 0.8, 0, 0, 0, 0.5));
  for (const [x, z] of [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]]) ele.add(TY.at(TY.cyl(0.12, 0.12, 0.5, gray), x, 0.3, z));
  for (const s of [-1, 1]) ele.add(TY.at(TY.sph(0.2, '#B8C0C8'), 0.5, 1.15, s * 0.3));
  ele.scale.setScalar(0.9);
  const SHORE = [-5, 0.3, 0], ON = [0, 0.56, 0], T = 4000, EACH = 500;   // 大象 4000 千克，每块石头 500 千克
  let stones = [], step = 0, kg = 0;
  ele.position.set(...SHORE);
  const sinkOf = w => 0.05 + 0.32 * w / T;   // 船越重沉得越深
  const setSink = (w, ms = 900) => st.tween(boat.position, { y: -sinkOf(w) + 0.05 }, ms, 'out');
  const panel = () => { L.side.innerHTML = ''; L.side.append(h('div', { style: { fontSize: '18px' } }, ['① 赶大象上船', '② 在船舷上画线', '③ 赶大象下船', '④ 往船上装石头', '⑤ 称一称石头'].map((t, i) => (i < step ? '✅ ' : i === step ? '👉 ' : '　 ') + t).join('\n')), stones.length ? h('div', { style: { marginTop: '8px' } }, `船上有 ${stones.length} 块石头`) : null); L.side.firstChild.style.whiteSpace = 'pre-line'; };
  const next = async () => {
    if (step === 0) { await st.tween(ele.position, { x: ON[0], y: ON[1] + 0.6 }, 900, 'inOut'); await st.tween(ele.position, { y: ON[1] }, 300, 'out'); await setSink(T); L.say('大象上船了，船往下沉了好多。水面在船舷的什么地方？'); }
    else if (step === 1) { mark.position.y = -boat.position.y + 0.0; mark.visible = true; L.say('沿着水面，在船舷上画一条线。这条线记住了"大象让船沉下去多深"。'); }
    else if (step === 2) { await st.tween(ele.position, { y: ON[1] + 0.6 }, 300, 'out'); await st.tween(ele.position, { x: SHORE[0], y: SHORE[1] }, 900, 'inOut'); await setSink(0); L.say('大象下船了，船浮了上来，红线露出了水面。'); }
    else if (step === 3) { L.say('点"放一块石头"，往船上装石头，看水面什么时候正好到红线。'); stoneBtn.disabled = false; }
    else if (step === 4) { const t = stones.length * EACH; L.say(`一块一块称：每块 ${EACH} 千克，${stones.length} 块一共 ${stones.length} × ${EACH} = ${t} 千克，就是 ${t / 1000} 吨。船沉到了同一条线，所以<b>大象和石头一样重，大约 ${t / 1000} 吨</b>！把称不了的大象，换成一样重、能称的石头——这就是"等量替换"。`); Sfx.ok(); st.burst(new THREE.Vector3(0, 1.4, 0), 30); if (window.Brain) Brain.ev('lab', { n: 'swap', ok: 1 }); }
    step = Math.min(step + 1, 5); panel(); nextBtn.textContent = step >= 5 ? '🔁 再来一次' : '下一步 ▶';
    if (step >= 5) { nextBtn.onclick = reset; }
  };
  const addStone = async () => {
    if (step !== 4 || stones.length * EACH >= T) return;
    const s = TY.mk(new THREE.DodecahedronGeometry(0.18), '#7D7466'); const i = stones.length; s.position.set(-1.2 + (i % 4) * 0.8, 1.6, -0.3 + Math.floor(i / 4) * 0.6); boat.add(s); stones.push(s);
    await st.tween(s.position, { y: 0.66 }, 380, 'out'); kg = stones.length * EACH; await setSink(kg, 500); Sfx.tap(); panel();
    if (kg >= T) { stoneBtn.disabled = true; L.say(`水面正好到红线了！船上一共放了 ${stones.length} 块石头。再点"下一步"称一称。`); } else L.say(`放了 ${stones.length} 块，水面还没到红线，再放。`);
  };
  const reset = () => { stones.forEach(s => boat.remove(s)); stones = []; step = 0; kg = 0; mark.visible = false; ele.position.set(...SHORE); setSink(0, 400); stoneBtn.disabled = true; nextBtn.textContent = '下一步 ▶'; nextBtn.onclick = next; panel(); L.say('曹冲的办法分几步？我们一步一步来。点"下一步"。'); };
  const nextBtn = L.btn('下一步 ▶', next), stoneBtn = L.btn('🪨 放一块石头', addStone, 'btn soft sm');
  el._g3 = { next, addStone, state: () => ({ step, kg, n: stones.length }) };
  reset(); setSink(0, 10);
}
/* ---------------- 🧮 算式拆一拆：运算顺序 ---------------- */
function mixLab(el) {
  const box = h('div', { class: 'card', style: { padding: '18px' } }), say = h('div', { class: 'narr' }), lines = h('div', { style: { fontSize: '30px', fontFamily: 'var(--ui)', lineHeight: 1.6, margin: '10px 0' } });
  el.append(box);
  let tok = [], E = null;
  const parse = e => e.replace(/\(/g, '( ').replace(/\)/g, ' )').split(/\s+/).filter(Boolean);
  const calc = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
  const firstOp = t => {   // 先算哪一个运算符：括号里 → 乘除 → 从左往右
    const lp = t.indexOf('(');
    if (lp >= 0) { const rp = t.indexOf(')', lp); const inner = t.slice(lp + 1, rp); const k = inner.findIndex((x, i) => i % 2 === 1 && (x === '×' || x === '÷')); return lp + 1 + (k >= 0 ? k : 1); }
    const k = t.findIndex((x, i) => (x === '×' || x === '÷')); return k >= 0 ? k : 1;
  };
  const draw = () => {
    lines.lastChild && lines.lastChild.classList && lines.lastChild.classList.remove('cur');
    const row = h('div', { class: 'cur' }, lines.children.length ? '= ' : '');
    tok.forEach((x, i) => row.append(/[+−×÷]/.test(x) && tok.length > 1 ? h('button', { class: 'btn soft sm', style: { fontSize: '26px', margin: '0 4px', minWidth: '46px' }, onclick: () => pick(i) }, x) : h('span', { style: { margin: '0 4px' } }, x)));
    lines.append(row);
  };
  const pick = i => {
    const f = firstOp(tok);
    if (i !== f) { Sfx.bad(); say.innerHTML = `先别急！${tok.includes('(') ? '有括号，要先算括号里面的' : tok.some(x => x === '×' || x === '÷') && /[+−]/.test(tok[i]) ? '有乘、除法又有加、减法，要先算乘、除法' : '同一级运算，要从左往右算'}。`; return; }
    Sfx.tap();
    const v = calc(+tok[i - 1], tok[i], +tok[i + 1]); tok.splice(i - 1, 3, String(v));
    const lp = tok.indexOf('('); if (lp >= 0 && tok[lp + 2] === ')') tok.splice(lp, 3, tok[lp + 1]);
    if (tok.length === 1) { draw(); say.innerHTML = `🌟 算完了：${E.e} = ${tok[0]}。说一说：你为什么先算那一步？`; Sfx.ok(); if (window.Brain) Brain.ev('lab', { n: 'mix', ok: 1 }); return; }
    draw(); say.textContent = '对！再点下一步要算的运算符。';
  };
  const start = () => { E = NEWED.expr(); tok = parse(E.e); lines.innerHTML = ''; draw(); say.textContent = '点一点：这道算式应该先算哪个运算符？点对了就会算出来，写成下一行（这叫递等式）。'; };
  box.append(h('h3', { style: { margin: '0 0 6px' } }, '🧮 算式拆一拆'), say, lines, h('div', { class: 'row' }, h('button', { class: 'btn', onclick: start }, '🔄 换一道'),
    h('span', { class: 'muted' }, '口诀：有括号先算括号里的；先乘除，后加减；同一级，从左往右。')));
  el._g3 = { pick, firstOp: () => firstOp(tok), tok: () => tok.slice(), start };
  start();
}
/* ---------------- 📐 线和角：线段、射线、直线；拖一拖变出锐角、直角、钝角 ---------------- */
function angleLab(el) {
  const W = 560, H = 290, O = [280, 250], A = [170, 150], B = [390, 150], NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  Object.assign(svg.style, { width: '100%', maxWidth: W + 'px', height: 'auto', touchAction: 'none', background: '#FFFDF6', borderRadius: '14px', border: '2px solid #EADFC8', display: 'block' });
  const say = h('div', { class: 'narr' }), tag = h('div', { class: 'big-num', style: { minHeight: '1.5em', margin: '6px 0' } });
  const len = h('input', { type: 'range', min: 70, max: 240, value: 170 });
  let mode = 'angle', deg = 60, tri = false, target = null, kind = 'seg', dist = false, drag = false;
  const kindOf = d => d < 90 ? '锐角' : d === 90 ? '直角' : '钝角', COL = { 锐角: '#2E86C1', 直角: '#1E8449', 钝角: '#C0392B' };
  const f1 = v => (+v).toFixed(1);
  const ln = (x1, y1, x2, y2, c = '#2F2A33', w = 4) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const dot = (x, y, c = '#C0392B', r = 6) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
  const tx = (x, y, t, s = 18, c = '#2F2A33') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
  const flow = (x1, x2) => `<line x1="${x1}" y1="${A[1]}" x2="${x2}" y2="${A[1]}" stroke="#2F2A33" stroke-width="4" stroke-dasharray="12 9"><animate attributeName="stroke-dashoffset" from="0" to="-21" dur="0.8s" repeatCount="indefinite"/></line>`;
  const arrow = (x, d) => `<polygon points="${x},${A[1]} ${x - d * 15},${A[1] - 8} ${x - d * 15},${A[1] + 8}" fill="#2F2A33"/>`;
  const drawAngle = () => {
    const L = +len.value, r = deg * Math.PI / 180, bx = O[0] + Math.cos(r) * L, by = O[1] - Math.sin(r) * L, k = kindOf(deg), c = COL[k];
    let s = '';
    if (tri) s += `<polygon points="${O[0]},${O[1]} ${O[0] + 150},${O[1]} ${O[0]},${O[1] - 150}" fill="#7EC8E355" stroke="#3B8FB5" stroke-width="2"/>` + tx(O[0] + 46, O[1] - 36, '三角尺', 15, '#3B8FB5');
    s += deg === 90 ? `<polyline points="${O[0] + 24},${O[1]} ${O[0] + 24},${O[1] - 24} ${O[0]},${O[1] - 24}" fill="none" stroke="${c}" stroke-width="3"/>`
      : `<path d="M ${O[0] + 38} ${O[1]} A 38 38 0 0 0 ${f1(O[0] + Math.cos(r) * 38)} ${f1(O[1] - Math.sin(r) * 38)} L ${O[0]} ${O[1]} Z" fill="${c}22" stroke="${c}" stroke-width="3"/>`;
    s += ln(O[0], O[1], O[0] + L, O[1]) + ln(O[0], O[1], bx, by, c) + dot(O[0], O[1]) + tx(O[0], O[1] + 28, '顶点', 16, '#C0392B');
    s += tx(O[0] + L - 12, O[1] + 26, '边', 16) + tx(bx + (bx >= O[0] ? 22 : -22), by + 4, '边', 16, c);
    s += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="14" fill="#F2B135" stroke="#7a5b00" stroke-width="2" style="cursor:grab"/>`;
    svg.innerHTML = s;
    tag.innerHTML = `<span style="color:${c}">${k}</span> <span class="muted" style="font-size:18px">${k === '直角' ? '和三角尺上的直角正好重合' : k === '锐角' ? '比直角小' : '比直角大'}</span>`;
  };
  const drawLine = () => {
    let s = '';
    if (dist) {
      const P = [280, 40], C = [280, 330], q = t => [(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1]];
      let cl = 0; for (let i = 0; i < 60; i++) { const a = q(i / 60), b = q((i + 1) / 60); cl += Math.hypot(b[0] - a[0], b[1] - a[1]); }
      const pl = 2 * Math.hypot(P[0] - A[0], P[1] - A[1]), cm = v => (v / 44).toFixed(1).replace(/\.0$/, '');
      s += `<path d="M ${A[0]} ${A[1]} Q ${C[0]} ${C[1]} ${B[0]} ${B[1]}" fill="none" stroke="#E67E22" stroke-width="4"/>` + `<polyline points="${A.join(',')} ${P.join(',')} ${B.join(',')}" fill="none" stroke="#2E86C1" stroke-width="4"/>` + ln(A[0], A[1], B[0], B[1], '#1E8449', 5);
      s += dot(...A) + dot(...B) + tx(A[0] - 18, A[1] + 6, 'A') + tx(B[0] + 18, B[1] + 6, 'B') + tx(280, 30, `折线 约 ${cm(pl)} 厘米`, 16, '#2E86C1') + tx(280, 142, '线段 5 厘米', 16, '#1E8449') + tx(280, 262, `曲线 约 ${cm(cl)} 厘米`, 16, '#E67E22');
      tag.innerHTML = '<span style="color:#1E8449">线段最短</span> <span class="muted" style="font-size:18px">这条线段的长度，叫作 A、B 两点间的距离</span>';
    } else if (kind === 'seg') {
      s += ln(A[0], A[1], B[0], B[1]) + dot(...A) + dot(...B) + tx(A[0], A[1] + 32, 'A（端点）', 16) + tx(B[0], B[1] + 32, 'B（端点）', 16) + tx(280, 120, '线段 AB', 18, '#555');
      tag.innerHTML = '线段 <span class="muted" style="font-size:18px">2 个端点，长度是确定的，能用尺子量</span>';
    } else if (kind === 'ray') {
      s += ln(A[0], A[1], B[0], B[1]) + flow(B[0], W - 26) + arrow(W - 10, 1) + dot(...A) + dot(B[0], B[1], '#2F2A33', 4) + tx(A[0], A[1] + 32, 'A（端点）', 16) + tx(B[0], B[1] + 32, 'B', 16) + tx(470, 120, '一直延长……', 16, '#555');
      tag.innerHTML = '射线 <span class="muted" style="font-size:18px">1 个端点，向一端无限延长，量不出长度</span>';
    } else {
      s += ln(A[0], A[1], B[0], B[1]) + flow(A[0], 26) + flow(B[0], W - 26) + arrow(10, -1) + arrow(W - 10, 1) + dot(A[0], A[1], '#2F2A33', 4) + dot(B[0], B[1], '#2F2A33', 4) + tx(A[0], A[1] + 32, 'A', 16) + tx(B[0], B[1] + 32, 'B', 16) + tx(90, 120, '……一直延长', 16, '#555') + tx(470, 120, '一直延长……', 16, '#555');
      tag.innerHTML = '直线 <span class="muted" style="font-size:18px">没有端点，向两端无限延长，量不出长度</span>';
    }
    svg.innerHTML = s;
  };
  const draw = () => mode === 'angle' ? drawAngle() : drawLine();
  const setDeg = d => { d = Math.max(15, Math.min(170, Math.round(d))); if (Math.abs(d - 90) <= 4) d = 90; if (kindOf(d) !== kindOf(deg)) Sfx.tap(); deg = d; drawAngle(); };
  const move = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; let d = Math.atan2(O[1] - y, x - O[0]) * 180 / Math.PI; if (d < 0) d = d < -90 ? 170 : 15; setDeg(d); };
  svg.addEventListener('pointerdown', e => { if (mode !== 'angle') return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (_) { } move(e); });
  svg.addEventListener('pointermove', e => drag && move(e));
  const up = () => { drag = false; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  len.oninput = () => { drawAngle(); say.innerHTML = '边变长、变短了，角的大小变了吗？<b>没有！</b>角的大小只看两条边张开得大不大，和边画得长短没有关系。'; };
  const triBtn = h('button', { class: 'btn ghost sm', onclick: () => { tri = !tri; triBtn.classList.toggle('on', tri); drawAngle(); say.innerHTML = tri ? '把三角尺的直角顶点对准角的顶点，一条直角边和角的一条边重合，再看另一条边：在三角尺里面是<b>锐角</b>，正好重合是<b>直角</b>，在外面是<b>钝角</b>。' : '拖动黄色圆点，把角张大、合小。'; } }, '📐 放上三角尺');
  const check = () => {
    if (!target) return null;
    const ok = kindOf(deg) === target;
    if (ok) { Sfx.ok(); say.innerHTML = `🌟 对！这是一个<b>${target}</b>。${target === '直角' ? '直角的两条边像墙角一样互相垂直。' : target === '锐角' ? '锐角比直角小，看起来"尖尖的"。' : '钝角比直角大，张得很开。'}再点"考考我"换一个。`; target = null; if (window.Brain) Brain.ev('lab', { n: 'angle', ok: 1 }); }
    else { Sfx.bad(); say.innerHTML = `现在是${kindOf(deg)}，要的是<b>${target}</b>。${target === '直角' ? '慢慢拖，拖到出现小方框的位置。' : target === '锐角' ? '把边往下合一合，比直角小。' : '把边再张开些，比直角大。'}可以放上三角尺比一比。`; }
    return ok;
  };
  const quiz = () => { target = rc(['锐角', '直角', '钝角'].filter(k => k !== kindOf(deg))); say.innerHTML = `🎯 拖动黄色圆点，变出一个<b>${target}</b>，再点"拖好了"。`; return target; };
  const rowA = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, triBtn, h('label', { class: 'muted' }, '边的长短 ', len), h('button', { class: 'btn soft sm', onclick: quiz }, '🎯 考考我'), h('button', { class: 'btn sm', onclick: check }, '✅ 拖好了'));
  const LINE_SAY = { seg: '线段：把线拉直，两头各有一个端点。量一量，有确定的长度。', ray: '射线：从端点 A 出发，向一边一直延长下去，像手电筒射出的光。', line: '直线：向两边一直延长下去，没有端点，没有尽头。' };
  const pickLine = k => { mode = 'line'; dist = k === 'dist'; if (!dist) kind = k; svg.style.cursor = 'default'; rowA.style.display = 'none'; draw(); say.innerHTML = dist ? '从 A 到 B 可以走很多条路：弯弯的曲线、折线……<b>线段最短</b>。所以过马路要走斑马线直着过，又近又安全。' : LINE_SAY[k]; };
  const rowL = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, ...[['seg', '— 线段'], ['ray', '→ 射线'], ['line', '↔ 直线'], ['dist', '📏 两点间的距离']].map(([k, t]) => h('button', { class: 'btn ghost sm', onclick: () => pickLine(k) }, t)));
  const toAngle = () => { mode = 'angle'; svg.style.cursor = 'crosshair'; rowA.style.display = ''; draw(); say.innerHTML = '从一个点（顶点）引出两条射线，就组成了一个<b>角</b>。拖动黄色圆点，把角张大、合小，看看它变成了什么角。'; };
  el.append(h('div', { class: 'row', style: { gap: '8px', marginBottom: '8px' } }, h('button', { class: 'btn sm', onclick: toAngle }, '📐 角'), h('span', { class: 'muted' }, '线：'), rowL), rowA, tag, svg, say);
  el._g3 = { setDeg, kind: () => kindOf(deg), deg: () => deg, quiz, check, line: pickLine, angle: toAngle, svg: () => svg.innerHTML.length };
  toAngle();
}
if (window.ED) {
  lab(1, '🧊', '3D 从不同方向看', '小方块搭成的形状，从正面、左面、上面看', viewLab);
  lab(1, '📦', '3D 纸盒展开', '正方体展开图折一折：能不能围成正方体？', netLab);
  lab(2, '🧮', '算式拆一拆', '先算哪一步？点一点，写成递等式', mixLab);
  lab(3, '⛵', '3D 曹冲称象', '把大象换成一样重的石头：等量替换', swapLab);
  lab(5, '📐', '线和角', '线段、射线、直线；拖一拖，变出锐角、直角、钝角', angleLab);
}
