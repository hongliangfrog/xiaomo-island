'use strict';
/* 数学：闯关关卡。每个知识点一关：先在实验室里动手（3D 优先），再做 5 道题；结果通过 Quest.signal 交给关卡 */
Quest.subject = 'sx'; Quest.vol = window.BOOK || (VOL + (window.ED || ''));   // 新版课本的关卡单独记；四到六年级用书号（sx4上:…）
(function () {
  const sr = showResult;
  showResult = function (panel, ok, total, ...rest) { sr.call(this, panel, ok, total, ...rest); Quest.signal(total ? ok / total : 1); };
})();
/** 闯关里的实验室：玩一会儿，点"我明白了"就算完成 */
function questLab(panel, L) {
  App.cleanup.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } });
  panel.innerHTML = '';
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, L.ico + ' ' + L.name), h('span', { class: 'muted' }, L.desc)));
  const el = h('div', { class: 'lab' }); panel.append(el); L.run(el);
  panel.append(h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '14px' } }, h('button', { class: 'btn big', onclick: () => Quest.signal(1) }, '我弄明白了 ✓')));
}
function questPractice(panel, ids, n = 5) {
  const list = ids.map(id => SK[id]).filter(Boolean);
  const probs = Array.from({ length: n }, (_, i) => { const s = list[i % list.length]; return { skill: s.id, p: s.gen() }; });
  runSet(panel, shuffle(probs), { title: '🎯 闯关练习', onEnd: () => {} });
}
function mathLevels() {
  const out = [];
  for (const u of MU.units) {
    const review = isReviewUnit(u.n);
    if (review) {
      const all = Object.keys(SK).filter(id => SK[id].unit);   // unit 为 0：这本书里没有的本领
      out.push({ id: 'R', unit: u.n, title: '总复习大挑战', ico: '🏆', sub: `第 ${u.n} 单元`, steps: [1, 2, 3].map(k => ({ ico: '🎯', name: `混合练 ${k}`, run: p => questPractice(p, shuffle(all).slice(0, 6), 6) })) });
      if (!window.ED) continue;   // 新版的"复习与关联"里还有数学广角（搭配），带实验室的知识点也做成关卡
    }
    const kps = (window.KP && KP.units[u.n]) || [], labs = LABS[u.n] || [];
    kps.forEach((k, i) => {
      if (review && !k.lab.length) return;
      const sks = k.sk.filter(id => SK[id]);
      const L = k.lab.map(n => labs.find(x => x.name === n)).filter(Boolean)[0];
      const steps = [];
      if (L) steps.push({ ico: L.name.startsWith('3D') ? '🧊' : '🔬', name: L.name.startsWith('3D') ? '3D 动手做' : '动手做', run: p => questLab(p, L) });
      if (sks.length) steps.push({ ico: '🎯', name: '练一练', run: p => questPractice(p, sks, 5) });
      if (sks.length && !L) steps.push({ ico: '⭐', name: '再挑战', run: p => questPractice(p, sks, 4) });
      if (steps.length) out.push({ id: `U${u.n}K${i}`, unit: u.n, title: k.t, ico: i + 1, sub: `第 ${u.n} 单元 · ${u.title}`, steps });
    });
  }
  return out;
}
questRoutes(mathLevels, { title: `数学闯关 · ${window.GRADE || '三'}年级${VOL}册${window.ED ? '（新版）' : ''}`, unitName: n => `第 ${n} 单元 · ${(UNITM[n] || {}).title || ''}`, unitIco: n => (UNITM[n] || {}).ico || '' });
