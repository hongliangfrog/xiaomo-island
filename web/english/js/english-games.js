'use strict';
/* ============ 英语岛：游戏、复习、家长页 ============ */
function quizE(panel, qs, { title, back, cls = '', onDone }) {
  let k = 0, first = 0;
  panel.innerHTML = '';
  const prog = h('div', { class: 'progress' }, h('i')), area = h('div');
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, title), h('span', { class: 'grow' }), back ? h('button', { class: 'btn ghost sm', onclick: back }, '返回') : null), prog, area);
  function q() {
    const it = qs[k]; let tries = 0; area.innerHTML = '';
    const box = h('div', { class: 'q-big', style: { marginTop: '14px', fontFamily: 'var(--ui)' } }); it.prompt(box); area.append(box);
    const ch = h('div', { class: 'choices' });
    for (const o of it.opts) {
      const b = h('button', { class: 'choice ' + cls }, it.render ? it.render(o) : o);
      b.onclick = async () => {
        tries++;
        if (o === it.ans) {
          b.classList.add('right'); Sfx.ok(); if (tries === 1) first++;
          if (it.id) SRS.grade(it.id, tries === 1, it.u || 0);
          $$('.choice', ch).forEach(x => x.disabled = true);
          if (it.after) await it.after(); else await sleep(650);
          k++; prog.firstChild.style.width = (k / qs.length * 100) + '%';
          k < qs.length ? q() : end();
        } else { b.classList.add('wrong'); Sfx.bad(); shake(b); if (it.say) setTimeout(it.say, 300); }
      };
      ch.append(b);
    }
    area.append(ch);
    if (it.say) setTimeout(it.say, 250);
  }
  function end() {
    const rate = first / qs.length, stars = rate >= .9 ? 3 : rate >= .6 ? 2 : 1;
    Store.d.stars += 1; Store.save();
    panel.innerHTML = '';
    panel.append(h('div', { class: 'result' }, h('div', { class: 'stars' }, ...[1, 2, 3].map(i => h('span', { class: i <= stars ? '' : 'off' }, '★'))),
      h('h2', null, stars === 3 ? 'Excellent! 太棒了！' : stars === 2 ? 'Good job! 很不错！' : 'Keep going! 多练几次就熟啦'),
      h('p', { class: 'muted' }, `一次就答对 ${first} / ${qs.length}。`),
      h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn ghost', onclick: () => quizE(panel, shuffle(qs), { title, back, cls, onDone }) }, '再玩一次'), back ? h('button', { class: 'btn soft', onclick: back }, '返回') : null)));
    if (stars >= 2) { Sfx.star(); confetti(); }
    onDone && onDone();
  }
  q();
}
function wordQs(words, mode) {
  const pool = allWords();
  return words.map(w => {
    const others = pick(pool.filter(x => x.w !== w.w), 3), id = wid(w);
    if (mode === 'listen') return { id, u: w.u, opts: shuffle([w, ...others]), ans: w, render: x => pic(x, 54), say: () => play(w.a), cls: 'e-pic-opt',
      prompt: box => box.append(h('div', null, '👂 Listen and choose. 听一听，选图片'), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => play(w.a) }, '🔊')) };
    if (mode === 'read') return { id, u: w.u, opts: shuffle([w, ...others]), ans: w, render: x => h('span', { style: { fontFamily: 'var(--ui)', fontSize: '26px' } }, x.w), after: () => Voice.play(w.a),
      prompt: box => box.append(h('div', null, '👀 Look and choose. 看图，选单词'), pic(w, 96)) };
    return { id, u: w.u, opts: shuffle([w, ...others]), ans: w, render: x => h('span', { style: { fontSize: '22px' } }, x.zh), after: () => Voice.play(w.a),
      prompt: box => box.append(h('div', null, '这个单词是什么意思？'), h('div', { class: 'e-word', style: { fontSize: '52px' } }, w.w)) };
  });
}
function spellGame(panel, u, back) {
  const words = shuffle(u.words.filter(w => /^[a-z]{2,7}$/i.test(w.w))).slice(0, 6);
  let k = 0, first = 0;
  const run = () => {
    if (k >= words.length) { Store.d.stars++; Store.save(); Sfx.star(); confetti(); toast(`拼对了 ${first} / ${words.length} 个，太棒了！`); return back(); }
    const w = words[k], letters = w.w.split(''); let pos = 0, miss = 0;
    panel.innerHTML = '';
    const slots = h('div', { class: 'slot-row' }, ...letters.map(() => h('div', { class: 'slot', style: { fontFamily: 'var(--ui)' } })));
    const tiles = h('div', { class: 'tiles' });
    const extra = pick('abcdefghijklmnopqrstuvwxyz'.split('').filter(c => !w.w.toLowerCase().includes(c)), 3);
    shuffle([...letters, ...extra]).forEach(c => { const t = h('button', { class: 'tile', style: { fontFamily: 'var(--ui)' } }, c); t.onclick = () => { if (c.toLowerCase() === letters[pos].toLowerCase()) { Sfx.tap(); t.classList.add('gone'); slots.children[pos].textContent = letters[pos]; pos++; if (pos === letters.length) { Sfx.ok(); if (!miss) first++; SRS.grade(wid(w), !miss, u.n); Voice.play(w.a); k++; setTimeout(run, 1300); } } else { miss++; Sfx.bad(); shake(t); } }; tiles.append(t); });
    panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🔠 Spell it! 拼一拼'), h('span', { class: 'muted' }, `${k + 1} / ${words.length}`), h('span', { class: 'grow' }), h('button', { class: 'btn ghost sm', onclick: back }, '返回')),
      h('div', { class: 'center' }, pic(w, 90), h('div', { class: 'muted' }, w.zh), h('button', { class: 'icon-btn', onclick: () => play(w.a) }, '🔊')), slots, tiles);
    setTimeout(() => play(w.a), 300);
  };
  run();
}
function tabGames(panel, u) {
  const back = () => { panel.innerHTML = ''; tabGames(panel, u); };
  const W = u.words.map(w => Object.assign({ u: u.n }, w));
  const games = [['👂', 'Listen and choose', '听单词，选图片', () => quizE(panel, wordQs(shuffle(W).slice(0, 8), 'listen'), { title: '👂 Listen and choose', back, cls: 'e-pic-opt' })],
    ['👀', 'Look and choose', '看图片，选单词', () => quizE(panel, wordQs(shuffle(W).slice(0, 8), 'read'), { title: '👀 Look and choose', back })],
    ['🔠', 'Spell it', '用字母拼出单词', () => spellGame(panel, u, back)],
    ['🧠', '猜意思', '看英文，选中文意思', () => quizE(panel, wordQs(shuffle(W).slice(0, 8), 'mean'), { title: '🧠 What does it mean?', back })]];
  if (u.exprs.length >= 3) games.push(['💬', '听句子', '听一句话，选它的意思', () => quizE(panel, shuffle(u.exprs).map(e => ({ opts: shuffle([e.zh, ...pick(EU.units.flatMap(x => x.exprs).filter(x => x !== e).map(x => x.zh), 3)]), ans: e.zh, say: () => play(e.a),
    prompt: box => box.append(h('div', null, '👂 听一听，这句话是什么意思？'), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => play(e.a) }, '🔊')) })), { title: '💬 听句子选意思', back })]);
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🎮 Games')), h('div', { class: 'home-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' } },
    ...games.map(([ico, n, d, run]) => h('button', { class: 'card home-card', style: { textAlign: 'left', '--bg': '#E3F4EC' }, onclick: () => { Sfx.tap(); run(); } }, h('div', { class: 'big-ico' }, ico), h('div', null, h('h3', { style: { fontFamily: 'var(--ui)' } }, n), h('p', null, d))))));
}
function viewReviewE(main) {
  const panel = h('section', { class: 'card panel' }); main.append(panel);
  const byId = Object.fromEntries(allWords().map(w => [wid(w), w]));
  let ids = SRS.due().filter(id => byId[id]);
  if (!ids.length) { const seen = Object.keys(Store.d.items).filter(id => byId[id]); panel.append(h('h2', null, '🔁 Review'), buddy(seen.length ? '今天要复习的单词都完成啦！See you tomorrow!' : '还没有学过的单词。先去单元里点卡片听一听吧！', { cls: 'big' }), seen.length ? h('button', { class: 'btn', onclick: () => { panel.innerHTML = ''; run(shuffle(seen).slice(0, 8)); } }, '再练 8 个') : h('a', { class: 'btn', href: '#/' }, '回到英语岛')); return; }
  function run(list) { const ws = list.map(id => byId[id]); const qs = shuffle([...wordQs(ws.filter((_, i) => i % 3 === 0), 'listen'), ...wordQs(ws.filter((_, i) => i % 3 === 1), 'read'), ...wordQs(ws.filter((_, i) => i % 3 === 2), 'mean')]); quizE(panel, qs, { title: '🔁 Review 混合复习', onDone: () => setTimeout(route, 1500) }); }
  run(ids.slice(0, 12));
}
function viewParentE(main) {
  const rows = allWords().map(w => { const it = SRS.get(wid(w)) || {}; return h('tr', null, h('td', null, 'Unit ' + w.u), h('td', null, (w.e || w.num || '') + ' ' + w.w), h('td', null, w.zh), h('td', null, ['还没学', '刚认识', '记住了', '很牢固'][SRS.level(wid(w))]), h('td', null, (it.ok || 0) + ' / ' + ((it.ok || 0) + (it.bad || 0)))); });
  main.append(h('section', { class: 'card panel' }, h('h2', null, '📈 我的单词（家长）'), h('p', { class: 'muted' }, '点卡片听过的单词会进入复习。复习答对，下次隔得更久；答错，很快会再出现。'),
    h('table', { class: 't' }, h('tr', null, ...['单元', '单词', '意思', '状态', '答对/总次数'].map(x => h('th', null, x))), ...rows)));
}
document.addEventListener('DOMContentLoaded', () => { $('#logo').innerHTML = inkSVG() + '<span>英语岛</span>'; if (window.questChip) questChip(); addEventListener('hashchange', route); route(); });
