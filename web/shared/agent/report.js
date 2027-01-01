'use strict';
/* ============ 学习报告（给家长看，也可以和孩子一起看）：小墨根据三科的每一次练习、提问、讲解整理 ============
   数据都来自本机浏览器里的 brain-v1；"AI 深度分析"要开着小墨老师（本机服务 + 网络）。 */
const RP = {
  /** 画 SVG 元素 */
  s(tag, attrs, par) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (par) par.append(e); return e; },
  PAGE: { yw上: 'web/chinese/新版上册.html', yw下: 'web/chinese/下册.html', sx上: 'web/math/新版上册.html', sx下: 'web/math/下册.html', en上: 'web/english/外研上册.html', en下: 'web/english/下册.html' },   // 上册用孩子现在的新版课本
  OLD: { sx上: 'web/math/index.html', en上: 'web/english/index.html' },   // 旧版上册（拓展）
  COL: { yw: '#D9534F', sx: '#3D8FD1', en: '#2FA58A', hub: '#B9B2A6' },
  /** 本领 id（如 sx上:colAdd）→ 去练它的页面 */
  linkOf(full) {
    const sv = full.slice(0, 3), k = full.slice(4), base = this.PAGE[sv]; if (!base) return null;
    let m;
    const pg = w => w || !this.OLD[sv] ? base : this.OLD[sv];   // 外研版的记录带 W；不带的是 PEP 上册（旧版）练的
    if ((m = k.match(/^say:(W?)((\w+)-\w+)/))) return `${pg(m[1])}#/u/${m[3]}/coach/${m[2]}`;
    if ((m = k.match(/^chat:(W?)u(\w+)/))) return `${pg(m[1])}#/u/${m[2]}/coach/chat`;
    if (k.startsWith('c:')) return base + '#/bank';
    const cat = Brain.d.cat[sv], it = cat && cat.items.find(x => (x.sk || []).includes(k));
    if (it) return (cat.pg || base) + it.href;   // 清单是哪一版页面交的，就去哪一版
    return (sv[0] !== 'y' && this.OLD[sv] && (!cat || cat.pg !== this.OLD[sv]) ? this.OLD[sv] : base) + '#/';   // 新版课本里没有的旧本领、旧单词：去旧版页面练
  },
  sec(title, sub, ...kids) { return h('section', { class: 'card rp-sec' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null, ...kids); },
  empty(t) { return h('p', { class: 'rp-empty' }, t); },
  /** 最近 14 天每天学了多久（按科目叠起来的柱子） */
  chart() {
    const days = [], W = 760, H = 200, bw = 38;
    for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5), k = d.toISOString().slice(0, 10); /* 和 brain.js 的 today() 一样 */ days.push([k, (Brain.d.days[k] || { ms: {} }).ms, d]); }
    const mins = days.map(([, ms]) => Object.values(ms).reduce((a, b) => a + b, 0) / 60000), top = Math.max(30, ...mins);
    const svg = this.s('svg', { viewBox: `0 0 ${W} ${H + 40}`, class: 'rp-chart' });
    this.s('line', { x1: 30, y1: H, x2: W, y2: H, stroke: '#c9c2b4' }, svg);
    [15, 30, 60].filter(v => v <= top).forEach(v => { const y = H - v / top * (H - 20); this.s('line', { x1: 30, y1: y, x2: W, y2: y, stroke: '#eee6d6', 'stroke-dasharray': '4 4' }, svg); this.s('text', { x: 26, y: y + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#8a8178' }, svg).textContent = v; });
    days.forEach(([k, ms, d], i) => {
      let y = H; const x = 40 + i * ((W - 50) / 14);
      for (const s of ['yw', 'sx', 'en', 'hub']) { const m = (ms[s] || 0) / 60000; if (!m) continue; const hh = m / top * (H - 20); y -= hh; this.s('rect', { x, y, width: bw, height: Math.max(1, hh), rx: 3, fill: this.COL[s] }, svg); }
      this.s('text', { x: x + bw / 2, y: H + 16, 'text-anchor': 'middle', 'font-size': 11, fill: '#6D6472' }, svg).textContent = `${d.getMonth() + 1}/${d.getDate()}`;
      if (mins[i] >= 1) this.s('text', { x: x + bw / 2, y: y - 4, 'text-anchor': 'middle', 'font-size': 11, fill: '#3b3530' }, svg).textContent = Math.round(mins[i]);
    });
    const leg = h('div', { class: 'rp-leg' }, ...[['yw', '语文'], ['sx', '数学'], ['en', '英语']].map(([k, t]) => h('span', null, h('i', { style: { background: this.COL[k] } }), t)), h('span', { class: 'muted' }, '（单位：分钟）'));
    return h('div', null, svg, leg);
  },
  tries(days = 7) { const t0 = Date.now() - days * 864e5; return Brain.d.ev.filter(e => e[2] === 'try' && e[0] >= t0); },
};
Object.assign(RP, {
  /** 本领的名字：练过的用记录里的名字，没练过的到知识点清单里找 */
  nameOf(full) {
    if (Brain.d.sk[full]) return Brain.d.sk[full].name;
    const sv = full.slice(0, 3), k = full.slice(4), c = Brain.d.cat[sv], it = c && c.items.find(x => (x.sk || []).includes(k));
    return it ? it.t : k;
  },
  stat(ico, big, label, sub) { return h('div', { class: 'rp-stat' }, h('div', { class: 'ico' }, ico), h('div', { class: 'big' }, big), h('div', null, label), sub ? h('div', { class: 'muted' }, sub) : null); },
  overview() {
    const m7 = Brain.minutes(7), m30 = Brain.minutes(30), T = this.tries(7), H = Brain.habits();
    return h('div', { class: 'rp-stats' },
      this.stat('⏱️', m7.all + ' 分钟', '近 7 天学习', `语文 ${m7.yw} · 数学 ${m7.sx} · 英语 ${m7.en}`),
      this.stat('📅', m7.days + ' 天', '近 7 天有学习', `近 30 天共 ${m30.all} 分钟`),
      this.stat('✍️', T.length + ' 次', '近 7 天作答', T.length ? `一次就做对 ${pct(T.filter(e => e[3].ok).length, T.length)}%` : '还没有作答'),
      this.stat('🙋', H.qs + ' 个', '近两周提问', H.qs ? `其中"为什么/如果"的好问题 ${H.deep} 个` : '还没有主动提问'),
      this.stat('🗣️', H.ref + ' 次', '近两周讲给小墨听', '把想法说出来，是最好的学习'));
  },
  habitsSec() {
    const H = Brain.habits(), rows = [], row = (lvl, t, d) => rows.push(h('li', { class: 'rp-' + lvl }, h('b', null, t + '：'), d));
    if (H.peak >= 0) row(H.late >= 30 ? 'tip' : 'info', '常在什么时候学', `${H.peak} 点左右学得最多${H.late >= 30 ? `；${H.late}% 在晚上 9 点以后，偏晚了，会影响睡眠和记忆` : ''}。`);
    if (H.sesN) row(H.sesAvg > 35 ? 'tip' : 'good', '每次学多久', `一共 ${H.sesN} 次，平均 ${H.sesAvg} 分钟，最长 ${H.sesMax} 分钟。${H.sesAvg > 35 ? '一次太久容易累，建议 20～25 分钟休息一下。' : '时长合适。'}`);
    if (H.rush !== null) row(H.rush >= 50 ? 'tip' : 'good', '做题着不着急', H.rush >= 50 ? `答得特别快（3.5 秒内）的题里有 ${H.rush}% 错了，可能在猜。可以让孩子先说"大约是多少"。` : `答得快的题大多是对的（只错 ${H.rush}%），不是乱猜。`);
    if (H.hint !== null) row(H.hint >= 50 ? 'tip' : 'good', '看提示', `${H.hint}% 的题看了提示或讲解。${H.hint >= 50 ? '可以约定"先自己试一次，再看提示"。' : '大多是自己想的。'}`);
    if (H.persist !== null) row(H.persist >= 60 ? 'good' : 'tip', '错了以后', `第一次做错的题，最后改对了 ${H.persist}%。${H.persist >= 60 ? '很能坚持，请多表扬"改对"的过程。' : '多鼓励"再试一次"，少直接给答案。'}`);
    if (H.calib) row(H.calib.sure >= 80 ? 'good' : 'tip', '知道自己会不会（元认知）', `说"有把握"的题对了 ${H.calib.sure}%${H.calib.unsure !== null ? `，说"没把握"的题对了 ${H.calib.unsure}%` : ''}。${H.calib.sure >= 80 ? '判断得很准。' : '有把握时也要检查一遍。'}`);
    if (H.fatigue !== null) row(H.fatigue >= 15 ? 'tip' : 'good', '学久了累不累', H.fatigue >= 15 ? `学得久时，后面的正确率比前面低 ${H.fatigue} 个百分点，该休息了。` : '长时间学习时，正确率没有明显下降。');
    return this.sec('🌱 学习习惯', '从做题的速度、看提示、改错、判断自己会不会这些细节里看出来的。', rows.length ? h('ul', { class: 'rp-list' }, ...rows) : this.empty('再多学几次，小墨就能看出习惯了。'));
  },
  act(a) {
    if (!a) return null;
    if (a.kind === 'qs') return h('a', { class: 'btn ghost sm', href: '#qs' }, '看问题本 ↓');
    const href = a.kind === 'go' && a.sv ? (a.pg || this.PAGE[a.sv] || '') + (a.href || '#/') : (a.kind === 'explain' || a.kind === 'practice') && a.skill ? this.linkOf(a.skill) : null;
    return href ? h('a', { class: 'btn soft sm', href }, a.kind === 'explain' ? '看讲解、练一练 →' : '去练练 →') : null;
  },
  insightSec() {
    const I = Brain.insights(), ord = { warn: 0, tip: 1, good: 2, info: 3 };
    I.sort((a, b) => ord[a.lvl] - ord[b.lvl]);
    return this.sec('🔎 小墨的发现', '先看要注意的，再看做得好的。点按钮直接打开对应的页面。', I.length ? h('div', { class: 'rp-ins' }, ...I.map(i => h('div', { class: 'rp-in rp-' + i.lvl }, h('b', null, i.title), h('p', null, i.parent), this.act(i.act)))) : this.empty('还没有足够的记录。'));
  },
  bar(p) { return h('span', { class: 'rp-bar' }, h('i', { style: { width: Math.round(p * 100) + '%', background: p >= 0.8 ? '#2FA58A' : p >= 0.5 ? '#E9B949' : '#E07A5F' } }), h('em', null, Math.round(p * 100) + '%')); },
  skillSec() {
    const all = Brain.skills(), box = h('div', { class: 'rp-subj' });
    for (const s of ['sx', 'yw', 'en']) {
      const L = all.filter(k => k.sv.startsWith(s)); if (!L.length) continue;
      const main = L.filter(k => k.kind !== '字' && k.kind !== '词').sort((a, b) => a.p - b.p), items = L.filter(k => k.kind === '字' || k.kind === '词');
      const parts = [h('h3', null, SUBJ_NAME[s])];
      if (main.length) parts.push(h('table', { class: 'rp-tbl' }, h('tr', null, ...['本领', '练了', '一次就对', '掌握程度', '常见错误'].map(t => h('th', null, t))),
        ...main.map(k => { const u = this.linkOf(k.id); return h('tr', null, h('td', null, u ? h('a', { href: u }, k.name) : k.name, h('span', { class: 'muted' }, ' ' + SVN(k.sv))), h('td', null, k.n + ' 次'), h('td', null, k.acc + '%'), h('td', null, this.bar(k.p)), h('td', null, k.bug ? (BUGS[k.bug] || [k.bug])[0] : '')); })));
      if (items.length) { const good = items.filter(k => k.p >= 0.8).length, weak = items.filter(k => k.n >= 2 && k.p < 0.5).sort((a, b) => a.p - b.p).slice(0, 16); parts.push(h('p', null, `${s === 'yw' ? '生字' : '单词'}：练过 ${items.length} 个，已经比较牢的 ${good} 个。`, weak.length ? `还不太牢：${weak.map(k => k.name).join('、')}。` : '')); }
      box.append(h('div', { class: 'rp-sub' }, ...parts));
    }
    return this.sec('📚 各科掌握情况', '掌握程度是小墨用"知识追踪"估计的：一次就做对涨得多，看了提示或做错会降。最弱的排在最前面，点名字去练。', box.children.length ? box : this.empty('还没有练习记录。'));
  },
});
Object.assign(RP, {
  problemSec() {
    const R = Brain.report(), parts = [];
    if (R.bugs.length) parts.push(h('h3', null, '常犯的错误（误区）'), h('ul', { class: 'rp-list' }, ...R.bugs.sort((a, b) => b.n - a.n).map(b => h('li', { class: 'rp-warn' }, h('b', null, `${b.skill}（${b.subject}）：`), `${b.bug}，出现 ${b.n} 次。`, b.eg && b.eg.q ? h('span', { class: 'muted' }, ` 例：${b.eg.q} 孩子答 ${[].concat(b.eg.a).join('、')}`) : ''))));
    const bn = Brain.bottlenecks();
    if (bn.length) parts.push(h('h3', null, '卡住的地方（瓶颈）'), h('ul', { class: 'rp-list' }, ...bn.map(s => { const u = this.linkOf(s.id); return h('li', { class: 'rp-tip' }, h('b', null, s.name + '：'), `练了 ${s.n} 次，一次就对 ${s.acc}%，掌握约 ${Math.round(s.p * 100)}%。`, s.pre.length ? `建议先回头练：${s.pre.map(p => this.nameOf(p.id)).join('、')}。` : '建议先看动画讲解、动手做一做，再练。', u ? h('a', { class: 'btn ghost sm', href: u }, '去练 →') : ''); })));
    const bl = Brain.blind();
    if (bl.length) { const by = {}; bl.forEach(b => (by[b.sv] ??= []).push(b)); parts.push(h('h3', null, '还没碰过的地方（盲区）'), h('p', { class: 'muted' }, '在已经学到的单元里，还没有打开或练习过的内容。'), ...Object.entries(by).map(([sv, L]) => h('p', null, h('b', null, SVN(sv) + '：'), ...L.slice(0, 24).map(b => h('a', { class: 'rp-chip', href: (this.PAGE[sv] || '') + (b.href || '#/') }, b.t)), L.length > 24 ? `……共 ${L.length} 个` : ''))); }
    const fd = Brain.fading();
    if (fd.length) parts.push(h('h3', null, '快要忘了'), h('p', null, '以前学会了、但很久没复习的：', ...fd.map(s => h('a', { class: 'rp-chip', href: this.linkOf(s.id) || '#' }, `${s.name}（${ago(s.last)}）`))));
    return this.sec('🧩 要帮一帮的地方', '误区是"同一种错一再出现"，瓶颈是"练了好几次还没掌握"，盲区是"还没碰过"。三种情况的帮法不一样。', parts.length ? h('div', null, ...parts) : this.empty('暂时没有发现问题。继续加油！'));
  },
  qsSec() {
    const Q = [...Brain.d.qs].reverse().slice(0, 40), Rf = [...Brain.d.ref].reverse().slice(0, 20), dt = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    const qs = Q.length ? h('ul', { class: 'rp-list rp-qs' }, ...Q.map(q => h('li', null, h('span', { class: 'muted' }, dt(q.t) + ' · ' + SVN(q.s) + (q.ctx ? ' · ' + q.ctx : '') + ' '), q.deep ? h('span', { class: 'rp-deep' }, '好问题') : '', q.q))) : this.empty('还没有提问。可以每天问孩子："今天有什么让你好奇的？"');
    const rf = Rf.length ? h('ul', { class: 'rp-list' }, ...Rf.map(r => h('li', null, h('span', { class: 'muted' }, dt(r.t) + (r.ctx ? ' · ' + r.ctx : '') + ' '), '“' + r.x + '”', r.sc !== undefined && r.sc !== null ? h('span', { class: 'muted' }, ` （小墨评：${r.sc}）`) : ''))) : this.empty('还没有"讲给小墨听"的记录。');
    return h('div', { id: 'qs' }, this.sec('🙋 问题本', '孩子问过小墨的问题。"为什么""如果……会怎样"这样的问题，是好奇心和批判性思考的信号，值得多聊一聊。', qs),
      this.sec('🗣️ 讲给小墨听', '孩子用自己的话讲题、讲道理（费曼学习法）。讲得出来，才是真懂。', rf));
  },
  /** 把模型写的简单 Markdown 变成网页 */
  md(t) {
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const out = []; let list = false;
    for (const raw of String(t).split('\n')) {
      const l = raw.trim(), m = l.match(/^#{1,4}\s*(.+)$/), li = l.match(/^(?:[-*•]|\d+[.、)])\s*(.+)$/);
      if (!li && list) { out.push('</ul>'); list = false; }
      if (!l) continue;
      if (m) out.push(`<h4>${inl(m[1])}</h4>`); else if (li) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${inl(li[1])}</li>`); } else out.push(`<p>${inl(l)}</p>`);
    }
    if (list) out.push('</ul>');
    return out.join('');
  },
  aiSec() {
    const out = h('div', { class: 'rp-ai' }), btn = h('button', { class: 'btn' }, '✨ 请 AI 做一次深度分析'), say = h('button', { class: 'btn ghost sm hide' }, '🔊 读给我听');
    const SYS = '你是一位资深的小学教育专家，熟悉认知心理学（提取练习、间隔重复、工作记忆、元认知、成长型思维）和小学三年级语文（统编版 2024）、数学（人教版 2024）、英语（上册外研社版、下册 PEP 版）的课程。请根据一个三年级孩子的学习数据，给家长写一份简短、具体、能马上照着做的分析。\n要求：1. 先写 2～3 个真实的亮点（具体到知识点或习惯）。2. 找出最关键的 2～3 个问题，判断原因属于哪一类："概念没懂""着急/粗心""没练到""学过但忘了"，说出依据。3. 给本周的家庭行动建议：每天 15～25 分钟以内，具体到做什么、家长怎么说。4. 设计一个启发孩子提问和批判性思考的亲子小活动（5 分钟）。5. 语气温和，不制造焦虑，不夸大；数据少的地方直接说"数据还不够"。\n用中文，分 4 个小标题（用 ### 开头），列表用"- "，总长度 450 字以内。';
    btn.onclick = async () => {
      btn.disabled = true; say.classList.add('hide'); out.innerHTML = '<p class="muted">小墨正在认真看孩子的学习记录……</p>';
      const R = Brain.report(), M = m => ({ 语文分钟: m.yw, 数学分钟: m.sx, 英语分钟: m.en, 合计分钟: m.all, 有学习的天数: m.days }), Hb = R.habits, data = JSON.stringify({ 近7天学习时间: M(R.minutes7), 近30天学习时间: M(R.minutes30), 近7天作答次数: this.tries(7).length, 习惯: { 最常学习的钟点: Hb.peak, 晚上9点后学习占比: Hb.late + '%', 学习次数: Hb.sesN, 平均每次分钟: Hb.sesAvg, 最长一次分钟: Hb.sesMax, 三秒半内作答的出错率: Hb.rush === null ? '数据不够' : Hb.rush + '%', 看提示的比例: Hb.hint === null ? '数据不够' : Hb.hint + '%', 第一次错后最终改对的比例: Hb.persist === null ? '数据不够' : Hb.persist + '%', 说有把握时的正确率: Hb.calib ? Hb.calib.sure + '%' : '数据不够', 说没把握时的正确率: Hb.calib && Hb.calib.unsure !== null ? Hb.calib.unsure + '%' : '数据不够', 学久了正确率下降的百分点: Hb.fatigue === null ? '数据不够' : Hb.fatigue, 两周提问数: Hb.qs, 其中为什么如果类问题: Hb.deep, 两周讲给小墨听次数: Hb.ref }, 瓶颈: R.weak.map(s => ({ 本领: s.name, 次数: s.n, 一次就对: s.acc + '%', 掌握: Math.round(s.p * 100) + '%', 前置: s.pre.map(p => this.nameOf(p.id)) })), 误区: R.bugs.slice(0, 8).map(b => ({ 本领: b.skill, 科目: b.subject, 错误: b.bug, 次数: b.n })), 学得好: R.strong, 盲区: R.blind, 快忘: R.fading, 最近的问题: R.questions.slice(-10), 讲给小墨听: R.reflections.slice(-5) }).slice(0, 3800);
      let txt = '';
      try {
        await XLLM.chat({ system: SYS, messages: [{ role: 'user', content: '孩子的学习数据：' + data }], max_tokens: 1000, temperature: 0.5, onText: (d, all) => { txt = all; out.innerHTML = this.md(all); } });
        out.innerHTML = this.md(txt) || '<p>没有生成内容，稍后再试。</p>'; say.classList.remove('hide'); Brain.ev('report', { n: txt.length });
      } catch (e) { out.innerHTML = `<p>${XNet.ok === false ? '小墨老师没开。先运行"启动小墨老师"，再点一次。' : '分析没完成，稍后再试一次。'}</p>`; }
      btn.disabled = false;
    };
    say.onclick = () => XVoice.say(out.textContent);
    return this.sec('🤖 AI 深度分析', '把上面的统计交给大模型，写一份给家长的分析和本周建议。需要开着小墨老师和网络。会发送：学习统计、孩子最近问的问题和讲给小墨听的话（不含姓名）。', h('div', { class: 'row' }, btn, say), out);
  },
});
Object.assign(RP, {
  KEYS: /^(brain-v1|quest-v1|quest-snap|xm-set|co-lv|co-pal|(yw|sx|en)3[sx]-v\d+)$/,   // v2 是新版课本页面的进度
  keys() { return Object.keys(localStorage).filter(k => this.KEYS.test(k)); },
  dataSec() {
    const exp = h('button', { class: 'btn soft sm', onclick: () => { const o = {}; this.keys().forEach(k => { o[k] = localStorage.getItem(k); }); const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: '三年级学习岛', t: Date.now(), data: o })], { type: 'application/json' })), download: `学习岛数据-${new Date().toISOString().slice(0, 10)}.json` }); document.body.append(a); a.click(); a.remove(); } }, '⬇ 导出全部学习数据');
    const imp = h('label', { class: 'btn ghost sm' }, '⬆ 导入', h('input', { type: 'file', accept: '.json', class: 'hide', onchange: async e => {
      try { const j = JSON.parse(await e.target.files[0].text()), d = j.data || {}, ks = Object.keys(d).filter(k => this.KEYS.test(k) && typeof d[k] === 'string'); if (!ks.length) throw new Error('empty'); if (!confirm(`要用文件里的 ${ks.length} 项数据替换这台电脑上的记录吗？`)) return; ks.forEach(k => localStorage.setItem(k, d[k])); location.reload(); } catch (er) { alert('文件不对，导入失败。'); }
    } }));
    const clr = h('button', { class: 'btn ghost sm', onclick: () => { if (confirm('只清空小墨的分析记录（做题记录、提问、习惯）。各科的学习进度和金币不受影响。确定吗？')) { localStorage.removeItem('brain-v1'); location.reload(); } } }, '🗑 清空小墨的记录');
    return this.sec('💾 数据', `学习记录只保存在这台电脑的浏览器里（共 ${this.keys().length} 项）。换电脑前先导出，到新电脑上再导入。`, h('div', { class: 'row' }, exp, imp, clr));
  },
  render(main) {
    main.innerHTML = '';
    const has = Object.keys(Brain.d.sk).length > 0;
    main.append(h('section', { class: 'card rp-hero' }, h('div', { class: 'grow' }, h('h1', null, '📊 学习报告'), h('p', { class: 'muted' }, `小墨根据孩子在语文、数学、英语里的每一次练习、提问和讲解整理的。生成于 ${new Date().toLocaleString('zh-CN')}`)),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', onclick: () => print() }, '🖨 打印'), h('a', { class: 'btn ghost sm', href: 'index.html' }, '← 回学习岛'))));
    if (!has) main.append(this.sec('👋 还没有练习记录', '', h('p', null, '孩子在三个岛上学一学、练一练以后，这里就会出现分析。小墨会记下：做对做错、用了多久、常犯什么错、问了什么问题、哪些地方还没学。')));
    main.append(this.overview(), this.sec('📈 最近 14 天', '每天学了多少分钟（按科目）。', this.chart()));
    if (has) main.append(this.insightSec(), this.problemSec(), this.habitsSec(), this.skillSec());
    main.append(this.qsSec(), this.aiSec(), this.dataSec());
  }
});
addEventListener('DOMContentLoaded', () => { const m = document.querySelector('main'); if (m && window.Brain) RP.render(m); });
