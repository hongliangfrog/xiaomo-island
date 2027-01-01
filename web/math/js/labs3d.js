'use strict';
/* ============ 数学岛：3D 实验室（模型、思想、方法看得见、摸得着） ============ */
/** 3D 实验室的公共框架：舞台 + 旁白 + 按钮行 */
function lab3d(el, { cam = [0, 6, 8], target = [0, 0, 0], aspect = 0.56, ground = '#D2B48A', minD = 3, maxD = 20 } = {}) {
  const tools = h('div', { class: 'row lab3d-tools' }), box = h('div', { class: 'lab3d-stage' }), narr = h('div', { class: 'narr lab3d-narr' }), side = h('div', { class: 'lab3d-side' });
  const right = h('div', { class: 'lab3d-right' }, side);
  el.append(tools, h('div', { class: 'lab3d-wrap' }, box, right), narr);
  const st = new Stage(box, { cam, target, aspect, minD, maxD, shadowSize: 9, exposure: 0.74, hemi: 0.42, sunI: 1.3 });
  if (ground) st.add(TY.at(TY.cyl(9, 9.2, 0.2, ground), 0, -0.1, 0));
  const say = (t) => { narr.innerHTML = t; };
  const btn = (t, f, cls = 'btn sm') => { const b = h('button', { class: cls, onclick: f }, t); tools.append(b); return b; };
  return { st, tools, narr, side, right, say, btn, busy: false };
}
const MCOL = { h: '#3D8FD1', t: '#F2B135', o: '#E2574C' };
function gridTex(col, nx, ny) { return TY.tex(256, Math.max(32, Math.round(256 * ny / nx)), (c, w, hh) => { c.fillStyle = col; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; for (let i = 0; i <= nx; i++) { c.beginPath(); c.moveTo(i * w / nx, 0); c.lineTo(i * w / nx, hh); c.stroke(); } for (let j = 0; j <= ny; j++) { c.beginPath(); c.moveTo(0, j * hh / ny); c.lineTo(w, j * hh / ny); c.stroke(); } }); }
/** 计数块：一个 = 小方块，十 = 一条，百 = 一板（贴了格子纹，看得出 10 个、100 个） */
const BT = { S: 0.17 };
function block(kind) {
  const S = BT.S, col = MCOL[kind];
  const dims = kind === 'h' ? [S * 10, S, S * 10, 10, 10] : kind === 't' ? [S, S, S * 10, 1, 10] : [S, S, S, 1, 1];
  const top = TY.texMat(gridTex(col, dims[3], dims[4]), { roughness: 0.45 }), side = TY.texMat(gridTex(col, kind === 'o' ? 1 : 10, 1), { roughness: 0.45 }), plain = K3.mat(col, { roughness: 0.45 });
  const mats = kind === 'h' ? [side, side, top, top, side, side] : kind === 't' ? [side, side, top, top, plain, plain] : [plain, plain, plain, plain, plain, plain];
  const m = new THREE.Mesh(new THREE.BoxGeometry(dims[0] * 0.98, S * 0.98, dims[2] * 0.98), mats); m.castShadow = m.receiveShadow = true;
  m.userData.kind = kind; return m;
}
/** 数位垫子：百位、十位、个位三栏 */
const COLX = { h: -3.1, t: 0.15, o: 2.9 };
function placeMats(st, rows = [[-1.1, '']]) {
  for (const [k, x] of Object.entries(COLX)) {
    st.add(TY.at(TY.box(k === 'h' ? 2.3 : k === 't' ? 2.7 : 1.9, 0.02, 4.6, k === 'h' ? '#B9D4F0' : k === 't' ? '#F5DC9C' : '#F2BDB5'), x, 0.01, 0.2));
    const lb = K3.label({ h: '百位', t: '十位', o: '个位' }[k], { size: 0.42 }); lb.position.set(x, 0.3, -2.4); st.add(lb);
  }
}
/** 把每一栏里的块排整齐：百摞起来、十并排、一按 5 个一行 */
function layoutBlocks(st, groups, ms = 600) {
  const ps = [];
  for (const g of groups) {
    const z0 = g.z, byK = { h: [], t: [], o: [] };
    g.blocks.forEach(b => byK[b.userData.kind].push(b));
    byK.h.forEach((b, i) => ps.push(st.tween(b.position, { x: COLX.h + (i % 2 ? 0.08 : -0.08), y: BT.S / 2 + i * BT.S * 1.8, z: z0 }, ms)));
    byK.t.forEach((b, i) => { const n = byK.t.length, sp = n > 10 ? 2.4 / n : 0.24; ps.push(st.tween(b.position, { x: COLX.t + (i - (n - 1) / 2) * sp, y: BT.S / 2, z: z0 }, ms)); });
    byK.o.forEach((b, i) => { const c = i % 5, r = Math.floor(i / 5); ps.push(st.tween(b.position, { x: COLX.o + (c - 2) * 0.25, y: BT.S / 2, z: z0 - 0.75 + r * 0.25 }, ms)); });
  }
  return Promise.all(ps);
}
function makeNum(st, n, z, x0 = 0) { const out = []; const d = { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; for (const k of ['h', 't', 'o']) for (let i = 0; i < d[k]; i++) { const b = block(k); b.position.set(COLX[k] + x0, 4, z); st.add(b); out.push(b); } return out; }
const digitsOf = n => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
/** 3D 计数块实验室。mode: add 满十进一 / sub 退一当十 / div 平均分 */
function blocksLab(el, mode) {
  const L = lab3d(el, { cam: [0, 7.2, 7.6], target: [0, 0, 0.4] }), { st } = L;
  placeMats(st);
  let A, B, groups = [], plates = [], onPlate = [];
  const pick = () => {
    if (mode === 'add') {
      // 个位一定满十；六成的题十位也满十（连续进位）
      const o1 = ri(3, 9), o2 = ri(10 - o1, 9), two = Math.random() < .6;
      const t1 = ri(1, 8), t2 = two ? ri(Math.max(0, 9 - t1), 9) : ri(0, Math.max(0, 8 - t1));
      const c = two ? 1 : 0, h1 = ri(1, 4), h2 = ri(1, Math.max(1, 8 - h1 - c));
      A = h1 * 100 + t1 * 10 + o1; B = h2 * 100 + t2 * 10 + o2;
    } else if (mode === 'sub') {
      // 个位一定不够减；一半的题十位也要退位（连续退位）
      const o1 = ri(0, 7), o2 = ri(o1 + 1, 9), two = Math.random() < .5;
      const t1 = ri(0, 8), t2 = two ? ri(t1, 9) : ri(0, Math.max(0, t1 - 1));
      const h1 = ri(3, 9), h2 = ri(1, h1 - (two ? 1 : 0) - (t1 - 1 - t2 < 0 && !two ? 1 : 0) - 1 || 1);
      A = h1 * 100 + t1 * 10 + o1; B = h2 * 100 + t2 * 10 + o2; if (B >= A) B = A - ri(11, 59);
    }
    else { B = ri(2, 6); A = B * ri(11, 49) + (Math.random() < .4 ? ri(1, B - 1) : 0); if (A > 299) A = B * ri(11, 30); }
  };
  const clear = () => { for (const g of groups) g.blocks.forEach(b => st.scene.remove(b)); plates.concat(onPlate).forEach(p => st.scene.remove(p)); groups = []; plates = []; onPlate = []; };
  const setup = async () => {
    clear(); pick();
    groups.push({ z: mode === 'add' ? -1.0 : -0.6, blocks: makeNum(st, A, -1) });
    if (mode === 'add') groups.push({ z: 1.45, blocks: makeNum(st, B, 1.45) });
    if (mode === 'div') for (let i = 0; i < B; i++) { const p = TY.at(TY.cyl(0.95, 0.85, 0.06, '#FFFFFF'), (i - (B - 1) / 2) * 2.1, 0.03, 2.9); st.add(p); plates.push(p); }
    await layoutBlocks(st, groups, 700);
    L.side.innerHTML = colPanel(0);
    L.say(mode === 'add' ? `先用计数块摆出 <b>${A}</b> 和 <b>${B}</b>。蓝色板是"百"，黄色条是"十"，红色小方块是"一"。` :
      mode === 'sub' ? `先摆出 <b>${A}</b>，现在要拿走 <b>${B}</b>。` : `把 <b>${A}</b> 平均分给 <b>${B}</b> 个盘子。先分大的（百、十），再分小的（一）。`);
    stepN = 0;
  };
  const colPanel = k => {
    const op = mode === 'add' ? '+' : mode === 'sub' ? '−' : '÷';
    if (mode === 'div') return `<div class="lab3d-big">${A} ÷ ${B}</div>` + (k ? `<div class="lab3d-big">= ${Math.floor(A / B)}${A % B ? ' …… ' + (A % B) : ''}</div>` : '');
    return `<div class="lab3d-big">${A} ${op} ${B}</div><div class="explain" style="background:#fff;text-align:left">${colExplain(A, B, mode === 'add' ? '+' : '-').split('<br>').slice(0, k + 1).join('<br>')}</div>`;
  };
  let stepN = 0;
  const ofKind = (g, k) => g.blocks.filter(b => b.userData.kind === k);
  /** 10 个小的合成 1 个大的，飞到左边一栏 */
  const merge = async (g, k, big) => {
    const ten = ofKind(g, k).slice(0, 10), cx = COLX[k], z = g.z;
    await Promise.all(ten.map((b, i) => st.tween(b.position, k === 'o' ? { x: cx, y: BT.S / 2, z: z - 0.8 + i * BT.S } : { x: cx - 0.8 + i * BT.S, y: BT.S / 2 + 0.6, z }, 600)));
    await st.wait(250);
    const nb = block(big); nb.position.set(cx, k === 'o' ? BT.S / 2 : BT.S / 2 + 0.6, z); st.add(nb);
    ten.forEach(b => { st.scene.remove(b); g.blocks.splice(g.blocks.indexOf(b), 1); }); g.blocks.push(nb);
    st.burst(nb.position.clone(), 26); Sfx.ok();
    await st.tween(nb.position, { y: 1.2 }, 350, 'out'); await layoutBlocks(st, groups, 650);
  };
  /** 1 个大的拆成 10 个小的，落到右边一栏 */
  const split = async (g, k, small) => {
    const one = ofKind(g, k)[0]; if (!one) return;
    await st.tween(one.position, { x: COLX[small], y: 1.0, z: g.z }, 600, 'out');
    const ten = Array.from({ length: 10 }, (_, i) => { const b = block(small); b.position.set(COLX[small] + (small === 'o' ? 0 : -0.8 + i * BT.S), 1.0, g.z + (small === 'o' ? -0.8 + i * BT.S : 0)); st.add(b); return b; });
    st.scene.remove(one); g.blocks.splice(g.blocks.indexOf(one), 1); g.blocks.push(...ten); Sfx.tap();
    await st.wait(300); await layoutBlocks(st, groups, 650);
  };
  const takeAway = async (g, k, n) => { const bs = ofKind(g, k).slice(-n); await Promise.all(bs.map((b, i) => st.tween(b.position, { y: 3 + i * 0.05, z: g.z - 3 }, 600))); bs.forEach(b => { st.scene.remove(b); g.blocks.splice(g.blocks.indexOf(b), 1); }); await layoutBlocks(st, groups, 500); };
  const STEPS = {
    add: [
      async () => { const [ga, gb] = groups; ga.blocks.push(...gb.blocks); gb.blocks = []; groups = [ga]; await layoutBlocks(st, groups, 900); L.say(`把两堆合起来：同一栏的放在一起。个位现在有 <b>${A % 10 + B % 10}</b> 个一。`); },
      async () => { const g = groups[0], n = ofKind(g, 'o').length; if (n >= 10) { L.say(`个位有 ${n} 个一，<b>满十进一</b>：10 个一换成 1 个十，送到十位。`); await merge(g, 'o', 't'); L.say(`个位剩 <b>${n - 10}</b>，十位多了 1 个十（竖式里写进位小 1）。`); } else L.say(`个位 ${n} 个一，不满十，直接写 ${n}。`); L.side.innerHTML = colPanel(1); },
      async () => { const g = groups[0], n = ofKind(g, 't').length; if (n >= 10) { L.say(`十位有 ${n} 个十，又<b>满十进一</b>：10 个十换成 1 个百。`); await merge(g, 't', 'h'); } else L.say(`十位有 ${n} 个十，不满十。`); L.side.innerHTML = colPanel(2); },
      async () => { L.say(`百位有 ${ofKind(groups[0], 'h').length} 个百。数一数：${A} + ${B} = <b>${A + B}</b>。🎉`); L.side.innerHTML = colPanel(3); Sfx.star(); }
    ],
    sub: [
      async () => { const g = groups[0]; if (A % 10 < B % 10) { L.say(`个位 ${A % 10} 个一，不够拿走 ${B % 10} 个，<b>退一当十</b>：从十位拿 1 个十，拆成 10 个一。`); if (!ofKind(g, 't').length) await split(g, 'h', 't'); await split(g, 't', 'o'); } else L.say(`个位够减，不用退位。`); },
      async () => { const g = groups[0]; await takeAway(g, 'o', B % 10); L.say(`拿走 ${B % 10} 个一，个位还剩 <b>${ofKind(g, 'o').length}</b>。`); L.side.innerHTML = colPanel(1); },
      async () => { const g = groups[0], need = Math.floor(B / 10) % 10; if (ofKind(g, 't').length < need) { L.say(`十位不够减，再<b>退一当十</b>：从百位拿 1 个百，拆成 10 个十。`); await split(g, 'h', 't'); } await takeAway(g, 't', need); L.say(`拿走 ${need} 个十，十位还剩 <b>${ofKind(g, 't').length}</b>。`); L.side.innerHTML = colPanel(2); },
      async () => { const g = groups[0]; await takeAway(g, 'h', Math.floor(B / 100)); L.say(`拿走 ${Math.floor(B / 100)} 个百。还剩：${A} − ${B} = <b>${A - B}</b>。🎉`); L.side.innerHTML = colPanel(3); Sfx.star(); }
    ],
    div: [
      async () => { await shareKind('h'); }, async () => { await shareKind('t'); }, async () => { await shareKind('o'); },
      async () => { const q = Math.floor(A / B), r = A % B; L.say(`每个盘子里有 <b>${q}</b>${r ? `，还剩 <b>${r}</b> 个分不完（余数比除数 ${B} 小）` : '，正好分完'}。${A} ÷ ${B} = ${q}${r ? ' …… ' + r : ''}。🎉`); L.side.innerHTML = colPanel(1); Sfx.star(); }
    ]
  };
  /** 平均分某一种块：能分的先分，分剩下的拆开留给下一位 */
  const shareKind = async k => {
    const g = groups[0], have = ofKind(g, k), each = Math.floor(have.length / B), rest = have.length % B;
    const name = { h: '百', t: '十', o: '一' }[k];
    if (!have.length) { L.say(`没有"${name}"，看下一位。`); return; }
    L.say(`${have.length} 个${name}平均分给 ${B} 个盘子，每盘 <b>${each}</b> 个${name}${rest ? `，剩 ${rest} 个${name}` : ''}。`);
    const moves = []; let i = 0;
    for (let p = 0; p < B; p++) for (let j = 0; j < each; j++) { const b = have[i++]; g.blocks.splice(g.blocks.indexOf(b), 1); onPlate.push(b); const px = plates[p].position.x; moves.push(st.tween(b.position, k === 'h' ? { x: px, y: 0.1 + j * BT.S * 1.05, z: 2.9 } : k === 't' ? { x: px - 0.6 + j * 0.22, y: 0.15 + 0.2, z: 2.9 } : { x: px + 0.35 + (j % 3) * 0.2, y: 0.15 + 0.2 + Math.floor(j / 3) * BT.S, z: 2.6 }, 700)); }
    await Promise.all(moves);
    if (rest && k !== 'o') { await st.wait(400); L.say(`剩下的 ${rest} 个${name}不够每盘再分 1 个，<b>拆开</b>：每个${name}换成 10 个${k === 'h' ? '十' : '一'}，和下一位合起来再分。`); for (let r = 0; r < rest; r++) await split(g, k, k === 'h' ? 't' : 'o'); }
  };
  const next = L.btn('▶ 下一步', async () => {
    if (L.busy) return; const S = STEPS[mode]; if (stepN >= S.length) { await setup(); return; }
    L.busy = true; next.disabled = true; try { await S[stepN++](); } finally { L.busy = false; next.disabled = false; next.textContent = stepN >= S.length ? '🎲 再来一题' : '▶ 下一步'; }
  });
  L.btn('🎲 换一题', () => { if (!L.busy) { next.textContent = '▶ 下一步'; setup(); } }, 'btn ghost sm');
  setup();
}
/* ---------- 分数蛋糕：平均分、几分之几、比大小 ---------- */
/** 扇形块（封闭的实体，拿出来也看不到里面） */
function wedge(r, hh, t0, th, col) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(r * Math.cos(t0), r * Math.sin(t0)); sh.absarc(0, 0, r, t0, t0 + th, false); sh.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: hh, bevelEnabled: false, curveSegments: Math.max(6, Math.round(th * 16)) }); geo.rotateX(-Math.PI / 2);
  return TY.mk(geo, col, { roughness: 0.5 });
}
function cakeLab(el) {
  const L = lab3d(el, { cam: [0, 5.2, 6.4], target: [0, 0.3, 0] }), { st } = L;
  const cakes = [];
  const mkCake = (x, n, fair = true) => {
    const g = new THREE.Group(); g.position.x = x; st.add(g);
    const ang = []; let tot = 0;
    for (let i = 0; i < n; i++) { const a = fair ? 1 : 0.5 + Math.random(); ang.push(a); tot += a; }
    let t0 = 0; const slices = [];
    for (let i = 0; i < n; i++) {
      const th = ang[i] / tot * Math.PI * 2, mid = t0 + th / 2;
      const s = new THREE.Group();
      s.add(wedge(1.4, 0.5, t0 + 0.012, th - 0.024, '#EBB673'));
      s.add(TY.at(wedge(1.42, 0.1, t0 + 0.012, th - 0.024, '#F48FB1'), 0, 0.5, 0));
      s.add(TY.at(wedge(1.41, 0.07, t0 + 0.012, th - 0.024, '#C62F45'), 0, 0.22, 0));
      s.add(TY.at(TY.sph(0.09, '#D7263D', { roughness: 0.25 }), Math.cos(t0 + th / 2) * 1.0, 0.66, -Math.sin(t0 + th / 2) * 1.0));
      s.position.y = 0.03; s.userData = { mid, on: false, th }; g.add(s); slices.push(s);
      st.pick(s, () => toggle(C, s));
      t0 += th;
    }
    const C = { g, n, fair, slices, x }; return C;
  };
  const toggle = (C, s) => {
    if (!C.fair) { L.say('这个蛋糕<b>没有平均分</b>，每块不一样大，不能说是"几分之一"。点"平均分"重新切。'); Sfx.bad(); return; }
    s.userData.on = !s.userData.on; const d = s.userData.on ? 0.35 : 0, m = s.userData.mid;
    st.tween(s.position, { x: Math.cos(m) * d, z: -Math.sin(m) * d, y: s.userData.on ? 0.3 : 0.03 }, 350, 'out');
    s.children.forEach((c, i) => { if (i === 1) c.material.color.set(s.userData.on ? '#FFD24C' : '#F48FB1').convertSRGBToLinear(); });
    Sfx.tap(); report();
  };
  const frac = C => C.slices.filter(s => s.userData.on).length;
  const fracHTML = (m, n) => `<span class="frac"><i>${m}</i><b></b><i>${n}</i></span>`;
  const report = () => {
    const [a, b] = cakes;
    if (!b) { const m = frac(a); L.side.innerHTML = m ? `<div class="lab3d-big">${fracHTML(m, a.n)}</div><p>把蛋糕<b>平均分</b>成 ${a.n} 份，拿了 ${m} 份，就是 ${a.n} 分之 ${m}。</p>` : `<div class="lab3d-big">每块是 ${fracHTML(1, a.n)}</div><p>把蛋糕<b>平均分</b>成 ${a.n} 份，每份是它的 ${a.n} 分之一。</p>`; L.say(m ? `拿了 ${m} 份，是这个蛋糕的 <b>${m}/${a.n}</b>。${m === a.n ? `${a.n} 份全拿完，就是 1 个整蛋糕！` : ''}` : `点一块蛋糕把它拿出来。每一块是这个蛋糕的 <b>1/${a.n}</b>。`); return; }
    const ma = frac(a), mb = frac(b), va = ma / a.n, vb = mb / b.n, sym = Math.abs(va - vb) < 1e-9 ? '=' : va > vb ? '>' : '<';
    L.side.innerHTML = `<div class="lab3d-big">${fracHTML(ma, a.n)} ${sym} ${fracHTML(mb, b.n)}</div>`;
    L.say(a.n === b.n ? `分母一样（都分成 ${a.n} 份），份数多的大：${ma}/${a.n} ${sym} ${mb}/${b.n}。` : ma === 1 && mb === 1 ? `同样大的蛋糕，分的份数越多，每一份越小：1/${a.n} ${sym} 1/${b.n}。` : ma === mb ? `都拿 ${ma} 份，分得越多每份越小：${ma}/${a.n} ${sym} ${mb}/${b.n}。` : `比一比拿出来的部分：${ma}/${a.n} ${sym} ${mb}/${b.n}。`);
  };
  let n1 = 4, n2 = 6, mode = 1;
  const build = (fair = true) => { cakes.splice(0).forEach(C => { C.slices.forEach(s => st.unpick(s)); st.scene.remove(C.g); }); if (mode === 1) cakes.push(mkCake(0, n1, fair)); else { cakes.push(mkCake(-1.75, n1)); cakes.push(mkCake(1.75, n2)); } report(); };
  const sel = (v, f) => { const s = h('select', { class: 'sel', onchange: e => f(+e.target.value) }, ...[2, 3, 4, 5, 6, 8, 10, 12].map(k => h('option', { value: k, selected: k === v }, `平均分成 ${k} 份`))); L.tools.append(s); return s; };
  sel(n1, v => { n1 = v; build(); });
  const s2 = sel(n2, v => { n2 = v; build(); }); s2.style.display = 'none';
  L.btn('🎂 一个蛋糕', () => { mode = 1; s2.style.display = 'none'; st.fly([0, 5.2, 6.4], [0, 0.3, 0]); build(); }, 'btn ghost sm');
  L.btn('⚖️ 两个比一比', () => { mode = 2; s2.style.display = ''; st.fly([0, 6.2, 7.6], [0, 0.3, 0]); build(); }, 'btn ghost sm');
  L.btn('🔪 乱切一刀（不平均分）', () => { mode = 1; s2.style.display = 'none'; build(false); L.say('看！这样切，每块大小<b>不一样</b>，就不能用分数说"每块是几分之一"。分数要先<b>平均分</b>。'); }, 'btn ghost sm');
  build();
}
/* ---------- 方块阵：乘法拆开算、面积铺满 ---------- */
function arrayLab(el, mode) {
  const L = lab3d(el, { cam: [0, 9, 7.5], target: [0, 0, 0.3] }), { st } = L;
  let R = mode === 'mul1' ? 4 : 12, C = mode === 'mul1' ? 23 : mode === 'mul2' ? 14 : 6, g = null, timer = 0;
  if (mode === 'area') R = 4;
  const CS = () => Math.min(0.42, 10 / Math.max(C, R * 1.6));
  const draw = (anim = false) => {
    if (g) st.scene.remove(g); g = new THREE.Group(); st.add(g); clearTimeout(timer);
    const s = CS(), x0 = -(C - 1) * s / 2, z0 = -(R - 1) * s / 2;
    const tens = c => c < Math.floor(C / 10) * 10, tensR = r => r < Math.floor(R / 10) * 10;
    const colOf = (r, c) => mode === 'area' ? '#2FA58A' : mode === 'mul1' ? (tens(c) ? '#3D8FD1' : '#F2B135') : (tensR(r) ? (tens(c) ? '#3D8FD1' : '#F2B135') : (tens(c) ? '#8E6BCF' : '#E2574C'));
    const cells = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const m = TY.box(s * 0.9, mode === 'area' ? 0.06 : s * 0.9, s * 0.9, colOf(r, c), { roughness: 0.4 }); m.position.set(x0 + c * s + (mode !== 'area' && tens(c) ? 0 : 0.12) * (mode === 'area' ? 0 : 1), mode === 'area' ? 0.03 : s * 0.45, z0 + r * s + (mode === 'mul2' && !tensR(r) ? 0.12 : 0)); g.add(m); cells.push(m); }
    if (mode === 'area') {
      const fr = TY.box(C * s + 0.08, 0.02, R * s + 0.08, '#F7F3EA'); fr.position.y = 0.005; g.add(fr);
      if (anim) { cells.forEach(m => { m.visible = false; }); let k = 0; const tick = () => { if (k < cells.length) { cells[k].visible = true; cells[k].position.y = 0.6; st.tween(cells[k].position, { y: 0.03 }, 260, 'bounce'); k++; L.side.innerHTML = `<div class="lab3d-big">${k} 个</div><p>每个小正方形面积 1 平方厘米。</p>`; Sfx.tap(); timer = setTimeout(tick, Math.max(40, 380 - cells.length * 8)); } else report(true); }; tick(); return; }
    }
    report(false);
  };
  const report = (done) => {
    if (mode === 'area') { L.side.innerHTML = `<div class="lab3d-big">${C} × ${R} = ${C * R}</div><p>长 ${C} 厘米、宽 ${R} 厘米的长方形，每行 ${C} 个，有 ${R} 行，面积 ${C * R} 平方厘米。</p><p>周长 = (${C} + ${R}) × 2 = ${(C + R) * 2} 厘米</p>`; L.say(done ? `铺满了！一共 <b>${C * R}</b> 个 1 平方厘米，面积就是 <b>${C * R} 平方厘米</b>。不用一个一个数：<b>长 × 宽</b> = ${C} × ${R}。` : `长 ${C}、宽 ${R}。点"铺一铺"看看要几个 1 平方厘米的小方块。`); return; }
    if (mode === 'mul1') { const t = Math.floor(C / 10) * 10, o = C % 10; L.side.innerHTML = `<div class="lab3d-big">${C} × ${R}</div><p><span style="color:#3D8FD1">■</span> ${t} × ${R} = ${t * R}</p><p><span style="color:#F2B135">■</span> ${o} × ${R} = ${o * R}</p><p><b>${t * R} + ${o * R} = ${C * R}</b></p>`; L.say(`${R} 行，每行 ${C} 个。把 ${C} 拆成 <b>${t} 和 ${o}</b>：蓝色 ${t}×${R}=${t * R}，黄色 ${o}×${R}=${o * R}，合起来 <b>${C * R}</b>。这就是竖式里"先算个位、再算十位"的道理。`); return; }
    const a1 = Math.floor(C / 10) * 10, a2 = C % 10, b1 = Math.floor(R / 10) * 10, b2 = R % 10;
    L.side.innerHTML = `<div class="lab3d-big">${C} × ${R}</div><p><span style="color:#3D8FD1">■</span> ${a1}×${b1}=${a1 * b1}　<span style="color:#F2B135">■</span> ${a2}×${b1}=${a2 * b1}</p><p><span style="color:#8E6BCF">■</span> ${a1}×${b2}=${a1 * b2}　<span style="color:#E2574C">■</span> ${a2}×${b2}=${a2 * b2}</p><p><b>合起来 ${C * R}</b></p>`;
    L.say(`${C} × ${R}：把两个数都拆成"整十"和"一位"，方块阵就分成 4 块，分别算出来再合起来，正好是 <b>${C * R}</b>。竖式里 ${C}×${b2}=${C * b2}（下面两块），${C}×${b1}=${C * b1}（上面两块）。`);
  };
  const rng = (lbl, v, a, b, f) => { const out = h('b', null, v), inp = h('input', { type: 'range', min: a, max: b, value: v, oninput: e => { out.textContent = e.target.value; f(+e.target.value); } }); L.tools.append(h('label', { class: 'rng' }, lbl, inp, out)); };
  if (mode === 'mul1') { rng('每行', C, 11, 39, v => { C = v; draw(); }); rng('行数', R, 2, 9, v => { R = v; draw(); }); }
  else if (mode === 'mul2') { rng('每行', C, 11, 29, v => { C = v; draw(); }); rng('行数', R, 11, 19, v => { R = v; draw(); }); }
  else { rng('长', C, 2, 12, v => { C = v; draw(); }); rng('宽', R, 1, 8, v => { R = v; draw(); }); L.btn('🟩 铺一铺', () => draw(true)); }
  onLeave(() => clearTimeout(timer));
  draw();
}
/* ---------- 周长：围栏拉直（化曲为直，周长 = 一圈的长度） ---------- */
function fenceLab(el) {
  const L = lab3d(el, { cam: [0, 8.5, 8.5], target: [0, 0, 0.6] }), { st } = L;
  let W = 6, D = 3, g = null;
  const U = 0.5;
  const side = (len, col) => { const s = new THREE.Group(); s.add(TY.at(TY.box(len * U, 0.08, 0.08, col), len * U / 2, 0.42, 0), TY.at(TY.box(len * U, 0.08, 0.08, col), len * U / 2, 0.2, 0)); for (let i = 0; i <= len; i++) s.add(TY.at(TY.cyl(0.05, 0.05, 0.6, '#8B5A2B', 8), i * U, 0.3, 0)); const lb = K3.label(len + ' 米', { size: 0.34 }); lb.position.set(len * U / 2, 0.85, 0); s.add(lb); return s; };
  const COLS = ['#E2574C', '#3D8FD1', '#F2B135', '#2FA58A'];
  let sides = [];
  const build = () => {
    if (g) st.scene.remove(g); g = new THREE.Group(); st.add(g);
    const x0 = -W * U / 2, z0 = -D * U / 2;
    const grass = TY.box(W * U, 0.03, D * U, '#9ED68A'); grass.position.set(0, 0.015, 0); g.add(grass);
    const lens = [W, D, W, D];
    sides = lens.map((len, i) => { const s = side(len, COLS[i]); g.add(s); return s; });
    // 围成长方形：每条边从一个角出发
    const home = [[x0, z0, 0], [x0 + W * U, z0, -Math.PI / 2], [x0 + W * U, z0 + D * U, Math.PI], [x0, z0 + D * U, Math.PI / 2]];
    sides.forEach((s, i) => { s.position.set(home[i][0], 0, home[i][1]); s.rotation.y = home[i][2]; s.userData.home = home[i]; });
    L.side.innerHTML = `<div class="lab3d-big">长 ${W} 米，宽 ${D} 米</div><p>围一圈要多长的篱笆？</p>`;
    L.say(`菜地是长 ${W} 米、宽 ${D} 米的长方形。四周围上篱笆，篱笆一共多长？点"拉直"看看。`);
  };
  const unroll = async () => {
    if (L.busy) return; L.busy = true;
    const tot = 2 * (W + D), sx = -tot * U / 2; let acc = 0;
    for (let i = 0; i < 4; i++) {
      const s = sides[i], len = i % 2 ? D : W;
      await st.tween(s.position, { y: 0.6 }, 250, 'out');
      await Promise.all([st.tween(s.position, { x: sx + acc * U, z: 2.6, y: 0 }, 650), st.tween(s.rotation, { y: 0 }, 650)]);
      acc += len; Sfx.tap();
      L.say(`第 ${i + 1} 条边 ${len} 米，接在后面：现在一共 <b>${acc}</b> 米。`);
      await st.wait(250);
    }
    L.side.innerHTML = `<div class="lab3d-big">${W} + ${D} + ${W} + ${D} = ${tot}</div><p>或者：(${W} + ${D}) × 2 = ${tot}（米）</p><p>长方形的周长 = (长 + 宽) × 2</p>`;
    L.say(`围一圈的篱笆拉直了，一共 <b>${tot} 米</b>。这就是长方形的<b>周长</b>。两条长、两条宽，所以可以算 (${W} + ${D}) × 2。`); Sfx.star();
    L.busy = false;
  };
  const back = async () => { if (L.busy) return; L.busy = true; await Promise.all(sides.map(s => Promise.all([st.tween(s.position, { x: s.userData.home[0], y: 0, z: s.userData.home[1] }, 700), st.tween(s.rotation, { y: s.userData.home[2] }, 700)]))); L.busy = false; };
  const rng = (lbl, v, a, b, f) => { const out = h('b', null, v), inp = h('input', { type: 'range', min: a, max: b, value: v, oninput: e => { out.textContent = e.target.value; f(+e.target.value); } }); L.tools.append(h('label', { class: 'rng' }, lbl, inp, out)); };
  rng('长', W, 2, 10, v => { W = v; if (D > W) D = W; build(); }); rng('宽', D, 1, 8, v => { D = Math.min(v, W); build(); });
  L.btn('➡️ 拉直', unroll); L.btn('↩️ 围回去', back, 'btn ghost sm');
  L.btn('🟦 变成正方形', () => { D = W; build(); L.say(`正方形四条边一样长：周长 = 边长 × 4 = ${W} × 4 = ${W * 4} 米。`); }, 'btn ghost sm');
  build();
}
/* ---------- 天平：克、千克、吨（质量的大小，等量代换） ---------- */
function scaleLab(el) {
  const L = lab3d(el, { cam: [0, 4.2, 7.4], target: [0, 1.6, 0] }), { st } = L;
  const beam = new THREE.Group(); beam.position.y = 2.6; st.add(beam);
  st.add(TY.at(TY.cyl(0.7, 0.9, 0.2, '#8B5A2B'), 0, 0.1, 0), TY.at(TY.cyl(0.08, 0.1, 2.5, TY.metal()), 0, 1.35, 0));
  beam.add(TY.at(TY.box(4.4, 0.12, 0.16, TY.metal('#C9A44A')), 0, 0, 0), TY.at(TY.cone(0.12, 0.3, '#E2574C'), 0, 0.3, 0, Math.PI));
  const pans = [-2.1, 2.1].map(x => { const p = new THREE.Group(); p.position.set(x, 0, 0); beam.add(p); const tray = TY.at(TY.cyl(0.85, 0.7, 0.08, TY.metal()), 0, -1.2, 0); p.add(tray); for (const a of [0, 2.1, 4.2]) p.add(TY.at(TY.cyl(0.01, 0.01, 1.2, '#777', 6), Math.cos(a) * 0.6, -0.6, Math.sin(a) * 0.6, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45)); p.userData.items = []; return p; });
  const THINGS = [['🍎 苹果', 200, 'apple'], ['🍉 西瓜', 4000, 'watermelon'], ['📚 一本书', 300, 'book'], ['🥚 一个鸡蛋', 50, 'egg'], ['🍚 一袋大米', 5000, 'rice']];
  const WTS = [50, 100, 200, 500, 1000, 2000];
  const fmt = g => g >= 1000 ? (g % 1000 ? `${g / 1000} 千克` : `${g / 1000} 千克`) : `${g} 克`;
  let thing = THINGS[0];
  const sumOf = p => p.userData.items.reduce((a, o) => a + o.userData.g, 0);
  const weightMesh = g => { const r = 0.14 + Math.cbrt(g / 1000) * 0.22, m = TY.G(TY.at(TY.cyl(r, r, r * 1.3, TY.metal(g >= 1000 ? '#8a9096' : '#C9A44A'), 24), 0, r * 0.65, 0), TY.at(TY.cyl(r * 0.35, r * 0.35, r * 0.4, TY.metal('#8a9096'), 12), 0, r * 1.5, 0)); const lb = K3.label(fmt(g), { size: 0.22 }); lb.position.y = r * 2.2; m.add(lb); m.userData.g = g; m.userData.hh = r * 1.7; return m; };
  const thingMesh = ([name, g, key]) => { const raw = typeof TOYS !== 'undefined' && TOYS[key] ? TOYS[key]() : TY.box(0.5, 0.5, 0.5, '#E2574C'); const o = fitToy(raw, g >= 4000 ? 1.0 : 0.6); o.userData.g = g; o.userData.hh = 0.6; return o; };
  const restack = p => { let y = -1.15; let x = -0.45; p.userData.items.forEach(o => { o.position.set(x, y, 0); x += 0.32; if (x > 0.5) { x = -0.45; y += 0.35; } }); };
  const tilt = () => { const l = sumOf(pans[0]), r = sumOf(pans[1]); const a = Math.max(-0.32, Math.min(0.32, (l - r) / Math.max(l, r, 1) * 0.32)); st.tween(beam.rotation, { z: a }, 600, 'out'); pans.forEach(p => st.tween(p.rotation, { z: -a }, 600, 'out'));
    L.side.innerHTML = `<div class="lab3d-big">${fmt(l)} ${l === r ? '=' : l > r ? '>' : '<'} ${fmt(r)}</div><p>右边砝码一共 ${fmt(r)}</p>`;
    if (l === r) { L.say(`平衡了！${thing[0].split(' ')[1]}重 <b>${fmt(l)}</b>${l >= 1000 ? `，也就是 ${l} 克（1 千克 = 1000 克）` : ''}。`); Sfx.star(); } else L.say(l > r ? `左边重，再往右边放砝码。` : `右边重了，点右边的砝码把它拿下来。`); };
  const setThing = t => { thing = t; pans[0].userData.items.forEach(o => pans[0].remove(o)); pans[0].userData.items = [thingMesh(t)]; pans[0].add(pans[0].userData.items[0]); pans[0].userData.items[0].position.set(0, -1.15, 0); pans[1].userData.items.forEach(o => pans[1].remove(o)); pans[1].userData.items = []; tilt(); };
  const addW = g => { if (pans[1].userData.items.length >= 9) return toast('盘子放满啦'); const m = weightMesh(g); pans[1].add(m); pans[1].userData.items.push(m); st.pick(m, () => { pans[1].remove(m); pans[1].userData.items = pans[1].userData.items.filter(x => x !== m); st.unpick(m); restack(pans[1]); tilt(); }); restack(pans[1]); Sfx.tap(); tilt(); };
  const s = h('select', { class: 'sel', onchange: e => setThing(THINGS[+e.target.value]) }, ...THINGS.map((t, i) => h('option', { value: i }, '称一称：' + t[0]))); L.tools.append(s);
  WTS.forEach(g => L.btn('+ ' + fmt(g), () => addW(g), 'btn soft sm'));
  L.btn('🧺 1 千克 = ? 克', () => { s.value = ''; thing = ['1 千克砝码 1 千克', 1000, '']; pans[0].userData.items.forEach(o => pans[0].remove(o)); const m = weightMesh(1000); pans[0].userData.items = [m]; pans[0].add(m); m.position.set(0, -1.15, 0); pans[1].userData.items.forEach(o => pans[1].remove(o)); pans[1].userData.items = []; for (let i = 0; i < 5; i++) addW(200); L.say('左边 1 千克，右边 5 个 200 克：平衡了，说明 <b>1 千克 = 1000 克</b>。'); }, 'btn ghost sm');
  setThing(THINGS[0]);
}
/* ---------- 小镇地图：东南西北（上北下南，左西右东） ---------- */
function townLab(el) {
  const L = lab3d(el, { cam: [0, 11, 7.5], target: [0, 0, 0.3], ground: '#DDE8C8' }), { st } = L;
  const N = 7, S = 1.1, P = (c, r) => [(c - 3) * S, (r - 3) * S]; // c 向东增大，r 向南增大
  for (let i = 0; i < N; i++) { st.add(TY.at(TY.box(N * S, 0.02, 0.32, '#B9B2A4'), 0, 0.01, (i - 3) * S), TY.at(TY.box(0.32, 0.021, N * S, '#B9B2A4'), (i - 3) * S, 0.01, 0)); }
  const PL = [['学校', '🏫', 1, 1, '#E2574C'], ['公园', '🌳', 5, 1, '#3FAE49'], ['医院', '🏥', 5, 5, '#5DB0E8'], ['书店', '📚', 1, 5, '#8E6BCF'], ['超市', '🛒', 3, 0, '#F2B135'], ['邮局', '📮', 6, 3, '#2FA58A'], ['图书馆', '🏛️', 0, 3, '#B5523B'], ['家', '🏠', 3, 3, '#F49AA8']];
  const at = {};
  for (const [n, e, c, r, col] of PL) {
    const [x, z] = P(c, r), b = TY.G(TY.at(TY.box(0.62, 0.55, 0.62, col), 0, 0.28, 0), TY.at(TY.cone(0.52, 0.35, '#7a4a32', 4), 0, 0.73, 0, 0, Math.PI / 4));
    b.position.set(x + 0.45, 0, z + 0.45); st.add(b); const lb = K3.label(e + n, { size: 0.36 }); lb.position.set(x + 0.45, 1.25, z + 0.45); st.add(lb); at[n] = [c, r];
  }
  // 指南针
  const comp = TY.G(TY.at(TY.cyl(0.55, 0.55, 0.05, '#FFFFFF'), 0, 0.03, 0)); [['北', 0, -1], ['南', 0, 1], ['东', 1, 0], ['西', -1, 0]].forEach(([t, dx, dz]) => { const lb = K3.label(t, { size: 0.32, color: t === '北' ? '#E2574C' : '#2F2A33' }); lb.position.set(dx * 0.75, 0.25, dz * 0.75); comp.add(lb); });
  comp.add(TY.at(TY.cone(0.1, 0.5, '#E2574C', 3), 0, 0.08, -0.25, -Math.PI / 2)); comp.position.set(4.6, 0, -3.4); st.add(comp);
  const me = TY.G(TY.at(TY.sph(0.2, '#FFD9BF'), 0, 0.75, 0), TY.at(TY.cyl(0.16, 0.22, 0.45, '#3D8FD1'), 0, 0.35, 0)); st.add(me);
  let pos = at['家'].slice(), task = null, path = [];
  const place = () => { const [x, z] = P(pos[0], pos[1]); return st.tween(me.position, { x, z }, 420, 'inOut'); };
  const DIRS = { 北: [0, -1], 南: [0, 1], 东: [1, 0], 西: [-1, 0], 东北: [1, -1], 西北: [-1, -1], 东南: [1, 1], 西南: [-1, 1] };
  const where = () => { const f = PL.find(([, , c, r]) => c === pos[0] && r === pos[1]); return f ? f[1] + f[0] : `(${pos[0]}, ${pos[1]})`; };
  const move = async d => { if (L.busy) return; const [dx, dz] = DIRS[d], nc = pos[0] + dx, nr = pos[1] + dz; if (nc < 0 || nc >= N || nr < 0 || nr >= N) { Sfx.bad(); return; } L.busy = true; pos = [nc, nr]; path.push(d); await place(); L.busy = false; Sfx.tap(); check(); };
  const check = () => {
    L.side.innerHTML = `<div class="lab3d-big">我在：${where()}</div><p>走过：${path.join(' → ') || '还没走'}</p>`;
    if (task && pos[0] === task[0] && pos[1] === task[1]) { L.say(`🎉 到了 <b>${task[2]}</b>！你走的路线：${path.join('、')}。`); Sfx.star(); task = null; }
  };
  const pad = h('div', { class: 'dpad' }, ...['西北', '北', '东北', '西', '', '东', '西南', '南', '东南'].map(d => d ? h('button', { class: 'btn soft sm', onclick: () => move(d) }, d) : h('span', null, '🧭')));
  L.right.append(pad);
  L.btn('🎯 出个任务', () => { const t = rc(PL.filter(p => p[0] !== '家')); task = [t[2], t[3], t[1] + t[0]]; pos = at['家'].slice(); path = []; place(); const dc = t[2] - pos[0], dr = t[3] - pos[1]; L.say(`从🏠家出发，去 <b>${task[2]}</b>。${task[2]}在家的 <b>${(dc > 0 ? '东' : dc < 0 ? '西' : '') + (dr < 0 ? '北' : dr > 0 ? '南' : '') || '这里'}</b>${dr && dc ? '面' : '边'}，怎么走？`); check(); });
  L.btn('🔤 我说你走', async () => { pos = at['家'].slice(); path = []; await place(); const a = rc(['东', '西']), b = rc(['北', '南']), n1 = ri(1, 3), n2 = ri(1, 3), tc = pos[0] + (a === '东' ? n1 : -n1), tr = pos[1] + (b === '南' ? n2 : -n2); const t = PL.find(([, , c, r]) => c === tc && r === tr); task = [tc, tr, t ? t[1] + t[0] : `这个路口`]; L.say(`从家出发，先向<b>${a}</b>走 ${n1} 格，再向<b>${b}</b>走 ${n2} 格。用方向键走一走，看看到哪里？`); check(); }, 'btn ghost sm');
  L.btn('↩️ 回家', () => { pos = at['家'].slice(); path = []; place(); check(); }, 'btn ghost sm');
  place(); check(); L.say('看指南针：<b>上北下南，左西右东</b>。用右边的方向键让小人在小镇里走一走。');
}
/* ---------- 3D 柱状图：复式统计表变成两组柱子 ---------- */
function barsLab(el) {
  const L = lab3d(el, { cam: [0, 5.5, 9], target: [0, 1.5, 0], ground: '#F1EAD9' }), { st } = L;
  const CATS = ['跳绳', '踢毽子', '拔河', '跑步'], CLS = [['三(1)班', '#3D8FD1'], ['三(2)班', '#F2B135']];
  const data = [[12, 8, 15, 10], [9, 11, 13, 14]];
  const bars = [];
  const table = h('table', { class: 'stat' });
  const draw = () => {
    table.innerHTML = '';
    table.append(h('tr', null, h('th', null, '项目'), ...CATS.map(c => h('th', null, c))));
    CLS.forEach(([n], i) => table.append(h('tr', null, h('th', null, n), ...CATS.map((c, j) => h('td', null, h('button', { class: 'pm', onclick: () => { data[i][j] = Math.max(0, data[i][j] - 1); upd(); } }, '−'), h('b', null, data[i][j]), h('button', { class: 'pm', onclick: () => { data[i][j] = Math.min(20, data[i][j] + 1); upd(); } }, '+'))))));
    table.append(h('tr', null, h('th', null, '合计'), ...CATS.map((c, j) => h('td', null, data[0][j] + data[1][j]))));
  };
  CATS.forEach((c, j) => { const lb = K3.label(c, { size: 0.4 }); lb.position.set((j - 1.5) * 2.2, 0.25, 1.4); st.add(lb); CLS.forEach(([n, col], i) => { const b = TY.box(0.7, 1, 0.7, col, { roughness: 0.4 }); b.position.set((j - 1.5) * 2.2 + (i ? 0.42 : -0.42), 0.5, 0); st.add(b); const t = K3.label('0', { size: 0.34 }); st.add(t); bars.push({ b, t, i, j }); }); });
  CLS.forEach(([n, col], i) => { const lb = K3.label('■ ' + n, { size: 0.4, color: col }); lb.position.set(-3.2 + i * 2.6, 4.2, -0.6); st.add(lb); });
  const upd = () => { draw(); bars.forEach(o => { const v = data[o.i][o.j], hh = Math.max(0.02, v * 0.2); st.tween(o.b.scale, { y: hh }, 400, 'out'); st.tween(o.b.position, { y: hh / 2 }, 400, 'out'); st.scene.remove(o.t); o.t = K3.label(String(v), { size: 0.34 }); o.t.position.set(o.b.position.x, hh + 0.3, 0); st.add(o.t); });
    const tot = data.map(r => r.reduce((a, b) => a + b, 0)); L.say(`两个班合起来最喜欢的是 <b>${CATS[CATS.map((c, j) => data[0][j] + data[1][j]).reduce((m, v, j, a) => v > a[m] ? j : m, 0)]}</b>。三(1)班一共 ${tot[0]} 人，三(2)班一共 ${tot[1]} 人。改一改表里的数，柱子会跟着变。`); };
  L.side.append(h('p', { class: 'muted' }, '复式统计表：两个班的数据放在一张表里，方便比较。'), table);
  L.btn('🎲 随机数据', () => { data.forEach(r => r.forEach((_, j) => { r[j] = ri(3, 18); })); upd(); }, 'btn ghost sm');
  upd();
}
/* ---------- 搭配：给闯关人物换帽子和衣服（有序思考，不重复不遗漏） ---------- */
function outfitLab(el) {
  const L = lab3d(el, { cam: [0, 2.2, 6], target: [0, 1.2, 0] }), { st } = L;
  const HATS = [['hat_cap', '鸭舌帽'], ['hat_explorer', '草帽'], ['hat_grad', '学士帽']], CLO = [['outfit_tee', 'T恤'], ['outfit_overall', '背带裤'], ['outfit_explorer', '探险服']];
  let nh = 2, nc = 3, k = 0, fig = null;
  const combos = () => { const out = []; for (let i = 0; i < nh; i++) for (let j = 0; j < nc; j++) out.push([i, j]); return out; };
  const show = async () => {
    const cs = combos(), [i, j] = cs[k % cs.length];
    if (fig) st.scene.remove(fig);
    fig = await avatarFig({ hair: 'hair_short', hat: HATS[i][0], outfit: CLO[j][0], shoes: 'shoes_sneaker' }); st.add(fig);
    const seen = cs.slice(0, (k % cs.length) + 1);
    L.side.innerHTML = `<div class="lab3d-big">第 ${k % cs.length + 1} 种：${HATS[i][1]} + ${CLO[j][1]}</div>` + `<div class="tree">${HATS.slice(0, nh).map((hh, a) => `<div><b>${hh[1]}</b> → ${CLO.slice(0, nc).map((c, b) => `<span class="${seen.some(([x, y]) => x === a && y === b) ? 'on' : ''}">${c[1]}</span>`).join(' ')}</div>`).join('')}</div>`;
    L.say(k % cs.length === cs.length - 1 ? `一共 <b>${cs.length}</b> 种！每顶帽子都能配 ${nc} 种衣服，${nh} 顶帽子就是 ${nh} × ${nc} = ${nh * nc} 种。按顺序一个一个配，就<b>不重复、不遗漏</b>。` : `先固定一顶帽子，把衣服一件一件换过去。点"下一种"。`);
  };
  const sel = (lbl, v, max, f) => { const s = h('select', { class: 'sel', onchange: e => f(+e.target.value) }, ...Array.from({ length: max - 1 }, (_, i) => h('option', { value: i + 2, selected: i + 2 === v }, `${i + 2} ${lbl}`))); L.tools.append(s); };
  sel('顶帽子', nh, 3, v => { nh = v; k = 0; show(); }); sel('件衣服', nc, 3, v => { nc = v; k = 0; show(); });
  L.btn('▶ 下一种', () => { k++; show(); });
  L.btn('↺ 从头数', () => { k = 0; show(); }, 'btn ghost sm');
  show();
}
/* ---------- 登记到各单元（名字以 3D 开头的会单独放在"3D 实验室"一栏） ---------- */
if (VOL === '上') {
  lab(2, '🧊', '3D 计数块：满十进一', '摆一摆计数块，10 个一换成 1 个十', el => blocksLab(el, 'add'));
  lab(3, '⚖️', '3D 天平：克和千克', '把东西放上天平，加砝码让它平衡', scaleLab);
  lab(4, '🧊', '3D 计数块：加法进位', '看竖式里的"进位 1"是怎么来的', el => blocksLab(el, 'add'));
  lab(4, '🧱', '3D 计数块：减法退位', '个位不够减，从十位拿 1 个十拆开', el => blocksLab(el, 'sub'));
  lab(6, '🧊', '3D 方块阵：乘法拆开算', '23 × 4 = 20 × 4 + 3 × 4，方块阵分成两块', el => arrayLab(el, 'mul1'));
  lab(7, '🚧', '3D 围栏拉直：周长', '把一圈篱笆拉成一条直线量一量', fenceLab);
  lab(8, '🎂', '3D 分数蛋糕', '切蛋糕、拿蛋糕，看懂几分之几', cakeLab);
} else {
  lab(1, '🧭', '3D 小镇：东南西北', '上北下南、左西右东，让小人走一走', townLab);
  lab(2, '🍽️', '3D 计数块：平均分', '先分十，分不完的拆开再分', el => blocksLab(el, 'div'));
  lab(3, '📊', '3D 复式统计图', '改一改表里的数，柱子跟着长高变矮', barsLab);
  lab(4, '🧊', '3D 方块阵：两位数乘两位数', '方块阵分成 4 块，分别算再合起来', el => arrayLab(el, 'mul2'));
  lab(5, '🟩', '3D 铺一铺：面积', '用 1 平方厘米的小方块铺满长方形', el => arrayLab(el, 'area'));
  lab(8, '🎩', '3D 搭配：帽子和衣服', '给闯关人物换装，有序地数一共几种', outfitLab);
}
