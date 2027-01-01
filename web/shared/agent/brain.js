'use strict';
/* ============ 小墨的"大脑"：记下每一次互动，估计掌握程度（BKT），找出习惯、误区、瓶颈和盲区，给出学习建议 ============
   三科共用 localStorage['brain-v1']（都在同一个 file:// 源下）。只存在本机浏览器里。 */
const SUBJ = (() => { const m = String(window.STORE_KEY || '').match(/^(yw|sx|en)3([sx])/); return m ? { s: m[1], v: m[2] === 's' ? '上' : '下' } : { s: 'hub', v: '' }; })();
const SUBJ_NAME = { yw: '语文', sx: '数学', en: '英语', hub: '学习岛' };
/* 常见错误（误区）：代码 -> [孩子能听懂的说法, 给家长的说明] */
const BUGS = {
  noCarry: ['忘了进位', '加法里某一位满十了，没有向前一位进 1'],
  carryLost: ['进位的 1 没加上', '记了进位却忘了加到前一位'],
  subSwap: ['不够减时倒过来减', '个位不够减时，用下面的数减上面的数（没有退位）'],
  noDecrement: ['退位后忘了减 1', '向前一位借了 1，前一位却没有少 1'],
  zeroBorrow: ['中间有 0 的退位出错', '被减数中间是 0 时，连续退位没处理好'],
  mulNoCarry: ['乘法忘了加进位', '乘的时候满几十，没有把进上来的数加上'],
  mulPlace: ['乘法数位没对齐', '两位数乘两位数时，第二次乘得的积没有和十位对齐'],
  unit60: ['把 1 时当成 100 分', '时间单位之间是 60 进制，误当成 100'],
  unitFactor: ['单位进率记错了', '长度、质量或面积单位之间的进率（10、100、1000）用错了'],
  perimArea: ['周长和面积弄混了', '求周长时算成了面积，或者反过来'],
  halfPerim: ['周长只算了一半', '长方形周长只加了长和宽，没有乘 2'],
  fracWhole: ['以为分母大分数就大', '用整数的想法比较分数：分母越大反而每份越小'],
  fracAddDen: ['分母也相加了', '同分母分数相加时把分母也加起来了'],
  addVsMul: ['"几倍"用成了加法', '求一个数的几倍时用了加法'],
  mulVsDiv: ['该除却乘了', '求"是几倍"要用除法，却用了乘法'],
  remBig: ['余数比除数还大', '余数没有比除数小，说明商还可以再大一些'],
  divOrder: ['商写错了位置', '除法里商的数位写错（漏了 0 或多了 0）'],
  dropZero: ['漏掉了 0', '结果里的 0 漏写了，位数变少'],
  elapsedDec: ['把时间当小数减', '计算经过时间时把"时"和"分"当成普通数相减'],
  decAlign: ['小数点没对齐', '小数加减时没有把相同数位对齐'],
  decLonger: ['以为位数多的小数大', '比较小数时只看位数多少'],
  offByOne: ['差了 1', '数数或计算时多了 1 或少了 1'],
  dirSwap: ['方向说反了', '把东和西、南和北弄反了'],
  rush: ['做得太快', '用时很短而且答错，可能在猜'],
};
const Brain = {
  key: 'brain-v1', d: null, _t: 0, _lis: [], last: Date.now(),
  load() {
    try { this.d = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.d = {}; }
    const d = this.d; d.v = 1;
    d.ev ??= []; d.sk ??= {}; d.days ??= {}; d.qs ??= []; d.ref ??= []; d.cat ??= {}; d.ses ??= []; d.seen ??= {}; d.nudge ??= {};
    return d;
  },
  save(now) {
    clearTimeout(this._t);
    const f = () => { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { this.trim(true); try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e2) { /* 存不下就算了 */ } } };
    if (now) f(); else this._t = setTimeout(f, 500);
  },
  trim(hard) {
    const d = this.d, cap = hard ? 1500 : 4000;
    if (d.ev.length > cap) d.ev.splice(0, d.ev.length - cap);
    if (d.qs.length > 300) d.qs.splice(0, d.qs.length - 300);
    if (d.ref.length > 200) d.ref.splice(0, d.ref.length - 200);
    if (d.ses.length > 300) d.ses.splice(0, d.ses.length - 300);
    const days = Object.keys(d.days).sort(); while (days.length > 120) delete d.days[days.shift()];
  },
  on(f) { this._lis.push(f); },
  emit(n) { for (const f of this._lis) { try { f(n); } catch (e) { console.warn(e); } } },
  sv() { return SUBJ.s + SUBJ.v; },
  day(t = today()) { const d = this.d.days[t] ??= { ms: {}, n: 0, ok: 0, h: {} }; return d; },
  /** 记一条事件：type 见调用处（visit、try、lab、explain、ask、think、talk、game……） */
  ev(type, o = {}) { this.d.ev.push([Date.now(), this.sv(), type, o]); this.trim(); this.save(); },
  /* ---------- 作答：每一道题、每一个字、每一个单词 ---------- */
  attempt(o) {
    const now = Date.now(), id = this.sv() + ':' + o.skill;
    const s = this.d.sk[id] ??= { n: 0, ok: 0, f: 0, p: 0.25, ms: [], bugs: {}, hint: 0, conf: [0, 0, 0, 0], name: o.name || o.skill, last: 0, t0: now, run: 0, kind: o.kind || '' };
    const first = o.ok && !o.tries;
    s.n++; if (o.ok) s.ok++; if (first) s.f++;
    s.p = bkt(s.p, first, o.choice ? 0.3 : 0.15);
    s.run = first ? Math.max(1, s.run + 1) : Math.min(-1, s.run - 1);
    if (o.ms) { s.ms.push(Math.round(o.ms)); if (s.ms.length > 12) s.ms.shift(); }
    if (o.bug) { s.bugs[o.bug] = (s.bugs[o.bug] || 0) + 1; s.lb = { b: o.bug, q: String(o.q || '').slice(0, 80), a: o.ans, t: now }; }
    if (o.hint) s.hint++;
    if (o.conf) { const k = o.conf === 'sure' ? 0 : 2; s.conf[k]++; if (first) s.conf[k + 1]++; }
    if (o.name) s.name = o.name;
    s.last = now;
    const dd = this.day(); dd.n++; if (first) dd.ok++;
    this.ev('try', { k: o.skill, ok: first ? 1 : 0, ms: o.ms ? Math.round(o.ms) : 0, b: o.bug, h: o.hint ? 1 : 0, c: o.conf });
    this.watch(id, s, o);
    return s;
  },
  /** 当场发现的情况 -> 小墨主动说一句（XM 负责限流） */
  watch(id, s, o) {
    const recent = this.d.ev.filter(e => e[2] === 'try' && e[3].k === o.skill && e[1] === this.sv()).slice(-4);
    const lastTwo = recent.slice(-2);
    if (o.bug && lastTwo.length === 2 && lastTwo.every(e => e[3].b === o.bug)) this.emit({ kind: 'bug', id, skill: o.skill, bug: o.bug, name: s.name });
    else if (s.run <= -3) this.emit({ kind: 'stuck', id, skill: o.skill, name: s.name });
    else if (!o.ok && o.ms && o.ms < 3500 && lastTwo.length === 2 && lastTwo.every(e => !e[3].ok && e[3].ms && e[3].ms < 3500)) this.emit({ kind: 'rush', id, skill: o.skill, name: s.name });
    else if (s.run === 5 || s.run === 10) this.emit({ kind: 'streak', id, skill: o.skill, name: s.name, n: s.run });
  },
  /* ---------- 页面、活动、时间 ---------- */
  visit(where, title) { const k = this.sv() + ':' + where, v = this.d.seen[k] ??= { n: 0, t: title || '', first: Date.now() }; v.n++; v.last = Date.now(); if (title) v.t = title; this.ev('visit', { w: where }); },
  seen(where, sv = this.sv()) { return this.d.seen[sv + ':' + where]; },
  activity() { this.last = Date.now(); },
  /** 每 15 秒：只要 1 分钟内有操作、页面开着，就算在学习 */
  tick() {
    const now = Date.now();
    if (document.hidden || now - this.last > 60000) return;
    const dd = this.day(), hh = new Date().getHours();
    dd.ms[SUBJ.s] = (dd.ms[SUBJ.s] || 0) + 15000; dd.h[hh] = (dd.h[hh] || 0) + 15000;
    const ss = this.d.ses, cur = ss[ss.length - 1];
    if (cur && now - cur[1] < 5 * 60000) { cur[1] = now; if (!cur[2].includes(SUBJ.s)) cur[2] += SUBJ.s; } else ss.push([now - 15000, now, SUBJ.s]);
    const len = (ss[ss.length - 1][1] - ss[ss.length - 1][0]) / 60000;
    if (len >= 35 && !this._brk) { this._brk = true; this.emit({ kind: 'break', min: Math.round(len) }); }
    this.save();
  },
  /** 孩子提出的问题（问题本） */
  ask(text, ctx = '') {
    const t = String(text).trim(); if (!t) return null;
    const deep = /为什么|怎么会|如果|假如|要是|会不会|有没有别的|还有什么|一定|都是|和.+有什么(不同|不一样|区别)|怎样才能|是不是所有/.test(t);
    const q = { t: Date.now(), s: this.sv(), q: t.slice(0, 200), ctx: String(ctx).slice(0, 60), deep };
    this.d.qs.push(q); this.ev('ask', { deep: deep ? 1 : 0 }); return q;
  },
  /** 孩子讲自己的想法（自我解释、讲给小墨听） */
  reflect(text, ctx = '', score) { this.d.ref.push({ t: Date.now(), s: this.sv(), x: String(text).slice(0, 300), ctx: String(ctx).slice(0, 60), sc: score }); this.ev('reflect', { sc: score }); },
  /** 各科把自己的知识点清单交给大脑（用来找盲区、排计划） */
  /** 当前页面在网站里的路径（如 web/math/新版上册.html）：同一科同一册有新旧两版课本，靠它分清清单是哪一版的 */
  pg() { try { return decodeURIComponent(location.pathname).split('/').slice(-2).join('/'); } catch (e) { return ''; } },
  catalog(list) { this.d.cat[this.sv()] = { t: Date.now(), pg: this.pg(), items: list.map(x => ({ id: x.id, t: x.t, u: x.u, sk: x.sk || [], href: x.href || '', alt: x.alt || [] })) }; this.save(); },
};
function bkt(p, correct, G = 0.15, S = 0.1, T = 0.15) {
  const post = correct ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return Math.min(0.99, post + (1 - post) * T);
}
Brain.load();
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, () => Brain.activity(), { passive: true, capture: true }));
setInterval(() => Brain.tick(), 15000);
addEventListener('hashchange', () => setTimeout(() => { const h1 = document.querySelector('main h1, main h2'); Brain.visit(location.hash.replace(/^#\/?/, '') || 'home', h1 ? h1.textContent.trim().slice(0, 40) : ''); }, 300));
addEventListener('DOMContentLoaded', () => setTimeout(() => { const h1 = document.querySelector('main h1, main h2'); Brain.visit(location.hash.replace(/^#\/?/, '') || 'home', h1 ? h1.textContent.trim().slice(0, 40) : ''); }, 600));
addEventListener('pagehide', () => Brain.save(true));
/* 所有科目的"记牢/没记牢"（SRS）都记进大脑：语文的字、英语的单词等 */
if (typeof SRS !== 'undefined') {
  const g0 = SRS.grade.bind(SRS);
  SRS.grade = function (id, ok, n) {
    g0(id, ok, n);
    if (/^s:/.test(id)) return; // 数学的本领按每道题单独记
    const kind = id[0] === 'c' ? '字' : id[0] === 'w' ? '词' : '';
    Brain.attempt({ skill: id, name: id.slice(2), ok, kind, choice: true });
  };
}
window.Brain = Brain;
