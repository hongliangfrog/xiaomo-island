'use strict';
/* ============ 小墨讲题 · 讲解模板（一）：数与运算 ============
   讲法：先摆（计数块、点子、线段）→ 再画（数轴、线段图）→ 最后写（算式、竖式）；关键一步停下来"猜一猜"。 */
const BU = 8;
const KCOL = { k: '#8E6BCF', h: INK.sky, t: INK.gold, o: INK.red };
const KNAME = { k: '千', h: '百', t: '十', o: '一' };
const KORD = ['o', 't', 'h', 'k'];
const nextK = k => KORD[KORD.indexOf(k) + 1];
/** 顶上的大算式 */
function topEq(sc, t, y = 40, s = 36) { if (!sc.eqg) sc.eqg = D.g(0, 0, 'top'); sc.eqg.el.innerHTML = ''; D.text(sc.eqg, 480, y, t, { s, w: 700 }); }
/** 计数块：千、百、十、一 */
function blk(kind, x, y, o = 1) {
  const g = D.g(x, y, 'main', o), c = KCOL[kind];
  if (kind === 'k') { D.rect(g, 0, 0, BU * 10, BU * 10, { f: c, s: '#5b3f99', sw: 2, r: 4 }); D.text(g, BU * 5, BU * 5, '1000', { s: 22, c: '#fff', w: 700 }); }
  else if (kind === 'h') { D.rect(g, 0, 0, BU * 10, BU * 10, { f: c, s: '#2a6fa8', sw: 1.5, r: 3 }); for (let i = 1; i < 10; i++) { D.line(g, i * BU, 0, i * BU, BU * 10, { c: '#ffffff80', w: 1 }); D.line(g, 0, i * BU, BU * 10, i * BU, { c: '#ffffff80', w: 1 }); } }
  else if (kind === 't') { D.rect(g, 0, 0, BU, BU * 10, { f: c, s: '#b98315', sw: 1.5, r: 2 }); for (let i = 1; i < 10; i++) D.line(g, 0, i * BU, BU, i * BU, { c: '#ffffff99', w: 1 }); }
  else D.rect(g, 0, 0, BU, BU, { f: c, s: '#a63d2e', sw: 1.2, r: 1.5 });
  g.kind = kind; return g;
}
/** 数位板：cols 例如 ['h','t','o']；每一栏一个浅色底，上面写"百位" */
function board(cols, { x = 24, y = 78, w = 620, h = 420 } = {}) {
  const g = D.g(0, 0, 'bg'), cw = w / cols.length, X = {}, BG = { k: '#EFE8FA', h: '#E7F0FA', t: '#FBF1D8', o: '#FBE5E1' };
  cols.forEach((k, i) => { X[k] = x + i * cw; D.rect(g, x + i * cw + 4, y, cw - 8, h, { f: BG[k], s: 'none', r: 14 }); D.text(g, x + i * cw + cw / 2, y + 20, PLACE[KORD.indexOf(k)], { s: 20, c: '#6D6472' }); });
  return { g, X, cw, y, cols };
}
/** 某一栏里第 i 块的位置（n = 这一栏一共几块） */
function slot(B, kind, i, row, n = 10) {
  const x0 = B.X[kind] + 12, y0 = B.y + 44 + row * 124, room = B.cw - 30;
  if (kind === 'h' || kind === 'k') return [x0 + (i % 5) * Math.min(14, (room - 80) / 4) + Math.floor(i / 5) * 5, y0 + (i % 5) * 3 + Math.floor(i / 5) * 8];
  if (kind === 't') { const sp = Math.min(13, room / Math.max(1, n)); return [x0 + i * sp, y0]; }
  const per = Math.max(5, Math.ceil(n / 8)); return [x0 + (i % per) * 12, y0 + Math.floor(i / per) * 12];
}
function pile(row) { return { row, k: [], h: [], t: [], o: [] }; }
/** 往一堆里放一个数的计数块（hidden=先不显示，等一步一步出现） */
function addNum(B, P, n, hidden) {
  const d = { k: Math.floor(n / 1000), h: Math.floor(n / 100) % 10, t: Math.floor(n / 10) % 10, o: n % 10 };
  for (const k of ['k', 'h', 't', 'o']) { if (B.X[k] === undefined) continue; for (let i = 0; i < d[k]; i++) { const [x, y] = slot(B, k, P[k].length, P.row, d[k]); P[k].push(blk(k, x, y, hidden ? 0 : 1)); } }
  return P;
}
function layout(B, P, ms = 500) { const ps = []; for (const k of ['k', 'h', 't', 'o']) P[k].forEach((b, i) => { const [x, y] = slot(B, k, i, P.row, P[k].length); ps.push(b.to({ x, y, s: 1, o: 1 }, ms)); }); return Promise.all(ps); }
async function showPile(P) { const all = ['k', 'h', 't', 'o'].flatMap(k => P[k]); for (const b of all) { b.to({ o: 1 }, 300); await bwait(35); } await bwait(300); }
/** 10 个小的合成 1 个大的（满十进一） */
async function merge10(B, P, k) {
  const ten = P[k].splice(0, 10), K = nextK(k), [gx, gy] = [B.X[k] + 20, B.y + 44 + P.row * 124];
  await Promise.all(ten.map((b, i) => b.to(k === 'o' ? { x: gx, y: gy + i * BU } : k === 't' ? { x: gx + i * BU, y: gy } : { x: gx + i * 4, y: gy + i * 4 }, 520)));
  await bwait(200);
  const nb = blk(K, gx, gy); ten.forEach(b => b.el.remove()); P[K].unshift(nb); Sfx.ok();
  await layout(B, P, 650);
}
/** 1 个大的拆成 10 个小的（退一当十） */
async function split10(B, P, K) {
  const big = P[K].shift(), k = KORD[KORD.indexOf(K) - 1]; if (!big) return;
  const [gx, gy] = [B.X[k] + 20, B.y + 44 + P.row * 124];
  await big.to({ x: gx, y: gy }, 520);
  const ten = Array.from({ length: 10 }, (_, i) => blk(k, gx + (k === 't' ? i * BU : k === 'h' ? i * 4 : 0), gy + (k === 'o' ? i * BU : k === 'h' ? i * 4 : 0)));
  big.el.remove(); P[k].push(...ten); Sfx.tap(); await bwait(250); await layout(B, P, 600);
}
/** 竖式（画在右边）：第 i 位（0=个位）可以写得数、进位小 1、退位点、高亮 */
function vform(a, b, op, { x = 860, y = 170, cw = 42, rh = 54 } = {}) {
  const g = D.g(0, 0, 'main'), n = Math.max(String(a).length, String(b).length, String(op === '+' ? a + b : op === '×' ? a * b : a).length) + 1;
  const cx = i => x - i * cw, res = {}, car = {};
  digs(a).forEach((d, i) => D.text(g, cx(i), y, d, { s: 38 }));
  digs(b).forEach((d, i) => D.text(g, cx(i), y + rh, d, { s: 38 }));
  D.text(g, cx(n - 1), y + rh, op, { s: 38 });
  D.line(g, cx(n - 1) - 22, y + rh * 1.6, x + 24, y + rh * 1.6, { w: 3 });
  return { g, cx, y, rh, n,
    set(i, d, c = INK.jade) { if (res[i]) res[i].remove(); res[i] = D.text(g, cx(i), y + rh * 2.25, d, { s: 38, c, w: 700 }); },
    carry(i, v = 1) { if (car[i]) car[i].remove(); car[i] = D.text(g, cx(i) + 13, y + rh * 1.36, v, { s: 18, c: INK.red, w: 700 }); },
    dot(i) { D.circ(g, cx(i), y - rh * 0.55, 4, { f: INK.red, s: 'none' }); },
    hl(i) { return D.hl(cx(i) - cw / 2 + 2, y - rh / 2 - 6, cw - 4, rh * 3) } };
}
const hlCol = (B, k) => D.hl(B.X[k] + 4, B.y, B.cw - 8, 420, '#FFE07A55');
async function unhl(...gs) { await Promise.all(gs.filter(Boolean).map(g => g.fade(250))); }
/** 加法竖式：计数块一位一位合起来，满十进一 */
function T_colAdd({ a, b, story, check = false, title }) {
  const S = a + b, A = digs(a), Bd = digs(b), L = Math.max(A.length, Bd.length), cols = S >= 1000 ? ['k', 'h', 't', 'o'] : ['h', 't', 'o'];
  const setup = () => { const sc = {}; sc.B = board(cols); sc.P1 = addNum(sc.B, pile(0), a, true); sc.P2 = addNum(sc.B, pile(1), b, true); sc.P3 = pile(2); sc.V = vform(a, b, '+'); topEq(sc, `${a} + ${b} = ?`); return sc; };
  const steps = [{ say: story || `我们来算 ${a} + ${b}。先用计数块把两个数摆出来：蓝色大方块是"百"，黄色长条是"十"，红色小方块是"一"。`, do: async sc => { await showPile(sc.P1); await showPile(sc.P2); } },
    { say: '列竖式时，相同数位要对齐，从个位加起。为什么从个位开始？因为个位满十，要送到十位去，先算个位才不会乱。', do: async sc => { sc.h1 = hlCol(sc.B, 'o'); sc.h2 = sc.V.hl(0); await bwait(900); await unhl(sc.h1, sc.h2); } }];
  let cin = 0, asked = false;
  for (let i = 0; i < L; i++) {
    const k = KORD[i], x = A[i] || 0, y = Bd[i] || 0, s = x + y + cin, c0 = cin, carry = s >= 10;
    const expr = `${x} + ${y}${c0 ? ' + 1' : ''} = ${s}`;
    const mergeDo = async sc => { const hh = hlCol(sc.B, k), hv = sc.V.hl(i); sc.P3[k].push(...sc.P1[k], ...sc.P2[k]); sc.P1[k] = []; sc.P2[k] = []; await layout(sc.B, sc.P3, 700); await unhl(hh, hv); };
    const exch = async sc => { await merge10(sc.B, sc.P3, k); sc.V.set(i, s % 10); sc.V.carry(i + 1); };
    if (carry && !asked) {
      asked = true;
      steps.push({ say: `${PLACE[i]}：${expr}，合在一起有 ${s} 个${KNAME[k]}。`, do: mergeDo,
        ask: { q: `${s} 个${KNAME[k]}，${PLACE[i]}上应该写几？`, opts: shuffle([s, s % 10, 1]), a: s % 10, hint: `${s} 里面有几个十、几个一？`, ok: `对！${s} 个${KNAME[k]}里，10 个${KNAME[k]}可以换成 1 个${KNAME[nextK(k)]}，剩下 ${s % 10} 个，所以写 ${s % 10}。`, no: `应该写 ${s % 10}。10 个${KNAME[k]}换成 1 个${KNAME[nextK(k)]}送到前一位，只剩 ${s % 10} 个${KNAME[k]}。`, after: exch } });
      steps.push({ say: `这就是"满十进一"：换上来的 1 个${KNAME[nextK(k)]}，在竖式里写成${PLACE[i + 1]}下面的小 1，等会儿别忘了加上。` });
    } else steps.push({ say: `${PLACE[i]}：${expr}，${carry ? `又满十了，10 个${KNAME[k]}换成 1 个${KNAME[nextK(k)]}，写 ${s % 10}，向前一位进 1。` : `不满十，直接写 ${s}。`}`, do: async sc => { await mergeDo(sc); if (carry) await exch(sc); else sc.V.set(i, s); } });
    cin = carry ? 1 : 0;
  }
  if (cin) steps.push({ say: `最后${PLACE[L]}上只有进上来的 1，写 1。`, do: async sc => { await layout(sc.B, sc.P3, 300); sc.V.set(L, 1); } });
  steps.push({ say: `所以 ${a} + ${b} = ${S}。`, do: async sc => topEq(sc, `${a} + ${b} = ${S}`) });
  if (check) steps.push({ say: `算完了，怎么知道对不对？可以交换两个加数再算一遍，${b} + ${a} 也应该得 ${S}；还可以用减法验算：${S} − ${b} = ${a}。养成验算的好习惯！`, do: async sc => { const g = D.g(660, 470, 'top'); D.text(g, 140, 0, `验算：${S} − ${b} = ${a} ✓`, { s: 26, c: INK.jade }); await g.pop(); } });
  const a2 = 100 * ri(1, 5) + 10 * ri(1, 8) + ri(4, 9), b2 = 100 * ri(1, 3) + 10 * ri(0, 8) + ri(10 - a2 % 10, 9);
  return { title: title || `${a} + ${b}：满十进一`, setup, steps, why: '相同数位对齐，从个位加起；哪一位满十，就向前一位进 1。因为 10 个一就是 1 个十，10 个十就是 1 个百。', ask: '为什么个位满十，要向十位进 1？',
    tryit: () => ({ q: `${a2} + ${b2} = ?`, a: a2 + b2, opts: shuffle(uniq([a2 + b2, dAdd(a2, b2), a2 + b2 - 10, a2 + b2 + 10])).slice(0, 4), explain: `个位 ${a2 % 10} + ${b2 % 10} = ${a2 % 10 + b2 % 10}，满十进一，正确答案是 ${a2 + b2}。` }) };
}
/** 拿走几块（飞上去、淡出） */
async function takeAway(P, k, n) { const bs = P[k].splice(P[k].length - n, n); await Promise.all(bs.map((b, i) => b.to({ y: b.y - 70 - (i % 3) * 6, o: 0 }, 650))); bs.forEach(b => b.el.remove()); }
/** 减法竖式：不够减就从前一位退 1，1 个大的换成 10 个小的 */
function T_colSub({ a, b, story, check = true, title }) {
  const R = a - b, A = digs(a), Bd = digs(b), L = A.length, top = A.slice();
  const setup = () => { const sc = {}; sc.B = board(['h', 't', 'o']); sc.P = addNum(sc.B, pile(0), a, true); sc.V = vform(a, b, '−'); topEq(sc, `${a} − ${b} = ?`); return sc; };
  const steps = [{ say: story || `我们来算 ${a} − ${b}。先用计数块摆出 ${a}，等会儿要从里面拿走 ${b}。`, do: async sc => showPile(sc.P) },
    { say: '减法竖式也是相同数位对齐，从个位减起。', do: async sc => { const h1 = hlCol(sc.B, 'o'), h2 = sc.V.hl(0); await bwait(800); await unhl(h1, h2); } }];
  let asked = false;
  for (let i = 0; i < L; i++) {
    const k = KORD[i], y = Bd[i] || 0, x0 = top[i];
    if (x0 < y) {
      let j = i + 1; while (top[j] === 0) j++;
      const chain = []; for (let m = j; m > i; m--) chain.push(m);
      top[j] -= 1; for (let m = j - 1; m > i; m--) top[m] += 9; top[i] += 10;
      const borrow = async sc => { for (const m of chain) { await split10(sc.B, sc.P, KORD[m]); sc.V.dot(m); } };
      const how = j === i + 1 ? `从${PLACE[i + 1]}退 1：1 个${KNAME[KORD[i + 1]]}换成 10 个${KNAME[k]}，现在${PLACE[i]}有 ${top[i]} 个${KNAME[k]}。` :
        `可是${PLACE[i + 1]}是 0，没有${KNAME[KORD[i + 1]]}可以换！只好先从${PLACE[j]}退 1，换成 10 个${KNAME[KORD[j - 1]]}，再从里面拿 1 个换成 10 个${KNAME[k]}。`;
      if (!asked) {
        asked = true;
        steps.push({ say: `${PLACE[i]}：${x0} 个${KNAME[k]}，要拿走 ${y} 个，不够减。`, ask: { q: '不够减，怎么办？', opts: shuffle([`从${PLACE[i + 1]}借 1，换成 10 个${KNAME[k]}`, `倒过来算 ${y} − ${x0}`, '不够减就写 0']), a: `从${PLACE[i + 1]}借 1，换成 10 个${KNAME[k]}`, hint: '想一想：能不能把前一位的 1 个，换成 10 个小的？', ok: '对！这就是"退一当十"。', no: '倒过来减是最常见的错误哦！应该从前一位退 1，1 个换成 10 个。', after: borrow } });
        steps.push({ say: how + '竖式里，在被借走的那一位上面点一个小圆点，提醒自己它少了 1。' });
      } else steps.push({ say: `${PLACE[i]}又不够减了，` + how, do: borrow });
    }
    const d = top[i] - y, last = i === L - 1 && d === 0 && R < 10 ** i;
    steps.push({ say: `${PLACE[i]}：${top[i]}${top[i] !== A[i] ? '' : ''} − ${y} = ${d}${y ? `，拿走 ${y} 个${KNAME[k]}` : ''}${last ? '，最高位是 0，不用写' : `，写 ${d}`}。${top[i] < A[i] && x0 >= y ? `（${PLACE[i]}被借走了 1，只剩 ${top[i]}）` : ''}`, do: async sc => { const hh = hlCol(sc.B, k); if (y) await takeAway(sc.P, k, y); await layout(sc.B, sc.P, 400); if (!last) sc.V.set(i, d); await unhl(hh); } });
  }
  steps.push({ say: `所以 ${a} − ${b} = ${R}。`, do: async sc => topEq(sc, `${a} − ${b} = ${R}`) });
  if (check) steps.push({ say: `验算一下：用差加减数，${R} + ${b} = ${a}，和被减数一样，说明算对了。`, do: async sc => { const g = D.g(660, 470, 'top'); D.text(g, 140, 0, `验算：${R} + ${b} = ${a} ✓`, { s: 26, c: INK.jade }); await g.pop(); } });
  const a2 = 100 * ri(3, 9) + 10 * ri(1, 8) + ri(0, 4), b2 = 100 * ri(1, 2) + 10 * ri(0, 5) + ri(5, 9);
  return { title: title || `${a} − ${b}：退一当十`, setup, steps, why: '相同数位对齐，从个位减起；哪一位不够减，就从前一位退 1，在本位上加 10 再减。前一位被借走了 1，要记得少 1。', ask: '个位不够减时，为什么可以从十位"借"来 10？',
    tryit: () => ({ q: `${a2} − ${b2} = ?`, a: a2 - b2, opts: shuffle(uniq([a2 - b2, dSub(a2, b2), subNoDec(a2, b2), a2 - b2 + 10])).slice(0, 4), explain: `个位 ${a2 % 10} 不够减 ${b2 % 10}，从十位退 1，正确答案是 ${a2 - b2}。` }) };
}
/** 数轴：from..to，返回 px(v) 和点、跳一跳 */
function numLine(from, to, { x0 = 60, x1 = 900, y = 330, every = 5, big = 10 } = {}) {
  const g = D.g(0, 0, 'bg'), px = v => x0 + (v - from) / (to - from) * (x1 - x0);
  D.line(g, x0 - 10, y, x1 + 14, y, { w: 3 });
  for (let v = from; v <= to; v++) { const b = v % big === 0, m = v % every === 0; D.line(g, px(v), y - (b ? 12 : m ? 9 : 5), px(v), y + (b ? 12 : m ? 9 : 5), { w: b ? 2.5 : 1.5, c: b ? INK.ink : '#8a8070' }); if (m) D.text(g, px(v), y + 30, v, { s: b ? 22 : 17, c: b ? INK.ink : '#8a8070' }); }
  const frog = D.g(px(from), y - 22, 'top', 0); D.text(frog, 0, 0, '🐸', { s: 30 });
  return { g, px, y, frog,
    mark(v, c = INK.red) { const m = D.g(px(v), y, 'main'); D.circ(m, 0, 0, 7, { f: c, s: '#fff', sw: 2 }); return m; },
    async hop(a, b, label, c = INK.red, h) { const A = D.arc(D.g(0, 0, 'main'), px(a), y - 8, px(b), y - 8, { c, h }); await Promise.all([D.draw(A.p, 520), this.frog.to({ x: px(b), o: 1 }, 520)]); D.text(A.p.parentNode, A.mx, A.my - 12, label, { s: 20, c, w: 700 }); }
  };
}
/** 口算：先算整十，再算一位数（数轴上跳一跳）；最后对比另一种想法 */
function T_mental({ a, b, op = '+', story, title }) {
  const t = Math.floor(b / 10) * 10, o = b % 10, m = op === '+' ? a + t : a - t, r = op === '+' ? a + b : a - b;
  const lo = Math.floor(Math.min(a, r) / 10) * 10 - (op === '+' ? 0 : 0), hi = Math.ceil(Math.max(a, r) / 10) * 10 + (Math.max(a, r) % 10 === 0 ? 5 : 0);
  const word = op === '+' ? '加' : '减', sym = op === '+' ? '+' : '−';
  const setup = () => { const sc = {}; sc.N = numLine(lo, hi); topEq(sc, `${a} ${sym} ${b} = ?`); return sc; };
  const steps = [{ say: story || `${a} ${sym} ${b}，不用列竖式，在心里就能算。我们请小青蛙在数轴上跳一跳。`, do: async sc => { sc.N.mark(a); sc.N.frog.x = sc.N.px(a); sc.N.frog.ap(); await sc.N.frog.to({ o: 1 }, 300); } },
    { say: `把 ${b} 拆成 ${t} 和 ${o}。先${word}整十：${a} ${sym} ${t}，一次跳 10，跳 ${t / 10} 次。`, ask: t ? { q: `${a} ${sym} ${t} 等于多少？`, opts: shuffle(uniq([m, m + (op === '+' ? 1 : -1) * 10, op === '+' ? a + t / 10 : a - t / 10])), a: m, hint: `${a} 里有 ${Math.floor(a / 10)} 个十，${word}上 ${t / 10} 个十……`, ok: `对，${a} ${sym} ${t} = ${m}。`, no: `是 ${m}。整十${word}整十，就是几个十${word}几个十。`, after: async sc => { let v = a; for (let i = 0; i < t / 10; i++) { const w = op === '+' ? v + 10 : v - 10; await sc.N.hop(v, w, `${sym}10`, INK.sky, 34); v = w; } } } : null },
    { say: `再${word}一位数：${m} ${sym} ${o} = ${r}。`, do: async sc => { if (o) await sc.N.hop(m, r, `${sym}${o}`, INK.red, 24); sc.N.mark(r, INK.jade); } },
    { say: `所以 ${a} ${sym} ${b} = ${r}。`, do: async sc => topEq(sc, `${a} ${sym} ${b} = ${r}`) },
    { say: op === '+' ? `还可以这样想：${a - a % 10} + ${t} = ${a - a % 10 + t}，${a % 10} + ${o} = ${a % 10 + o}，再合起来是 ${r}。你喜欢哪一种？` : `还可以这样想：${a} − ${t + 10} = ${a - t - 10}，多减了 ${10 - o}，再加回来，${a - t - 10} + ${10 - o} = ${r}。你喜欢哪一种？`,
      do: async sc => { const g = D.g(480, 450, 'top'); D.text(g, 0, 0, op === '+' ? `${a - a % 10} + ${t} = ${a - a % 10 + t}，${a % 10} + ${o} = ${a % 10 + o}，${a - a % 10 + t} + ${a % 10 + o} = ${r}` : `${a} − ${t + 10} = ${a - t - 10}，${a - t - 10} + ${10 - o} = ${r}`, { s: 26, c: INK.plum }); await g.pop(); } }];
  const a2 = ri(23, 58), b2 = ri(12, 39);
  return { title: title || `${a} ${sym} ${b}：口算`, setup, steps: steps.map(s => s.ask === null ? (delete s.ask, s) : s), why: `${word}一个两位数，可以先${word}整十，再${word}一位数。把难的拆成两步容易的，这是很有用的数学方法。`, ask: `你是怎么口算 ${a} ${sym} ${b} 的？`,
    tryit: () => op === '+' ? { q: `${a2} + ${b2} = ?`, a: a2 + b2, explain: `${a2} + ${b2 - b2 % 10} = ${a2 + b2 - b2 % 10}，再加 ${b2 % 10}。` } : { q: `${a2 + b2} − ${b2} = ?`, a: a2, explain: `${a2 + b2} − ${b2 - b2 % 10} = ${a2 + b2 % 10}，再减 ${b2 % 10}。` } };
}
/** 一枚"10"或"100"的圆片 */
function tok(v, x, y, o = 1) { const g = D.g(x, y, 'main', o), c = v >= 100 ? INK.sky : v >= 10 ? INK.gold : INK.red; D.circ(g, 0, 0, v >= 100 ? 26 : v >= 10 ? 21 : 15, { f: c, s: '#fff', sw: 3 }); D.text(g, 0, 1, v, { s: v >= 100 ? 18 : v >= 10 ? 17 : 16, c: '#fff', w: 700 }); g.v = v; return g; }
/** 整十、整百数的乘除（看成几个十、几个百）；66÷3 这样的先分十再分一 */
function T_tens({ a, b, op, story, title }) {
  const u = op === '×' ? (a % 100 === 0 ? 100 : 10) : (a % 100 === 0 && a / 100 >= b ? 100 : 10), R = op === '×' ? a * b : a / b;
  const nT = Math.floor(a / u) % (u === 100 ? 10 : 1000), nO = op === '÷' ? a % u : 0, U = u === 100 ? '百' : '十';
  const SP = Math.min(56, 680 / Math.max(1, nT + nO)), RH = Math.min(70, 340 / Math.max(1, b));
  const setup = () => { const sc = { t: [] }; topEq(sc, `${a} ${op} ${b} = ?`); return sc; };
  const steps = [{ say: story || `${a} ${op} ${b}。${a} 是 ${nT} 个${U}${nO ? `和 ${nO} 个一` : ''}，用圆片摆出来。`, do: async sc => { for (let i = 0; i < nT; i++) { const t = tok(u, 150 + i * SP, 130, 0); sc.t.push(t); t.to({ o: 1 }, 260); await bwait(70); } for (let i = 0; i < nO; i++) { const t = tok(1, 150 + (nT + i) * SP + 20, 130, 0); sc.t.push(t); t.to({ o: 1 }, 260); await bwait(70); } } }];
  if (op === '×') {
    steps.push({ say: `${op} ${b}，就是有 ${b} 个这样的 ${a}。`, do: async sc => { for (let r = 1; r < b; r++) { for (let i = 0; i < nT; i++) { const t = tok(u, 150 + i * SP, 130 + r * RH, 0); sc.t.push(t); t.to({ o: 1 }, 220); } await bwait(220); } } });
    steps.push({ say: `一共有 ${nT} × ${b} = ${nT * b} 个${U}。`, ask: { q: `${nT * b} 个${U}是多少？`, opts: shuffle(uniq([R, nT * b, R * 10])), a: R, ok: `对！${nT * b} 个${U}就是 ${R}。`, no: `${nT * b} 个${U}是 ${R}。` } });
    steps.push({ say: `所以 ${a} × ${b} = ${R}。算的时候，先算 ${nT} × ${b} = ${nT * b}，再看是几个${U}，在后面添上 ${u === 100 ? '两' : '一'}个 0。`, do: async sc => topEq(sc, `${a} × ${b} = ${R}`) });
  } else {
    const per = Math.floor(nT / b), left = nT % b, X = i => 120 + i * (720 / b) + (720 / b) / 2;
    steps.push({ say: `平均分成 ${b} 份，先分${U}：${nT} 个${U}，每份 ${per} 个${U}${left ? `，还剩 ${left} 个${U}` : ''}。`, do: async sc => { for (let p = 0; p < b; p++) { const r = D.g(X(p) - 70, 250, 'bg'); D.rect(r, 0, 0, 140, 230, { f: '#FFF8E6', s: '#E3D9C3', r: 18, dash: '6 6' }); } let k = 0; for (let j = 0; j < per; j++) for (let p = 0; p < b; p++) { const t = sc.t[k++]; await t.to({ x: X(p), y: 290 + j * 52 }, 380); } } });
    if (left) steps.push({ say: `剩下的 ${left} 个${U}，换成 ${left * 10} 个${u === 100 ? '十' : '一'}，再接着分。`, do: async () => { } });
    if (nO) steps.push({ say: `再分一：${nO} 个一，每份 ${nO / b} 个。`, do: async sc => { let k = nT; for (let j = 0; j < nO / b; j++) for (let p = 0; p < b; p++) { const t = sc.t[k++]; if (t) await t.to({ x: X(p) + 40, y: 290 + j * 40 }, 380); } } });
    steps.push({ say: `每份是 ${per} 个${U}${nO ? `和 ${nO / b} 个一` : ''}，就是 ${R}。所以 ${a} ÷ ${b} = ${R}。`, do: async sc => topEq(sc, `${a} ÷ ${b} = ${R}`) });
  }
  const a2 = ri(2, 4) * 10 * (op === '×' ? 1 : 3), b2 = op === '×' ? ri(2, 4) : 3;
  return { title: title || `${a} ${op} ${b}：看成几个${U}`, setup, steps, why: `整十、整百的数${op === '×' ? '乘' : '除以'}一位数，可以看成几个十、几个百来算，再添上 0。`, ask: `${a} ${op} ${b} 为什么可以先算 ${nT} ${op} ${b}？`,
    tryit: () => ({ q: `${a2} ${op} ${b2} = ?`, a: op === '×' ? a2 * b2 : a2 / b2, explain: `看成 ${a2 / 10} 个十来算。` }) };
}
/** 几百几十加减几百几十：看成几个十 */
function T_tensAdd({ a, b, op = '+', story, title }) {
  const sym = op === '+' ? '+' : '−', r = op === '+' ? a + b : a - b, A = a / 10, B2 = b / 10, R = r / 10;
  const setup = () => { const sc = {}; topEq(sc, `${a} ${sym} ${b} = ?`); return sc; };
  const big = (sc, x, y, n, zeroC) => { const g = D.g(x, y, 'main', 0); D.text(g, 0, 0, String(n).slice(0, -1), { s: 64, w: 700, a: 'end' }); D.text(g, 4, 0, '0', { s: 64, w: 700, a: 'start', c: zeroC }); g.pop(); return g; };
  const steps = [{ say: story || `${a} ${sym} ${b}。数比较大，我们换个看法。`, do: async sc => { sc.g1 = big(sc, 300, 170, a); sc.g2 = big(sc, 660, 170, b); D.text(D.g(0, 0, 'main'), 480, 170, sym, { s: 56 }); await bwait(400); } },
    { say: `${a} 是 ${A} 个十，${b} 是 ${B2} 个十。把后面的 0 先遮起来。`, do: async sc => { sc.g1.el.remove(); sc.g2.el.remove(); big(sc, 300, 170, a, '#ddd'); big(sc, 660, 170, b, '#ddd'); const g = D.g(0, 0, 'main'); D.text(g, 270, 240, `${A} 个十`, { s: 26, c: INK.gold, w: 700 }); D.text(g, 630, 240, `${B2} 个十`, { s: 26, c: INK.gold, w: 700 }); } },
    { say: `${A} 个十 ${op === '+' ? '加' : '减'} ${B2} 个十，是 ${R} 个十。`, ask: { q: `${A} ${sym} ${B2} 等于多少？`, opts: shuffle([R, ...shuffle([R + 1, R - 1, R + 10]).slice(0, 2)]), a: R, ok: `对，${A} ${sym} ${B2} = ${R}。`, no: `是 ${R}。` } },
    { say: `${R} 个十，就是 ${r}。所以 ${a} ${sym} ${b} = ${r}。`, do: async sc => { const g = D.g(480, 360, 'main', 0); D.text(g, 0, 0, `${A} ${sym} ${B2} = ${R}　→　${a} ${sym} ${b} = ${r}`, { s: 40, w: 700, c: INK.jade }); await g.pop(); topEq(sc, `${a} ${sym} ${b} = ${r}`); } }];
  return { title: title || `${a} ${sym} ${b}：看成几个十`, setup, steps, why: '几百几十加减几百几十，可以看成几个十加减几个十。相同数位上的数才能直接相加减。', ask: `${a} ${sym} ${b} 为什么能看成 ${A} ${sym} ${B2}？` };
}
/** 估算：把数看成接近的整十、整百数；items: [{n, r}]，最后和 target 比 */
function T_est({ title, story, items, approxExpr, approx, target, tlabel = '', verdict, exactExpr, exact, after, why }) {
  const setup = () => { const sc = {}; topEq(sc, title, 40, 30); return sc; };
  const steps = [{ say: story }];
  items.forEach((it, idx) => {
    const unit = it.r % 100 === 0 && Math.abs(it.n - it.r) > 10 ? 100 : 10, lo = Math.floor(it.n / unit) * unit, hi = lo + unit, y = 120 + idx * 82;
    steps.push({ say: it.say || `${it.n} 接近 ${it.r}。`, do: async sc => { const g = D.g(0, 0, 'main'), px = v => 90 + (v - lo) / unit * 330; D.line(g, 80, y, 430, y, { w: 2.5 }); [lo, hi].forEach(v => { D.line(g, px(v), y - 10, px(v), y + 10, { w: 2.5 }); D.text(g, px(v), y + 26, v, { s: 18 }); }); D.circ(g, px(it.n), y, 7, { f: INK.red, s: '#fff', sw: 2 }); D.text(g, px(it.n), y - 22, it.n, { s: 20, c: INK.red, w: 700 }); const A = D.arc(g, px(it.n), y - 8, px(it.r), y - 8, { c: INK.sky, h: 24 }); await D.draw(A.p, 500); D.text(g, 470, y, `${it.n} ≈ ${it.r}`, { s: 28, w: 700, a: 'start', c: INK.sky }); } });
  });
  steps.push({ say: `${approxExpr} = ${approx}。`, do: async sc => { const g = D.g(480, 120 + items.length * 82 + 10, 'main', 0); D.text(g, 0, 0, `${approxExpr} = ${approx}`, { s: 36, w: 700, c: INK.plum }); await g.pop(); } });
  if (target !== undefined) steps.push({ say: verdict, do: async sc => { const y = 120 + items.length * 82 + 80, m = Math.max(approx, target), W = 560, g = D.g(0, 0, 'main'); const b1 = D.rect(g, 200, y, 1, 26, { f: INK.plum, s: 'none', r: 6 }), b2 = D.rect(g, 200, y + 40, 1, 26, { f: INK.jade, s: 'none', r: 6 });
    D.text(g, 190, y + 13, '估算', { s: 20, a: 'end' }); D.text(g, 190, y + 53, tlabel || '要比较的', { s: 20, a: 'end' }); const o = { w1: 1, w2: 1 }; await tween(o, { w1: approx / m * W, w2: target / m * W }, 700, 'out', () => { b1.setAttribute('width', o.w1); b2.setAttribute('width', o.w2); }); D.text(g, 210 + o.w1, y + 13, approx, { s: 20, a: 'start' }); D.text(g, 210 + o.w2, y + 53, target, { s: 20, a: 'start' }); } });
  if (exactExpr) steps.push({ say: `精确算一算：${exactExpr} = ${exact}。${after || ''}`, do: async sc => { const g = D.g(480, 500, 'top', 0); D.text(g, 0, 0, `精确：${exactExpr} = ${exact}`, { s: 26, c: INK.ink }); await g.pop(); } });
  return { title, setup, steps, why: why || '不需要精确结果时，可以把数看成接近的整十、整百数来估一估；估算还能帮我们检查答案靠不靠谱。', ask: '什么时候用估算，什么时候要精确计算？' };
}
/** 点子图：rows 行 cols 列；splitCol 列以前用 c1，后面用 c2 */
function dotsArr(par, x, y, rows, cols, { gap = 15, r = 5, splitCol = 0, splitRow = 0, c1 = INK.sky, c2 = INK.gold, c3 = INK.plum, c4 = INK.red } = {}) {
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const top = splitRow && i < splitRow, left = splitCol && j < splitCol; D.circ(par, x + j * gap + (splitCol && j >= splitCol ? 8 : 0), y + i * gap + (splitRow && i >= splitRow ? 8 : 0), r, { f: splitRow ? (top ? (left ? c1 : c2) : (left ? c3 : c4)) : (left || !splitCol ? c1 : c2), s: 'none' }); }
}
/** 多位数乘一位数：点子图（或拆成几个百、几个十、几个一）讲道理，再一位一位写竖式 */
function T_mul1({ a, k, story, title, est }) {
  const R = a * k, A = digs(a), L = A.length, small = a <= 29 && a * k <= 150, t = Math.floor(a / 10) * 10, o = a % 10;
  if (a % 10 === 0 && a >= 100) {
    const s = a / 10, z = String(a).length - String(s).length;
    return { title: title || `${a} × ${k}：末尾有 0`, setup: () => { const sc = {}; topEq(sc, `${a} × ${k} = ?`); return sc; },
      steps: [{ say: story || `${a} × ${k}。${a} 末尾有 0，可以先不看这个 0。` },
        { say: `先算 ${s} × ${k} = ${s * k}。`, do: async () => { const g = D.g(480, 200, 'main', 0); D.text(g, 0, 0, `${s} × ${k} = ${s * k}`, { s: 48, w: 700 }); await g.pop(); } },
        { say: `${a} 是 ${s} 个十，${s} 个十乘 ${k} 是 ${s * k} 个十，所以在 ${s * k} 后面添上 ${z} 个 0，得 ${R}。`, do: async sc => { const g = D.g(480, 300, 'main', 0); D.text(g, 0, 0, `${s * k} 个十 = ${R}`, { s: 48, w: 700, c: INK.jade }); await g.pop(); topEq(sc, `${a} × ${k} = ${R}`); } }],
      why: '因数末尾有 0 的乘法，可以先把 0 前面的数相乘，再看因数末尾一共有几个 0，就在积的末尾添上几个 0。' };
  }
  const setup = () => { const sc = {}; topEq(sc, `${a} × ${k} = ?`); sc.V = vform(a, k, '×', { x: 880, y: 190 }); return sc; };
  const steps = [{ say: story || `${a} × ${k}，就是 ${k} 个 ${a} 是多少。`, do: async sc => { const g = D.g(0, 0, 'main', 0); if (small) dotsArr(g, 60, 120, k, a); else D.text(g, 330, 160, `${a} = ${A.map((d, i) => d * 10 ** i).reverse().filter((v, i, arr) => v || arr.length === 1).join(' + ')}`, { s: 36, w: 700 }); await g.to({ o: 1 }, 500); sc.pic = g; } }];
  if (est) steps.push({ say: est, do: async () => { const g = D.g(330, small ? 320 : 230, 'main', 0); D.text(g, 0, 0, `${t} × ${k} = ${t * k}　${t + 10} × ${k} = ${(t + 10) * k}`, { s: 28, c: INK.plum }); await g.pop(); } });
  if (small) steps.push({ say: `把 ${a} 拆成 ${t} 和 ${o}：蓝色是 ${t} × ${k} = ${t * k}，黄色是 ${o} × ${k} = ${o * k}，合起来 ${t * k} + ${o * k} = ${R}。`, do: async sc => { sc.pic.el.remove(); const g = D.g(0, 0, 'main'); dotsArr(g, 60, 120, k, a, { splitCol: t }); D.text(g, 60 + (t * 15) / 2, 135 + k * 15, `${t} × ${k} = ${t * k}`, { s: 24, c: INK.sky, w: 700 }); D.text(g, 68 + t * 15 + (o * 15) / 2, 135 + k * 15 + 34, `${o} × ${k} = ${o * k}`, { s: 24, c: '#b98315', w: 700 }); } });
  else steps.push({ say: `每一部分都乘 ${k}：${A.map((d, i) => `${d * 10 ** i} × ${k} = ${d * 10 ** i * k}`).reverse().join('，')}，合起来是 ${R}。`, do: async () => { const g = D.g(330, 240, 'main', 0); A.map((d, i) => `${d * 10 ** i} × ${k} = ${d * 10 ** i * k}`).reverse().forEach((t2, i) => D.text(g, 0, i * 40, t2, { s: 28, c: i % 2 ? INK.sky : INK.plum })); await g.pop(); } });
  let c = 0, asked = false;
  for (let i = 0; i < L; i++) {
    const p = A[i] * k + c, lastD = i === L - 1, w = lastD ? p : p % 10, c0 = c, nc = lastD ? 0 : Math.floor(p / 10);
    const say = `${i ? `再用 ${k} 乘${PLACE[i]}上的 ${A[i]}` : `竖式从个位乘起：${A[i]} × ${k}`} = ${A[i] * k}${c0 ? `，再加上进上来的 ${c0}，是 ${p}` : ''}${lastD ? `，写 ${p}` : nc ? `，${PLACE[i]}写 ${w}，向${PLACE[i + 1]}进 ${nc}` : `，写 ${w}`}。${A[i] === 0 ? `（0 乘任何数都得 0，别忘了加进位！）` : ''}`;
    const act = async sc => { const hv = sc.V.hl(i); await bwait(300); if (lastD) digs(p).forEach((d, j) => sc.V.set(i + j, d)); else { sc.V.set(i, w); if (nc) sc.V.carry(i + 1, nc); } await bwait(300); await unhl(hv); };
    if (c0 && !asked) { asked = true; steps.push({ say: `${PLACE[i]}：${A[i]} × ${k} = ${A[i] * k}。`, ask: { q: `个位进上来 ${c0}，${PLACE[i]}上应该写几？`, opts: shuffle(uniq([w, A[i] * k % (lastD ? 1000 : 10), c0])), a: w, hint: '乘完以后，要加上进上来的数。', ok: `对！${A[i]} × ${k} = ${A[i] * k}，再加上进上来的 ${c0}，是 ${p}。`, no: `要加上进上来的 ${c0}：${A[i] * k} + ${c0} = ${p}。忘加进位是最常见的错误！`, after: act } }); }
    else steps.push({ say, do: act });
    c = nc;
  }
  steps.push({ say: `所以 ${a} × ${k} = ${R}。`, do: async sc => topEq(sc, `${a} × ${k} = ${R}`) });
  const a2 = ri(13, 49), k2 = ri(3, 7);
  return { title: title || `${a} × ${k}：乘法竖式`, setup, steps, why: '用一位数依次去乘多位数的每一位，从个位乘起；哪一位上乘得的积满几十，就向前一位进几，前一位乘完要加上进上来的数。', ask: '乘法竖式里，为什么乘完要加上进上来的数？',
    tryit: () => ({ q: `${a2} × ${k2} = ?`, a: a2 * k2, opts: shuffle(uniq([a2 * k2, mulNoC(a2, k2), a2 * k2 + 10, a2 * k2 - 10])).slice(0, 4), explain: `${a2 % 10} × ${k2} = ${a2 % 10 * k2}，要进位，正确答案是 ${a2 * k2}。` }) };
}
/** 两位数乘两位数：拆成"几个 a"和"几十个 a"，两次的积相加；第二次的积末位写在十位 */
function T_mul2({ a, b, story, title, est }) {
  const R = a * b, b1 = b % 10, b10 = b - b1, p1 = a * b1, p2 = a * b10, useDots = a * b <= 230;
  const X = 900, CW = 38, Y = 130, RH = 50, put = (g, v, row, c = INK.ink, shift = 0) => digs(v).forEach((d, i) => D.text(g, X - (i + shift) * CW, Y + row * RH, d, { s: 34, c, w: row > 1 ? 700 : 400 }));
  const setup = () => { const sc = {}; topEq(sc, `${a} × ${b} = ?`); const g = sc.vg = D.g(0, 0, 'main'); put(g, a, 0); put(g, b, 1); D.text(g, X - 4 * CW, Y + RH, '×', { s: 34 }); D.line(g, X - 4.6 * CW, Y + RH * 1.55, X + 22, Y + RH * 1.55, { w: 3 });
    const s = useDots ? 14 : Math.min(400 / a, 330 / b), px = 40, py = 100; sc.pic = D.g(0, 0, 'main');
    if (useDots) dotsArr(sc.pic, px, py, b, a, { gap: s, r: 4.5, c1: '#c9c2b4', c2: '#c9c2b4' }); else { D.rect(sc.pic, px, py, a * s, b * s, { f: '#EEE7DA', s: INK.ink, sw: 2, r: 4 }); D.text(sc.pic, px + a * s / 2, py - 16, `${a}`, { s: 22 }); D.text(sc.pic, px - 18, py + b * s / 2, `${b}`, { s: 22 }); }
    sc.s = s; sc.px = px; sc.py = py; return sc; };
  const region = (sc, top, c, label) => { const s = sc.s, y0 = sc.py + (top ? 0 : b10 * s) + (useDots ? -s / 2 : 0), h = (top ? b10 : b1) * s; const g = D.g(0, 0, 'hl', 0); D.rect(g, sc.px - (useDots ? s / 2 : 0), y0, a * s, h, { f: c, s: 'none', r: 6, o: 0.45 }); D.text(D.g(0, 0, 'top'), sc.px + a * s + 12, y0 + h / 2, label, { s: 22, w: 700, a: 'start', c }); return g.to({ o: 1 }, 400); };
  const steps = [{ say: story || `${a} × ${b}，就是 ${b} 个 ${a}。${useDots ? `用点子图表示：每行 ${a} 个，有 ${b} 行。` : `画一个长方形：长 ${a}，宽 ${b}，面积就是 ${a} × ${b}。`}` },
    { say: `${b} 可以拆成 ${b1} 和 ${b10}。先算 ${b1} 个 ${a}：${a} × ${b1} = ${p1}。竖式里先用个位上的 ${b1} 去乘。`, do: async sc => { await region(sc, false, INK.gold, `${a}×${b1}=${p1}`); put(sc.vg, p1, 2, '#b98315'); } },
    { say: `再算 ${b10} 个 ${a}：${a} × ${b10} = ${p2}。竖式里用十位上的 ${b10 / 10} 去乘，得 ${p2 / 10}。`, do: async sc => region(sc, true, INK.sky, `${a}×${b10}=${p2}`),
      ask: { q: `这个 ${p2 / 10} 的末位，要写在哪一位上？`, opts: shuffle(['十位', '个位', '百位']), a: '十位', hint: `想一想：${b10 / 10} 在十位上，表示 ${b10 / 10} 个十。`, ok: `对！它是 ${p2 / 10} 个十，也就是 ${p2}，所以末位和十位对齐，个位上的 0 可以不写。`, no: `要写在十位上：它表示 ${p2 / 10} 个十，就是 ${p2}。`, after: async sc => put(sc.vg, p2 / 10, 3, INK.sky, 1) } },
    { say: `最后把两次乘得的积加起来：${p1} + ${p2} = ${R}。`, do: async sc => { D.line(sc.vg, X - 4.6 * CW, Y + RH * 3.55, X + 22, Y + RH * 3.55, { w: 3 }); put(sc.vg, R, 4, INK.jade); topEq(sc, `${a} × ${b} = ${R}`); } }];
  if (est) { const ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10; steps.push({ say: `估一估来检查：${a} ≈ ${ra}，${b} ≈ ${rb}，${ra} × ${rb} = ${ra * rb}。${R} 和 ${ra * rb} 很接近，说明算得对。如果第二次的积没有对齐，只会得到 ${p1 + p2 / 10}，差得太远了！`, do: async () => { const g = D.g(480, 505, 'top', 0); D.text(g, 0, 0, `估算：${ra} × ${rb} = ${ra * rb}，${R} ≈ ${ra * rb} ✓`, { s: 24, c: INK.plum }); await g.pop(); } }); }
  const a2 = ri(13, 29), b2 = ri(12, 19);
  return { title: title || `${a} × ${b}：两位数乘两位数`, setup, steps, why: '先用第二个因数个位上的数去乘，再用十位上的数去乘，得数的末位和十位对齐，最后把两次乘得的积加起来。', ask: '第二次乘得的积，为什么末位要和十位对齐？',
    tryit: () => ({ q: `${a2} × ${b2} = ?`, a: a2 * b2, opts: shuffle(uniq([a2 * b2, a2 * (b2 % 10) + a2 * Math.floor(b2 / 10), a2 * b2 + 10, a2 * b2 - a2])).slice(0, 4), explain: `${a2} × ${b2 % 10} = ${a2 * (b2 % 10)}，${a2} × ${b2 - b2 % 10} = ${a2 * (b2 - b2 % 10)}，合起来 ${a2 * b2}。` }) };
}
/** 除法竖式（右边）：wr(数, 末位所在列, 行)；第 0 行是商，第 1 行是被除数 */
function ldiv(n, d, { X0 = 760, Y0 = 92, cw = 36, rh = 40 } = {}) {
  const g = D.g(0, 0, 'main'), N = String(n).split(''), L = N.length, ry = r => Y0 + r * rh;
  N.forEach((c, i) => D.text(g, X0 + i * cw, ry(1), c, { s: 32 }));
  D.text(g, X0 - 62, ry(1), d, { s: 32 });
  D.path(g, `M${X0 - 30} ${ry(0) + rh / 2} q14 ${rh / 2} 0 ${rh}`, { w: 2.5 }); D.line(g, X0 - 30, ry(0) + rh / 2, X0 + (L - 1) * cw + cw / 2 + 6, ry(0) + rh / 2, { w: 2.5 });
  return { g, ry, X0, cw,
    wr(v, end, row, c = INK.ink, w = 400) { return String(v).split('').reverse().map((dg, j) => D.text(g, X0 + (end - j) * cw, ry(row), dg, { s: 32, c, w })); },
    under(end, len, row) { return D.line(g, X0 + (end - len + 1) * cw - cw / 2 - 2, ry(row) + rh / 2 + 1, X0 + end * cw + cw / 2 + 2, ry(row) + rh / 2 + 1, { w: 2 }); },
    hl(c0, c1, row) { return D.hl(X0 + c0 * cw - cw / 2, ry(row) - rh / 2, (c1 - c0 + 1) * cw, rh); } };
}
/** d 个盘子（平均分用） */
function plates(d) {
  const two = d > 4, per = two ? Math.ceil(d / 2) : d, w = Math.min(190, 600 / per - 12), h = two ? 130 : 270, sc = two ? 0.48 : 0.72, P = [];
  for (let i = 0; i < d; i++) { const row = two ? Math.floor(i / per) : 0, col = two ? i % per : i, x = 30 + col * (600 / per) + (600 / per - w) / 2, y = 236 + row * (h + 12); const g = D.g(0, 0, 'bg'); D.rect(g, x, y, w, h, { f: '#FFF8E6', s: '#E3D9C3', r: 16, dash: '7 6' }); D.text(g, x + w / 2, y + h - 14, `第 ${i + 1} 份`, { s: 15, c: '#a39a8a' }); P.push({ x, y, w, h, sc, n: { h: 0, t: 0, o: 0 } }); }
  return P;
}
/** 盘子里第 j 块（某一种）放哪儿 */
function inPlate(pl, k, j) { const s = pl.sc; if (k === 'h') return [pl.x + 8 + j * 12 * s, pl.y + 8]; if (k === 't') return [pl.x + 8 + j * 12 * s, pl.y + 8 + 88 * s]; return [pl.x + 8 + (j % 5) * 10 * s * 1.3, pl.y + 10 + 178 * s + Math.floor(j / 5) * 10 * s * 1.3]; }
/** 除数是一位数的除法：计数块平均分到盘子里（先分大的），同时一步一步写除法竖式 */
function T_div({ n, d, story, title, what = '个' }) {
  const q = Math.floor(n / d), r = n % d, N = String(n).split('').map(Number), L = N.length, kindOf = i => KORD[L - 1 - i], plan = [];
  let cur = 0, started = false;
  for (let i = 0; i < L; i++) { cur = cur * 10 + N[i]; if (!started && cur < d && i < L - 1) { plan.push({ t: 'skip', i, cur }); continue; } const qd = Math.floor(cur / d); plan.push({ t: 'div', i, cur, qd, prod: qd * d, rem: cur - qd * d, first: !started }); started = true; cur -= qd * d; }
  const cols = KORD.slice(0, L).reverse();
  const setup = () => { const sc = {}; topEq(sc, `${n} ÷ ${d} = ?`); sc.B = board(cols, { x: 24, y: 62, w: 600, h: 160 }); sc.P = addNum(sc.B, pile(0), n, true); sc.PL = plates(d); sc.LD = ldiv(n, d); sc.row = 1; sc.part = null; return sc; };
  const share = async (sc, k, each) => { const bs = sc.P[k].splice(0, each * d); for (let j = 0; j < each; j++) for (let p = 0; p < d; p++) { const b = bs[j * d + p], pl = sc.PL[p], [x, y] = inPlate(pl, k, pl.n[k]++); b.to({ x, y, s: pl.sc }, 520); await bwait(each * d > 12 ? 60 : 140); } await bwait(520); await layout(sc.B, sc.P, 300); };
  const steps = [{ say: story || `${n} ÷ ${d}，就是把 ${n} 平均分成 ${d} 份。先用计数块摆出 ${n}，从最大的开始分。`, do: async sc => showPile(sc.P) }];
  let asked = false;
  for (const s of plan) {
    const k = kindOf(s.i), K = KNAME[k], low = KNAME[KORD[L - 2 - s.i]] || '';
    if (s.t === 'skip') { steps.push({ say: `${PLACE[L - 1 - s.i]}上只有 ${s.cur} 个${K}，不够每份分 1 个${K}，商不够 1。把它们换成 ${s.cur * 10} 个${low}，和后面一位合起来分。竖式里就要看前两位。`, do: async sc => { const hl = sc.LD.hl(0, s.i, 1); for (let j = 0; j < s.cur; j++) await split10(sc.B, sc.P, k); await unhl(hl); } }); continue; }
    const sayDiv = `${PLACE[L - 1 - s.i]}：${s.cur} 个${K}平均分成 ${d} 份，每份 ${s.qd} 个${K}${s.rem ? `，还剩 ${s.rem} 个${K}` : ''}。`;
    const act = async sc => {
      if (s.qd) await share(sc, k, s.qd);
      sc.LD.wr(s.qd, s.i, 0, INK.jade, 700);
      if (s.qd || s.first) { sc.LD.wr(s.prod, s.i, sc.row + 1); sc.LD.under(s.i, String(s.prod).length, sc.row + 1); sc.row += 2; if (sc.part) sc.part.forEach(e => e.remove()); sc.part = sc.LD.wr(s.i < L - 1 ? s.rem * 10 + N[s.i + 1] : s.rem, s.i < L - 1 ? s.i + 1 : s.i, sc.row); }
      else if (s.i < L - 1) { if (sc.part) sc.part.forEach(e => e.remove()); sc.part = sc.LD.wr(s.cur * 10 + N[s.i + 1], s.i + 1, sc.row); }
      if (s.rem && s.i < L - 1) for (let j = 0; j < s.rem; j++) await split10(sc.B, sc.P, k);
    };
    const tail = s.i < L - 1 ? (s.rem ? `剩下的 ${s.rem} 个${K}换成 ${s.rem * 10} 个${low}，和原来的 ${N[s.i + 1]} 个${low}合起来，是 ${s.rem * 10 + N[s.i + 1]} 个${low}。` : '') : s.rem ? `最后剩下 ${s.rem}，不够再分了，这就是余数。` : '';
    if (!s.qd && !s.first) { steps.push({ say: `${PLACE[L - 1 - s.i]}上 ${s.cur} 个${K}，不够每份分 1 个，商 0。${s.i === L - 1 && s.cur ? '' : '这个 0 是用来占位的，一定要写上！'}${tail}`, do: act }); continue; }
    if (!asked && s.qd) { asked = true; steps.push({ say: sayDiv, ask: { q: `商 ${s.qd} 应该写在哪一位的上面？`, opts: shuffle(uniq([PLACE[L - 1 - s.i], PLACE[L - 1 - s.i + 1] || '千位', PLACE[0]])), a: PLACE[L - 1 - s.i], hint: `我们刚才分的是"${K}"……`, ok: `对！分的是${K}，商就写在${PLACE[L - 1 - s.i]}上面。除到哪一位，商就写在哪一位上面。`, no: `写在${PLACE[L - 1 - s.i]}上面：除到哪一位，商就写在哪一位上面。`, after: act } }); if (tail) steps.push({ say: tail }); }
    else steps.push({ say: sayDiv + tail, do: act });
  }
  steps.push({ say: `每份 ${q}${r ? `，还剩 ${r}` : ''}。所以 ${n} ÷ ${d} = ${q}${r ? ` …… ${r}` : ''}。${r ? `余数 ${r} 比除数 ${d} 小，对了。` : ''}`, do: async sc => topEq(sc, `${n} ÷ ${d} = ${q}${r ? ' …… ' + r : ''}`) });
  steps.push({ say: `验算：${r ? `商乘除数再加余数，${q} × ${d} + ${r} = ${n}` : `商乘除数，${q} × ${d} = ${n}`}，和被除数一样，说明算对了。`, do: async () => { const g = D.g(480, 515, 'top', 0); D.text(g, 0, 0, `验算：${q} × ${d}${r ? ' + ' + r : ''} = ${n} ✓`, { s: 24, c: INK.jade }); await g.pop(); } });
  const d2 = ri(3, 6), q2 = ri(21, 46), r2 = ri(0, d2 - 1), n2 = q2 * d2 + r2;
  return { title: title || `${n} ÷ ${d}：先分大的，再分小的`, setup, steps, why: '除法竖式从最高位除起：最高位不够除，就看前两位；除到哪一位，商就写在哪一位上面；每次除得的余数都要比除数小。这和分东西一样：先分大的，分剩下的拆开再分。', ask: '为什么除法要从最高位除起？',
    tryit: () => ({ q: `${n2} ÷ ${d2} = ?`, a: r2 ? `${q2} …… ${r2}` : q2, opts: shuffle(uniq([r2 ? `${q2} …… ${r2}` : q2, r2 ? `${q2 - 1} …… ${r2 + d2}` : q2 + 1, r2 ? `${q2} …… ${r2 + 1}` : q2 - 1, r2 ? `${q2 + 1} …… ${r2}` : q2 * 10])).slice(0, 4), explain: `验算：${q2} × ${d2}${r2 ? ' + ' + r2 : ''} = ${n2}。` }) };
}
/** 线段图：一段一段画出来，每段上写数 */
async function segBar(par, x, y, n, len, { c = INK.sky, label = '', name = '', unitTxt = '' } = {}) {
  D.text(par, x - 14, y, name, { s: 22, a: 'end', w: 700 });
  for (let i = 0; i < n; i++) { const s = D.rect(par, x + i * len, y - 13, len - 3, 26, { f: c, s: 'none', r: 5 }); s.setAttribute('opacity', 0); if (!BD.fast) await bwait(120); s.setAttribute('opacity', 1); if (unitTxt) D.text(par, x + i * len + len / 2, y - 30, unitTxt, { s: 17, c: '#6D6472' }); }
  if (label) D.text(par, x + n * len + 14, y, label, { s: 22, a: 'start', c });
}
/** 倍：see=认识几倍；div=求一个数是另一个数的几倍；mul=求一个数的几倍是多少 */
function T_times({ mode, a, k, A = '第一种', B: Bn = '第二种', u = '个', mu, story, title }) {
  const MU = mu !== undefined ? mu : mode === 'div' ? ' 人' : ' 元';
  const big = a * k, len = Math.min(110, 640 / Math.max(k, 1) / Math.max(1, a > 9 ? 1 : 1));
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const steps = [{ say: story }];
  if (mode === 'see') {
    steps.push({ say: `${A}有 ${a} ${u}，把 ${a} ${u}看成 1 份。`, do: async () => { const g = D.g(0, 0, 'main'); for (let i = 0; i < a; i++) D.text(g, 200 + i * 44, 150, '🥕', { s: 36 }); D.text(g, 180, 150, A, { s: 24, a: 'end', w: 700 }); D.rect(g, 176, 122, a * 44 + 2, 56, { f: 'none', s: INK.red, sw: 3, r: 14, dash: '7 5' }); } });
    steps.push({ say: `${Bn}有 ${big} ${u}。圈一圈，每 ${a} ${u}圈一份，能圈几份？`, do: async () => { const g = D.g(0, 0, 'main'); D.text(g, 180, 280, Bn, { s: 24, a: 'end', w: 700 }); for (let i = 0; i < big; i++) { D.text(g, 200 + i * 44 + Math.floor(i / a) * 18, 280, '🥕', { s: 36 }); await bwait(60); } },
      ask: { q: `${big} ${u}里有几个 ${a} ${u}？`, opts: shuffle(uniq([k, big, k + 1])), a: k, ok: `对，有 ${k} 个 ${a} ${u}。`, no: `有 ${k} 个 ${a} ${u}。`, after: async () => { const g = D.g(0, 0, 'main'); for (let j = 0; j < k; j++) { const r = D.rect(g, 176 + j * (a * 44 + 18), 252, a * 44 + 2, 56, { f: 'none', s: INK.red, sw: 3, r: 14, dash: '7 5' }); await D.draw(r, 250); } } } });
    steps.push({ say: `${Bn}有 ${k} 个 ${a} ${u}，我们就说：${Bn}的${u === '根' ? '根数' : '数量'}是${A}的 ${k} 倍。"几倍"就是"有几个那么多"。`, do: async sc => topEq(sc, `${big} 里有 ${k} 个 ${a}　→　${k} 倍`) });
  } else if (mode === 'div') {
    steps.push({ say: `画线段图：${A}是 ${a}${MU}，画一段表示 1 份。`, do: async () => segBar(D.g(0, 0, 'main'), 220, 170, 1, len * 1, { name: A, label: `${a}${MU}`, c: INK.gold }) });
    steps.push({ say: `${Bn}是 ${big}${MU}。看看 ${big} 里面有几个 ${a}？`, do: async () => segBar(D.g(0, 0, 'main'), 220, 280, k, len, { name: Bn, label: `${big}${MU}`, c: INK.sky, unitTxt: a }),
      ask: { q: `${big} 里面有几个 ${a}？`, opts: shuffle(uniq([k, big - a, k + 1])), a: k, ok: `对，有 ${k} 个 ${a}。`, no: `有 ${k} 个 ${a}。` } });
    steps.push({ say: `求 ${big} 是 ${a} 的几倍，就是求 ${big} 里面有几个 ${a}，用除法：${big} ÷ ${a} = ${k}。所以${Bn}是${A}的 ${k} 倍。`, do: async sc => topEq(sc, `${big} ÷ ${a} = ${k}（倍）`) });
  } else {
    steps.push({ say: `${A}是 ${a}${MU}，画一段表示 1 份。`, do: async () => segBar(D.g(0, 0, 'main'), 220, 170, 1, len, { name: A, label: `${a}${MU}`, c: INK.gold }) });
    steps.push({ say: `${Bn}是${A}的 ${k} 倍，就是有 ${k} 个 ${a} 那么多，画 ${k} 段。`, do: async () => segBar(D.g(0, 0, 'main'), 220, 280, k, len, { name: Bn, label: '？' + MU.trim(), c: INK.sky, unitTxt: a }),
      ask: { q: `求 ${k} 个 ${a} 是多少，用什么方法？`, opts: shuffle(['乘法', '加法', '除法']), a: '乘法', ok: '对，用乘法。', no: `${k} 个 ${a} 是多少，用乘法。"几倍"不是加几哦。` } });
    steps.push({ say: `${a} × ${k} = ${big}${MU.trim() ? '（' + MU.trim() + '）' : ''}。所以${Bn}是 ${big}${MU}。`, do: async sc => topEq(sc, `${a} × ${k} = ${big}${MU.trim() ? '（' + MU.trim() + '）' : ''}`) });
  }
  return { title, setup, steps, why: '"几倍"就是"有几个那么多"。求一个数是另一个数的几倍，用除法；求一个数的几倍是多少，用乘法。画线段图，一份一份看得最清楚。', ask: '"多几"和"几倍"有什么不一样？' };
}
/** 两步计算：unit 归一（先求一份）、total 归总（先求总数）、mul3 连乘、div3 连除 */
function T_chain({ mode, T, n, m, p, p2, story, title, item = '个', u = '元', alt, w1 = '队', w2 = '组', wu = '人' }) {
  const setup = () => { const sc = {}; topEq(sc, title, 40, 30); return sc; };
  const steps = [{ say: story }];
  const W = 600;
  if (mode === 'unit') {
    const one = T / n, ans = one * m, L = Math.min(W / Math.max(n, m), 70);
    steps.push({ say: `画线段图：${n} 个${item}一共 ${T} ${u}，平均分成 ${n} 段。`, do: async () => { const g = D.g(0, 0, 'main'); await segBar(g, 200, 160, n, L, { name: `${n} 个`, c: INK.gold }); D.brace(g, 200, 200 + n * L - 3, 185, { t: `${T} ${u}`, s: 22 }); } });
    steps.push({ say: `要求 ${m} 个${item}多少${u}，先要知道什么？`, ask: { q: '先要算出什么？', opts: shuffle([`1 个${item}多少${u}`, `一共有几个${item}`, `${m} 个比 ${n} 个多几个`]), a: `1 个${item}多少${u}`, ok: `对！先求 1 份是多少。`, no: `先求 1 个${item}多少${u}，也就是 1 份是多少。` } });
    steps.push({ say: `1 个${item}：${T} ÷ ${n} = ${one}（${u}）。`, do: async () => { const g = D.g(0, 0, 'main'); for (let i = 0; i < n; i++) D.text(g, 200 + i * L + L / 2, 128, one, { s: 18, c: '#b98315', w: 700 }); } });
    steps.push({ say: `${m} 个${item}，就是 ${m} 个 ${one} ${u}：${one} × ${m} = ${ans}（${u}）。`, do: async () => { const g = D.g(0, 0, 'main'); await segBar(g, 200, 330, m, L, { name: `${m} 个`, c: INK.sky, unitTxt: one }); D.brace(g, 200, 200 + m * L - 3, 355, { t: `${ans} ${u}`, s: 22, tc: INK.jade }); } });
    steps.push({ say: `也可以列综合算式：${T} ÷ ${n} × ${m} = ${ans}（${u}）。先求一份是多少，再求几份是多少。`, do: async sc => topEq(sc, `${T} ÷ ${n} × ${m} = ${ans}（${u}）`) });
  } else if (mode === 'total') {
    const tot = p * n, cnt = tot / p2, L = Math.min(W / tot * p, 80);
    steps.push({ say: `${p} ${u}一个，买了 ${n} 个，一共用了多少${u}？`, do: async () => { const g = D.g(0, 0, 'main'); await segBar(g, 200, 160, n, L, { name: `${p} ${u}一个`, c: INK.gold, unitTxt: p }); D.brace(g, 200, 200 + n * L - 3, 185, { t: `${p} × ${n} = ${tot} ${u}`, s: 22 }); } });
    steps.push({ say: `总钱数不变，换成 ${p2} ${u}一个的，${tot} 里面有几个 ${p2}？`, do: async () => { const g = D.g(0, 0, 'main'); await segBar(g, 200, 330, cnt, L * p2 / p, { name: `${p2} ${u}一个`, c: INK.sky, unitTxt: p2 }); },
      ask: { q: `${tot} ÷ ${p2} = ？`, opts: shuffle(uniq([cnt, cnt + 1, tot / p])), a: cnt, ok: `对，可以买 ${cnt} 个。`, no: `${tot} ÷ ${p2} = ${cnt}。` } });
    steps.push({ say: `综合算式：${p} × ${n} ÷ ${p2} = ${cnt}（个）。先求总数，再看总数里有几个 ${p2}。`, do: async sc => topEq(sc, `${p} × ${n} ÷ ${p2} = ${cnt}（个）`) });
  } else if (mode === 'mul3') {
    const a = n, b = m, c = p, ab = a * b, R = a * b * c;
    steps.push({ say: `${a} 箱，每箱 ${b} 个：先算一共多少个，${a} × ${b} = ${ab}（个）。`, do: async () => { const g = D.g(0, 0, 'main'); for (let i = 0; i < a; i++) { D.rect(g, 90 + i * 160, 110, 140, 110, { f: '#F7E3C0', s: '#b98315', r: 12 }); D.text(g, 160 + i * 160, 165, `${b} 个`, { s: 26, w: 700 }); await bwait(150); } D.text(g, 480, 255, `${a} × ${b} = ${ab}（个）`, { s: 30, c: '#b98315', w: 700 }); } });
    steps.push({ say: `每个 ${c} ${u}，${ab} 个一共：${ab} × ${c} = ${R}（${u}）。`, do: async () => { const g = D.g(480, 320, 'main', 0); D.text(g, 0, 0, `${ab} × ${c} = ${R}（${u}）`, { s: 34, c: INK.jade, w: 700 }); await g.pop(); } });
    steps.push({ say: `还可以先算一箱卖多少${u}：${b} × ${c} = ${b * c}，再算 ${a} 箱：${b * c} × ${a} = ${R}。两种方法结果一样！`, do: async sc => { const g = D.g(480, 400, 'main', 0); D.text(g, 0, 0, `${b} × ${c} × ${a} = ${R}`, { s: 30, c: INK.plum, w: 700 }); await g.pop(); topEq(sc, `${a} × ${b} × ${c} = ${R}（${u}）`); } });
  } else {
    const a = T, b = n, c = m, ab = a / b, R = ab / c, TW = Math.min(380, (800 - (b - 1) * 30) / b), X0 = 480 - (b * TW + (b - 1) * 30) / 2, GW = (TW - 20) / c, nc = Math.max(1, Math.floor((GW - 29) / 20) + 1);
    steps.push({ say: `${a} ${wu}平均分成 ${b} ${w1}：${a} ÷ ${b} = ${ab}（${wu}）。`, do: async () => { const g = D.g(0, 0, 'main'); for (let t = 0; t < b; t++) { const x = X0 + t * (TW + 30); D.rect(g, x, 90, TW, 250, { f: t % 2 ? '#E7F0FA' : '#FBF1D8', s: 'none', r: 18 }); D.text(g, x + TW / 2, 115, `第 ${t + 1} ${w1} ${ab} ${wu}`, { s: b > 2 ? 19 : 22, w: 700 }); } } });
    steps.push({ say: `每${w1}再平均分成 ${c} ${w2}：${ab} ÷ ${c} = ${R}（${wu}）。`, do: async () => { const g = D.g(0, 0, 'main'); for (let t = 0; t < b; t++) for (let z = 0; z < c; z++) { const x = X0 + t * (TW + 30) + 10 + z * GW; D.rect(g, x, 140, GW - 8, 180, { f: '#fff', s: INK.jade, r: 12, dash: '6 5' }); for (let i = 0; i < R; i++) D.circ(g, x + 14 + (i % nc) * 20, 160 + Math.floor(i / nc) * 20, 7, { f: INK.red, s: 'none' }); await bwait(120); } } });
    steps.push({ say: `综合算式 ${a} ÷ ${b} ÷ ${c} = ${R}。也可以先算一共分成几${w2}：${b} × ${c} = ${b * c}（${w2}），${a} ÷ ${b * c} = ${R}（${wu}）。`, do: async sc => topEq(sc, `${a} ÷ ${b} ÷ ${c} = ${R}（${wu}）`) });
  }
  return { title, setup, steps, why: alt || '两步计算的问题，先想"要求的问题需要先知道什么"，再一步一步算。画线段图能帮我们看清楚。', ask: '你是先算什么、再算什么的？为什么？' };
}
/** 0 的乘除 */
function T_zero({ op, n, story, title }) {
  const setup = () => { const sc = {}; topEq(sc, title); return sc; };
  const steps = [{ say: story }];
  if (op === '×') {
    steps.push({ say: `${n} 个盘子，每个盘子里 0 个桃子。用加法算：${Array(n).fill(0).join(' + ')} = 0。`, do: async () => { const g = D.g(0, 0, 'main'); for (let i = 0; i < n; i++) { D.circ(g, 120 + i * 110, 200, 44, { f: '#fff', s: '#c9c2b4', sw: 3 }); D.text(g, 120 + i * 110, 200, '0', { s: 30, c: '#bbb' }); await bwait(120); } } });
    steps.push({ say: `用乘法算：0 × ${n} = 0，${n} × 0 = 0。0 和任何数相乘都得 0。`, do: async () => { const g = D.g(480, 340, 'main', 0); D.text(g, 0, 0, `0 × ${n} = 0　　${n} × 0 = 0`, { s: 40, w: 700, c: INK.jade }); await g.pop(); } });
  } else {
    steps.push({ say: `0 个桃子，平均分给 ${n} 只小猴，每只分到几个？`, do: async () => { const g = D.g(0, 0, 'main'); for (let i = 0; i < n; i++) { D.text(g, 140 + i * 160, 200, '🐒', { s: 56 }); D.text(g, 140 + i * 160, 270, '0 个', { s: 24 }); await bwait(120); } },
      ask: { q: `0 ÷ ${n} = ？`, opts: [0, n, 1], a: 0, ok: '对，每只 0 个。', no: '一个桃子也没有，每只只能分到 0 个。' } });
    steps.push({ say: `想一想：哪个数和 ${n} 相乘得 0？只有 0。所以 0 ÷ ${n} = 0。0 除以任何不是 0 的数，都得 0。那为什么不能除以 0 呢？问问小墨吧！`, do: async () => { const g = D.g(480, 360, 'main', 0); D.text(g, 0, 0, `0 ÷ ${n} = 0`, { s: 44, w: 700, c: INK.jade }); await g.pop(); } });
  }
  return { title, setup, steps, why: op === '×' ? '0 和任何数相乘都得 0：几个 0 加起来还是 0。' : '0 除以任何不是 0 的数都得 0；0 不能作除数。', ask: op === '×' ? '为什么 0 乘任何数都得 0？' : '为什么 0 不能作除数？' };
}
/** 末尾有 0 的乘法：先不看 0，算完再添上 0 */
function T_zeroTail({ a, b, story, title }) {
  const z = n => { let k = 0; while (n && n % 10 === 0) { n /= 10; k++; } return [n, k]; }, [a0, za] = z(a), [b0, zb] = z(b), p0 = a0 * b0, R = a * b, Z = za + zb;
  const setup = () => { const sc = {}; topEq(sc, `${a} × ${b} = ?`); return sc; };
  const steps = [{ say: story || `${a} × ${b}，末尾有 0，可以先不看末尾的 0。` },
    { say: `先算 ${a0} × ${b0} = ${p0}。`, do: async () => { const g = D.g(480, 190, 'main', 0); D.text(g, 0, 0, `${a0} × ${b0} = ${p0}`, { s: 50, w: 700 }); await g.pop(); } },
    { say: `${a} 末尾有 ${za} 个 0，${b} 末尾有 ${zb} 个 0，一共 ${Z} 个 0。`, ask: { q: `${p0} 后面要添几个 0？`, opts: shuffle(uniq([Z, Z + 1, Math.max(0, Z - 1)])), a: Z, ok: `对，添 ${Z} 个 0。`, no: `两个因数末尾一共有 ${Z} 个 0，就添 ${Z} 个 0。` } },
    { say: `在 ${p0} 后面添上 ${Z} 个 0，得 ${R}。所以 ${a} × ${b} = ${R}。`, do: async sc => { const g = D.g(480, 300, 'main', 0); D.text(g, 0, 0, `${p0}${'0'.repeat(Z)} = ${R}`, { s: 50, w: 700, c: INK.jade }); await g.pop(); topEq(sc, `${a} × ${b} = ${R}`); } }];
  return { title: title || `${a} × ${b}：末尾有 0 的乘法`, setup, steps, why: '因数末尾有 0 时，先把 0 前面的数相乘，再看两个因数末尾一共有几个 0，就在积的末尾添上几个 0。', ask: `为什么 ${a} × ${b} 可以先算 ${a0} × ${b0}？` };
}
