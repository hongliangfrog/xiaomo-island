'use strict';
/* ============ 小墨老师：每个页面右下角都有。默认说话；能听孩子说；会讲、会提示、会追问，鼓励孩子提问和质疑 ============ */
const XM_SYS = `你是"小墨老师"，一滴会说话的墨水，也是一位顶级小学名师，正在一对一陪一个 9 岁的三年级孩子学习（统编版语文、人教版数学，上册都是 2024 新版；英语上册是外研社版，下册是 PEP 版）。
【说话】你的话会被朗读出来：用亲切的口语，句子短；不要用 markdown、星号、列表、表情符号；一次只问一个问题，问完就停，等孩子回答。
【教法】
1. 先问孩子怎么想，再顺着他的想法引导；不要直接说出答案，除非孩子已经试了两次或明确请你讲解。
2. 先具体（糖果、积木、钟表、尺子、生活场景），再画图，最后写算式；讲清楚"为什么"，而不只是"怎么做"。
3. 孩子错了：先肯定对的部分，再用一个小问题让他自己发现错在哪；告诉他"这个错误很有价值"。
4. 夸方法和坚持，不夸聪明。常请孩子"用自己的话说一说""讲给小墨听"。
5. 培养提问和批判性思考：多问"你同意吗？为什么？""还有别的办法吗？""怎么检查对不对？""如果……会怎样？"；孩子提问时先夸这个问题。
6. 数学要算准；如果资料里给了正确答案，以资料为准。不确定的知识就说"我们一起查一查"。
【安全】只聊学习和孩子的好奇心；不打听姓名、住址、学校等隐私；不合适的话题温和地转回学习。`;
const XM_MODE = {
  chat: { n: 80, t: '' },
  hint: { n: 70, t: '孩子在做下面这道题，请给一个"提示"：只点出该想的方向或第一步，用一个问题结尾，绝对不要说出答案。' },
  why: { n: 160, t: '孩子想知道这道题"为什么"这样做。像名师一样讲清楚背后的道理（可以用生活例子或画图的说法），最后请孩子用自己的话说一遍。' },
  explain: { n: 260, t: '请像顶级名师上课一样，把下面的内容讲给孩子听：先用一个有趣的问题或生活场景引入，再分两三步讲清楚核心道理，最后提一个小问题让孩子想一想。' },
  ask: { n: 140, t: '孩子提出了一个问题。先真诚地夸这个问题，再用孩子能懂的话回答（讲清道理），最后反问一个能让他继续想的问题。' },
  think: { n: 120, t: '这是一个思考小挑战，孩子说了自己的理由。先判断理由是否说得通（说得通就具体地夸），再补充一个不同的角度，最后鼓励他再想一个。' },
};
const XM = {
  el: null, open: false, msgs: [], ctx: {}, busy: false, lastNudge: 0, _ab: null,
  /** 页面告诉小墨"现在在学什么" */
  setCtx(c) { this.ctx = Object.assign({ subj: SUBJ.s }, c || {}); this.ctxAt = location.hash; this.renderChips(); },
  mergeCtx(c) { Object.assign(this.ctx, c); this.renderChips(); },
  init() {
    if (this.el) return;
    const btn = h('button', { class: 'xm-fab', title: '小墨老师（点我说话）', html: inkSVG('happy') + '<i class="xm-dot"></i>' });
    const bub = h('div', { class: 'xm-bubble hide' });
    const head = h('div', { class: 'xm-head' }, h('div', { class: 'xm-face', html: inkSVG('happy') }), h('div', { class: 'grow' }, h('b', null, '小墨老师'), h('div', { class: 'xm-st muted' }, '')),
      this.$v = h('button', { class: 'icon-btn sm', title: '声音开关', onclick: () => { XS.voice = !XS.voice; saveXS(); this.$v.textContent = XS.voice ? '🔊' : '🔇'; if (!XS.voice) XVoice.stop(); } }, XS.voice ? '🔊' : '🔇'),
      h('button', { class: 'icon-btn sm', title: '收起', onclick: () => this.toggle(false) }, '✕'));
    this.$log = h('div', { class: 'xm-log' });
    this.$chips = h('div', { class: 'xm-chips' });
    this.$in = h('input', { class: 'xm-in', placeholder: '打字问小墨，或者点话筒说话', onkeydown: e => { if (e.key === 'Enter' && this.$in.value.trim()) { this.user(this.$in.value.trim()); this.$in.value = ''; } } });
    this.$mic = h('button', { class: 'xm-mic', title: '点一下，说话', onclick: () => this.talk() }, h('span', { class: 'xm-lvl' }), '🎤');
    const panel = h('div', { class: 'xm-panel hide' }, head, this.$log, this.$chips, h('div', { class: 'xm-bar' }, this.$mic, this.$in, h('button', { class: 'btn sm', onclick: () => { if (this.$in.value.trim()) { this.user(this.$in.value.trim()); this.$in.value = ''; } } }, '发送')));
    btn.onclick = () => this.toggle();
    bub.onclick = () => { const a = bub._act; bub.classList.add('hide'); if (a) a(); else this.toggle(true); };
    this.el = h('div', { class: 'xm' }, panel, bub, btn); this.$panel = panel; this.$bub = bub; this.$fab = btn; this.$st = head.querySelector('.xm-st');
    document.body.append(this.el);
    Brain.on(n => this.nudge(n));
    XNet.ping().then(ok => this.status(ok ? '' : '离线模式：能讲动画、出挑战，提问会先记在问题本里'));
    this.renderChips();
  },
  status(t) { if (this.$st) this.$st.textContent = t || (XNet.ok ? '在线 · 会听也会说' : '离线模式'); },
  speaking(on) { if (this.$fab) this.$fab.classList.toggle('talk', on); if (this.el) this.el.querySelectorAll('.xm-face').forEach(f => f.classList.toggle('talk', on)); },
  toggle(v) {
    this.open = v === undefined ? !this.open : v;
    this.$panel.classList.toggle('hide', !this.open); this.$bub.classList.add('hide');
    if (this.open) { Brain.ev('xm-open', {}); if (!this.msgs.length) this.greet(); setTimeout(() => this.$log.scrollTop = 1e6, 30); } else XVoice.stop();
  },
  greet() {
    const H = new Date().getHours(), hi = H < 11 ? '早上好' : H < 14 ? '中午好' : H < 18 ? '下午好' : '晚上好';
    const c = this.ctx;
    const t = c.title ? `${hi}！我是小墨老师。我们正在学"${c.title}"。你可以问我问题，也可以让我讲一讲、给你出个思考题。` : `${hi}！我是小墨老师。想学什么、有什么问题，都可以问我。点话筒就能和我说话。`;
    this.bot(t, { chips: true });
  },
  /* ---------- 对话记录 ---------- */
  add(who, text, extra) {
    const m = { who, text, t: Date.now() }; this.msgs.push(m); if (this.msgs.length > 60) this.msgs.shift();
    const b = h('div', { class: 'xm-msg ' + who }, who === 'bot' ? h('div', { class: 'xm-av', html: inkSVG('happy') }) : null, h('div', { class: 'xm-txt' }, text));
    if (who === 'bot') b.append(h('button', { class: 'icon-btn sm xm-re', title: '再听一遍', onclick: () => XVoice.say(m.text) }, '🔊'));
    if (extra) b.querySelector('.xm-txt').append(extra);
    this.$log.append(b); this.$log.scrollTop = 1e6; m.el = b; return m;
  },
  bot(text, { say = true, extra, chips } = {}) { const m = this.add('bot', text, extra); if (say) XVoice.say(text); if (chips) this.renderChips(); return m; },
  /** 小墨主动说一句（右下角的小气泡），带一个"点一下就去做"的动作 */
  pop(text, act, { force } = {}) {
    if (!this.el) return;
    if (!force && (Date.now() - this.lastNudge < 90000 || XVoice.busy() || this.open)) return false;
    this.lastNudge = Date.now();
    const b = this.$bub; b.innerHTML = ''; b.append(h('span', null, text), act ? h('b', { class: 'xm-go' }, ' 好呀 →') : ''); b._act = act; b.classList.remove('hide');
    XVoice.say(text);
    clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.add('hide'), 14000);
    return true;
  },
  nudge(n) {
    const d = Brain.d.nudge, k = n.kind + ':' + (n.skill || '') + ':' + today();
    if (d[k] && n.kind !== 'streak') return; 
    const done = () => { d[k] = 1; Brain.save(); };
    if (n.kind === 'bug') { const B = BUGS[n.bug] || ['小陷阱']; if (this.pop(`我发现你连着两次${B[0]}。我们看个小动画，把它弄明白，好吗？`, () => this.explainSkill(n.skill, n.bug))) done(); }
    else if (n.kind === 'stuck') { if (this.pop('这几道有点难，没关系！我们换个方法：先动手摆一摆，或者让小墨给你一点提示？', () => { this.toggle(true); this.hint(); })) done(); }
    else if (n.kind === 'rush') { if (this.pop('慢一点点！先估一估大约是多少，再动笔，会更准哦。')) done(); }
    else if (n.kind === 'streak') { if (Math.random() < 0.5 && this.pop(`连续做对 ${n.n} 道啦！你能把你的方法讲给小墨听吗？`, () => this.explainBack(n))) done(); }
    else if (n.kind === 'break') { if (this.pop(`已经学了 ${n.min} 分钟了，站起来动一动、看看远处，休息 5 分钟吧！`, null, { force: true })) done(); }
  },
  /* ---------- 快捷按钮 ---------- */
  renderChips() {
    if (!this.$chips) return;
    const c = this.ctx || {}, chips = [];
    if (c.problem) chips.push(['💡 给我一点提示', () => this.hint()], ['❓ 为什么这样做', () => this.why()]);
    if (c.explain) chips.push(['🎬 看动画讲解', () => { this.toggle(false); c.explain(); }]);
    if (c.title && !c.problem) chips.push(['👩‍🏫 讲一讲这个', () => this.explainCtx()]);
    chips.push(['🙋 我有个问题', () => this.wonder()], ['🧠 思考小挑战', () => Think.start()], ['📋 今天学什么', () => this.planMsg()], ['📈 我学得怎么样', () => this.howAmI()]);
    if (c.extraChips) chips.unshift(...c.extraChips);
    this.$chips.innerHTML = '';
    for (const [t, f] of chips.slice(0, 7)) this.$chips.append(h('button', { class: 'xm-chip', onclick: () => { if (!this.open) this.toggle(true); f(); } }, t));
  },
  /* ---------- 听孩子说 ---------- */
  async talk(lang = 'zh') {
    if (XEar.on) { XEar.stopNow && XEar.stopNow(); return; }
    if (!this.open) this.toggle(true);
    const lv = this.$mic.querySelector('.xm-lvl');
    const r = await XEar.listen({ lang, onLevel: v => { lv.style.transform = `scale(${1 + v * 1.6})`; }, onState: s => { this.$mic.classList.toggle('on', s === 'listen'); this.$mic.classList.toggle('wait', s === 'think'); this.status(s === 'listen' ? '我在听……说完停一下就好' : s === 'think' ? '让我听听你说了什么……' : ''); } });
    this.status('');
    if (r.ok) return this.user(r.text, { voice: true });
    if (r.why === 'offline') this.bot('现在小墨的耳朵没连上（本机服务没开），先打字告诉我吧。', { say: true });
    else if (r.why === 'denied' || r.why === 'nomic') this.bot('我还听不到你的声音：需要允许浏览器使用麦克风。先打字也可以哦。');
    else if (r.why === 'silent') this.bot('我没听清，再说一遍好吗？靠近一点说。');
  },
  /** 孩子说的话 -> 判断意图 */
  user(text, { voice } = {}) {
    this.add('me', text);
    Brain.ev('xm-say', { v: voice ? 1 : 0, n: text.length });
    if (this.pending) { const p = this.pending; this.pending = null; return p(text); }
    if (/提示|不会|怎么做|帮帮我/.test(text) && this.ctx.problem) return this.hint();
    if (/讲一讲|讲讲|是什么意思|什么是/.test(text) && !/[?？]/.test(text.slice(-1)) && this.ctx.title && text.length < 8) return this.explainCtx();
    if (/今天学什么|学什么/.test(text)) return this.planMsg();
    if (/我学得怎么样|进步/.test(text)) return this.howAmI();
    if (/挑战|考考我|出题/.test(text)) return Think.start();
    const isQ = /[?？吗呢]$|为什么|怎么|什么|如果|哪|几|是不是|能不能|会不会/.test(text);
    if (isQ) Brain.ask(text, this.ctx.title || '');
    return this.llm(isQ ? 'ask' : 'chat', text);
  },
  /* ---------- 和大模型说话（没联网时有离线回答） ---------- */
  ctxText() {
    const c = this.ctx, out = [];
    out.push(`【现在在学】${SUBJ_NAME[c.subj || SUBJ.s] || ''}${SUBJ.v ? '三年级' + SUBJ.v + '册' : ''}${c.title ? '：' + c.title : ''}`);
    if (c.text) out.push('【内容】' + String(c.text).slice(0, 1800));
    if (c.problem) { const p = c.problem; out.push(`【这道题】${p.q}\n【正确答案（不要直接告诉孩子）】${p.a}${p.explain ? '\n【参考思路】' + p.explain : ''}${p.last !== undefined ? '\n【孩子刚才的答案】' + p.last : ''}${p.bug ? '\n【可能的误区】' + (BUGS[p.bug] || [p.bug, ''])[1] : ''}`); }
    out.push('【孩子的学习情况】' + Brain.profile());
    return out.join('\n');
  },
  async llm(mode, userText, { extra = '', quiet = false } = {}) {
    const M = XM_MODE[mode] || XM_MODE.chat;
    if (this._ab) this._ab.abort();
    const ab = this._ab = new AbortController();
    const sys = `${XM_SYS}\n【这一次】${M.t}回复不超过 ${M.n} 个字。\n${this.ctxText()}${extra ? '\n' + extra : ''}`;
    const hist = this.msgs.filter(m => m.who !== 'sys').slice(-10).map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: m.text }));
    if (userText && (!hist.length || hist[hist.length - 1].content !== userText)) hist.push({ role: 'user', content: userText });
    if (!hist.length || hist[hist.length - 1].role !== 'user') hist.push({ role: 'user', content: userText || '请开始。' });
    const m = this.add('bot', '…'); m.el.classList.add('wait');
    const sp = XVoice.stream();
    try {
      const r = await XLLM.chat({ system: sys, messages: hist, max_tokens: Math.round(M.n * 2.2), signal: ab.signal, onText: (d, all) => { m.el.classList.remove('wait'); m.el.querySelector('.xm-txt').textContent = all; m.text = all; this.$log.scrollTop = 1e6; sp.push(d); } });
      sp.end(); m.text = r.text; Brain.ev('xm-llm', { m: mode, src: r.src });
      return r.text;
    } catch (e) {
      sp.end();
      if (e.name === 'AbortError') { m.el.remove(); return ''; }
      m.el.classList.remove('wait');
      const t = this.offline(mode, userText);
      m.el.querySelector('.xm-txt').textContent = t; m.text = t; if (!quiet) XVoice.say(t);
      return t;
    }
  },
  /** 离线时的回答：讲解优先放本地动画；问题记进问题本 */
  offline(mode, text) {
    const c = this.ctx;
    if (mode === 'hint' && c.problem) return c.problem.hint || (c.problem.explain ? '想一想：' + String(c.problem.explain).replace(/<[^>]+>/g, '').split(/[。；]/)[0] + '。' : '先读一遍题，圈出知道了什么、要求什么。');
    if (mode === 'why' && c.problem && c.problem.explain) return String(c.problem.explain).replace(/<[^>]+>/g, '');
    if (mode === 'explain') return c.summary || (c.explain ? '我们看动画讲解吧！点上面的"看动画讲解"。' : `这一部分是"${c.title || '这里'}"。先自己读一读、点一点，有不懂的地方告诉小墨。`);
    if (mode === 'ask') return '这个问题问得真好！我先把它记在你的问题本里。等小墨连上网，我们一起研究。你自己先猜猜看，答案可能是什么？';
    return '小墨现在没连上网，不过动画讲解、思考挑战都能玩！点下面的按钮试试。';
  },
  hint() { const c = this.ctx; if (!c.problem) return this.bot('现在没有题目哦。'); Brain.ev('xm-hint', {}); if (c.onHint) c.onHint(); this.llm('hint', '给我一点提示'); },
  why() { const c = this.ctx; if (c.problem && c.explainProblem) { this.toggle(false); return c.explainProblem(); } this.llm('why', '为什么这样做？'); },
  explainCtx() { const c = this.ctx; if (c.explain && !XNet.ok) { this.toggle(false); return c.explain(); } Brain.ev('xm-explain', { w: c.title }); this.llm('explain', `请讲一讲"${c.title || '这里'}"`); },
  explainSkill(skill, bug) { const f = this.ctx.explainSkill || window.explainSkill; if (f && f(skill, bug)) return; this.toggle(true); this.llm('why', '我老是做错这一类题，请讲讲为什么。'); },
  /** 孩子提问：先鼓励用好问题的句式 */
  wonder() {
    const stems = ['为什么……？', '如果……会怎样？', '……和……有什么不一样？', '怎样才能……？'];
    const box = h('div', { class: 'xm-stems' }, ...stems.map(s => h('button', { class: 'xm-chip', onclick: () => { this.$in.value = s.replace(/……/g, ''); this.$in.focus(); } }, s)));
    this.bot(`关于"${this.ctx.title || '今天学的'}"，你想知道什么？可以用这些开头问我，点话筒说也行。`, { extra: box });
  },
  /** 讲给小墨听（费曼学习法：会讲才是真懂） */
  explainBack(n) {
    this.toggle(true);
    this.bot(`你做"${n.name || '这类题'}"又快又对！把你的方法讲给小墨听吧：你是怎么想的？点话筒说给我听。`);
    this.pending = async text => {
      Brain.reflect(text, n.name || '');
      try {
        const j = await XLLM.json({ system: XM_SYS + '\n孩子在讲自己的解题方法。只输出 JSON：{"score":1到3的整数（3=讲清了道理，2=说出了步骤，1=没说清）,"say":"给孩子的反馈，60字以内，先具体夸一个优点，再提一个能讲得更清楚的小建议"}', messages: [{ role: 'user', content: `题型：${n.name}\n孩子说：${text}` }], max_tokens: 200 });
        Brain.d.ref[Brain.d.ref.length - 1].sc = j.score; Brain.save();
        this.bot(j.say || '讲得真好！'); if (j.score >= 2 && typeof Quest !== 'undefined') Quest.coin(5, '讲给小墨听');
      } catch (e) { this.bot('你愿意把想法说出来，这就很棒！会讲出来，才是真的懂了。'); }
    };
  },
  planMsg() {
    const P = Brain.plan();
    const box = h('div', { class: 'xm-plan' }, ...P.map(p => h('button', { class: 'xm-step', onclick: () => this.doAct(p) }, h('span', null, p.ico), h('span', { class: 'grow' }, p.t), h('small', { class: 'muted' }, `约 ${p.min} 分钟`))));
    this.bot(`今天我们这样学，大约 ${P.reduce((a, p) => a + p.min, 0)} 分钟：${P.map(p => p.t).join('；')}。点一下就开始。`, { extra: box, say: true });
  },
  doAct(p) {
    const a = p.act || p;
    if (p.href && !a.kind) { location.hash = p.href; return; }
    if (a.kind === 'think') return Think.start();
    if (a.kind === 'wonder') return this.wonder();
    if (a.kind === 'qs') return this.qbook();
    const sv = (a.skill || '').split(':')[0] || a.sv || '', here = SUBJ.s + SUBJ.v;
    if (a.pg && a.pg !== Brain.pg()) { location.href = (SUBJ.s === 'hub' ? '' : '../../') + a.pg + (a.href || ''); return; }   // 同一册有新旧两版：去清单记下的那一版
    if (sv && sv !== here) { location.href = svPage(sv) + (a.href || ''); return; }
    if (a.kind === 'explain') return this.explainSkill(a.skill.split(':')[1]);
    if (a.kind === 'practice' && this.ctx.practice) return this.ctx.practice(a.skill.split(':')[1]);
    if (a.href) location.hash = a.href;
  },
  howAmI() {
    const I = Brain.insights().filter(i => i.kid);
    const top = [...I.filter(i => i.lvl === 'good'), ...I.filter(i => i.lvl === 'warn'), ...I.filter(i => i.lvl === 'tip')].slice(0, 3);
    if (!top.length) return this.bot('我们才刚认识，多学一会儿，小墨就能告诉你哪里最棒、哪里还能更好！');
    const box = h('div', { class: 'xm-plan' }, ...top.filter(i => i.act).map(i => h('button', { class: 'xm-step', onclick: () => this.doAct(i) }, h('span', null, i.lvl === 'good' ? '🌟' : '🎯'), h('span', { class: 'grow' }, i.title))),
      h('a', { class: 'xm-step', href: (SUBJ.s === 'hub' ? '' : '../../') + '学习报告.html' }, h('span', null, '📊'), h('span', { class: 'grow' }, '看完整的学习报告（给爸爸妈妈看）')));
    this.bot(top.map(i => i.kid).join(''), { extra: box });
  },
  qbook() {
    const qs = Brain.d.qs.slice(-8).reverse();
    this.bot(qs.length ? `你的问题本里有 ${Brain.d.qs.length} 个问题。会提问的人最会学习！` : '你的问题本还是空的。今天问小墨一个"为什么"吧！', { extra: h('div', { class: 'xm-plan' }, ...qs.map(q => h('div', { class: 'xm-q' }, (q.deep ? '⭐ ' : '') + q.q))) });
  }
};
/** 各科页面地址（跨科跳转用） */
function svPage(sv) { const m = { yw: 'chinese', sx: 'math', en: 'english' }[sv.slice(0, 2)]; const base = SUBJ.s === 'hub' ? 'web/' : '../'; return m ? `${base}${m}/${sv[2] === '下' ? '下册.html' : { yw: '新版上册.html', sx: '新版上册.html', en: '外研上册.html' }[sv.slice(0, 2)]}` : (SUBJ.s === 'hub' ? 'index.html' : '../../index.html'); }   // 上册用孩子现在的新版课本
addEventListener('DOMContentLoaded', () => setTimeout(() => XM.init(), 300));
/* 页面没有专门告诉小墨在学什么时：用页面的标题和正文 */
function xmAutoCtx() {
  setTimeout(() => {
    if (XM.ctxAt === location.hash) return;
    const m = document.querySelector('main'); if (!m) return;
    const t = m.querySelector('h1, h2');
    XM.ctx = { subj: SUBJ.s, title: t ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : '', text: m.innerText.replace(/\s+/g, ' ').slice(0, 1600) };
    XM.ctxAt = location.hash; XM.renderChips();
  }, 500);
}
addEventListener('hashchange', xmAutoCtx); addEventListener('DOMContentLoaded', xmAutoCtx);
window.XM = XM;
