'use strict';
/* 各课的专题互动。SPECIAL[课号] = { name, read?(panel,l), play?: [{ico,name,desc,run(panel,l,back,done)}] } */
const SPECIAL = {};
/** 在某段课文里找一句话的位置，返回 [段, 起点, 终点] */
function findIn(l, phrase) {
  for (let i = 0; i < l.paras.length; i++) { const t = l.paras[i].t.replace(/\n/g, ''), k = t.indexOf(phrase); if (k >= 0) return [l.paras[i], k, k + phrase.length]; }
  return null;
}
function sayPhrase(l, phrase) { const f = findIn(l, phrase); return f ? Voice.span(f[0].a, f[1], f[2]) : Promise.resolve(); }

/* ================= 古诗：诗画卷 ================= */
function poemReader(panel, l) {
  Store.d.poem ??= {}; const seen = new Set(Store.d.poem[l.n] || []);
  let cur = 0, mode = 'listen', level = 0;
  const tabs = h('div', { class: 'sp-tabs' }), modeSeg = h('div', { class: 'sp-tabs' }), stage = h('div');
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '📜 诗画卷'), h('span', { class: 'muted' }, '听一听、背一背，看看诗人眼里的画面。')), tabs, modeSeg, stage);
  const imgs = l.imgs.filter(i => !i.a).slice(0, l.poems.length);
  function drawTabs() {
    tabs.innerHTML = '';
    l.poems.forEach((P, i) => tabs.append(h('button', { class: 'btn ' + (i === cur ? '' : 'ghost'), onclick: () => { cur = i; level = 0; draw(); } }, (seen.has(P.title) ? '✓ ' : '') + P.title)));
    modeSeg.innerHTML = '';
    for (const [m, t] of [['listen', '🎧 听一听'], ['recite', '🧠 背一背'], ['mean', '💡 诗意']]) modeSeg.append(h('button', { class: 'btn sm ' + (m === mode ? 'soft' : 'ghost'), onclick: () => { mode = m; level = m === 'recite' ? 1 : 0; draw(); } }, t));
  }
  function mark(P) {
    seen.add(P.title); Store.d.poem[l.n] = [...seen]; Store.save();
    if (seen.size >= l.poems.length) finishStation(l, 'read', stage);
  }
  function draw() {
    Voice.stop(); drawTabs(); stage.innerHTML = '';
    const P = l.poems[cur];
    const [dyn = '', name = ''] = P.author.split('·');
    const spoken = `${P.title}。${dyn}，${name}。`;
    const lineStart = []; let off = spoken.length; P.lines.forEach(x => { lineStart.push(off); off += x.t.length; });
    const nodes = [];
    const lines = h('div', { class: 'poem-lines' });
    P.lines.forEach((ln, li) => {
      const row = h('div', { class: 'poem-line' });
      [...ln.t].forEach((c, ci) => {
        const hidden = mode === 'recite' && HANRE.test(c) && maskAt(li, ci, level);
        const el = HANRE.test(c) ? h('ruby', { class: hidden ? 'mask' : '' }, c, h('rt', { class: ln.r.includes(ci) ? 'r' : '' }, ln.py[ci] || '')) : h('span', null, c);
        if (hidden) el.onclick = () => { el.classList.add('peek'); Sfx.tap(); setTimeout(() => el.classList.remove('peek'), 1500); };
        else if (HANRE.test(c)) el.onclick = () => charPop(el, c, ln.py[ci], { lesson: l });
        nodes[lineStart[li] + ci] = el; row.append(el);
      });
      lines.append(row);
    });
    const play = async () => {
      playBtn.textContent = '⏸'; lines.classList.add('karaoke');
      await Voice.play(P.a, { rate: 0.95, onMark: (i, m) => nodes.forEach((n, k) => { if (n) { n.classList.toggle('cur', k >= m[1] && k < m[2]); n.classList.toggle('read', k < m[2]); } }) });
      nodes.forEach(n => n && n.classList.remove('cur')); playBtn.textContent = '▶'; mark(P);
    };
    const playBtn = h('button', { class: 'listen-btn', style: { width: '64px', height: '64px', fontSize: '28px' }, onclick: () => playBtn.textContent === '⏸' ? (Voice.stop(), playBtn.textContent = '▶') : play() }, '▶');
    const paper = h('div', { class: 'poem-paper' },
      h('div', { class: 'poem-title' }, P.title), dyn ? h('div', { class: 'poem-author' }, `〔${dyn}〕${name}`) : h('div', { class: 'poem-author' }, '\u00a0'), lines,
      h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '14px' } }, playBtn, ...(mode === 'recite' ? reciteBtns(P) : [])));
    const pic = imgs[cur] ? h('div', { class: 'poem-pic', style: { backgroundImage: `url(media/img/${imgs[cur].f})` } }) : null;
    stage.append(h('div', { class: 'poem-wrap' }, paper, pic));
    if (mode === 'mean') stage.append(poemMeaning(P, l));
    if (mode === 'recite') stage.prepend(buddy(level >= 3 ? '只剩每句的第一个字了，你能背出来吗？' : '看不见的字，先在心里想一想，想不起来就点它偷看一下。', { mood: 'think' }));
  }
  function reciteBtns(P) {
    return [h('button', { class: 'btn ghost', disabled: level <= 1, onclick: () => { level--; draw(); } }, '少遮一点'),
      level < 3 ? h('button', { class: 'btn', onclick: () => { level++; Sfx.whoosh(); draw(); } }, '再遮一点') :
        h('button', { class: 'btn', onclick: e => { Sfx.star(); confetti(); mark(P); e.currentTarget.textContent = '背下来啦 ✓'; } }, '我背下来啦！')];
  }
  draw();
}
/** 背诵遮字：level 1 遮 1/3，2 遮 2/3，3 只留每句第一个字 */
function maskAt(li, ci, level) {
  if (!level || ci === 0) return false;
  if (level >= 3) return true;
  return ((ci + li) % 3) < level;
}
/** 诗意：注释卡片 + 每句白话（来自课本注释） */
function poemMeaning(P, l) {
  const box = h('div', { class: 'poem-notes' });
  box.append(h('h3', { class: 'title-kai' }, '📌 注释（课本里的）'));
  for (const n of P.notes) {
    const m = n.match(/^([①-⑩])〔(.+?)〕(.*)$/);
    box.append(h('div', { class: 'note' }, m ? [h('b', null, m[1] + ' ' + m[2]), h('span', null, m[3])] : n));
  }
  const q = l.questions.find(x => x.q.includes('意思') || x.q.includes('季节'));
  if (q) box.append(h('div', { class: 'q-card', style: { marginTop: '12px' } }, h('div', { class: 'q' }, '💭', h('span', null, q.q)),
    q.items.length ? h('div', { class: 'chips' }, ...q.items.map(t => h('span', { class: 'chip' }, t))) : null,
    h('div', { class: 'muted' }, '提示：借助上面的注释，一个词一个词地想它的意思，再连成一句话说出来。')));
  return box;
}
SPECIAL[4] = { name: '诗画卷', read: poemReader };
SPECIAL[17] = { name: '诗画卷', read: poemReader };

/* ================= 第6课 秋天的雨：调色盘 ================= */
const PAINT = [
  { k: 'ginkgo', name: '银杏树', col: ['黄色'], key: '黄色给了银杏树' },
  { k: 'maple', name: '枫树', col: ['红色'], key: '红色给了枫树' },
  { k: 'field', name: '田野', col: ['金黄色'], key: '金黄色是给田野的' },
  { k: 'fruit', name: '果树', col: ['橙红色'], key: '橙红色是给果树的' },
  { k: 'flower', name: '菊花', col: ['紫红', '淡黄', '雪白'], key: '菊花仙子得到的颜色就更多了' },
];
const COLORS = { '黄色': '#F7D14C', '红色': '#E2503F', '金黄色': '#F0B429', '橙红色': '#F27B35', '紫红': '#B5487A', '淡黄': '#F6E7A1', '雪白': '#FFFFFF' };
function paintGame(panel, l, back, done) {
  gameHead(panel, '🎨 秋雨的颜料盒', back, '秋天的雨把颜色分给了谁？选一种颜色，再点画上的东西。');
  let color = null; const filled = new Set();
  const narr = h('div', { class: 'narr' }, '秋天的雨，有一盒五彩缤纷的颜料……');
  const pal = h('div', { class: 'palette' });
  for (const [n, c] of Object.entries(COLORS)) pal.append(h('button', { class: 'paint', style: { '--c': c }, title: n, onclick: e => { color = n; $$('.paint', pal).forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); Sfx.tap(); } }, h('i'), n));
  const svg = h('div', { class: 'sp-stage paint-stage', html: PAINT_SVG });
  panel.append(pal, svg, narr);
  svg.addEventListener('click', async e => {
    const g = e.target.closest('[data-k]'); if (!g) return;
    const it = PAINT.find(p => p.k === g.dataset.k);
    if (!color) { toast('先选一种颜色'); return; }
    if (!it.col.includes(color)) { Sfx.bad(); shake(svg); narr.innerHTML = ''; narr.append(`${color}不是给${it.name}的。想一想课文里怎么说？`); return; }
    Sfx.ok();
    (it.k === 'flower' ? [g] : $$(`[data-k="${it.k}"]`, svg)).forEach(x => x.style.setProperty('--fill', COLORS[color]));
    g.classList.add('done');
    const r = g.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, COLORS[color]);
    if (!filled.has(it.k)) {
      filled.add(it.k);
      const f = findIn(l, it.key);
      if (f) { const t = f[0].t.replace(/\n/g, ''), [a, b, s] = sentenceAt(t, f[1]); narr.innerHTML = ''; narr.append(h('em', null, '「'), s, h('em', null, '」')); await Voice.span(f[0].a, a, b); }
      if (filled.size === PAINT.length) { await sleep(400); confetti(); narr.innerHTML = ''; narr.append('五彩缤纷！秋天的雨把颜色分给了这么多朋友。', paintMore(l)); done(); }
    }
  });
}
function paintMore(l) {
  const objs = ['苹果', '柿子', '高粱', '枫叶', '天空', '大雁'], cols = Object.keys(COLORS);
  let c = cols[1], o = objs[0];
  const sel = (arr, v, f) => h('select', { class: 'sel', onchange: e => f(e.target.value) }, ...arr.map(x => h('option', { selected: x === v }, x)));
  const inp = h('input', { class: 'inp', placeholder: '像什么呢？', style: { width: '14em' } });
  return h('div', { class: 'q-card', style: { marginTop: '12px' } }, h('div', { class: 'q' }, '✏️', h('span', null, '照样子说一说：秋天的雨还会把颜色分给谁？')),
    h('div', { class: 'row', style: { fontFamily: 'var(--kai)', fontSize: '21px' } }, '它把', sel(cols, c, v => c = v), '给了', sel(objs, o, v => o = v), '，', inp),
    h('button', { class: 'btn sm', onclick: () => { if (!inp.value.trim()) { toast('写一写它像什么'); return; } saveSentence(`它把${c}给了${o}，${inp.value.trim()}`, l); } }, '⭐ 放进宝盒'));
}
const PAINT_SVG = `<svg viewBox="0 0 900 430" class="paint-svg">
<rect width="900" height="430" fill="#EEF5FA"/><path d="M0 300 Q220 250 450 290 T900 280 V430 H0Z" fill="#D9D4C7"/>
<g data-k="field" class="pt"><path d="M0 330 Q200 300 420 330 T900 320 V430 H0Z"/><path d="M0 370 Q260 345 520 372 T900 362 V430 H0Z" opacity=".75"/></g>
<rect x="128" y="190" width="18" height="120" rx="6" fill="#8A6142"/>
<g data-k="ginkgo" class="pt">${[[137, 150, 70], [95, 185, 48], [180, 185, 50], [137, 105, 46]].map(([x, y, r]) => `<path d="M${x} ${y + r * .2} L${x - r} ${y - r * .3} A${r} ${r} 0 0 1 ${x + r} ${y - r * .3} Z"/>`).join('')}</g>
<rect x="330" y="200" width="16" height="110" rx="6" fill="#7A4F33"/>
<g data-k="maple" class="pt">${[[338, 150, 62], [300, 190, 40], [378, 190, 40]].map(([x, y, r]) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * 2 * i / 10 - Math.PI / 2, rr = i % 2 ? r * .55 : r; return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`; }).join(' ')}"/>`).join('')}</g>
<rect x="560" y="190" width="18" height="120" rx="6" fill="#7A4F33"/><ellipse cx="569" cy="160" rx="95" ry="70" fill="#7DA35A"/>
<g data-k="fruit" class="pt">${[[520, 140], [555, 120], [600, 135], [630, 170], [540, 185], [585, 175], [505, 172], [612, 105]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15"/>`).join('')}</g>
${[[720, 330], [780, 300], [840, 335], [760, 370], [690, 375]].map(([x, y], i) => `<g data-k="flower" class="pt flower"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 60}" stroke="#5C9E3F" stroke-width="5"/>${Array.from({ length: 12 }, (_, j) => `<ellipse cx="${x}" cy="${y - 20}" rx="7" ry="20" transform="rotate(${j * 30} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="9" fill="#E5A52B"/></g>`).join('')}
<g opacity=".55" stroke="#9fb7c8" stroke-width="2">${Array.from({ length: 26 }, () => { const x = Math.random() * 900, y = Math.random() * 260; return `<line x1="${x}" y1="${y}" x2="${x - 6}" y2="${y + 16}"/>`; }).join('')}</g></svg>`;
SPECIAL[6] = { name: '秋雨调色盘', play: [{ ico: '🎨', name: '秋雨的颜料盒', desc: '帮秋雨把颜色分给银杏树、枫树……', run: paintGame }] };

/* ================= 大自然的声音（WebAudio 合成） ================= */
const Nature = {
  out() { const c = Sfx.ac(); this.g ??= c.createGain(); this.g.connect(c.destination); this.g.gain.value = 1; return c; },
  noiseBuf(c, sec) { const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; },
  stop() { if (this.g) { this.g.disconnect(); this.g = null; } },
  bed(sec, { type = 'lowpass', f = 800, q = .7, vol = .3, lfo = 0, lfoDepth = 0, swell = 0 } = {}) {
    const c = this.out(), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = this.noiseBuf(c, sec); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .4); g.gain.setValueAtTime(vol, t + sec - .6); g.gain.linearRampToValueAtTime(0, t + sec);
    if (lfo) { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = lfo; og.gain.value = lfoDepth; o.connect(og).connect(fl.frequency); o.start(t); o.stop(t + sec); }
    if (swell) { const o = c.createOscillator(), og = c.createGain(), sg = c.createGain(); o.frequency.value = swell; og.gain.value = .5; sg.gain.value = .5; o.connect(og).connect(sg.gain); s.connect(fl).connect(sg).connect(g); o.start(t); o.stop(t + sec); }
    else s.connect(fl).connect(g);
    g.connect(this.g); s.start(t);
  },
  blip(t, f, f2, dur, type = 'sine', vol = .15) {
    const c = this.out(), o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur);
    o.connect(g).connect(this.g); o.start(t0); o.stop(t0 + dur + .02);
  },
  play(kind, sec = 3.2) {
    this.stop();
    const R = Math.random;
    switch (kind) {
      case 'breeze': this.bed(sec, { f: 500, vol: .22, lfo: .3, lfoDepth: 250 }); break;
      case 'gale': this.bed(sec, { f: 900, q: 1.4, vol: .5, lfo: .8, lfoDepth: 700 }); this.bed(sec, { type: 'bandpass', f: 300, vol: .3 }); break;
      case 'rain': this.bed(sec, { type: 'highpass', f: 3000, vol: .05 }); for (let i = 0; i < sec * 14; i++) this.blip(R() * sec, 1800 + R() * 2400, 600 + R() * 300, .05, 'sine', .07 + R() * .08); break;
      case 'drip': for (let i = 0; i < sec * 3; i++) this.blip(i / 3 + R() * .1, 900 + R() * 700, 1900 + R() * 600, .12, 'sine', .2); break;
      case 'stream': this.bed(sec, { type: 'bandpass', f: 1600, q: .8, vol: .28, lfo: 7, lfoDepth: 600 }); for (let i = 0; i < sec * 6; i++) this.blip(R() * sec, 500 + R() * 500, 900 + R() * 600, .08, 'sine', .05); break;
      case 'river': this.bed(sec, { type: 'bandpass', f: 700, q: .5, vol: .35, lfo: 2, lfoDepth: 300 }); break;
      case 'sea': this.bed(sec + 1, { f: 600, vol: .55, swell: .22 }); break;
      case 'bird': for (let i = 0; i < sec * 3; i++) { const t = i / 3 + R() * .15, f = 2400 + R() * 1400; this.blip(t, f, f * 1.5, .09, 'sine', .14); this.blip(t + .1, f * 1.4, f * .9, .08, 'sine', .12); } break;
      case 'cricket': for (let k = 0; k < sec * 2; k++) for (let i = 0; i < 4; i++) this.blip(k * .5 + i * .045, 4400, null, .035, 'sine', .1); break;
      case 'frog': for (let k = 0; k < sec * 1.2; k++) for (let i = 0; i < 3; i++) this.blip(k * .8 + i * .07, 190, 140, .06, 'square', .08); break;
      case 'leaves': for (let i = 0; i < sec * 5; i++) Sfx.noise(.12 + R() * .2, { f: 3500 + R() * 2000, q: .6, vol: .08, t0: R() * sec, type: 'highpass', attack: .03 }); break;
      case 'geese': for (let k = 0; k < 5; k++) { const t = k * .55 + R() * .1; this.blip(t, 420, 360, .28, 'sawtooth', .06); this.blip(t, 840, 720, .28, 'triangle', .04); } break;
    }
    return sleep(sec * 1000);
  }
};
function soundBoard(panel, l, back, done, cfg) {
  gameHead(panel, cfg.title, back, cfg.sub);
  const grid = h('div', { class: 'sound-grid' });
  const narr = h('div', { class: 'narr' }, '点一点，听听它们的声音。');
  for (const s of cfg.sounds) {
    const card = h('button', { class: 'sound-card', style: { '--c': s.color } }, h('div', { class: 'ico' }, s.ico), h('b', null, s.name), h('span', null, s.word));
    card.onclick = async () => {
      $$('.sound-card', grid).forEach(x => x.classList.remove('on')); card.classList.add('on');
      Voice.stop(); narr.innerHTML = ''; narr.append(s.phrase ? h('span', null, '「', s.line || s.phrase, '」') : s.word);
      await Nature.play(s.kind, 2.6); card.classList.remove('on');
      if (s.phrase) await sayPhrase(l, s.phrase);
    };
    grid.append(card);
  }
  const quizBtn = h('button', { class: 'btn big', onclick: () => soundQuiz(panel, l, back, done, cfg) }, '👂 听声音，猜一猜');
  panel.append(grid, narr, h('div', { class: 'row', style: { marginTop: '14px' } }, h('span', { class: 'grow' }), quizBtn));
  onLeave(() => Nature.stop());
}
function soundQuiz(panel, l, back, done, cfg) {
  const qs = shuffle(cfg.sounds).slice(0, 6).map(s => ({
    opts: shuffle([s[cfg.ask], ...pick(cfg.sounds.filter(x => x[cfg.ask] !== s[cfg.ask]).map(x => x[cfg.ask]), 3)]), ans: s[cfg.ask],
    prompt: box => box.append(h('div', null, cfg.askText), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => Nature.play(s.kind, 2.4) }, '👂')),
    say: () => Nature.play(s.kind, 2.4),
    onRight: async () => { Nature.stop(); if (s.phrase) await sayPhrase(l, s.phrase); else await sleep(600); }
  }));
  choiceRun(panel, qs, { title: '👂 听声音，猜一猜', back: () => soundBoard(panel, l, back, done, cfg), done });
}
SPECIAL[21] = { name: '大自然音乐会', play: [{ ico: '🎼', name: '大自然音乐会', desc: '风、水、动物都是音乐家，听听它们演奏', run: (p, l, b, d) => soundBoard(p, l, b, d, {
  title: '🎼 大自然音乐会', sub: '风是音乐家，水是音乐家，动物是歌手。', ask: 'word', askText: '听一听，这是哪种声音？',
  sounds: [
    { ico: '🍃', name: '微风', word: '轻轻柔柔', kind: 'breeze', color: '#8FD3A8', phrase: '当微风拂过，那声音轻轻柔柔的' },
    { ico: '🌪️', name: '狂风', word: '雄伟的乐曲', kind: 'gale', color: '#7FA7C9', phrase: '当狂风吹起，整座森林都激动起来' },
    { ico: '🌧️', name: '小雨滴', word: '滴滴答答', kind: 'rain', color: '#9CC9F0', phrase: '小雨滴敲敲打打' },
    { ico: '💧', name: '雨滴敲屋顶', word: '叮叮咚咚', kind: 'drip', color: '#B7D7F5', phrase: '滴滴答答……叮叮咚咚……' },
    { ico: '🏞️', name: '小溪', word: '淙淙', kind: 'stream', color: '#7DD3E0', phrase: '小溪淙淙，流向河流' },
    { ico: '🌊', name: '大海', word: '哗哗', kind: 'sea', color: '#4F9BD8', phrase: '大海哗哗，汹涌澎湃' },
    { ico: '🐦', name: '小鸟', word: '叽叽喳喳', kind: 'bird', color: '#F6C945', phrase: '听听树上叽叽喳喳的鸟叫' },
    { ico: '🦗', name: '小虫', word: '唧哩哩', kind: 'cricket', color: '#C3D98A', phrase: '听听唧哩哩唧哩哩的虫鸣' },
    { ico: '🐸', name: '青蛙', word: '青蛙的歌唱', kind: 'frog', color: '#7CC36E', phrase: '在水塘边散步，听听青蛙的歌唱' },
  ] }) },
  { ico: '🧺', name: '谁是音乐家', desc: '把声音送回它的主人：风、水、动物', run: (p, l, b, d) => sortGame(p, {
    title: '🧺 谁是音乐家', sub: '先点一张卡片，再点它属于的那一组。',
    cats: [{ k: 'w', name: '风', ico: '🪗', color: '#8FD3A8' }, { k: 's', name: '水', ico: '🥁', color: '#9CC9F0' }, { k: 'a', name: '动物', ico: '🎤', color: '#F6C945' }],
    items: [['手风琴', 'w'], ['呢喃细语', 'w'], ['雄伟的乐曲', 'w'], ['打击乐器', 's'], ['滴滴答答', 's'], ['叮叮咚咚', 's'], ['淙淙', 's'], ['潺潺', 's'], ['哗哗', 's'], ['叽叽喳喳', 'a'], ['唧哩哩', 'a'], ['青蛙的歌唱', 'a']].map(([t, k]) => ({ t, k })) }, b, d, l) }] };
SPECIAL[7] = { name: '秋的声音', play: [{ ico: '👂', name: '听听，秋的声音', desc: '黄叶、蟋蟀、大雁、秋风在说什么？', run: (p, l, b, d) => soundBoard(p, l, b, d, {
  title: '👂 听听，秋的声音', sub: '闭上眼睛听一听，再找一找诗里是怎么写的。', ask: 'name', askText: '听一听，是谁发出的声音？',
  sounds: [
    { ico: '🍂', name: '黄叶', word: '“唰唰”', kind: 'leaves', color: '#F0B429', phrase: '是黄叶道别的话音', line: '大树抖抖手臂，“唰唰”，是黄叶道别的话音。' },
    { ico: '🦗', name: '蟋蟀', word: '“㘗㘗”', kind: 'cricket', color: '#B7C98A', phrase: '是和阳台告别的歌韵', line: '蟋蟀振动翅膀，“㘗㘗”，是和阳台告别的歌韵。' },
    { ico: '🪿', name: '大雁', word: '暖暖的叮咛', kind: 'geese', color: '#9CC9F0', phrase: '撒下一阵暖暖的叮咛', line: '一排排大雁追上白云，撒下一阵暖暖的叮咛。' },
    { ico: '🌾', name: '秋风', word: '丰收的歌吟', kind: 'breeze', color: '#E5872E', phrase: '送来一片丰收的歌吟', line: '一阵阵秋风掠过田野，送来一片丰收的歌吟。' },
  ] }) }] };

/* ================= 第8课 卖火柴的小女孩：擦火柴 ================= */
const MATCHES = [
  { ico: '🔥', name: '大火炉', wish: '想要温暖', see: '小女孩觉得自己好像坐在一个大火炉前面', real: '火柴灭了，火炉不见了', glow: '#FF9D3B' },
  { ico: '🍗', name: '烤鹅', wish: '想要吃饱', see: '桌上铺着雪白的台布', real: '她面前只有一堵又厚又冷的墙', glow: '#FFC56B' },
  { ico: '🎄', name: '圣诞树', wish: '想要快乐', see: '这一回，她坐在美丽的圣诞树下', real: '这时候，火柴又灭了', glow: '#8FE38A' },
  { ico: '👵', name: '奶奶', wish: '想要有人疼爱', see: '奶奶出现在亮光里，是那么温和，那么慈爱', real: '她赶紧擦着了一大把火柴，要把奶奶留住', glow: '#FFE7A8' },
];
function matchGame(panel, l, back, done) {
  gameHead(panel, '🔥 擦一根火柴', back, '小女孩一共擦燃了几次火柴？每次看到了什么？');
  let k = 0;
  const bg = l.imgs.find(i => !i.a);
  const vision = h('div', { class: 'vision' });
  const glow = h('div', { class: 'glow' });
  const narr = h('div', { class: 'narr' }, '天冷极了，下着雪，又快黑了。小女孩的一双小手几乎冻僵了……点一根火柴吧。');
  const sticks = h('div', { class: 'sticks' });
  const stage = h('div', { class: 'sp-stage match-stage', style: { backgroundImage: bg ? `url(media/img/${bg.f})` : '' } }, glow, vision, sticks);
  MATCHES.forEach((m, i) => sticks.append(h('button', { class: 'stick', title: '擦燃', onclick: () => strike(i) }, h('i'))));
  panel.append(stage, narr);
  async function strike(i) {
    if (i !== k) { toast('一根一根地擦'); return; }
    const m = MATCHES[k], st = sticks.children[k];
    st.classList.add('lit'); Sfx.strike();
    stage.classList.add('warm'); glow.style.setProperty('--g', m.glow); glow.classList.add('on');
    vision.innerHTML = ''; vision.append(h('div', { class: 'v-ico' }, m.ico), h('div', { class: 'v-name' }, '她看到了：' + m.name));
    vision.classList.add('on');
    const f = findIn(l, m.see);
    narr.innerHTML = ''; if (f) { const t = f[0].t.replace(/\n/g, ''), [a, b, s] = sentenceAt(t, f[1]); narr.append(h('em', null, '✨ '), s); await Voice.span(f[0].a, a, b); }
    await sleep(600);
    glow.classList.remove('on'); vision.classList.remove('on'); stage.classList.remove('warm'); st.classList.add('out');
    const g = findIn(l, m.real); narr.innerHTML = ''; if (g) { const t = g[0].t.replace(/\n/g, ''), [a, b, s] = sentenceAt(t, g[1]); narr.append('❄️ ', s); await Voice.span(g[0].a, a, b); }
    k++;
    if (k === MATCHES.length) { await sleep(500); narr.innerHTML = ''; narr.append('小女孩一共擦燃了四次火柴（最后一次是一大把）。她每次看到的，其实都是心里最想要的。', h('div', { style: { marginTop: '10px' } }, h('button', { class: 'btn', onclick: () => wishSort(panel, l, back, done) }, '想一想：她心里想要什么？ →'))); }
  }
}
function wishSort(panel, l, back, done) {
  sortGame(panel, { title: '💭 她看到的，是她想要的', sub: '把她看到的东西，放到她心里的愿望下面。', intro: '火柴灭了，这些东西就不见了。可它们说明了小女孩心里想要什么呢？',
    cats: MATCHES.map(m => ({ k: m.name, name: m.wish, ico: '💗', color: m.glow })), items: MATCHES.map(m => ({ t: m.ico + ' ' + m.name, k: m.name })),
    after: () => h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('div', { class: 'q' }, '💬', h('span', null, '读到这里，你心里有什么感受？说给爸爸妈妈听。'))) }, back, done, l);
}
SPECIAL[8] = { name: '擦火柴', play: [{ ico: '🔥', name: '擦一根火柴', desc: '跟着小女孩擦燃火柴，看看她看到了什么', run: matchGame }] };

/* ================= 第9课 那一定会很好：变身链 ================= */
SPECIAL[9] = { name: '种子变变变', play: [{ ico: '🌱', name: '种子变变变', desc: '一粒种子变成了什么？按顺序排一排', run: (panel, l, back, done) => {
  const chain = ['🌰 种子', '🌳 大树', '🛒 手推车', '🪑 椅子', '🪵 木地板'];
  orderGame(panel, l, { p: -1, items: chain }, back, () => { done(); panel.append(h('div', { class: 'narr', style: { marginTop: '12px' } }, '每变一次，它都想："那一定会很好！"它一直在为别人做事，也一直很快乐。')); }, { title: '🌱 种子变变变' });
} }] };

/* ================= 第10课 在牛肚子里旅行：路线图 ================= */
const COW_STEPS = [
  { k: 'mouth', name: '牛嘴', say: '就和草一起被大黄牛卷到嘴里了' },
  { k: 's1', name: '第一个胃', say: '它和草已经一起进了牛的肚子' },
  { k: 's2', name: '第二个胃', say: '从第一个胃到了第二个胃' },
  { k: 'mouth2', name: '回到牛嘴', say: '又从第二个胃回到了牛嘴里' },
  { k: 'nose', name: '喷出来', say: '红头随着一团草一下子给喷了出来' },
];
function cowGame(panel, l, back, done) {
  gameHead(panel, '🐄 红头的旅行路线', back, '红头在牛肚子里是怎么走的？按顺序点一点。');
  const stage = h('div', { class: 'sp-stage cow-stage', html: COW_SVG });
  const narr = h('div', { class: 'narr' }, '红头被大黄牛吃进去了！它会经过哪里呢？先点第一站。');
  const trail = h('div', { class: 'chips', style: { margin: '10px 0' } });
  panel.append(stage, trail, narr);
  let k = 0;
  const bug = $('#cow-bug', stage);
  const pos = { mouth: [118, 196], s1: [430, 210], s2: [330, 250], mouth2: [118, 196], nose: [70, 150] };
  bug.setAttribute('transform', 'translate(840 330)');
  stage.addEventListener('click', async e => {
    const g = e.target.closest('[data-k]'); if (!g) return;
    let key = g.dataset.k;
    if (key === 'mouth' && k === 3) key = 'mouth2';
    const step = COW_STEPS[k];
    if (!step || key !== step.k) { Sfx.bad(); shake(g); narr.innerHTML = ''; narr.append('不对哦，想一想课文：红头接下来到了哪里？'); return; }
    Sfx.ok(); g.classList.add('done');
    const [x, y] = pos[key]; bug.setAttribute('transform', `translate(${x} ${y})`);
    trail.append(h('span', { class: 'chip' }, `${k + 1}. ${step.name}`));
    narr.innerHTML = ''; const f = findIn(l, step.say);
    if (f) { const t = f[0].t.replace(/\n/g, ''), [a, b, s] = sentenceAt(t, f[1]); narr.append(s); await Voice.span(f[0].a, a, b); }
    k++;
    if (k === COW_STEPS.length) {
      Sfx.star(); confetti(); done();
      narr.append(h('div', { class: 'fact' }, h('b', null, '🔎 小知识'), '牛有四个胃：瘤胃、网胃、瓣胃、皱胃。课文里青头说："前三个胃是贮藏食物的，只有第四个胃才是管消化的。"牛休息时会把草送回嘴里慢慢嚼，这叫"反刍"。红头就是趁这个机会出来的！'));
    }
  });
}
const COW_SVG = `<svg viewBox="0 0 900 400" class="cow-svg">
<rect width="900" height="400" fill="#EAF6E2"/><rect y="330" width="900" height="70" fill="#9CCB6F"/>
${[40, 120, 680, 760, 830].map(x => `<path d="M${x} 335 q6 -22 12 0 q6 -18 12 0" fill="#6FAE4B"/>`).join('')}
<g fill="#B97A4A" stroke="#7A4A2A" stroke-width="3">
<rect x="270" y="270" width="34" height="80" rx="10"/><rect x="340" y="270" width="34" height="80" rx="10"/><rect x="560" y="270" width="34" height="80" rx="10"/><rect x="630" y="270" width="34" height="80" rx="10"/>
<ellipse cx="470" cy="215" rx="250" ry="105"/><path d="M712 190 q60 10 50 80" fill="none" stroke-width="8" stroke-linecap="round"/>
<path d="M230 170 q-80 -40 -150 -10 q-40 30 -10 80 q40 40 120 20z"/></g>
<ellipse cx="200" cy="105" rx="26" ry="12" fill="#B97A4A" stroke="#7A4A2A" stroke-width="3"/><path d="M150 112 q-8 -30 6 -46 M196 104 q14 -30 30 -36" stroke="#EADBC2" stroke-width="9" stroke-linecap="round" fill="none"/>
<circle cx="150" cy="150" r="7" fill="#2b1d12"/>
<ellipse cx="470" cy="225" rx="215" ry="80" fill="#FFF1E0" opacity=".85" stroke="#E2B48F" stroke-width="3" stroke-dasharray="8 6"/>
<g data-k="s1" class="hot"><ellipse cx="440" cy="205" rx="80" ry="50" fill="#F7B6A3"/><text x="440" y="200" text-anchor="middle">第一个胃</text><text x="440" y="226" text-anchor="middle" class="sm">瘤胃</text></g>
<g data-k="s2" class="hot"><circle cx="330" cy="250" r="34" fill="#F5C97A"/><text x="330" y="246" text-anchor="middle">第二个胃</text><text x="330" y="268" text-anchor="middle" class="sm">网胃</text></g>
<g class="hot dim"><circle cx="560" cy="250" r="32" fill="#D8C7E8"/><text x="560" y="246" text-anchor="middle">第三个胃</text><text x="560" y="268" text-anchor="middle" class="sm">瓣胃</text></g>
<g class="hot dim"><ellipse cx="625" cy="200" rx="38" ry="30" fill="#BFE0C8"/><text x="625" y="196" text-anchor="middle">第四个胃</text><text x="625" y="218" text-anchor="middle" class="sm">皱胃·管消化</text></g>
<g data-k="mouth" class="hot"><ellipse cx="100" cy="205" rx="44" ry="26" fill="#E98F8F"/><text x="100" y="212" text-anchor="middle">牛嘴</text></g>
<g data-k="nose" class="hot"><circle cx="70" cy="150" r="26" fill="#F2C6C6"/><text x="70" y="156" text-anchor="middle" class="sm">鼻子·喷出</text></g>
<path d="M118 196 C250 150 360 160 430 205 C400 240 360 250 330 250 C250 240 160 215 118 196" fill="none" stroke="#C0563B" stroke-width="3" stroke-dasharray="4 8" opacity=".5"/>
<g id="cow-bug" class="bug"><text font-size="38" text-anchor="middle" dominant-baseline="middle">🦗</text></g></svg>`;
SPECIAL[10] = { name: '牛肚子路线', play: [{ ico: '🐄', name: '红头的旅行路线', desc: '画出红头在牛肚子里旅行的路线', run: cowGame }] };

/* ================= 第四单元：边读边猜（预测） ================= */
const CLUES = ['题目', '插图', '前面的内容', '生活经验'];
const PREDICT = {
  12: { stops: {
    1: { q: '老屋要倒下了。接下来会发生什么？', opts: ['老屋马上倒下了', '有谁请老屋先别倒', '老屋自己不想倒了'] },
    5: { q: '小猫走了，老屋又要倒下了。你猜会怎样？', opts: ['这次真的倒下了', '又有小动物来请它帮忙', '小猫又回来了'] },
    9: { q: '老母鸡和小鸡也走了。还会有谁来吗？老屋会怎么做？', opts: ['又有小动物来，老屋又答应了', '没人来了，老屋倒下了', '老屋觉得很烦，不答应了'] },
    14: { q: '小蜘蛛要给老屋讲故事。老屋最后倒下了吗？', opts: ['故事一直讲不完，老屋一直站着', '故事讲完了，老屋倒下了'] } } },
  13: { stops: {
    1: { q: '胡子沾上了甜甜的果酱。这根胡子会怎么样？', opts: ['越长越长', '被胡萝卜先生剪掉了', '掉下来了'] },
    4: { q: '男孩想把胡子当风筝线。胡萝卜先生的长胡子还会帮上谁的忙？', opts: ['帮鸟太太晾东西', '帮小朋友跳绳', '谁也帮不上'] },
    8: { q: '故事还没有讲完！你认为后来可能会发生什么？', opts: ['长胡子又帮了别人的忙', '胡萝卜先生发现了长胡子', '我有自己的想法'], end: true } } },
  14: { heads: { 37: '第一种结局', 46: '第二种结局', 48: '第三种结局' }, stops: {
    8: { q: '大家都批评小狗不会叫。小狗会怎么办？', opts: ['它去学别人叫', '它不在乎', '它很伤心，躲起来了'] },
    15: { q: '小狗天天偷偷学公鸡叫。会发生什么事？', opts: ['有动物被它的叫声骗来了', '它学会了公鸡叫，大家都很高兴', '它学会了狗叫'] },
    23: { q: '狐狸笑话了小狗。接下来，小狗还会向谁学叫？', opts: ['向别的动物学', '不学了', '向狐狸学'] },
    36: { q: '小狗跑啊跑……故事的结局可能是怎样的？', opts: ['它遇到了能教它的动物', '它终于学会了汪汪叫', '它还是不会叫'], end: true } } },
};
function predictReader(panel, l, back, done) {
  const cfg = PREDICT[l.n];
  gameHead(panel, '🔮 边读边猜', back, '读到停下的地方先猜一猜，再往下读，看看猜得对不对。');
  Store.d.preds[l.n] = [];
  const log = Store.d.preds[l.n];
  const story = h('div', { class: 'text predict-text py-' + (Store.d.set.py || 'new') });
  const ctrl = h('div', { class: 'predict-ctrl' });
  panel.append(buddy(l.tip ? l.tip.t : '题目、插图、前面的内容，还有生活经验，都能帮我们猜。', { mood: 'think', audio: l.tip && l.tip.a }), story, ctrl);
  let i = 0;
  async function show(k) {
    const p = l.paras[k];
    if (cfg.heads && cfg.heads[k]) story.append(h('h3', { class: 'title-kai ending' }, '📖 ' + cfg.heads[k]));
    const el = h('p', { class: 'cur reveal' }, renderText(p.t, p.py, p.r));
    el.addEventListener('click', e => { const r = e.target.closest('ruby'); if (r) charPop(r, r.firstChild.textContent, p.py[+r.dataset.i], { lesson: l }); });
    story.append(el); el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await Voice.play(p.a);
    el.classList.remove('cur');
  }
  async function step() {
    ctrl.innerHTML = '';
    while (i < l.paras.length) {
      await show(i);
      const stop = cfg.stops[i]; i++;
      if (stop) return ask(stop);
      if (!document.body.contains(story)) return;
      ctrl.innerHTML = ''; ctrl.append(h('button', { class: 'btn', onclick: () => step() }, '继续读 ▶'));
      return;
    }
    finish();
  }
  function ask(stop) {
    let choice = null, clue = null;
    const own = h('input', { class: 'inp', placeholder: '写下你自己的猜想（可以不写）', style: { width: '100%' } });
    const go = h('button', { class: 'btn', disabled: true, onclick: () => { log.push({ q: stop.q, a: own.value.trim() || choice, why: clue }); Store.save(); Sfx.whoosh(); stop.end ? (i < l.paras.length ? step() : finish()) : step(); } }, stop.end ? '看看结局 ▶' : '往下读，看看猜得对不对 ▶');
    const check = () => { go.disabled = !(choice || own.value.trim()) || !clue; };
    own.oninput = check;
    const opts = h('div', { class: 'choices', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' } }, ...stop.opts.map(o => h('button', { class: 'choice', style: { fontSize: '20px' }, onclick: e => { $$('.choice', opts).forEach(b => b.classList.remove('right')); e.currentTarget.classList.add('right'); choice = o; Sfx.tap(); check(); } }, o)));
    const clues = h('div', { class: 'chips' }, '我是根据：', ...CLUES.map(c => h('button', { class: 'chip clue', onclick: e => { $$('.clue', clues).forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); clue = c; Sfx.tap(); check(); } }, c)));
    ctrl.append(h('div', { class: 'q-card predict-card' }, h('div', { class: 'q' }, '🔮', h('b', { style: { background: 'none', color: 'var(--u)', minWidth: 0 } }, '猜一猜'), h('span', null, stop.q)), opts, own, clues, go));
    ctrl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function finish() {
    ctrl.innerHTML = '';
    ctrl.append(h('div', { class: 'q-card' }, h('h3', { class: 'title-kai', style: { margin: 0 } }, '📋 我的预测记录'),
      ...log.map((x, k) => h('div', { class: 'quote' }, `${k + 1}. ${x.q}`, h('br'), '我猜：', h('b', null, x.a), x.why ? `（根据${x.why}）` : '')),
      h('div', { class: 'muted' }, '对照故事看一看：哪些猜对了？哪些和故事不一样？猜得不一样也没关系，这说明你在动脑筋！')));
    if (cfg.ending) { ctrl.append(h('div', { class: 'narr', style: { marginTop: '12px' } }, '📖 ' + cfg.ending)); if (window.XVoice) XVoice.say(cfg.ending); }   // 课本里没写完的故事：讲出原来的结局
    done();
  }
  step();
}
for (const n of [12, 13, 14]) SPECIAL[n] = { name: '边读边猜', play: [{ ico: '🔮', name: '边读边猜', desc: '读到一半停下来，猜猜后面会怎样', run: predictReader }] };

/* ================= 第15课 搭船的鸟：观察翠鸟 ================= */
SPECIAL[15] = { name: '观察翠鸟', play: [{ ico: '🐦', name: '观察小翠鸟', desc: '作者看到了翠鸟的样子，还看到了它的动作', run: (p, l, b, d) => sortGame(p, {
  title: '🔎 观察小翠鸟', sub: '这些是写翠鸟"长什么样"，还是写它"在做什么"？',
  intro: '作者观察得真仔细！他先看到了翠鸟的样子，又看到了它捕鱼的动作。',
  cats: [{ k: 'look', name: '样子（外形）', ico: '🪶', color: '#2FA58A' }, { k: 'act', name: '动作', ico: '💨', color: '#3D8FD1' }],
  items: [['羽毛是翠绿的', 'look'], ['翅膀带着一些蓝色', 'look'], ['一张红色的长嘴', 'look'], ['比鹦鹉还漂亮', 'look'],
    ['静悄悄地停在船头', 'act'], ['一下子冲进水里', 'act'], ['长嘴衔着一条小鱼', 'act'], ['一口把小鱼吞了下去', 'act']].map(([t, k]) => ({ t, k, say: () => sayPhrase(l, t) })),
  after: () => h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('div', { class: 'q' }, '👀', h('span', null, '你也观察一种小动物：先看它的样子，再看它的动作，说三句话。'))) }, b, d, l) }] };

/* ================= 第16课 金色的草地：时间滑块 ================= */
function dandelionGame(panel, l, back, done) {
  gameHead(panel, '🌼 会变色的草地', back, '拖动太阳，从早上到傍晚，看看草地有什么变化。');
  const stage = h('div', { class: 'sp-stage dl-stage', html: DL_SVG() });
  const range = h('input', { type: 'range', min: 0, max: 100, value: 0, class: 'time-range' });
  const label = h('div', { class: 'time-label' });
  const narr = h('div', { class: 'narr' });
  const seen = new Set();
  const fill = [['早上', '绿色的', '花瓣合拢了'], ['中午', '金色的', '花朵张开了'], ['傍晚', '绿色的', '花瓣合拢了']];
  const blanks = h('div', { class: 'dl-blanks' });
  panel.append(stage, h('div', { class: 'row' }, '🌅', h('div', { class: 'grow' }, range), '🌇', label), narr, blanks);
  const sun = $('#dl-sun', stage), flowers = $$('.dl-f', stage), grass = $('#dl-grass', stage);
  function upd() {
    const t = +range.value / 100, open = Math.max(0, 1 - Math.abs(t - .5) * 3.2);
    const ang = Math.PI * (1 - t), x = 450 + Math.cos(ang) * 380, y = 330 - Math.sin(ang) * 250;
    sun.setAttribute('transform', `translate(${x} ${y})`);
    flowers.forEach(f => f.style.setProperty('--o', open));
    grass.setAttribute('fill', mix('#7DBA5A', '#E9C23A', open));
    stage.style.background = mix('#F9D9B5', '#BDE3F7', Math.sin(Math.PI * t));
    const name = t < .3 ? 0 : t < .7 ? 1 : 2; label.textContent = ['早上', '中午', '傍晚'][name];
    if (!seen.has(name)) { seen.add(name); narr.innerHTML = ''; narr.append(['早上，草地是', '中午，草地是', '傍晚，草地又'][name], h('em', null, ['绿色的', '金色的', '变绿了'][name]), '。'); sayPhrase(l, ['发现草地并不是金色的，而是绿色的', '中午回家的时候，我看见草地是金色的', '傍晚的时候，草地又变绿了'][name]); if (seen.size === 3) quiz(); }
  }
  function quiz() {
    blanks.innerHTML = '';
    blanks.append(h('h3', { class: 'title-kai' }, '✏️ 补充完整（课后题）'));
    let right = 0;
    fill.forEach(([when, color, why]) => {
      const row = h('div', { class: 'dl-row' }, when + '，草地', blankSel(['绿色的', '金色的'], color, () => { if (++right === 6) win(); }), '，因为蒲公英', blankSel(['花瓣合拢了', '花朵张开了'], why, () => { if (++right === 6) win(); }), '。');
      blanks.append(row);
    });
  }
  function win() { Sfx.star(); confetti(); done(); narr.innerHTML = ''; narr.append('原来，蒲公英的花就像我们的', h('em', null, '手掌'), '，可以张开、合上！作者观察得多仔细呀。'); sayPhrase(l, '原来，蒲公英的花就像我们的手掌'); }
  range.oninput = upd; upd();
  stage.addEventListener('click', e => { const f = e.target.closest('.dl-f'); if (!f) return; f.classList.remove('blow'); void f.getBBox(); f.classList.add('blow'); Sfx.whoosh(); });
}
function blankSel(opts, ans, onRight) {
  const s = h('span', { class: 'blank-sel' });
  for (const o of opts) s.append(h('button', { class: 'chip', onclick: e => { if (s.dataset.ok) return; if (o === ans) { s.dataset.ok = 1; s.innerHTML = ''; s.append(h('b', { style: { color: 'var(--u)' } }, o)); Sfx.ok(); onRight(); } else { Sfx.bad(); shake(e.currentTarget); } } }, o));
  return s;
}
function mix(a, b, t) { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function DL_SVG() {
  let fl = '';
  for (let i = 0; i < 46; i++) {
    const x = 30 + (i * 197) % 840 + Math.sin(i) * 12, y = 300 + (i * 53) % 90, s = .7 + ((i * 37) % 10) / 20;
    fl += `<g class="dl-f" transform="translate(${x} ${y}) scale(${s})"><line y2="34" stroke="#4F8F35" stroke-width="3"/>
    <g class="petals">${Array.from({ length: 10 }, (_, j) => `<ellipse rx="3.4" ry="11" cy="-9" transform="rotate(${j * 36})" fill="#FFD02E"/>`).join('')}</g>
    <g class="bud"><ellipse rx="6" ry="10" cy="-4" fill="#6FA84A"/></g><circle r="4" fill="#F0A90E" class="ctr"/></g>`;
  }
  return `<svg viewBox="0 0 900 420" class="dl-svg"><g id="dl-sun"><circle r="34" fill="#FFC93C"/><circle r="46" fill="#FFC93C" opacity=".25"/></g>
  <path d="M0 230 Q160 200 330 225 T680 215 T900 228 V420 H0Z" fill="#9BC9A0" opacity=".6"/>
  <rect id="dl-grass" x="0" y="270" width="900" height="150" fill="#7DBA5A"/>${fl}
  <g transform="translate(700 150)"><rect x="-70" y="-10" width="140" height="90" fill="#F3E3C8" stroke="#8A6142" stroke-width="4"/><path d="M-85 -10 L0 -70 L85 -10Z" fill="#C2563C"/><rect x="-40" y="15" width="35" height="35" fill="#9BD3F0" stroke="#8A6142" stroke-width="3"/></g></svg>`;
}
SPECIAL[16] = { name: '会变色的草地', play: [{ ico: '🌼', name: '会变色的草地', desc: '拖动太阳，看看蒲公英一天里的变化', run: dandelionGame }] };

/* ================= 第六单元：找关键句 ================= */
const KEYS = { 18: { 1: 0, 3: 0, 4: 0 }, 19: { 3: 0, 4: 0, 5: 0 } };
function keyGame(panel, l, back, done) {
  gameHead(panel, '🔑 找一找关键句', back, '有些句子很重要，一段话都是围绕它来写的。点出那一句！');
  panel.append(buddy('读一读这段话，想一想：这段话主要写什么？哪一句话把意思说出来了？', { mood: 'think' }));
  const todo = Object.entries(KEYS[l.n]).map(([p, s]) => [+p, s]);
  let k = 0, miss = 0;
  const box = h('div'); panel.append(box);
  function show() {
    box.innerHTML = '';
    const [pi, si] = todo[k], p = l.paras[pi], t = p.t.replace(/\n/g, ''), rs = sentRanges(t);
    const para = h('div', { class: 'key-para text' });
    box.append(h('div', { class: 'muted' }, `第 ${pi + 1} 自然段（${k + 1}/${todo.length}）`), para);
    rs.forEach(([a, b], i) => {
      const s = h('span', { class: 'key-s' }, t.slice(a, b));
      s.onclick = async () => {
        if (i === si) {
          Sfx.ok(); s.classList.add('gold'); $$('.key-s', para).forEach(x => x !== s && x.classList.add('sub'));
          await Voice.span(p.a, a, b);
          box.append(h('div', { class: 'narr' }, '找到啦！这一段的其他句子，都是围绕这句话来写的。'));
          k++;
          await sleep(1600);
          if (k < todo.length) show(); else { showResult(panel, Math.max(0, todo.length - miss), todo.length, () => keyGame(panel, l, back, done), back, l, null); done(); }
        } else { miss++; Sfx.bad(); shake(s); s.classList.add('no'); }
      };
      para.append(s);
    });
  }
  show();
}
SPECIAL[18] = { name: '找关键句', play: [{ ico: '🔑', name: '找一找关键句', desc: '这一段话是围绕哪句话写的？', run: keyGame },
  { ico: '🗺️', name: '西沙寻宝图', desc: '海水、海底、海里、海岛上各有什么宝贝？', run: (p, l, b, d) => sortGame(p, {
    title: '🗺️ 西沙寻宝图', sub: '把宝贝放回它在的地方。',
    cats: [{ k: 'w', name: '海水', ico: '🌊', color: '#4F9BD8' }, { k: 'b', name: '海底', ico: '🪸', color: '#E98F8F' }, { k: 'f', name: '海里的鱼', ico: '🐠', color: '#F2B135' }, { k: 'i', name: '海岛', ico: '🏝️', color: '#7CC36E' }],
    items: [['五光十色', 'w'], ['深蓝、淡青、浅绿、杏黄', 'w'], ['珊瑚', 'b'], ['海参', 'b'], ['大龙虾', 'b'], ['彩色的条纹', 'f'], ['头上一簇红缨', 'f'], ['鼓起气来像皮球', 'f'], ['茂密的树林', 'i'], ['各种海鸟', 'i'], ['遍地都是鸟蛋', 'i']].map(([t, k]) => ({ t, k })) }, b, d, l) }] };
SPECIAL[19] = { name: '找关键句', play: [{ ico: '🔑', name: '找一找关键句', desc: '庭院、公园、街道，每一段都围绕一句话来写', run: keyGame }] };
SPECIAL[20] = { name: '四季画卷', play: [{ ico: '🍁', name: '小兴安岭的四季', desc: '这些景色属于哪个季节？', run: (p, l, b, d) => sortGame(p, {
  title: '🍁 小兴安岭的四季', sub: '先点景色，再点它属于的季节。',
  cats: [{ k: 1, name: '春天', ico: '🌱', color: '#8FD3A8', bg: '#E6F6EC' }, { k: 2, name: '夏天', ico: '☀️', color: '#3E9B4F', bg: '#E3F2E2' }, { k: 3, name: '秋天', ico: '🍂', color: '#E5872E', bg: '#FCEBD8' }, { k: 4, name: '冬天', ico: '❄️', color: '#7FA7C9', bg: '#E8F0F8' }],
  items: [['抽出新的枝条', 1], ['积雪融化了', 1], ['小鹿在溪边散步', 1], ['葱葱茏茏', 2], ['乳白色的浓雾', 2], ['野花像个大花坛', 2], ['落叶在林间飞舞', 3], ['山葡萄和榛子', 3], ['蘑菇和木耳', 3], ['雪花在空中飞舞', 4], ['黑熊躲进洞里冬眠', 4], ['紫貂捕捉野兔', 4]].map(([t, k]) => ({ t, k, say: () => sayPhrase(l, t) })),
  after: () => h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('div', { class: 'q' }, '🧳', h('span', null, '如果去小兴安岭旅游，你会选哪个季节？用课文里的句子说说理由。'))) }, b, d, l) }] };

/* ================= 第24课 司马光：文言小翻译官 ================= */
const SIMA = [
  ['群儿戏于庭', '一群小孩在庭院里玩耍'], ['一儿登瓮，足跌没水中', '一个小孩爬上大缸，脚一滑掉进缸里的水中'],
  ['众皆弃去', '别的小孩都丢下他跑了'], ['光持石击瓮破之', '司马光拿起石头砸破了大缸'], ['水迸，儿得活', '水涌了出来，小孩得救了'],
];
const SIMA_PAUSE = '群儿/戏于庭，一儿/登瓮，足跌/没水中。众/皆弃去，光/持石/击瓮/破之，水迸，儿/得活。';
function simaGame(panel, l, back, done) {
  const pairs = SIMA.slice(), pauseText = window.SIMA_PAUSE_OVERRIDE || SIMA_PAUSE; window.SIMA_PAUSE_OVERRIDE = null;
  gameHead(panel, '🏺 文言小翻译官', back, '这是我们学的第一篇文言文。先读出停顿，再把古文和白话连起来。');
  const p = l.paras[0], t = p.t;
  const read = h('div', { class: 'sima-read' }, ...pauseText.split('').map(c => c === '/' ? h('i', { class: 'pause' }, '/') : h('span', null, c)));
  panel.append(h('div', { class: 'q-card' }, h('div', { class: 'row' }, h('b', null, '① 读出停顿'), h('button', { class: 'btn sm', onclick: () => Voice.play(p.a, { rate: .8 }) }, '🔊 慢慢读'), h('span', { class: 'muted' }, '"/" 的地方稍微停一下')), read));
  const left = h('div', { class: 'match-col' }), right = h('div', { class: 'match-col' });
  let sel = null, ok = 0, miss = 0;
  shuffle(pairs.map((x, i) => [i, x[0]])).forEach(([i, s]) => left.append(h('button', { class: 'match-card wy', 'data-i': i, onclick: e => { $$('.wy', left).forEach(b => b.classList.remove('on')); sel = e.currentTarget; sel.classList.add('on'); const k = t.indexOf(s.split('，')[0]); Voice.span(p.a, k, k + s.length); } }, s)));
  shuffle(pairs.map((x, i) => [i, x[1]])).forEach(([i, s]) => right.append(h('button', { class: 'match-card by', onclick: e => {
    const b = e.currentTarget; if (!sel) { toast('先点左边的古文'); return; }
    if (+sel.dataset.i === i) { Sfx.ok(); sel.classList.add('ok'); b.classList.add('ok'); sel.disabled = b.disabled = true; b.prepend(h('b', null, `${i + 1} `)); sel.prepend(h('b', null, `${i + 1} `)); sel = null; if (++ok === pairs.length) win(); }
    else { miss++; Sfx.bad(); shake(b); }
  } }, s)));
  panel.append(h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('b', null, '② 古文 ↔ 白话：先点左边，再点右边意思相同的'), h('div', { class: 'match-grid' }, left, right)));
  const notes = h('div', { class: 'chips' }, ...l.notes.map(n => h('span', { class: 'chip' }, n)));
  panel.append(h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('b', null, '📌 课本注释'), notes));
  function win() { Sfx.star(); confetti(); done(); panel.append(h('div', { class: 'narr', style: { marginTop: '14px' } }, `全部连对！现在借助注释，用自己的话把这个故事讲给爸爸妈妈听吧。古文只有 ${t.replace(/[，。？！]/g, '').length} 个字，却讲清楚了一整件事。`)); }
}
SPECIAL[24] = { name: '文言小翻译官', play: [{ ico: '🏺', name: '文言小翻译官', desc: '读出停顿，把古文和白话连起来', run: simaGame }] };
