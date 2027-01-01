'use strict';
/* 下册：单元名称和专题互动（special.js 里的通用模块在这里复用） */
window.UNIT_NAME = { 1: '春光明媚', 2: '寓言故事', 3: '传统文化', 4: '观察实验', 5: '奇妙想象', 6: '童年趣事', 7: '奇妙世界', 8: '有趣故事' };
window.UNIT_ICO = { 1: '🌸', 2: '🐇', 3: '🏮', 4: '🐝', 5: '🌳', 6: '🫧', 7: '🌅', 8: '🎩' };
for (const k of Object.keys(SPECIAL)) delete SPECIAL[k];

SPECIAL[1] = { name: '诗画卷', read: poemReader };
SPECIAL[9] = { name: '诗画卷', read: poemReader };
SPECIAL[18] = { name: '诗画卷', read: poemReader };

/* 第5课 守株待兔：文言小翻译官（复用司马光的玩法，换数据） */
function classicGame(panel, l, back, done, cfg) {
  const keep = [SIMA.slice(), SIMA_PAUSE];
  SIMA.splice(0, SIMA.length, ...cfg.pairs);
  try { window.SIMA_PAUSE_OVERRIDE = cfg.pause; simaGame(panel, l, back, done); } finally { SIMA.splice(0, SIMA.length, ...keep[0]); }
}
SPECIAL[5] = { name: '文言小翻译官', play: [{ ico: '🐇', name: '文言小翻译官', desc: '读出停顿，把古文和白话连起来', run: (p, l, b, d) => classicGame(p, l, b, d, {
  pause: '宋人/有耕者。田中/有株。兔走/触株，折颈/而死。因/释其耒/而守株，冀/复得兔。兔/不可复得，而身/为宋国笑。',
  pairs: [['宋人有耕者', '宋国有个种田的人'], ['田中有株', '他的田里有一个树桩'], ['兔走触株，折颈而死', '一只兔子跑过来撞到树桩上，折断脖子死了'],
    ['因释其耒而守株', '于是他放下农具，守在树桩旁边'], ['冀复得兔', '希望再捡到撞死的兔子'], ['兔不可复得，而身为宋国笑', '兔子不可能再得到，他自己却被宋国人笑话']] }) }] };

/* 第13课 花钟：转动时钟，看哪种花开了 */
const FLOWERS = [
  [4, '牵牛花', '🌺', '凌晨四点，牵牛花吹起了紫色的小喇叭'], [5, '蔷薇', '🌹', '五点左右，艳丽的蔷薇绽开了笑脸'], [7, '睡莲', '🪷', '七点，睡莲从梦中醒来'],
  [12, '午时花', '🌼', '中午十二点左右，午时花开花了'], [15, '万寿菊', '🏵️', '下午三点，万寿菊欣然怒放'], [17, '紫茉莉', '💮', '下午五点，紫茉莉苏醒过来'],
  [19, '月光花', '🤍', '月光花在七点左右舒展开自己的花瓣'], [20, '夜来香', '🌸', '夜来香在晚上八点开花'], [21, '昙花', '🌙', '昙花却在九点左右含笑一现'],
];
function flowerClock(panel, l, back, done) {
  gameHead(panel, '🕰️ 花钟', back, '拖动时间，看看几点钟哪种花开了。再考考你：这种花几点开？');
  const range = h('input', { type: 'range', min: 0, max: 23, value: 4, class: 'time-range' });
  const face = h('div', { class: 'fc-face' });
  const narr = h('div', { class: 'narr' });
  FLOWERS.forEach(([hr, name, ico], i) => {
    const a = (hr % 12) / 12 * Math.PI * 2 - Math.PI / 2, r = 42;
    face.append(h('div', { class: 'fc-f', 'data-h': hr, style: { left: 50 + r * Math.cos(a) + '%', top: 50 + r * Math.sin(a) + '%' } }, h('span', null, ico), h('small', null, name)));
  });
  const hand = h('div', { class: 'fc-hand' }); face.append(hand, h('div', { class: 'fc-dot' }));
  const label = h('div', { class: 'time-label' });
  panel.append(h('div', { class: 'fc-wrap' }, face, h('div', { class: 'grow' }, h('div', { class: 'row' }, '🌙', h('div', { class: 'grow' }, range), '🌙', label), narr,
    h('button', { class: 'btn', onclick: () => flowerQuiz(panel, l, back, done) }, '考考我：几点开花？'))));
  let last = -1;
  function upd() {
    const hr = +range.value; label.textContent = (hr < 12 ? '上午 ' : '下午 ') + hr + ':00';
    hand.style.transform = `rotate(${(hr % 12) / 12 * 360}deg)`;
    $$('.fc-f', face).forEach(f => f.classList.toggle('open', +f.dataset.h === hr));
    const fl = FLOWERS.find(f => f[0] === hr);
    if (fl && hr !== last) { last = hr; narr.innerHTML = ''; narr.append(fl[2] + ' ', fl[3], '。'); sayPhrase(l, fl[3]); Sfx.pop(); }
    else if (!fl) { narr.innerHTML = ''; narr.append(`${hr} 点，没有花开。再转一转！`); }
  }
  range.oninput = upd; upd();
}
function flowerQuiz(panel, l, back, done) {
  const qs = shuffle(FLOWERS).slice(0, 6).map(([hr, name, ico, s]) => ({
    opts: shuffle([hr, ...pick(FLOWERS.map(f => f[0]).filter(x => x !== hr), 3)]).map(x => x + ' 点'), ans: hr + ' 点',
    prompt: box => box.append(h('div', { style: { fontSize: '80px' } }, ico), `${name}大约几点开花？`),
    onRight: () => sayPhrase(l, s) }));
  choiceRun(panel, qs, { title: '🕰️ 花钟小测验', back: () => flowerClock(panel, l, back, done), done });
}
SPECIAL[13] = { name: '花钟', play: [{ ico: '🕰️', name: '花钟', desc: '转动时钟，看看不同的花几点开放', run: flowerClock }] };

/* 第23课 海底世界：用听音器听海底动物"窃窃私语" */
Object.assign(Nature, {
  _play: Nature.play,
  play(kind, sec = 3) {
    const R = Math.random;
    if (kind === 'bee') { this.stop(); this.out(); this.blip(0, 220, 230, sec, 'sawtooth', .05); this.blip(0, 223, 215, sec, 'sawtooth', .04); return sleep(sec * 1000); }
    if (kind === 'chirp') { this.stop(); this.out(); for (let i = 0; i < sec * 4; i++) this.blip(i / 4 + R() * .05, 3200, 4200, .06, 'sine', .14); return sleep(sec * 1000); }
    if (kind === 'woof') { this.stop(); this.out(); for (let k = 0; k < 4; k++) { this.blip(k * .6, 520, 260, .18, 'sawtooth', .12); Sfx.noise(.15, { f: 900, q: 1, vol: .15, t0: k * .6 }); } return sleep(sec * 1000); }
    if (kind === 'snore') { this.stop(); this.out(); for (let k = 0; k < 2; k++) this.bed(1.4, { f: 220 + k * 30, q: 4, vol: .4, lfo: 18, lfoDepth: 80 }); return sleep(sec * 1000); }
    return this._play(kind, sec);
  }
});
SPECIAL[23] = { name: '海底听音器', play: [{ ico: '🎧', name: '海底听音器', desc: '海底的动物在"窃窃私语"，你能听出像什么吗？', run: (p, l, b, d) => soundBoard(p, l, b, d, {
  title: '🎧 海底听音器', sub: '海底是一个声音的世界。戴上听音器听一听！', ask: 'name', askText: '海底的声音，听起来像什么？',
  sounds: [
    { ico: '🐝', name: '像蜜蜂', word: '嗡嗡', kind: 'bee', color: '#F2B135', phrase: '有的像蜜蜂一样嗡嗡' },
    { ico: '🐦', name: '像小鸟', word: '啾啾', kind: 'chirp', color: '#8FD3A8', phrase: '有的像小鸟一样啾啾' },
    { ico: '🐶', name: '像小狗', word: '汪汪', kind: 'woof', color: '#E98F8F', phrase: '有的像小狗一样汪汪' },
    { ico: '😴', name: '像打鼾', word: '呼——呼——', kind: 'snore', color: '#9CC9F0', phrase: '还有的好像在打鼾' },
  ] }) }] };

/* 第24课 火烧云：天空变颜色、变形状 */
const SKY = [['红彤彤', '#F0503C', '#FF9A5A'], ['金灿灿', '#F2B135', '#FFE07A'], ['半紫半黄', '#8E5BC8', '#F5C84C'], ['半灰半百合色', '#9AA0A8', '#F4EEE3'],
  ['葡萄灰', '#6B5B7A', '#A898B6'], ['梨黄', '#E8D36A', '#F7EEB4'], ['茄子紫', '#5B2A6E', '#9A5BB0']];
function fireCloud(panel, l, back, done) {
  gameHead(panel, '🌅 变来变去的火烧云', back, '点颜色，让天空变一变；再点动物，看看云会变成什么。');
  const sky = h('div', { class: 'sp-stage fc-sky' }, h('div', { class: 'fc-cloud' }, '☁️'), h('div', { class: 'fc-shape' }));
  const narr = h('div', { class: 'narr' }, '晚饭过后，火烧云上来了……');
  const used = new Set();
  const cols = h('div', { class: 'chips', style: { gap: '10px', margin: '12px 0' } }, ...SKY.map(([n, a, b2]) => h('button', { class: 'chip', style: { border: 0, cursor: 'pointer', fontSize: '19px', background: `linear-gradient(90deg,${a},${b2})`, color: '#fff', textShadow: '0 1px 2px #0006' },
    onclick: () => { sky.style.background = `linear-gradient(180deg,${a},${b2} 70%,#3a2a3a)`; narr.innerHTML = ''; narr.append('一会儿', h('em', null, n), '的……'); sayPhrase(l, n); used.add(n); check(); } }, n)));
  const SH = [['🐎', '一匹马', '天空出现一匹马'], ['🐕', '一条大狗', '忽然又来了一条大狗'], ['🦁', '一头大狮子', '又来了一头大狮子']];
  const shapes = h('div', { class: 'chips', style: { gap: '10px' } }, ...SH.map(([e, n, s]) => h('button', { class: 'word-chip', onclick: () => { const el = $('.fc-shape', sky); el.textContent = e; el.classList.remove('morph'); void el.offsetWidth; el.classList.add('morph'); narr.innerHTML = ''; narr.append(s, '……'); sayPhrase(l, s); used.add(n); check(); } }, e + ' ' + n)));
  panel.append(sky, cols, shapes, narr);
  function check() { if (used.size >= 6 && !panel.dataset.ok) { panel.dataset.ok = 1; done(); toast('天空的颜色和形状变得真快！'); } }
}
SPECIAL[24] = { name: '火烧云', play: [{ ico: '🌅', name: '变来变去的火烧云', desc: '让天空变颜色、变形状，读一读课文怎么写', run: fireCloud }] };

/* 第22课 我们奇妙的世界：天空的珍藏和大地的珍藏 */
SPECIAL[22] = { name: '世界的珍藏', play: [{ ico: '🗺️', name: '天空和大地的珍藏', desc: '这些奇妙的东西，属于天空还是大地？', run: (p, l, b, d) => sortGame(p, {
  title: '🗺️ 天空和大地的珍藏', sub: '先点卡片，再点它属于的珍藏。',
  cats: [{ k: 's', name: '天空的珍藏', ico: '🌤️', color: '#4F9BD8', bg: '#E1EFFA' }, { k: 'e', name: '大地的珍藏', ico: '🌍', color: '#7CC36E', bg: '#E3F2E2' }],
  items: [['太阳升起', 's'], ['云彩飞行', 's'], ['雨点降落', 's'], ['落日的余晖', 's'], ['群星闪烁', 's'], ['一粒种子', 'e'], ['颜色诱人的水果', 'e'], ['大树的绿荫', 'e'], ['鸟儿衔泥', 'e'], ['房檐上的冰柱', 'e']].map(([t, k]) => ({ t, k })) }, b, d, l) }] };
