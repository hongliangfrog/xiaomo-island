'use strict';
/* ============ 英语岛（PEP 三年级起点） ============ */
const VOL = window.VOL || '上';
const App = { cleanup: [] };
function onLeave(fn) { App.cleanup.push(fn); }
function go(hash) { location.hash = hash; }
const RECY = (window.ES ? ES.units : []).filter(U => String(U.u).startsWith('R')).map(U => ({ n: U.u, title: 'Recycle ' + U.u.slice(1), ico: '♻️', page: U.secs[0].shots[0].p, words: [], exprs: [], recycle: true }));
const EUN = Object.fromEntries(EU.units.concat(RECY).map(u => [String(u.n), u]));
const BOOKE = p => `../books/${window.EBOOK || `三年级${VOL}册/英语-PEP`}/index.html#p${p + (EU.offset || 5)}`;   // 外研社新版的复刻在 三年级上册新版/英语-外研
const uLabel = u => u.n === 'W' ? 'Welcome' : u.n === 'P' ? 'Plays' : u.recycle ? u.title : 'Unit ' + u.n;
const allWords = () => EU.units.flatMap(u => u.words.map(w => Object.assign({ u: u.n }, w)));
const pic = (w, size = 64) => w.num ? h('div', { class: 'e-num', style: { fontSize: size * .8 + 'px' } }, w.num) : h('div', { style: { fontSize: size + 'px', lineHeight: 1.1 } }, w.e || '🔤');
const wid = w => 'w:' + w.w;
function unitLevel(u) { const ws = u.words; return ws.length ? ws.reduce((a, w) => a + SRS.level(wid(w)), 0) / (ws.length * 3) : 0; }
function play(a) { Voice.play(a); }

function route() {
  App.cleanup.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } });
  Voice.stop();
  const p = location.hash.replace(/^#\/?/, '').split('/');
  const main = $('main'); main.innerHTML = '';
  try {
    if (p[0] === 'u' && EUN[p[1]]) viewUnitE(main, EUN[p[1]], p[2] || 'book', p[3]);
    else if (window.ROUTES && ROUTES[p[0]]) ROUTES[p[0]](main, p);
    else if (p[0] === 'review') viewReviewE(main);
    else if (p[0] === 'parent') viewParentE(main);
    else viewHomeE(main);
  } catch (e) { console.error(e); main.append(h('div', { class: 'card panel' }, '页面出错了：' + e.message)); }
  $('#star-count .n').textContent = Store.d.stars;
  const due = SRS.due().length, b = $('#due-badge'); b.textContent = due; b.classList.toggle('hide', !due);
  scrollTo({ top: 0 });
}

function viewHomeE(main) {
  main.append(h('section', { class: 'card m-hero e-hero' }, h('div', { style: { fontSize: '64px' } }, '🌍'),
    h('div', { class: 'grow' }, h('h1', null, 'English Island · 三年级' + VOL + '册' + (window.ED ? '（外研社 新版）' : '')), h('div', { class: 'muted' }, '课本每一页都能点、能听；课文对话会动起来，还能扮演角色配音；3D 小屋里摸一摸、找一找单词。' + (window.ED ? '每个活动还能听课本原声录音。' : ''))),
    VOL === '上' ? h('a', { class: 'btn ghost', href: window.ED ? 'index.html' : '外研上册.html', title: window.ED ? 'PEP 版三年级上册，当拓展' : '孩子现在用的外研社新版课本' }, window.ED ? 'PEP 上册（拓展）' : '外研社新版 →') : null,
    h('a', { class: 'btn ghost', href: VOL === '上' ? '下册.html' : '外研上册.html' }, VOL === '上' ? '去下册 →' : '← 去上册')));
  const due = SRS.due().length, known = Object.keys(Store.d.items).length;
  main.append(h('div', { class: 'home-grid', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' } },
    h('a', { class: 'card home-card', href: '#/review', style: { '--bg': '#FFE9D6' } }, h('div', { class: 'big-ico' }, '🔁'),
      h('div', null, h('h3', null, due ? `Review ${due} words` : '今天的复习完成啦'), h('p', null, '听一听、认一认、拼一拼，记得更牢'))),
    h('a', { class: 'card home-card', href: '#/u/' + (EU.units.find(u => unitLevel(u) < 1) || EU.units[0]).n, style: { '--bg': '#E3F4EC' } }, h('div', { class: 'big-ico' }, '🚀'),
      h('div', null, h('h3', null, "Let's go!"), h('p', null, '从还没学完的单元开始'))),
    h('a', { class: 'card home-card', href: '#/quest', style: { '--bg': '#E8E1FA' } }, h('div', { class: 'big-ico' }, '🗺️'),
      h('div', null, h('h3', null, '闯关模式'), h('p', null, '看动画、听音找气泡、点单词，闯关开宝箱换装备'))),
    h('a', { class: 'card home-card', href: '#/parent', style: { '--bg': '#FFF3C9' } }, h('div', { class: 'big-ico' }, '📈'),
      h('div', null, h('h3', null, '我的单词'), h('p', null, `已经学过 ${known} 个单词`)))));
  const grid = h('div', { class: 'm-grid' });
  for (const u of EU.units.concat(RECY).sort((a, b) => a.page - b.page)) {
    if (u.recycle) { grid.append(h('a', { class: 'card m-unit e-rcard', href: '#/u/' + u.n }, h('div', { class: 'thumb e-thumb' }, h('span', { class: 'num' }, u.title), h('div', { class: 'e-ico' }, '♻️')), h('div', { class: 'body' }, h('h3', { style: { fontFamily: 'var(--ui)' } }, u.title), h('div', { class: 'muted', style: { fontSize: '14px' } }, '复习前面三个单元：读、唱、玩、演')))); continue; }
    grid.append(h('a', { class: 'card m-unit', href: '#/u/' + u.n },
      h('div', { class: 'thumb e-thumb' }, h('span', { class: 'num' }, uLabel(u)), h('div', { class: 'e-ico' }, u.ico),
        h('div', { class: 'e-strip' }, ...u.words.slice(0, 6).map(w => w.num ? h('b', null, w.num) : h('span', null, w.e)))),
      h('div', { class: 'body' }, h('h3', { style: { fontFamily: 'var(--ui)' } }, u.title), meter(unitLevel(u)),
        h('div', { class: 'muted', style: { fontSize: '14px', marginTop: '6px' } }, `${u.words.length} 个单词 · ${u.exprs.length} 个句子`))));
  }
  main.append(grid, buddy('Hello! 学英语先多听。每天听一听、跟着说一说，不知不觉就会了！', { cls: 'big' }));
}
function meter(v) { return h('div', { class: 'meter' }, h('i', { style: { width: Math.round(v * 100) + '%' } })); }

const TABS = [['book', '📖', '课本 Book'], ['d3', '🧸', '3D 小屋'], ['words', '🖼️', 'Words 单词'], ['talk', '💬', 'Talk 句子'], ['abc', '🔤', 'Letters 字母'], ['spell', '🔡', "Let's spell 拼读"], ['games', '🎮', 'Games 游戏'], ['coach', '🤖', 'AI 陪练 Coach']];
function viewUnitE(main, u, tab, sub) {
  const tabs = TABS.filter(([k]) => (k !== 'abc' || u.letters) && (k !== 'spell' || u.spell) && (!u.recycle || k === 'book') && (k !== 'book' || typeof ESU !== 'undefined' && !!ESU[String(u.n)]) && (k !== 'd3' || window.TOY3D && TOY3D[(window.TOYK || VOL) + u.n]) && (k !== 'coach' || !!window.tabCoach));
  if (!tabs.some(([k]) => k === tab)) tab = tabs[0][0];
  main.append(h('section', { class: 'card les-hero' },
    h('div', { class: 'txt' }, h('span', { class: 'pill' }, uLabel(u)), h('h1', { style: { fontFamily: 'var(--ui)' } }, u.ico + ' ' + u.title, h('button', { class: 'icon-btn', onclick: () => play(u.a) }, '🔊')),
      h('div', { class: 'row' }, h('a', { class: 'btn ghost sm', href: BOOKE(u.page), target: '_blank' }, `📕 看课本 第${u.page}页`), h('a', { class: 'btn ghost sm', href: '#/' }, '← 回到英语岛'))),
    h('div', { class: 'pic e-pic' }, ...u.words.slice(0, 8).map(w => h('span', null, w.num || w.e)))));
  const bar = h('nav', { class: 'stations' }, ...tabs.map(([k, ico, name]) => h('button', { class: 'st' + (k === tab ? ' on' : ''), onclick: () => go(`#/u/${u.n}/${k}`) }, h('span', { class: 'ico' }, ico), name)));
  const panel = h('section', { class: 'card panel' });
  main.append(bar, panel);
  ({ book: tabBook, words: tabWords, talk: tabTalk, abc: tabLetters, spell: tabSpell, games: tabGames, d3: window.tab3D, coach: window.tabCoach }[tab] || tabWords)(panel, u, sub);
}

/* 把本册的学习内容清单交给小墨的大脑（找"盲区"） */
addEventListener('DOMContentLoaded', () => {
  if (!window.Brain || (!window.ED && VOL === '上' && localStorage.getItem('en3s-v2'))) return; /* 用了外研社新版以后，PEP 上册页面不再改小墨的清单 */ const L = [];
  for (const u of EU.units) {
    const n = u.n === 'W' ? 1 : u.n === 'P' ? 6 : +u.n, b = `#/u/${u.n}`, nm = uLabel(u); if (!n) continue;   // 外研版：预备单元算在第 1 单元，课本剧算在第 6 单元
    if (typeof ESU !== 'undefined' && ESU[String(u.n)]) L.push({ id: `u${u.n}-book`, t: `${nm} 课本`, u: n, href: b + '/book', alt: [`u/${u.n}`] });
    if (u.words && u.words.length) L.push({ id: `u${u.n}-words`, t: `${nm} 单词`, u: n, sk: u.words.map(w => 'w:' + w.w), href: b + '/words' });
    L.push({ id: `u${u.n}-talk`, t: `${nm} 句子`, u: n, href: b + '/talk' });
    if (u.letters) L.push({ id: `u${u.n}-abc`, t: `${nm} 字母`, u: n, href: b + '/abc' });
    if (u.spell) L.push({ id: `u${u.n}-spell`, t: `${nm} 拼读`, u: n, href: b + '/spell' });
  }
  Brain.catalog(L);
});
