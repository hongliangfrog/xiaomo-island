'use strict';
/* 册别：上册 / 下册（由 HTML 里的 window.VOL 决定） */
const VOL = window.VOL || '上';
const ED = window.ED || '';   // '新'：2024 新版课本（孩子现在用的）
const GRADE = window.GRADE || '';   // 四到六年级的页面设 window.GRADE = '四'、window.BOOK = '4上'；三年级不设
const BOOKDIR = GRADE ? `${GRADE}年级${VOL}册` : ED ? `三年级${VOL}册新版` : `三年级${VOL}册`;
const LES = Object.fromEntries(YW.lessons.map(l => [l.n, l]));
const UNIT = Object.fromEntries(YW.units.map(u => [u.n, u]));
const BOOK = p => `../books/${BOOKDIR}/语文/index.html#p${p + (YW.offset || 5)}`;
/* ============ 路由 ============ */
const App = { view: null, cleanup: [] };
function onLeave(fn) { App.cleanup.push(fn); }
function go(hash) { location.hash = hash; }
function route() {
  App.cleanup.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } });
  Voice.stop(); closePop();
  const p = location.hash.replace(/^#\/?/, '').split('/');
  const main = $('main'); main.innerHTML = '';
  document.body.dataset.u = '';
  let crumb = [];
  try {
    if (p[0] === 'u') { const u = UNIT[+p[1]]; document.body.dataset.u = u.n; crumb = [[`第${u.n}单元`]]; viewUnit(main, u); }
    else if (p[0] === 'l') { const l = LES[+p[1]]; document.body.dataset.u = l.unit; crumb = [[`第${l.unit}单元`, `#/u/${l.unit}`], [`${l.n} ${l.title}`]]; viewLesson(main, l, p[2]); }
    else if (p[0] === 'bank') { crumb = [['字宝库']]; viewBank(main); }
    else if (p[0] === 'review') { crumb = [['今日复习']]; viewReview(main); }
    else if (p[0] === 'box') { crumb = [['词句宝盒']]; viewBox(main); }
    else if (p[0] === 'parent') { crumb = [['家长看板']]; viewParent(main); }
    else if (window.ROUTES && ROUTES[p[0]]) { crumb = ROUTES[p[0]](main, p) || []; }
    else viewHome(main);
  } catch (e) { console.error(e); main.append(h('div', { class: 'card panel' }, '页面出错了：' + e.message)); }
  renderCrumb(crumb);
  updateTopbar();
  scrollTo({ top: 0 });
}
function renderCrumb(items) {
  const c = $('#crumb'); c.innerHTML = '';
  if (!items.length) return;
  c.append(h('a', { href: '#/' }, '🏝️ 语文岛'));
  for (const [t, href] of items) { c.append(h('span', null, '›')); c.append(href ? h('a', { href }, t) : h('b', null, t)); }
}
function updateTopbar() {
  $('#star-count .n').textContent = Store.d.stars;
  const due = SRS.due().length, b = $('#due-badge');
  b.textContent = due; b.classList.toggle('hide', !due);
}

/* ============ 首页：语文岛地图 ============ */
const UNIT_NAME = window.UNIT_NAME || (YW.units[0] && YW.units[0].name ? Object.fromEntries(YW.units.map(u => [u.n, u.name])) : null) || { 1: '校园时光', 2: '金色秋天', 3: '童话王国', 4: '猜猜看', 5: '留心观察', 6: '祖国山河', 7: '大自然', 8: '美好品质' };
const UNIT_ICO = window.UNIT_ICO || (YW.units[0] && YW.units[0].ico ? Object.fromEntries(YW.units.map(u => [u.n, u.ico])) : null) || { 1: '🏫', 2: '🍁', 3: '🏰', 4: '🏚️', 5: '🌼', 6: '⛰️', 7: '🌲', 8: '🏺' };
function lessonStations(l) {
  const s = ['read'];
  if (l.shizi.length) s.push('know');
  if (l.xiezi.length) s.push('write');
  if (l.ciyu.length >= 3) s.push('words');
  s.push('play', 'think');
  return s;
}
function lessonProgress(l) { const st = lessonStations(l); return [st.filter(s => Store.isDone(l.n, s)).length, st.length]; }
function unitProgress(u) {
  let a = 0, b = 0;
  for (const l of YW.lessons.filter(l => l.unit === u.n)) { const [x, y] = lessonProgress(l); a += x; b += y; }
  return [a, b];
}
function viewHome(main) {
  const map = h('div', { class: 'hero-map' }, h('img', { class: 'map', src: window.MAP_IMG || (VOL === '下' ? 'media/img/map-下.webp' : 'media/img/map.webp'), alt: '语文岛地图' }),
    h('div', { class: 'title' }, '语文岛', h('small', null, `${GRADE || '三'}年级${VOL}册${ED ? '（新版课本）' : ''} · 和小墨一起去探险`)),
    GRADE ? h('div', { class: 'row', style: { position: 'absolute', right: '20px', top: '20px', gap: '8px' } },
      h('a', { class: 'btn ghost sm', href: `${GRADE}年级${VOL === '上' ? '下' : '上'}册.html` }, VOL === '上' ? '去下册 →' : '← 去上册')) :
    h('div', { class: 'row', style: { position: 'absolute', right: '20px', top: '20px', gap: '8px' } },   // 上册有新版（孩子现在用的）和旧版（拓展）两本
      VOL === '上' ? h('a', { class: 'btn ghost sm', href: ED ? 'index.html' : '新版上册.html', title: ED ? '旧版课本里有、新版没有的课（卖火柴的小女孩、灰雀、父亲树林和鸟……）' : '孩子现在用的 2024 新版课本' }, ED ? '旧版上册（拓展）' : '新版课本 →') : null,
      h('a', { class: 'btn ghost sm', href: VOL === '下' ? '新版上册.html' : '下册.html' }, VOL === '下' ? '← 去上册' : '去下册 →')));
  const spots = window.MAP_SPOTS || [];
  for (const s of spots) {
    const u = UNIT[s.n], [a, b] = unitProgress(u);
    const R = s.r * 100;
    const pct = b ? Math.round(a / b * 100) : 0;
    const btn = h('button', { class: 'spot', style: { left: s.x * 100 + '%', top: s.y * 100 + '%', width: R * 2 + '%', aspectRatio: '1', '--c': `var(--c${s.n})` },
      onclick: () => { Sfx.tap(); go('#/u/' + s.n); }, title: `第${s.n}单元 ${UNIT_NAME[s.n]}` },
    h('span', { class: 'ring', style: { width: '115%', height: '115%' } }),
    h('span', { class: 'tag', style: { top: s.n >= 5 ? '70%' : '78%' } }, h('i', null, s.n), UNIT_NAME[s.n],
      pct ? h('span', { class: 'prog' }, pct === 100 ? '★' : pct + '%') : null));
    map.append(btn);
  }
  main.append(map);
  const due = SRS.due().length, learned = Object.keys(Store.d.items).length;
  const last = Store.d.last && LES[Store.d.last];
  const firstTodo = YW.lessons.find(l => { const [x, y] = lessonProgress(l); return x < y; }) || YW.lessons[0];
  const nextL = last || firstTodo;
  main.append(h('div', { class: 'home-grid' },
    h('a', { class: 'card home-card', href: '#/review', style: { '--bg': '#FFE9D6' } }, h('div', { class: 'big-ico' }, '🔁'),
      h('div', null, h('h3', null, due ? `今天要复习 ${due} 个` : '今天的复习完成啦'), h('p', null, due ? '隔几天回想一次，记得最牢' : `已经认识 ${learned} 个字词，明天再来`))),
    h('a', { class: 'card home-card', href: `#/l/${nextL.n}`, style: { '--bg': '#E3F4EC' } }, h('div', { class: 'big-ico' }, '📖'),
      h('div', null, h('h3', null, (last ? '接着学：' : '从这里开始：') + nextL.title), h('p', null, `第${nextL.unit}单元 · 第${nextL.n}课`))),
    h('a', { class: 'card home-card', href: '#/bank', style: { '--bg': '#FFF3C9' } }, h('div', { class: 'big-ico' }, '💎'),
      h('div', null, h('h3', null, '字宝库'), h('p', null, `点亮了 ${learned} 颗字宝石`)))));
  const streak = Store.streak();
  main.append(buddy(streak > 1 ? `你已经连续学习 ${streak} 天啦！今天想去哪座岛？` : '你好！我是小墨。点一座小岛，我们出发吧！', { cls: 'big', audio: YW.ui && YW.ui.hello && YW.ui.hello.a }));
}

/* ============ 单元页 ============ */
function viewUnit(main, u) {
  const lessons = YW.lessons.filter(l => l.unit === u.n);
  main.append(h('section', { class: 'card unit-hero' },
    h('div', { class: 'txt' }, h('div', { class: 'no' }, `第 ${u.n} 单元`),
      h('h1', null, UNIT_ICO[u.n] + ' ' + UNIT_NAME[u.n]),
      h('div', { class: 'poem' }, ...u.poem.map(t => h('div', null, t)),
        h('button', { class: 'icon-btn sm', title: '听一听', onclick: () => Voice.play(u.a) }, '🔊')),
      h('div', { class: 'goals' }, ...u.goals.map((g, i) => h('div', { class: 'goal' }, h('b', null, i ? '✍️' : '🎯'), g)))),
    h('div', { class: 'pic', style: { backgroundImage: u.img ? `url(media/img/${u.img})` : '' } })));
  const grid = h('div', { class: 'les-grid' });
  for (const l of lessons) {
    const img = l.imgs.find(i => !i.a) || l.imgs[0];
    const [a, b] = lessonProgress(l);
    grid.append(h('a', { class: 'card les-card', href: `#/l/${l.n}` },
      h('div', { class: 'thumb', style: { backgroundImage: img ? `url(media/img/${img.f})` : '' } }, h('span', { class: 'num' }, l.n)),
      h('div', { class: 'body' }, h('h3', null, l.title),
        h('div', { class: 'row' }, l.skim ? h('span', { class: 'pill gray' }, '略读') : h('span', { class: 'pill' }, '精读'),
          SPECIAL[l.n] ? h('span', { class: 'pill', style: { background: '#FFF0C2', color: '#B07A00' } }, '✨ ' + SPECIAL[l.n].name) : null),
        h('div', { class: 'dots' }, ...Array.from({ length: b }, (_, i) => h('i', { class: i < a ? 'on' : '' }))))));
  }
  main.append(grid);
  main.append(h('div', { class: 'extra-row' }, ...u.extra.map(x => { const i = window.YWX ? YWX.findIndex(e => e.unit === u.n && e.title === x.title) : -1; return h('a', { class: 'extra', href: i >= 0 ? '#/x/' + i : BOOK(x.page), target: i >= 0 ? null : '_blank' },
    { '口语交际': '🗣', '习作': '✏', '语文园地': '🌱', '快乐读书吧': '📚', '习作例文': '📝', '综合性学习': '🧭' }[x.kind] || '📄', h('span', null, x.title), h('small', null, i >= 0 ? `${x.kind} · 点读、背一背` : `${x.kind} · 看原书`)); })));
}

/* ============ 课文页 ============ */
const ST_META = { read: ['📖', '读一读'], know: ['🔤', '认一认'], write: ['✍️', '写一写'], words: ['🧩', '词语'], play: ['🎮', '玩一玩'], think: ['💭', '想一想'] };
function viewLesson(main, l, st) {
  Store.d.last = l.n; Store.save();
  const stations = lessonStations(l);
  st = stations.includes(st) ? st : 'read';
  const img = l.imgs.find(i => !i.a) || l.imgs[0];
  main.append(h('section', { class: 'card les-hero' },
    h('div', { class: 'txt' },
      h('div', { class: 'row' }, h('span', { class: 'pill' }, `第${l.unit}单元 · 第${l.n}课`), l.skim ? h('span', { class: 'pill gray' }, '略读课文') : null),
      h('h1', null, l.title, h('button', { class: 'icon-btn', title: '听题目', onclick: () => Voice.play(l.titleAudio) }, '🔊')),
      h('div', { class: 'row muted' }, h('a', { href: BOOK(l.pages[0]), target: '_blank', class: 'btn ghost sm' }, `📕 看原书 第${l.pages[0]}页`),
        SPECIAL[l.n] ? h('span', null, `本课特别玩法：✨${SPECIAL[l.n].name}`) : null)),
    h('div', { class: 'pic', style: { backgroundImage: img ? `url(media/img/${img.f})` : '' } })));
  const bar = h('nav', { class: 'stations' });
  const panel = h('section', { class: 'card panel' });
  for (const s of stations) {
    const [ico, name] = ST_META[s];
    bar.append(h('button', { class: 'st' + (s === st ? ' on' : ''), 'data-st': s, onclick: () => { Sfx.tap(); go(`#/l/${l.n}/${s}`); } },
      h('span', { class: 'ico' }, ico), name, Store.isDone(l.n, s) ? h('span', { class: 'ok' }, '★') : null));
  }
  main.append(bar, panel);
  HZ.need(l.paras.map(p => p.t).join('') + l.xiezi.map(x => x.c).join(''));
  const fn = { read: panelRead, know: panelKnow, write: panelWrite, words: panelWords, play: panelPlay, think: panelThink }[st];
  fn(panel, l);
}
/** 完成一个学习站：加星、飞星动画 */
function finishStation(l, st, el) {
  if (Store.mark(l.n, st)) {
    Sfx.star(); if (el) flyStar(el); confetti(60);
    const b = $(`.st[data-st="${st}"]`); if (b && !b.querySelector('.ok')) b.append(h('span', { class: 'ok' }, '★'));
    const next = lessonStations(l).find(s => !Store.isDone(l.n, s));
    if (next) setTimeout(() => toast(`得到一颗星！下一站：${ST_META[next][1]}`), 900);
    else setTimeout(() => toast('🎉 这一课全部完成！'), 900);
  }
}
function nextStationBtn(l, st) {
  const sts = lessonStations(l), i = sts.indexOf(st);
  if (i < sts.length - 1) return h('button', { class: 'btn soft next-st', onclick: () => go(`#/l/${l.n}/${sts[i + 1]}`) }, `下一站：${ST_META[sts[i + 1]].join(' ')} →`);
  const nl = LES[l.n + 1];
  return nl ? h('button', { class: 'btn soft next-st', onclick: () => go(`#/l/${nl.n}`) }, `下一课：${nl.title} →`) : null;
}

/* ---------- 文本渲染：带拼音的可点击汉字 ---------- */
function renderText(text, py, ruby, opts = {}) {
  const frag = document.createDocumentFragment();
  const rset = new Set(ruby || []);
  const newSet = opts.newChars || new Set(), wSet = opts.writeChars || new Set();
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\n') { frag.append('\n'); continue; }
    if (!HANRE.test(c)) { const s = h('span', { 'data-i': i }, c); frag.append(s); continue; }
    const cls = [newSet.has(c) ? 'nz' : '', wSet.has(c) ? 'xz' : ''].join(' ').trim();
    frag.append(h('ruby', { 'data-i': i, class: cls || null }, c, h('rt', { class: rset.has(i) ? 'r' : null }, py[i] || '')));
  }
  return frag;
}

/* ============ 站 1：读一读 ============ */
function panelRead(panel, l) {
  if (SPECIAL[l.n] && SPECIAL[l.n].read) return SPECIAL[l.n].read(panel, l);
  const tipText = l.tip ? l.tip.t : l.unit === 4 && !GRADE ? '这一单元学"预测"。想先猜后读的话，去「玩一玩」里试试边读边猜！' : '点 ▶ 听课文，也可以点任何一个字，看看它怎么读、怎么写。';
  panel.append(buddy(tipText, { audio: l.tip && l.tip.a, mood: l.tip ? 'think' : 'happy' }));
  const set = Store.d.set;
  const textBox = h('div', { class: 'text py-' + (set.py || 'new') + (l.verse ? ' verse' : '') });
  const newSet = new Set(l.shizi.map(x => x.c)), wSet = new Set(l.xiezi.map(x => x.c));
  const P = l.paras.map((p, pi) => {
    const sp2o = [], o2sp = [];
    for (let i = 0; i < p.t.length; i++) { if (p.t[i] !== '\n') { o2sp[i] = sp2o.length; sp2o.push(i); } }
    const el = h('p', { 'data-p': pi, class: p.h ? 'sub-h' : null }, h('span', { class: 'pn', title: '听这一段', onclick: e => { e.stopPropagation(); playFrom(pi, true); } }, pi + 1),
      renderText(p.t, p.py, p.r, { newChars: newSet, writeChars: wSet }));
    const nodes = []; $$('[data-i]', el).forEach(n => nodes[+n.dataset.i] = n);
    textBox.append(el);
    return { p, el, nodes, sp2o, o2sp };
  });
  const saved = new Set((Store.d.box || []).filter(b => b.n === l.n).map(b => b.t));
  P.forEach(x => sentRanges(x.p.t).forEach(([a, b]) => { if (saved.has(x.p.t.slice(a, b))) for (let i = a; i < b; i++) x.nodes[i]?.classList.add('saved'); }));
  // 工具栏
  const playBtn = h('button', { class: 'btn', onclick: () => playing ? stopAll() : playFrom(0) }, '▶ 听课文');
  const echoBtn = h('button', { class: 'btn ghost', onclick: () => echo ? stopAll() : startEcho() }, '🎙 跟读');
  const pySeg = seg([['new', '生字拼音'], ['all', '全部拼音'], ['off', '不显示']], set.py || 'new', v => { set.py = v; Store.save(); textBox.className = 'text py-' + v + (l.verse ? ' verse' : ''); });
  const rateSeg = seg([[0.8, '慢'], [1, '中'], [1.15, '快']], set.rate || 1, v => { set.rate = v; Store.save(); });
  panel.append(h('div', { class: 'read-tools' }, playBtn, echoBtn, h('span', { class: 'muted' }, '拼音'), pySeg, h('span', { class: 'muted' }, '语速'), rateSeg,
    h('span', { class: 'grow' }), h('span', { class: 'muted', style: { fontSize: '14px' } }, h('span', { style: { textDecoration: 'underline dotted #E3A62F 2px', textUnderlineOffset: '5px' } }, '会认'), ' ', h('span', { style: { background: 'linear-gradient(transparent 60%,#FFE3A0 60%)' } }, '会写'))));
  const pics = h('div', { class: 'side-pic' }, ...l.imgs.slice(0, 3).map(i => h('img', { src: `media/img/${i.f}`, alt: '课文插图', loading: 'lazy', onclick: () => openImg(i.f) })),
    h('button', { class: 'btn big', onclick: e => finishStation(l, 'read', e.currentTarget) }, '我读完啦 ★'), nextStationBtn(l, 'read'));
  panel.append(h('div', { class: 'read-wrap' }, textBox, pics));
  textBox.addEventListener('click', e => {
    const r = e.target.closest('ruby'); if (!r) return;
    const pi = +r.closest('p').dataset.p, i = +r.dataset.i, x = P[pi];
    if (!playing && !echo) Voice.word(x.p.a, x.o2sp[i]);
    charPop(r, r.firstChild.textContent, x.p.py[i], { lesson: l, sentence: sentenceAt(x.p.t, i), onSave: (a, b) => { for (let k = a; k < b; k++) x.nodes[k]?.classList.add('saved'); } });
  });
  // 朗读（卡拉OK 高亮）
  let playing = false, echo = false, bar = null;
  const clearHL = () => P.forEach(x => { x.el.classList.remove('cur'); x.nodes.forEach(n => n && n.classList.remove('cur', 'read')); });
  const hl = (x, a, b) => {
    x.nodes.forEach((n, i) => { if (!n) return; const s = x.o2sp[i] ?? -1; n.classList.toggle('read', s >= 0 && s < b); n.classList.toggle('cur', s >= a && s < b); });
  };
  function stopAll() { playing = echo = false; Voice.stop(); clearHL(); textBox.classList.remove('karaoke'); playBtn.textContent = '▶ 听课文'; echoBtn.textContent = '🎙 跟读'; bar && bar.remove(); bar = null; }
  async function playFrom(pi, single) {
    stopAll(); playing = true; playBtn.textContent = '⏸ 停止'; textBox.classList.add('karaoke');
    for (let k = pi; k < P.length && playing; k++) {
      const x = P[k]; x.el.classList.add('cur'); x.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const ok = await Voice.play(x.p.a, { onMark: (i, m) => hl(x, m[1], m[2]) });
      x.el.classList.remove('cur'); hl(x, 0, 1e9); x.nodes.forEach(n => n && n.classList.remove('cur'));
      if (!ok || !playing) return;
      if (single) break;
    }
    const all = playing && !single; stopAll();
    if (all) finishStation(l, 'read', playBtn);
  }
  // 跟读：读一句，停下来让孩子跟着读
  async function startEcho() {
    stopAll(); echo = true; echoBtn.textContent = '⏹ 停止跟读'; textBox.classList.add('karaoke');
    bar = h('div', { class: 'follow-bar' }, h('span', { class: 'lbl' }, '听一听'), h('div', { class: 'bar' }, h('i')),
      h('button', { class: 'btn sm', onclick: () => skip && skip() }, '下一句 ›'), h('button', { class: 'btn ghost sm', onclick: stopAll }, '停止'));
    document.body.append(bar);
    let skip = null;
    for (let k = 0; k < P.length && echo; k++) {
      const x = P[k], sp = x.p.t.replace(/\n/g, '');
      for (const [a, b] of sentRanges(sp)) {
        if (!echo) return;
        x.el.classList.add('cur'); x.nodes[x.sp2o[a]]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        bar.querySelector('.lbl').textContent = '🔊 听一听'; bar.querySelector('.bar i').style.width = '0';
        const [s, e] = Voice.range(x.p.a, a, b);
        await Voice.span(x.p.a, a, b, { onMark: (i, m) => hl(x, Math.max(a, m[1]), Math.min(b, m[2])) });
        if (!echo) return;
        hl(x, a, b);
        const wait = Math.min(14000, ((e || Voice.dur(x.p.a)) - (s || 0)) / (Store.d.set.rate || 1) * 1.25 + 900);
        bar.querySelector('.lbl').textContent = '🗣️ 该你读啦';
        const bi = bar.querySelector('.bar i'); bi.style.transition = 'none'; bi.style.width = '0'; void bi.offsetWidth;
        bi.style.transition = `width ${wait}ms linear`; bi.style.width = '100%';
        await new Promise(r => { const t = setTimeout(r, wait); skip = () => { clearTimeout(t); r(); }; });
        x.nodes.forEach(n => n && n.classList.remove('cur'));
      }
      x.el.classList.remove('cur');
    }
    if (echo) { stopAll(); finishStation(l, 'read', echoBtn); }
  }
  onLeave(stopAll);
}
function seg(opts, cur, onChange) {
  const s = h('div', { class: 'seg' });
  for (const [v, t] of opts) s.append(h('button', { class: v == cur ? 'on' : '', onclick: e => { $$('button', s).forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); onChange(v); } }, t));
  return s;
}
/** 句子范围 [a,b)（按句末标点） */
function sentRanges(t) {
  const out = []; let a = 0;
  const re = /[。！？；]+[”’」]?|…+[”’」]?/g; let m;
  while ((m = re.exec(t))) { const b = m.index + m[0].length; if (t.slice(a, b).trim()) out.push([a, b]); a = b; }
  if (t.slice(a).trim()) out.push([a, t.length]);
  return out;
}
function sentenceAt(t, i) { for (const [a, b] of sentRanges(t)) if (i >= a && i < b) return [a, b, t.slice(a, b).replace(/\n/g, '')]; return [0, t.length, t]; }
function openImg(f) { modal(h('img', { src: `media/img/${f}`, style: { width: '100%', borderRadius: '16px' } })); }
function modal(content, { onClose } = {}) {
  const bg = h('div', { class: 'modal-bg' }), box = h('div', { class: 'modal' }, h('button', { class: 'icon-btn x', onclick: () => close() }, '✕'), content);
  const close = () => { bg.remove(); Voice.stop(); onClose && onClose(); };
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  bg.append(box); document.body.append(bg);
  return { close, box };
}

/* ---------- 点字弹出的小字卡 ---------- */
let POP = null;
function closePop() { if (POP) { POP.remove(); POP = null; } }
document.addEventListener('click', e => { if (POP && !POP.contains(e.target) && !e.target.closest('ruby')) closePop(); }, true);
function charPop(anchor, ch, py, { lesson, sentence, onSave } = {}) {
  closePop();
  const box = h('div', { class: 'tzg big' });
  const item = lesson && ([...lesson.shizi, ...lesson.xiezi].find(x => x.c === ch));
  const pop = h('div', { class: 'pop' }, box, h('div', { class: 'meta' },
    h('div', { class: 'py' }, py || ''),
    item && item.w ? h('div', { style: { fontFamily: 'var(--kai)', fontSize: '20px' } }, '组词：', item.w) : null,
    h('div', { class: 'acts' },
      item ? h('button', { class: 'btn sm soft', onclick: () => Voice.play(item.a) }, '🔊 读') : null,
      h('button', { class: 'btn sm soft', onclick: () => { closePop(); practice(ch, py, lesson); } }, '✍️ 写一写'),
      sentence ? h('button', { class: 'btn sm soft', onclick: e => { saveSentence(sentence[2], lesson); onSave && onSave(sentence[0], sentence[1]); e.currentTarget.textContent = '已收藏 ✓'; } }, '⭐ 收藏这句') : null)));
  document.body.append(pop);
  const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth;
  pop.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2)) + scrollX + 'px';
  pop.style.top = r.bottom + scrollY + 10 + 'px';
  POP = pop;
  const w = writer(box, ch, 92, { showOutline: true, showCharacter: true, delayBetweenLoops: 1200 });
  if (w) setTimeout(() => w.animateCharacter && w.loopCharacterAnimation(), 150);
  if (item) SRS.touch('c:' + ch, lesson.n);
}
function saveSentence(t, l) {
  Store.d.box ??= [];
  if (!Store.d.box.some(b => b.t === t)) { Store.d.box.push({ t, n: l ? l.n : 0, at: Date.now() }); Store.save(); Sfx.ok(); toast('放进词句宝盒啦 ⭐'); }
}
/** 练写一个字（弹窗） */
function practice(ch, py, lesson) {
  const box = h('div', { class: 'tzg', style: { width: '280px', height: '280px' } });
  const msg = h('div', { class: 'stroke-msg muted' }, '先看笔顺，再自己写一写。');
  let w = null;
  const item = lesson && [...lesson.xiezi, ...lesson.shizi].find(x => x.c === ch);
  const quiz = (outline) => {
    w = writer(box, ch, 280, { showOutline: outline, showHintAfterMisses: 2 });
    if (!w) return;
    let miss = 0;
    msg.textContent = outline ? '照着描一描，一笔一笔写。' : '不看提示，自己写！';
    w.quiz({ onMistake: () => { miss++; Sfx.bad(); }, onCorrectStroke: () => Sfx.tap(),
      onComplete: () => { Sfx.ok(); burst(innerWidth / 2, innerHeight / 2); msg.textContent = miss ? `写完啦！错了 ${miss} 笔，再写一次会更好。` : '一笔都没错，真棒！'; if (item) SRS.grade('c:' + ch, miss <= 1, lesson.n); } });
  };
  modal(h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '24px' } }, box,
    h('div', { class: 'write-info' }, h('div', { class: 'py' }, py || ''), h('div', { style: { fontFamily: 'var(--kai)', fontSize: '64px', lineHeight: 1 } }, ch),
      item && item.w ? h('button', { class: 'word-chip', onclick: () => Voice.play(item.a) }, '🔊 ' + item.w) : null, msg,
      h('div', { class: 'row' }, h('button', { class: 'btn soft', onclick: () => { w = writer(box, ch, 280); w && w.animateCharacter(); } }, '👀 看笔顺'),
        h('button', { class: 'btn', onclick: () => quiz(true) }, '✍️ 描一描'), h('button', { class: 'btn ghost', onclick: () => quiz(false) }, '🏆 默写')))));
  w = writer(box, ch, 280); if (w) setTimeout(() => w.animateCharacter(), 300);
}
/** 某个字在课文里出现的那一小段 */
function snippet(l, ch) {
  const texts = l.paras.map(p => p.t.replace(/\n/g, '')).concat(l.poems.flatMap(P => P.lines.map(x => x.t)));
  for (const t of texts) {
    const i = t.indexOf(ch); if (i < 0) continue;
    const [a, b] = sentenceAt(t, i);
    let s = a, e = b; if (e - s > 26) { s = Math.max(a, i - 12); e = Math.min(b, i + 13); }
    return [t.slice(s, i), ch, t.slice(i + 1, e)];
  }
  return null;
}
function snipEl(l, ch, cls = 's') {
  const sn = snippet(l, ch);
  return sn ? h('div', { class: cls }, (sn[0].length && sn[0] !== sn[0].trimStart() ? '' : '…'), sn[0], h('em', null, sn[1]), sn[2], '…') : null;
}

/* ============ 站 2：认一认 ============ */
function panelKnow(panel, l) {
  panel.innerHTML = '';
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🔤 认一认'), h('span', { class: 'muted' }, `本课要认识 ${l.shizi.length} 个字`), h('span', { class: 'grow' }),
    h('button', { class: 'btn big', onclick: () => bubbleGame(panel, l) }, '🎈 玩"听音找字"')));
  panel.append(buddy('点一点卡片：先听读音，再翻过来看看它在课文里的样子。', { audio: YW.ui && YW.ui.know && YW.ui.know.a }));
  const grid = h('div', { class: 'flip-grid' });
  for (const s of l.shizi) {
    const id = 'c:' + s.c;
    const card = h('button', { class: 'flip' + (SRS.get(id) ? ' seen' : '') },
      h('div', { class: 'in' }, h('div', { class: 'f' }, h('div', { class: 'py' }, s.py), h('div', { class: 'zi' }, s.c)),
        h('div', { class: 'b' }, h('div', { class: 'w' }, s.w || s.c), snipEl(l, s.c))));
    card.onclick = () => { card.classList.toggle('open'); Voice.play(s.a); SRS.touch(id, l.n); card.classList.add('seen'); };
    grid.append(card);
  }
  panel.append(grid, h('div', { class: 'row', style: { marginTop: '18px' } }, h('span', { class: 'grow' }), nextStationBtn(l, 'know')));
}
/** 听音找字：泡泡游戏 */
function bubbleGame(panel, l, { items, onDone, title = '🎈 听音找字' } = {}) {
  items = items || l.shizi;
  const pool = uniq(items.map(x => x.c));
  const others = uniq(YW.lessons.flatMap(x => x.shizi.map(s => s.c))).filter(c => !pool.includes(c));
  const rounds = shuffle(items).slice(0, Math.min(10, items.length));
  let k = 0, first = 0, tries = 0;
  panel.innerHTML = '';
  const prog = h('div', { class: 'progress' }, h('i'));
  const listen = h('button', { class: 'listen-btn', title: '再听一遍', onclick: () => Voice.play(rounds[k].a) }, '🔊');
  const stage = h('div', { class: 'bubble-stage' });
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, title), h('span', { class: 'grow' }), h('button', { class: 'btn ghost sm', onclick: () => onDone ? onDone() : panelKnow(panel, l) }, '返回')),
    h('div', { class: 'stage-top' }, listen, h('div', { class: 'grow' }, h('div', { class: 'muted' }, '听一听，点出你听到的字'), prog)), stage);
  function round() {
    stage.innerHTML = ''; tries = 0;
    const it = rounds[k];
    const opts = shuffle([it.c, ...pick(pool.filter(c => c !== it.c), 3), ...pick(others, 1)]).slice(0, 4);
    if (!opts.includes(it.c)) opts[0] = it.c;
    const W = stage.clientWidth, H = stage.clientHeight, pos = [];
    shuffle(opts).forEach((c, i) => {
      let x, y, n = 0;
      do { x = 20 + Math.random() * (W - 160); y = 20 + Math.random() * (H - 160); n++; } while (n < 60 && pos.some(p => Math.hypot(p[0] - x, p[1] - y) < 140));
      pos.push([x, y]);
      const pyc = (items.find(s => s.c === c) || YW.lessons.flatMap(x => x.shizi).find(s => s.c === c) || {}).py || '';
      const b = h('button', { class: 'bubble', style: { left: x + 'px', top: y + 'px', animationDelay: (-Math.random() * 4) + 's' } }, c, h('span', { class: 'p' }, pyc));
      b.onclick = () => {
        tries++;
        if (c === it.c) {
          const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, '#7cc8ff'); Sfx.pop(); b.classList.add('popped');
          if (tries === 1) first++;
          SRS.grade('c:' + c, tries === 1, l.n);
          k++; prog.firstChild.style.width = (k / rounds.length * 100) + '%';
          setTimeout(() => k < rounds.length ? round() : end(), 650);
        } else { Sfx.bad(); shake(b); stage.querySelectorAll('.bubble').forEach(x => x.classList.add('hint')); }
      };
      stage.append(b);
    });
    setTimeout(() => Voice.play(it.a), 300);
  }
  function end() { showResult(panel, first, rounds.length, () => bubbleGame(panel, l, { items, onDone, title }), () => onDone ? onDone() : panelKnow(panel, l), l, 'know'); }
  requestAnimationFrame(round);
}
/** 结果页：按第一次就答对的比例给 1~3 星 */
function showResult(panel, ok, total, again, back, l, st) {
  const rate = total ? ok / total : 1, stars = rate >= .9 ? 3 : rate >= .6 ? 2 : 1;
  panel.innerHTML = '';
  const res = h('div', { class: 'result' }, h('div', { class: 'stars' }, ...[1, 2, 3].map(i => h('span', { class: i <= stars ? '' : 'off' }, '★'))),
    h('h2', null, stars === 3 ? '太厉害了！' : stars === 2 ? '很不错！' : '多练几次就熟啦'),
    h('p', { class: 'muted' }, `一次就答对 ${ok} / ${total}。答错的字，过几天会在"今日复习"里再见面。`),
    h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn ghost', onclick: again }, '再玩一次'), h('button', { class: 'btn soft', onclick: back }, '返回'), l && st ? nextStationBtn(l, st) : null));
  panel.append(res);
  if (stars >= 2) { Sfx.star(); confetti(); } else Sfx.ok();
  if (l && st) finishStation(l, st, res.querySelector('.stars'));
}

/* ============ 站 3：写一写 ============ */
function panelWrite(panel, l) {
  Store.d.wr ??= {}; const done = new Set(Store.d.wr[l.n] || []);
  let cur = l.xiezi.find(x => !done.has(x.c)) || l.xiezi[0], w = null, miss = 0;
  const list = h('div', { class: 'char-list' });
  const box = h('div', { class: 'tzg', style: { width: '300px', height: '300px' } });
  const info = h('div', { class: 'write-info' });
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '✍️ 写一写'), h('span', { class: 'muted' }, `本课要会写 ${l.xiezi.length} 个字。先看笔顺，再描一描，最后试试默写。`)),
    h('div', { class: 'write-wrap' }, list, h('div', null, h('div', { class: 'write-main' }, box, info))));
  function drawList() {
    list.innerHTML = '';
    for (const x of l.xiezi) list.append(h('button', { class: (x === cur ? 'on ' : '') + (done.has(x.c) ? 'ok' : ''), onclick: () => { cur = x; show(); } }, x.c));
  }
  function show() {
    drawList(); Voice.stop(); miss = 0;
    const msg = h('div', { class: 'stroke-msg muted' }, '红色的笔画是部首。');
    info.innerHTML = '';
    info.append(h('div', { class: 'row' }, h('div', { class: 'py' }, cur.py), h('button', { class: 'icon-btn', onclick: () => Voice.play(cur.a) }, '🔊')),
      cur.w ? h('div', null, h('button', { class: 'word-chip', onclick: () => Voice.play(cur.a) }, cur.w)) : null,
      snipEl(l, cur.c, 'quote'), msg,
      h('div', { class: 'row' }, h('button', { class: 'btn soft', onclick: anim }, '👀 看笔顺'), h('button', { class: 'btn', onclick: () => quiz(true, msg) }, '✍️ 描一描'),
        h('button', { class: 'btn ghost', onclick: () => quiz(false, msg) }, '🏆 默写')),
      h('div', { class: 'row', style: { marginTop: '8px' } }, nextStationBtn(l, 'write')));
    anim();
    Voice.play(cur.a);
    SRS.touch('c:' + cur.c, l.n);
  }
  function anim() { w = writer(box, cur.c, 300); w && setTimeout(() => w.animateCharacter(), 200); }
  function quiz(outline, msg) {
    w = writer(box, cur.c, 300, { showOutline: outline, showHintAfterMisses: outline ? 2 : 3 });
    if (!w) return;
    miss = 0; msg.textContent = outline ? '照着灰色的字，一笔一笔描。' : '不看提示，凭记忆写出来！';
    w.quiz({ onMistake: () => { miss++; Sfx.bad(); msg.textContent = `这一笔不对，再试试（错 ${miss} 次）`; }, onCorrectStroke: () => Sfx.tap(),
      onComplete: () => {
        const r = box.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); Sfx.ok();
        msg.textContent = miss ? `写完啦！错了 ${miss} 笔。` : '一笔都没错，真棒！';
        if (!outline || miss <= 1) SRS.grade('c:' + cur.c, !outline ? miss <= 1 : true, l.n);
        done.add(cur.c); Store.d.wr[l.n] = [...done]; Store.save(); drawList();
        if (done.size >= l.xiezi.length) finishStation(l, 'write', box);
        else { const nx = l.xiezi.find(x => !done.has(x.c)); setTimeout(() => { if (nx && cur !== nx) { cur = nx; show(); } }, 1600); }
      } });
  }
  show();
}

/* ============ 站 4：词语——听词拼词 ============ */
function panelWords(panel, l, { list, onDone } = {}) {
  panel.innerHTML = '';
  const words = shuffle(list || l.ciyu).slice(0, 8);
  const allChars = uniq(YW.lessons.flatMap(x => x.ciyu.flatMap(c => [...c.w])));
  let k = 0, first = 0, tries = 0, filled = [];
  const prog = h('div', { class: 'progress' }, h('i'));
  const slots = h('div', { class: 'slot-row' }), tiles = h('div', { class: 'tiles' }), ctx = h('div', { class: 'ctx' }), basket = h('div', { class: 'basket' });
  const pyHint = h('div', { class: 'center muted', style: { fontSize: '22px', minHeight: '34px' } });
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🧩 听词拼词'), h('span', { class: 'muted' }, '听一听，按顺序点出组成这个词的字。')),
    h('div', { class: 'stage-top' }, h('button', { class: 'listen-btn', onclick: () => Voice.play(words[k].a) }, '🔊'), h('div', { class: 'grow' }, prog),
      h('button', { class: 'btn ghost sm', onclick: () => { pyHint.textContent = words[k].py; tries++; } }, '💡 看拼音')),
    pyHint, slots, tiles, ctx, h('div', { class: 'muted' }, '我的词语篮：'), basket);
  function round() {
    const it = words[k]; filled = []; tries = 0; pyHint.textContent = ''; ctx.innerHTML = '';
    slots.innerHTML = ''; [...it.w].forEach(() => slots.append(h('div', { class: 'slot' })));
    const extra = pick(allChars.filter(c => !it.w.includes(c)), Math.max(3, 8 - it.w.length));
    tiles.innerHTML = '';
    shuffle([...it.w, ...extra]).forEach(c => {
      const t = h('button', { class: 'tile' }, c);
      t.onclick = () => {
        const need = it.w[filled.length];
        if (c === need) {
          Sfx.tap(); t.classList.add('gone'); slots.children[filled.length].textContent = c; filled.push(c);
          if (filled.length === it.w.length) win(it);
        } else { tries++; Sfx.bad(); shake(t); }
      };
      tiles.append(t);
    });
    setTimeout(() => Voice.play(it.a), 250);
  }
  function win(it) {
    if (!tries) first++;
    SRS.grade('w:' + it.w, !tries, l.n);
    Sfx.ok(); const r = slots.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2);
    basket.append(h('button', { class: 'word-chip', onclick: () => Voice.play(it.a) }, it.w));
    const sn = snippetWord(l, it.w); if (sn) ctx.append(h('div', { class: 'quote' }, sn[0], h('em', null, it.w), sn[1]));
    k++; prog.firstChild.style.width = (k / words.length * 100) + '%';
    setTimeout(() => k < words.length ? round() : showResult(panel, first, words.length, () => panelWords(panel, l, { list, onDone }), () => onDone ? onDone() : panelWords(panel, l), l, onDone ? null : 'words'), 1900);
  }
  round();
}
function snippetWord(l, w) {
  for (const p of l.paras) { const t = p.t.replace(/\n/g, ''); const i = t.indexOf(w); if (i >= 0) { const [a, b] = sentenceAt(t, i); return [t.slice(a, i), t.slice(i + w.length, b)]; } }
  return null;
}

/* ============ 站 5：玩一玩 ============ */
function panelPlay(panel, l) {
  panel.innerHTML = '';
  const back = () => panelPlay(panel, l);
  const done = () => finishStation(l, 'play', panel.querySelector('.result .stars') || panel);
  const acts = [];
  const sp = SPECIAL[l.n];
  if (sp && sp.play) for (const a of [].concat(sp.play)) acts.push({ ico: a.ico, name: a.name, desc: a.desc, hot: true, run: () => a.run(panel, l, back, done) });
  if (l.cloze.length >= 2) acts.push({ ico: '🔍', name: '选词填空', desc: '把课文里的词语放回句子中', run: () => clozeGame(panel, l, back, done) });
  for (const o of l.order.slice(0, 2)) acts.push({ ico: '🧵', name: o.poem != null ? `诗句排队：${l.poems[o.poem].title}` : `句子排队：第${o.p + 1}段`, desc: '按课文的顺序排好', run: () => orderGame(panel, l, o, back, done) });
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🎮 玩一玩'), h('span', { class: 'muted' }, '挑一个你喜欢的玩，玩完任何一个都能得星。')));
  const grid = h('div', { class: 'home-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))' } });
  for (const a of acts) grid.append(h('button', { class: 'card home-card', style: { border: a.hot ? '2px solid #F2B135' : '', textAlign: 'left', '--bg': a.hot ? '#FFF3C9' : 'var(--u2)' }, onclick: () => { Sfx.tap(); a.run(); } },
    h('div', { class: 'big-ico' }, a.ico), h('div', null, h('h3', null, (a.hot ? '✨ ' : '') + a.name), h('p', null, a.desc))));
  panel.append(grid, h('div', { class: 'row', style: { marginTop: '16px' } }, h('span', { class: 'grow' }), nextStationBtn(l, 'play')));
}
function gameHead(panel, title, back, sub) {
  panel.innerHTML = '';
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, title), sub ? h('span', { class: 'muted' }, sub) : null, h('span', { class: 'grow' }), h('button', { class: 'btn ghost sm', onclick: back }, '返回')));
}
/** 选择题通用：qs=[{prompt(el), opts[], ans, cls, onRight, id, say}] */
function choiceRun(panel, qs, { title, back, done, l, st }) {
  let k = 0, first = 0;
  const prog = h('div', { class: 'progress' }, h('i'));
  const area = h('div');
  gameHead(panel, title, back);
  panel.append(prog, area);
  function q() {
    const it = qs[k]; let tries = 0;
    area.innerHTML = '';
    const box = h('div', { class: 'q-big', style: { marginTop: '14px' } }); it.prompt(box); area.append(box);
    const ch = h('div', { class: 'choices' });
    for (const o of it.opts) {
      const b = h('button', { class: 'choice ' + (it.cls || '') }, o);
      b.onclick = async () => {
        tries++;
        if (o === it.ans) {
          b.classList.add('right'); Sfx.ok(); if (tries === 1) first++;
          if (it.id) SRS.grade(it.id, tries === 1, it.n);
          $$('.choice', ch).forEach(x => x.disabled = true);
          if (it.onRight) await it.onRight(box); else await sleep(700);
          k++; prog.firstChild.style.width = (k / qs.length * 100) + '%';
          if (k < qs.length) q(); else { showResult(panel, first, qs.length, () => choiceRun(panel, shuffle(qs), { title, back, done, l, st }), back, l, st); done && done(); }
        } else { b.classList.add('wrong'); Sfx.bad(); shake(b); }
      };
      ch.append(b);
    }
    area.append(ch);
    if (it.say) setTimeout(it.say, 250);
  }
  q();
}
function clozeGame(panel, l, back, done) {
  const words = l.ciyu.map(c => c.w);
  const qs = shuffle(l.cloze).slice(0, 6).map(c => {
    const same = words.filter(w => w !== c.w && w.length === c.w.length);
    const opts = shuffle([c.w, ...pick(same.length >= 3 ? same : words.filter(w => w !== c.w), 3)]);
    const para = l.paras.find(p => p.t.replace(/\n/g, '').includes(c.s));
    return { opts, ans: c.w, id: 'w:' + c.w, n: l.n,
      prompt: box => { const [a, b] = c.s.split(c.w); box.append(a, h('span', { class: 'blank' }, '？'), b); },
      onRight: async box => { box.querySelector('.blank').textContent = c.w; if (para) { const t = para.t.replace(/\n/g, ''), i = t.indexOf(c.s); await Voice.span(para.a, i, i + c.s.length); } else await sleep(800); } };
  });
  choiceRun(panel, qs, { title: '🔍 选词填空', back, done });
}
/** 排序：按顺序点句子 */
function orderGame(panel, l, o, back, done, { title, render } = {}) {
  gameHead(panel, title || '🧵 排一排', back, '想一想课文的顺序，按先后点一点。');
  const placed = h('div', { class: 'order-list' }), pool = h('div', { class: 'order-list' });
  let k = 0, miss = 0;
  panel.append(h('div', { class: 'muted' }, '排好的：'), placed, h('div', { class: 'muted' }, '点下一句：'), pool);
  for (const [i, t] of shuffle(o.items.map((t, i) => [i, t]))) {
    const it = h('div', { class: 'order-item' }, h('span', { class: 'no' }, '?'), render ? render(t) : t);
    it.onclick = async () => {
      if (i === k) {
        Sfx.ok(); it.classList.add('picked');
        placed.append(h('div', { class: 'order-item placed' }, h('span', { class: 'no' }, k + 1), render ? render(t) : t));
        k++;
        if (k === o.items.length) {
          await sleep(400);
          const key = o.poem != null ? l.poems[o.poem].a : o.p >= 0 ? l.paras[o.p].a : null;
          showResult(panel, Math.max(0, o.items.length - miss), o.items.length, () => orderGame(panel, l, o, back, done, { title, render }), back, l, null);
          done && done();
          if (key) Voice.play(key);
        }
      } else { miss++; Sfx.bad(); shake(it); }
    };
    pool.append(it);
  }
}
/** 分类：先点卡片，再点它属于的篮子 */
function sortGame(panel, cfg, back, done, l) {
  gameHead(panel, cfg.title, back, cfg.sub);
  let sel = null, left = cfg.items.length, miss = 0;
  if (cfg.intro) panel.append(buddy(cfg.intro, { mood: 'think' }));
  const pool = h('div', { class: 'chips', style: { gap: '12px', margin: '10px 0 18px', minHeight: '60px' } });
  const cats = h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${Math.min(4, cfg.cats.length)},1fr)`, gap: '14px' } });
  const catEls = {};
  for (const c of cfg.cats) {
    const body = h('div', { class: 'chips', style: { minHeight: '90px', alignContent: 'flex-start' } });
    const el = h('button', { class: 'card', style: { border: `3px dashed ${c.color || '#e6dccb'}`, padding: '12px', textAlign: 'left', cursor: 'pointer', background: '#fff' } },
      h('div', { style: { fontSize: '22px', fontFamily: 'var(--kaiM)', marginBottom: '8px' } }, (c.ico || '') + ' ' + c.name), body);
    el.onclick = () => {
      if (!sel) { toast('先点上面的一张卡片'); return; }
      const it = sel.it;
      if (it.k === c.k) {
        Sfx.ok(); body.append(h('span', { class: 'chip', style: { background: c.bg || 'var(--u2)' } }, it.t)); sel.el.remove(); sel = null; left--;
        if (it.say) it.say();
        if (!left) { setTimeout(() => { const n = cfg.items.length; showResult(panel, Math.max(0, n - miss), n, () => sortGame(panel, cfg, back, done, l), back, null, null); cfg.after && panel.append(cfg.after()); done && done(); }, 700); }
      } else { miss++; Sfx.bad(); shake(el); if (cfg.hint) toast(cfg.hint(it, c)); }
    };
    catEls[c.k] = el; cats.append(el);
  }
  for (const it of shuffle(cfg.items)) {
    const b = h('button', { class: 'word-chip', style: { fontSize: '21px' } }, it.t);
    b.onclick = () => { $$('.word-chip', pool).forEach(x => x.style.outline = ''); sel = { it, el: b }; b.style.outline = '3px solid var(--gold)'; Sfx.tap(); if (it.say) it.say(); };
    pool.append(b);
  }
  panel.append(pool, cats);
}

/* ============ 站 6：想一想 ============ */
function panelThink(panel, l) {
  panel.innerHTML = '';
  Store.d.th ??= {}; const done = new Set(Store.d.th[l.n] || []);
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '💭 想一想，说一说')),
    buddy('先听题目，想一想，再说给爸爸妈妈听。也可以录下来，自己听一听说得清不清楚。', { mood: 'think', audio: YW.ui && YW.ui.think && YW.ui.think.a }));
  const qs = l.questions.length ? l.questions : [{ q: '用自己的话，把这篇课文讲给爸爸妈妈听。', items: [] }];
  const list = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } });
  qs.forEach((q, i) => {
    const card = h('div', { class: 'q-card' + (done.has(i) ? ' done' : '') });
    const recBox = h('div', { class: 'row' });
    card.append(h('div', { class: 'q' }, h('b', null, i + 1), h('span', { class: 'grow' }, q.q), q.a ? h('button', { class: 'icon-btn sm', onclick: () => Voice.play(q.a) }, '🔊') : null),
      q.items.length ? h('div', { class: 'chips' }, ...q.items.map(t => h('span', { class: 'chip' }, t))) : null,
      h('div', { class: 'row' }, recorder(recBox), recBox, h('span', { class: 'grow' }),
        h('button', { class: 'btn sm', onclick: e => { done.add(i); Store.d.th[l.n] = [...done]; Store.save(); card.classList.add('done'); Sfx.ok(); e.currentTarget.textContent = '说完啦 ✓'; if (done.size >= qs.length) finishStation(l, 'think', e.currentTarget); } }, done.has(i) ? '说完啦 ✓' : '我说完了')));
    list.append(card);
  });
  panel.append(list, h('div', { class: 'q-card', style: { marginTop: '14px', background: 'var(--u2)' } },
    h('div', { class: 'q' }, '👩‍🏫', h('span', null, '当一回小老师：合上屏幕，把这一课最有意思的地方讲给家里人听，再出一道题考考他们！'))),
  h('div', { class: 'row', style: { marginTop: '16px' } }, h('span', { class: 'grow' }), nextStationBtn(l, 'think')));
}
/** 录音按钮：录下来马上回放（只保存在当前页面） */
function recorder(out) {
  let rec = null, chunks = [];
  const b = h('button', { class: 'btn sm rec' }, '🎙 录下来');
  if (!navigator.mediaDevices || !window.MediaRecorder) { b.disabled = true; b.title = '这个浏览器不支持录音'; return b; }
  b.onclick = async () => {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      Voice.stop(); chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop()); b.classList.remove('on'); b.textContent = '🎙 再录一次';
        const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        out.innerHTML = ''; out.append(h('audio', { src: url, controls: true, style: { height: '36px' } }));
      };
      rec.start(); b.classList.add('on'); b.textContent = '⏹ 说完了，停止';
    } catch (e) { toast('没能打开麦克风'); }
  };
  return b;
}

/* ============ 字宝库 ============ */
function viewBank(main) {
  const all = {}; let total = 0, lit = 0;
  for (const l of YW.lessons) for (const x of [...l.shizi, ...l.xiezi]) if (!all[x.c]) { all[x.c] = { x, l }; total++; if (SRS.get('c:' + x.c)) lit++; }
  main.append(h('section', { class: 'card panel' },
    h('div', { class: 'bank-head' }, h('h2', { class: 'title-kai', style: { margin: 0 } }, '💎 字宝库'), h('span', { class: 'pill' }, `点亮 ${lit} / ${total}`), h('span', { class: 'grow' }),
      h('div', { class: 'legend' }, h('span', null, h('i', { style: { background: '#f1ece3' } }), '还没学'), h('span', null, h('i', { style: { background: '#F7E3CF' } }), '铜·刚认识'),
        h('span', null, h('i', { style: { background: '#E8EDF3' } }), '银·记住了'), h('span', null, h('i', { style: { background: '#F6C445' } }), '金·很牢固'))),
    buddy('每学会一个字，它就会亮起来。多复习几次，铜字会变成银字，再变成金字！', { mood: 'wow' }),
    ...YW.units.map(u => {
      const sec = h('div', { class: 'bank-sec' }, h('h3', null, UNIT_ICO[u.n], `第${u.n}单元 · ${UNIT_NAME[u.n]}`));
      const g = h('div', { class: 'bank-grid' });
      for (const [c, { x, l }] of Object.entries(all)) {
        if (l.unit !== u.n) continue;
        const lv = SRS.level('c:' + c);
        g.append(h('button', { class: 'gem' + (lv ? ' l' + lv : ''), title: x.py, onclick: () => { Voice.play(x.a); practice(c, x.py, l); } }, c, h('small', null, lv ? x.py : '')));
      }
      sec.append(g); return sec;
    })));
}

/* ============ 词句宝盒 ============ */
function viewBox(main) {
  const list = Store.d.box || [];
  const card = h('section', { class: 'card panel' }, h('h2', { class: 'title-kai' }, '⭐ 我的词句宝盒'),
    buddy(list.length ? '这些是你收藏的好句子。读一读，说说它们好在哪里？' : '读课文的时候，点一个字，再点"⭐ 收藏这句"，喜欢的句子就会放进这里。', { mood: 'happy' }));
  const box = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } });
  list.slice().reverse().forEach(b => {
    const l = LES[b.n];
    box.append(h('div', { class: 'q-card' }, h('div', { class: 'quote', style: { fontSize: '22px' } }, b.t),
      h('div', { class: 'row muted' }, l ? h('a', { href: `#/l/${l.n}` }, `—— ${l.title}`) : null, h('span', { class: 'grow' }),
        h('button', { class: 'btn ghost sm', onclick: () => { Store.d.box = Store.d.box.filter(x => x !== b); Store.save(); route(); } }, '移出'))));
  });
  card.append(box); main.append(card);
}

/* ============ 今日复习（间隔重复 + 交错题型） ============ */
function findItem(id) {
  const [t, v] = [id.slice(0, 1), id.slice(2)];
  for (const l of YW.lessons) {
    if (t === 'c') { const x = l.xiezi.find(s => s.c === v) || l.shizi.find(s => s.c === v); if (x) return { t, x, l, write: l.xiezi.some(s => s.c === v) }; }
    if (t === 'w') { const x = l.ciyu.find(s => s.w === v); if (x) return { t, x, l }; }
  }
  return null;
}
function viewReview(main) {
  const panel = h('section', { class: 'card panel' }); main.append(panel);
  const due = SRS.due().map(id => [id, Store.d.items[id]]).sort((a, b) => a[1].due - b[1].due).slice(0, 12).map(([id]) => id);
  if (!due.length) {
    const n = Object.keys(Store.d.items).length;
    panel.append(h('h2', { class: 'title-kai' }, '🔁 今日复习'), buddy(n ? '今天要复习的都完成啦！明天再来，记得会更牢。' : '还没有要复习的字。先去小岛上学一课吧！', { cls: 'big', mood: 'happy' }),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/' }, '回到语文岛'), n ? h('button', { class: 'btn ghost', onclick: () => extraReview(panel) }, '再加练 8 个') : null));
    return;
  }
  runReview(panel, due);
}
function extraReview(panel) {
  const ids = Object.entries(Store.d.items).sort((a, b) => a[1].b - b[1].b || b[1].bad - a[1].bad).slice(0, 8).map(([id]) => id);
  runReview(panel, shuffle(ids));
}
function runReview(panel, ids) {
  const qs = ids.map(findItem).map((it, i) => it && Object.assign(it, { id: ids[i] })).filter(Boolean);
  let k = 0, first = 0;
  const allChars = YW.lessons.flatMap(l => [...l.shizi, ...l.xiezi]);
  const allWords = YW.lessons.flatMap(l => l.ciyu);
  panel.innerHTML = '';
  const prog = h('div', { class: 'progress' }, h('i'));
  const area = h('div');
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🔁 今日复习'), h('span', { class: 'muted' }, `${qs.length} 题 · 先自己回想，再看答案`)), prog, area);
  function next(ok, it) {
    SRS.grade(it.id, ok, it.l.n); if (ok) first++;
    k++; prog.firstChild.style.width = (k / qs.length * 100) + '%';
    setTimeout(() => k < qs.length ? ask() : showResult(panel, first, qs.length, () => route(), () => go('#/'), null, null), ok ? 900 : 1600);
  }
  function choices(it, opts, ans, cls, onRight) {
    let tries = 0; const ch = h('div', { class: 'choices' });
    for (const o of opts) {
      const b = h('button', { class: 'choice ' + (cls || '') }, o);
      b.onclick = () => {
        tries++;
        if (o === ans) { b.classList.add('right'); Sfx.ok(); $$('.choice', ch).forEach(x => x.disabled = true); onRight && onRight(); next(tries === 1, it); }
        else { b.classList.add('wrong'); Sfx.bad(); shake(b); }
      };
      ch.append(b);
    }
    return ch;
  }
  function ask() {
    const it = qs[k]; area.innerHTML = '';
    const box = h('div', { class: 'q-big', style: { marginTop: '14px' } });
    area.append(h('div', { class: 'muted', style: { marginTop: '10px' } }, `来自第${it.l.n}课《${it.l.title}》`), box);
    const r = Math.random();
    if (it.t === 'c' && it.write && r < .34 && window.HanziWriter) {
      box.append(h('div', null, '默写：', h('b', { style: { color: 'var(--u)' } }, it.x.py), it.x.w ? `（${it.x.w}）` : ''));
      const tz = h('div', { class: 'tzg', style: { width: '240px', height: '240px', margin: '10px auto 0' } }); box.append(tz);
      let miss = 0; Voice.play(it.x.a);
      const w = writer(tz, it.x.c, 240, { showOutline: false, showHintAfterMisses: 3 });
      w.quiz({ onMistake: () => { miss++; Sfx.bad(); }, onCorrectStroke: () => Sfx.tap(), onComplete: () => { Sfx.ok(); next(miss <= 1, it); } });
      area.append(h('div', { class: 'center', style: { marginTop: '10px' } }, h('button', { class: 'btn ghost sm', onclick: () => { w.showOutline(); miss += 3; } }, '想不起来，看提示')));
    } else if (it.t === 'c' && r < .67) {
      box.append(h('div', null, '听一听，是哪个字？'), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => Voice.play(it.x.a) }, '🔊'));
      const opts = shuffle([it.x.c, ...pick(uniq(allChars.map(x => x.c)).filter(c => c !== it.x.c), 3)]);
      area.append(choices(it, opts, it.x.c, '', null)); setTimeout(() => Voice.play(it.x.a), 300);
    } else if (it.t === 'c') {
      box.append(h('div', null, '这个字怎么读？'), h('div', { class: 'zi-big' }, it.x.c));
      const sib = toneSiblings(it.x.py), others = uniq(allChars.map(x => x.py)).filter(p => p !== it.x.py);
      const opts = shuffle([it.x.py, ...pick(sib, 2), ...pick(others, 1)]).slice(0, 4);
      area.append(choices(it, uniq(opts), it.x.py, 'py', () => Voice.play(it.x.a)));
    } else {
      const cz = it.l.cloze.find(c => c.w === it.x.w);
      const same = allWords.map(x => x.w).filter(w => w !== it.x.w && w.length === it.x.w.length);
      const opts = shuffle([it.x.w, ...pick(same, 3)]);
      if (cz && r < .6) { const [a, b] = cz.s.split(cz.w); box.append(a, h('span', { class: 'blank' }, '？'), b); }
      else { box.append(h('div', null, '听一听，是哪个词？'), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => Voice.play(it.x.a) }, '🔊')); setTimeout(() => Voice.play(it.x.a), 300); }
      area.append(choices(it, opts, it.x.w, '', () => { const bl = box.querySelector('.blank'); if (bl) bl.textContent = it.x.w; Voice.play(it.x.a); }));
    }
  }
  ask();
}

/* ============ 家长看板 ============ */
function viewParent(main) {
  const items = Object.entries(Store.d.items);
  const boxes = [0, 0, 0, 0, 0, 0, 0]; items.forEach(([, v]) => boxes[v.b]++);
  const firm = items.filter(([, v]) => v.b >= 3).length;
  const ok = items.reduce((s, [, v]) => s + v.ok, 0), bad = items.reduce((s, [, v]) => s + v.bad, 0);
  const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); days.push([d, Store.d.days[d] || { ok: 0, bad: 0, act: 0 }]); }
  const maxD = Math.max(1, ...days.map(([, v]) => v.ok + v.bad + v.act * 3));
  const hard = items.filter(([, v]) => v.bad).sort((a, b) => b[1].bad - a[1].bad).slice(0, 16);
  const panel = h('section', { class: 'card panel' },
    h('h2', { class: 'title-kai' }, '👪 家长看板'),
    h('p', { class: 'muted' }, '真正的学习效果看"隔几天还记得多少"，不看当天答对多少。"记牢了"表示这个字词已经隔开复习答对 3 次以上。'),
    h('div', { class: 'stat-grid' },
      h('div', { class: 'stat' }, h('b', null, Store.d.stars), '获得星星'),
      h('div', { class: 'stat' }, h('b', null, items.length), '学过的字词'),
      h('div', { class: 'stat' }, h('b', null, firm), '记牢了'),
      h('div', { class: 'stat' }, h('b', null, ok + bad ? Math.round(ok / (ok + bad) * 100) + '%' : '-'), '答题一次答对率')),
    h('h3', null, '最近 14 天'),
    h('div', { class: 'bars' }, ...days.map(([d, v]) => h('div', null, h('span', { style: { height: ((v.ok + v.bad + v.act * 3) / maxD * 100) + 'px' } }), d.slice(8)))),
    h('h3', null, '记忆盒子分布（盒子越靠后，下次复习隔得越久）'),
    h('div', { class: 'bars' }, ...boxes.map((n, i) => h('div', null, h('span', { style: { height: (n / Math.max(1, ...boxes) * 100) + 'px', background: i >= 3 ? 'linear-gradient(#2FA58A,#7fd1b9)' : '' } }), `${i}号 ${n}`))),
    h('h3', null, '容易错的字词'),
    hard.length ? h('div', { class: 'chips' }, ...hard.map(([id, v]) => h('span', { class: 'chip' }, `${id.slice(2)} ✗${v.bad}`))) : h('p', { class: 'muted' }, '还没有记录。'),
    h('h3', null, '每课进度'),
    h('table', { class: 't' }, h('tr', null, h('th', null, '课'), ...Object.values(ST_META).map(m => h('th', null, m[1]))),
      ...YW.lessons.map(l => h('tr', null, h('td', null, `${l.n} ${l.title}`), ...Object.keys(ST_META).map(s => h('td', null, !lessonStations(l).includes(s) ? '—' : Store.isDone(l.n, s) ? '★' : ''))))),
    h('h3', null, '备份'),
    h('div', { class: 'row' },
      h('button', { class: 'btn soft', onclick: () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(Store.d)], { type: 'application/json' })), download: `语文岛进度-${today()}.json` }); a.click(); } }, '⬇️ 导出进度'),
      h('label', { class: 'btn ghost' }, '⬆️ 导入进度', h('input', { type: 'file', accept: '.json', class: 'hide', onchange: async e => { try { Store.d = JSON.parse(await e.target.files[0].text()); Store.save(); Store.load(); toast('导入成功'); route(); } catch (er) { toast('文件不对'); } } })),
      h('button', { class: 'btn ghost', onclick: () => { if (confirm('确定清空所有学习记录吗？这一步不能撤销。')) { localStorage.removeItem(Store.key); Store.load(); route(); } } }, '🗑️ 清空记录')));
  main.append(panel);
}

/* ============ 启动 ============ */
function boot() {
  $('#logo').innerHTML = inkSVG() + '<span>语文岛</span>';
  if (window.questChip) questChip();
  window.addEventListener('hashchange', route);
  route();
}
document.addEventListener('DOMContentLoaded', boot);
