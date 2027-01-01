'use strict';
/* 英语：闯关关卡。每个单元三关（A 部分、B 部分、故事），Recycle 各一关；每一步做完调用 Quest.signal(正确率) */
Quest.subject = 'en'; Quest.vol = VOL + (window.ED || '');   // 外研社新版的关卡单独记
/** 闯关里的一个栏目活动：场景 + 字幕，自动开始 */
function questSec(panel, s, mode) {
  stopAll(); panel.innerHTML = '';
  const S = subBar(), Vs = s.shots.map(sh => sceneView(sh, { onTap: (it, i, b) => { if (mode === 'watch' || mode === 'echo') { stopAll(); S.show(it, it.w); sayIt(it, S); } } }));
  const k = KIND[s.kind] || ['📄', s.name];
  const tips = { watch: '看动画：听课本里的人物一句一句说', echo: '跟读：听一句，跟着说一句', quiz: '听音找气泡：听一句，点出它在哪个气泡里', tap: '听音点一点：听到哪个就点哪个', read: '听一遍，跟着读' };
  const again = h('button', { class: 'btn ghost sm' }, '↻ 重新开始');
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, k[0] + ' ' + secTitle(s)), h('span', { class: 'muted' }, tips[mode] || ''), again));
  Vs.forEach(V => panel.append(V.stage)); panel.append(S.el);
  const go = async () => {
    const V0 = Vs[0], lines = s.dlg ? dlgLinesAll(Vs) : [];   // 故事可能跨两页
    if (mode === 'watch' || mode === 'echo') {
      const r = await runDialog(V0, S, lines, { mode, zoom: s.kind === 'story' || s.kind === 'recycle' ? 1.45 : 1.25 });
      if (r) { markSec(s.id); S.show({ t: '👏 完成！', zh: '' }); setTimeout(() => Quest.signal(1), 600); }
    } else if (mode === 'quiz') {
      const r = await quizDialog(V0, S, shuffle(lines).slice(0, Math.min(6, lines.length)));
      if (r !== undefined) { markSec(s.id, r >= .8 ? 3 : 1); setTimeout(() => Quest.signal(r), 600); }
    } else if (mode === 'tap') {
      const r = await tapGame(Vs, S, poolOf(Vs), { rounds: 5 });
      if (r !== undefined) { markSec(s.id, r >= .8 ? 3 : 1); setTimeout(() => Quest.signal(r), 900); }
    } else {
      const ok = await readAll(Vs, S, lineList(Vs), { echo: true });
      if (ok) { markSec(s.id); setTimeout(() => Quest.signal(1), 500); }
    }
  };
  again.onclick = () => { stopAll(); setTimeout(go, 100); };
  S.show({ t: '准备好了吗？马上开始……', zh: '' });
  setTimeout(go, 900);
  onLeave(stopAll);
}
function englishLevels() {
  const out = [];
  for (const U of ES.units) {
    const rec = String(U.u).startsWith('R'), unit = U.u;
    const find = (part, kinds) => U.secs.find(s => (!part || s.part === part) && [].concat(kinds).includes(s.kind) && (s.kind !== 'learn' && s.kind !== 'do' && s.kind !== 'read' && s.kind !== 'letters' && s.kind !== 'spell' || poolOf([{ sh: s.shots[0] }]).length >= 3));
    const step = (s, mode, name) => s && { ico: (KIND[s.kind] || ['📄'])[0], name: name || s.name, run: p => questSec(p, s, mode) };
    const eu = typeof EUN !== 'undefined' && EUN[String(unit)];
    const title = rec ? 'Recycle ' + String(unit).slice(1) : (eu ? eu.title : 'Unit ' + unit);
    if (rec) {
      const d = U.secs.find(s => s.dlg);
      out.push({ id: 'R' + String(unit).slice(1), unit, title: title + ' 大复习', ico: '♻️', sub: title, steps: [step(d, 'watch', '看动画'), step(d, 'quiz', '听音找气泡'), step(d, 'echo', '跟读')].filter(Boolean) });
      continue;
    }
    for (const part of ['A', 'B']) {
      const t = find(part, 'talk'), l = find(part, 'learn'), x = find(part, ['letters', 'spell', 'do', 'read']);
      const steps = [step(t, 'watch', `${part} 看对话`), step(t, 'quiz', '听音找气泡'), step(l, 'tap', '听音点单词'), step(x, 'tap')].filter(Boolean);
      if (steps.length) out.push({ id: `U${unit}${part}`, unit, title: `${title} · ${part} 部分`, ico: part, sub: `Unit ${unit} · Part ${part}`, steps });
    }
    const st = find('C', 'story') || find('', 'story');
    if (st) out.push({ id: `U${unit}C`, unit, title: `${title} · 故事`, ico: '📚', sub: `Unit ${unit} · Story time`, steps: [step(st, 'watch', '看故事'), step(st, 'quiz', '听音找气泡'), step(st, 'echo', '跟读故事')] });
  }
  return out;
}
questRoutes(window.ED && window.englishLevelsED ? englishLevelsED : englishLevels, {
  title: `英语闯关 · 三年级${VOL}册${window.ED ? '（外研社）' : ''}`,
  unitName: u => String(u).startsWith('R') ? 'Recycle ' + String(u).slice(1) + ' · 复习' : `${EUN[String(u)] ? uLabel(EUN[String(u)]) : 'Unit ' + u} · ${(EUN[String(u)] || {}).title || ''}`,
  unitIco: u => String(u).startsWith('R') ? '♻️' : (EUN[String(u)] || {}).ico || ''
});
