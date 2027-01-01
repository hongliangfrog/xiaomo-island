'use strict';
/* ============ 英语岛：各个标签页 ============ */
function tabWords(panel, u) {
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🖼️ Words'), h('span', { class: 'muted' }, '点卡片听发音，跟着读三遍。翻过来看中文意思。'), h('span', { class: 'grow' }),
    h('button', { class: 'btn', onclick: () => listenAll() }, '▶ 全部听一遍'), u.ow && window.origBtn ? origBtn({ orig: u.ow, id: 'w' + u.n }) : null));   // 外研版：单词表的官方录音
  const grid = h('div', { class: 'flip-grid e-cards' });
  const cards = u.words.map(w => {
    const c = h('button', { class: 'flip' + (SRS.get(wid(w)) ? ' seen' : '') }, h('div', { class: 'in' },
      h('div', { class: 'f' }, pic(w, 70), h('div', { class: 'e-word' }, w.w)), h('div', { class: 'b' }, h('div', { class: 'w' }, w.zh), h('div', { class: 'e-word sm' }, w.w))));
    c.onclick = () => { c.classList.toggle('open'); play(w.a); SRS.touch(wid(w), u.n); c.classList.add('seen'); };
    grid.append(c); return c;
  });
  async function listenAll() { for (let i = 0; i < u.words.length; i++) { cards[i].classList.add('hot'); cards[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await Voice.play(u.words[i].a); await sleep(500); cards[i].classList.remove('hot'); SRS.touch(wid(u.words[i]), u.n); } }
  panel.append(grid, h('div', { class: 'row', style: { marginTop: '16px' } }, h('span', { class: 'grow' }), h('button', { class: 'btn soft', onclick: () => go(`#/u/${u.n}/games`) }, '去玩游戏 →')));
}

function tabTalk(panel, u) {
  let showZh = false;
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, "💬 Let's talk"), h('span', { class: 'muted' }, '先听，再跟读。先别急着看中文，猜猜是什么意思。'), h('span', { class: 'grow' }),
    h('button', { class: 'btn ghost sm', onclick: e => { showZh = !showZh; $$('.e-zh', panel).forEach(x => x.classList.toggle('hide', !showZh)); e.currentTarget.textContent = showZh ? '藏起中文' : '显示中文'; } }, '显示中文'),
    h('button', { class: 'btn', onclick: () => shadow() }, '🎙 跟读模式')));
  const list = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } });
  const rows = u.exprs.map(e => {
    const out = h('div', { class: 'row' });
    const r = h('div', { class: 'q-card e-line' }, h('div', { class: 'row' }, h('button', { class: 'icon-btn', onclick: () => play(e.a) }, '🔊'), h('div', { class: 'grow' }, h('div', { class: 'e-en' }, e.en), h('div', { class: 'e-zh muted hide' }, e.zh)), recBtn(out)), out);
    list.append(r); return r;
  });
  async function shadow() {
    for (let i = 0; i < u.exprs.length; i++) {
      rows[i].classList.add('hot'); rows[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
      await Voice.play(u.exprs[i].a); toast('🗣️ Your turn! 跟着说一遍', 1600); await sleep(Math.max(1800, (AUDE(u.exprs[i].a) || 1600) * 1.3)); rows[i].classList.remove('hot');
    }
    Store.d.stars++; Store.save(); Sfx.star(); toast('跟读完成，得到一颗星！');
  }
  panel.append(list);
}
const AUDE = () => 0;
function recBtn(out) {
  let rec = null, chunks = [];
  const b = h('button', { class: 'btn sm rec' }, '🎙');
  if (!navigator.mediaDevices || !window.MediaRecorder) { b.disabled = true; return b; }
  b.onclick = async () => {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); Voice.stop(); chunks = []; rec = new MediaRecorder(st);
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => { st.getTracks().forEach(t => t.stop()); b.classList.remove('on'); b.textContent = '🎙'; out.innerHTML = ''; out.append(h('span', { class: 'muted' }, '我的录音：'), h('audio', { src: URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })), controls: true, style: { height: '34px' } })); };
      rec.start(); b.classList.add('on'); b.textContent = '⏹';
    } catch (e) { toast('没能打开麦克风'); }
  };
  return b;
}

function tabLetters(panel, u) {
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '🔤 Letters and sounds'), h('span', { class: 'muted' }, '点字母听它的名字，点单词听它在单词里怎么读。')));
  const grid = h('div', { class: 'e-letters' });
  for (const L of u.letters) {
    grid.append(h('div', { class: 'card e-letter' }, h('button', { class: 'e-big', onclick: () => play(L.a) }, L.L),
      h('div', { class: 'row', style: { justifyContent: 'center' } }, ...L.ex.map(x => h('button', { class: 'word-chip', style: { fontFamily: 'var(--ui)' }, onclick: () => play(x.a) }, h('b', { style: { color: 'var(--red)' } }, x.w[0]), x.w.slice(1))))));
  }
  panel.append(grid, h('div', { class: 'row', style: { marginTop: '14px' } }, h('button', { class: 'btn big', onclick: () => letterGame(panel, u) }, '👂 听音选字母')));
}
function letterGame(panel, u) {
  const all = EU.units.flatMap(x => x.letters || []);
  const qs = shuffle(u.letters).map(L => ({ opts: shuffle([L.L, ...pick(all.filter(x => x.L !== L.L).map(x => x.L), 3)]), ans: L.L, say: () => play(L.a),
    prompt: box => box.append(h('div', null, '听一听，是哪个字母？'), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => play(L.a) }, '🔊')) }));
  quizE(panel, qs, { title: '👂 听音选字母', back: () => { panel.innerHTML = ''; tabLetters(panel, u); }, cls: 'e-opt' });
}

function tabSpell(panel, u) {
  const v = u.spell.v;
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, "🔡 Let's spell"), h('span', { class: 'muted' }, u.spell.note || `这些单词里的 ${v} 都读一样的音。听一听，读一读，找规律。`)));
  const grid = h('div', { class: 'e-letters' });
  for (const x of u.spell.words) grid.append(h('button', { class: 'card e-letter e-spell', onclick: () => play(x.a) }, ...x.w.split('').map(c => c.toLowerCase() === v ? h('b', { style: { color: 'var(--red)' } }, c) : c)));
  panel.append(grid, h('div', { class: 'row', style: { marginTop: '14px' } }, h('button', { class: 'btn big', onclick: () => vowelGame(panel, u) }, '👂 听单词，选元音')));
}
function vowelGame(panel, u) {
  const pool = EU.units.flatMap(x => x.spell ? x.spell.words.map(w => Object.assign({ v: x.spell.v }, w)) : []).filter(w => w.w.length <= 5);
  const mine = pool.filter(w => w.v === u.spell.v), qs = shuffle(mine.concat(pick(pool.filter(w => w.v !== u.spell.v), 3))).slice(0, 8).map(w => {
    const i = w.w.toLowerCase().indexOf(w.v);
    return { opts: ['a', 'e', 'i', 'o', 'u'], ans: w.v, say: () => play(w.a), prompt: box => box.append(h('div', { class: 'e-word', style: { fontSize: '56px' } }, w.w.slice(0, i), h('span', { class: 'blank' }, '_'), w.w.slice(i + 1)), h('button', { class: 'listen-btn', style: { marginTop: '10px' }, onclick: () => play(w.a) }, '🔊')) };
  });
  quizE(panel, qs, { title: '👂 听单词，选元音', back: () => { panel.innerHTML = ''; tabSpell(panel, u); }, cls: 'e-opt' });
}
