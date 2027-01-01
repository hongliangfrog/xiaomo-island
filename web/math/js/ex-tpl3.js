'use strict';
/* ============ 小墨讲题 · 讲解模板（三）：2024 新版三年级上册新增的内容
   观察物体、长方体纸盒展开、正方体展开图、混合运算（递等式）、两步计算解决问题、曹冲称象（等量替换）、
   克 千克 吨、线段 射线 直线、两点间的距离、比较线段、角、直角、锐角和钝角、分数比大小 ============ */
/** 小方块搭的立体图形（斜着看：看得见正面、左面、上面）。cells = [[x 向右, y 向里, z 向上]] */
function cubeArt(par, cells, ox, oy, s = 56) {
  const P = (x, y, z) => [ox + x * s - y * s * 0.5, oy - z * s - y * s * 0.5], F = { front: [], left: [], top: [] };
  const poly = (pts, f) => D.path(par, 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z', { f, c: '#4a3f35', w: 2 });
  [...cells].sort((a, b) => b[1] - a[1] || b[0] - a[0] || a[2] - b[2]).forEach(([x, y, z]) => {
    F.left.push(poly([P(x, y, z), P(x, y + 1, z), P(x, y + 1, z + 1), P(x, y, z + 1)], '#E8A35A'));
    F.top.push(poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#FFD08A'));
    F.front.push(poly([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)], '#F6B96B'));
  });
  return F;
}
const CUBE_COL = { front: '#F6B96B', left: '#E8A35A', top: '#FFD08A' };
/** 看到的形状（平面格子）：cells2 = [[列, 行（从下往上数）]]，(x, y) 是左上角 */
function viewGrid(par, cells2, x, y, s = 34, c = '#9CC3EA') {
  const my = Math.max(...cells2.map(q => q[1])) + 1;
  cells2.forEach(([i, j]) => D.rect(par, x + i * s, y + (my - 1 - j) * s, s, s, { f: c, s: '#2d5f8f', sw: 2, r: 0 }));
}
/** 从不同方向看：小明（正面）、小红（左面）、小亮（上面）；ask = 停下来让孩子猜的那个方向 */
function T_views({ cells = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 1], [2, 1, 0]], ask = 'left', story, title }) {
  const v = NEWED.views(cells), DIR = { front: ['正面', '小明', INK.sky], left: ['左面', '小红', INK.red], top: ['上面', '小亮', INK.jade] };
  const SAY = { front: '站在正面看，只看得见朝着自己的面；后面的方块被前面的挡住了。', left: '站在左边看，看到的是每个方块朝左的面。从左边看过去，原来在前面的方块，到了右手边。', top: '从上面往下看，看到的是每一摞最上面的面，就像小鸟在天上看。' };
  const pic = d => NEWED.grid(v[d], 26), slotX = { front: 560, left: 700, top: 840 };
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); sc.F = cubeArt(sc.m, cells, 250, 420, 62); return sc; };
  const paint = (sc, d) => { for (const k in sc.F) sc.F[k].forEach(p => p.setAttribute('fill', k === d ? DIR[d][2] : CUBE_COL[k])); };
  const eye = d => { const g = D.g(0, 0, 'top', 0), [, who, c] = DIR[d];
    if (d === 'front') D.text(g, 290, 492, `👀 ${who}从正面看 ↑`, { s: 22, c, w: 700 });
    else if (d === 'left') { D.text(g, 66, 290, `👀 ${who}`, { s: 22, c, w: 700 }); D.text(g, 66, 322, '从左面看 →', { s: 22, c, w: 700 }); }
    else D.text(g, 250, 112, `👀 ${who}从上面看 ↓`, { s: 22, c, w: 700 });
    return g.to({ o: 1 }, 300); };
  const show = async (sc, d) => { const [nm, who, c] = DIR[d]; paint(sc, d); const g = D.g(0, 0, 'main', 0); viewGrid(g, v[d], slotX[d] - 50, 300, 34, c + '99'); D.text(g, slotX[d], 270, `${who}（${nm}）`, { s: 20, w: 700, c }); await g.pop(); };
  const others = ['front', 'left', 'top'].filter(d => d !== ask), order = [others[0], ask, others[1]];
  const steps = [{ say: story || '小明、小红、小亮站在不同的地方，看同一个用小正方体搭成的物体。他们看到的形状一样吗？' }];
  order.forEach(d => {
    const [nm, who] = DIR[d];
    if (d === ask) steps.push({ say: `${who}站在${nm}看。`, do: async sc => { await eye(d); paint(sc, d); },
      ask: { q: `${who}从${nm}看到的是哪个形状？`, opts: shuffle([pic('front'), pic('left'), pic('top')]), a: pic(d), hint: SAY[d], ok: `对！${SAY[d]}`, no: `是这个。${SAY[d]}`, after: sc => show(sc, d) } });
    else steps.push({ say: `${who}站在${nm}看。${SAY[d]}`, do: async sc => { await eye(d); await show(sc, d); } });
  });
  steps.push({ say: '同一个物体，从不同的方向看，看到的形状往往不一样。看之前先想：哪些面朝着我？哪些面被挡住了？', do: async sc => { paint(sc, ''); topEq(sc, '从不同方向看到的形状是不同的'); } });
  const tryit = () => { const b = NEWED.build(), d = rc(['front', 'left', 'top']); return { q: `${NEWED.cubes(b.cells, 24)}<br>从<b>${DIR[d][0]}</b>看，看到的是哪个？`, a: NEWED.grid(b.v[d], 22), opts: shuffle(uniq(['front', 'left', 'top'].map(k => NEWED.grid(b.v[k], 22)))), explain: SAY[d] }; };
  return { title, setup, steps, tryit, why: '从不同方向观察同一个物体，看到的形状可能不同：只看得见朝向自己的面，被挡住的看不见。', ask: '为什么小明和小红看到的形状不一样？' };
}
/** 斜着画的长方体：正面 w × h（左下角在 x, y），向左上退 d；返回三个面的中心，方便写字 */
function boxArt(par, x, y, w, h, d, f = '#9CC3EA') {
  const k = d * 0.5;
  D.path(par, `M${x} ${y - h} L${x - k} ${y - h - k} L${x + w - k} ${y - h - k} L${x + w} ${y - h} Z`, { f: '#FFD08A', c: '#4a3f35', w: 2 });
  D.path(par, `M${x} ${y} L${x - k} ${y - k} L${x - k} ${y - h - k} L${x} ${y - h} Z`, { f: '#E8A35A', c: '#4a3f35', w: 2 });
  D.rect(par, x, y - h, w, h, { f, s: '#4a3f35', sw: 2, r: 0 });
  return { front: [x + w / 2, y - h / 2], top: [x + w / 2 - k / 2, y - h - k / 2], left: [x - k / 2, y - h / 2 - k / 2] };
}
/** 说一说，猜一猜：只看到一个正方形的面，可能是什么？骰子相对的面 */
function T_viewGuess({ story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story || '小丽观察一个立体图形，看到的一个面是正方形。猜一猜，它可能是什么？' },
    { say: '只看到了一个正方形的面。', do: async sc => { const g = D.g(0, 0, 'main', 0); D.rect(g, 410, 200, 140, 140, { f: '#9CC3EA', s: '#2d5f8f', sw: 3, r: 0 }); D.text(g, 480, 370, '看到的面', { s: 20, c: '#6D6472' }); await g.pop(); sc.sq = g; },
      ask: { q: '它可能是什么立体图形？', opts: shuffle(['只能是正方体', '可能是正方体，也可能是长方体', '一定是球']), a: '可能是正方体，也可能是长方体', ok: '对！答案不止一种。', no: '正方体的面都是正方形；有的长方体两头的面也是正方形，所以两种都有可能。' } },
    { say: '把它转过来看看：后面很短，就是正方体；后面很长，就是两头是正方形的长方体。', do: async sc => { await sc.sq.to({ o: 0 }, 300); const g = D.g(0, 0, 'main', 0); boxArt(g, 220, 400, 130, 130, 130); D.text(g, 250, 450, '正方体', { s: 24, w: 700 }); boxArt(g, 640, 400, 130, 130, 330); D.text(g, 620, 450, '长方体', { s: 24, w: 700 }); await g.to({ o: 1 }, 600); sc.g2 = g; } },
    { say: '只看一个面，常常猜不准。从前面、侧面、上面多看几个方向，才能知道它到底是什么形状。' },
    { say: '再看骰子。骰子是正方体，相对的两个面上的数，加起来是 7。', do: async sc => { await sc.g2.to({ o: 0 }, 300); const g = D.g(0, 0, 'main', 0), c = boxArt(g, 380, 430, 170, 170, 170, '#fff'); [['front', 1], ['top', 2], ['left', 3]].forEach(([f, n]) => D.text(g, c[f][0], c[f][1], n, { s: 52, w: 700, c: INK.red })); await g.pop(); sc.die = g; } },
    { say: '前面是 1。', ask: { q: '和"1"相对的后面是几？', opts: shuffle([6, 5, 2]), a: 6, ok: '对！1 + 6 = 7。', no: '相对的两个面和是 7：7 − 1 = 6。' } },
    { say: '上面是 2，下面就是 7 − 2 = 5；左面是 3，右面就是 7 − 3 = 4。看不见的面，也能推出来。', do: async () => { const g = D.g(0, 0, 'main', 0); D.text(g, 760, 200, '后面：7 − 1 = 6', { s: 26, w: 700, c: INK.sky }); D.text(g, 760, 260, '下面：7 − 2 = 5', { s: 26, w: 700, c: INK.jade }); D.text(g, 760, 320, '右面：7 − 3 = 4', { s: 26, w: 700, c: INK.plum }); await g.to({ o: 1 }, 500); } },
    { say: '说一说、猜一猜：只看一个面，答案可能不止一种；再看几个方向，或者用上"相对的面"这样的规律，就能想清楚。', do: async sc => topEq(sc, '只看一个面，答案可能不止一种') }];
  const tryit = () => { const a = ri(1, 6), w = rc(['上面', '前面', '左面']), o = { 上面: '下面', 前面: '后面', 左面: '右面' }[w]; return { q: `骰子相对两个面上的数，和是 7。${w}是 ${a}，${o}是几？`, a: 7 - a, opts: shuffle(uniq([7 - a, a, 7 - a === 6 ? 5 : 7 - a + 1])), explain: `相对的两个面和是 7：7 − ${a} = ${7 - a}。` }; };
  return { title, setup, steps, tryit, why: '只看到立体图形的一个面，可能有好几种答案；从几个方向观察，或者用上规律（骰子相对的面和是 7），才能想得准。', ask: '看到一个面是正方形，为什么不一定是正方体？' };
}
/** 长方体纸盒剪开、铺平：12 条边剪开 7 条；在展开图上找 6 个面；三组相同的面不相连；剪法不同，展开图不同 */
function T_net({ story, title }) {
  const L = 4, W = 2, H = 3, s = 34, ox = 330, oy = 420, S = 52, P = (x, y, z) => [ox + x * S - y * S * 0.5, oy - z * S - y * S * 0.5];
  const EDGES = [[[0, 0, 0], [L, 0, 0]], [[0, W, 0], [L, W, 0]], [[0, 0, H], [L, 0, H]], [[0, W, H], [L, W, H]], [[0, 0, 0], [0, W, 0]], [[L, 0, 0], [L, W, 0]], [[0, 0, H], [0, W, H]], [[L, 0, H], [L, W, H]], [[0, 0, 0], [0, 0, H]], [[L, 0, 0], [L, 0, H]], [[0, W, 0], [0, W, H]], [[L, W, 0], [L, W, H]]];
  const hidden = e => e.some(p => p[0] === L && p[1] === W && p[2] === 0);
  const PC = { 前: '#CFE3F7', 后: '#CFE3F7', 上: '#FBE7B5', 下: '#FBE7B5', 左: '#CDEBD9', 右: '#CDEBD9' };
  const NET = (x0, y0, topOn) => { const R = (n, x, y, w, h) => ({ n, x, y, w, h }), f = [R('左', x0, y0, W * s, H * s), R('前', x0 + W * s, y0, L * s, H * s), R('右', x0 + (W + L) * s, y0, W * s, H * s), R('后', x0 + (2 * W + L) * s, y0, L * s, H * s)];
    f.push(R('上', topOn === '后' ? x0 + (2 * W + L) * s : x0 + W * s, y0 - W * s, L * s, W * s), R('下', x0 + W * s, y0 + H * s, L * s, W * s)); return f; };
  const drawNet = async (g, faces, label) => { for (const f of faces) { const r = D.rect(g, f.x, f.y, f.w, f.h, { f: '#fff', s: INK.ink, sw: 2.5, r: 0 }); r.dataset.n = f.n; if (label) { r.setAttribute('fill', PC[f.n]); D.text(g, f.x + f.w / 2, f.y + f.h / 2, f.n, { s: 26, w: 700 }); } await bwait(120); } };
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main');
    const g = D.g(0, 0, 'main'); const poly = (pts, f) => D.path(g, 'M' + pts.map(p => P(...p).join(' ')).join(' L') + ' Z', { f, c: 'none', w: 0 });
    poly([[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]], '#F6D7A7'); poly([[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]], '#E8B97A'); poly([[0, 0, H], [L, 0, H], [L, W, H], [0, W, H]], '#FBE7B5');
    EDGES.forEach(([a, b]) => { const p = P(...a), q = P(...b); D.line(g, p[0], p[1], q[0], q[1], { w: 2.5, dash: hidden([a, b]) ? '7 6' : null }); });
    sc.box = g; return sc; };
  const steps = [{ say: story || '把一个长方体纸盒剪开，平铺在桌面上。要剪开几条边呢？' },
    { say: '先数一数，长方体一共有几条边。看不见的边用虚线画。', do: async sc => { const g = D.g(0, 0, 'top'); sc.cnt = g; for (let i = 0; i < 12; i++) { const [a, b] = EDGES[i], p = P(...a), q = P(...b); const l = D.line(g, p[0], p[1], q[0], q[1], { c: INK.red, w: 5 }); await D.draw(l, 160); D.text(g, (p[0] + q[0]) / 2 + 12, (p[1] + q[1]) / 2 - 12, i + 1, { s: 18, c: INK.red, w: 700 }); await bwait(80); } } },
    { say: '一共 12 条边。剪开以后，6 个面还要连成一片：每个面都至少有一条边和别的面连着。',
      ask: { q: '这个没有开口的纸盒，要剪开几条边才能平铺开？', opts: shuffle([7, 12, 6, 5]), a: 7, hint: '6 个面连成一片，要留下几条边连着？', ok: '对！留下 5 条边把 6 个面连起来，其余 7 条都要剪开。', no: '6 个面连成一片，要留下 5 条边连着（6 颗珠子串成一串要 5 段线）：12 − 5 = 7。' } },
    { say: '剪开 7 条边，铺平，就得到了一个展开图。', do: async sc => { await Promise.all([sc.box.to({ o: 0 }, 400), sc.cnt.to({ o: 0 }, 400)]); sc.net = D.g(0, 0, 'main'); sc.f1 = NET(40, 200, '前'); await drawNet(sc.net, sc.f1, false); } },
    { say: '你能在展开图上找到原来纸盒的 6 个面吗？先确定"前"，它上面连着的是"上"，下面是"下"，左边是"左"，右边是"右"……',
      do: async sc => { for (const f of sc.f1) { if (f.n === '后') continue; const r = sc.net.el.querySelector(`[data-n="${f.n}"]`); r.setAttribute('fill', PC[f.n]); D.text(sc.net, f.x + f.w / 2, f.y + f.h / 2, f.n, { s: 26, w: 700 }); await bwait(350); } },
      ask: { q: '最右边那一块是哪个面？', opts: shuffle(['后', '前', '上']), a: '后', ok: '对！"后"和"前"相对，在展开图里隔着"右"，不相连。', no: '是"后"：它和"前"相对，中间隔着"右"。', after: async sc => { const f = sc.f1.find(q => q.n === '后'); sc.net.el.querySelector('[data-n="后"]').setAttribute('fill', PC['后']); D.text(sc.net, f.x + f.w / 2, f.y + f.h / 2, '后', { s: 26, w: 700 }); } } },
    { say: '长方体有三组相同的面：前和后、上和下、左和右。每组中的两个面一样大，在展开图里都不相连。', do: async sc => { for (const [a, b] of [['前', '后'], ['上', '下'], ['左', '右']]) { const hs = [a, b].map(n => { const f = sc.f1.find(q => q.n === n); return D.hl(f.x - 4, f.y - 4, f.w + 8, f.h + 8); }); await bwait(700); await unhl(...hs); } } },
    { say: '同样的纸盒，剪开的边不同，展开图也不一样。比如把"上"连在"后"的上面：', do: async () => { const g = D.g(0, 0, 'main'); await drawNet(g, NET(500, 200, '后'), true); } },
    { say: '剪开 7 条边，6 个面连成一片；相对的两个面一样大，在展开图里不相连。用附页的图做一个纸盒，围一围就知道啦！', do: async sc => topEq(sc, '12 条边剪开 7 条；相对的面不相连', 40, 30) }];
  return { title, setup, steps, why: '长方体有 12 条边、6 个面。剪开 7 条边，留下 5 条把 6 个面连成一片，就能平铺。三组相同的面，每组两个面在展开图里不相连。', ask: '为什么剪开的边不同，展开图也不同？' };
}
/** 正方体展开图能不能折成正方体：选一块当"下"，像滚骰子一样一块一块推出它折起来是哪个面；有两块是同一个面就折不成 */
function T_cubeNet({ rows = NEWED.NETS[0], story, title = '能折成正方体吗？' }) {
  const cells = []; rows.forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && cells.push([i, j])));
  const has = new Set(cells.map(c => c.join(','))), nb = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [c[0] + dx, c[1] + dy, dx, dy]).filter(n => has.has(n[0] + ',' + n[1]));
  const base = cells.reduce((b, c) => nb(c).length > nb(b).length ? c : b, cells[0]);
  const roll = (t, dx, dy) => dx > 0 ? { d: t.e, e: t.u, u: t.w, w: t.d, n: t.n, s: t.s } : dx < 0 ? { d: t.w, w: t.u, u: t.e, e: t.d, n: t.n, s: t.s } : dy > 0 ? { d: t.s, s: t.u, u: t.n, n: t.d, e: t.e, w: t.w } : { d: t.n, n: t.u, u: t.s, s: t.d, e: t.e, w: t.w };
  const lab = { [base.join(',')]: '下' }, order = [base], seen = new Set([base.join(',')]), q = [[base, { d: '下', u: '上', n: '后', s: '前', e: '右', w: '左' }]];
  while (q.length) { const [c, t] = q.shift(); for (const [x, y, dx, dy] of nb(c)) { const k = x + ',' + y; if (seen.has(k)) continue; seen.add(k); const ns = roll(t, dx, dy); lab[k] = ns.d; order.push([x, y]); q.push([[x, y], ns]); } }
  const names = order.map(c => lab[c.join(',')]), dup = names.filter((n, i) => names.indexOf(n) !== i), ok = cells.length === 6 && !dup.length;
  const S = 78, cols = Math.max(...rows.map(r => r.length)), X = i => 480 - cols * S / 2 + i * S, Y = j => 290 - rows.length * S / 2 + j * S;
  const setup = () => { const sc = { r: {} }; topEq(sc, title); sc.m = D.g(0, 0, 'main'); cells.forEach(([i, j]) => { sc.r[i + ',' + j] = D.rect(sc.m, X(i), Y(j), S, S, { f: '#FFF6D8', s: '#7a5b00', sw: 2.5, r: 0 }); }); return sc; };
  const put = (sc, c, red) => { const k = c.join(','); sc.r[k].setAttribute('fill', red ? '#F8C9C1' : k === base.join(',') ? '#FFE07A' : '#E6F2FB'); D.text(sc.m, X(c[0]) + S / 2, Y(c[1]) + S / 2, lab[k], { s: 32, w: 700, c: red ? INK.red : INK.ink }); };
  const steps = [{ say: story || '这个图形沿着线折一折，能围成一个正方体吗？不用剪，我们在脑子里"折"一折。' },
    { say: '先选一块当"下面"。选旁边连着最多的那一块，最好想。', do: async sc => { put(sc, base); await bwait(300); } },
    { say: '其他的面都绕着它折起来：往右折上去是"右"，往左是"左"，往上是"后"，往下是"前"。再往外的一块，就会折到"上"面去。像滚骰子一样，一块一块往外推。', do: async sc => { for (const c of order.slice(1)) { const red = dup.includes(lab[c.join(',')]); put(sc, c, red); await bwait(500); } } },
    ok ? { say: '6 块正好是上、下、前、后、左、右，一个也不重复。', ask: { q: '能折成正方体吗？', opts: ['能', '不能'], a: '能', ok: '对！6 个面不重叠，正好围成正方体。', no: '能！6 个面各不相同，正好围起来。' } }
      : { say: `有两块都是"${dup[0]}"面，折起来会叠在一起。`, ask: { q: '能折成正方体吗？', opts: ['能', '不能'], a: '不能', ok: `对！两块叠在一起，就会缺一个面。`, no: `不能：两块都折到"${dup[0]}"面，叠在一起了，正方体就缺了一个面。` } },
    { say: ok ? '再看一看：相对的两个面，上和下、前和后、左和右，在展开图里都不相连。' : '一排连着 5 块以上，或者有四块挤成"田"字，都会有面叠在一起，折不成正方体。', do: async sc => topEq(sc, ok ? '能折成：6 个面各不相同' : '折不成：有两个面叠在一起') }];
  const tryit = () => { const good = Math.random() < .5, r = good ? rc(NEWED.NETS) : rc(NEWED.BAD); return { q: `${NEWED.net(r, 22)}<br>沿着线折一折，能围成正方体吗？`, a: good ? '能' : '不能', opts: ['能', '不能'], explain: good ? '选一块当底，其他面绕着它折起来，6 个面不重叠。' : '折起来有两个面叠在一起，会缺一个面。' }; };
  return { title, setup, steps, tryit, why: '判断展开图：选一块当"下"，一块一块推出折起来是哪个面。6 块各不相同就能折成正方体；有重复就折不成。相对的面在展开图里不相连。', ask: '为什么"一"字排开的 6 个正方形折不成正方体？' };
}
/* ---------- 混合运算：递等式（一行一行写，先算的部分下面画红线、画箭头） ---------- */
const MX = {
  tok: e => String(e).replace(/\(/g, '( ').replace(/\)/g, ' )').split(/\s+/).filter(Boolean),
  calc: (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b,
  /** 每一行 { t 这一行的记号, idx 这一行先算的运算符 }；两个不挨着的乘除可以同一步算（72 ÷ 8 − 56 ÷ 8 = 9 − 7） */
  lines(e) {
    let t = MX.tok(e); const out = [];
    for (let guard = 0; t.length > 1 && guard < 12; guard++) {
      let idx; const lp = t.lastIndexOf('(');
      if (lp >= 0) { const rp = t.indexOf(')', lp), inner = t.slice(lp + 1, rp), k = inner.findIndex((x, i) => i % 2 === 1 && /[×÷]/.test(x)); idx = [lp + 1 + (k >= 0 ? k : 1)]; }
      else { idx = []; for (let i = 1; i < t.length; i += 2) if (/[×÷]/.test(t[i]) && !(i >= 3 && /[×÷]/.test(t[i - 2]))) idx.push(i); if (!idx.length) idx = [1]; }
      out.push({ t: t.slice(), idx });
      for (const i of [...idx].reverse()) t.splice(i - 1, 3, String(MX.calc(+t[i - 1], t[i], +t[i + 1])));
      let p; while ((p = t.findIndex((x, j) => x === '(' && t[j + 2] === ')')) >= 0) t.splice(p, 3, t[p + 1]);
    }
    out.push({ t, idx: [] }); return out;
  },
  value: e => +MX.lines(e).slice(-1)[0].t[0],
  rule: e => /\(/.test(e) ? '有括号，先算括号里面的' : /[×÷]/.test(e) && /[+−]/.test(e) ? '既有乘、除法，又有加、减法，先算乘、除法' : /[×÷]/.test(e) ? '只有乘、除法，从左往右按顺序算' : '只有加、减法，从左往右按顺序算',
  /** 常见的错法：有括号的不管括号；没括号的不管先乘除，一律从左往右 */
  naive(e) { if (/\(/.test(e)) return MX.value(e.replace(/[()]/g, '')); const t = MX.tok(e); let v = +t[0]; for (let i = 1; i < t.length; i += 2) v = MX.calc(v, t[i], +t[i + 1]); return v; },
  W: (s, fs) => /^\d+$/.test(s) ? s.length * fs * 0.6 : /[()]/.test(s) ? fs * 0.45 : fs * 1.05,
  draw(par, x, y, t, { fs = 38, pre = '', c = INK.ink, unit = '' } = {}) {
    let cx = x; const pos = [];
    if (pre) { D.text(par, cx + fs * 0.45, y, pre, { s: fs, c }); cx += fs * 1.05; }
    t.forEach(s => { const w = MX.W(s, fs); D.text(par, cx + w / 2, y, s, { s: fs, c }); pos.push([cx, cx + w]); cx += w; });
    if (unit) D.text(par, cx + 4, y, unit, { s: fs * 0.62, a: 'start', c });
    return { pos, end: cx };
  },
  /** 一道递等式：row(r) 写第 r 行，mark(r) 在先算的部分下面画线和箭头，all() 一口气写完 */
  lad(par, e, x, y, { fs = 38, dy = 72, unit = '' } = {}) {
    const ls = MX.lines(e), L = [];
    return { ls,
      async row(r) { const g = new Gx(par.el || par, 0, 0, 0), last = r === ls.length - 1; L[r] = MX.draw(g, x, y + r * dy, ls[r].t, { fs, pre: r ? '=' : ' ', unit: last ? unit : '' }); L[r].g = g; await g.to({ o: 1 }, 350); },
      async mark(r) { const l = L[r], yy = y + r * dy; if (!l || !ls[r].idx.length) return;
        for (const i of ls[r].idx) { const x1 = l.pos[i - 1][0], x2 = l.pos[i + 1][1], cx = (x1 + x2) / 2, a = yy + fs * 0.72, b = yy + dy - fs * 0.6;
          await D.draw(D.line(l.g, x1, yy + fs * 0.6, x2, yy + fs * 0.6, { c: INK.red, w: 3 }), 300);
          D.path(l.g, `M${cx} ${a} L${cx} ${b} M${cx - 6} ${b - 8} L${cx} ${b} L${cx + 6} ${b - 8}`, { c: INK.red, w: 2.5 }); } },
      async all(from = 0) { for (let r = from; r < ls.length; r++) { if (!L[r]) await this.row(r); await this.mark(r); await bwait(450); } } };
  },
  /** "先算哪一步"的选项：每两个相邻的数和中间的运算符（不看括号） */
  parts(e) { const f = MX.lines(e)[0], t = f.t, p = t.filter(x => !/[()]/.test(x)), c = []; for (let i = 1; i < p.length; i += 2) c.push(`${p[i - 1]} ${p[i]} ${p[i + 1]}`); return { ans: f.idx.map(i => `${t[i - 1]} ${t[i]} ${t[i + 1]}`).join(' 和 '), cands: uniq(c) }; },
  kind: e => /\(/.test(e) ? rc(['pa', 'ap']) : /[×÷]/.test(e) && /[+−]/.test(e) ? rc(['am', 'ma']) : /[×÷]/.test(e) ? 'mm' : 'ss',
  tryit(e) { return () => { const E = NEWED.expr(MX.kind(e)), w = MX.naive(E.e); return { q: `${E.e} = ?`, a: E.v, opts: shuffle(uniq([E.v, ...(Number.isInteger(w) && w >= 0 ? [w] : []), ...nearOpts(E.v)]).slice(0, 4)), explain: `${MX.rule(E.e)}：${E.e} = ${E.mid} = ${E.v}。` }; }; }
};
/** 混合运算例题：情境 → 分步列式 → 合成综合算式 → 先算哪一步（猜一猜）→ 递等式 → 再看一道 → 规则 */
function T_mix({ title, story, scene, seps = [], e, unit = '', rule, extra, trap, why }) {
  rule = rule || MX.rule(e);
  const { ans, cands } = MX.parts(e), v = MX.value(e);
  const setup = () => { const sc = {}; topEq(sc, title, 40, 30); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story, do: scene ? async sc => scene(sc) : null }];
  if (seps.length) steps.push({ say: `可以分步列式：${seps.join('；')}。`, do: async () => { for (let i = 0; i < seps.length; i++) { const g = D.g(0, 0, 'main', 0); D.text(g, 60, 222 + i * 54, seps[i], { s: 30, a: 'start' }); await g.to({ o: 1 }, 350); await bwait(300); } } });
  if (trap) steps.push({ say: trap.say, ask: trap });
  steps.push({ say: `${seps.length ? '还可以把两步合成一个算式' : '看这道算式'}：${e}。像这样的算式，叫作综合算式。`, do: async sc => { sc.ld = MX.lad(sc.m, e, 500, 222, { unit }); await sc.ld.row(0); } });
  steps.push({ say: '想一想：先算什么，再算什么？', ask: { q: `${e}，先算哪一步？`, opts: shuffle(uniq([ans, ...cands])), a: ans, hint: rule + '。', ok: `对！${rule}。`, no: `要先算 ${ans}：${rule}。`, after: async sc => sc.ld.all(0) } });
  steps.push({ say: `每算一步，就把算出来的结果写在下一行，前面写等号，这样一步一步往下写。${e} = ${v}${unit.replace(/[（）]/g, '')}。` });
  if (extra) steps.push({ say: `再看一道：${extra}。${MX.rule(extra)}。`, do: async sc => { const ld = MX.lad(sc.m, extra, 30, seps.length ? 340 : 222, { fs: 34, dy: 64 }); await ld.all(); } });
  steps.push({ say: `记住：${rule}。`, do: async sc => topEq(sc, rule, 40, 30) });
  return { title, setup, steps, tryit: MX.tryit(e), why: why || `${rule}。递等式每一步只写算出来的结果，等号对齐，一行一行往下写。`, ask: `${e} 为什么要先算 ${ans}？` };
}
/** 公交车：上车、下车（从左往右） */
function sceneBus(sc, a, b, c) {
  const g = D.g(0, 0, 'main', 0); D.rect(g, 330, 92, 300, 74, { f: '#F2B135', s: '#9a6b12', sw: 3, r: 16 });
  for (let i = 0; i < 5; i++) D.rect(g, 346 + i * 56, 104, 44, 30, { f: '#E7F0FA', s: '#9a6b12', sw: 1.5, r: 5 });
  D.circ(g, 390, 170, 14, { f: '#555', s: '#222' }); D.circ(g, 572, 170, 14, { f: '#555', s: '#222' });
  D.text(g, 480, 150, `车上原来 ${a} 人`, { s: 18, w: 700 }); D.text(g, 230, 128, `⬇ 下去 ${b} 人`, { s: 22, c: INK.red, w: 700 }); D.text(g, 740, 128, `⬆ 上来 ${c} 人`, { s: 22, c: INK.jade, w: 700 });
  return g.to({ o: 1 }, 500);
}
/** 酸奶：每排 per 盒，摆了 rows 排，旁边还有 r 盒 */
function sceneYog(sc, per, rows, r) {
  const g = D.g(0, 0, 'main', 0), w = Math.min(34, 420 / per);
  for (let j = 0; j < rows; j++) for (let i = 0; i < per; i++) D.rect(g, 250 + i * w, 84 + j * (100 / rows), w - 4, 100 / rows - 6, { f: '#F7F3FF', s: INK.plum, sw: 1.5, r: 4 });
  for (let i = 0; i < r; i++) D.rect(g, 300 + per * w + i * w, 84 + 100 - 100 / rows, w - 4, 100 / rows - 6, { f: '#FFF1D6', s: INK.gold, sw: 1.5, r: 4 });
  D.text(g, 230, 134, `${rows} 排，每排 ${per} 盒`, { s: 18, a: 'end', w: 700, c: INK.plum });
  return g.to({ o: 1 }, 500);
}
/** 两篮桃子，每 k 个装一盒 */
function scenePeach(sc, a, b, k) {
  const g = D.g(0, 0, 'main', 0);
  [[260, a], [460, b]].forEach(([x, n]) => { D.path(g, `M${x - 70} 110 L${x + 70} 110 L${x + 52} 168 L${x - 52} 168 Z`, { f: '#D9A35B', c: '#8a5a1a', w: 2.5 }); D.text(g, x, 96, '🍑🍑🍑', { s: 26 }); D.text(g, x, 140, `${n} 个`, { s: 22, w: 700, c: '#fff' }); });
  D.rect(g, 640, 104, 140, 62, { f: '#fff', s: INK.red, sw: 2.5, r: 8 }); D.text(g, 710, 135, `${k} 个/盒`, { s: 22, w: 700, c: INK.red });
  return g.to({ o: 1 }, 500);
}
/** 两步计算解决问题：阅读理解（画图）→ 先求什么（猜一猜）→ 分析解答（一种或两种方法）→ 综合算式（递等式）→ 回顾反思 */
function T_mixWord({ title, story, model, q1, ways, combos = [], unit = '', answer, reflect, why }) {
  const setup = () => { const sc = {}; topEq(sc, title, 40, 28); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story }];
  if (model) steps.push({ say: `阅读理解：${model.say}`, do: async sc => model.draw(sc) });
  if (q1) steps.push({ say: q1.say || '要解决这个问题，先要知道什么？', ask: q1 });
  const colX = k => ways.length > 1 ? 70 + k * 450 : 300;
  ways.forEach((w, k) => steps.push({ say: `${ways.length > 1 ? (k ? '方法二' : '方法一') + '：' : '分析解答：'}${w.say}`, do: async () => {
    for (let i = 0; i < w.lines.length; i++) { const g = D.g(0, 0, 'main', 0); if (!i && ways.length > 1) D.text(g, colX(k), 266, k ? '方法二' : '方法一', { s: 20, c: INK.plum, w: 700, a: 'start' }); D.text(g, colX(k), 300 + i * 40, w.lines[i], { s: 28, a: 'start' }); await g.to({ o: 1 }, 300); await bwait(300); } } }));
  if (combos.length) steps.push({ say: `列成综合算式：${combos.join('，或者 ')}。${combos.some(c => /\(/.test(c)) ? '想先算的部分在后面，就要加括号。' : ''}`, do: async sc => { for (let k = 0; k < combos.length; k++) { const ld = MX.lad(sc.m, combos[k], colX(k) - 30, 424, { fs: 28, dy: 44, unit }); await ld.all(); } } });
  steps.push({ say: `${answer}${reflect ? '回顾反思：' + reflect : ''}`, do: async sc => topEq(sc, answer, 40, 28) });
  return { title, setup, steps, why: why || '解决两步计算的问题：先想要求的问题需要先知道什么，可以分步列式，也可以列综合算式；做完再回头检查。', ask: '为什么要先求这一步？', tryit: combos[0] ? MX.tryit(combos[0]) : undefined };
}
/** 线段图上的一段（带数字） */
async function segPart(par, x, y, w, c, t, { h = 34, dash } = {}) {
  const r = D.rect(par, x, y, 1, h, { f: dash ? '#fff' : c, s: dash ? c : 'none', sw: 2, r: 4, dash }); const o = { w: 1 };
  await tween(o, { w }, 500, 'out', () => r.setAttribute('width', o.w));
  if (t !== undefined && t !== '') D.text(par, x + w / 2, y + h / 2, t, { s: 19, w: 700, c: dash ? c : '#fff' });
}
/** 剪窗花：一共 T 张，第一天 a 张，第二天 b 张，还剩？ */
function W_cut({ T = 96, a = 14, b = 15 }) {
  const k = 640 / T, x0 = 190;
  return T_mixWord({ title: `还剩多少张没剪？`, story: `剪纸小组要剪 ${T} 张窗花。第一天剪了 ${a} 张，第二天剪了 ${b} 张，还剩多少张没剪？`,
    model: { say: `知道了一共要剪 ${T} 张，两天分别剪了 ${a} 张和 ${b} 张，要求还剩多少张。画一条线段表示 ${T} 张。`, draw: async sc => { D.text(sc.m, x0 - 12, 150, '窗花', { s: 22, w: 700, a: 'end' }); await segPart(sc.m, x0, 133, a * k, INK.gold, a); await segPart(sc.m, x0 + a * k, 133, b * k, INK.sky, b); await segPart(sc.m, x0 + (a + b) * k, 133, (T - a - b) * k, INK.red, '？', { dash: '6 5' }); D.brace(sc.m, x0, x0 + T * k, 124, { down: -1, t: `一共 ${T} 张`, s: 20 }); D.text(sc.m, x0 + a * k / 2, 190, '第一天', { s: 17 }); D.text(sc.m, x0 + a * k + b * k / 2, 190, '第二天', { s: 17 }); D.text(sc.m, x0 + (a + b) * k + (T - a - b) * k / 2, 190, '还剩', { s: 17, c: INK.red }); } },
    q1: { q: '可以先求什么？', opts: shuffle(['第一天剪完后还剩多少张', '两天一共剪了多少张', '两种都可以']), a: '两种都可以', ok: '对！两种想法都行。', no: '两种都可以：可以一天一天减，也可以先算两天一共剪了多少。' },
    ways: [{ say: `先算第一天剪完还剩 ${T} − ${a} = ${T - a} 张，再减去第二天的：${T - a} − ${b} = ${T - a - b} 张。`, lines: [`${T} − ${a} = ${T - a}（张）`, `${T - a} − ${b} = ${T - a - b}（张）`] },
      { say: `先算两天一共剪了 ${a} + ${b} = ${a + b} 张，再从 ${T} 张里去掉：${T} − ${a + b} = ${T - a - b} 张。`, lines: [`${a} + ${b} = ${a + b}（张）`, `${T} − ${a + b} = ${T - a - b}（张）`] }],
    combos: [`${T} − ${a} − ${b}`, `${T} − (${a} + ${b})`], unit: '（张）', answer: `答：还剩 ${T - a - b} 张没剪。`, reflect: `两种方法结果一样。检查：${a} + ${b} + ${T - a - b} = ${T}，对了。`,
    why: '从总数里连续去掉两部分，可以一部分一部分地减，也可以先把两部分合起来再减：a − b − c = a − (b + c)。' });
}
/** 做花：小明 a 朵，小红比小明少 b 朵，小军是小红的 k 倍 */
function W_flower({ a = 8, b = 3, k = 2 }) {
  const u = Math.min(46, 560 / ((a - b) * k + 1)), x0 = 200;
  return T_mixWord({ title: '小军做了多少朵花？', story: `在劳动课上，小明做了 ${a} 朵花，小红做的比小明少 ${b} 朵，小军做的是小红的 ${k} 倍。小军做了多少朵花？`,
    model: { say: `画线段图：小明 ${a} 朵；小红比小明少 ${b} 朵；小军是小红的 ${k} 倍，就是 ${k} 个小红那么多。`, draw: async sc => {
      [['小明', 112], ['小红', 162], ['小军', 212]].forEach(([n, y]) => D.text(sc.m, x0 - 12, y, n, { s: 22, w: 700, a: 'end' }));
      await segPart(sc.m, x0, 95, a * u, INK.sky, a); await segPart(sc.m, x0, 145, (a - b) * u, INK.gold); await segPart(sc.m, x0 + (a - b) * u, 145, b * u, INK.grey, `少 ${b}`, { dash: '6 5' });
      for (let i = 0; i < k; i++) await segPart(sc.m, x0 + i * (a - b) * u, 195, (a - b) * u - 3, INK.gold); D.text(sc.m, x0 + (a - b) * k * u + 40, 212, '？朵', { s: 22, w: 700, c: INK.red }); } },
    q1: { q: '要求小军做了多少朵，先要知道什么？', opts: shuffle(['小红做了多少朵', '小明比小军少多少朵', '三人一共做了多少朵']), a: '小红做了多少朵', ok: '对！小军是和小红比的，要先求出小红。', no: '小军是"小红的 ' + k + ' 倍"，要先求出小红做了多少朵。' },
    ways: [{ say: `先求小红：${a} − ${b} = ${a - b} 朵；再求小军：${a - b} × ${k} = ${(a - b) * k} 朵。`, lines: [`${a} − ${b} = ${a - b}（朵）`, `${a - b} × ${k} = ${(a - b) * k}（朵）`] }],
    combos: [`(${a} − ${b}) × ${k}`], unit: '（朵）', answer: `答：小军做了 ${(a - b) * k} 朵花。`, reflect: '小军和小红比，小红和小明比，所以要先求中间的小红。',
    why: '有"比……少""是……的几倍"连在一起的问题，先找到中间的那个量（小红），再求要求的量。' });
}
/** 穿手链：红珠子 R 颗，黄珠子 Y 颗，k 颗同色穿一条，红比黄多穿几条？ */
function W_beads({ R = 72, Y = 56, k = 8 }) {
  const nr = R / k, ny = Y / k, gap = Math.min(30, 380 / Math.max(nr, 1)), r = Math.min(7, 64 / k);
  return T_mixWord({ title: '红珠子比黄珠子多穿几条？', story: `红珠子有 ${R} 颗，黄珠子有 ${Y} 颗，${k} 颗同色的珠子穿一条手链。红珠子比黄珠子可以多穿几条手链？`,
    model: { say: `知道了红珠子和黄珠子的数量，还知道 ${k} 颗同色的珠子穿一条。把 ${k} 颗排成一竖排，一竖排就是一条手链。`, draw: async sc => {
      const col = (x0, n, c, lab) => { D.text(sc.m, x0 - 14, 150, lab, { s: 20, w: 700, a: 'end', c }); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) D.circ(sc.m, x0 + i * gap, 92 + j * (128 / k), r, { f: c, s: 'none' }); };
      col(150, nr, '#E8424A', `红 ${R}`); await bwait(400); col(150 + 450, ny, '#E9B530', `黄 ${Y}`);
      const h = D.g(0, 0, 'hl'); D.rect(h, 150 + ny * gap - gap / 2, 80, (nr - ny) * gap, 150, { f: '#FFE07A', s: 'none', r: 10, o: 0.8 }); } },
    q1: { q: `红珠子能穿几条？`, opts: shuffle(uniq([nr, ny, R - Y, nr + 1])), a: nr, ok: `对！${R} ÷ ${k} = ${nr}（条）。`, no: `${R} 里面有几个 ${k}？${R} ÷ ${k} = ${nr}（条）。` },
    ways: [{ say: `分别算出能穿几条：红的 ${R} ÷ ${k} = ${nr} 条，黄的 ${Y} ÷ ${k} = ${ny} 条，再相减 ${nr} − ${ny} = ${nr - ny} 条。`, lines: [`${R} ÷ ${k} = ${nr}（条）`, `${Y} ÷ ${k} = ${ny}（条）`, `${nr} − ${ny} = ${nr - ny}（条）`] },
      { say: `先算红珠子比黄珠子多几颗：${R} − ${Y} = ${R - Y} 颗，多出来的再穿：${R - Y} ÷ ${k} = ${(R - Y) / k} 条。`, lines: [`${R} − ${Y} = ${R - Y}（颗）`, `${R - Y} ÷ ${k} = ${(R - Y) / k}（条）`] }],
    combos: [`${R} ÷ ${k} − ${Y} ÷ ${k}`, `(${R} − ${Y}) ÷ ${k}`], unit: '（条）', answer: `答：红珠子比黄珠子可以多穿 ${nr - ny} 条手链。`, reflect: '两种方法结果一样：多出来的珠子穿成的条数，就是多穿的条数。',
    why: '同一个问题可以有不同的想法：先分别求条数再比，或者先求多几颗再求条数。列综合算式时，想先算减法就要加括号。' });
}
/** 公交车（6-1）、酸奶（7-2）、桃子（8-3）：情境 + 递等式 */
const W_bus = ({ a = 24, b = 13, c = 18, extra } = {}) => T_mix({ title: '现在车上一共有多少人？', story: `公交车上原来有 ${a} 人，到站后，下去 ${b} 人，上来 ${c} 人。现在公交车上一共有多少人？`, scene: sc => sceneBus(sc, a, b, c),
  seps: [`${a} − ${b} = ${a - b}（人）`, `${a - b} + ${c} = ${a - b + c}（人）`], e: `${a} − ${b} + ${c}`, unit: '（人）', extra, rule: '只有加、减法或只有乘、除法的算式，从左往右按顺序计算' });
const W_yog = ({ per = 6, rows = 3, r = 4, extra } = {}) => T_mix({ title: '一共有多少盒酸奶？', story: `酸奶摆了 ${rows} 排，每排 ${per} 盒，旁边还有 ${r} 盒。一共有多少盒酸奶？先算什么，再算什么？`, scene: sc => sceneYog(sc, per, rows, r),
  seps: [`${per} × ${rows} = ${per * rows}（盒）`, `${per * rows} + ${r} = ${per * rows + r}（盒）`], e: `${per} × ${rows} + ${r}`, unit: '（盒）', extra, rule: '既有乘、除法，又有加、减法的算式，要先算乘、除法，再算加、减法' });
const W_peach = ({ a = 25, b = 15, k = 8 } = {}) => T_mix({ title: '一共能装几盒？', story: `刘阿姨摘了两篮桃子，一篮 ${a} 个，一篮 ${b} 个。每 ${k} 个装一盒，一共能装几盒？`, scene: sc => scenePeach(sc, a, b, k),
  seps: [`${a} + ${b} = ${a + b}（个）`, `${a + b} ÷ ${k} = ${(a + b) / k}（盒）`],
  trap: { say: `合成一个算式，能不能写成 ${a} + ${b} ÷ ${k}？`, q: `${a} + ${b} ÷ ${k}，会先算哪一步？`, opts: shuffle([`${b} ÷ ${k}`, `${a} + ${b}`]), a: `${b} ÷ ${k}`, ok: `对！没有括号就要先算除法，可我们想先算"一共有多少个"，这样写就不对了。`, no: `没有括号要先算除法 ${b} ÷ ${k}，可我们想先算"一共有多少个"，这样写不对。` },
  e: `(${a} + ${b}) ÷ ${k}`, unit: '（盒）', rule: '算式里有括号，要先算括号里面的。括号可以改变运算顺序' });
/** 曹冲称象：等量替换，总量等于各分量之和 */
function T_swap({ story, title = '曹冲称象', T = 4000, piles = [1200, 1000, 900, 900] }) {
  const WY = 330, setup = () => { const sc = {}; topEq(sc, title); const bg = D.g(0, 0, 'bg'); D.rect(bg, 170, WY, 790, 210, { f: '#9CCBEA', s: 'none', r: 0 }); D.rect(bg, 0, WY - 40, 170, 250, { f: '#C9B48A', s: 'none', r: 0 });
    sc.boat = D.g(0, 0, 'main'); D.path(sc.boat, 'M300 270 L660 270 L620 360 L340 360 Z', { f: '#8B5A2B', c: '#5a3a1a', w: 3 }); sc.line = D.line(sc.boat, 318, WY, 642, WY, { c: INK.red, w: 4 }); sc.line.style.opacity = 0;
    D.rect(D.g(0, 0, 'main'), 170, WY, 790, 210, { f: '#4F95C4', s: 'none', r: 0, o: 0.5 });   // 水面盖在船上，看得出船沉下去多少
    sc.ele = D.g(85, WY - 88, 'top'); D.text(sc.ele, 0, 0, '🐘', { s: 96 }); sc.st = D.g(0, 0, 'top'); return sc; };
  const sink = (sc, d, ms = 900) => sc.boat.to({ y: d }, ms, 'out');
  const steps = [{ say: story || '大象太重了，没有那么大的秤。曹冲想了一个好办法……' },
    { say: '第一步：把大象赶到船上，船往下沉。沿着水面，在船舷上画一条线。', do: async sc => { await sc.ele.to({ x: 480, y: WY - 107 }, 1200); await Promise.all([sink(sc, 30), sc.ele.to({ y: WY - 77 }, 900, 'out')]); sc.line.setAttribute('y1', WY - 30); sc.line.setAttribute('y2', WY - 30); sc.line.style.opacity = 1; await D.draw(sc.line, 500); } },
    { say: '第二步：把大象赶下船，船浮上来，画的线露出了水面。', do: async sc => { await sc.ele.to({ y: WY - 110 }, 300); await sc.ele.to({ x: 85, y: WY - 88 }, 1200); await sink(sc, 0); } },
    { say: '第三步：往船上装石头，一直装到船沉到画线的地方。', do: async sc => { for (let i = 0; i < 12; i++) { const g = new Gx(sc.st.el, 350 + (i % 6) * 52, WY - 76 - Math.floor(i / 6) * 34, 0); D.path(g, 'M-20 10 Q-24 -10 -4 -16 Q18 -18 22 0 Q24 14 4 16 Q-14 18 -20 10 Z', { f: '#8D8579', c: '#5d564c', w: 2 }); g.to({ o: 1 }, 200); await bwait(120); } await Promise.all([sink(sc, 30, 1000), sc.st.to({ y: 30 }, 1000, 'out')]); },
      ask: { q: '这时，船上石头的质量和大象的质量，有什么关系？', opts: shuffle(['一样重', '石头比大象重', '大象比石头重']), a: '一样重', ok: '对！船沉到了同一条线，说明它们一样重。', no: '船沉到了同一条线，说明石头和大象一样重。' } },
    { say: `第四步：石头可以分几次称，再把各次称出的质量加起来：${piles.join(' + ')} = ${T} 千克。`, do: async sc => { const g = D.g(0, 0, 'top', 0); piles.forEach((p, i) => { D.rect(g, 190 + i * 150, 130, 130, 60, { f: '#fff', s: '#8D8579', sw: 2, r: 12 }); D.text(g, 255 + i * 150, 160, `${p} 千克`, { s: 22, w: 700 }); }); D.text(g, 480, 228, `${piles.join(' + ')} = ${T}（千克）`, { s: 30, w: 700, c: INK.jade }); await g.to({ o: 1 }, 500); } },
    { say: `大象的质量 = 船上石头的总质量 = 各次称出的石头质量的和。大象大约重 ${T} 千克，也就是 ${T / 1000} 吨！把称不了的大象，换成一样重、能称的石头，这叫"等量替换"。`, do: async sc => topEq(sc, '等量的等量相等；总量等于各分量之和', 40, 30) }];
  const tryit = () => { const a = ri(2, 3), b = ri(2, 4); return { q: `1 只鹅和 ${a} 只鸭一样重，1 只鸭和 ${b} 只鸡一样重。1 只鹅和几只鸡一样重？`, a: a * b, opts: shuffle(uniq([a * b, a + b, a * b + 1])), explain: `1 只鹅 = ${a} 只鸭，每只鸭又能换成 ${b} 只鸡：${a} × ${b} = ${a * b}。` }; };
  return { title, setup, steps, tryit, why: '曹冲称象用了"等量替换"：大象和石头让船沉到同一条线，所以一样重；石头再分几次称，总量等于各分量之和。', ask: '为什么要在船舷上画一条线？' };
}
/** 克、千克、吨：掂一掂、称一称 */
function T_mass({ story, title = '克、千克和吨' }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const scale = (g, x, y, txt) => { D.rect(g, x - 90, y, 180, 22, { f: '#DDE3E8', s: '#7f8a94', sw: 2, r: 6 }); D.rect(g, x - 70, y + 22, 140, 56, { f: '#EEF2F5', s: '#7f8a94', sw: 2, r: 8 }); D.rect(g, x - 46, y + 34, 92, 32, { f: '#203040', s: 'none', r: 4 }); D.text(g, x, y + 50, txt, { s: 22, c: '#7CFC9A', w: 700 }); };
  const steps = [{ say: story || '生活中称重的工具有很多：盘秤、天平、电子秤、汽车衡……一个物体有多重，要用质量单位来表示。' },
    { say: '计量比较轻的物品，常用"克"作单位，用字母 g 表示。5 粒黄豆大约重 1 克，一枚 1 元硬币大约重 6 克。', do: async sc => { const g = D.g(0, 0, 'main', 0); scale(g, 180, 300, '1 g'); for (let i = 0; i < 5; i++) D.path(g, `M${140 + i * 18} 292 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0`, { f: '#E9C46A', c: '#a07a1a', w: 1.5 }); D.text(g, 180, 410, '5 粒黄豆 ≈ 1 克', { s: 20, w: 700 });
      scale(g, 470, 300, '6 g'); D.circ(g, 470, 286, 14, { f: '#D7DCE0', s: '#8a949c', sw: 2 }); D.text(g, 470, 286, '1', { s: 14, w: 700 }); D.text(g, 470, 410, '1 元硬币 ≈ 6 克', { s: 20, w: 700 }); await g.to({ o: 1 }, 500); sc.g1 = g; } },
    { say: '计量比较重的物品，常用"千克"作单位，用 kg 表示。千克在生活中也叫"公斤"。1 千克西红柿大约有 6 个。', do: async sc => { const g = D.g(0, 0, 'main', 0); scale(g, 770, 300, '1 kg'); D.text(g, 770, 276, '🍅🍅🍅', { s: 30 }); D.text(g, 770, 246, '🍅🍅🍅', { s: 30 }); D.text(g, 770, 410, '6 个西红柿 ≈ 1 千克', { s: 20, w: 700 }); await g.to({ o: 1 }, 500); sc.g2 = g; } },
    { say: '1 千克和多少克一样重呢？放到天平上比一比。', ask: { q: '1 千克 = 多少克？', opts: shuffle([1000, 100, 10]), a: 1000, ok: '对！1 千克 = 1000 克。', no: '1 千克 = 1000 克：两袋 500 克的盐，正好和 1 千克一样重。',
      after: async sc => { await Promise.all([sc.g1.to({ o: 0 }, 300), sc.g2.to({ o: 0 }, 300)]); const g = D.g(0, 0, 'main', 0); D.path(g, 'M480 430 L440 500 L520 500 Z', { f: '#B9C2CA', c: '#6f7a84', w: 2 }); D.line(g, 260, 430, 700, 430, { w: 6, c: '#6f7a84' }); [[290, [['1 kg', 140]]], [670, [['500 g', 66], ['500 g', 66]]]].forEach(([x, items]) => { D.line(g, x, 430, x, 410, { w: 4, c: '#6f7a84' }); D.path(g, `M${x - 85} 404 Q${x} 422 ${x + 85} 404 Z`, { f: '#DDE3E8', c: '#6f7a84', w: 2 }); let cx = x - items.reduce((a, it) => a + it[1] + 6, -6) / 2; for (const [t, w] of items) { D.rect(g, cx, 352, w, 50, { f: '#fff', s: INK.plum, sw: 2.5, r: 8 }); D.text(g, cx + w / 2, 377, t, { s: 19, w: 700, c: INK.plum }); cx += w + 6; } }); D.text(g, 480, 522, '一样重：1 千克 = 1000 克', { s: 26, w: 700, c: INK.jade }); await g.to({ o: 1 }, 500); sc.bal = g; } } },
    { say: '计量较重的或大宗物品的质量，通常用"吨"作单位，用 t 表示。1 袋粮食重 100 千克，10 袋就是 1000 千克，也就是 1 吨。', do: async sc => { await sc.bal.to({ o: 0 }, 300); const g = D.g(0, 0, 'main'), tx = D.text(D.g(0, 0, 'top'), 480, 470, '0 千克', { s: 32, w: 700, c: INK.red }); for (let i = 0; i < 10; i++) { const x = 110 + (i % 5) * 185, y = 160 + Math.floor(i / 5) * 140; D.path(g, `M${x - 50} ${y + 50} Q${x - 60} ${y - 30} ${x - 30} ${y - 46} L${x + 30} ${y - 46} Q${x + 60} ${y - 30} ${x + 50} ${y + 50} Z`, { f: '#EBD9B4', c: '#9a7b45', w: 2 }); D.text(g, x, y + 6, '100 kg', { s: 18, w: 700 }); tx.textContent = `${(i + 1) * 100} 千克${i === 9 ? ' = 1 吨' : ''}`; await bwait(220); } } },
    { say: '10 个 100 千克是 1000 千克。', ask: { q: '1 吨 = 多少千克？', opts: shuffle([1000, 100, 10]), a: 1000, ok: '对！1 吨 = 1000 千克。一头大象有好几吨重呢！', no: '1 吨 = 1000 千克。' } },
    { say: '轻的用克，重一些用千克，很重的用吨。想一想：一个鸡蛋、一个书包、一头大象，各用什么单位？', do: async sc => topEq(sc, '1 吨 = 1000 千克　1 千克 = 1000 克', 40, 30) }];
  const tryit = () => { const [t, a] = rc([['一个鸡蛋约重 50', '克'], ['一个书包约重 2', '千克'], ['一头大象约重 5', '吨'], ['一个苹果约重 200', '克'], ['一辆卡车能装货 8', '吨'], ['三年级同学的体重约 30', '千克']]); return { q: `${t}（ ）`, a, opts: ['克', '千克', '吨'], explain: '轻的东西用克，比较重的用千克，很重的用吨。' }; };
  return { title, setup, steps, tryit, why: '质量单位：克（g）、千克（kg）、吨（t）。1 千克 = 1000 克，1 吨 = 1000 千克。计量轻的用克，重一些的用千克，很重的或大宗物品用吨。', ask: '1 千克棉花和 1 千克铁，哪个重？为什么？' };
}
/* ---------- 线和角 ---------- */
const UV = (deg, L = 1) => [Math.cos(deg * Math.PI / 180) * L, -Math.sin(deg * Math.PI / 180) * L];
/** 角：顶点 (ox, oy)，一条边朝 rot 度，另一条边朝 rot + deg 度；直角画小方框，其他画小弧 */
function angleArt(par, ox, oy, deg, { L1 = 160, L2 = 140, c = INK.ink, c2, arc = 34, w = 4, rot = 0 } = {}) {
  const u = UV(rot), v = UV(rot + deg), a = [ox + u[0] * L1, oy + u[1] * L1], b = [ox + v[0] * L2, oy + v[1] * L2];
  D.line(par, ox, oy, a[0], a[1], { c, w }); D.line(par, ox, oy, b[0], b[1], { c: c2 || c, w });
  if (arc && Math.abs(deg - 90) < 0.5) D.path(par, `M${ox + u[0] * 20} ${oy + u[1] * 20} L${ox + (u[0] + v[0]) * 20} ${oy + (u[1] + v[1]) * 20} L${ox + v[0] * 20} ${oy + v[1] * 20}`, { c: INK.red, w: 2.5 });
  else if (arc) D.path(par, `M${ox + u[0] * arc} ${oy + u[1] * arc} A${arc} ${arc} 0 0 0 ${ox + v[0] * arc} ${oy + v[1] * arc}`, { c: INK.red, w: 2.5 });
  D.circ(par, ox, oy, 4.5, { f: INK.red, s: 'none' });
  return { a, b };
}
/** 三角尺（直角在 (ox, oy)，两条直角边朝 rot 度和 rot + 90 度） */
function setSquare(par, ox, oy, { L1 = 150, L2 = 110, rot = 0, o = 0.45 } = {}) {
  const u = UV(rot), v = UV(rot + 90);
  D.path(par, `M${ox} ${oy} L${ox + u[0] * L1} ${oy + u[1] * L1} L${ox + v[0] * L2} ${oy + v[1] * L2} Z`, { f: '#7EC8E3', c: '#2E7FA8', w: 2.5, o });
  D.path(par, `M${ox + u[0] * 16} ${oy + u[1] * 16} L${ox + (u[0] + v[0]) * 16} ${oy + (u[1] + v[1]) * 16} L${ox + v[0] * 16} ${oy + v[1] * 16}`, { c: '#2E7FA8', w: 2 });
}
/** 线段、射线、直线 */
function T_lineKinds({ story, title = '线段、射线、直线' }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const pt = (p, n, end) => { D.circ(BD.L.main, p[0], p[1], end ? 7 : 5, { f: end ? INK.red : INK.ink, s: 'none' }); D.text(BD.L.main, p[0], p[1] + 28, n, { s: 22, w: 700 }); };
  const grow = async (x1, x2, y) => { const l = D.line(BD.L.main, x1, y, x1, y, { w: 5 }); const o = { x: x1 }; await tween(o, { x: x2 }, 900, 'out', () => l.setAttribute('x2', o.x)); D.text(BD.L.main, x2 + (x2 > x1 ? 34 : -34), y, '……', { s: 26 }); };
  const tag = (y, t, c) => { const g = D.g(0, 0, 'main', 0); D.text(g, 840, y, t, { s: 21, w: 700, c }); return g.pop(); };
  const steps = [{ say: story || '一根拉紧的线、一根绷紧的琴弦，都可以看作线段。' },
    { say: '线段是直直的，有两个端点，可以用两个端点的字母来表示，记作线段 AB。线段有长度，能用尺子量。', do: async () => { await D.draw(D.line(BD.L.main, 220, 150, 520, 150, { w: 5 }), 600); pt([220, 150], 'A', 1); pt([520, 150], 'B', 1); await tag(150, '线段：2 个端点', INK.sky); } },
    { say: '把线段向一端无限延伸，就得到一条射线。射线只有一个端点，记作射线 AB，端点 A 写在前面。', do: async () => { D.line(BD.L.main, 220, 280, 520, 280, { w: 5 }); pt([220, 280], 'A', 1); pt([520, 280], 'B'); await grow(520, 700, 280); await tag(280, '射线：1 个端点', INK.plum); },
      ask: { q: '射线有几个端点？', opts: shuffle(['1 个', '2 个', '没有']), a: '1 个', ok: '对！射线只有一个端点，另一头无限延伸。', no: '射线只有 1 个端点，另一头一直延伸下去。' } },
    { say: '把线段向两端无限延伸，就得到一条直线。直线没有端点，是无限长的，记作直线 AB，也可以用一个小写字母表示，记作直线 l。', do: async () => { D.line(BD.L.main, 220, 410, 520, 410, { w: 5 }); pt([220, 410], 'A'); pt([520, 410], 'B'); await Promise.all([grow(220, 70, 410), grow(520, 700, 410)]); D.text(BD.L.main, 640, 384, 'l', { s: 26, w: 700, c: INK.red, f: 'serif' }); await tag(410, '直线：没有端点', INK.jade); },
      ask: { q: '哪一种能量出长度？', opts: shuffle(['线段', '射线', '直线']), a: '线段', ok: '对！线段有两个端点，长度是确定的。射线和直线无限长，量不出来。', no: '是线段：它有两个端点，长度确定。射线和直线无限长，量不出来。' } },
    { say: '像探照灯、手电筒射出的光束，就可以看作射线：从一点出发，向一个方向一直射出去。', do: async () => { const g = D.g(0, 0, 'top', 0); D.rect(g, 640, 470, 300, 60, { f: '#203040', s: 'none', r: 12 }); D.text(g, 670, 500, '🔦', { s: 30 }); for (const d of [-6, 0, 6]) { const [ux, uy] = UV(d, 230); D.line(g, 690, 500, 690 + ux, 500 + uy, { c: '#FFE07A', w: 3 }); } await g.to({ o: 1 }, 400); } },
    { say: '线段、射线、直线都是直的。线段有两个端点，射线有一个端点，直线没有端点。', do: async sc => topEq(sc, '线段 2 个端点　射线 1 个端点　直线没有端点', 40, 28) }];
  return { title, setup, steps, why: '线段有两个端点，可以量长度；把线段向一端无限延伸是射线（一个端点），向两端无限延伸是直线（没有端点）。射线和直线都无限长。', ask: '为什么射线量不出长度？',
    tryit: () => rc([{ q: '直线有几个端点？', a: '没有', opts: ['没有', '1 个', '2 个'] }, { q: '射线有几个端点？', a: '1 个', opts: ['1 个', '2 个', '没有'] }, { q: '哪一种可以量出长度？', a: '线段', opts: ['线段', '射线', '直线'] }]) };
}
/** 两点间的距离：三条路走一走，线段最短 */
function T_shortest({ story, title = '小明上学，哪条路最近？' }) {
  const H = [150, 400], S = [810, 400], P = [480, 160], C = [480, 590];
  const R = [{ n: '经过商店的路', d: `M${H} L${P} L${S}`, c: INK.sky }, { n: '弯弯的小路', d: `M${H} Q${C} ${S}`, c: INK.gold }, { n: '直直的那条路', d: `M${H} L${S}`, c: INK.jade }];
  const setup = () => { const sc = {}; topEq(sc, title); const g = D.g(0, 0, 'bg'); D.text(g, H[0] - 40, H[1] - 30, '🏠', { s: 46 }); D.text(g, H[0] - 40, H[1] + 24, '小明家', { s: 18, w: 700 }); D.text(g, S[0] + 44, S[1] - 30, '🏫', { s: 46 }); D.text(g, S[0] + 44, S[1] + 24, '学校', { s: 18, w: 700 }); D.text(g, P[0], P[1] - 34, '🏪 商店', { s: 22, w: 700 }); return sc; };
  const walk = async (sc, k) => { const r = R[k], p = D.path(BD.L.main, r.d, { c: r.c, w: 5 }); await D.draw(p, 700); const L = p.getTotalLength(), m = Math.round(L / 10) * 10, dot = D.g(H[0], H[1], 'top'); D.text(dot, 0, -18, '🚶', { s: 30 });
    const o = { t: 0 }; await tween(o, { t: 1 }, 1500, 'io', () => { const q = p.getPointAtLength(o.t * L); dot.x = q.x; dot.y = q.y; dot.ap(); }); dot.el.remove();
    const q = p.getPointAtLength(L * (k === 0 ? 0.25 : 0.5)); D.text(BD.L.top, q.x - (k === 0 ? 60 : 0), q.y + (k === 0 ? -20 : k === 1 ? 24 : 22), `${r.n}：约 ${m} 米`, { s: 19, w: 700, c: r.c }); return m; };
  const steps = [{ say: story || '小明上学有好几条路。哪条路最近呢？我们走一走、比一比。' },
    { say: '第一条：先走到商店，再从商店走到学校。', do: async sc => walk(sc, 0) },
    { say: '第二条：走弯弯的小路。', do: async sc => walk(sc, 1) },
    { say: '第三条：从家直直地走到学校。', do: async sc => walk(sc, 2), ask: { q: '哪条路最近？', opts: shuffle(R.map(r => r.n)), a: '直直的那条路', ok: '对！直着走最近。', no: '直直的那条路最近：弯路和折线都绕远了。' } },
    { say: '两点间所有的连线中，线段最短。这条线段的长度，叫作这两点间的距离。', do: async sc => { const g = D.g(0, 0, 'hl', 0); D.rect(g, H[0] - 10, H[1] - 14, S[0] - H[0] + 20, 28, { f: '#FFE07A', s: 'none', r: 14, o: 0.8 }); await g.to({ o: 1 }, 400); topEq(sc, '两点间所有连线中，线段最短', 40, 30); } }];
  return { title, setup, steps, why: '两点间所有连线中，线段最短；这条线段的长度叫作两点间的距离。', ask: '生活中哪些地方用到了"两点间线段最短"？',
    tryit: () => ({ q: '从 A 到 B 有三条路：折线、曲线、线段。哪条最短？', a: '线段', opts: shuffle(['线段', '折线', '曲线']), explain: '两点间所有连线中，线段最短。' }) };
}
/** 比较两条线段的长短：用尺子量，或者用圆规"搬"过去比 */
function T_cmpSeg({ story, title = '比较线段的长短' }) {
  const A = [150, 200], B = [390, 200], C = [500, 380], ang = 14, CDL = 320, Dp = [C[0] + UV(ang, CDL)[0], C[1] + UV(ang, CDL)[1]], E = [C[0] + UV(ang, 240)[0], C[1] + UV(ang, 240)[1]];
  const setup = () => { const sc = {}; topEq(sc, title); const g = D.g(0, 0, 'main'); D.line(g, A[0], A[1], B[0], B[1], { w: 4 }); D.line(g, C[0], C[1], Dp[0], Dp[1], { w: 4 }); [[A, 'A'], [B, 'B'], [C, 'C'], [Dp, 'D']].forEach(([p, n]) => { D.circ(g, p[0], p[1], 5, { f: INK.red, s: 'none' }); D.text(g, p[0], p[1] + 26, n, { s: 22, w: 700 }); }); sc.cp = D.g(0, 0, 'top', 0); return sc; };
  /** 圆规：针尖 N，笔尖 Q（腿长 170） */
  const compass = (g, N, Q) => { g.el.innerHTML = ''; const mx = (N[0] + Q[0]) / 2, my = (N[1] + Q[1]) / 2, dx = Q[0] - N[0], dy = Q[1] - N[1], d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, 170 * 170 - d * d / 4)), Hn = [mx + dy / d * h, my - dx / d * h];
    D.line(g, Hn[0], Hn[1], N[0], N[1], { c: '#7f8a94', w: 5 }); D.line(g, Hn[0], Hn[1], Q[0], Q[1], { c: '#4a5560', w: 5 }); D.circ(g, Q[0], Q[1], 4, { f: INK.plum, s: 'none' }); D.circ(g, Hn[0], Hn[1], 8, { f: '#C9CED3', s: '#4a5560', sw: 2 }); D.line(g, Hn[0], Hn[1], Hn[0] + dy / d * 34, Hn[1] - dx / d * 34, { c: '#4a5560', w: 6 }); };
  const steps = [{ say: story || '怎样比较这两条线段的长短？它们放的方向不一样，一眼看不出来。' },
    { say: '可以用尺子分别量出它们的长度，再比较：线段 AB 长 6 厘米，线段 CD 长 8 厘米。', do: async () => { const g = D.g(0, 0, 'main', 0); D.text(g, (A[0] + B[0]) / 2, A[1] - 26, '6 厘米', { s: 22, w: 700, c: INK.sky }); D.text(g, (C[0] + Dp[0]) / 2 + 10, (C[1] + Dp[1]) / 2 + 36, '8 厘米', { s: 22, w: 700, c: INK.sky }); await g.pop(); } },
    { say: '不用尺子量，还有别的办法吗？圆规是画圆的工具，也可以用它量出同样长的线段：先把针尖固定在 A 上，另一只脚张开到 B。', do: async sc => { compass(sc.cp, A, B); await sc.cp.to({ o: 1 }, 400); } },
    { say: '保持圆规张开的大小不变，把针尖移到 C 上，转动手柄，让另一只脚落在线段 CD 上。', do: async sc => { const o = { t: 0 }; await tween(o, { t: 1 }, 1600, 'io', () => { const N = [A[0] + (C[0] - A[0]) * o.t, A[1] + (C[1] - A[1]) * o.t], u = UV(ang * o.t, 240); compass(sc.cp, N, [N[0] + u[0], N[1] + u[1]]); }); D.line(BD.L.top, E[0] - 8 * UV(ang + 90)[0], E[1] - 8 * UV(ang + 90)[1], E[0] + 8 * UV(ang + 90)[0], E[1] + 8 * UV(ang + 90)[1], { c: INK.plum, w: 3 }); },
      ask: { q: '笔尖没到 D 就停下了。AB 和 CD，哪条长？', opts: shuffle(['CD 长', 'AB 长', '一样长']), a: 'CD 长', ok: '对！线段 AB 比线段 CD 短，可以记作 AB < CD。', no: 'AB 搬过来只到 CD 的中间，所以 CD 长：AB < CD。' } },
    { say: '想一想：把 AB 移过来，让点 A 和点 C 重合。如果点 B 和点 D 也重合，AB = CD；如果点 B 在点 D 的右侧，AB 就比 CD 长。', ask: { q: '点 A 和点 C 重合，点 B 在点 D 的右侧，那么——', opts: shuffle(['AB > CD', 'AB < CD', 'AB = CD']), a: 'AB > CD', ok: '对！B 跑到 D 的外面去了，AB 更长。', no: 'B 在 D 的右边，说明 AB 比 CD 长：AB > CD。' } },
    { say: '比较线段的长短：可以用尺子量，也可以用圆规把一条线段"搬"到另一条上比一比——一端对齐，看另一端。', do: async sc => topEq(sc, '一端对齐，看另一端', 40, 30) }];
  return { title, setup, steps, why: '比较两条线段的长短，可以分别量出长度再比；也可以用圆规量出同样长的线段，让一端重合，看另一端的位置。', ask: '用圆规比较时，为什么张开的大小不能变？',
    tryit: () => ({ q: '把线段 AB 和线段 CD 的一端 A、C 重合，点 B 在线段 CD 上（没到 D）。谁长？', a: 'CD 长', opts: shuffle(['CD 长', 'AB 长', '一样长']), explain: 'B 落在 CD 的中间，说明 AB 比 CD 短。' }) };
}
/** 角的认识：一个顶点、两条边（射线）；折扇张口越大，角越大；角的大小和边的长短无关 */
function T_angle({ story, title = '角的认识' }) {
  const O = [250, 420];
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const fan = (g, open) => { g.el.innerHTML = ''; const F = [720, 450], a0 = 90 - open / 2, n = 7; const p0 = UV(a0, 190), p1 = UV(a0 + open, 190);
    D.path(g, `M${F} L${F[0] + p0[0]} ${F[1] + p0[1]} A190 190 0 0 0 ${F[0] + p1[0]} ${F[1] + p1[1]} Z`, { f: '#FBE5E1', c: INK.red, w: 2.5 });
    for (let i = 0; i <= n; i++) { const q = UV(a0 + open * i / n, 190); D.line(g, F[0], F[1], F[0] + q[0], F[1] + q[1], { c: '#c98b53', w: 2 }); }
    const r = UV(a0, 60), s = UV(a0 + open, 60); D.path(g, `M${F[0] + r[0]} ${F[1] + r[1]} A60 60 0 0 0 ${F[0] + s[0]} ${F[1] + s[1]}`, { c: INK.ink, w: 3 }); };
  const steps = [{ say: story || '在生活中，我们经常看到各种角：剪刀张开、钟面上的两根针、折扇……' },
    { say: '先画一个点，这个点就是角的顶点。', do: async () => { const g = D.g(0, 0, 'main', 0); D.circ(g, O[0], O[1], 6, { f: INK.red, s: 'none' }); D.text(g, O[0] - 6, O[1] + 30, '顶点', { s: 20, w: 700, c: INK.red }); await g.pop(); } },
    { say: '再以这个点为顶点，借助尺子向不同的方向画两条射线，就画出了一个角。这两条射线是角的两条边。', do: async sc => { sc.r1 = D.line(sc.m, O[0], O[1], O[0] + 230, O[1], { w: 4 }); await D.draw(sc.r1, 600); const v = UV(50, 200); sc.r2 = D.line(sc.m, O[0], O[1], O[0] + v[0], O[1] + v[1], { w: 4 }); await D.draw(sc.r2, 600);
      D.path(sc.m, `M${O[0] + 40} ${O[1]} A40 40 0 0 0 ${O[0] + UV(50, 40)[0]} ${O[1] + UV(50, 40)[1]}`, { c: INK.red, w: 2.5 }); D.text(sc.m, O[0] + 58, O[1] - 22, '1', { s: 22, w: 700, c: INK.red }); D.text(sc.m, O[0] + 200, O[1] + 24, '边', { s: 20, w: 700 }); D.text(sc.m, O[0] + v[0] - 20, O[1] + v[1] + 6, '边', { s: 20, w: 700 }); } },
    { say: '角通常用符号"∠"来表示，这个角可以记作 ∠1。', do: async () => { const g = D.g(0, 0, 'main', 0); D.text(g, 330, 160, '∠1', { s: 44, w: 700, c: INK.plum }); await g.pop(); } },
    { say: '打开折扇，看看角有什么变化：扇子张口越大，角就越大。', do: async sc => { const g = D.g(0, 0, 'main'), o = { a: 20 }; fan(g, 20); await tween(o, { a: 150 }, 2000, 'io', () => fan(g, o.a)); D.text(sc.m, 720, 490, '张口越大，角越大', { s: 22, w: 700, c: INK.red }); } },
    { say: '那么，把角的两条边画长一些呢？', ask: { q: '把 ∠1 的两条边画得长一些，角会变大吗？', opts: shuffle(['不会，角的大小不变', '会变大', '会变小']), a: '不会，角的大小不变', ok: '对！边变长了，张开的大小没变，角就没变。', no: '不会。角的大小只看两条边张开得大不大，边画多长都没关系。',
      after: async sc => { const v = UV(50, 290), o = { k: 0 }; await tween(o, { k: 1 }, 900, 'io', () => { sc.r1.setAttribute('x2', O[0] + 230 + 120 * o.k); sc.r2.setAttribute('x2', O[0] + UV(50, 200)[0] + (v[0] - UV(50, 200)[0]) * o.k); sc.r2.setAttribute('y2', O[1] + UV(50, 200)[1] + (v[1] - UV(50, 200)[1]) * o.k); }); } } },
    { say: '角的大小和两条边张开的大小有关，张开得越大，角越大；和边画得长短没有关系。', do: async sc => topEq(sc, '角的大小看张口，不看边的长短', 40, 30) }];
  return { title, setup, steps, why: '从一个点引出两条射线，组成角；这个点是顶点，两条射线是边。角的大小和两边张开的大小有关，和边的长短无关。', ask: '为什么说角的大小和边的长短没有关系？',
    tryit: () => ({ q: '两个角张开的大小一样，一个边长，一个边短。哪个角大？', a: '一样大', opts: shuffle(['一样大', '边长的大', '边短的大']), explain: '角的大小只看张开的大小，和边的长短无关。' }) };
}
/** 直角：三角尺上的直角，比一比、画一画、折一折 */
function T_right({ story, title = '认识直角' }) {
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); return sc; };
  const steps = [{ say: story || '这些角有什么共同点？长方形的角、书本的角、黑板的角……它们都是直角。' },
    { say: '每个三角尺上都有一个直角。直角用一个小方框来表示。', do: async () => { const g = D.g(0, 0, 'main', 0); setSquare(g, 90, 260, { L1: 180, L2: 120, o: 0.8 }); setSquare(g, 330, 260, { L1: 140, L2: 140, o: 0.8 }); D.text(g, 200, 300, '每个三角尺上都有一个直角', { s: 20, w: 700, c: '#2E7FA8' }); await g.pop(); } },
    { say: '要知道一个角是不是直角，可以用三角尺上的直角比一比：顶点对齐顶点，一条边对齐一条边，再看另一条边是不是重合。', do: async () => { const b = D.g(0, 0, 'main'); D.rect(b, 600, 160, 260, 220, { f: '#FFF1D6', s: '#9a6b12', sw: 3, r: 0 }); D.text(b, 730, 270, '数学书', { s: 26, w: 700, c: '#9a6b12' }); const t = D.g(-260, 0, 'top', 0.2); setSquare(t, 600, 380, { L1: 150, L2: 120, o: 0.55 }); await t.to({ x: 0, o: 1 }, 1200); D.text(BD.L.top, 730, 410, '正好重合，是直角', { s: 22, w: 700, c: INK.jade }); } },
    { say: '用三角尺也能画直角：先画一个点，沿着三角尺直角的一条边画一条射线，再沿着另一条边画一条射线，最后标上直角符号。', do: async () => { const g = D.g(0, 0, 'main'); setSquare(g, 120, 470, { L1: 150, L2: 120, o: 0.35 }); D.circ(g, 120, 470, 5, { f: INK.red, s: 'none' }); await D.draw(D.line(g, 120, 470, 330, 470, { w: 4 }), 600); await D.draw(D.line(g, 120, 470, 120, 320, { w: 4 }), 600); D.path(g, 'M140 470 L140 450 L120 450', { c: INK.red, w: 2.5 }); } },
    { say: '你能用纸折一个直角吗？随便拿一张纸，先对折一次，再把折痕对齐，对折一次，折出来的角就是直角。', ask: { q: '长方形和正方形的角都是什么角？', opts: shuffle(['直角', '锐角', '钝角']), a: '直角', ok: '对！长方形、正方形的 4 个角都是直角。', no: '长方形、正方形的 4 个角都是直角，用三角尺比一比就知道。' } },
    { say: '所有的直角都一样大。判断是不是直角，就用三角尺上的直角去比。', do: async sc => topEq(sc, '用三角尺上的直角比一比', 40, 30) }];
  return { title, setup, steps, why: '三角尺上有直角。比的时候顶点对顶点、边对边，看另一条边是否重合；所有直角都一样大。', ask: '怎样用三角尺判断一个角是不是直角？',
    tryit: () => ({ q: '一个长方形有几个直角？', a: 4, opts: shuffle([4, 2, 3]), explain: '长方形的 4 个角都是直角。' }) };
}
/** 锐角、直角、钝角：用三角尺上的直角比一比 */
function T_angleKinds({ story, title = '锐角、直角、钝角', deg }) {
  const K = [[45, '锐角', '比直角小', INK.sky], [90, '直角', '正好重合', INK.jade], [130, '钝角', '比直角大', INK.red]], test = deg || rc([35, 60, 120, 150]);
  const kindOf = d => d < 90 ? '锐角' : d === 90 ? '直角' : '钝角', desc = d => d < 90 ? '比直角小，是锐角' : d === 90 ? '和直角正好重合，是直角' : '比直角大，是钝角';
  const setup = () => { const sc = {}; topEq(sc, title); sc.m = D.g(0, 0, 'main'); sc.tops = []; K.forEach(([d], i) => angleArt(sc.m, 110 + i * 300 + (d > 90 ? 90 : 0), 330, d, { L1: 140, L2: 150 })); return sc; };
  const steps = [{ say: story || '这些角，哪个大，哪个小？用三角尺上的直角一个一个比一比。' }];
  K.forEach(([d, n, t, c], i) => steps.push({ say: `把三角尺的直角顶点对准角的顶点，一条直角边和角的一条边重合，看另一条边：${t}，是${n}。`, do: async sc => { const x = 110 + i * 300 + (d > 90 ? 90 : 0), g = D.g(0, 0, 'top', 0); setSquare(g, x, 330, { L1: 130, L2: 130, o: 0.5 }); await g.to({ o: 1 }, 500); const tg = D.g(0, 0, 'top', 0); sc.tops.push(g, tg); D.text(tg, x + 60, 380, n, { s: 30, w: 700, c }); D.text(tg, x + 60, 414, t, { s: 18, c: '#6D6472' }); await tg.pop(); } }));
  steps.push({ say: '比直角小的角叫锐角，比直角大的角叫钝角。', do: async sc => { sc.m.el.innerHTML = ''; sc.tops.forEach(g => g.el.remove()); angleArt(sc.m, 400 - (test > 90 ? -80 : 0), 400, test, { L1: 200, L2: 180, c: INK.plum }); },
    ask: { q: '这个角是什么角？', opts: ['锐角', '直角', '钝角'], a: kindOf(test), hint: '想象把三角尺的直角放上去比一比。', ok: `对！它${desc(test)}。`, no: `它${desc(test)}。`, after: async () => { const g = D.g(0, 0, 'top', 0); setSquare(g, 400 - (test > 90 ? -80 : 0), 400, { L1: 140, L2: 140, o: 0.5 }); await g.to({ o: 1 }, 400); } } });
  steps.push({ say: '找一找：红领巾上有三个角，最大的那个是钝角，另外两个是锐角；课桌面的四个角都是直角。', do: async () => { const g = D.g(0, 0, 'main', 0); D.path(g, 'M640 170 L900 170 L770 245 Z', { f: '#E8424A', c: '#a12a2f', w: 2.5 }); D.text(g, 770, 270, '红领巾：1 个钝角、2 个锐角', { s: 18, w: 700, c: '#a12a2f' }); await g.pop(); } });
  steps.push({ say: '锐角比直角小，钝角比直角大。判断的时候，都拿三角尺上的直角来比。', do: async sc => topEq(sc, '锐角 < 直角 < 钝角', 40, 32) });
  return { title, setup, steps, why: '比直角小的角是锐角，比直角大的角是钝角；判断时用三角尺上的直角比一比。', ask: '怎样判断一个角是锐角还是钝角？',
    tryit: () => { const d = rc([30, 50, 70, 110, 140, 160]); return { q: `${NEWED.angle(d)}<br>这是什么角？`, a: kindOf(d), opts: ['锐角', '直角', '钝角'], explain: d < 90 ? '比直角小，是锐角。' : '比直角大，是钝角。' }; } };
}
/** 数线段：一条线上有 n 个点，按顺序数，不重复、不遗漏 */
function T_lineCount({ n = 4, story, title }) {
  const X = i => 160 + i * (640 / (n - 1)), Y = 330, nm = i => 'ABCDEF'[i], all = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]);
  const setup = () => { const sc = {}; topEq(sc, title || `${n} 个点，有几条线段？`); const g = D.g(0, 0, 'main'); D.line(g, X(0), Y, X(n - 1), Y, { w: 4 }); for (let i = 0; i < n; i++) { D.circ(g, X(i), Y, 6, { f: INK.red, s: 'none' }); D.text(g, X(i), Y + 30, nm(i), { s: 24, w: 700 }); } return sc; };
  const steps = [{ say: story || `线上有 ${n} 个点（包括两个端点）。每两个点之间都有一条线段。怎样数才能不重复、不遗漏？` }];
  for (let i = 0; i < n - 1; i++) steps.push({ say: `从 ${nm(i)} 出发往右数：${all.filter(p => p[0] === i).map(([a, b]) => '线段 ' + nm(a) + nm(b)).join('、')}，${n - 1 - i} 条。`, do: async () => { const g = D.g(0, 0, 'main'); for (const [a, b] of all.filter(p => p[0] === i)) { const A = D.arc(g, X(a), Y - 10, X(b), Y - 10, { c: [INK.sky, INK.plum, INK.jade, INK.gold, INK.red][i], h: 30 + (b - a) * 26 }); await D.draw(A.p, 350); } } });
  steps.push({ say: `一共 ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${all.length}（条）。`, ask: { q: `${n} 个点一共有几条线段？`, opts: shuffle(uniq([all.length, n - 1, n, n * (n - 1)])), a: all.length, ok: '对！按顺序数，不重复、不遗漏。', no: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${all.length}（条）。` } });
  steps.push({ say: '数线段时，从左边第一个点开始，一个点一个点往右数，数过的就不再数。', do: async sc => topEq(sc, `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${all.length}（条）`) });
  return { title: title || `${n} 个点，有几条线段？`, setup, steps, why: '数线段要有顺序：从第一个点出发数完，再从第二个点出发……数过的不再数，就不重复、不遗漏。', ask: '为什么从 B 出发时，不再数线段 BA？',
    tryit: () => { const m = rc([3, 4, 5].filter(x => x !== n)); return { q: `一条线上有 ${m} 个点，一共有几条线段？`, a: m * (m - 1) / 2, opts: shuffle(uniq([m * (m - 1) / 2, m - 1, m, m * (m - 1)])), explain: `${Array.from({ length: m - 1 }, (_, i) => m - 1 - i).join(' + ')} = ${m * (m - 1) / 2}。` }; } };
}
/* ---------- 分数 ---------- */
/** 一些物体的 1/2：4 个、6 个、12 个苹果，圈出的个数不同，却都是 1/2 */
function T_fracHalf({ sets = [[2, 2], [2, 3], [3, 4]], story, title = '圈出每盒苹果的 1/2' }) {
  const X = [170, 450, 760];
  const setup = () => { const sc = { b: [] }; topEq(sc, title); sets.forEach(([r, c], k) => { const g = D.g(0, 0, 'main'), w = c * 42 + 20, hh = r * 42 + 20, x0 = X[k] - w / 2, y0 = 160; D.rect(g, x0, y0, w, hh, { f: '#C98B53', s: '#7a4e22', sw: 3, r: 6 }); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) D.circ(g, x0 + 31 + j * 42, y0 + 31 + i * 42, 17, { f: '#E8424A', s: '#a12a2f', sw: 1.5 }); sc.b.push({ x0, y0, w, hh, r, c }); }); return sc; };
  const steps = [{ say: story || '把一盒苹果看作一个整体，平均分成 2 份，每份就是这盒苹果的 1/2。' }];
  sets.forEach(([r, c], k) => { const n = r * c; steps.push({ say: `这一盒有 ${n} 个苹果，平均分成 2 份，每份 ${n / 2} 个。圈出 ${n / 2} 个，就是这盒苹果的 1/2。`, do: async sc => { const b = sc.b[k], g = D.g(0, 0, 'top', 0), byCol = c % 2 === 0;
    if (byCol) { D.line(g, b.x0 + b.w / 2, b.y0 - 8, b.x0 + b.w / 2, b.y0 + b.hh + 8, { c: '#fff', w: 3, dash: '7 5' }); D.rect(g, b.x0 + 4, b.y0 + 4, b.w / 2 - 8, b.hh - 8, { f: 'none', s: INK.plum, sw: 4, r: 16, dash: '9 6' }); }
    else { D.line(g, b.x0 - 8, b.y0 + b.hh / 2, b.x0 + b.w + 8, b.y0 + b.hh / 2, { c: '#fff', w: 3, dash: '7 5' }); D.rect(g, b.x0 + 4, b.y0 + 4, b.w - 8, b.hh / 2 - 8, { f: 'none', s: INK.plum, sw: 4, r: 16, dash: '9 6' }); }
    D.text(g, X[k], 360, `${n} 个的 1/2 是 ${n / 2} 个`, { s: 22, w: 700, c: INK.plum }); await g.to({ o: 1 }, 500); } }); });
  steps.push({ say: '三盒圈出的个数都不一样。', ask: { q: '为什么圈出的个数不同，却都能表示 1/2？', opts: shuffle(['都是把一盒平均分成 2 份，取其中 1 份', '因为苹果都一样大', '因为都圈了一排']), a: '都是把一盒平均分成 2 份，取其中 1 份', ok: '对！每盒都是一个整体，平均分成 2 份，取 1 份，就是 1/2。', no: '每盒都是把整盒看作一个整体，平均分成 2 份，取 1 份，所以都是 1/2。整体不一样，1/2 的个数也不一样。' } });
  steps.push({ say: '整体不同，它的 1/2 表示的个数也不同。分数表示的是"部分和整体的关系"。', do: async sc => topEq(sc, '整体不同，它的 1/2 也不同', 40, 32) });
  return { title, setup, steps, why: '把一些物体看作一个整体，平均分成几份，每份就是它的几分之一。整体不同，同一个分数表示的个数也不同。', ask: '8 个苹果的 1/2 和 12 个苹果的 1/2，一样多吗？',
    tryit: () => { const t = rc([8, 10, 14, 16]); return { q: `${t} 个苹果的 1/2 是几个？`, a: t / 2, opts: shuffle(uniq([t / 2, 2, t - 2])), explain: `把 ${t} 个平均分成 2 份，每份 ${t / 2} 个。` }; } };
}
/** 把两段讲解接起来（两段用同样的 setup：第二段从它的开场白后面接上） */
function joinL(A, B, bridge) {
  return Object.assign({}, A, { steps: [...A.steps, { say: bridge, do: async sc => { if (sc.m) sc.m.el.innerHTML = ''; } }, ...B.steps.slice(1)], why: `${A.why} ${B.why}`, tryit: B.tryit || A.tryit });
}
