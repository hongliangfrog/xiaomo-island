'use strict';
/* ============ 语文：口语交际、习作、语文园地、快乐读书吧 —— 课本原页 + 点读 + 背一背 + 写作本 + 录音 ============ */
const XICO = { '口语交际': '🗣️', '习作': '✏️', '语文园地': '🌱', '快乐读书吧': '📚', '习作例文': '📝', '综合性学习': '🧭' };
const XPAGE_AR = 1304 / 1843;
const xid = x => `${x.kind}:${x.title}`;
function xPage(p) { return `../books/${BOOKDIR}/语文/img/p${String(p + (YW.offset || 5)).padStart(3, '0')}.webp`; }
/** 一页课本：整页图 + 每段文字的热区（点一点就读） */
function xView(pg, onTap) {
  const stage = h('div', { class: 'x-stage', style: { width: `min(100%, calc(80vh * ${XPAGE_AR.toFixed(4)}))` } }, h('img', { src: xPage(pg.p), alt: '', draggable: 'false' }));
  const hots = pg.items.map((it, i) => {
    const [x0, y0, x1, y1] = it.bb, b = h('button', { class: 'x-hot' + (it.h ? ' head' : '') + (it.a ? '' : ' mute'), style: { left: (x0 - 0.006) * 100 + '%', top: (y0 - 0.004) * 100 + '%', width: (x1 - x0 + 0.012) * 100 + '%', height: (y1 - y0 + 0.008) * 100 + '%' } }, h('span', { class: 'x-cover' }));
    b.onclick = () => onTap(it, b, i); stage.append(b); return b;
  });
  return { stage, hots, pg };
}
function viewExtra(main, idx) {
  const x = YWX[idx]; if (!x) { go('#/'); return; }
  const tk = { n: 0 }, sub = h('div', { class: 'x-sub' }, '点一点课本上的文字，就会读给你听。');
  const say = (it, b) => { tk.n++; Voice.stop(); $$('.x-hot.say').forEach(e => e.classList.remove('say')); if (b) b.classList.add('say'); sub.textContent = it.t; return Voice.play(it.a).then(ok => { if (b) b.classList.remove('say'); return ok; }); };
  const Vs = x.pages.map(pg => xView(pg, (it, b) => { b.classList.remove('hid'); if (it.a) say(it, b); }));
  const all = Vs.flatMap(V => V.pg.items.map((it, i) => ({ it, b: V.hots[i] }))).filter(q => q.it.a);
  main.append(h('section', { class: 'card les-hero' }, h('div', { class: 'txt' }, h('span', { class: 'pill' }, `第 ${x.unit} 单元 · ${x.kind}`), h('h1', null, (XICO[x.kind] || '📄') + ' ' + x.title),
    h('div', { class: 'row' }, h('a', { class: 'btn ghost sm', href: BOOK(x.page), target: '_blank' }, `📕 看原书 第${x.page}页`), h('a', { class: 'btn ghost sm', href: '#/u/' + x.unit }, '← 回到单元')))));
  const panel = h('section', { class: 'card panel' }); main.append(panel);
  const tools = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } });
  const readAll = async () => { const my = ++tk.n; Voice.stop(); for (const q of all) { if (my !== tk.n) return false; $$('.x-hot.say').forEach(e => e.classList.remove('say')); q.b.classList.add('say'); q.b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); sub.textContent = q.it.t; const ok = await Voice.play(q.it.a); q.b.classList.remove('say'); if (!ok || my !== tk.n) return false; await sleep(250); } return true; };
  tools.append(h('button', { class: 'btn sm', onclick: () => readAll().then(ok => ok && Store.mark && Store.mark('x' + idx, 'read')) }, '▶ 从头读一遍'), h('button', { class: 'btn ghost sm', onclick: () => { tk.n++; Voice.stop(); } }, '⏹ 停'));
  // 日积月累：把"日积月累"下面的几段遮住，背一背
  const memo = Vs.flatMap(V => { const k = V.pg.items.findIndex(it => it.t.startsWith('日积月累')); return k < 0 ? [] : V.hots.slice(k + 1).map((b, i) => ({ b, it: V.pg.items[k + 1 + i] })); }).filter(q => q.it.a);
  if (memo.length) tools.append(h('button', { class: 'btn soft sm', onclick: () => { memo.forEach(q => q.b.classList.add('hid')); sub.textContent = '日积月累遮住了：先自己背，背不出就点一下看看。'; } }, '🙈 背一背日积月累'));
  panel.append(tools, h('div', { class: 'x-pages' }, ...Vs.map(V => V.stage)), sub);
  if (x.kind === '习作' || x.kind === '习作例文') panel.append(writePad(x));
  if (x.kind === '口语交际') panel.append(talkPad(x));
  if (x.kind === '快乐读书吧') panel.append(h('div', { class: 'x-box' }, h('h3', null, '📚 我的读书记录'), bookLog(x)));
  if (window.XSPECIAL && XSPECIAL[x.title]) panel.append(XSPECIAL[x.title](x, idx));   // 四到六年级：综合性学习等板块的互动（js/special-{书号}.js 里登记）
  const G = x.kind === '语文园地' && UNIT[x.unit] && UNIT[x.unit].garden;   // 新版：语文园地里也有要认、要写的字
  if (G) {
    const fake = { shizi: G.shizi, xiezi: G.xiezi };
    const chip = (c, write) => h('button', { class: 'chip', style: { fontFamily: 'var(--kai)', fontSize: '26px', padding: '6px 12px' }, title: write ? '要会写' : '要认识',
      onclick: e => { Voice.play(c.a); charPop(e.currentTarget, c.c, c.py, { lesson: fake }); } }, c.c, h('small', { style: { fontSize: '13px', marginLeft: '4px', opacity: .7 } }, c.py));
    panel.append(h('div', { class: 'x-box' }, h('h3', null, '🔤 这个语文园地要学的字'),
      h('p', { class: 'muted' }, '点一个字：听读音，看笔顺，再跟着写一写。'),
      G.xiezi.length ? h('div', { class: 'chips' }, '✍️ 会写：', ...G.xiezi.map(c => chip(c, true))) : null,
      G.shizi.filter(c => !G.xiezi.some(w => w.c === c.c)).length ? h('div', { class: 'chips' }, '👀 会认：', ...G.shizi.filter(c => !G.xiezi.some(w => w.c === c.c)).map(c => chip(c, false))) : null,
      G.ciyu.length ? h('div', { class: 'chips' }, '📗 词语：', ...G.ciyu.map(w => h('button', { class: 'chip', onclick: () => Voice.play(w.a) }, w.w))) : null));
  }
  onLeave(() => { tk.n++; Voice.stop(); });
}
/** 写作本：自动保存，数字数 */
function writePad(x, onEnough) {
  Store.d.writing ??= {};
  const k = xid(x), ta = h('textarea', { class: 'x-ta', placeholder: '在这里写你的习作……写完可以读给爸爸妈妈听。', rows: 10 }), cnt = h('span', { class: 'muted' });
  ta.value = Store.d.writing[k] || '';
  const upd = () => { const n = ta.value.replace(/\s/g, '').length; cnt.textContent = `已经写了 ${n} 个字`; Store.d.writing[k] = ta.value; Store.save(); if (onEnough && n >= 60) onEnough(); };
  ta.oninput = upd; upd();
  return h('div', { class: 'x-box' }, h('h3', null, '✍️ 我的写作本'), h('p', { class: 'muted' }, '先说清楚要写什么，再一句一句写下来。写完读一读，把不通顺的地方改一改。'), ta, h('div', { class: 'row' }, cnt));
}
/** 口语交际：录下自己说的话，再听一听 */
function talkPad(x, onDone) {
  const box = h('div', { class: 'x-box' }, h('h3', null, '🎙️ 说一说，录下来听听'), h('p', { class: 'muted' }, '照着课本上的提示，先想好要说什么，再按"开始录音"。'));
  const list = h('div', { class: 'row' }); let mr = null, chunks = [], stream = null;
  const b = h('button', { class: 'btn sm' }, '🔴 开始录音');
  b.onclick = async () => {
    if (mr && mr.state === 'recording') { mr.stop(); return; }
    try { stream ??= await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('没有拿到麦克风，可以直接对着家人说一说'); if (onDone) onDone(); return; }
    chunks = []; mr = new MediaRecorder(stream); mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => { const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); const n = list.children.length + 1; list.append(h('button', { class: 'btn soft sm', onclick: () => new Audio(url).play() }, `▶ 第 ${n} 次`)); b.textContent = '🔴 再录一次'; if (onDone) onDone(); };
    mr.start(); b.textContent = '⏹ 说完了'; Sfx.tap();
  };
  onLeave(() => { if (stream) stream.getTracks().forEach(t => t.stop()); });
  box.append(h('div', { class: 'row' }, b, onDone ? h('button', { class: 'btn ghost sm', onclick: onDone }, '我已经说给家人听了 ✓') : null), list);
  return box;
}
function bookLog(x, onDone) {
  Store.d.books ??= {};
  const k = xid(x), ta = h('input', { class: 'x-in', placeholder: '我想读 / 我读过的书：', value: Store.d.books[k] || '' });
  ta.oninput = () => { Store.d.books[k] = ta.value; Store.save(); if (onDone && ta.value.trim().length >= 2) onDone(); };
  return ta;
}
/* ---------- 闯关：每个板块一关 ---------- */
function EXTRA_LEVELS() {
  return YWX.map((x, i) => {
    const steps = [{ ico: '📖', name: '听一听', run: p => questXRead(p, i) }];
    if (x.kind === '语文园地') steps.push({ ico: '🙈', name: '背一背', run: p => questXMemo(p, i) });
    if (x.kind === '习作') steps.push({ ico: '✍️', name: '写一写', run: p => { p.innerHTML = ''; p.append(writePad(x, once(() => Quest.signal(1))), h('div', { class: 'row', style: { justifyContent: 'center' } }, h('span', { class: 'muted' }, '写满 60 个字就能过关（可以以后接着写）'))); } });
    if (x.kind === '口语交际') steps.push({ ico: '🎙️', name: '说一说', run: p => { p.innerHTML = ''; p.append(talkPad(x, once(() => Quest.signal(1)))); } });
    if (x.kind === '快乐读书吧') steps.push({ ico: '📚', name: '记一记', run: p => { p.innerHTML = ''; p.append(h('div', { class: 'x-box' }, h('h3', null, '写下一本你想读的书'), bookLog(x, once(() => Quest.signal(1))))); } });
    return { id: 'X' + i, unit: x.unit, order: 99 + i, title: x.title, ico: XICO[x.kind] || '📄', sub: `第 ${x.unit} 单元 · ${x.kind}`, steps };
  });
}
function once(f) { let d = false; return () => { if (!d) { d = true; f(); } }; }
function questXRead(p, i) {
  p.innerHTML = ''; const x = YWX[i], sub = h('div', { class: 'x-sub' });
  const Vs = x.pages.map(pg => xView(pg, (it, b) => it.a && Voice.play(it.a)));
  const all = Vs.flatMap(V => V.pg.items.map((it, k) => ({ it, b: V.hots[k] }))).filter(q => q.it.a);
  p.append(h('div', { class: 'panel-head' }, h('h2', null, (XICO[x.kind] || '') + ' ' + x.title), h('span', { class: 'muted' }, '听课本读一遍，眼睛跟着亮起来的地方走')), h('div', { class: 'x-pages' }, ...Vs.map(V => V.stage)), sub);
  let stop = false; onLeave(() => { stop = true; Voice.stop(); });
  (async () => { await sleep(600); for (const q of all) { if (stop) return; q.b.classList.add('say'); q.b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); sub.textContent = q.it.t; const ok = await Voice.play(q.it.a); q.b.classList.remove('say'); if (!ok || stop) return; await sleep(200); } Quest.signal(1); })();
}
function questXMemo(p, i) {
  p.innerHTML = ''; const x = YWX[i];
  const Vs = x.pages.map(pg => xView(pg, (it, b) => { b.classList.remove('hid'); if (it.a) Voice.play(it.a); chk(); }));
  const memo = Vs.flatMap(V => { const k = V.pg.items.findIndex(it => it.t.startsWith('日积月累')); return k < 0 ? [] : V.hots.slice(k + 1); });
  const chk = () => { if (memo.length && memo.every(b => !b.classList.contains('hid'))) setTimeout(() => Quest.signal(1), 1500); };
  p.append(h('div', { class: 'panel-head' }, h('h2', null, '🙈 背一背日积月累'), h('span', { class: 'muted' }, '先在心里背一句，再点开看看对不对')), h('div', { class: 'x-pages' }, ...Vs.map(V => V.stage)));
  memo.forEach(b => b.classList.add('hid'));
  if (!memo.length) setTimeout(() => Quest.signal(1), 800);
}
window.ROUTES = window.ROUTES || {};
ROUTES.x = (main, p) => { viewExtra(main, +p[1]); const x = YWX[+p[1]]; return [[`第 ${x ? x.unit : ''} 单元`, '#/u/' + (x ? x.unit : '')], [x ? x.title : '']]; };

/* 把本册的课文、口语交际、习作、语文园地清单交给小墨的大脑（找"盲区"） */
addEventListener('DOMContentLoaded', () => { if (!window.Brain || (!window.GRADE && !ED && VOL === '上' && localStorage.getItem('yw3s-v2'))) return; /* 用了新版课本以后，旧版页面不再改小墨的知识点清单 */ const L = YW.lessons.map(l => ({ id: 'l' + l.n, t: `${l.n} ${l.title}`, u: +l.unit, href: `#/l/${l.n}` })); (window.YWX || []).forEach((x, i) => x && L.push({ id: 'x' + i, t: `${x.kind}：${x.title}`, u: +x.unit, href: `#/x/${i}` })); Brain.catalog(L); });
