'use strict';
/* ============ 新版（2024）人教版三年级上册的新本领：观察物体、混合运算、质量单位、线和角、搭配
   只在新版页面（window.ED）里登记；图都用 SVG 现画 ============ */
const NEWED = {
  ch4: (a, c) => shuffle(uniq([a, ...shuffle(c.filter(x => String(x) !== String(a)))]).slice(0, 4)),
  /** 小方块搭的立体图形（斜着看：看得见正面、左面、上面）：cells = [[x, y, z]]，x 向右，y 向里，z 向上 */
  cubes(cells, s = 30) {
    const W = 4.5 * s + 24, H = 3 * s + 3 * s * 0.5 + 34, ox = 12 + 1.5 * s, oy = H - 26;
    const P = (x, y, z) => [ox + x * s - y * s * 0.5, oy - z * s - y * s * 0.5];
    const poly = (pts, f) => `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${f}" stroke="#4a3f35" stroke-width="1.4" stroke-linejoin="round"/>`;
    const out = [...cells].sort((a, b) => b[1] - a[1] || b[0] - a[0] || a[2] - b[2]).map(([x, y, z]) =>
      poly([P(x, y, z), P(x, y + 1, z), P(x, y + 1, z + 1), P(x, y, z + 1)], '#E8A35A') +
      poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#FFD08A') +
      poly([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)], '#F6B96B')).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W * 1.2}" height="${H * 1.2}" style="max-width:100%">${out}<text x="${ox + s}" y="${H - 6}" font-size="14" fill="#C0392B">↑ 正面</text></svg>`;
  },
  /** 三个方向看到的形状：返回格子 [[列, 行]]（行从下往上数） */
  views(cells) {
    const f = new Set(), l = new Set(), t = new Set(), maxY = Math.max(...cells.map(c => c[1]));
    for (const [x, y, z] of cells) { f.add(x + ',' + z); l.add((maxY - y) + ',' + z); t.add(x + ',' + y); }
    const arr = S => [...S].map(k => k.split(',').map(Number));
    return { front: arr(f), left: arr(l), top: arr(t) };
  },
  /** 平面上的格子图（看到的形状） */
  grid(cells, s = 26) {
    const mx = Math.max(...cells.map(c => c[0])) + 1, my = Math.max(...cells.map(c => c[1])) + 1, W = mx * s + 8, H = my * s + 8;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${cells.map(([x, y]) => `<rect x="${4 + x * s}" y="${4 + (my - 1 - y) * s}" width="${s}" height="${s}" fill="#9CC3EA" stroke="#2d5f8f" stroke-width="1.5"/>`).join('')}</svg>`;
  },
  key: cells => cells.map(c => c.join(',')).sort().join(';'),
  /** 随机搭 4～5 个小方块（底面 3 × 2），三个方向看到的形状都不一样 */
  build() {
    for (let k = 0; k < 200; k++) {
      const cells = [];
      for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) { const hgt = rc([0, 0, 1, 1, 1, 2]); for (let z = 0; z < hgt; z++) cells.push([x, y, z]); }
      if (cells.length < 4 || cells.length > 6) continue;
      const xs = new Set(cells.map(c => c[0])), ys = new Set(cells.map(c => c[1]));
      if (xs.size < 2 || ys.size < 2 || !xs.has(0)) continue;
      const v = NEWED.views(cells), a = NEWED.key(v.front), b = NEWED.key(v.left), c = NEWED.key(v.top);
      if (a !== b && b !== c && a !== c) return { cells, v };
    }
    const cells = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 1]]; return { cells, v: NEWED.views(cells) };
  },
  /** 正方体展开图：11 种能折成正方体的，加几种不能的 */
  NETS: [['.#..', '####', '.#..'], ['#...', '####', '#...'], ['#...', '####', '.#..'], ['#...', '####', '..#.'], ['#...', '####', '...#'], ['.#..', '####', '..#.'],
    ['##..', '.###', '.#..'], ['##..', '.###', '..#.'], ['##..', '.###', '...#'], ['##..', '.##.', '..##'], ['###..', '..###']],
  BAD: [['######'], ['###', '###'], ['.##.', '####'], ['####', '.#.#'], ['#####', '#....'], ['##..', '####']],
  net(rows, s = 26) {
    const W = Math.max(...rows.map(r => r.length)) * s + 8, H = rows.length * s + 8;
    let out = ''; rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') out += `<rect x="${4 + i * s}" y="${4 + j * s}" width="${s}" height="${s}" fill="#FFE07A" stroke="#7a5b00" stroke-width="1.5"/>`; }));
    return `<svg viewBox="0 0 ${W} ${H}" width="${W * 1.3}" height="${H * 1.3}">${out}</svg>`;
  },
  /** 角：deg 度，边长随机 */
  angle(deg, len1 = 110, len2 = 90) {
    const r = deg * Math.PI / 180, ox = 30, oy = 130, ax = ox + len1, ay = oy, bx = ox + Math.cos(r) * len2, by = oy - Math.sin(r) * len2;
    const minX = Math.min(ox, bx) - 14, W = Math.max(ax, bx) - minX + 20;
    return `<svg viewBox="${minX} 10 ${W} 140" width="${W * 1.3}" height="182"><line x1="${ox}" y1="${oy}" x2="${ax}" y2="${ay}" stroke="#2F2A33" stroke-width="3" stroke-linecap="round"/><line x1="${ox}" y1="${oy}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#2F2A33" stroke-width="3" stroke-linecap="round"/><circle cx="${ox}" cy="${oy}" r="4" fill="#C0392B"/></svg>`;
  },
  /** 一条线段上的点：A、B、C…… */
  points(n) {
    const W = 60 + (n - 1) * 70; let out = `<line x1="30" y1="40" x2="${30 + (n - 1) * 70}" y2="40" stroke="#2F2A33" stroke-width="3"/>`;
    for (let i = 0; i < n; i++) out += `<circle cx="${30 + i * 70}" cy="40" r="5" fill="#C0392B"/><text x="${30 + i * 70}" y="70" font-size="18" text-anchor="middle">${'ABCDEF'[i]}</text>`;
    return `<svg viewBox="0 0 ${W} 80" width="${W}" height="80">${out}</svg>`;
  },
  /** 混合运算：随机出一个三个数、两步运算的算式，返回 {e 算式, first 先算的部分, steps 递等式, v 结果} */
  expr(kind) {
    for (let k = 0; k < 300; k++) {
      const t = kind || rc(['ss', 'mm', 'am', 'ma', 'pa', 'ap']);
      let a, b, c, e, first, mid, v;
      if (t === 'ss') { a = ri(30, 95); b = ri(5, a - 5); c = ri(5, 40); const o1 = rc(['+', '−']), o2 = rc(['+', '−']); const m = o1 === '+' ? a + b : a - b; v = o2 === '+' ? m + c : m - c; e = `${a} ${o1} ${b} ${o2} ${c}`; first = `${a} ${o1} ${b}`; mid = `${m} ${o2} ${c}`; }
      else if (t === 'mm') { b = ri(2, 9); c = ri(2, 9); const q = ri(2, 9); if (Math.random() < .5) { a = b * q * c; const m = a / b; v = m / c; e = `${a} ÷ ${b} ÷ ${c}`; first = `${a} ÷ ${b}`; mid = `${m} ÷ ${c}`; if (a > 100) continue; } else { a = ri(2, 9); const m = a * b; if (m % c) continue; v = m / c; e = `${a} × ${b} ÷ ${c}`; first = `${a} × ${b}`; mid = `${m} ÷ ${c}`; } }
      else if (t === 'am') { b = ri(2, 9); c = ri(2, 9); const div = Math.random() < .4, m = div ? ri(2, 9) : b * c; if (div) b = m * c; a = ri(m + 2, m + 60); const o = rc(['+', '−']); v = o === '+' ? a + m : a - m; e = `${a} ${o} ${b} ${div ? '÷' : '×'} ${c}`; first = `${b} ${div ? '÷' : '×'} ${c}`; mid = `${a} ${o} ${m}`; }
      else if (t === 'ma') { a = ri(2, 9); b = ri(2, 9); const m = a * b; c = ri(2, 40); const o = rc(['+', '−']); if (o === '−' && c > m) continue; v = o === '+' ? m + c : m - c; e = `${a} × ${b} ${o} ${c}`; first = `${a} × ${b}`; mid = `${m} ${o} ${c}`; }
      else if (t === 'pa') { c = ri(2, 9); const m = c * ri(2, 9); a = ri(1, m - 1); b = m - a; v = m / c; e = `(${a} + ${b}) ÷ ${c}`; first = `${a} + ${b}`; mid = `${m} ÷ ${c}`; if (Math.random() < .5) { a = ri(m + 1, m + 30); b = a - m; e = `(${a} − ${b}) ÷ ${c}`; first = `${a} − ${b}`; } }
      else { b = ri(10, 40); c = ri(2, b - 2); const m = b - c; a = ri(m + 5, m + 70); v = a - m; e = `${a} − (${b} − ${c})`; first = `${b} − ${c}`; mid = `${a} − ${m}`; if (Math.random() < .5) { const k2 = ri(2, 9); a = k2; const mm = b + c; v = k2 * mm; if (v > 400) continue; e = `${k2} × (${b} + ${c})`; first = `${b} + ${c}`; mid = `${k2} × ${mm}`; } }
      if (v === undefined || v < 0 || !Number.isInteger(v)) continue;
      return { t, e, first, mid, v, steps: `${e}\n= ${mid}\n= ${v}` };
    }
  },
  RULE: { ss: '只有加、减法，从左往右算', mm: '只有乘、除法，从左往右算', am: '有乘、除法又有加、减法，先算乘、除法', ma: '有乘、除法又有加、减法，先算乘、除法', pa: '有括号，先算括号里面的', ap: '有括号，先算括号里面的' },
};
if (window.ED) (() => {
  const N = NEWED, ch4 = N.ch4;
  /* ---------- 一 观察物体 ---------- */
  skill('viewWho', 1, '从不同方向看物体', () => {
    const { cells, v } = N.build(), dir = rc([['front', '正面'], ['left', '左面'], ['top', '上面']]);
    const pics = { front: N.grid(v.front), left: N.grid(v.left), top: N.grid(v.top) };
    const wrong = N.grid(v.front.length > 2 ? v.front.slice(1) : [...v.front, [v.front[0][0] + 1, 0]]);
    return { type: 'choice', pic: N.cubes(cells), q: `用小正方体搭成左边的样子。从<b>${dir[1]}</b>看，看到的是哪个图形？`, a: pics[dir[0]],
      opts: shuffle(uniq([pics.front, pics.left, pics.top, wrong])), ex: { cells, dir: dir[0] },
      explain: `站到${dir[1]}去看：${dir[0] === 'top' ? '从上往下看，看到的是每个小正方体的上面' : '只看得见最外面一层，后面被挡住的看不见'}。从不同方向看，看到的形状往往不一样。` };
  });
  skill('viewGuess', 1, '由看到的形状想立体图形', () => rc([
    { type: 'choice', q: '从一个方向看一个立体图形，看到的是<b>正方形</b>。它<b>一定不可能</b>是哪个？', a: '球', opts: shuffle(['球', '正方体', '长方体']), explain: '从任何方向看球，看到的都是圆形，所以一定不是球。正方体每个面都是正方形；有的长方体也有两个面是正方形。' },
    { type: 'choice', q: '从一个方向看一个立体图形，看到的是<b>圆形</b>。它<b>一定不可能</b>是哪个？', a: '正方体', opts: shuffle(['正方体', '球', '圆柱']), explain: '球从哪边看都是圆；圆柱从上面看也是圆。正方体的面都是正方形，看不出圆形。' },
    { type: 'choice', q: '从正面看是长方形（不是正方形），可能是哪个立体图形？', a: '长方体', opts: shuffle(['长方体', '正方体', '球']), explain: '正方体从哪面看都是正方形，球都是圆形；长方体从正面看可以是长方形。圆柱从侧面看也可能是长方形。' },
    { type: 'choice', q: '只从一个方向看，能确定这是什么立体图形吗？', a: '不一定，要多看几个方向', opts: shuffle(['不一定，要多看几个方向', '一定能', '看一眼就知道']), explain: '只看到一个面，可能有好几种答案。从前面、侧面、上面都看一看，才能想得更准。' }]));
  skill('dice', 1, '正方体相对的面', () => {
    const a = ri(1, 6), where = rc(['上面', '前面', '左面']);
    return { q: `骰子相对两个面上的点数，加起来是 7。${where}是 ${a} 点，和它相对的面是 ⟦⟧ 点。`, a: 7 - a, explain: `相对的两个面不相连，点数和是 7：7 − ${a} = ${7 - a}。` };
  });
  skill('cubeNet', 1, '能不能折成正方体', () => {
    const ok = Math.random() < .55, rows = ok ? rc(N.NETS) : rc(N.BAD);
    return { type: 'choice', pic: N.net(rows), q: '这个图形沿着线折一折，能围成一个正方体吗？', a: ok ? '能' : '不能', opts: ['能', '不能'], ex: { rows, ok },
      explain: ok ? '能。先找出一个面当底面，其他面绕着它折起来，6 个面不重叠，正好围成正方体。' : '不能。折起来会有两个面重叠在一起，还会缺一个面（一排连着 5 个以上，或者两块挤在同一边，都会这样）。' };
  });
  /* ---------- 二 混合运算 ---------- */
  skill('mixOrder', 2, '混合运算：先算什么', () => {
    const E = N.expr(), parts = E.e.replace(/[()]/g, '').split(' ');
    const alt = [`${parts[0]} ${parts[1]} ${parts[2]}`, `${parts[2]} ${parts[3]} ${parts[4]}`].filter(x => x !== E.first);
    return { type: 'choice', q: `${E.e}，先算哪一步？`, a: E.first, opts: shuffle(uniq([E.first, ...alt])), ex: E, explain: `${N.RULE[E.t]}：先算 ${E.first}。` };
  });
  skill('mixCalc', 2, '混合运算：递等式计算', () => {
    const E = N.expr();
    return { q: `${E.e} = ⟦⟧`, a: E.v, ex: E, explain: `${N.RULE[E.t]}。${E.e} = ${E.mid} = ${E.v}。` };
  });
  skill('mixParen', 2, '括号可以改变运算顺序', () => {
    for (;;) {
      const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), o = rc(['+', '−']);
      if (o === '−' && a <= b) continue;
      const v1 = o === '+' ? (a + b) * c : (a - b) * c, v2 = o === '+' ? a + b * c : a - b * c;
      if (v1 === v2 || v2 < 0) continue;
      const want = Math.random() < .6 ? v1 : v2, e1 = `(${a} ${o} ${b}) × ${c}`, e2 = `${a} ${o} ${b} × ${c}`;
      return { type: 'choice', q: `怎样写，结果才是 ${want}？`, a: want === v1 ? e1 : e2, opts: shuffle([e1, e2]), ex: { e1, e2 },
        explain: `${e2} 先算乘法：${a} ${o} ${b * c} = ${v2}；${e1} 先算括号里的：${o === '+' ? a + b : a - b} × ${c} = ${v1}。括号能改变运算顺序。` };
    }
  });
  skill('mixWord', 2, '用两步计算解决问题', () => {
    const v = ri(0, 5);
    if (v === 0) { const a = ri(20, 40), b = ri(5, a - 5), c = ri(5, 25); return { q: `公交车上原来有 ${a} 人，到站后下去 ${b} 人，又上来 ${c} 人。现在车上有 ⟦⟧ 人。`, a: a - b + c, ex: { v, a, b, c }, explain: `可以分步算：${a} − ${b} = ${a - b}（人），${a - b} + ${c} = ${a - b + c}（人）。综合算式：${a} − ${b} + ${c} = ${a - b + c}（人），从左往右算。` }; }
    if (v === 1) { const T = ri(60, 99), a = ri(10, 25), b = ri(10, 25); return { q: `剪纸小组要剪 ${T} 张窗花。第一天剪了 ${a} 张，第二天剪了 ${b} 张，还剩 ⟦⟧ 张没剪。`, a: T - a - b, ex: { v, T, a, b }, explain: `方法一：${T} − ${a} − ${b} = ${T - a - b}（张）。方法二：先算两天一共剪了 ${a} + ${b} = ${a + b}（张），${T} − ${a + b} = ${T - a - b}（张），综合算式 ${T} − (${a} + ${b})。` }; }
    if (v === 2) { const m = ri(2, 5), k = ri(3, 8), r = ri(2, 9); return { q: `酸奶摆了 ${m} 排，每排 ${k} 盒，旁边还有 ${r} 盒。一共有 ⟦⟧ 盒。`, a: m * k + r, ex: { v, m, k, r }, explain: `先算摆好的：${m} × ${k} = ${m * k}（盒），再加上 ${r} 盒：${m * k} + ${r} = ${m * k + r}（盒）。综合算式 ${m} × ${k} + ${r}，先算乘法。` }; }
    if (v === 3) { const k = ri(4, 9), s = k * ri(4, 9), a = ri(k, s - k), b = s - a; return { q: `刘阿姨摘了两篮桃子，一篮 ${a} 个，一篮 ${b} 个。每 ${k} 个装一盒，一共能装 ⟦⟧ 盒。`, a: s / k, ex: { v, a, b, k }, explain: `先算一共有多少个：${a} + ${b} = ${s}（个），再算能装几盒：${s} ÷ ${k} = ${s / k}（盒）。综合算式要加括号：(${a} + ${b}) ÷ ${k}。` }; }
    if (v === 4) { const a = ri(6, 12), b = ri(1, a - 2), k = ri(2, 4); return { q: `小明做了 ${a} 朵花，小红做的比小明少 ${b} 朵，小军做的是小红的 ${k} 倍。小军做了 ⟦⟧ 朵。`, a: (a - b) * k, ex: { v, a, b, k }, explain: `先求小红：${a} − ${b} = ${a - b}（朵），再求小军：${a - b} × ${k} = ${(a - b) * k}（朵）。综合算式 (${a} − ${b}) × ${k}。` }; }
    const k = ri(6, 9), R = k * ri(6, 9), Y = k * ri(2, R / k - 1); return { q: `红珠子有 ${R} 颗，黄珠子有 ${Y} 颗，${k} 颗同色的珠子穿一条手链。红珠子比黄珠子可以多穿 ⟦⟧ 条。`, a: R / k - Y / k, ex: { v, R, Y, k }, explain: `方法一：${R} ÷ ${k} = ${R / k}（条），${Y} ÷ ${k} = ${Y / k}（条），${R / k} − ${Y / k} = ${R / k - Y / k}（条）。方法二：红比黄多 ${R} − ${Y} = ${R - Y}（颗），${R - Y} ÷ ${k} = ${(R - Y) / k}（条）。` };
  });
  /* ---------- 三 曹冲称象：等量替换、克 千克 吨 ---------- */
  skill('massSwap', 3, '等量替换（曹冲称象）', () => {
    const v = ri(0, 2);
    if (v === 0) { const t = ri(3, 6); return { q: `曹冲先让大象上船，在船舷上画线；再把大象换成石头，船也沉到这条线。石头一共重 ${t} 吨，大象大约重 ⟦⟧ 吨。`, a: t, ex: { t }, explain: `船沉到同一条线，说明大象和石头一样重：大象约重 ${t} 吨。这就是"等量替换"——把称不了的大象，换成一样重、能称的石头。` }; }
    if (v === 1) { const k = ri(2, 5), g = rc([100, 150, 200, 250]); return { q: `1 个菠萝和 ${k} 个苹果一样重，1 个苹果约重 ${g} 克。1 个菠萝约重 ⟦⟧ 克。`, a: k * g, explain: `菠萝和 ${k} 个苹果一样重，就算 ${k} 个苹果有多重：${g} × ${k} = ${k * g}（克）。` }; }
    const a = ri(2, 3), b = ri(2, 4); return { q: `1 只鹅和 ${a} 只鸭一样重，1 只鸭和 ${b} 只鸡一样重。1 只鹅和 ⟦⟧ 只鸡一样重。`, a: a * b, explain: `等量的等量相等：1 只鹅 = ${a} 只鸭，每只鸭又能换成 ${b} 只鸡，${a} × ${b} = ${a * b}（只）。` };
  });
  skill('massUnit', 3, '克、千克和吨', () => {
    const v = ri(0, 3);
    if (v === 0) { const [t, a] = rc([['一个鸡蛋约重 50 ', '克'], ['一个苹果约重 200 ', '克'], ['一袋大米重 10 ', '千克'], ['三年级同学的体重约 30 ', '千克'], ['一头大象约重 5 ', '吨'], ['一辆卡车能装货物 8 ', '吨'], ['一枚 1 元硬币约重 6 ', '克']]);
      return { type: 'choice', q: `${t}（ ）`, a, opts: ['克', '千克', '吨'], explain: '轻的东西用克，比较重的用千克，很重的用吨。先想一想手里掂一掂是什么感觉。' }; }
    if (v === 1) { const n = ri(2, 9), up = rc([['千克', '克'], ['吨', '千克']]); return Math.random() < .5 ? { q: `${n} ${up[0]} = ⟦⟧ ${up[1]}`, a: n * 1000, explain: `1 ${up[0]} = 1000 ${up[1]}，${n} ${up[0]} 就是 ${n} 个 1000 ${up[1]}。` } : { q: `${n}000 ${up[1]} = ⟦⟧ ${up[0]}`, a: n, explain: `1000 ${up[1]} = 1 ${up[0]}，${n}000 里面有 ${n} 个 1000。` }; }
    if (v === 2) return { type: 'choice', q: '1 千克棉花和 1 千克铁，哪个重？', a: '一样重', opts: shuffle(['一样重', '铁重', '棉花重']), explain: '都是 1 千克，一样重！铁看起来小，棉花看起来大，但重量要看秤，不能只看大小。' };
    const n = ri(2, 8); return { q: `1 袋粮食重 100 千克，${n * 10} 袋重 ⟦⟧ 吨。`, a: n, explain: `10 袋是 1000 千克，也就是 1 吨；${n * 10} 袋就是 ${n} 个 10 袋，${n} 吨。` };
  });
  /* ---------- 五 线和角 ---------- */
  skill('lineKind', 5, '线段、射线、直线', () => rc([
    { type: 'choice', q: '射线有几个端点？', a: '1 个', opts: shuffle(['1 个', '2 个', '没有']), explain: '射线是把线段向一端无限延长得到的，只有 1 个端点。' },
    { type: 'choice', q: '直线有几个端点？', a: '没有', opts: shuffle(['没有', '1 个', '2 个']), explain: '直线向两端无限延长，没有端点。' },
    { type: 'choice', q: '哪一种能量出长度？', a: '线段', opts: shuffle(['线段', '射线', '直线']), explain: '线段有两个端点，长度是确定的，能量；射线和直线无限长，量不出来。' },
    { type: 'choice', q: '两点之间的所有连线中，哪一种最短？', a: '线段', opts: shuffle(['线段', '弯弯的曲线', '折线']), explain: '两点间所有连线中线段最短，这条线段的长度叫作两点间的距离。所以走直路最近。' },
    { type: 'choice', q: '手电筒射出的光，可以看作什么？', a: '射线', opts: shuffle(['射线', '线段', '直线']), explain: '光从手电筒这一点出发，向一个方向一直射出去，像射线。' }]));
  skill('lineCount', 5, '数线段', () => {
    const n = ri(3, 5), m = n * (n - 1) / 2;
    return { pic: N.points(n), q: `线上有 ${n} 个点（包括两个端点），一共有 ⟦⟧ 条线段。`, a: m, explain: `按顺序数：从 A 出发有 ${n - 1} 条，从 B 出发再数 ${n - 2} 条……${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${m}（条）。不重复，不遗漏。` };
  });
  skill('angleKind', 5, '锐角、直角、钝角', () => {
    if (Math.random() < .2) return { type: 'choice', q: '把角的两条边画得更长一些，角会变大吗？', a: '不会，角的大小不变', opts: shuffle(['不会，角的大小不变', '会变大', '会变小']), explain: '角的大小只看两条边张开得大不大，和边画得长短没有关系。' };
    const kind = rc(['锐角', '直角', '钝角']), deg = kind === '锐角' ? ri(25, 70) : kind === '直角' ? 90 : ri(110, 160);
    return { type: 'choice', pic: N.angle(deg, ri(80, 130), ri(70, 120)), q: '这是什么角？', a: kind, opts: ['锐角', '直角', '钝角'], ex: { deg },
      explain: `用三角尺上的直角比一比：${kind === '直角' ? '正好和直角重合，是直角' : kind === '锐角' ? '比直角小，是锐角' : '比直角大，是钝角'}。` };
  });
  skill('angleCount', 5, '数一数角', () => rc([
    { q: '一个三角形有 ⟦⟧ 个角。', a: 3, explain: '三角形有 3 条边、3 个角。' },
    { q: '一个长方形有 ⟦⟧ 个直角。', a: 4, explain: '长方形的 4 个角都是直角。' },
    { q: '一个正方形有 ⟦⟧ 个角。', a: 4, explain: '正方形有 4 个角，都是直角。' },
    { type: 'choice', q: '钟面上 3 时整，时针和分针组成什么角？', a: '直角', opts: ['锐角', '直角', '钝角'], explain: '3 时整，分针指 12，时针指 3，正好是一个直角。' },
    { type: 'choice', q: '钟面上 1 时整，时针和分针组成什么角？', a: '锐角', opts: ['锐角', '直角', '钝角'], explain: '1 时整，两根针只差 1 大格，比直角小，是锐角。' },
    { type: 'choice', q: '钟面上 5 时整，时针和分针组成什么角？', a: '钝角', opts: ['锐角', '直角', '钝角'], explain: '5 时整，两根针相差 5 大格，比直角（3 大格）大，是钝角。' }]));
  /* ---------- 七 搭配 ---------- */
  skill('combo', 7, '搭配问题', () => {
    const a = ri(2, 4), b = ri(2, 4);
    return rc([
      { q: `有 ${a} 件上装、${b} 件下装，每次上装和下装各穿 1 件，一共有 ⟦⟧ 种穿法。`, a: a * b, explain: `每件上装都能配 ${b} 件下装：${a} × ${b} = ${a * b}（种）。按顺序连一连，不重复也不遗漏。` },
      { q: `去 A 市，有 ${a} 班飞机和 ${b} 班高铁可以坐，选一种去，一共有 ⟦⟧ 种选择。`, a: a + b, explain: `坐飞机有 ${a} 种，坐高铁有 ${b} 种，只选一种：${a} + ${b} = ${a + b}（种）。这里是"选一个"，用加法；衣服是"上装和下装都要选"，用乘法。` },
      { q: '用 1、2、3 三张数字卡片，能组成 ⟦⟧ 个没有重复数字的两位数。', a: 6, explain: '十位是 1：12、13；十位是 2：21、23；十位是 3：31、32，一共 6 个。' }]);
  });
})();
