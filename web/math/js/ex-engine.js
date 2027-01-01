'use strict';
/* ============ 小墨讲题：数学动画讲解引擎 ============
   一课 = { id, title, page, skill, setup() → 场景, steps: [{ say, do(sc), ask }], tryit(), why }
   讲法（认知科学依据）：情境 → 具体（摆一摆）→ 形象（画一画）→ 抽象（算式）的"具体—形象—抽象"渐进；
   旁白配画面、关键处高亮（多媒体学习：通道、提示、分段原则）；中途"猜一猜下一步"（生成性学习）；
   讲完"你来试一试"（提取练习）和"说说为什么"（自我解释）。 */
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; }
const EZ = { io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out: t => 1 - Math.pow(1 - t, 3), back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), lin: t => t };
const INK = { ink: '#2F2A33', red: '#E05A47', gold: '#F2B135', jade: '#2FA58A', sky: '#3D8FD1', plum: '#8E6BCF', grey: '#9AA3AD', paper: '#FFFDF7', hl: '#FFE07A', soft: '#F4EAD7' };
const BD = { fast: false, svg: null, L: {}, runId: 0 };
/** 跳步时旧的动画会收到 STALE，立刻停下，不会再往新画面里画东西 */
const STALE = new Error('stale');
addEventListener('unhandledrejection', e => { if (e.reason === STALE) e.preventDefault(); });
function bwait(ms) { if (BD.fast || !ms) return Promise.resolve(); const id = BD.runId; return new Promise((res, rej) => setTimeout(() => id === BD.runId ? res() : rej(STALE), ms)); }
function tween(o, to, ms = 500, ease = 'io', apply) {
  if (BD.fast || !ms) { Object.assign(o, to); apply && apply(); return Promise.resolve(); }
  const from = {}, id = BD.runId; for (const k in to) from[k] = o[k];
  const t0 = performance.now(), f = EZ[ease] || EZ.io;
  return new Promise((res, rej) => { const tick = now => { if (id !== BD.runId) { Object.assign(o, to); apply && apply(); return rej(STALE); } const p = Math.min(1, (now - t0) / ms), e = f(p); for (const k in to) o[k] = from[k] + (to[k] - from[k]) * e; apply && apply(); if (p < 1) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
}
/** 可以移动、缩放、淡入淡出的一组图形 */
class Gx {
  constructor(parent, x = 0, y = 0, o = 1, s = 1) { this.el = sv('g', {}, parent); this.x = x; this.y = y; this.o = o; this.s = s; this.r = 0; this.ap(); }
  ap() { this.el.setAttribute('transform', `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)}) rotate(${this.r.toFixed(1)}) scale(${this.s.toFixed(3)})`); this.el.setAttribute('opacity', this.o.toFixed(3)); return this; }
  to(p, ms = 500, e) { return tween(this, p, ms, e, () => this.ap()); }
  pop(ms = 380) { this.o = 0; this.s *= 0.6; const s = this.s / 0.6; this.ap(); return this.to({ o: 1, s }, ms, 'back'); }
  fade(ms = 300) { return this.to({ o: 0 }, ms).then(() => this.el.remove()); }
  add(tag, attrs) { return sv(tag, attrs, this.el); }
}
/* ---------- 画图小工具 ---------- */
const D = {
  g(x = 0, y = 0, layer = 'main', o = 1) { return new Gx(BD.L[layer] || BD.L.main, x, y, o); },
  text(par, x, y, t, { s = 30, c = INK.ink, a = 'middle', w = 600, f } = {}) { const e = sv('text', { x, y, 'font-size': s, fill: c, 'text-anchor': a, 'dominant-baseline': 'central', 'font-weight': w, 'font-family': f }, par.el || par); e.textContent = t; return e; },
  rect(par, x, y, w, h, { f = '#fff', s = INK.ink, sw = 2, r = 6, o, dash } = {}) { return sv('rect', { x, y, width: w, height: h, rx: r, fill: f, stroke: s, 'stroke-width': sw, opacity: o, 'stroke-dasharray': dash }, par.el || par); },
  line(par, x1, y1, x2, y2, { c = INK.ink, w = 3, dash, cap = 'round' } = {}) { return sv('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-dasharray': dash, 'stroke-linecap': cap }, par.el || par); },
  path(par, d, { c = INK.ink, w = 3, f = 'none', dash, o } = {}) { return sv('path', { d, stroke: c, 'stroke-width': w, fill: f, 'stroke-dasharray': dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o }, par.el || par); },
  circ(par, cx, cy, r, { f = '#fff', s = INK.ink, sw = 2, o } = {}) { return sv('circle', { cx, cy, r, fill: f, stroke: s, 'stroke-width': sw, opacity: o }, par.el || par); },
  /** 一笔一笔画出来（线、路径） */
  draw(el, ms = 600) {
    if (BD.fast || !ms) return Promise.resolve();
    const L = el.getTotalLength ? el.getTotalLength() : 200; el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
    const id = BD.runId;
    return new Promise((res, rej) => { const a = el.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); a.onfinish = () => { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; id === BD.runId ? res() : rej(STALE); }; });
  },
  /** 黄色高亮框（提示孩子看哪里） */
  hl(x, y, w, h, c = INK.hl) { const g = D.g(0, 0, 'hl', 0); D.rect(g, x, y, w, h, { f: c, s: 'none', r: 10, o: 0.75 }); g.to({ o: 1 }, 260); return g; },
  /** 带箭头的弧线（数轴上跳一跳、搬家） */
  arc(par, x1, y1, x2, y2, { c = INK.red, w = 3, up = 1, h } = {}) {
    const hh = h || Math.max(26, Math.abs(x2 - x1) * 0.35), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - hh * up;
    const p = D.path(par, `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, { c, w });
    const ang = Math.atan2(y2 - my, x2 - mx), L = 11;
    const ah = D.path(par, `M${x2 - L * Math.cos(ang - 0.45)} ${y2 - L * Math.sin(ang - 0.45)} L${x2} ${y2} L${x2 - L * Math.cos(ang + 0.45)} ${y2 - L * Math.sin(ang + 0.45)}`, { c, w });
    return { p, ah, mx, my: (my + Math.min(y1, y2)) / 2 - 4 };
  },
  /** 大括号（线段图上标数量） */
  brace(par, x1, x2, y, { down = 1, c = INK.ink, t, s = 24, tc } = {}) {
    const m = (x1 + x2) / 2, d = 14 * down;
    const p = D.path(par, `M${x1} ${y} q0 ${d} ${d * 0.8 * Math.sign(x2 - x1) * down} ${d} L${m - 10} ${y + d} q10 0 10 ${d * 0.7} q0 ${-d * 0.7} 10 ${-d * 0.7} L${x2 - d * 0.8 * down} ${y + d} q${d * 0.8 * down} 0 ${d * 0.8 * down} ${-d}`, { c, w: 2.5 });
    const tx = t !== undefined ? D.text(par, m, y + d * 2.6, t, { s, c: tc || c }) : null;
    return { p, tx };
  },
  /** 课本原图（裁一块） */
  book(par, page, y0, y1, x, y, w, hmax) {
    const H = 1843 / 1304 * w, ch = Math.max(0.05, y1 - y0) * H, k = Math.min(1, hmax / ch), ww = w * k, hh = ch * k;
    const g = D.g(x - ww / 2, y, par === 'top' ? 'top' : 'main');
    D.rect(g, -8, -8, ww + 16, hh + 16, { f: '#fff', s: '#E3D9C3', sw: 2, r: 14 });
    const s = sv('svg', { x: 0, y: 0, width: ww, height: hh, viewBox: `0 ${(y0 * H).toFixed(1)} ${w} ${ch.toFixed(1)}`, preserveAspectRatio: 'xMidYMid slice' }, g.el);
    sv('image', { href: `${MBOOK}/img/p${String(page + (MU.offset || 5)).padStart(3, '0')}.webp`, x: 0, y: 0, width: w, height: H }, s);
    return g;
  },
  /** 小墨（讲解时在角落里） */
  ink(x, y, s = 1) { const g = D.g(x, y, 'top'); const f = sv('foreignObject', { x: -40, y: -44, width: 80, height: 88 }, g.el); f.innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" style="width:80px;height:88px">${inkSVG('happy')}</div>`; g.s = s; g.ap(); return g; }
};
const digs = n => String(n).split('').reverse().map(Number);
const PLACE = ['个位', '十位', '百位', '千位', '万位'];
const PLACE1 = ['一', '十', '百', '千', '万'];
/* ============ 播放器 ============ */
const XP = {
  L: null, k: 0, sc: null, paused: false, tk: 0, ov: null,
  open(L) {
    this.close();
    this.L = L; this.paused = false;
    const svg = sv('svg', { viewBox: '0 0 960 540', class: 'exv-svg' });
    ['bg', 'main', 'hl', 'top'].forEach(n => { BD.L[n] = sv('g', { class: 'ly-' + n }, svg); });
    svg.insertBefore(BD.L.hl, BD.L.main); BD.svg = svg;
    this.$cap = h('div', { class: 'exv-cap' }); this.$ask = h('div', { class: 'exv-ask hide' }); this.$end = h('div', { class: 'exv-end hide' });
    this.$dots = h('div', { class: 'exv-dots' }, ...L.steps.map((s, i) => h('button', { title: `第 ${i + 1} 步`, onclick: () => this.goto(i) })));
    this.$pp = h('button', { class: 'btn sm', onclick: () => this.toggle() }, '⏸ 暂停');
    const bar = h('div', { class: 'exv-bar' }, h('button', { class: 'btn ghost sm', onclick: () => this.goto(Math.max(0, this.k - 1)) }, '⏮ 上一步'), this.$pp,
      h('button', { class: 'btn ghost sm', onclick: () => this.goto(Math.min(this.L.steps.length - 1, this.k + 1)) }, '下一步 ⏭'), this.$dots,
      h('button', { class: 'btn ghost sm', onclick: () => this.goto(0) }, '🔁 从头'),
      h('button', { class: 'btn ghost sm', title: '有问题问小墨', onclick: () => { this.pause(true); if (window.XM) { XM.toggle(true); XM.wonder(); } } }, '🙋 我有问题'));
    const head = h('div', { class: 'exv-head' }, h('span', { class: 'exv-tag' }, '🎬 小墨讲题'), h('b', { class: 'grow' }, L.title), L.page ? h('a', { class: 'btn ghost sm', href: BOOKM(L.page), target: '_blank' }, `📕 课本第${L.page}页`) : null,
      h('button', { class: 'icon-btn sm', title: '关闭', onclick: () => this.close() }, '✕'));
    this.ov = h('div', { class: 'exv' }, h('div', { class: 'exv-card' }, head, h('div', { class: 'exv-stage' }, svg, this.$end), this.$cap, this.$ask, bar));
    this.ov.addEventListener('click', e => { if (e.target === this.ov) this.close(); });
    document.body.append(this.ov);
    this._key = e => { if (e.key === 'Escape') this.close(); else if (e.key === ' ' && e.target.tagName !== 'INPUT') { e.preventDefault(); this.toggle(); } else if (e.key === 'ArrowRight') this.goto(Math.min(this.L.steps.length - 1, this.k + 1)); else if (e.key === 'ArrowLeft') this.goto(Math.max(0, this.k - 1)); };
    document.addEventListener('keydown', this._key);
    Brain.ev('explain', { id: L.id || L.title, s: L.skill || '' });
    if (window.XM) XM.mergeCtx({ title: L.title, text: '【小墨讲题】' + L.steps.map(s => s.say).join(''), summary: L.why || '' });
    this.goto(0);
  },
  close() {
    if (!this.ov) return; this.tk++; BD.runId++; XVoice.stop(); if (typeof Voice !== 'undefined') Voice.stop();
    document.removeEventListener('keydown', this._key); this.ov.remove(); this.ov = null;
    Brain.ev('explain-x', { id: this.L.id || this.L.title, k: this.k, of: this.L.steps.length });
  },
  pause(v) { this.paused = v; this.$pp.textContent = v ? '▶ 继续' : '⏸ 暂停'; if (v) XVoice.stop(); },
  toggle() { if (this.paused) { this.pause(false); this.goto(this.k); } else this.pause(true); },
  dots() { [...this.$dots.children].forEach((b, i) => { b.classList.toggle('on', i === this.k); b.classList.toggle('done', i < this.k); }); },
  async rebuild(k) {
    BD.runId++; BD.fast = true;
    for (const n in BD.L) BD.L[n].innerHTML = '';
    this.sc = this.L.setup ? this.L.setup() : {};
    for (let i = 0; i < k; i++) { const st = this.L.steps[i]; if (st.do) await st.do(this.sc); if (st.ask && st.ask.after) await st.ask.after(this.sc); }
    BD.fast = false;
  },
  async goto(k) {
    const tk = ++this.tk; XVoice.stop(); this.$ask.classList.add('hide'); this.$end.classList.add('hide');
    await this.rebuild(k); if (tk !== this.tk) return;
    this.k = k; this.dots();
    if (this.paused) { this.$cap.textContent = this.L.steps[k].say; return; }
    this.play(k, tk);
  },
  async play(k, tk) {
    const S = this.L.steps;
    for (let i = k; i < S.length; i++) {
      if (tk !== this.tk) return;
      this.k = i; this.dots();
      const st = S[i]; this.$cap.textContent = st.say;
      try { await Promise.all([st.do ? st.do(this.sc) : null, this.narrate(st.say, tk)]); } catch (e) { if (e !== STALE) console.error('讲解动画出错', e); return; }
      if (tk !== this.tk) return;
      if (st.ask) { try { await this.ask(st.ask, tk); } catch (e) { if (e !== STALE) console.error(e); return; } if (tk !== this.tk) return; }
      await new Promise(r => setTimeout(r, 450));
      while (this.paused) { await new Promise(r => setTimeout(r, 150)); if (tk !== this.tk) return; }
    }
    if (tk === this.tk) this.finish();
  },
  narrate(text, tk) {
    const t0 = Date.now(), need = Math.min(9000, 1200 + text.replace(/\s/g, '').length * 210);
    return XVoice.say(text).then(ok => { if (!ok && tk === this.tk && !this.paused) return new Promise(r => setTimeout(r, Math.max(0, need - (Date.now() - t0)))); });
  },
  /** 猜一猜：停下来让孩子选，选对了再往下讲 */
  ask(a, tk) {
    return new Promise(res => {
      const box = this.$ask; box.innerHTML = ''; box.classList.remove('hide');
      let tries = 0;
      const fin = async ok => {
        box.querySelectorAll('button').forEach(b => { b.disabled = true; if (String(b.dataset.v) === String(a.a)) b.classList.add('right'); });
        Brain.ev('predict', { id: this.L.id || '', ok: ok ? 1 : 0, t: tries });
        const msg = ok ? (a.ok || '对啦！') : (a.no || `是 ${a.a}。`);
        this.$cap.textContent = msg; await this.narrate(msg, tk);
        try { if (a.after && tk === this.tk) await a.after(this.sc); } catch (e) { if (e !== STALE) console.error(e); }
        box.classList.add('hide'); res(ok);
      };
      box.append(h('div', { class: 'exv-q' }, '🤔 ' + a.q), h('div', { class: 'row' }, ...a.opts.map(o => { const b = h('button', { class: 'choice exv-opt', 'data-v': o, html: String(o) }); b.onclick = () => { if (tk !== this.tk) return; if (String(o) === String(a.a)) { Sfx.ok(); fin(tries === 0); } else { tries++; Sfx.bad(); b.classList.add('wrong'); b.disabled = true; if (tries >= 2 || a.opts.length <= 2) fin(false); else { this.$cap.textContent = a.hint || '再想想？'; XVoice.say(a.hint || '再想想？'); } } }; return b; })));
      this.$cap.textContent = a.q; XVoice.say(a.q);
    });
  },
  finish() {
    const L = this.L, end = this.$end; end.innerHTML = ''; end.classList.remove('hide'); this.dots();
    Brain.ev('explain-done', { id: L.id || L.title, s: L.skill || '' });
    const tryBox = h('div', { class: 'exv-try' });
    end.append(h('div', { class: 'exv-end-t' }, '🎉 讲完啦！'), L.why ? h('p', null, '💡 ' + L.why) : null, tryBox,
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        L.tryit ? h('button', { class: 'btn', onclick: () => this.tryit(tryBox) }, '✍️ 你来试一试') : null,
        h('button', { class: 'btn soft', onclick: () => this.selfExplain() }, '🗣 说说你是怎么想的'),
        h('button', { class: 'btn ghost', onclick: () => this.goto(0) }, '🔁 再看一遍'), h('button', { class: 'btn ghost', onclick: () => this.close() }, '关闭')));
    const t = L.tryit ? '讲完啦！现在你来试一试，好吗？' : '讲完啦！你能用自己的话说一说吗？';
    this.$cap.textContent = t; XVoice.say(t);
  },
  tryit(box) {
    const p = this.L.tryit(), t0 = performance.now(); let tries = 0;
    box.innerHTML = '';
    const opts = p.opts || shuffle(uniq([p.a, ...nearOpts(p.a)])).slice(0, 4);
    box.append(h('div', { class: 'exv-q', html: '✍️ ' + p.q }), h('div', { class: 'row', style: { justifyContent: 'center' } }, ...opts.map(o => { const b = h('button', { class: 'choice exv-opt', html: String(o) }); b.onclick = () => {
      if (String(o) === String(p.a)) { Sfx.ok(); b.classList.add('right'); box.querySelectorAll('button').forEach(x => x.disabled = true); Brain.attempt({ skill: this.L.skill || ('ex:' + (this.L.id || '')), name: this.L.skillName || this.L.title, ok: true, tries, ms: performance.now() - t0, q: plainQ(p.q), choice: true }); const m = tries ? '对了！错了再改，这就是学习。' : '一次就对！你真的弄懂了。'; XVoice.say(m); toast(m); if (typeof Quest !== 'undefined' && !tries) Quest.coin(3, '看懂动画讲解'); }
      else { tries++; Sfx.bad(); b.classList.add('wrong'); b.disabled = true; const m = p.explain && tries >= 2 ? String(p.explain).replace(/<[^>]+>/g, '') : '再想一想刚才动画里是怎么做的？'; XVoice.say(m); toast(m, 3000); if (tries === 1) Brain.attempt({ skill: this.L.skill || ('ex:' + (this.L.id || '')), name: this.L.skillName || this.L.title, ok: false, tries: 0, ms: performance.now() - t0, q: plainQ(p.q), ans: o, choice: true }); }
    }; return b; })));
    XVoice.say(plainQ(p.q));
  },
  selfExplain() {
    const L = this.L; this.pause(true);
    if (!window.XM) return;
    XM.toggle(true);
    XM.bot(`用你自己的话，把"${L.title}"讲给小墨听：${L.ask || '为什么要这样做？'}点话筒说，或者打字。`);
    XM.pending = t => { Brain.reflect(t, L.title); XM.llm('think', t, { extra: `【刚看完的动画讲解】${L.title}。要点：${L.why || ''}\n请判断孩子说的道理对不对，具体地夸一个点，再补充或纠正一点。` }); };
  }
};
/** 选择题的干扰项：数字附近、常见错误 */
function nearOpts(a) {
  if (typeof a === 'number') return shuffle([a + 1, a - 1, a + 10, a - 10, a * 10, Math.round(a / 10) || a + 2].filter(x => x >= 0 && x !== a)).slice(0, 3);
  return [];
}
/* ============ 登记：本领 → 讲解；课本例题 → 讲解 ============ */
const EXP = {};       // 本领 id -> p => 一课（用这道题自己的数来讲）
const EXAMPLES = [];  // 课本例题：{ id, unit, n, page, y0, y1, title, kp, build() }
/** 整理一课：开场没有旁白时用标题，空步骤去掉 */
function normL(L) { if (!L) return L; L.steps = L.steps.filter(st => st && (st.say || st.do || st.ask)).map(st => Object.assign(st, { say: st.say || L.title || '' })); return L; }
function explainFor(sid, p) {   /* 先用这道题自己的数来讲；讲不了（数太大、没有模板）就放课本上的同类例题 */
  let L = null;
  if (EXP[sid]) try { L = normL(EXP[sid](p || {})); } catch (e) { console.warn('讲解出错', sid, e); }
  if (!L) { const ex = EXAMPLES.find(e => e.skills && e.skills.includes(sid)); if (ex) try { L = withBook(ex, ex.build()); } catch (e) { console.warn('例题出错', ex.id, e); } }
  return L ? () => XP.open(L) : null;
}
function explainSkill(sid) { const ex = EXAMPLES.find(e => e.skills && e.skills.includes(sid)); if (ex) { playExample(ex.id); return true; } const s = SK[sid]; if (s && EXP[sid]) { const f = explainFor(sid, s.gen()); if (f) { f(); return true; } } return false; }
function playExample(id) { const ex = EXAMPLES.find(e => e.id === id); if (!ex) return; const L = withBook(ex, ex.build()); L.id = ex.id; L.page = ex.page; L.title = L.title || ex.title; L.skill = L.skill || (ex.skills && ex.skills[0] && SK[ex.skills[0]] ? 's:' + ex.skills[0] : ''); if (L.skill.startsWith('s:')) { L.skillName = SK[L.skill.slice(2)].name; L.skill = L.skill.slice(2); } XP.open(L); }
const exampleList = unit => EXAMPLES.filter(e => e.unit === unit);
/** 在讲解前加一页课本原图：先读题，再淡出，换成模型场景（模板自己的 setup 在这里才执行） */
function withBook(ex, L) {
  const setup0 = L.setup;
  normL(L);
  return Object.assign({}, L, { setup: () => ({}), steps: [
    { say: ex.read || `我们来看课本第 ${ex.page} 页的例 ${ex.n}。`, do: async sc => { sc.book = D.book('main', ex.page, ex.y0, ex.y1, 480, 24, 760, 480); await sc.book.pop(500); } },
    { say: ex.bridge || '我们一起来想一想，把它变成看得见的样子。', do: async sc => { await sc.book.to({ o: 0 }, 400); sc.book.el.remove(); sc.book = null; Object.assign(sc, setup0 ? setup0() : {}); } },
    ...L.steps] });
}
if (typeof onLeave === 'function') addEventListener('hashchange', () => XP.close());
