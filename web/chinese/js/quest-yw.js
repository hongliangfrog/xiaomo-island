'use strict';
/* 语文：闯关关卡（每课一关；结果通过 Quest.signal 交给关卡） */
Quest.subject = 'yw'; Quest.vol = window.BOOK || VOL + (window.ED || '');   // 新版课本的关卡单独记；四到六年级用书号（4上……）
(function () {
  const sr = showResult, fs = finishStation;
  showResult = function (panel, ok, total, ...rest) { sr.call(this, panel, ok, total, ...rest); Quest.signal(total ? ok / total : 1); };
  finishStation = function (l, st, el) { fs.call(this, l, st, el); Quest.signal(1); };
})();
/** 闯关用的默写：挑 n 个还没记牢的字，不看提示写 */
function questWrite(panel, l, n = 3) {
  const list = l.xiezi.slice().sort((a, b) => SRS.level('c:' + a.c) - SRS.level('c:' + b.c) || Math.random() - .5).slice(0, n);
  let k = 0, good = 0;
  const box = h('div', { class: 'tzg', style: { width: '280px', height: '280px' } }), info = h('div', { class: 'write-info' });
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, '✍️ 默写挑战'), h('span', { class: 'muted' }, `听读音，写出 ${list.length} 个生字。写错 3 次会出现提示。`)),
    h('div', { class: 'write-main' }, box, info));
  const next = () => {
    if (k >= list.length) { Quest.signal(good / list.length); return; }
    const x = list[k]; let miss = 0;
    info.innerHTML = '';
    info.append(h('div', { class: 'muted' }, `第 ${k + 1} / ${list.length} 个`), h('div', { class: 'py' }, x.py), x.w ? h('button', { class: 'word-chip', onclick: () => Voice.play(x.a) }, '🔊 ' + x.w.replace(x.c, '（ ）')) : null,
      h('button', { class: 'btn ghost sm', onclick: () => { w.showOutline(); miss += 2; } }, '想不起来，看提示'));
    Voice.play(x.a);
    const w = writer(box, x.c, 280, { showOutline: false, showHintAfterMisses: 3 });
    if (!w) { k++; good++; next(); return; }
    w.quiz({ onMistake: () => { miss++; Sfx.bad(); }, onCorrectStroke: () => Sfx.tap(), onComplete: () => {
      const ok = miss <= 1; if (ok) good++; SRS.grade('c:' + x.c, ok, l.n); Sfx.ok(); k++; setTimeout(next, 900);
    } });
  };
  HZ.need(list.map(x => x.c).join('')).then(next);
}
function lessonLevel(l) {
  const sp = SPECIAL[l.n], play = sp && sp.play && [].concat(sp.play)[0];
  const steps = [
    { ico: '📖', name: l.poems.length ? '听读古诗' : '听读课文', run: p => panelRead(p, l) },
    l.shizi.length ? { ico: '🎈', name: '听音找字', run: p => bubbleGame(p, l, { onDone: () => Quest.signal(1) }) } : null,
    l.xiezi.length ? { ico: '✍️', name: '默写挑战', run: p => questWrite(p, l, 3) } : null,
    l.ciyu.length >= 3 ? { ico: '🧩', name: '听词拼词', run: p => panelWords(p, l, { list: shuffle(l.ciyu).slice(0, 5), onDone: () => Quest.signal(1) }) } : null,
    play ? { ico: play.ico, name: play.name, run: function r(p) { p.innerHTML = ''; play.run(p, l, () => r(p), () => Quest.signal(1)); } }
      : l.cloze.length >= 2 ? { ico: '🔍', name: '选词填空', run: function r(p) { clozeGame(p, l, () => r(p), () => {}); } }
        : l.order.length ? { ico: '🧵', name: '句子排队', run: function r(p) { orderGame(p, l, l.order[0], () => r(p), () => {}); } } : null,
  ].filter(Boolean);
  return { id: 'L' + l.n, unit: l.unit, title: l.title, ico: l.n, sub: `第${l.unit}单元 · 第${l.n}课`, steps };
}
function yuwenLevels() { return YW.lessons.map(lessonLevel).concat(window.EXTRA_LEVELS ? EXTRA_LEVELS() : []).sort((a, b) => a.unit - b.unit || (a.order ?? 0) - (b.order ?? 0)); }
questRoutes(yuwenLevels, { title: `语文闯关 · ${window.GRADE || '三'}年级${VOL}册`, unitName: u => `第 ${u} 单元 · ${UNIT_NAME[u]}`, unitIco: u => UNIT_ICO[u] });
