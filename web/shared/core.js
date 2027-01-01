'use strict';
/* ============ 基础工具 ============ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
function h(tag, attrs, ...kids) {
  const el = tag.startsWith('svg:') ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4)) : document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pick = (a, n) => shuffle(a).slice(0, n);
const uniq = a => [...new Set(a)];
const HANRE = /[\u3400-\u9fff]/;
const today = () => new Date().toISOString().slice(0, 10);

/* ============ 存储 ============ */
const Store = {
  key: window.STORE_KEY || 'yw3s-v1',
  d: null,
  load() {
    try { this.d = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.d = {}; }
    const d = this.d;
    d.done ??= {}; d.items ??= {}; d.box ??= []; d.days ??= {}; d.set ??= { py: 'new', rate: 1 }; d.stars ??= 0;
    d.preds ??= {};
    return d;
  },
  save() { localStorage.setItem(this.key, JSON.stringify(this.d)); },
  day() { const t = today(); this.d.days[t] ??= { ok: 0, bad: 0, act: 0 }; return this.d.days[t]; },
  mark(n, st) {
    const x = this.d.done[n] ??= {};
    if (!x[st]) { x[st] = Date.now(); this.d.stars++; this.day().act++; this.save(); return true; }
    return false;
  },
  isDone(n, st) { return !!(this.d.done[n] || {})[st]; },
  streak() {
    let s = 0; const d = new Date();
    for (;;) { const k = d.toISOString().slice(0, 10); if (this.d.days[k] && (this.d.days[k].act || this.d.days[k].ok)) { s++; d.setDate(d.getDate() - 1); } else break; }
    return s;
  }
};
Store.load();

/* ============ 间隔复习（莱特纳盒子） ============ */
const SRS = {
  INT: [0, 1, 2, 4, 8, 16, 32],   // 盒子 0..6 对应的间隔天数
  get(id) { return Store.d.items[id]; },
  touch(id, n) {                     // 第一次学到：放进 0 号盒，当天就可以复习
    const it = Store.d.items[id];
    if (!it) { Store.d.items[id] = { b: 0, due: Date.now() + 6 * 3600e3, n, ok: 0, bad: 0, t: Date.now() }; Store.save(); }
  },
  grade(id, ok, n) {
    const it = Store.d.items[id] ??= { b: 0, due: 0, n, ok: 0, bad: 0, t: Date.now() };
    if (ok) { it.b = Math.min(6, it.b + 1); it.ok++; Store.day().ok++; }
    else { it.b = Math.max(1, it.b - 2); it.bad++; Store.day().bad++; }
    it.due = Date.now() + this.INT[it.b] * 864e5 - 3600e3;
    it.t = Date.now();
    Store.save();
  },
  due() { const now = Date.now(); return Object.entries(Store.d.items).filter(([, v]) => v.due <= now).map(([k]) => k); },
  level(id) { const it = this.get(id); if (!it) return 0; return it.b >= 4 ? 3 : it.b >= 2 ? 2 : 1; }
};

/* ============ 语音播放（带词边界） ============ */
const Voice = {
  el: new Audio(),
  token: 0,
  rate() { return Store.d.set.rate || 1; },
  has(key) { return !!(window.AUD && AUD[key]); },
  marks(key) { return (window.AUD && AUD[key] && AUD[key][1]) || []; },
  stop() { this.token++; this.el.pause(); },
  /** 播放整段或片段。opts: {from, to(ms), onMark(i), rate} 返回 Promise(结束) */
  play(key, opts = {}) {
    if (!key) return Promise.resolve();
    const tk = ++this.token, el = this.el;
    el.pause();
    el.src = `media/audio/${key}.mp3`;
    el.playbackRate = opts.rate || this.rate();
    const marks = this.marks(key);
    return new Promise(res => {
      let last = -1, done = false;
      const fin = () => { if (done) return; done = true; el.onended = null; res(tk === this.token); };
      el.onended = fin;
      el.onerror = fin;
      const start = () => {
        if (opts.from) el.currentTime = opts.from / 1000;
        el.play().catch(fin);
        const loop = () => {
          if (done || tk !== this.token) { fin(); return; }
          const t = el.currentTime * 1000;
          if (opts.to && t >= opts.to) { el.pause(); fin(); return; }
          if (opts.onMark && marks.length) {
            let i = last;
            while (i + 1 < marks.length && marks[i + 1][0] <= t + 60) i++;
            if (i !== last) { last = i; opts.onMark(i, marks[i]); }
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      };
      if (opts.from) el.addEventListener('loadedmetadata', start, { once: true }); else start();
    });
  },
  /** 播放朗读里包含某个字位置的那个词 */
  word(key, idx) {
    const ms = this.marks(key);
    for (let i = 0; i < ms.length; i++) {
      if (ms[i][1] <= idx && idx < ms[i][2]) {
        const to = i + 1 < ms.length ? ms[i + 1][0] : ms[i][0] + 900;
        return this.play(key, { from: Math.max(0, ms[i][0] - 40), to: to + 20 });
      }
    }
    return Promise.resolve();
  },
  /** 朗读里 [a,b) 这段文字对应的时间范围 [开始ms, 结束ms|null] */
  range(key, a, b) {
    const ms = this.marks(key);
    let s = null, e = null;
    for (let i = 0; i < ms.length; i++) {
      if (s === null && ms[i][2] > a) s = ms[i][0];
      if (ms[i][1] >= b) { e = ms[i][0]; break; }
    }
    return [s, e];
  },
  /** 播放朗读里 [a,b) 这段文字 */
  span(key, a, b, opts = {}) {
    const [s, e] = this.range(key, a, b);
    if (s === null) return this.play(key, opts);
    return this.play(key, Object.assign({}, opts, { from: Math.max(1, s - 60), to: e ? e + 30 : undefined }));
  },
  dur(key) { return (window.AUD && AUD[key] && AUD[key][0]) || 2000; }
};

/* ============ 音效（WebAudio 合成，不需要音频文件） ============ */
const Sfx = {
  ctx: null,
  ac() { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  tone(f, t0, dur, type = 'sine', vol = 0.18, f2) {
    const c = this.ac(), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, c.currentTime + t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(0, c.currentTime + t0);
    g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  },
  noise(dur, { f = 1200, q = 1, vol = 0.2, t0 = 0, type = 'bandpass', attack = 0.005 } = {}) {
    const c = this.ac(), n = c.sampleRate * dur, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0, c.currentTime + t0); g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + t0 + dur);
    s.connect(fl).connect(g).connect(c.destination); s.start(c.currentTime + t0);
  },
  ok() { this.tone(880, 0, 0.18, 'sine', 0.16); this.tone(1318, 0.09, 0.3, 'sine', 0.14); },
  bad() { this.tone(220, 0, 0.22, 'triangle', 0.14, 180); },
  pop() { this.tone(600, 0, 0.12, 'sine', 0.2, 1400); this.noise(0.08, { f: 3000, vol: 0.08 }); },
  tap() { this.tone(520, 0, 0.06, 'sine', 0.08); },
  star() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, i * 0.07, 0.25, 'sine', 0.12)); },
  whoosh() { this.noise(0.5, { f: 600, q: 0.6, vol: 0.12, attack: 0.15 }); },
  strike() { this.noise(0.35, { f: 2500, q: 0.8, vol: 0.25 }); this.noise(0.8, { f: 500, q: 0.5, vol: 0.08, t0: 0.15, attack: 0.1 }); }
};

/* ============ 笔顺数据按需加载 ============ */
const HZ = {
  data: {}, loaded: {},
  add(m) { Object.assign(this.data, m); },
  bucket(ch) { return ch.codePointAt(0) % 32; },
  load(b) {
    return this.loaded[b] ??= new Promise((res) => {
      const s = document.createElement('script');
      s.src = `data/hz/b${String(b).padStart(2, '0')}.js`;
      s.onload = res; s.onerror = res;
      document.head.append(s);
    });
  },
  async get(ch) { await this.load(this.bucket(ch)); if (!this.data[ch]) throw new Error('no data ' + ch); return this.data[ch]; },
  need(chars) { return Promise.all(uniq([...chars].map(c => this.bucket(c))).map(b => this.load(b))); }
};
function writer(el, ch, size, opts = {}) {
  el.innerHTML = '';
  if (!window.HanziWriter || !HANRE.test(ch)) { el.append(h('div', { class: 'hw-fallback' }, ch)); return null; }
  return HanziWriter.create(el, ch, Object.assign({
    width: size, height: size, padding: size * 0.06, showOutline: true, showCharacter: false,
    strokeColor: '#2F2A33', radicalColor: '#D2553F', outlineColor: '#E8DCC6', highlightColor: '#F2B135',
    drawingColor: '#2F2A33', drawingWidth: Math.max(8, size / 22), strokeAnimationSpeed: 1.1, delayBetweenStrokes: 180,
    charDataLoader: (c, ok, err) => HZ.get(c).then(ok, err)
  }, opts));
}

/* ============ 拼音声调工具（做"看字选拼音"的干扰项） ============ */
const TONES = { a: 'aāáǎà', e: 'eēéěè', i: 'iīíǐì', o: 'oōóǒò', u: 'uūúǔù', ü: 'üǖǘǚǜ' };
function toneOf(py) {
  for (const [v, s] of Object.entries(TONES)) for (let t = 1; t <= 4; t++) if (py.includes(s[t])) return { v, t, ch: s[t] };
  return null;
}
function withTone(py, t) {
  const x = toneOf(py);
  if (!x) { // 轻声：按规则加在 a/o/e 或最后一个元音上
    const m = py.match(/[ae]|ou|[iouü](?!.*[aeiouü])/);
    if (!m) return py;
    const i = py.indexOf(m[0][0]);
    return py.slice(0, i) + TONES[m[0][0]][t] + py.slice(i + 1);
  }
  return py.replace(x.ch, TONES[x.v][t]);
}
function toneSiblings(py) { return [1, 2, 3, 4].map(t => withTone(py, t)).filter(p => p !== py); }

/* ============ 视觉反馈 ============ */
function confetti(n = 80) {
  const cv = h('canvas', { class: 'confetti' }); document.body.append(cv);
  const ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#E05A47', '#F2B135', '#2FA58A', '#3D8FD1', '#8E6BCF', '#FF8FB1'];
  const ps = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 6, r: Math.random() * 6 + 4, c: cols[Math.random() * 6 | 0], a: Math.random() * 6, s: Math.random() > .5 }));
  let f = 0;
  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const p of ps) { p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.a += 0.15; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; if (p.s) ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 1.4, 0, 7); ctx.fill(); } ctx.restore(); }
    if (++f < 110) requestAnimationFrame(loop); else cv.remove();
  })();
}
function burst(x, y, color = '#F2B135', n = 12) {
  for (let i = 0; i < n; i++) {
    const d = h('i', { class: 'spark', style: { left: x + 'px', top: y + 'px', background: color } });
    const a = Math.PI * 2 * i / n, r = 40 + Math.random() * 40;
    d.style.setProperty('--dx', Math.cos(a) * r + 'px'); d.style.setProperty('--dy', Math.sin(a) * r + 'px');
    document.body.append(d); setTimeout(() => d.remove(), 700);
  }
}
function flyStar(fromEl) {
  const r = fromEl.getBoundingClientRect(), t = $('#star-count');
  const s = h('div', { class: 'fly-star' }, '★');
  s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px';
  document.body.append(s);
  requestAnimationFrame(() => {
    if (t) { const tr = t.getBoundingClientRect(); s.style.left = tr.left + 8 + 'px'; s.style.top = tr.top + 8 + 'px'; }
    s.style.opacity = '0.2'; s.style.transform = 'scale(.6)';
  });
  setTimeout(() => { s.remove(); updateTopbar(); if (t) { t.classList.add('bump'); setTimeout(() => t.classList.remove('bump'), 400); } }, 800);
}
function toast(msg, ms = 1800) {
  const t = h('div', { class: 'toast' }, msg); document.body.append(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

/* ============ 小墨（陪伴角色） ============ */
function inkSVG(mood = 'happy') {
  const mouth = mood === 'wow' ? '<ellipse cx="50" cy="66" rx="6" ry="7" fill="#7A2E3A"/>' :
    mood === 'think' ? '<path d="M43 66 q7 -3 14 0" stroke="#7A2E3A" stroke-width="3.5" fill="none" stroke-linecap="round"/>' :
      '<path d="M41 62 q9 10 18 0" stroke="#7A2E3A" stroke-width="3.5" fill="#E86A6A" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 100 110" class="ink-svg"><defs><radialGradient id="inkg" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#5B6BD6"/><stop offset=".6" stop-color="#3442A8"/><stop offset="1" stop-color="#232B73"/></radialGradient></defs>
  <path d="M50 4 C58 22 88 42 88 68 C88 90 71 104 50 104 C29 104 12 90 12 68 C12 42 42 22 50 4Z" fill="url(#inkg)"/>
  <path d="M50 4 C46 14 40 20 34 28" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M52 2 q10 -6 18 2 q-9 6 -18 -2z" fill="#5FC27E"/>
  <ellipse cx="36" cy="54" rx="10" ry="12" fill="#fff"/><ellipse cx="64" cy="54" rx="10" ry="12" fill="#fff"/>
  <circle cx="38" cy="56" r="5.5" fill="#1B1B2F" class="eye"/><circle cx="62" cy="56" r="5.5" fill="#1B1B2F" class="eye"/>
  <circle cx="40" cy="53" r="2" fill="#fff"/><circle cx="64" cy="53" r="2" fill="#fff"/>
  <ellipse cx="26" cy="70" rx="6" ry="4" fill="#FF8FB1" opacity=".75"/><ellipse cx="74" cy="70" rx="6" ry="4" fill="#FF8FB1" opacity=".75"/>${mouth}</svg>`;
}
function buddy(text, { audio, mood = 'happy', cls = '' } = {}) {
  const b = h('div', { class: 'buddy ' + cls },
    h('div', { class: 'buddy-face', html: inkSVG(mood), title: '小墨' }),
    h('div', { class: 'buddy-say' }, h('span', null, text),
      audio ? h('button', { class: 'icon-btn sm', title: '听小墨说', onclick: e => { e.stopPropagation(); Voice.play(audio); } }, '🔊') : null));
  return b;
}
function sayUI(name) { const u = YW.ui && YW.ui[name]; if (u) Voice.play(u.a); }
function cheer() { sayUI(pick(['great', 'right', 'nice', 'super'], 1)[0]); }
