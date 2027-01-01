'use strict';
/* ============ 数学岛：3D 思维小游戏（先猜一猜，再动手试，最后比一比有没有更好的办法）
   🐸 数轴小青蛙：两位数加减口算，先跳整十、学会"凑整"；
   🍕 分数披萨店：分母 = 平均分成几份，分子 = 拿了几份；再比一比 1/3 和 1/5 谁大；
   🧩 拼图周长挑战：同样多的方块（面积一样），周长不一定一样。
   都用省电舞台（看不见就不画、静止时降帧），模型很少，不会让电脑卡。 ============ */
const G3 = {
  log(g, o) { if (window.Brain) Brain.ev('game', Object.assign({ g }, o)); },
  /** 抛物线跳：obj 从当前位置跳到 x1（y 回到 y0） */
  hop(st, obj, x1, ms, H) { const x0 = obj.position.x, y0 = obj.position.y; const p = { _t: 0, get t() { return this._t; }, set t(v) { this._t = v; obj.position.x = x0 + (x1 - x0) * v; obj.position.y = y0 + 4 * H * v * (1 - v); } }; return st.tween(p, { t: 1 }, ms, 'linear'); },
  arc(st, x0, x1, H, col) { const pts = []; for (let i = 0; i <= 12; i++) { const v = i / 12; pts.push([x0 + (x1 - x0) * v, 0.12 + 4 * H * v * (1 - v), 0.35]); } const m = TY.tube(pts, 0.025, col); st.add(m); return m; },
};
/* ---------------- 🐸 数轴小青蛙 ---------------- */
function frogLab(el) {
  const L = lab3d(el, { cam: [0, 3.2, 6], target: [0, 0.4, 0.3], ground: '#BFE3C0', maxD: 14 }), { st } = L, U = 0.15;
  let line = null, frog = null, a = 0, b = 0, op = '+', cur = 0, path = [], lo = 0, hi = 0, busy = false, done = false, arcs = [], round = 0;
  const X = v => (v - (lo + hi) / 2) * U, need = () => (op === '+' ? b : -b) - path.reduce((s, j) => s + j, 0);
  const best = d => { d = Math.abs(d); const k1 = Math.floor(d / 10), k2 = Math.ceil(d / 10); return Math.min(k1 + (d - 10 * k1), k2 + (10 * k2 - d)); };
  const bestPath = d => { const s = Math.sign(d) || 1, A = Math.abs(d), k1 = Math.floor(A / 10), k2 = Math.ceil(A / 10), useUp = k2 + (10 * k2 - A) < k1 + (A - 10 * k1); const k = useUp ? k2 : k1, r = useUp ? -(10 * k2 - A) : A - 10 * k1; return [...Array(k).fill(10 * s), ...Array(Math.abs(r)).fill(Math.sign(r) * s)]; };
  const mkFrog = () => {
    const g = new THREE.Group(), body = TY.sph(0.26, '#5DBB63'); body.scale.set(1.1, 0.72, 1); g.add(TY.at(body, 0, 0.2, 0));
    g.add(TY.at(TY.sph(0.17, '#9BDB8F'), 0, 0.16, 0.12));
    for (const s of [-1, 1]) { g.add(TY.at(TY.sph(0.09, '#5DBB63'), s * 0.13, 0.4, 0.06)); g.add(TY.at(TY.sph(0.055, '#ffffff'), s * 0.13, 0.43, 0.12)); g.add(TY.at(TY.sph(0.03, '#222'), s * 0.13, 0.44, 0.16)); g.add(TY.at(TY.sph(0.08, '#4FA556'), s * 0.22, 0.06, 0.1)); }
    return g;
  };
  const build = () => {
    if (line) { st.scene.remove(line); line.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    arcs.forEach(m => { st.scene.remove(m); m.geometry.dispose(); }); arcs = [];
    line = new THREE.Group(); st.add(line);
    line.add(TY.at(TY.box((hi - lo) * U + 0.3, 0.05, 0.06, '#5B4636'), 0, 0.1, 0.35));
    for (let v = lo; v <= hi; v++) {
      const big = v % 10 === 0, five = v % 5 === 0;
      line.add(TY.at(TY.box(0.02, big ? 0.32 : five ? 0.2 : 0.12, 0.03, '#5B4636'), X(v), 0.16, 0.35));
      if (big) { line.add(TY.at(TY.cyl(0.34, 0.36, 0.04, '#3E9B4F'), X(v), 0.02, -0.2)); const lb = K3.label(String(v), { size: 0.34, bold: true }); lb.position.set(X(v), 0.62, 0.35); line.add(lb); }
    }
    const st0 = K3.label(String(a), { size: 0.3, color: '#C0392B' }); st0.position.set(X(a), 0.95, 0.35); line.add(st0);
    if (!frog) frog = st.add(mkFrog());
    frog.position.set(X(a), 0.02, 0.35); frog.rotation.y = op === '+' ? Math.PI / 2 : -Math.PI / 2;
    const d = ((hi - lo) * U / 2 + 0.6) / 0.62; st.fly([0, d * 0.42, d], [0, 0.35, 0.3], 700);   /* 镜头远近正好装下这段数轴 */
  };
  const panel = () => {
    const n = need(), sum = path.reduce((s, j) => s + j, 0);
    L.side.innerHTML = '';
    L.side.append(h('div', { style: { fontSize: '26px', fontWeight: 700 } }, `${a} ${op} ${b} = ${done ? cur : '?'}`),
      h('div', null, `要跳的总数：${op === '+' ? '向右' : '向左'} ${b}`),
      h('div', null, '已经跳了：', path.length ? path.map(j => (j > 0 ? '+' : '−') + Math.abs(j)).join(' ') + ` （${sum > 0 ? '+' : sum < 0 ? '−' : ''}${Math.abs(sum)}）` : '还没跳'),
      done ? h('div', { style: { color: 'var(--jade)', fontWeight: 700 } }, `一共跳了 ${path.length} 次`) : h('div', null, `还差：${Math.abs(n)}`, n && Math.sign(n) !== (op === '+' ? 1 : -1) ? '（跳过头了，往回跳）' : ''));
  };
  const jump = async j => {
    if (busy || done) return;
    if (cur + j < lo || cur + j > hi) { L.say('再跳就跳出数轴啦，换个方向试试。'); Sfx.bad(); return; }
    busy = true; Sfx.tap();
    const x0 = X(cur), x1 = X(cur + j), H = Math.abs(j) >= 10 ? 0.75 : 0.28;
    frog.rotation.y = j > 0 ? Math.PI / 2 : -Math.PI / 2;
    arcs.push(G3.arc(st, x0, x1, H, Math.abs(j) >= 10 ? '#3D8FD1' : '#F2A93B'));
    await G3.hop(st, frog, x1, Math.abs(j) >= 10 ? 520 : 300, H);
    cur += j; path.push(j); busy = false;
    if (need() === 0) finish(); else panel();
  };
  const finish = () => {
    done = true; panel(); const bb = best(b), n = path.length;
    G3.log('frog', { a, b, op, n, best: bb });
    st.burst(new THREE.Vector3(X(cur), 0.6, 0.35), 30); Sfx.ok();
    const lb = K3.label(String(cur), { size: 0.38, color: '#1E8A5A', bold: true }); lb.position.set(X(cur), 1.25, 0.35); line.add(lb);
    if (n <= bb) L.say(`🌟 小青蛙落在 <b>${cur}</b>，所以 ${a} ${op} ${b} = <b>${cur}</b>。只跳了 ${n} 次，这已经是最少的了！你是先跳整十的吧？`);
    else { L.say(`小青蛙落在 <b>${cur}</b>，所以 ${a} ${op} ${b} = <b>${cur}</b>。你跳了 ${n} 次。<b>有只要 ${bb} 次的跳法</b>，想一想：怎样才能跳得更少？`); showBtn.disabled = false; }
  };
  const show = async () => {
    if (busy) return; showBtn.disabled = true; busy = true;
    const bp = bestPath(op === '+' ? b : -b); arcs.forEach(m => { st.scene.remove(m); m.geometry.dispose(); }); arcs = [];
    frog.position.set(X(a), 0.02, 0.35); let c = a;
    for (const j of bp) { frog.rotation.y = j > 0 ? Math.PI / 2 : -Math.PI / 2; const H = Math.abs(j) >= 10 ? 0.75 : 0.28; arcs.push(G3.arc(st, X(c), X(c + j), H, '#8E6BCF')); await G3.hop(st, frog, X(c + j), Math.abs(j) >= 10 ? 420 : 260, H); c += j; }
    busy = false;
    const tens = bp.filter(j => Math.abs(j) === 10).length, back = bp.some(j => Math.sign(j) !== Math.sign(bp[0]));
    L.say(`小墨的跳法：${bp.map(j => (j > 0 ? '+' : '−') + Math.abs(j)).join(' ')}，只要 ${bp.length} 次。${back ? `先多跳 ${tens} 个十，再往回跳几个一——这叫<b>"凑整"</b>：${b} 离 ${Math.ceil(b / 10) * 10} 很近，就先看成 ${Math.ceil(b / 10) * 10}。` : `先跳 ${tens} 个十，再跳 ${Math.abs(bp.length - tens)} 个一：先算整十，再算一位数。`}`);
  };
  const next = () => {
    if (busy) return; round++; done = false; path = []; showBtn.disabled = true;
    op = round % 3 === 2 ? '−' : '+';
    if (op === '+') { a = ri(21, 62); b = ri(12, Math.min(37, 98 - a)); if (round % 2) b = Math.min(98 - a, Math.floor(b / 10) * 10 + rc([7, 8, 9])); }
    else { a = ri(52, 95); b = ri(13, Math.min(39, a - 12)); if (round % 2) b = Math.floor(b / 10) * 10 + rc([8, 9]); }
    cur = a; const g = op === '+' ? a + b : a - b;
    lo = Math.max(0, Math.floor((Math.min(a, g) - 10) / 10) * 10); hi = Math.min(100, Math.ceil((Math.max(a, g) + 10) / 10) * 10);
    build(); panel();
    L.say(`小青蛙在 <b>${a}</b>。要算 <b>${a} ${op} ${b}</b>，就让它${op === '+' ? '向右' : '向左'}一共跳 ${b}。先估一估：会落在几十附近？再用按钮跳。<b>跳的次数越少越厉害！</b>`);
  };
  L.btn('+10', () => jump(10)); L.btn('+1', () => jump(1), 'btn soft sm'); L.btn('−1', () => jump(-1), 'btn soft sm'); L.btn('−10', () => jump(-10));
  L.btn('↺ 重跳这题', () => { if (busy) return; done = false; path = []; cur = a; build(); panel(); showBtn.disabled = true; L.say('重新跳一次。想好再跳：先跳几个十？'); }, 'btn ghost sm');
  const showBtn = L.btn('👀 看小墨怎么跳', show, 'btn ghost sm'); showBtn.disabled = true;
  L.btn('下一题 →', next, 'btn ghost sm');
  el._g3 = { jump, next, state: () => ({ a, b, op, cur, path: path.slice(), done }) };   // 给自检脚本用
  next();
}
/* ---------------- 🍕 分数披萨店 ---------------- */
function pizzaLab(el) {
  const L = lab3d(el, { cam: [0, 5.6, 5.4], target: [0, 0.2, 0.3], ground: '#E9D3B0' }), { st } = L;
  const ORD = [[1, 4], [3, 8], [2, 3], [1, 2], [5, 6], [3, 4], [2, 5], [5, 8], [1, 3], [4, 6]];
  let pies = [], order = null, cut = 0, round = 0, tries = 0, phase = 'cut', who = null;
  const clear = () => { pies.forEach(p => { st.scene.remove(p.g); p.slices.forEach(s => st.unpick(s)); p.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }); pies = []; if (who) st.scene.remove(who); who = null; };
  const mkPie = (n, x = 0, R = 1.5, pick = true) => {
    const g = new THREE.Group(); g.position.x = x; st.add(g); const slices = [];
    for (let i = 0; i < n; i++) {
      const th = Math.PI * 2 / n, t0 = i * th, mid = t0 + th / 2, s = new THREE.Group();
      s.add(wedge(R, 0.12, t0 + 0.015, th - 0.03, '#E3A857'));
      s.add(TY.at(wedge(R * 0.9, 0.04, t0 + 0.03, th - 0.06, '#FFD36B'), 0, 0.12, 0));
      for (const rr of [0.42, 0.7]) s.add(TY.at(TY.cyl(R * 0.085, R * 0.085, 0.03, '#C62F45', 16), Math.cos(mid) * R * rr, 0.17, -Math.sin(mid) * R * rr));
      s.userData = { mid, on: false }; g.add(s); slices.push(s);
      if (pick) st.pick(s, () => toggle(s));
    }
    const P = { g, n, slices }; pies.push(P); return P;
  };
  const toggle = s => {
    if (phase !== 'pick') { L.say('先用下面的按钮把披萨<b>平均切好</b>。'); Sfx.bad(); return; }
    s.userData.on = !s.userData.on; const m = s.userData.mid, d = s.userData.on ? 0.45 : 0;
    st.tween(s.position, { x: Math.cos(m) * d, z: -Math.sin(m) * d, y: s.userData.on ? 0.25 : 0 }, 300, 'out'); Sfx.tap(); panel();
  };
  const picked = () => pies[0] ? pies[0].slices.filter(s => s.userData.on).length : 0;
  const frac = (a, d, big) => h('span', { class: 'frac', style: { fontSize: big ? '30px' : '20px' } }, h('i', null, String(a)), h('b'), h('i', null, String(d)));
  const panel = () => {
    L.side.innerHTML = '';
    if (!order) return;
    L.side.append(h('div', { style: { fontSize: '20px' } }, '🧒 顾客要：', frac(order[0], order[1], true), ' 个披萨'));
    if (phase === 'pick' || phase === 'done') L.side.append(h('div', null, `披萨切成了 ${cut} 份，已经拿了 ${picked()} 份：`, frac(picked(), cut)));
    else L.side.append(h('div', { class: 'muted' }, '第一步：要平均切成几份？'));
  };
  const cutBtns = h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } });
  [2, 3, 4, 5, 6, 8].forEach(n => cutBtns.append(h('button', { class: 'btn soft sm', onclick: () => doCut(n) }, `切 ${n} 份`)));
  L.tools.append(cutBtns);
  const serve = L.btn('🍕 上菜', () => check());
  const doCut = async n => {
    if (phase === 'cmp' || phase === 'done') return;
    const [a, d] = order;
    if (n !== d) { tries++; Sfx.bad(); L.say(`切成 ${n} 份，拿不出顾客要的 ${a}/${d}。<b>分母 ${d}</b> 表示把一个披萨<b>平均分成 ${d} 份</b>，再试一次。`); return; }
    clear(); cut = n; mkPie(n); phase = 'pick'; Sfx.pop();
    for (const s of pies[0].slices) { const m = s.userData.mid; s.position.set(Math.cos(m) * 0.25, 0, -Math.sin(m) * 0.25); st.tween(s.position, { x: 0, z: 0 }, 500, 'out'); }
    L.say(`切好了：平均分成 ${n} 份，每份是这个披萨的 <b>1/${n}</b>。现在点一点，拿出 <b>${a}</b> 份给顾客。`); panel();
  };
  const check = () => {
    if (phase !== 'pick') return;
    const [a, d] = order, k = picked();
    if (k !== a) { tries++; Sfx.bad(); L.say(`现在拿了 ${k} 份，是 ${k}/${d}。顾客要的是 ${a}/${d}：<b>分子 ${a}</b> 表示拿 ${a} 份。`); return; }
    phase = 'done'; Sfx.ok(); st.burst(new THREE.Vector3(0, 1, 0), 36);
    if (window.Brain) Brain.attempt({ skill: 'fracRead', name: '认识几分之几', ok: true, tries, q: `披萨店：做出 ${a}/${d}` });
    G3.log('pizza', { a, d, tries });
    L.say(`🌟 上菜啦！把披萨<b>平均分成 ${d} 份</b>，拿了其中的 <b>${a} 份</b>，就是 <b>${a}/${d}</b> 个披萨。剩下的是 ${d - a}/${d}。点"下一位顾客"。`); panel();
  };
  /* 每第 3 位顾客是"比一比"：1/3 和 1/5 哪块大？（专门针对"分母大，分数就大"的误区） */
  const compare = () => {
    phase = 'cmp'; clear(); order = null; L.side.innerHTML = '';
    const [p, q] = rc([[3, 5], [2, 4], [4, 8], [3, 6], [2, 6], [4, 6]]), A = mkPie(p, -1.7, 1.25, false), B = mkPie(q, 1.7, 1.25, false);
    for (const [P, n] of [[A, p], [B, q]]) { const s = P.slices[0], m = s.userData.mid; st.tween(s.position, { x: Math.cos(m) * 0.4, z: -Math.sin(m) * 0.4, y: 0.25 }, 500, 'out'); const lb = K3.label(`1/${n}`, { size: 0.5, bold: true }); lb.position.set(P.g.position.x, 1.4, -0.9); P.g.add(lb); lb.position.x = 0; }
    who = K3.label('两位顾客：一个要 1/' + p + '，一个要 1/' + q + '。谁的那块大？', { size: 0.34 }); who.position.set(0, 2.3, -1.4); st.add(who);
    const ans = (pick) => {
      const ok = pick === 'a', t0 = tries; if (!ok) tries++;
      if (window.Brain) Brain.attempt({ skill: 'fracCmp', name: '比较分数大小', ok: true, tries: ok ? t0 : t0 + 1, q: `1/${p} 和 1/${q} 比大小` });
      G3.log('pizzaCmp', { p, q, ok });
      L.say(ok ? `🌟 对！同样大的披萨，<b>分的份数越多，每一份越小</b>。所以 1/${p} > 1/${q}。` : `仔细看两块披萨：分成 ${q} 份的那块更小。<b>分母越大，平均分的份数越多，每一份就越小</b>，所以 1/${p} > 1/${q}。`);
      if (ok) Sfx.ok(); else Sfx.bad(); row.remove();
    };
    const row = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, h('button', { class: 'btn sm', onclick: () => ans('a') }, `1/${p} 大`), h('button', { class: 'btn sm', onclick: () => ans('b') }, `1/${q} 大`), h('button', { class: 'btn sm', onclick: () => ans('c') }, '一样大'));
    L.side.append(h('div', { style: { fontSize: '19px', marginBottom: '8px' } }, `先猜一猜：1/${p} 和 1/${q}，哪个大？`), row);
    L.say(`看：左边的披萨平均分成 ${p} 份，右边的平均分成 ${q} 份，各拿出 1 份。<b>先猜一猜</b>，再看看哪块大。`);
  };
  const next = () => {
    round++; tries = 0;
    if (round % 3 === 0) return compare();
    order = ORD[(round - 1) % ORD.length]; phase = 'cut'; cut = 0; clear();
    mkPie(1, 0, 1.5, false);
    who = K3.label(`🧒 我要 ${order[0]}/${order[1]} 个披萨！`, { size: 0.42 }); who.position.set(0, 2.2, -1.3); st.add(who);
    L.say(`新顾客来了！他要 <b>${order[0]}/${order[1]}</b> 个披萨。先想一想：<b>要把披萨平均切成几份？</b>`); panel();
  };
  L.btn('下一位顾客 →', next, 'btn ghost sm');
  el._g3 = { cut: n => doCut(n), take: i => pies[0] && toggle(pies[0].slices[i]), serve: check, next, state: () => ({ order, phase, cut, picked: picked() }) };
  next();
}
/* ---------------- 🧩 拼图周长挑战 ---------------- */
function tilesLab(el) {
  const L = lab3d(el, { cam: [0, 6.3, 4.6], target: [0, 0, 0.25], ground: '#D8E6F0' }), { st } = L, NX = 8, NY = 6, S = 0.7;
  const GOALS = [{ n: 4, t: 'free', say: '先随便拼：用 <b>4 块</b>拼一个图形（要连成一整块），数一数它的周长。' }, { n: 6, p: 10, say: '用 <b>6 块</b>拼一个周长是 <b>10</b> 的图形。' },
    { n: 6, p: 14, say: '还是 <b>6 块</b>，这次拼一个周长是 <b>14</b> 的图形。' }, { n: 5, p: 10, say: '用 <b>5 块</b>拼一个周长是 <b>10</b> 的图形。有点难哦！' },
    { n: 9, t: 'min', say: '用 <b>9 块</b>拼一个<b>周长最短</b>的图形。' }, { n: 8, t: 'max', say: '用 <b>8 块</b>拼一个<b>周长最长</b>的图形。' }];
  const on = new Set(), key = (i, j) => i + ',' + j, cx = i => (i - (NX - 1) / 2) * S, cz = j => (j - (NY - 1) / 2) * S;
  const tileGeo = new THREE.BoxGeometry(S * 0.94, 0.22, S * 0.94), tileMat = K3.mat('#F2A93B', { roughness: 0.5 }), eH = new THREE.BoxGeometry(S, 0.05, 0.07), eV = new THREE.BoxGeometry(0.07, 0.05, S), eMat = K3.mat('#D7263D', { roughness: 0.4 });
  const tiles = {}, edges = new THREE.Group(); st.add(edges);
  let gi = -1, tries = 0, solved = false;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const c = st.add(TY.at(TY.box(S * 0.96, 0.06, S * 0.96, (i + j) % 2 ? '#FFFFFF' : '#EEF3F8'), cx(i), 0.03, cz(j))); st.pick(c, () => flip(i, j)); }
  const stat = () => {
    let p = 0; for (const k of on) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!on.has(key(i + di, j + dj))) p++; }
    const ks = [...on], seen = new Set(); if (ks.length) { const q = [ks[0]]; seen.add(ks[0]); while (q.length) { const [i, j] = q.pop().split(',').map(Number); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + di, j + dj); if (on.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } } }
    const out = new Set(), q2 = []; for (let i = -1; i <= NX; i++) for (let j = -1; j <= NY; j++) if (i < 0 || j < 0 || i >= NX || j >= NY) { out.add(key(i, j)); q2.push([i, j]); }
    while (q2.length) { const [i, j] = q2.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, k = key(a, b); if (a < -1 || b < -1 || a > NX || b > NY || out.has(k) || on.has(k)) continue; out.add(k); q2.push([a, b]); } }
    let hole = false; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) if (!on.has(key(i, j)) && !out.has(key(i, j))) hole = true;
    return { n: on.size, p, one: seen.size === on.size, hole };
  };
  const drawEdges = () => {
    edges.clear();
    for (const k of on) { const [i, j] = k.split(',').map(Number);
      if (!on.has(key(i, j - 1))) edges.add(TY.at(new THREE.Mesh(eH, eMat), cx(i), 0.25, cz(j) - S / 2)); if (!on.has(key(i, j + 1))) edges.add(TY.at(new THREE.Mesh(eH, eMat), cx(i), 0.25, cz(j) + S / 2));
      if (!on.has(key(i - 1, j))) edges.add(TY.at(new THREE.Mesh(eV, eMat), cx(i) - S / 2, 0.25, cz(j))); if (!on.has(key(i + 1, j))) edges.add(TY.at(new THREE.Mesh(eV, eMat), cx(i) + S / 2, 0.25, cz(j))); }
  };
  const panel = () => {
    const s = stat(), g = GOALS[gi];
    L.side.innerHTML = '';
    L.side.append(h('div', null, h('div', { style: { fontSize: '18px', marginBottom: '6px' } }, h('span', { html: '🎯 ' + g.say })),
      h('div', { style: { fontSize: '24px' } }, `块数（面积）：${s.n}`), h('div', { style: { fontSize: '24px', color: '#D7263D' } }, `周长：${s.n ? s.p : 0}`),
      !s.one && s.n ? h('div', { class: 'muted' }, '⚠️ 还没连成一整块') : null, s.hole ? h('div', { class: 'muted' }, '⚠️ 中间有个洞') : null,
      h('div', { class: 'muted', style: { marginTop: '6px' } }, '红线就是周长：每一小段是 1。')));
  };
  const flip = (i, j) => {
    if (solved) return; const k = key(i, j);
    if (on.has(k)) { on.delete(k); const t = tiles[k]; delete tiles[k]; st.tween(t.scale, { x: 0.01, y: 0.01, z: 0.01 }, 160).then(() => st.scene.remove(t)); }
    else { if (on.size >= 12) { L.say('最多用 12 块哦。'); return; } on.add(k); const t = st.add(TY.at(new THREE.Mesh(tileGeo, tileMat), cx(i), 0.17, cz(j))); t.castShadow = true; t.scale.set(0.01, 0.01, 0.01); st.tween(t.scale, { x: 1, y: 1, z: 1 }, 220, 'back'); tiles[k] = t; }
    Sfx.tap(); drawEdges(); panel();
  };
  const check = () => {
    if (solved) return; const s = stat(), g = GOALS[gi];
    const no = t => { tries++; Sfx.bad(); L.say(t); };
    if (s.n !== g.n) return no(`现在是 ${s.n} 块，要用 <b>${g.n} 块</b>。`);
    if (!s.one) return no('这些方块还没连成一整块，要边挨着边拼在一起。');
    if (s.hole) return no('中间有洞的图形先不玩，把洞填上或者换个拼法。');
    const minP = (() => { let m = 1e9; for (let a = 1; a <= g.n; a++) { const b = Math.ceil(g.n / a); m = Math.min(m, 2 * (a + b)); } return m; })(), maxP = 2 * g.n + 2;
    if (g.p && s.p !== g.p) return no(`现在周长是 ${s.p}，要 ${g.p}。${s.p > g.p ? '试试拼得<b>更"方"</b>一些（挤在一起），周长会变短。' : '试试拼得<b>更长、更细</b>一些，周长会变长。'}`);
    if (g.t === 'min' && s.p !== minP) return no(`周长是 ${s.p}，还能更短！把方块挤得更紧，越接近正方形越短。`);
    if (g.t === 'max' && s.p !== maxP) return no(`周长是 ${s.p}，还能更长！试试排成长长的一条，或者弯弯曲曲但不挤在一起。`);
    solved = true; Sfx.ok(); st.burst(new THREE.Vector3(0, 0.8, 0), 34);
    if (window.Brain && g.t !== 'free') Brain.attempt({ skill: VOL === '上' ? 'perimTiles' : 'areaPerim', name: VOL === '上' ? '拼图形：周长最短' : '分清周长和面积', ok: true, tries, q: `拼图：${g.n} 块，周长 ${g.p || g.t}` });
    G3.log('tiles', { n: g.n, p: s.p, goal: g.p || g.t, tries });
    const tip = g.t === 'free' ? `周长是 <b>${s.p}</b>。想一想：同样 4 块，能拼出周长更短的吗？（提示：拼成正方形试试）` : g.t === 'min' ? `🌟 ${s.p} 就是最短的！方块挤得越像正方形，露在外面的边越少，周长越短。` : g.t === 'max' ? `🌟 ${s.p} 就是最长的！方块之间挨着的边越少，露在外面的边越多，周长越长。` : `🌟 对！${g.n} 块，周长 ${s.p}。`;
    L.say(tip + ' <b>块数一样（面积一样），周长可以不一样。</b>点"下一关"。');
  };
  const next = () => {
    gi = (gi + 1) % GOALS.length; tries = 0; solved = false;
    for (const k of [...on]) { st.scene.remove(tiles[k]); delete tiles[k]; } on.clear(); drawEdges(); panel();
    L.say(GOALS[gi].say + ' 点格子放方块，再点一下拿走。拼好了点"✓ 拼好了"。');
  };
  L.btn('✓ 拼好了', check); L.btn('🧹 清空', () => { if (solved) return; for (const k of [...on]) { st.scene.remove(tiles[k]); delete tiles[k]; } on.clear(); drawEdges(); panel(); }, 'btn ghost sm'); L.btn('下一关 →', next, 'btn ghost sm');
  el._g3 = { flip, check, next, stat, goal: () => GOALS[gi], solved: () => solved };
  next();
}
/* ---------- 登记到单元（名字以 3D 开头，放进"3D 实验室"一栏） ---------- */
if (VOL === '上') {
  lab(2, '🐸', '3D 数轴小青蛙', '用 +10、+1 跳到答案：怎样跳的次数最少？', frogLab);
  lab(7, '🧩', '3D 拼图周长挑战', '同样多的方块，拼出不同的周长', tilesLab);
  lab(8, '🍕', '3D 分数披萨店', '顾客要几分之几？你来切、你来拿', pizzaLab);
} else {
  lab(5, '🧩', '3D 拼图周长挑战', '面积一样，周长一样吗？拼一拼就知道', tilesLab);
}
