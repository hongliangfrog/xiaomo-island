'use strict';
/* ============ 外研社（刘兆义）三年级上册：和 PEP 不一样的地方 ============
   3D 小屋按外研版的单元主题配（外2 颜色、外3 数字、外4 学习用品、外5 教室里的位置、外6 家人）；闯关按"Ready to learn / Story time / Language in use / Phonics"分关 */
if (window.TOY3D) Object.assign(TOY3D, {
  '外2': { name: '颜料工坊', mode: 'find', items: [['red', '#E2574C'], ['orange', '#F28C28'], ['yellow', '#F7D34A'], ['green', '#3FAE49'], ['blue', '#3D8FD1'], ['purple', '#8E6BCF'], ['pink', '#F49AA8'], ['brown', '#8B5A2B'], ['black', '#2B2B2B'], ['white', '#F4F4EE']].map(([w, c]) => T3item(w, () => TOYS.paint(c), { q: `Show me ${w}.` })) },
  '外3': { name: '数字气球', mode: 'find', items: NUMW.map((w, i) => T3item(w, () => TOYS.balloon(i + 1, BCOL[i]), { q: `Show me ${w}.` })) },
  '外4': { name: '文具小屋', mode: 'find', items: [['pencil', 'pencil'], ['pen', 'pen'], ['eraser', 'eraser'], ['ruler', 'ruler'], ['book', 'book'], ['schoolbag', 'bag'], ['pencil case', 'pencil box']].map(([w, t]) => T3item(w, TOYS[t])) },
  '外5': { name: '我的教室', mode: 'where' },
  '外6': { name: '我的家人', mode: 'find', items: [['dad', 'father'], ['mum', 'mother'], ['grandpa', 'grandfather'], ['grandma', 'grandmother'], ['brother', 'brother'], ['sister', 'sister'], ['uncle', 'man'], ['aunt', 'woman']].map(([w, k]) => T3item(w, () => avatarFig(...FAMILY[k]), { fb: `This is my ${w}.`, size: FAMILY[k][1].scale, fit: 'h' })) }
});
/** 闯关：每个单元按课本的栏目分几关（PEP 是 A、B、C 三部分，外研版是这几个栏目） */
function englishLevelsED() {
  const out = [];
  for (const U of ES.units) {
    const eu = EUN[String(U.u)], name = eu ? `${uLabel(eu)} · ${eu.title}` : String(U.u);
    const step = (s, mode, nm) => s && { ico: (KIND[s.kind] || ['📄'])[0], name: nm || s.name, run: p => questSec(p, s, mode) };
    const pool = s => poolOf(s.shots.map(sh => ({ sh })));
    const G = g => U.secs.filter(s => s.grp === g);
    const lvl = (id, title, ico, steps) => { steps = steps.filter(Boolean); if (steps.length) out.push({ id: `U${U.u}${id}`, unit: U.u, title: `${name} · ${title}`, ico, sub: name, steps }); };
    const R = G('Ready to learn'), rt = R.find(s => !s.dlg && pool(s).length >= 3), rs = R.find(s => s !== rt && !s.dlg && pool(s).length >= 2), rd = R.find(s => s.dlg);
    lvl('A', 'Ready to learn', '🌱', [step(rt, 'tap', '听音点一点'), rd ? step(rd, 'watch', '看对话') : step(rs, 'read', '听一听，跟着读')]);
    for (const [k, st] of U.secs.filter(s => s.kind === 'story' && s.dlg).entries()) lvl('S' + k, st.grp === 'Plays' ? st.name : 'Story time', '📚', [step(st, 'watch', '看故事'), step(st, 'quiz', '听音找气泡'), step(st, 'echo', '跟读故事')]);
    const L = G('Language in use'), ld = L.find(s => s.dlg), lt = L.find(s => !s.dlg && pool(s).length >= 3);
    lvl('L', 'Language in use', '💬', [ld && step(ld, 'watch', '看对话'), ld && step(ld, 'quiz', '听音找气泡'), step(lt, 'tap', '听音点一点')]);
    const P = G('Phonics'), pp = P.find(s => pool(s).length >= 3);
    lvl('P', 'Phonics', '🔤', [step(pp, 'tap', '听音点一点'), step(pp, 'read', '跟着读')]);
  }
  return out;
}
