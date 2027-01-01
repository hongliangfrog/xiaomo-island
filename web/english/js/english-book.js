'use strict';
/* ============ 英语岛：课本逐栏目复刻（场景图 + 可点文字 + 对话动画 + 角色扮演配音 + 小游戏） ============ */
const KIND = {
  opener: ['🏝️', '单元开篇'], talk: ['💬', "Let's talk"], learn: ['🖼️', "Let's learn"], do: ['🤸', "Let's do"], chant: ['🥁', "Let's chant"],
  sing: ['🎵', "Let's sing"], letters: ['🔤', 'Letters and sounds'], spell: ['🔡', "Let's spell"], read: ['📖', 'Start to read'],
  check: ['✅', "Let's check"], story: ['📚', 'Story time'], play: ['🎲', "Let's play"], recycle: ['♻️', 'Recycle']
};
const ESU = Object.fromEntries(ES.units.map(u => [String(u.u), u]));
const PAGE_AR = ES.ar || 1304 / 1843;   // 外研版的页面比 PEP 稍宽
const DLG = { tk: 0 };
const ezhOn = () => Store.d.set.ezh !== false;
const pageSrc = p => ES.img + `p${String(p + ES.off).padStart(3, '0')}.webp`;
const secDone = (vol, id) => !!(Store.d.bk && Store.d.bk[id]);
function markSec(id, v = 1) { Store.d.bk ??= {}; Store.d.bk[id] = Math.max(Store.d.bk[id] || 0, v); Store.save(); }
const cast = w => ES.cast[w] || { n: '', c: '#666', e: '🙂' };
const ORIG = { a: null, b: null };   // 课本原声录音（外研版每个活动都有官方录音）
function stopOrig() { if (ORIG.a) { ORIG.a.pause(); ORIG.a = null; } if (ORIG.b) { ORIG.b.textContent = '🎧 原声'; ORIG.b.classList.remove('on'); ORIG.b = null; } }
function stopAll() { DLG.tk++; Voice.stop(); stopOrig(); }

/** 一张课本场景图：图片按栏目裁切，文字块上叠可点的热区（热区里有遮字用的盖板） */
function sceneView(sh, { onTap } = {}) {
  const span = sh.bottom - sh.top;
  const stage = h('div', { class: 'bk-stage', style: { aspectRatio: `${PAGE_AR} / ${span}`, width: `min(100%, calc(72vh * ${(PAGE_AR / span).toFixed(4)}))` } });
  const cam = h('div', { class: 'bk-cam' });
  cam.append(h('img', { class: 'bk-img', src: pageSrc(sh.p), alt: '', draggable: 'false', style: { top: (-sh.top / span * 100) + '%' } }));
  const hots = sh.items.map((it, i) => {
    const [x0, y0, x1, y1] = it.bb, px = 0.007, py = 0.004;
    const b = h('button', {
      class: 'bk-hot' + (it.k === 'i' ? ' ins' : '') + (it.a ? '' : ' mute'), title: it.zh || '',
      style: { left: (x0 - px) * 100 + '%', top: ((y0 - py - sh.top) / span * 100) + '%', width: (x1 - x0 + 2 * px) * 100 + '%', height: ((y1 - y0 + 2 * py) / span * 100) + '%', '--c': it.c || '#fff' }
    }, h('span', { class: 'bk-cover' }));
    b.onclick = e => { e.stopPropagation(); if (onTap) onTap(it, i, b); };
    cam.append(b);
    return b;
  });
  const chip = h('div', { class: 'bk-chip' });
  stage.append(cam, chip);
  return { stage, cam, hots, chip, sh, span, s: 1, tx: 0, ty: 0 };
}
/** 镜头推近到某个气泡附近（像动画片一样），s=1 回到全景 */
function camFocus(V, it, zoom = 1.5) {
  if (!it) { V.s = 1; V.tx = V.ty = 0; V.cam.style.transform = ''; return; }
  const [x0, y0, x1, y1] = it.bb, sp = V.span;
  const cx = (x0 + x1) / 2, cy = ((y0 + y1) / 2 - V.sh.top) / sp + 0.12;
  const s = Math.max(1, Math.min(zoom, sp > 0.6 ? zoom : 1 + (zoom - 1) * 0.5));
  const tx = Math.min(0, Math.max(1 - s, 0.5 - cx * s)), ty = Math.min(0, Math.max(1 - s, 0.5 - cy * s));
  Object.assign(V, { s, tx, ty });
  V.cam.style.transform = `translate(${tx * 100}%, ${ty * 100}%) scale(${s})`;
}
/** 说话人小牌子：放在气泡左上角（按镜头换算位置） */
function chipAt(V, it, w, me) {
  const c = cast(w), [x0, y0] = it.bb;
  const x = x0 * V.s + V.tx, y = (y0 - V.sh.top) / V.span * V.s + V.ty;
  V.chip.style.setProperty('--c', c.c);
  V.chip.className = 'bk-chip on' + (me ? ' me' : '');
  V.chip.innerHTML = '';
  V.chip.append(h('span', { class: 'e' }, c.e), me ? '轮到你：' + c.n : c.n);
  V.chip.style.left = Math.max(0, Math.min(80, x * 100)) + '%';
  V.chip.style.top = Math.max(9, y * 100) + '%';
}
/** 字幕条：头像 + 英文（逐词高亮）+ 中文 */
function subBar() {
  const el = h('div', { class: 'bk-sub' + (ezhOn() ? '' : ' nozh') });
  const who = h('div', { class: 'who' }), body = h('div', { class: 'grow' }), en = h('div', { class: 'en' }), zh = h('div', { class: 'zh' }), turn = h('div', { class: 'turn' });
  body.append(en, zh, turn); el.append(who, body);
  const S = {
    el, turn,
    show(it, w) {
      const c = w ? cast(w) : null;
      who.innerHTML = ''; el.style.setProperty('--c', c ? c.c : '#888');
      if (c) who.append(h('span', { class: 'e' }, c.e), c.n);
      en.innerHTML = ''; S.words = [];
      const t = it.t; let last = 0;
      t.replace(/[A-Za-z0-9'’-]+/g, (m, i) => { if (i > last) en.append(t.slice(last, i)); const sp = h('span', { class: 'w' }, m); sp.dataset.a = i; en.append(sp); S.words.push([i, sp]); last = i + m.length; return m; });
      if (last < t.length) en.append(t.slice(last));
      zh.textContent = it.zh || ''; turn.innerHTML = '';
    },
    mark(m) { for (const [i, sp] of S.words) sp.classList.toggle('hi', i >= m[1] && i < m[2]); },
    clear() { for (const [, sp] of S.words || []) sp.classList.remove('hi'); }
  };
  return S;
}
/** 播放一句：字幕逐词高亮。返回 false 表示被打断 */
function sayIt(it, S) {
  if (!it.a) return Promise.resolve(true);
  return Voice.play(it.a, { onMark: S && !it.s ? (i, m) => S.mark(m) : null }).then(ok => { if (S) S.clear(); return ok; });
}
/** 进度条等待（孩子开口说的时间），可以点"说完了"提前结束 */
function waitTurn(S, ms, tk, label = '🎤 该你说啦！') {
  return new Promise(res => {
    const bar = h('div', { class: 'bk-bar' }, h('i')), done = h('button', { class: 'btn sm' }, '说完了 ✓');
    S.turn.innerHTML = ''; S.turn.append(h('b', null, label), bar, done);
    const t0 = performance.now();
    const fin = v => { S.turn.innerHTML = ''; res(v); };
    done.onclick = () => fin(true);
    const loop = () => {
      if (tk !== DLG.tk) return fin(false);
      if (!document.body.contains(bar)) return;
      const p = (performance.now() - t0) / ms;
      bar.firstChild.style.width = Math.min(100, p * 100) + '%';
      if (p >= 1) fin(true); else requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
}


/* ---------- 录音（角色扮演配音）：浏览器不支持或没给权限就自动跳过 ---------- */
const Rec = {
  stream: null, mr: null, chunks: [],
  async start() {
    try {
      this.stream ??= await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = []; this.mr = new MediaRecorder(this.stream);
      this.mr.ondataavailable = e => this.chunks.push(e.data); this.mr.start(); return true;
    } catch (e) { console.warn('录音不可用', e); return false; }
  },
  stop() {
    return new Promise(res => {
      if (!this.mr || this.mr.state === 'inactive') return res(null);
      this.mr.onstop = () => res(URL.createObjectURL(new Blob(this.chunks, { type: this.mr.mimeType || 'audio/webm' })));
      this.mr.stop();
    });
  },
  off() { if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; } }
};
function playUrl(url, tk) {
  return new Promise(res => { const a = new Audio(url); a.onended = () => res(true); a.onerror = () => res(true); a.play().catch(() => res(true)); const chk = setInterval(() => { if (tk !== DLG.tk) { a.pause(); clearInterval(chk); res(false); } }, 200); a.addEventListener('ended', () => clearInterval(chk)); });
}

/** 对话动画。mode: watch 看动画 / echo 跟读 / role 角色扮演（role=角色id，rec=录音配音）/ dub 播放配音（dub: {行序号: 录音}） */
async function runDialog(V, S, lines, { mode = 'watch', role = null, rec = false, dub = null, onLine, zoom = 1.5 } = {}) {
  const tk = ++DLG.tk; Voice.stop();
  const mine = {}, V0 = V, Vs = uniq(lines.map(x => x.V || V0));
  scrollTo({ top: V0.stage.getBoundingClientRect().top + scrollY - 76, behavior: 'smooth' });
  Vs.forEach(W => W.hots.forEach(b => b.classList.remove('say')));
  lines.forEach(x => (x.V || V0).hots[x.i].classList.add('hid'));
  for (let k = 0; k < lines.length; k++) {
    const x = lines[k], it = x.it, me = role && it.w === role;
    if ((x.V || V0) !== V) { camFocus(V, null); V.chip.classList.remove('on'); V = x.V || V0; V.stage.scrollIntoView({ block: 'center', behavior: 'smooth' }); }   // 故事翻到下一页
    const b = V.hots[x.i];
    camFocus(V, it, zoom); V.chip.classList.remove('on');
    await sleep(k ? 650 : 400); if (tk !== DLG.tk) return null;
    b.classList.remove('hid'); b.classList.add('pop', 'say'); setTimeout(() => b.classList.remove('pop'), 500);
    chipAt(V, it, it.w, me); S.show(it, it.w); if (onLine) onLine(k);
    if (me && mode === 'role') {
      const ms = Voice.dur(it.a) * 1.5 + 1200;
      if (rec && await Rec.start()) { await waitTurn(S, ms, tk, '🔴 录音中，说吧！'); mine[k] = await Rec.stop(); }
      else await waitTurn(S, ms, tk);
    } else if (dub && dub[k]) {
      if (!await playUrl(dub[k], tk)) return null;
    } else {
      if (!await sayIt(it, S)) return null;
      if (mode === 'echo') { await sleep(250); if (!await waitTurn(S, Voice.dur(it.a) * 1.3 + 800, tk, '🗣 跟着说一遍')) return null; }
    }
    if (tk !== DLG.tk) return null;
    b.classList.remove('say');
    await sleep(350);
  }
  Vs.forEach(W => { camFocus(W, null); W.chip.classList.remove('on'); });
  lines.forEach(x => (x.V || V0).hots[x.i].classList.remove('hid'));
  return mine;
}
/** 听音找气泡：气泡都遮住，播一句，点出它在哪儿。返回正确率 */
async function quizDialog(V, S, lines, { onDone } = {}) {
  const tk = ++DLG.tk; let good = 0, V0 = V;
  const Vs = uniq(lines.map(x => x.V || V0)); lines.forEach(x => (x.V || V0).hots[x.i].classList.add('hid'));
  for (let k = 0; k < lines.length; k++) {
    const x = lines[k]; if (tk !== DLG.tk) return; V = x.V || V0;
    S.show({ t: '👂 听一听，这句话在哪个气泡里？点一点！', zh: `第 ${k + 1} / ${lines.length} 句` }, x.it.w);
    await sleep(300); await sayIt(x.it);
    let miss = 0;
    const ok = await new Promise(res => {
      Vs.forEach(W => W.hots.forEach((b, i) => {
        b.onclick = e => {
          e.stopPropagation(); if (tk !== DLG.tk) return res(false);
          if (W === V && i === x.i) { res(true); return; }
          if (!lines.some(y => (y.V || V0) === W && y.i === i)) return;
          miss++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 400); Sfx.bad();
          if (miss >= 2) { V.hots[x.i].classList.add('say'); }
        };
      }));
      S.turn.append(h('button', { class: 'btn ghost sm', onclick: () => sayIt(x.it) }, '🔊 再听一遍'));
    });
    if (tk !== DLG.tk) return;
    const b = V.hots[x.i]; b.classList.remove('hid', 'say'); b.classList.add('good', 'pop'); Sfx.ok();
    if (miss === 0) good++;
    S.show(x.it, x.it.w); await sayIt(x.it, S); b.classList.remove('good');
  }
  Vs.forEach(W => W.hots.forEach(b => { b.onclick = null; }));
  const rate = good / Math.max(1, lines.length);
  if (onDone) onDone(rate);
  return rate;
}

/** 听音点一点：随机播放栏目里的词句，点出对应的文字块。返回正确率 */
async function tapGame(Vs, S, pool, { rounds = 6, onDone } = {}) {
  const tk = ++DLG.tk; let good = 0;
  const qs = shuffle(pool).slice(0, Math.min(rounds, pool.length));
  for (let k = 0; k < qs.length; k++) {
    const q = qs[k]; if (tk !== DLG.tk) return;
    S.show({ t: '👂 听一听，点出你听到的那一个！', zh: `第 ${k + 1} / ${qs.length} 题` });
    q.V.stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await sleep(300); await sayIt(q.it);
    let miss = 0;
    await new Promise(res => {
      Vs.forEach(V => V.hots.forEach((b, i) => {
        b.onclick = e => {
          e.stopPropagation(); if (tk !== DLG.tk) return res();
          const it = V.sh.items[i];
          if (V === q.V && i === q.i || it.t === q.it.t) { res(); return; }
          if (!it.a || it.k === 'i') return;
          miss++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 400); Sfx.bad();
          if (miss >= 2) q.V.hots[q.i].classList.add('say');
        };
      }));
      S.turn.append(h('button', { class: 'btn ghost sm', onclick: () => sayIt(q.it) }, '🔊 再听一遍'));
    });
    if (tk !== DLG.tk) return;
    const b = q.V.hots[q.i]; b.classList.remove('say', 'hid'); b.classList.add('good', 'pop'); Sfx.ok();
    if (!miss) good++;
    S.show(q.it); await sayIt(q.it, S); await sleep(200); b.classList.remove('good');
  }
  const rate = good / Math.max(1, qs.length);
  S.show({ t: `🎉 答对 ${good} / ${qs.length}`, zh: rate >= .8 ? '太棒了！' : '再练一次会更好！' });
  if (onDone) onDone(rate);
  return rate;
}
/** 顺序朗读（歌谣、儿歌逐行跟唱；loop=循环） */
async function readAll(Vs, S, list, { echo = false } = {}) {
  const tk = ++DLG.tk;
  for (const q of list) {
    if (tk !== DLG.tk) return false;
    const b = q.V.hots[q.i]; b.classList.add('say'); S.show(q.it);
    q.V.stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const ok = await sayIt(q.it, S); b.classList.remove('say');
    if (!ok) return false;
    if (echo && !await waitTurn(S, Voice.dur(q.it.a) * 1.2 + 700, tk, '🗣 跟着说')) return false;
    await sleep(250);
  }
  return true;
}
/** 栏目里能拿来"听音点一点"的文字块（去掉说明文字、重复的、没声音的） */
function poolOf(Vs) {
  const seen = new Set(), out = [];
  for (const V of Vs) V.sh.items.forEach((it, i) => { if (it.a && it.k !== 'i' && !seen.has(it.t) && it.t.length > 1) { seen.add(it.t); out.push({ V, i, it }); } });
  return out;
}
const lineList = Vs => Vs.flatMap(V => V.sh.items.map((it, i) => ({ V, i, it }))).filter(q => q.it.a);
function dlgLines(V) { return V.sh.items.map((it, i) => ({ i, it })).filter(x => x.it.o !== undefined).sort((a, b) => a.it.o - b.it.o); }
/** 跨几张图的对话（外研版的故事常常占两页）：每句带上它在哪张图 */
function dlgLinesAll(Vs) { return Vs.flatMap(V => V.sh.items.map((it, i) => ({ V, i, it }))).filter(x => x.it.o !== undefined).sort((a, b) => a.it.o - b.it.o); }

const secTitle = s => (s.part ? s.part + ' · ' : '') + (s.kind === 'opener' ? '单元开篇 Unit opener' : s.name);
/** 🎧 原声：播放课本配套的官方录音（整段），再点一下停 */
function origBtn(s) {
  const b = h('button', { class: 'btn soft sm', title: '课本配套的官方录音' }, '🎧 原声');
  b.onclick = () => { if (ORIG.b === b) return stopOrig(); stopAll(); const a = new Audio(ES.orig + s.orig + '.mp3'); ORIG.a = a; ORIG.b = b; b.textContent = '⏸ 停'; b.classList.add('on'); a.onended = () => stopOrig(); a.play().catch(() => { stopOrig(); toast('录音放不出来'); }); if (window.Brain) Brain.ev('orig', { id: s.id }); };
  return b;
}
/** 一个栏目：场景图 + 工具条 + 字幕（+ 对话台词表） */
function viewSec(box, U, s, { uN, next, prev } = {}) {
  stopAll(); box.innerHTML = '';
  const S = subBar();
  const tap = (it, i, b) => { stopAll(); V0 && camFocus(V0, null); b.classList.remove('hid'); b.classList.add('say'); S.show(it, it.w); sayIt(it, S).then(() => b.classList.remove('say')); };
  const Vs = s.shots.map(sh => sceneView(sh, { onTap: tap })), V0 = Vs[0];
  const k = KIND[s.kind] || ['📄', s.name];
  box.append(h('div', { class: 'bk-head' }, h('span', { style: { fontSize: '30px' } }, k[0]), h('h2', null, secTitle(s)),
    h('span', { class: 'muted' }, (s.zh && s.kind !== 'opener' ? s.zh + ' · ' : '') + `课本第 ${uniq(s.shots.map(x => x.p)).join('、')} 页`), h('a', { class: 'btn ghost sm', href: BOOKE(s.shots[0].p), target: '_blank' }, '📕 看原页')));
  const tools = h('div', { class: 'bk-tools' }); box.append(tools);
  let tlist = null;
  const zhBtn = h('button', { class: 'btn ghost sm' + (ezhOn() ? ' on' : ''), title: '显示/隐藏中文' }, '中文');
  zhBtn.onclick = () => { Store.d.set.ezh = !ezhOn(); Store.save(); zhBtn.classList.toggle('on', ezhOn()); S.el.classList.toggle('nozh', !ezhOn()); if (tlist) tlist.classList.toggle('nozh', !ezhOn()); };
  Vs.forEach(V => box.append(V.stage));
  box.append(S.el);
  const btn = (txt, fn, cls = 'btn sm') => h('button', { class: cls, onclick: fn }, txt);
  if (s.dlg) {
    const lines = dlgLinesAll(Vs), who = uniq(lines.map(x => x.it.w));
    let role = null, rec = false, dub = null;
    const castBar = h('div', { class: 'bk-cast' }, h('span', { class: 'muted', style: { alignSelf: 'center' } }, '选一个角色来扮演：'));
    who.forEach(w => { const c = cast(w); const b = h('button', { style: { '--c': c.c } }, h('span', { class: 'e' }, c.e), c.n); b.onclick = () => { role = role === w ? null : w; $$('button', castBar).forEach(x => x.classList.remove('on')); if (role) b.classList.add('on'); roleBtn.disabled = !role; }; castBar.append(b); });
    const dubRow = h('div', { class: 'bk-dub' });
    const hl = k2 => { if (tlist) [...tlist.children].forEach((e, j) => e.classList.toggle('on', j === k2)); };
    const watch = async mode => { dubRow.innerHTML = ''; const r = await runDialog(V0, S, lines, { mode, onLine: hl, zoom: s.kind === 'story' || s.kind === 'recycle' ? 1.45 : 1.25 }); hl(-1); if (r) { markSec(s.id); S.show({ t: mode === 'echo' ? '👏 跟读完成！' : '🎬 看完啦！试试选一个角色来扮演吧。', zh: '' }); } };
    const roleBtn = btn('🎭 开始扮演', async () => {
      if (!role) return toast('先在下面选一个角色');
      dubRow.innerHTML = '';
      const mine = await runDialog(V0, S, lines, { mode: 'role', role, rec, onLine: hl, zoom: 1.5 }); hl(-1);
      if (!mine) return;
      markSec(s.id, 2); S.show({ t: `🌟 你扮演了 ${cast(role).n}！`, zh: rec ? '听听你的配音吧' : '' });
      if (Object.keys(mine).length) { dub = mine; dubRow.append(btn('▶ 听我的配音', () => runDialog(V0, S, lines, { mode: 'dub', dub, onLine: hl }).then(() => hl(-1)), 'btn sm soft'), h('span', { class: 'muted' }, '你的声音 + 其他角色的声音，像一部小电影')); }
    });
    roleBtn.disabled = true;
    const recBtn = btn('🎙 录音配音：关', () => { rec = !rec; recBtn.textContent = '🎙 录音配音：' + (rec ? '开' : '关'); recBtn.classList.toggle('on', rec); }, 'btn ghost sm');
    tools.append(btn('▶ 看动画', () => watch('watch')), btn('🗣 跟读', () => watch('echo'), 'btn soft sm'), roleBtn, recBtn,
      btn('🎯 听音找气泡', () => quizDialog(V0, S, shuffle(lines).slice(0, 6), { onDone: r => { markSec(s.id, r >= .8 ? 3 : 1); S.show({ t: `🎯 一次找对 ${Math.round(r * 100)}%`, zh: '' }); } }), 'btn soft sm'),
      btn('⏹', stopAll, 'btn ghost sm'), zhBtn, s.orig ? origBtn(s) : null, window.tabCoach && !/^R/.test(String(s.id)) ? h('a', { class: 'btn soft sm', href: `#/u/${String(s.id).split('-')[0]}/coach/${s.id}`, title: '小墨演其他角色，你来说，AI 听你说得对不对' }, '🤖 AI 陪练') : null);
    box.insertBefore(castBar, Vs[0].stage); box.append(dubRow);
    tlist = h('div', { class: 'bk-lines' + (ezhOn() ? '' : ' nozh') });
    lines.forEach(x => { const c = cast(x.it.w); tlist.append(h('div', { class: 'bk-line', style: { '--c': c.c }, onclick: () => { stopAll(); camFocus(x.V, x.it, 1.35); S.show(x.it, x.it.w); x.V.hots[x.i].classList.remove('hid'); sayIt(x.it, S); } }, h('span', { class: 'n' }, c.e + ' ' + c.n), h('span', { class: 't' }, x.it.t), h('span', { class: 'z' }, x.it.zh || ''))); });
    box.append(tlist);
    S.show({ t: '点"▶ 看动画"，课本里的人物会一句一句说给你听。', zh: '也可以直接点图上的气泡。' });
  } else {
    const all = lineList(Vs), pool = poolOf(Vs);
    const song = s.kind === 'chant' || s.kind === 'sing';
    let hid = false;
    const hideBtn = btn('🙈 遮住文字', () => { hid = !hid; Vs.forEach(V => V.hots.forEach((b, i) => b.classList.toggle('hid', hid && V.sh.items[i].k !== 'i' && !!V.sh.items[i].a))); hideBtn.classList.toggle('on', hid); }, 'btn ghost sm');
    tools.append(btn(song ? '▶ 从头唱一遍' : '▶ 全部听一遍', () => readAll(Vs, S, all).then(ok => ok && markSec(s.id))),
      btn('🗣 一句一句跟读', () => readAll(Vs, S, all, { echo: true }).then(ok => ok && markSec(s.id)), 'btn soft sm'));
    if (pool.length >= 3) tools.append(btn('🎯 听音点一点', () => tapGame(Vs, S, pool, { onDone: r => markSec(s.id, r >= .8 ? 3 : 1) }), 'btn soft sm'));
    tools.append(hideBtn, btn('⏹', stopAll, 'btn ghost sm'), zhBtn);
    if (s.orig) tools.insertBefore(origBtn(s), tools.firstChild);
    S.show({ t: pool.length ? '点一点图上的英文，就能听到读音。' : '看看课本这一部分，和爸爸妈妈一起做一做。', zh: KIND[s.kind] ? '' : '' });
  }
  box.append(h('div', { class: 'bk-nav' }, prev ? h('a', { class: 'btn ghost', href: prev }, '← 上一部分') : h('span'), next ? h('a', { class: 'btn', href: next }, '下一部分 →') : h('span')));
  onLeave(stopAll);
  return { Vs, S };
}
/** 单元的"课本"页签：左边栏目目录，右边当前栏目 */
function tabBook(panel, u, secId) {
  const U = ESU[String(u.n)];
  if (!U) { panel.append(h('p', null, '这一单元没有课本数据。')); return; }
  const i = Math.max(0, U.secs.findIndex(s => s.id === secId)), cur = U.secs[i];
  const href = s => `#/u/${u.n}/book/${s.id}`;
  const list = h('nav', { class: 'bk-list' }, ...U.secs.flatMap((s, k) => [s.grp && s.grp !== (U.secs[k - 1] || {}).grp ? h('div', { class: 'bk-grp' }, s.grp) : null, h('a', { class: 'bk-li' + (s === cur ? ' on' : ''), href: href(s) },
    h('span', { class: 'k' }, (KIND[s.kind] || ['📄'])[0]), s.part ? h('span', { class: 'pt' }, s.part) : null,
    h('span', { class: 'nm', title: s.name }, s.kind === 'opener' ? '单元开篇' : s.zh || s.name), Store.d.bk && Store.d.bk[s.id] ? h('span', { class: 'ok' }, '✓') : null, h('span', { class: 'pg' }, 'p' + s.shots[0].p))]).filter(Boolean));
  const main = h('div', { class: 'bk-main' });
  panel.append(h('div', { class: 'bk-wrap' }, list, main));
  viewSec(main, U, cur, { uN: u.n, prev: i > 0 ? href(U.secs[i - 1]) : null, next: i + 1 < U.secs.length ? href(U.secs[i + 1]) : null });
  setTimeout(() => { const on = $('.bk-li.on', list); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 50);
}
