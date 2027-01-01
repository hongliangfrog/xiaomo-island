'use strict';
/* ============ 小墨的嘴和耳朵：说话（本机服务合成 → 浏览器自带语音 → 只显示文字）、听（录音 → 本机识别）、想（大模型流式） ============ */
const XS = (() => { try { return Object.assign({ voice: true, rate: 1, auto: true }, JSON.parse(localStorage.getItem('xm-set') || '{}')); } catch (e) { return { voice: true, rate: 1, auto: true }; } })();
const saveXS = () => localStorage.setItem('xm-set', JSON.stringify(XS));
const AGENT_BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
const XNet = {
  ok: null, info: null, _p: null,
  /** 看看本机服务在不在（结果缓存 20 秒） */
  ping(force) {
    if (!window.XM_API || !window.XM_TOKEN) { this.ok = false; return Promise.resolve(false); }
    if (this._p && !force && Date.now() - this._t < 20000) return this._p;
    this._t = Date.now();
    return this._p = fetch(XM_API + '/api/ping', { headers: { 'X-XM-Token': XM_TOKEN } }).then(r => r.json()).then(j => { this.ok = !!j.ok; this.info = j; return this.ok; }).catch(() => { this.ok = false; return false; });
  },
  post(path, body, raw) { return fetch(XM_API + path, { method: 'POST', headers: { 'X-XM-Token': XM_TOKEN, 'Content-Type': raw ? 'application/octet-stream' : 'application/json' }, body: raw ? body : JSON.stringify(body) }); }
};
/* ---------- 说 ---------- */
const XVoice = {
  el: new Audio(), tk: 0, q: [], playing: false, cache: new Map(), speaking: false, _end: [],
  VOICE: { zh: ['zh-CN-XiaoxiaoNeural', '-5%', '+0Hz'], en: ['en-US-AnaNeural', '-10%', '+0Hz'] },
  /** 把一段话切成句子（每句不太长，合成快） */
  split(t) {
    const out = []; let cur = '';
    for (const ch of String(t).replace(/\s+/g, ' ')) {
      cur += ch;
      if (/[。！？!?；;\n]/.test(ch) || (cur.length > 46 && /[，,、：:]/.test(ch))) { if (cur.trim()) out.push(cur.trim()); cur = ''; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out.filter(s => /[\p{L}\p{N}]/u.test(s));
  },
  clean(t) { return String(t).replace(/<[^>]+>/g, '').replace(/[*#_`>|]+/g, '').replace(/⟦⟧/g, '多少').replace(/[（(]\s*[）)]/g, '多少').replace(/\s*[=＝]\s*$/, '等于多少').replace(/×/g, '乘').replace(/÷/g, '除以').replace(/−/g, '减').replace(/(\d)\s*-\s*(\d)/g, '$1减$2').replace(/(\d)\s*\+\s*(\d)/g, '$1加$2').replace(/(\d)\s*=\s*/g, '$1等于'); },
  lang(t) { const zh = (t.match(/[\u4e00-\u9fff]/g) || []).length, en = (t.match(/[A-Za-z]/g) || []).length; return en > zh * 1.5 ? 'en' : 'zh'; },
  /** 拿到一句话的音频地址：先找本地预先录好的，再找本机服务 */
  async url(s, v) {
    const k = v.join('|') + '|' + s;
    if (this.cache.has(k)) return this.cache.get(k);
    if (window.XM_LINES && XM_LINES[s] && v[0] === this.VOICE.zh[0]) { const u = AGENT_BASE + 'audio/' + XM_LINES[s] + '.mp3'; this.cache.set(k, u); return u; }
    if (!(await XNet.ping())) return null;
    const p = XNet.post('/api/tts', { text: s, voice: v[0], rate: v[1], pitch: v[2] }).then(r => r.ok ? r.blob() : null).then(b => b && URL.createObjectURL(b)).catch(() => null);
    this.cache.set(k, p); if (this.cache.size > 300) this.cache.delete(this.cache.keys().next().value);
    return p;
  },
  /** 说一段话。opts: {voice:[name, rate, pitch] | 'en' | 'zh', onSentence(i, s)} 返回 Promise（说完或被打断） */
  say(text, opts = {}) {
    this.stop();
    if (!XS.voice || !text) return Promise.resolve(false);
    const tk = this.tk, ss = this.split(this.clean(text));
    const v = Array.isArray(opts.voice) ? opts.voice : this.VOICE[opts.voice || this.lang(text)];
    return this._run(tk, ss, v, opts);
  },
  /** 一边收到文字一边说（大模型流式输出） */
  stream(opts = {}) {
    this.stop();
    const tk = this.tk, v = Array.isArray(opts.voice) ? opts.voice : this.VOICE[opts.voice || 'zh'];
    let buf = '', done = false, wake = null; const ss = [];
    const pull = async () => { while (true) { if (ss.length) return ss.shift(); if (done) return null; await new Promise(r => wake = r); } };
    const runP = (async () => {
      let next = null, i = 0;
      while (tk === this.tk) {
        const s = next ? await next : await pull(); if (s === null || s === undefined) break;
        const u = await this.url(s, v);
        const n2 = pull(); next = n2; n2.then(x => { if (x) this.url(x, v); });
        if (tk !== this.tk) break;
        if (u) { if (opts.onSentence) opts.onSentence(i, s); await this._play(u, tk); } else if (!(await this._synth(s, v, tk))) break;
        i++;
      }
      return tk === this.tk;
    })();
    return {
      push: t => { if (!XS.voice) return; buf += this.clean(t); const parts = this.split(buf); const tail = /[。！？!?；;\n]$/.test(buf) ? '' : parts.pop() || ''; ss.push(...parts); buf = tail; if (wake) { wake(); wake = null; } },
      end: () => { if (buf.trim()) ss.push(buf.trim()); buf = ''; done = true; if (wake) { wake(); wake = null; } return runP; }
    };
  },
  async _run(tk, ss, v, opts) {
    this.speaking = true; if (window.XM) XM.speaking(true);
    let ok = true;
    for (let i = 0; i < ss.length && tk === this.tk; i++) {
      const u = await this.url(ss[i], v); if (i + 1 < ss.length) this.url(ss[i + 1], v);
      if (tk !== this.tk) { ok = false; break; }
      if (opts.onSentence) opts.onSentence(i, ss[i]);
      if (u) await this._play(u, tk); else if (!(await this._synth(ss[i], v, tk))) { ok = false; break; }
    }
    if (tk === this.tk) { this.speaking = false; if (window.XM) XM.speaking(false); }
    return ok && tk === this.tk;
  },
  _play(u, tk) {
    return new Promise(res => {
      if (typeof Voice !== 'undefined') Voice.stop();
      const el = this.el; el.src = u; el.playbackRate = XS.rate || 1;
      const fin = () => { el.onended = el.onerror = null; clearInterval(iv); res(); };
      el.onended = fin; el.onerror = fin;
      const iv = setInterval(() => { if (tk !== this.tk) { el.pause(); fin(); } }, 120);
      el.play().catch(fin);
    });
  },
  /** 浏览器自带的语音（没有本机服务时用） */
  _synth(s, v, tk) {
    const ss = window.speechSynthesis; if (!ss) return Promise.resolve(false);
    const lang = v[0].slice(0, 5), vs = ss.getVoices().filter(x => x.lang && x.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
    if (!vs.length) return Promise.resolve(false);
    return new Promise(res => { const u = new SpeechSynthesisUtterance(s); u.voice = vs.find(x => x.lang.replace('_', '-') === lang) || vs[0]; u.rate = (XS.rate || 1) * 0.95; u.onend = u.onerror = () => res(tk === this.tk); ss.speak(u); });
  },
  stop() { this.tk++; this.el.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); if (this.speaking) { this.speaking = false; if (window.XM) XM.speaking(false); } },
  busy() { return this.speaking || (typeof Voice !== 'undefined' && Voice.el && !Voice.el.paused); }
};
/* ---------- 听：点一下开始说，说完停一会儿就自动结束 ---------- */
const XEar = {
  stream: null, rec: null, on: false,
  supported() { return !!(navigator.mediaDevices && window.MediaRecorder); },
  /** 返回 Promise<{text, ok, why}>；onLevel(0..1) 用来画音量 */
  async listen({ lang = 'zh', maxMs = 12000, onLevel, onState } = {}) {
    if (this.on) { this.stopNow && this.stopNow(); return { ok: false, why: 'busy' }; }
    if (!this.supported()) return { ok: false, why: 'nomic' };
    if (!(await XNet.ping()) || !(XNet.info && XNet.info.asr)) return { ok: false, why: 'offline' };
    try { this.stream = this.stream && this.stream.active ? this.stream : await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); } catch (e) { return { ok: false, why: 'denied' }; }
    XVoice.stop(); if (typeof Voice !== 'undefined') Voice.stop();
    this.on = true; onState && onState('listen');
    const chunks = [], mr = this.rec = new MediaRecorder(this.stream);
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const ac = new (window.AudioContext || window.webkitAudioContext)(), src = ac.createMediaStreamSource(this.stream), an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const buf = new Float32Array(an.fftSize); let spoke = false, quiet = 0, t0 = performance.now(), last = t0;
    const done = new Promise(res => { mr.onstop = res; });
    this.stopNow = () => { if (mr.state === 'recording') mr.stop(); };
    mr.start(200);
    const loop = () => {
      if (mr.state !== 'recording') return;
      an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const rms = Math.sqrt(s / buf.length), lvl = Math.min(1, rms * 12);
      onLevel && onLevel(lvl);
      const now = performance.now(), dt = now - last; last = now;
      if (lvl > 0.12) { spoke = true; quiet = 0; } else if (spoke) quiet += dt;
      if ((spoke && quiet > 1300) || now - t0 > maxMs || (!spoke && now - t0 > 6000)) { mr.stop(); return; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    await done; ac.close(); this.on = false; onLevel && onLevel(0);
    if (!spoke || !chunks.length) { onState && onState('idle'); return { ok: false, why: 'silent' }; }
    onState && onState('think');
    try {
      const r = await XNet.post('/api/asr?lang=' + lang, new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), true).then(r => r.json());
      onState && onState('idle');
      return r.ok && r.text ? { ok: true, text: r.text } : { ok: false, why: 'silent' };
    } catch (e) { onState && onState('idle'); return { ok: false, why: 'offline' }; }
  },
  release() { if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; } }
};
/* ---------- 想：大模型（流式） ---------- */
const XLLM = {
  /** 返回 Promise<{text, src}>；onText(增量, 全文) */
  async chat({ system, messages, max_tokens = 300, temperature = 0.6, onText, signal }) {
    if (!(await XNet.ping())) throw new Error('offline');
    const r = await fetch(XM_API + '/api/chat', { method: 'POST', signal, headers: { 'X-XM-Token': XM_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ system, messages, max_tokens, temperature }) });
    if (!r.ok || !r.body) throw new Error('http ' + r.status);
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', src = '';
    while (true) {
      const { value, done } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 2);
        if (!line.startsWith('data:')) continue;
        let ev; try { ev = JSON.parse(line.slice(5)); } catch (e) { continue; }
        if (ev.t === 'text') { text += ev.d; onText && onText(ev.d, text); } else if (ev.t === 'start' || ev.t === 'done') src = ev.src || src; else if (ev.t === 'error') throw new Error(ev.msg);
      }
    }
    return { text, src };
  },
  /** 让模型只回一段 JSON（英语陪练、评价孩子的解释） */
  async json(o) {
    const r = await this.chat(Object.assign({ temperature: 0.4 }, o));
    const m = r.text.match(/\{[\s\S]*\}/);
    if (!m) throw new Error('nojson');
    try { return JSON.parse(m[0]); } catch (e) { return JSON.parse(m[0].replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')); }
  }
};
window.XS = XS; window.XNet = XNet; window.XVoice = XVoice; window.XEar = XEar; window.XLLM = XLLM;
