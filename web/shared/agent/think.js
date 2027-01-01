'use strict';
/* ============ 思考小挑战：找小墨的错（质疑与检查）、哪个不一样（多角度）、我来出题（提问）、估一估（合理性）、英语"这样回答合适吗" ============ */
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const one = a => a[Math.floor(Math.random() * a.length)];
const digitsAdd = (a, b) => { let r = 0, m = 1; while (a || b) { r += ((a % 10 + b % 10) % 10) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; };
const digitsSub = (a, b) => { let r = 0, m = 1; while (a || b) { r += Math.abs(a % 10 - b % 10) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; };
/* 每个"找茬"：claim 是小墨的说法，ok 表示说法本身对不对，why 是错因（选项里的正确项），alts 是干扰的错因，right 是正确答案 */
const SPOT = {
  sx上: [
    ['colAdd', () => { const a = rint(1, 6) * 100 + rint(1, 8) * 10 + rint(5, 9), b = rint(1, 2) * 100 + rint(0, 8) * 10 + rint(10 - a % 10, 9); return { claim: `${a} + ${b} = ${digitsAdd(a, b)}`, right: a + b, why: '个位满十，没有向十位进 1', alts: ['百位加错了', '数位没有对齐'] }; }],
    ['colSub', () => { const a = rint(3, 9) * 100 + rint(2, 9) * 10 + rint(0, 4), b = rint(1, 2) * 100 + rint(0, 1) * 10 + rint(a % 10 + 1, 9); return { claim: `${a} − ${b} = ${digitsSub(a, b)}`, right: a - b, why: '个位不够减，倒过来用大数减小数了（应该从十位退 1）', alts: ['百位减错了', '十位多减了 1'] }; }],
    ['colMul', () => { const t = rint(1, 4), o = rint(4, 9), k = rint(3, 6), a = t * 10 + o; const wrong = (t * k) * 10 + (o * k) % 10; return { claim: `${a} × ${k} = ${wrong}`, right: a * k, why: `个位 ${o}×${k}=${o * k}，满几十要向十位进，进上来的数没加`, alts: ['十位乘错了', '应该用加法'] }; }],
    ['timeconv', () => { const n = rint(2, 5); return { claim: `${n} 分 = ${n * 100} 秒`, right: n * 60, why: '1 分是 60 秒，不是 100 秒', alts: ['应该是 ' + n * 10 + ' 秒', '分比秒小'] }; }],
    ['lenconv', () => { const n = rint(2, 8); return { claim: `${n} 米 = ${n * 10} 厘米`, right: n * 100, why: '1 米是 100 厘米（10 分米），不是 10 厘米', alts: ['1 米是 1000 厘米', '米比厘米小'] }; }],
    ['perimRect', () => { const w = rint(5, 9), d = rint(2, w - 1); return Math.random() < .5 ? { claim: `长 ${w} 厘米、宽 ${d} 厘米的长方形，周长是 ${w * d} 厘米`, right: (w + d) * 2, why: '算成了面积（长×宽）。周长是一圈的长度：(长+宽)×2', alts: ['少算了一条边', '应该是长+宽'] } : { claim: `长 ${w} 厘米、宽 ${d} 厘米的长方形，周长是 ${w + d} 厘米`, right: (w + d) * 2, why: '只算了一条长和一条宽，周长要绕一整圈：(长+宽)×2', alts: ['算成了面积', '应该是长×宽×2'] }; }],
    ['timesOf', () => { const a = rint(3, 9), k = rint(3, 6); return { claim: `${a} 的 ${k} 倍是 ${a + k}`, right: a * k, why: `${a} 的 ${k} 倍是 ${k} 个 ${a}，要用乘法，不是加法`, alts: ['应该用除法', `应该是 ${a} 减 ${k}`] }; }],
    ['fracCmp', () => { const a = rint(2, 4), b = a + rint(1, 4); return { claim: `1/${b} 比 1/${a} 大，因为 ${b} 比 ${a} 大`, right: `1/${a} 大`, why: `分成的份数越多，每一份越小，所以 1/${a} 更大`, alts: ['分子不一样', '它们一样大'] }; }],
    ['fracAdd', () => { const d = rint(5, 9), a = rint(1, 2), b = rint(1, d - a - 1); return { claim: `${a}/${d} + ${b}/${d} = ${a + b}/${d + d}`, right: `${a + b}/${d}`, why: `分母表示平均分成 ${d} 份，不能相加；${a} 个 1/${d} 加 ${b} 个 1/${d}，是 ${a + b}/${d}`, alts: ['分子加错了', '应该把分子相乘'] }; }],
    ['elapsed', () => { const h1 = rint(7, 9), m1 = rint(4, 5) * 10, m2 = rint(1, 2) * 10, h2 = h1 + rint(1, 2); const d = (h2 * 60 + m2) - (h1 * 60 + m1); return { claim: `从 ${h1}:${m1} 到 ${h2}:${String(m2).padStart(2, '0')}，经过了 ${h2 - h1} 小时 ${m2 - m1 < 0 ? m2 + 100 - m1 : m2 - m1} 分`, right: `${Math.floor(d / 60)} 小时 ${d % 60} 分`, why: '1 时是 60 分，不能像普通数一样借 100', alts: ['开始和结束弄反了', '少算了一小时'] }; }],
  ],
  sx下: [
    ['longDiv', () => { const d = rint(3, 6), q = rint(4, 8), r = rint(1, d - 1), n = q * d + r; return { claim: `${n} ÷ ${d} = ${q - 1} …… ${r + d}`, right: `${q} …… ${r}`, why: `余数 ${r + d} 比除数 ${d} 还大，说明还能再分一次，商可以再大 1`, alts: ['商太大了', '应该没有余数'] }; }],
    ['divZero', () => { const d = 2, q = rint(1, 4) * 100 + rint(1, 4), n = q * d; return { claim: `${n} ÷ ${d} = ${Math.floor(q / 100) * 10 + q % 10}`, right: q, why: '十位上不够商 1，要写 0 占位，商漏写了 0', alts: ['百位除错了', '个位除错了'] }; }],
    ['areaRect', () => { const w = rint(4, 9), d = rint(2, w - 1); return { claim: `长 ${w} 厘米、宽 ${d} 厘米的长方形，面积是 ${(w + d) * 2} 平方厘米`, right: w * d, why: '算成了周长。面积是铺满要几个 1 平方厘米：长×宽', alts: ['单位写错了', '应该是长+宽'] }; }],
    ['areaConv', () => { const n = rint(2, 9); return { claim: `${n} 平方分米 = ${n * 10} 平方厘米`, right: n * 100, why: '1 平方分米是 10 厘米 × 10 厘米 = 100 平方厘米，不是 10', alts: ['应该是 1000', '平方分米比平方厘米小'] }; }],
    ['decCmp', () => { const a = rint(6, 9), b = rint(1, 4); return { claim: `0.${a} 米比 1.${b} 米长，因为 ${a} 比 ${b} 大`, right: `1.${b} 米长`, why: '先比整数部分：1 比 0 大，所以 1.' + b + ' 更大', alts: ['小数点后面位数一样', '它们一样长'] }; }],
    ['mul2', () => { const a = rint(12, 19), b = rint(12, 19), wrong = a * (b % 10) + a * Math.floor(b / 10); return { claim: `${a} × ${b} = ${wrong}`, right: a * b, why: `第二步是 ${a}×${Math.floor(b / 10) * 10}，得数要和十位对齐（是 ${a * Math.floor(b / 10) * 10}，不是 ${a * Math.floor(b / 10)}）`, alts: ['第一步乘错了', '应该用加法'] }; }],
    ['monthDays', () => ({ claim: '每年的 2 月都有 29 天', right: '平年 28 天，闰年 29 天', why: '只有闰年的 2 月是 29 天，平年是 28 天', alts: ['2 月有 30 天', '2 月有 31 天'] })],
    ['h24', () => { const k = rint(1, 9); return { claim: `下午 ${k} 时用 24 时计时法表示是 ${k} 时`, right: `${k + 12} 时`, why: `下午的时刻要加 12：下午 ${k} 时是 ${k + 12} 时`, alts: [`应该加 10`, '上午和下午一样'] }; }],
  ]
};
const ODD = {
  sx: [{ it: ['正方形', '长方形', '三角形', '平行四边形'], r: { 三角形: '只有它是 3 条边，不是四边形', 正方形: '只有它 4 条边都一样长', 平行四边形: '只有它的 4 个角不是直角' } },
    { it: ['千米', '米', '千克', '厘米'], r: { 千克: '只有它是称轻重的单位，其他都量长短', 千米: '只有它是量很远很远的路用的' } },
    { it: ['东', '南', '西', '左'], r: { 左: '东南西北不会因为你转身就变，左右一转身就变了' } },
    { it: ['3×4', '2×6', '12÷1', '5+6'], r: { '5+6': '只有它的得数不是 12', '12÷1': '只有它是除法' } },
    { it: ['2月', '4月', '6月', '8月'], r: { '8月': '只有它是大月，有 31 天', '2月': '只有它不到 30 天' } },
    { it: ['0.5 元', '5 角', '50 分', '5 元'], r: { '5 元': '只有它和别的不一样多，其他都是半元' } },
    { it: ['1/2', '2/4', '1/3', '3/6'], r: { '1/3': '只有它不是一半', '1/2': '只有它的分母最小' } },
    { it: ['长方形的周长', '正方形的面积', '一根绳子的长', '操场跑一圈'], r: { 正方形的面积: '只有它说的是面的大小，其他都是长度' } }],
  en: [{ it: ['cat', 'dog', 'duck', 'red'], r: { red: 'red 是颜色，其他都是动物', duck: 'duck 只有两条腿，还会游泳' } },
    { it: ['pen', 'pencil', 'ruler', 'apple'], r: { apple: 'apple 能吃，其他都是文具', ruler: 'ruler 不能用来写字' } },
    { it: ['mother', 'father', 'brother', 'teacher'], r: { teacher: 'teacher 不是家里人', mother: 'mother 是女的，其他是男的' } },
    { it: ['red', 'blue', 'green', 'big'], r: { big: 'big 说的是大小，不是颜色' } },
    { it: ['one', 'three', 'five', 'eight'], r: { eight: 'eight 是双数，其他都是单数' } },
    { it: ['tall', 'short', 'fat', 'zoo'], r: { zoo: 'zoo 是一个地方，其他是形容样子的词' } }],
  yw: [{ it: ['春', '夏', '秋', '花'], r: { 花: '花不是季节' } },
    { it: ['飞快', '高兴', '慢慢', '轻轻'], r: { 高兴: '高兴说的是心情，其他说的是动作怎么样' } },
    { it: ['蝴蝶', '蜜蜂', '蜻蜓', '小鸟'], r: { 小鸟: '只有小鸟不是昆虫，它有羽毛' } },
    { it: ['红彤彤', '金灿灿', '绿油油', '亮晶晶'], r: { 亮晶晶: '只有它不直接说颜色，说的是光亮' } },
    { it: ['摇头晃脑', '手忙脚乱', '面红耳赤', '日积月累'], r: { 日积月累: '只有它不是写人的样子或动作，说的是慢慢积累' } }]
};
const Think = {
  start(kind) {
    if (!XM.open) XM.toggle(true);
    const s = SUBJ.s === 'hub' ? 'sx' : SUBJ.s, opts = [];
    if (SPOT[SUBJ.s + SUBJ.v]) opts.push('spot', 'spot', 'est');
    if (s === 'sx') opts.push('pose');
    if (s === 'en' && window.ES) opts.push('fit', 'fit');
    opts.push('odd');
    const k = kind || opts[Math.random() * opts.length | 0];
    Brain.ev('think', { k });
    ({ spot: () => this.spot(), est: () => this.est(), odd: () => this.odd(s), pose: () => this.pose(), fit: () => this.fit() }[k] || (() => this.odd(s)))();
  },
  win(n = 5, why = '思考挑战') { Sfx.star(); if (typeof Quest !== 'undefined') Quest.coin(n, why); },
  /* ---------- 找小墨的错 ---------- */
  spot() {
    const list = SPOT[SUBJ.s + SUBJ.v] || SPOT.sx上;
    const tried = new Set(Object.keys(Brain.d.sk).map(k => k.split(':')[1]));
    const pool = list.filter(([k]) => tried.has(k)); const [sk, gen] = (pool.length ? pool : list)[Math.random() * (pool.length || list.length) | 0];
    const P = gen(), honest = Math.random() < 0.25;
    const claim = honest ? P.claim.replace(/=\s*[^=]+$/, '= ' + P.right) : P.claim;
    const box = h('div', { class: 'xm-card' }, h('div', { class: 'xm-claim' }, '小墨说：' + claim));
    const row = h('div', { class: 'row' }); box.append(row);
    XM.bot(`小墨找茬！我算了一道题：${claim}。你觉得小墨算得对吗？先检查一下再回答。`, { extra: box });
    const judge = says => {
      row.innerHTML = '';
      if (honest) {
        if (says) { this.win(3); XM.bot('对！这次小墨没错。你检查了吗？用逆运算或者估一估，就能确定。'); } else XM.bot(`这次小墨其实是对的哦！正确答案就是 ${P.right}。我们可以用逆运算验算一下。怀疑是好事，但要用证据说话！`);
        Brain.ev('think-r', { k: 'spot', ok: says ? 1 : 0, sk }); return;
      }
      if (says) { XM.bot('真的对吗？再检查一次：可以估一估大约是多少，或者倒过来算一算。'); row.append(h('button', { class: 'btn sm soft', onclick: () => judge(false) }, '我发现错了'), h('button', { class: 'btn sm ghost', onclick: () => reveal(false) }, '还是觉得对')); return; }
      const ch = shuffle([P.why, ...P.alts]);
      XM.bot('你发现小墨错了！错在哪里呢？', { extra: h('div', { class: 'xm-plan' }, ...ch.map(c => h('button', { class: 'xm-step', onclick: e => { if (c === P.why) reveal(true); else { e.target.disabled = true; Sfx.bad(); XM.bot('不是这里，再想想？'); } } }, c))) });
    };
    const reveal = found => {
      Brain.ev('think-r', { k: 'spot', ok: found ? 1 : 0, sk });
      if (found) { this.win(); XM.bot(`太棒了，你找到了小墨的错误：${P.why}。正确答案是 ${P.right}。你是怎么发现的？说给小墨听听。`); XM.pending = t => { Brain.reflect(t, '找茬'); XM.llm('think', `小墨算 ${claim}，我发现错了，我的理由是：${t}`, { extra: `【题目】${claim}\n【正确答案】${P.right}\n【错因】${P.why}` }); }; }
      else XM.bot(`其实小墨错了：${P.why}。正确答案是 ${P.right}。以后遇到这类题，算完都检查一下哦！`);
    };
    row.append(h('button', { class: 'btn sm', onclick: () => judge(true) }, '✔ 对'), h('button', { class: 'btn sm soft', onclick: () => judge(false) }, '✘ 不对'));
  },
  /* ---------- 估一估：说法合不合理 ---------- */
  est() {
    const a = rint(2, 7) * 100 + rint(-3, 3) * 10 + rint(1, 9), b = rint(1, 4) * 100 + rint(-2, 2) * 10 + rint(1, 9), ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
    const ok = Math.random() < .5, say = ok ? ra + rb : ra + rb + one([-200, 200, 300]);
    const box = h('div', { class: 'row' });
    XM.bot(`小墨不用笔算，一眼估计：${a} + ${b} 大约是 ${say}。你同意吗？`, { extra: box });
    const ans = agree => { box.innerHTML = ''; const right = agree === ok; Brain.ev('think-r', { k: 'est', ok: right ? 1 : 0 }); if (right) this.win(3); XM.bot(`${right ? '判断正确！' : '再想想哦。'}${a} 接近 ${ra}，${b} 接近 ${rb}，${ra} + ${rb} = ${ra + rb}，所以大约是 ${ra + rb}。${ok ? '小墨估得对。' : '小墨估错了。'}估一估，能帮我们检查答案靠不靠谱。`); };
    box.append(h('button', { class: 'btn sm', onclick: () => ans(true) }, '同意'), h('button', { class: 'btn sm soft', onclick: () => ans(false) }, '不同意'));
  },
  /* ---------- 哪个不一样 ---------- */
  odd(s) {
    const set = one(ODD[s] || ODD.sx), items = shuffle(set.it), box = h('div', { class: 'xm-odd' });
    XM.bot('哪个和别的不一样？其实每一个都可能"不一样"，关键是你的理由！选一个，再说说为什么。', { extra: box });
    for (const it of items) box.append(h('button', { class: 'xm-oddi', onclick: () => pickIt(it) }, it));
    const pickIt = it => {
      box.querySelectorAll('button').forEach(b => { b.disabled = true; b.classList.toggle('on', b.textContent === it); });
      const known = set.r[it], others = Object.entries(set.r).filter(([k]) => k !== it);
      const opts = h('div', { class: 'xm-plan' });
      if (known) opts.append(h('button', { class: 'xm-step', onclick: () => done(known, true) }, known));
      opts.append(h('button', { class: 'xm-step', onclick: () => { XM.bot('说给小墨听：你的理由是什么？点话筒，或者打字。'); XM.pending = t => done(t, false); } }, '我有自己的理由'));
      XM.bot(`你选了"${it}"。为什么它不一样？`, { extra: opts });
      const done = (why, preset) => {
        Brain.reflect(why, '哪个不一样'); Brain.ev('think-r', { k: 'odd', ok: 1 });
        const more = others.length ? `其实，还可以选"${others[0][0]}"，因为${others[0][1]}。同一组东西，换个角度看就不一样！` : '换个角度看，同一组东西会有不同的分法。';
        if (preset || !XNet.ok) { this.win(3); XM.bot(`${preset ? '说得对！' : '这个理由有意思！'}${more}`); }
        else XM.llm('think', why, { extra: `【挑战】从 ${set.it.join('、')} 里找出不一样的。孩子选了"${it}"。\n【已知的理由】${Object.entries(set.r).map(([k, v]) => k + '：' + v).join('；')}` }).then(() => this.win(3));
      };
    };
  },
  /* ---------- 我来出题（提出问题） ---------- */
  pose() {
    const T = [['加法', '有 {a} 个{x}，又来了 {b} 个，一共有多少个？', (a, b) => a + b], ['减法', '有 {a} 个{x}，用掉了 {b} 个，还剩多少个？', (a, b) => a - b], ['乘法', '每盒有 {a} 个{x}，{b} 盒一共有多少个？', (a, b) => a * b], ['倍', '红盒有 {a} 个{x}，蓝盒的个数是红盒的 {b} 倍，蓝盒有多少个？', (a, b) => a * b], ['除法', '{a} 个{x}平均分给 {b} 个小朋友，每人几个？还剩几个？', (a, b) => b ? `${Math.floor(a / b)} 个，还剩 ${a % b} 个` : '不能分给 0 个人']];
    const box = h('div', { class: 'xm-card' }), sel = h('select', { class: 'sel' }, ...T.map((t, i) => h('option', { value: i }, t[0])));
    const A = h('input', { class: 'xm-num', type: 'number', value: rint(12, 60) }), B = h('input', { class: 'xm-num', type: 'number', value: rint(2, 9) }), X = h('input', { class: 'xm-num', style: { width: '90px' }, value: one(['苹果', '铅笔', '糖果', '贴纸', '小汽车']) });
    box.append(h('div', { class: 'row' }, '题型', sel, '数 A', A, '数 B', B, '东西', X), h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn sm', onclick: () => go() }, '考考小墨'), h('button', { class: 'btn sm ghost', onclick: () => { XM.bot('好！把你的题说给小墨听吧。'); XM.pending = t => { Brain.ask(t, '我来出题'); XM.llm('think', t, { extra: '【挑战】孩子自己出了一道数学题考小墨。请你认真算对（一步一步说出想法），然后夸他出的题，再问一个"如果把题里的某个条件改一改，会怎样？"的问题。' }); }; } }, '我自己说一道题')));
    XM.bot('你来当老师，出一道题考考小墨！会出题的人，才是真的懂了。', { extra: box });
    const go = () => {
      const [name, tpl, f] = T[+sel.value], a = Math.abs(+A.value | 0), b = Math.abs(+B.value | 0), x = X.value.trim() || '个';
      if (name === '减法' && b > a) return XM.bot(`用掉的 ${b} 比原来的 ${a} 还多，这样能行吗？想一想，改一改数字。`);
      const q = tpl.replace('{a}', a).replace('{b}', b).replace(/\{x\}/g, x), r = f(a, b);
      Brain.ask(q, '我来出题'); Brain.ev('think-r', { k: 'pose', ok: 1 }); this.win(5, '我来出题');
      const how = { 加法: `合起来用加法：${a} + ${b} = ${r}`, 减法: `从总数里去掉用掉的，用减法：${a} − ${b} = ${r}`, 乘法: `求 ${b} 个 ${a} 是多少，用乘法：${a} × ${b} = ${r}`, 倍: `求 ${a} 的 ${b} 倍，就是 ${b} 个 ${a}：${a} × ${b} = ${r}`, 除法: `平均分用除法：${a} ÷ ${b} = ${r}` }[name];
      XM.bot(`你的题：${q} 小墨这样想：${how}。答案是 ${r}。我答对了吗？再挑战一下：如果把 ${b} 换成一个更大的数，答案会变大还是变小？为什么？`);
      XM.pending = t => { Brain.reflect(t, '我来出题-追问'); XM.llm('think', t, { extra: `【追问】题目：${q}。小墨问：如果把 ${b} 换成更大的数，答案会变大还是变小？` }); };
    };
  },
  /* ---------- 英语：这样回答合适吗 ---------- */
  fit() {
    const pairs = [];
    for (const u of ES.units) for (const s of u.secs) if (s.dlg) { const ls = s.shots[0].items.filter(x => x.o !== undefined).sort((a, b) => a.o - b.o); for (let i = 0; i + 1 < ls.length; i++) if (/\?$/.test(ls[i].t) && ls[i + 1].w !== ls[i].w) pairs.push([ls[i], ls[i + 1]]); }
    if (pairs.length < 4) return this.odd('en');
    const [q, a] = one(pairs), good = Math.random() < .45, other = one(pairs.filter(p => p[1].t !== a.t && p[0].t !== q.t))[1], shown = good ? a : other;
    const play = it => it.a && Voice.play(it.a);
    const box = h('div', { class: 'xm-card' }, h('div', { class: 'xm-claim' }, h('button', { class: 'icon-btn sm', onclick: () => play(q) }, '🔊'), ' A: ' + q.t), h('div', { class: 'xm-claim' }, h('button', { class: 'icon-btn sm', onclick: () => play(shown) }, '🔊'), ' B: ' + shown.t));
    const row = h('div', { class: 'row' }); box.append(row);
    XM.bot('听一听这段对话：B 这样回答合适吗？', { extra: box, say: false });
    XVoice.say('听一听这段对话：B 这样回答合适吗？').then(() => play(q)).then(() => new Promise(r => setTimeout(r, 1800))).then(() => play(shown));
    const ans = says => {
      row.innerHTML = ''; const right = says === good; Brain.ev('think-r', { k: 'fit', ok: right ? 1 : 0 }); if (right) this.win(3);
      if (good) XM.bot(`${right ? '对！' : '其实是合适的。'}"${q.t}"的意思是"${q.zh || ''}"，B 回答"${a.t}"正好。`);
      else { const ch = shuffle([a, other, one(pairs)[1]].filter((x, i, arr) => arr.findIndex(y => y.t === x.t) === i)); XM.bot(`${right ? '对，不合适！' : '再听听，其实不太合适。'}"${q.t}"是"${q.zh || ''}"。哪个回答更合适？`, { extra: h('div', { class: 'xm-plan' }, ...ch.map(c => h('button', { class: 'xm-step', onclick: e => { play(c); if (c.t === a.t) { this.win(2); XM.bot(`就是它："${a.t}"（${a.zh || ''}）。`); } else { e.target.disabled = true; Sfx.bad(); } } }, c.t))) }); }
    };
    row.append(h('button', { class: 'btn sm', onclick: () => ans(true) }, '合适'), h('button', { class: 'btn sm soft', onclick: () => ans(false) }, '不合适'));
  }
};
window.Think = Think;
