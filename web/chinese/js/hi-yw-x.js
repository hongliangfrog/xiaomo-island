'use strict';
/* ============ 四到六年级语文：综合性学习板块的互动（XSPECIAL[板块标题] = (x, idx) => 元素，extras.js 在板块页里调用）
   四下“轻叩诗歌大门”、五下“遨游汉字王国 / 汉字真有趣 / 我爱你，汉字”、六下“奋斗的历程”“难忘小学生活 / 回忆往事 / 依依惜别” ============ */
(function () {
  const box = (title, ...kids) => h('div', { class: 'x-box' }, h('h3', null, title), ...kids);
  const sub = () => h('div', { class: 'card', style: { padding: '14px', marginTop: '10px' } });
  const runIn = (fn) => { const p = sub(); const again = () => { p.innerHTML = ''; fn(p, again); }; again(); return p; };
  const fakeL = { n: 0, paras: [], poems: [] };

  /* ---------- 四下：轻叩诗歌大门 ---------- */
  XSPECIAL['轻叩诗歌大门'] = (x) => h('div', null,
    box('🎶 诗歌分一分：古诗还是现代诗？', h('p', { class: 'muted' }, '这些都是我们学过、读过的诗。想一想它们是古代诗人写的，还是现代诗人写的。'),
      runIn((p, again) => sortGame(p, { title: '🎶 古诗还是现代诗', sub: '先点一首诗，再点它属于的一类。',
        cats: [{ k: 'g', name: '古诗', ico: '📜', color: '#B07A00', bg: '#FFF3C9' }, { k: 'x', name: '现代诗', ico: '🌈', color: '#3D8FD1', bg: '#E3F1FB' }],
        items: [['《四时田园杂兴》', 'g'], ['《宿新市徐公店》', 'g'], ['《清平乐·村居》', 'g'], ['《芙蓉楼送辛渐》', 'g'], ['《塞下曲》', 'g'], ['《墨梅》', 'g'],
          ['《绿》', 'x'], ['《白桦》', 'x'], ['《在天晴了的时候》', 'x'], ['《繁星》（冰心）', 'x'], ['《秋晚的江上》', 'x'], ['《花牛歌》', 'x']].map(([t, k]) => ({ t, k })),
        after: () => h('div', { class: 'narr' }, '古诗讲究字数、押韵和平仄；现代诗不限字数，分行写，读起来也有节奏。你最喜欢哪一首？') }, again, () => {}, fakeL))),
    box('🎤 诗歌朗诵会：选一首诗，读给家人听', h('p', { class: 'muted' }, '先轻声读几遍，想想诗里的画面和心情，再大声朗诵。读出停顿和节奏，录下来听一听。'), talkPad({ kind: '综合性学习', title: '诗歌朗诵会' })),
    box('📒 合作编小诗集', h('p', { class: 'muted' }, '把你喜欢的诗抄下来，也可以自己试着写一首小诗：写一样东西，分几行写出你的感受。'), writePad({ kind: '综合性学习', title: '我的小诗集' })));

  /* ---------- 五下：遨游汉字王国 ---------- */
  const RIDDLES = [['一口咬掉牛尾巴', '告'], ['一加一', '王'], ['千里相逢', '重'], ['上下一体', '卡'], ['两个月亮手拉手', '朋'], ['十个哥哥', '克'], ['人在草木中', '茶'], ['一人在内', '肉']];
  const XIEHOU = [['外甥打灯笼——照旧', '“舅”和“旧”同音：照舅（舅舅），也就是照旧'], ['孔夫子搬家——净是书', '“书”和“输”同音：净是输'], ['小葱拌豆腐——一清二白', '“青”和“清”同音：一青二白，也就是一清二白'], ['腊月里的萝卜——动了心', '“冻”和“动”同音：冻了心，也就是动了心'], ['旗杆上绑鸡毛——好大的掸子', '“掸”和“胆”谐音：好大的胆子']];
  const riddleGame = (p, again) => choiceRun(p, shuffle(RIDDLES).map(([q, a]) => { const others = shuffle(RIDDLES.filter(r => r[1] !== a)).slice(0, 2).map(r => r[1]); return { opts: shuffle([a, ...others]), ans: a, cls: 'big', prompt: b => b.append('🧩 字谜：' + q + '（打一字）') }; }), { title: '🧩 猜字谜', back: again, done: () => {} });
  const xieGame = (p, again) => matchRun(p, fakeL, { name: '谐音歇后语', ico: '😄', sub: '歇后语的后半句常常借用同音字。左边点一句，右边找它的“谐音秘密”。', pairs: XIEHOU }, again, () => {});
  /** 古文字（象形字）的样子：简单的线条画 */
  const GLYPH = { 日: '<circle cx="50" cy="50" r="30" fill="none" stroke="#8a3b2b" stroke-width="6"/><line x1="38" y1="50" x2="62" y2="50" stroke="#8a3b2b" stroke-width="6"/>',
    月: '<path d="M60 18 C30 25 25 75 60 82 C42 70 42 30 60 18Z" fill="none" stroke="#8a3b2b" stroke-width="6"/><line x1="42" y1="48" x2="54" y2="52" stroke="#8a3b2b" stroke-width="5"/>',
    山: '<path d="M15 80 L15 50 M15 80 L85 80 M50 80 L50 22 M85 80 L85 50" fill="none" stroke="#8a3b2b" stroke-width="6" stroke-linecap="round"/>',
    人: '<path d="M55 15 L45 50 L25 85 M45 50 L70 82" fill="none" stroke="#8a3b2b" stroke-width="6" stroke-linecap="round"/>',
    木: '<path d="M50 12 L50 88 M50 40 L22 22 M50 40 L78 22 M50 62 L24 86 M50 62 L76 86" fill="none" stroke="#8a3b2b" stroke-width="6" stroke-linecap="round"/>',
    火: '<path d="M50 15 C40 40 62 45 50 70 M28 45 C24 62 35 72 42 80 M72 45 C76 62 65 72 58 80 M30 85 L70 85" fill="none" stroke="#8a3b2b" stroke-width="6" stroke-linecap="round"/>',
    水: '<path d="M50 12 C42 35 58 60 50 88 M28 25 L36 40 M24 60 L34 72 M72 25 L64 40 M76 60 L66 72" fill="none" stroke="#8a3b2b" stroke-width="6" stroke-linecap="round"/>',
    鱼: '<path d="M20 50 C35 25 65 25 78 50 C65 75 35 75 20 50Z M78 50 L92 35 L92 65 Z" fill="none" stroke="#8a3b2b" stroke-width="5"/><circle cx="35" cy="45" r="4" fill="#8a3b2b"/>' };
  const glyphGame = (p, again) => choiceRun(p, shuffle(Object.keys(GLYPH)).map(c => ({ opts: shuffle([c, ...shuffle(Object.keys(GLYPH).filter(x => x !== c)).slice(0, 2)]), ans: c, cls: 'big',
    prompt: b => { b.append('这个古文字（象形字）是今天的哪个字？'); const d = h('div', { style: { margin: '10px auto', width: '140px' } }); d.innerHTML = `<svg viewBox="0 0 100 100" width="140" style="background:#F6EBD3;border-radius:16px">${GLYPH[c]}</svg>`; b.append(d); } })), { title: '🏺 古文字猜一猜', back: again, done: () => {} });
  XSPECIAL['遨游汉字王国'] = () => box('🀄 汉字王国小游戏', h('p', { class: 'muted' }, '汉字有趣、有用、有故事。猜字谜，看谐音，再认一认古代的象形字。'), runIn(riddleGame), runIn(xieGame), runIn(glyphGame));
  XSPECIAL['汉字真有趣'] = () => h('div', null, box('🧩 字谜竞猜', runIn(riddleGame)), box('😄 有趣的谐音', runIn(xieGame)),
    box('✍️ 我也来编字谜', h('p', { class: 'muted' }, '想一个字，把它拆开来，编一句谜面，考考家里人。'), writePad({ kind: '综合性学习', title: '我编的字谜' })));
  XSPECIAL['我爱你，汉字'] = () => h('div', null, box('🏺 汉字的演变：象形字猜一猜', h('p', { class: 'muted' }, '最早的汉字很多是照着事物的样子画出来的，后来慢慢变成了今天的样子。'), runIn(glyphGame)),
    box('📝 写一写：汉字研究报告', h('p', { class: 'muted' }, '选一个你感兴趣的问题（比如一个字的来历、一个姓氏的来源、街头的错别字），查资料、做记录，写成简单的研究报告。'), writePad({ kind: '综合性学习', title: '汉字研究报告' })));

  /* ---------- 六下：奋斗的历程 ---------- */
  const EVENTS = [['1921 年：中国共产党成立', 0], ['1934 年：中央红军开始长征', 1], ['1945 年：抗日战争胜利', 2], ['1949 年：中华人民共和国成立', 3], ['1964 年：我国第一颗原子弹爆炸成功', 4], ['1970 年：我国第一颗人造地球卫星“东方红一号”发射成功', 5], ['2003 年：杨利伟乘神舟五号飞上太空', 6]];
  XSPECIAL['奋斗的历程'] = () => h('div', null,
    box('⏳ 历史时间轴：按时间先后排一排', h('p', { class: 'muted' }, '这些都是中华民族奋斗历程中的大事。按发生的先后顺序点一点。'),
      runIn((p, again) => orderGame(p, fakeL, { p: -2, items: EVENTS.map(e => e[0]) }, again, () => {}, { title: '⏳ 奋斗的历程' }))),
    box('🎙️ 讲一讲：一个奋斗者的故事', h('p', { class: 'muted' }, '从课文、课外书或家人那里了解一个奋斗者的故事，讲给大家听。说清楚他在什么时候、做了什么、你从中受到了什么启发。'), talkPad({ kind: '综合性学习', title: '奋斗者的故事' })));

  /* ---------- 六下：难忘小学生活 ---------- */
  const GRADES = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
  function memoryLine() {
    Store.d.memo6 ??= {};
    const wrap = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' } });
    GRADES.forEach(g => { const inp = h('input', { class: 'x-in', placeholder: `${g}最难忘的一件事……`, value: Store.d.memo6[g] || '' }); inp.oninput = () => { Store.d.memo6[g] = inp.value; Store.save(); };
      wrap.append(h('div', { class: 'row', style: { alignItems: 'center' } }, h('b', { style: { width: '72px', color: '#8E6BCF' } }, '🎈 ' + g), inp)); });
    return wrap;
  }
  XSPECIAL['难忘小学生活'] = () => box('🎓 我的小学时间轴', h('p', { class: 'muted' }, '六年的小学生活，每一年都有难忘的事。写下每一年最难忘的一件事，做成自己的成长纪念册。'), memoryLine());
  XSPECIAL['回忆往事'] = () => h('div', null, box('🎓 我的小学时间轴', h('p', { class: 'muted' }, '翻翻照片、作业本、奖状，回忆每一年最难忘的一件事。'), memoryLine()),
    box('✍️ 写一写：难忘的一件事', h('p', { class: 'muted' }, '选一件最难忘的事，写清楚事情的经过，写出当时的感受。'), writePad({ kind: '综合性学习', title: '难忘的小学生活' })));
  XSPECIAL['依依惜别'] = () => h('div', null, box('💌 毕业赠言', h('p', { class: 'muted' }, '给老师、同学写几句赠言：回忆一起度过的时光，说说心里话，送上祝福。'), writePad({ kind: '综合性学习', title: '毕业赠言' })),
    box('🎙️ 毕业联欢会：我来说几句', talkPad({ kind: '综合性学习', title: '毕业发言' })));
})();
