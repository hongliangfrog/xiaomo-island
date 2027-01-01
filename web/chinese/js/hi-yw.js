'use strict';
/* ============ 四到六年级语文共用（只在设了 window.GRADE 的页面加载，放在 special.js、app.js 后面、本书 special-{书号}.js 前面）
   1. 清掉三年级 special.js 顺手登记的专题（SPECIAL[4]、[6]…）、预测停顿点 PREDICT、关键句 KEYS——函数还能用，登记不要
   2. 古诗词 / 文言文阅读器 hiPoemReader：听一听（朗读停顿“/”）、背一背（遮字）、白话（逐句对照，能听）、字词（重点字词 + 课本注释）
      数据：l.poems[i] = { title, author, kind:'P'|'C', lines[{t,py,r,br?}], la[每句朗读], notes[], trans[逐句白话], words[{w,m}], pause[带“/”的句子], gist, ta[], ga }
   3. 数据驱动的专题互动：window.YWS[课号] = { name, play:[{ type, ico, name, desc, … }] }，type：
      sort（分类）、choice（选择题）、order（排序）、key（找关键句）、match（连一连）、speed（计时阅读 + 理解题）、pause（文言断句）
   4. 综合性学习等板块的互动：window.XSPECIAL[板块标题] = (x, idx) => 元素（extras.js 会调用） ============ */
for (const k of Object.keys(SPECIAL)) delete SPECIAL[k];
if (typeof PREDICT !== 'undefined') for (const k of Object.keys(PREDICT)) delete PREDICT[k];
if (typeof KEYS !== 'undefined') for (const k of Object.keys(KEYS)) delete KEYS[k];
window.XSPECIAL = window.XSPECIAL || {};

document.head.append(h('style', null, `
.text p.sub-h{text-align:center;font-family:var(--kaiM);font-size:1.18em;color:#8a5a2b;text-indent:0;margin-top:1.2em}
.text p.sub-h .pn{display:none}
.poem-line.br{margin-bottom:1em}
.poem-line .ps{color:#E05A47;font-weight:700;margin:0 .1em;opacity:.8}
.pc-wrap{display:flex;flex-direction:column;gap:12px;margin-top:14px}
.pc-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start;background:#FFFDF6;border:1px solid #efe3c8;border-radius:14px;padding:10px 14px}
.pc-row .yuan{font-family:var(--kaiM);font-size:22px;line-height:1.7}
.pc-row .bai{font-size:17px;line-height:1.7;color:#4b4452}
.pc-row.hide-bai .bai{filter:blur(5px);cursor:pointer}
.pc-words{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.pc-words .w{background:#FFF3C9;border-radius:12px;padding:8px 12px;font-size:16px}
.pc-words .w b{font-family:var(--kaiM);font-size:20px;color:#B07A00;margin-right:6px}
.hi-match{display:grid;grid-template-columns:1fr 1fr;gap:12px 40px;margin-top:12px}
.hi-match button{font-size:18px;text-align:left;padding:10px 14px;border-radius:14px;border:2px solid #e6dccb;background:#fff;cursor:pointer;line-height:1.5}
.hi-match button.sel{border-color:var(--gold);background:#FFF6D6}
.hi-match button.ok{border-color:#2FA58A;background:#E3F4EC;color:#1e6b56;cursor:default}
.hi-speed .clock{font-size:42px;font-family:var(--kaiM);color:#3D8FD1;text-align:center;margin:8px 0}
.hi-pause{font-family:var(--kaiM);font-size:28px;line-height:2.2;letter-spacing:.06em}
.hi-pause .gap{display:inline-block;width:.55em;cursor:pointer;text-align:center;color:#ccc;border-radius:6px}
.hi-pause .gap:hover{background:#FFF0C2}
.hi-pause .gap.on{color:#E05A47;font-weight:700}
.hi-pause .gap.ok{color:#2FA58A;font-weight:700}
`));

/* ================= 古诗词 / 文言文阅读器 ================= */
function hiPoemReader(panel, l) {
  Store.d.poem ??= {}; const seen = new Set(Store.d.poem[l.n] || []);
  const isC = l.poems.every(P => P.kind === 'C');
  let cur = 0, mode = 'listen', level = 0;
  const tabs = h('div', { class: 'sp-tabs' }), modeSeg = h('div', { class: 'sp-tabs' }), stage = h('div');
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, isC ? '🏺 文言小课堂' : '📜 诗画卷'),
    h('span', { class: 'muted' }, isC ? '听一听停顿，对照白话读懂它，再背一背。' : '听一听、背一背，对照白话想一想诗人眼里的画面。')), tabs, modeSeg, stage);
  const imgs = l.imgs.filter(i => !i.a).slice(0, l.poems.length);
  function mark(P) { seen.add(P.title); Store.d.poem[l.n] = [...seen]; Store.save(); if (seen.size >= l.poems.length) finishStation(l, 'read', stage); }
  function drawTabs() {
    tabs.innerHTML = '';
    if (l.poems.length > 1) l.poems.forEach((P, i) => tabs.append(h('button', { class: 'btn ' + (i === cur ? '' : 'ghost'), onclick: () => { cur = i; level = 0; draw(); } }, (seen.has(P.title) ? '✓ ' : '') + P.title)));
    modeSeg.innerHTML = '';
    const P = l.poems[cur];
    const ms = [['listen', '🎧 听一听'], ['recite', '🧠 背一背'], ['bai', isC ? '💬 文白对照' : '💬 白话诗意'], ['word', '🔎 字词']];
    for (const [m, t] of ms) { if ((m === 'bai' && !P.trans) || (m === 'word' && !(P.words || P.notes || []).length)) continue; modeSeg.append(h('button', { class: 'btn sm ' + (m === mode ? 'soft' : 'ghost'), onclick: () => { mode = m; level = m === 'recite' ? 1 : 0; draw(); } }, t)); }
  }
  function lineEl(P, ln, li, nodes, start, pause) {
    const row = h('div', { class: 'poem-line' + (ln.br ? ' br' : '') });
    const cuts = new Set(); if (pause && P.pause && P.pause[li]) { let k = 0; for (const ch of P.pause[li]) { if (ch === '/') cuts.add(k); else k++; } }
    [...ln.t].forEach((c, ci) => {
      if (cuts.has(ci)) row.append(h('span', { class: 'ps' }, '/'));
      const hid = mode === 'recite' && HANRE.test(c) && maskAt(li, ci, level);
      const el = HANRE.test(c) ? h('ruby', { class: hid ? 'mask' : '' }, c, h('rt', { class: (ln.r || []).includes(ci) ? 'r' : '' }, ln.py[ci] || '')) : h('span', null, c);
      if (hid) el.onclick = () => { el.classList.add('peek'); Sfx.tap(); setTimeout(() => el.classList.remove('peek'), 1500); };
      else if (HANRE.test(c)) el.onclick = () => charPop(el, c, ln.py[ci], { lesson: l });
      nodes[start + ci] = el; row.append(el);
    });
    return row;
  }
  function draw() {
    Voice.stop(); drawTabs(); stage.innerHTML = '';
    const P = l.poems[cur];
    const [dyn = '', name = ''] = (P.author || '').split('·');
    const spoken = `${P.title}。` + (name ? `${dyn}，${name}。` : '');
    const starts = []; let off = spoken.length; P.lines.forEach(x => { starts.push(off); off += x.t.length; });
    const nodes = [];
    if (mode === 'bai') { stage.append(baiView(P)); return; }
    if (mode === 'word') { stage.append(wordView(P)); return; }
    const lines = h('div', { class: 'poem-lines' + (isC ? ' prose' : '') });
    P.lines.forEach((ln, li) => lines.append(lineEl(P, ln, li, nodes, starts[li], mode === 'listen')));
    const play = async () => {
      playBtn.textContent = '⏸'; lines.classList.add('karaoke');
      await Voice.play(P.a, { rate: 0.95, onMark: (i, m) => nodes.forEach((n, k) => { if (n) { n.classList.toggle('cur', k >= m[1] && k < m[2]); n.classList.toggle('read', k < m[2]); } }) });
      nodes.forEach(n => n && n.classList.remove('cur')); playBtn.textContent = '▶'; mark(P);
    };
    const playBtn = h('button', { class: 'listen-btn', style: { width: '64px', height: '64px', fontSize: '28px' }, onclick: () => playBtn.textContent === '⏸' ? (Voice.stop(), playBtn.textContent = '▶') : play() }, '▶');
    const paper = h('div', { class: 'poem-paper', style: isC ? { maxWidth: '760px', textAlign: 'left' } : {} },
      h('div', { class: 'poem-title' }, P.title), name ? h('div', { class: 'poem-author' }, `〔${dyn}〕${name}`) : h('div', { class: 'poem-author' }, '\u00a0'), lines,
      h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '14px' } }, playBtn, ...(mode === 'recite' ? reciteBtns(P) : [])));
    const pic = imgs[cur] && !isC ? h('div', { class: 'poem-pic', style: { backgroundImage: `url(media/img/${imgs[cur].f})` } }) : null;
    stage.append(h('div', { class: 'poem-wrap' }, paper, pic));
    if (mode === 'listen' && P.pause) stage.append(h('div', { class: 'muted', style: { textAlign: 'center' } }, '红色的“/”是朗读时稍稍停顿的地方。跟着读一读，读出节奏。'));
    if (mode === 'recite') stage.prepend(buddy(level >= 3 ? '只剩每句的第一个字了，你能背出来吗？' : '看不见的字，先在心里想一想，想不起来就点它偷看一下。', { mood: 'think' }));
    if (P.gist && mode === 'listen') stage.append(h('div', { class: 'q-card', style: { marginTop: '12px' } }, h('div', { class: 'q' }, '💡', h('span', { class: 'grow' }, P.gist), P.ga ? h('button', { class: 'icon-btn sm', onclick: () => Voice.play(P.ga) }, '🔊') : null)));
  }
  function baiView(P) {
    const box = h('div', { class: 'pc-wrap' });
    let hide = false;
    const rows = P.lines.map((ln, i) => {
      const row = h('div', { class: 'pc-row' },
        h('div', { class: 'yuan' }, ln.t, ' ', h('button', { class: 'icon-btn sm', title: '听原文', onclick: () => Voice.play(P.la && P.la[i]) }, '🔊')),
        h('div', { class: 'bai' }, P.trans[i] || '', ' ', P.ta && P.ta[i] ? h('button', { class: 'icon-btn sm', title: '听白话', onclick: e => { e.stopPropagation(); Voice.play(P.ta[i]); } }, '🔈') : null));
      row.querySelector('.bai').onclick = () => row.classList.remove('hide-bai');
      return row;
    });
    box.append(buddy(isC ? '左边是古文，右边是白话。先自己试着说说每句的意思，再点开右边对一对。' : '左边是诗句，右边是它的意思。读的时候想象诗里的画面。', { mood: 'think' }),
      h('div', { class: 'row' }, h('button', { class: 'btn sm soft', onclick: e => { hide = !hide; rows.forEach(r => r.classList.toggle('hide-bai', hide)); e.currentTarget.textContent = hide ? '👀 显示白话' : '🙈 先遮住白话，自己说说'; } }, '🙈 先遮住白话，自己说说')), ...rows);
    mark(P);
    return box;
  }
  function wordView(P) {
    const box = h('div', { class: 'poem-notes' });
    if ((P.words || []).length) box.append(h('h3', { class: 'title-kai' }, '🔎 重点字词'), h('div', { class: 'pc-words' }, ...P.words.map(w => h('div', { class: 'w' }, h('b', null, w.w), w.m))));
    if ((P.notes || []).length) {
      box.append(h('h3', { class: 'title-kai', style: { marginTop: '14px' } }, '📌 课本注释'));
      for (const n of P.notes) { const m = n.match(/^([①-⑳])〔(.+?)〕(.*)$/); box.append(h('div', { class: 'note' }, m ? [h('b', null, m[1] + ' ' + m[2]), h('span', null, m[3])] : n)); }
    }
    return box;
  }
  function reciteBtns(P) {
    return [h('button', { class: 'btn ghost', disabled: level <= 1, onclick: () => { level--; draw(); } }, '少遮一点'),
      level < 3 ? h('button', { class: 'btn', onclick: () => { level++; Sfx.whoosh(); draw(); } }, '再遮一点') :
        h('button', { class: 'btn', onclick: e => { Sfx.star(); confetti(); mark(P); e.currentTarget.textContent = '背下来啦 ✓'; } }, '我背下来啦！')];
  }
  draw();
}

/* ================= 数据驱动的专题互动 ================= */
const HI_PLAY = {
  sort: (cfg) => (p, l, b, d) => sortGame(p, { title: (cfg.ico || '🧺') + ' ' + cfg.name, sub: cfg.sub || '先点一张卡片，再点它属于的篮子。', intro: cfg.intro,
    cats: cfg.cats.map((c, i) => ({ k: c.k || String(i), name: c.name, ico: c.ico || '', color: c.color || ['#3D8FD1', '#E05A47', '#2FA58A', '#F2B135'][i % 4], bg: c.bg })),
    items: cfg.items.map(([t, k]) => ({ t, k: String(k), say: () => sayPhrase(l, t) })),
    after: cfg.after ? () => h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('div', { class: 'q' }, '🤔', h('span', null, cfg.after))) : null }, b, d, l),
  choice: (cfg) => (p, l, b, d) => choiceRun(p, shuffle(cfg.qs).map(q => ({ opts: shuffle(q.opts.slice()), ans: q.a,
    prompt: box => { box.append(q.q); if (q.quote) box.append(h('div', { class: 'muted', style: { marginTop: '10px', fontFamily: 'var(--kaiM)', fontSize: '20px' } }, '“' + q.quote + '”')); },
    say: q.quote ? () => sayPhrase(l, q.quote) : null,
    onRight: async box => { if (q.why) box.append(h('div', { class: 'narr', style: { marginTop: '10px' } }, q.why)); await sleep(q.why ? 1800 : 700); } })), { title: (cfg.ico || '❓') + ' ' + cfg.name, back: b, done: d, l }),
  order: (cfg) => (p, l, b, d) => orderGame(p, l, { p: -2, items: cfg.items }, b, d, { title: (cfg.ico || '🧵') + ' ' + cfg.name }),
  key: (cfg) => (p, l, b, d) => { KEYS[l.n] = cfg.keys; keyGame(p, l, b, d); },
  match: (cfg) => (p, l, b, d) => matchRun(p, l, cfg, b, d),
  speed: (cfg) => (p, l, b, d) => speedRun(p, l, cfg, b, d),
  pause: (cfg) => (p, l, b, d) => pauseRun(p, l, cfg, b, d),
};
/** 连一连：左边点一个，右边点和它配对的 */
function matchRun(panel, l, cfg, back, done) {
  gameHead(panel, (cfg.ico || '🔗') + ' ' + cfg.name, back, cfg.sub || '先点左边的一个，再点右边和它配对的。');
  if (cfg.intro) panel.append(buddy(cfg.intro, { mood: 'think' }));
  const box = h('div', { class: 'hi-match' }), L = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }), R = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
  let sel = null, left = cfg.pairs.length, miss = 0;
  cfg.pairs.forEach(([a], i) => { const bt = h('button', null, a); bt.onclick = () => { if (bt.classList.contains('ok')) return; $$('button', L).forEach(x => x.classList.remove('sel')); bt.classList.add('sel'); sel = { i, bt }; Sfx.tap(); sayPhrase(l, a); }; L.append(bt); });
  shuffle(cfg.pairs.map(([, b2], i) => [b2, i])).forEach(([b2, i]) => { const bt = h('button', null, b2); bt.onclick = () => {
    if (!sel || bt.classList.contains('ok')) { if (!sel) toast('先点左边的一个'); return; }
    if (sel.i === i) { Sfx.ok(); bt.classList.add('ok'); sel.bt.classList.remove('sel'); sel.bt.classList.add('ok'); sel = null; left--; if (!left) setTimeout(() => { showResult(panel, Math.max(0, cfg.pairs.length - miss), cfg.pairs.length, () => matchRun(panel, l, cfg, back, done), back, l, null); if (cfg.after) panel.append(h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('div', { class: 'q' }, '🤔', h('span', null, cfg.after)))); done && done(); }, 600); }
    else { miss++; Sfx.bad(); shake(bt); } }; R.append(bt); });
  box.append(L, R); panel.append(box);
}
/** 计时阅读：按“开始”计时，读完按“读完了”，再答几道理解题（五上第二单元：阅读要有一定的速度） */
function speedRun(panel, l, cfg, back, done) {
  gameHead(panel, (cfg.ico || '⏱️') + ' ' + cfg.name, back, cfg.sub || '集中注意力，不回读，遇到不懂的词也不停下来。');
  const chars = l.paras.reduce((s, p) => s + p.t.replace(/[^\u3400-\u9fff]/g, '').length, 0);
  const clock = h('div', { class: 'clock' }, '0 秒'), text = h('div', { class: 'text', style: { display: 'none', maxHeight: '55vh', overflow: 'auto' } }, ...l.paras.map(p => h('p', null, p.t)));
  let t0 = 0, timer = null;
  const start = h('button', { class: 'btn big' }, '▶ 开始计时阅读'), stop = h('button', { class: 'btn big', style: { display: 'none' } }, '✅ 读完了');
  start.onclick = () => { t0 = Date.now(); text.style.display = ''; start.style.display = 'none'; stop.style.display = ''; timer = setInterval(() => { clock.textContent = Math.round((Date.now() - t0) / 1000) + ' 秒'; }, 500); };
  stop.onclick = () => { clearInterval(timer); const sec = Math.max(1, Math.round((Date.now() - t0) / 1000)), v = Math.round(chars / sec * 60);
    Store.d.speed ??= {}; const best = Store.d.speed[l.n]; Store.d.speed[l.n] = Math.max(best || 0, v); Store.save();
    text.style.display = 'none'; stop.style.display = 'none';
    panel.append(h('div', { class: 'q-card' }, h('div', { class: 'q' }, '⏱️', h('span', null, `你用了 ${sec} 秒，读了约 ${chars} 个字，每分钟大约 ${v} 字。五年级默读一般每分钟不少于 300 字。${best ? `上次最好：每分钟 ${best} 字。` : ''}`))),
      h('button', { class: 'btn', onclick: () => HI_PLAY.choice({ name: '读懂了吗？', ico: '❓', qs: cfg.qs })(panel, l, back, done) }, '答几道题，看看读懂了没有 →')); };
  onLeave(() => clearInterval(timer));
  panel.append(clock, h('div', { class: 'row', style: { justifyContent: 'center' } }, start, stop), text);
}
/** 文言断句：在该停顿的地方点一下（数据：cfg.items = ['群儿/戏于庭', …]） */
function pauseRun(panel, l, cfg, back, done) {
  gameHead(panel, (cfg.ico || '🏺') + ' ' + cfg.name, back, cfg.sub || '读一读，在该稍稍停顿的地方点一下。');
  let k = 0, miss = 0;
  const box = h('div'); panel.append(box);
  function show() {
    box.innerHTML = '';
    const raw = cfg.items[k], want = new Set(); let txt = '';
    for (const ch of raw) { if (ch === '/') want.add(txt.length); else txt += ch; }
    const got = new Set(), line = h('div', { class: 'hi-pause' });
    [...txt].forEach((c, i) => {
      if (i > 0 && HANRE.test(c) && HANRE.test(txt[i - 1])) { const g = h('span', { class: 'gap' }, '·'); g.onclick = () => { if (want.has(i)) { g.textContent = '/'; g.className = 'gap ok'; got.add(i); Sfx.ok(); if (got.size === want.size) next(); } else { miss++; Sfx.bad(); shake(g); } }; line.append(g); }
      line.append(c);
    });
    box.append(h('div', { class: 'muted' }, `第 ${k + 1} / ${cfg.items.length} 句（这一句要停 ${want.size} 处）`), line);
    if (!want.size) setTimeout(next, 600);
  }
  async function next() { await sayPhrase(l, cfg.items[k].replace(/\//g, '')); await sleep(500); k++; if (k < cfg.items.length) show(); else { showResult(panel, Math.max(0, cfg.items.length - Math.min(miss, cfg.items.length)), cfg.items.length, () => pauseRun(panel, l, cfg, back, done), back, l, null); done && done(); } }
  show();
}
/** 把 window.YWS（本书数据）登记成 SPECIAL；古诗、文言文课自动用 hiPoemReader */
function hiRegister() {
  for (const l of YW.lessons) {
    const sp = (window.YWS || {})[l.n];
    const ent = {};
    if (sp) { ent.name = sp.name; ent.play = sp.play.map(c => ({ ico: c.ico || '✨', name: c.name, desc: c.desc || '', run: HI_PLAY[c.type](c) })); }
    if (l.poems && l.poems.length && (l.kind === 'P' || l.kind === 'C')) { ent.read = hiPoemReader; ent.name = ent.name || (l.kind === 'C' ? '文言小课堂' : '诗画卷'); }
    if (ent.name) SPECIAL[l.n] = Object.assign(SPECIAL[l.n] || {}, ent);
  }
}
