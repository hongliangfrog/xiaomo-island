'use strict';
/* 下册：更多专题互动（复用 special.js / app.js 里的 sortGame、orderGame、choiceRun） */
const afterCard = (ico, t) => () => h('div', { class: 'q-card', style: { marginTop: '14px' } }, h('div', { class: 'q' }, ico, h('span', null, t)));

/* 第6课 陶罐和铁罐：这句话是谁说的？ */
SPECIAL[6] = { name: '谁说的', play: [{ ico: '🏺', name: '这句话是谁说的', desc: '读一读，分清陶罐和铁罐的话，体会它们的语气', run: (p, l, b, d) => sortGame(p, {
  title: '🏺 这句话是谁说的', sub: '先点一句话（会读给你听），再点说话的罐子。',
  intro: '一个骄傲，一个谦虚。听听它们说话的语气，就能分出来！',
  cats: [{ k: 't', name: '陶罐（谦虚）', ico: '🏺', color: '#C8774A', bg: '#F7E3CF' }, { k: 'i', name: '铁罐（骄傲）', ico: '🥫', color: '#6F7A86', bg: '#E8EDF3' }],
  items: [['你敢碰我吗，陶罐子！', 'i'], ['不敢，铁罐兄弟。', 't'], ['我就知道你不敢，懦弱的东西！', 'i'], ['我确实不敢碰你，但并不是懦弱。', 't'],
    ['住嘴！', 'i'], ['我们还是和睦相处吧，有什么可吵的呢！', 't'], ['和你在一起，我感到羞耻，你算什么东西！', 'i'], ['我的兄弟铁罐就在我旁边，请你们把它也掘出来吧', 't']]
    .map(([t, k]) => ({ t, k, say: () => sayPhrase(l, t) })),
  after: afterCard('💭', '许多年后，陶罐还在，铁罐却不见了。你从这个故事里明白了什么？分角色和爸爸妈妈读一读。') }, b, d, l) }] };

/* 第10课 纸的发明：文字写在哪里？ */
SPECIAL[10] = { name: '纸的发明', play: [
  { ico: '📜', name: '文字写在哪里', desc: '从龟甲到蔡伦纸，按时间排一排', run: (p, l, b, d) => orderGame(p, l, { p: -1, items: ['🐢 刻在龟甲和兽骨上', '🔔 铸刻在青铜器上', '🎋 写在竹片和木片上', '🧣 写在蚕丝织成的帛上', '🌾 西汉：用麻造纸', '📄 东汉：蔡伦改进造纸术'] }, b,
    () => { d(); p.append(h('div', { class: 'narr', style: { marginTop: '12px' } }, '竹片太笨重，帛太贵，麻纸太粗糙……蔡伦的纸又轻便、又便宜，所以一直传了下来。')); sayPhrase(l, '既轻便又好用的纸'); }, { title: '📜 文字写在哪里' }) },
  { ico: '🧪', name: '蔡伦造纸三步', desc: '蔡伦是怎样造纸的？', run: (p, l, b, d) => orderGame(p, l, { p: -1, items: ['✂️ 把树皮、麻头、破布等剪碎或切断', '💧 浸在水里捣烂成浆', '☀️ 把浆捞出来晒干'] }, b, () => { d(); sayPhrase(l, '他把树皮、麻头、破布等原料剪碎或切断'); }, { title: '🧪 蔡伦造纸三步' }) }] };

/* 第14课 蜜蜂：法布尔的实验 */
SPECIAL[14] = { name: '蜜蜂实验', play: [{ ico: '🐝', name: '法布尔的实验', desc: '实验是怎么做的？排一排，再回答问题', run: (p, l, b, d) => orderGame(p, l, { p: -1, items: ['🐝 捉了一些蜜蜂，放在纸袋里', '🚶 带着蜜蜂走了四公里路', '⚪ 在蜜蜂身上做白色记号，放出来', '🕑 两点四十分，两只蜜蜂飞回蜂窝', '🌇 傍晚，又飞回来三只', '🔎 第二天，发现十五只有记号的蜜蜂'] }, b,
  () => { d(); setTimeout(() => choiceRun(p, [
    { prompt: x => x.append('一共放出了多少只蜜蜂？'), opts: shuffle(['二十只左右', '十五只', '两只']), ans: '二十只左右', onRight: () => sayPhrase(l, '二十只左右的蜜蜂') },
    { prompt: x => x.append('至少有几只蜜蜂准确地回到了家？'), opts: shuffle(['十五只', '五只', '二十只']), ans: '十五只', onRight: () => sayPhrase(l, '至少有十五只没有迷失方向') },
    { prompt: x => x.append('作者认为蜜蜂靠什么回家？'), opts: shuffle(['一种无法解释的本能', '超常的记忆力', '风把它们吹回来']), ans: '一种无法解释的本能', onRight: () => sayPhrase(l, '而是一种我无法解释的本能') }],
  { title: '🐝 实验结果', back: b, done: d }), 1500); }, { title: '🐝 法布尔的实验' }) }] };

/* 第20课 肥皂泡：照着课文吹一个 */
function bubbleBlow(panel, l, back, done) {
  gameHead(panel, '🫧 吹肥皂泡', back, '照着课文的方法做：先调肥皂水，再按住吹泡，松手让它飞，点扇子送它飞高。');
  const steps = [['🧼', '把碎肥皂放在小木碗里，加上点儿水', '把用剩的碎肥皂放在一只小木碗里'], ['🥄', '和弄和弄，使它溶化', '和弄和弄，使它溶化'], ['🪈', '用竹笔套管蘸上黏稠的肥皂水', '蘸上那黏稠的肥皂水']];
  let si = 0, blowing = null, flown = 0, split = 0;
  const stage = h('div', { class: 'sp-stage soap-stage' }, h('div', { class: 'soap-pipe' }));
  const narr = h('div', { class: 'narr' });
  const stepBox = h('div', { class: 'row' });
  const fan = h('button', { class: 'btn ghost', disabled: true, onclick: () => fanIt() }, '🪭 扇一扇');
  panel.append(stepBox, stage, h('div', { class: 'row', style: { marginTop: '10px' } }, h('span', { class: 'muted' }, '在画面里按住鼠标（或手指）吹泡泡，松开它就飘起来'), h('span', { class: 'grow' }), fan), narr);
  const showStep = () => {
    stepBox.innerHTML = '';
    if (si < steps.length) { const [ico, t, ph] = steps[si]; stepBox.append(h('button', { class: 'btn', onclick: () => { Sfx.pop(); narr.textContent = t + '。'; sayPhrase(l, ph); si++; showStep(); } }, `${ico} 第${si + 1}步：${t}`)); }
    else { stepBox.append(h('span', { class: 'pill' }, '✓ 肥皂水准备好了，开始吹吧！')); stage.classList.add('ready'); }
  };
  const newBubble = () => { const b = h('i', { class: 'soap' }); stage.append(b); return { el: b, r: 8 }; };
  stage.onpointerdown = e => {
    if (si < steps.length) { toast('先按顺序准备好肥皂水'); return; }
    blowing = newBubble(); stage.setPointerCapture(e.pointerId);
    const grow = () => { if (!blowing) return; blowing.r = Math.min(70, blowing.r + 1.2); blowing.el.style.setProperty('--r', blowing.r + 'px'); if (blowing.r >= 70) { pop(blowing.el); blowing = null; narr.textContent = '吹得太大了，它颤巍巍的……无声地散裂了！'; Sfx.pop(); return; } requestAnimationFrame(grow); };
    grow(); Sfx.whoosh();
  };
  stage.onpointerup = () => {
    if (!blowing) return; const b = blowing; blowing = null;
    if (b.r < 22) { pop(b.el); narr.textContent = '太小了，再吹大一点，像网球那么大。'; return; }
    b.el.classList.add('fly'); b.el.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px'); flown++; fan.disabled = false;
    narr.textContent = '吹成一个轻圆的网球大小的泡儿，再轻轻地一提，软悠悠地在空中飘游。'; if (flown === 1) sayPhrase(l, '吹成一个轻圆的网球大小的泡儿');
    setTimeout(() => b.el.remove(), 6000);
  };
  function pop(el) { el.classList.add('popped'); setTimeout(() => el.remove(), 400); }
  function fanIt() {
    const bs = $$('.soap.fly', stage); if (!bs.length) { toast('先吹一个泡泡飞起来'); return; }
    Sfx.whoosh(); bs.forEach(b => { b.classList.add('high'); if (Math.random() < .5) { for (let i = 0; i < 2; i++) { const c = h('i', { class: 'soap fly high small', style: { left: b.offsetLeft + 'px', top: b.offsetTop + 'px' } }); c.style.setProperty('--r', '20px'); c.style.setProperty('--dx', (i ? 120 : -120) + 'px'); stage.append(c); setTimeout(() => c.remove(), 5000); } split++; } });
    narr.textContent = split ? '扇得好，一个大球分裂成两三个玲珑娇软的小球，四散分飞！' : '用扇子在下面轻轻地扇送，有时能飞得很高很高。';
    if (split && !panel.dataset.ok) { panel.dataset.ok = 1; sayPhrase(l, '一个大球会分裂成两三个玲珑娇软的小球'); done(); }
  }
  showStep(); narr.textContent = '下雨的时节，母亲总教我们在廊子上吹肥皂泡……';
}
SPECIAL[20] = { name: '吹肥皂泡', play: [{ ico: '🫧', name: '吹肥皂泡', desc: '按课文的方法调肥皂水、吹泡、扇送', run: bubbleBlow }] };

/* 第25课 慢性子裁缝和急性子顾客 */
SPECIAL[25] = { name: '急性子和慢性子', play: [
  { ico: '🧥', name: '顾客改了几次主意', desc: '按天数排一排，看看急性子顾客有多急', run: (p, l, b, d) => orderGame(p, l, { p: -1, items: ['🧥 第一天：做一件棉袄，明年冬天穿', '🍂 第二天：不做棉袄了，改成夹袄，今年秋天穿', '👕 第三天：剪掉袖子，改成夏天的短袖衬衫', '🤭 第四天：裁缝说——布还在柜子里，还没开始裁呢！'] }, b,
    () => { d(); p.append(h('div', { class: 'narr', style: { marginTop: '12px' } }, '“您可别忘了，我是个慢性子裁缝啊。”')); sayPhrase(l, '我是个慢性子裁缝啊'); }, { title: '🧥 顾客改了几次主意' }) },
  { ico: '🐢', name: '谁是急性子', desc: '这些表现，是急性子还是慢性子？', run: (p, l, b, d) => sortGame(p, {
    title: '🐢🐇 急性子还是慢性子', sub: '先点一张卡片，再点对应的人。',
    cats: [{ k: 'j', name: '急性子顾客', ico: '🐇', color: '#E05A47', bg: '#FBE6E1' }, { k: 'm', name: '慢性子裁缝', ico: '🐢', color: '#2FA58A', bg: '#E3F4EC' }],
    items: [['已经跑了三家裁缝店', 'j'], ['第二天又跑到店里改主意', 'j'], ['实在等不及了', 'j'], ['等到明年冬天，时间太长啦', 'j'], ['不慌不忙地说话', 'm'], ['布还在柜子里搁着', 'm'], ['还没开始裁料呢', 'm'], ['笑着问他', 'm']]
      .map(([t, k]) => ({ t, k })), after: afterCard('🎭', '和家里人分角色演一演：一个急急忙忙，一个慢条斯理。') }, b, d, l) }] };
