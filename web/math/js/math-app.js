'use strict';
/* ============ 数学岛：页面 ============ */
const App = { cleanup: [] };
function onLeave(fn) { App.cleanup.push(fn); }
function go(hash) { location.hash = hash; }
function finishStation() {}
function nextStationBtn() { return null; }
function route() {
  App.cleanup.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } });
  Voice.stop();
  const p = location.hash.replace(/^#\/?/, '').split('/');
  const main = $('main'); main.innerHTML = '';
  try {
    if (p[0] === 'u') viewUnitM(main, UNITM[+p[1]], p[2]);
    else if (p[0] === 'review') viewReviewM(main);
    else if (p[0] === 'parent') viewParentM(main);
    else if (window.ROUTES && ROUTES[p[0]]) ROUTES[p[0]](main, p);
    else viewHomeM(main);
  } catch (e) { console.error(e); main.append(h('div', { class: 'card panel' }, '页面出错了：' + e.message)); }
  $('#star-count .n').textContent = Store.d.stars;
  const due = dueSkills().length, b = $('#due-badge'); b.textContent = due; b.classList.toggle('hide', !due);
  scrollTo({ top: 0 });
}
function showResult(panel, ok, total, again, back) {
  const rate = total ? ok / total : 1, stars = rate >= .9 ? 3 : rate >= .6 ? 2 : 1;
  panel.innerHTML = '';
  panel.append(h('div', { class: 'result' }, h('div', { class: 'stars' }, ...[1, 2, 3].map(i => h('span', { class: i <= stars ? '' : 'off' }, '★'))),
    h('h2', null, stars === 3 ? '太厉害了！' : stars === 2 ? '很不错！' : '多练几次就熟啦'),
    h('p', { class: 'muted' }, `一次就做对 ${ok} / ${total}。没做对的本领，过一两天会在"今日复习"里再出现。`),
    h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn ghost', onclick: again }, '再来一组'), h('button', { class: 'btn soft', onclick: back }, '返回'))));
  if (stars >= 2) { Sfx.star(); confetti(); } else Sfx.ok();
}
function dueSkills() { const now = Date.now(); return Object.keys(SK).filter(id => { const it = SK[id].unit && SRS.get('s:' + id); return it && it.due <= now; }); }   // unit 为 0 的是这本书里没有的本领，不复习
function meter(v) { return h('div', { class: 'meter' }, h('i', { style: { width: Math.round(v * 100) + '%' } })); }
function skillChip(s) { const lv = skillLevel(s.id); return h('span', { class: 'skill-chip' }, h('i', { class: lv ? 'l' + lv : '' }), s.name); }

function viewHomeM(main) {
  main.append(h('section', { class: 'card m-hero' }, h('div', { style: { fontSize: '64px' } }, '🧮'),
    h('div', { class: 'grow' }, h('h1', null, '数学岛 · ' + (GRADE || '三') + '年级' + VOL + '册' + (window.ED ? '（新版课本）' : '')), h('div', { class: 'muted' }, '每个单元有知识点地图：看要点、进 3D 实验室动手摆一摆，再练一练。练过的本领隔几天会回来复习。')),
    ...(GRADE ? gradeLinks() : [VOL === '上' ? h('a', { class: 'btn ghost', href: window.ED ? 'index.html' : '新版上册.html', title: window.ED ? '旧版课本里有、新版没有的内容（时分秒、万以内加减法、倍、四边形和周长、集合）' : '孩子现在用的 2024 新版课本' }, window.ED ? '旧版上册（拓展）' : '新版课本 →') : null,
      h('a', { class: 'btn ghost', href: VOL === '上' ? '下册.html' : '新版上册.html' }, VOL === '上' ? '去下册 →' : '← 去上册')])));
  const due = dueSkills().length;
  main.append(h('div', { class: 'home-grid', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' } },
    h('a', { class: 'card home-card', href: '#/review', style: { '--bg': '#FFE9D6' } }, h('div', { class: 'big-ico' }, '🔁'),
      h('div', null, h('h3', null, due ? `今天复习 ${due} 个本领` : '今天没有要复习的'), h('p', null, '不同的题混在一起练，学会"该用哪种方法"'))),
    h('a', { class: 'card home-card', href: '#/u/' + (MU.units.find(u => unitMastery(u.n) < 1) || MU.units[0]).n, style: { '--bg': '#E3EFFA' } }, h('div', { class: 'big-ico' }, '🚀'),
      h('div', null, h('h3', null, '接着闯关'), h('p', null, '从还没掌握的单元开始'))),
    h('a', { class: 'card home-card', href: '#/quest', style: { '--bg': '#E8E1FA' } }, h('div', { class: 'big-ico' }, '🗺️'),
      h('div', null, h('h3', null, '闯关模式'), h('p', null, '每个知识点一关：3D 动手做 + 练一练，开宝箱换装备'))),
    h('a', { class: 'card home-card', href: '#/parent', style: { '--bg': '#FFF3C9' } }, h('div', { class: 'big-ico' }, '📈'),
      h('div', null, h('h3', null, '本领进度'), h('p', null, `${Object.keys(SK).filter(id => SK[id].unit && skillLevel(id) >= 2).length} / ${Object.keys(SK).filter(id => SK[id].unit).length} 个本领已经记住`)))));
  const grid = h('div', { class: 'm-grid' });
  for (const u of MU.units) {
    const ss = unitSkills(u.n), labs = LABS[u.n] || [];
    grid.append(h('a', { class: 'card m-unit', href: '#/u/' + u.n },
      h('div', { class: 'thumb', style: { backgroundImage: u.img ? `url(media/img/${u.img})` : '' } }, h('span', { class: 'num' }, u.ico + ' ' + u.n)),
      h('div', { class: 'body' }, h('h3', null, u.title), meter(unitMastery(u.n)),
        h('div', { class: 'muted', style: { fontSize: '14px', marginTop: '6px' } }, `${labs.length} 个实验室 · ${ss.length} 个本领`))));
  }
  main.append(grid);
  main.append(buddy('数学不是背出来的。先动手摆一摆，想明白了，再练一练，就忘不掉啦！', { cls: 'big' }));
}

function viewUnitM(main, u, tab) {
  const ss = unitSkills(u.n), labs = LABS[u.n] || [], kps = (window.KP && KP.units[u.n]) || [];
  const labs3 = labs.filter(L => L.name.startsWith('3D')), labs2 = labs.filter(L => !L.name.startsWith('3D'));
  const nextU = MU.units.find(x => x.n === u.n + 1), last = nextU ? nextU.page - 1 : u.page + 8;
  main.append(h('section', { class: 'card les-hero' },
    h('div', { class: 'txt' }, h('span', { class: 'pill' }, `第 ${u.n} 单元`), h('h1', null, u.ico + ' ' + u.title),
      h('div', { class: 'row' }, h('a', { class: 'btn ghost sm', href: BOOKM(u.page), target: '_blank' }, `📕 看课本 第${u.page}页`), h('a', { class: 'btn ghost sm', href: '#/quest' }, '🗺️ 去闯关'), h('a', { class: 'btn ghost sm', href: '#/' }, '← 回到数学岛'))),
    h('div', { class: 'pic', style: { backgroundImage: u.img ? `url(media/img/${u.img})` : '' } })));
  const panel = h('section', { class: 'card panel', style: { marginTop: '18px' } });
  main.append(panel);
  const cleanup = () => App.cleanup.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } });
  const openLab = L => { cleanup(); panel.innerHTML = ''; panel.append(h('div', { class: 'panel-head' }, h('h2', null, L.ico + ' ' + L.name), h('span', { class: 'muted' }, L.desc), h('span', { class: 'grow' }), h('button', { class: 'btn ghost sm', onclick: home }, '← 返回本单元'))); const el = h('div', { class: 'lab' }); panel.append(el); L.run(el); scrollTo({ top: panel.offsetTop - 70, behavior: 'smooth' }); };
  const labByName = n => labs.find(L => L.name === n);
  const labCards = list => h('div', { class: 'home-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' } },
    ...list.map(L => h('button', { class: 'card home-card' + (L.name.startsWith('3D') ? ' lab-card3d' : ''), style: { textAlign: 'left', '--bg': L.name.startsWith('3D') ? '#E8E1FA' : '#E3EFFA' }, onclick: () => openLab(L) },
      h('div', { class: 'big-ico' }, L.ico), h('div', null, h('h3', null, L.name.replace(/^3D /, '')), h('p', null, L.desc)))));
  const home = () => {
    cleanup(); panel.innerHTML = '';
    if (kps.length) {
      panel.append(h('h2', null, '🗺️ 这一单元学什么'), h('p', { class: 'muted' }, '课本里的每个知识点都在这里：先看要点，再动手做、练一练。打 ✓ 的是已经练熟的。'));
      panel.append(h('div', { class: 'kp-list' }, ...kps.map((k, i) => {
        const sks = k.sk.filter(id => SK[id]), lv = sks.length ? Math.min(...sks.map(skillLevel)) : 0;
        return h('div', { class: 'kp' + (lv >= 2 ? ' ok' : '') }, h('div', { class: 'kp-n' }, lv >= 2 ? '✓' : i + 1),
          h('div', { class: 'grow' }, h('h3', null, k.t), h('p', null, k.d)),
          h('div', { class: 'kp-act' }, h('a', { class: 'btn ghost sm', href: BOOKM(k.p), target: '_blank' }, `📕 第${k.p}页`),
            ...k.lab.map(labByName).filter(Boolean).map(L => h('button', { class: 'btn soft sm', onclick: () => openLab(L) }, L.ico + ' ' + (L.name.startsWith('3D') ? '3D' : '动手做'))),
            sks.length ? h('button', { class: 'btn sm', onclick: () => start(sks.map(id => SK[id]), 6) }, '🎯 练一练') : null));
      })));
      const ex = ((window.KP && KP.extra) || []).filter(e => e.p >= u.page && e.p <= last);
      if (ex.length) panel.append(h('div', { class: 'kp-extra' }, '🧩 综合与实践：', ...ex.map(e => h('a', { class: 'btn ghost sm', href: BOOKM(e.p), target: '_blank' }, `${e.t}（第${e.p}页）`))));
    }
    const exs = typeof exampleList === 'function' ? exampleList(u.n) : [];
    if (exs.length) {
      const seen = id => !!(window.Brain && Brain.d.ev.some(v => v[2] === 'explain-done' && v[3].id === id));
      panel.append(h('h2', { style: { marginTop: '22px' } }, '🎬 课本例题：小墨动画讲解'), h('p', { class: 'muted' }, `本单元 ${exs.length} 道例题都能看动画：先读课本原题，再用模型一步一步讲清"为什么"，中间会停下来让你猜一猜，讲完你来试一试。`),
        h('div', { class: 'ex-list' }, ...exs.map(e => h('div', { class: 'ex-card' + (seen(e.id) ? ' seen' : '') }, h('div', { class: 'ex-n' }, e.n ? `例${e.n}` : (e.tag || '新知')), h('div', { class: 'grow' }, h('h4', null, e.title), h('small', null, `课本第 ${e.page} 页${seen(e.id) ? ' · 看过了 ✓' : ''}`)),
          h('div', { class: 'acts' }, h('button', { class: 'btn sm', onclick: () => playExample(e.id) }, '🎬 看讲解'), e.skills.some(id => SK[id]) ? h('button', { class: 'btn ghost sm', onclick: () => start(e.skills.filter(id => SK[id]).map(id => SK[id]), 5) }, '🎯 练一练') : null)))));
    }
    if (labs3.length) panel.append(h('h2', { style: { marginTop: '22px' } }, '🧊 3D 实验室'), h('p', { class: 'muted' }, '拖动可以转着看。数学的道理，用手摆一摆、用眼看一看就明白了。'), labCards(labs3));
    if (labs2.length) panel.append(h('h2', { style: { marginTop: '22px' } }, '🔬 探索实验室'), labCards(labs2));
    if (isReviewUnit(u.n)) {
      panel.append(h('h2', { style: { marginTop: '22px' } }, '🏆 总复习：全册混合练'),
        buddy('总复习把整本书的题混在一起出。每道题先想一想"这是哪一类题、该用什么方法"，再动笔。混着练，考试时才不会乱。', { mood: 'think' }),
        h('div', { class: 'row' }, ...ss.map(skillChip)),
        h('div', { class: 'row', style: { marginTop: '14px' } }, h('button', { class: 'btn big', onclick: () => start(ss, 12) }, '开始总复习（12 题，全册混合）'),
          h('button', { class: 'btn ghost', onclick: () => start(ss.filter(s => skillLevel(s.id) < 2), 12) }, '只练还没记牢的')));
    } else if (ss.length) {
      panel.append(h('h2', { style: { marginTop: '22px' } }, '🎯 练习'),
        h('div', { class: 'row' }, ...ss.map(skillChip)),
        h('div', { class: 'row', style: { marginTop: '14px' } }, h('button', { class: 'btn big', onclick: () => start(ss) }, '混合练（8 题）'),
          ...ss.map(s => h('button', { class: 'btn ghost sm', onclick: () => start([s]) }, '只练：' + s.name))));
    }
    const pages = []; for (let p = u.page; p <= last; p++) pages.push(p);
    panel.append(h('h2', { style: { marginTop: '22px' } }, '📕 课本原页'), h('div', { class: 'pg-strip' }, ...pages.map(p => h('a', { href: BOOKM(p), target: '_blank', title: `第${p}页` }, h('img', { src: `${MBOOK}/img/t${String(p + (MU.offset || 5)).padStart(3, '0')}.webp`, loading: 'lazy', alt: '' }), h('i', null, p)))));
  };
  if (window.XM) XM.setCtx({ subj: 'sx', title: `第 ${u.n} 单元 ${u.title}`, text: kps.map(k => k.t + '：' + k.d).join('；'), practice: id => SK[id] && start([SK[id]], 6), explainSkill: id => typeof explainSkill === 'function' && explainSkill(id) });
  const start = (list, n = 8) => {
    cleanup();
    if (!list.length) { toast('这些本领都已经记牢啦！'); list = ss; }
    const pool = list.length > n ? shuffle(list).slice(0, n) : list;
    const probs = Array.from({ length: n }, (_, i) => { const s = pool[i % pool.length]; return { skill: s.id, p: s.gen() }; });
    runSet(panel, shuffle(probs), { title: '🎯 练习', back: home, onEnd: r => { Store.d.stars++; Store.save(); r === 'again' ? start(list, n) : home(); } });
    scrollTo({ top: panel.offsetTop - 70, behavior: 'smooth' });
  };
  home();
}

function viewReviewM(main) {
  const panel = h('section', { class: 'card panel' }); main.append(panel);
  let ids = dueSkills();
  if (!ids.length) {
    const learned = Object.keys(SK).filter(id => SK[id].unit && SRS.get('s:' + id));
    panel.append(h('h2', null, '🔁 今日复习'), buddy(learned.length ? '今天要复习的本领都完成啦！想多练一会儿也可以。' : '还没有学过的本领。先去单元里闯一关吧！', { cls: 'big' }),
      learned.length ? h('button', { class: 'btn', onclick: () => { ids = shuffle(learned).slice(0, 5); run(); } }, '再混合练 10 题') : h('a', { class: 'btn', href: '#/' }, '回到数学岛'));
    return;
  }
  function run() {
    const probs = Array.from({ length: 10 }, (_, i) => { const id = ids[i % ids.length]; return { skill: id, p: SK[id].gen() }; });
    runSet(panel, shuffle(probs), { title: '🔁 今日复习（混合练）', onEnd: () => route() });
  }
  run();
}

function viewParentM(main) {
  const rows = Object.values(SK).filter(s => s.unit).map(s => { const it = SRS.get('s:' + s.id) || {}; return h('tr', null, h('td', null, `${s.unit}. ${UNITM[s.unit] ? UNITM[s.unit].title : ''}`), h('td', null, s.name), h('td', null, ['还没练', '刚学会', '记住了', '很牢固'][skillLevel(s.id)]), h('td', null, it.ok || 0), h('td', null, it.bad || 0)); });
  main.append(h('section', { class: 'card panel' }, h('h2', { class: 'title-kai' }, '📈 本领进度（家长）'),
    h('p', { class: 'muted' }, '每次闯关后，正确率 80% 以上算"这次过关"。过关的本领隔 1、2、4、8……天再复习，不过关的很快会再出现。'),
    h('table', { class: 't' }, h('tr', null, ...['单元', '本领', '状态', '过关', '没过关'].map(x => h('th', null, x))), ...rows)));
}
document.addEventListener('DOMContentLoaded', () => { $('#logo').innerHTML = inkSVG() + '<span>数学岛</span>'; if (window.questChip) questChip(); addEventListener('hashchange', route); route(); });

/* 把本册的知识点清单交给小墨的大脑（找"盲区"：学到的单元里还没练过的知识点） */
/** 四到六年级页面：本年级上下册互相跳，再加去别的年级的入口 */
function gradeLinks() {
  const other = VOL === '上' ? '下' : '上';
  const sel = h('select', { class: 'btn ghost grade-sel', title: '换一本书', onchange: e => { if (e.target.value) location.href = e.target.value; } },
    h('option', { value: '' }, '换一本书…'), h('option', { value: '新版上册.html' }, '三年级上册'), h('option', { value: '下册.html' }, '三年级下册'),
    ...['四', '五', '六'].flatMap(g => ['上', '下'].map(v => h('option', { value: `${g}年级${v}册.html`, disabled: g === GRADE && v === VOL ? '' : null }, `${g}年级${v}册`))));
  return [h('a', { class: 'btn ghost', href: `${GRADE}年级${other}册.html` }, other === '下' ? '去下册 →' : '← 去上册'), sel];
}
addEventListener('DOMContentLoaded', () => { if (window.Brain && window.KP && (GRADE || !(!window.ED && VOL === '上' && localStorage.getItem('sx3s-v2')))) /* 用了新版课本以后，旧版页面不再改小墨的知识点清单 */ Brain.catalog(Object.entries(KP.units).flatMap(([u, a]) => a.map((k, i) => ({ id: `u${u}-${i}`, t: k.t, u: +u, sk: k.sk.filter(id => SK[id]), href: `#/u/${u}` })))); });
