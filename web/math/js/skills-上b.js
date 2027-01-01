'use strict';
/* 三年级上册 第 3～9 单元 */
/* 3 测量 */
skill('ruler', 3, '用尺子量长度', () => {
  const mm = ri(15, 95);
  return mm % 10 ? { pic: rulerSVG(mm, 10), q: `橙色的笔长 ⟦⟧ 厘米 ⟦⟧ 毫米，也就是 ⟦⟧ 毫米。`, a: [Math.floor(mm / 10), mm % 10, mm], explain: `从 0 刻度量起，笔尖过了 ${Math.floor(mm / 10)} 厘米，又多 ${mm % 10} 小格，每小格 1 毫米。1 厘米 = 10 毫米，所以一共 ${mm} 毫米。` } :
    { pic: rulerSVG(mm, 10), q: `橙色的笔长 ⟦⟧ 厘米。`, a: mm / 10, explain: `从 0 刻度量到 ${mm / 10}，就是 ${mm / 10} 厘米。` };
});
const UNIT_ITEMS2 = [['一支铅笔长约 18', '厘米', 'L'], ['一枚 1 元硬币厚约 2', '毫米', 'L'], ['教室的门高约 2', '米', 'L'], ['一块橡皮长约 4', '厘米', 'L'], ['北京到天津大约 120', '千米', 'L'],
  ['一拃（张开手）长约 1', '分米', 'L'], ['一张课桌高约 7', '分米', 'L'], ['一辆汽车每小时行驶 80', '千米', 'L'], ['一头大象约重 5', '吨', 'M'], ['一个鸡蛋约重 50', '克', 'M'],
  ['一袋大米重 10', '千克', 'M'], ['一辆卡车能装货物 8', '吨', 'M'], ['一个苹果约重 200', '克', 'M'], ['三年级同学的体重约 30', '千克', 'M']];
skill('unitpick', 3, '选合适的单位', () => {
  const [t, a, k] = rc(UNIT_ITEMS2);
  const all = k === 'L' ? ['毫米', '厘米', '分米', '米', '千米'] : ['克', '千克', '吨'];
  return { type: 'choice', q: `${t} <span class="ans-box">？</span>`, a, opts: k === 'L' ? opts4(a, all) : all, explain: `想一想实际有多长（多重）：${t}${a}最合适。` };
});
skill('lenconv', 3, '长度和质量单位换算', () => {
  const a = ri(2, 9);
  return rc([{ q: `${a}厘米 = ⟦⟧毫米`, a: a * 10, explain: '1厘米=10毫米。' }, { q: `${a}分米 = ⟦⟧厘米`, a: a * 10, explain: '1分米=10厘米。' }, { q: `${a}米 = ⟦⟧分米`, a: a * 10, explain: '1米=10分米。' },
    { q: `${a}米 = ⟦⟧厘米`, a: a * 100, explain: '1米=100厘米。' }, { q: `${a}千米 = ⟦⟧米`, a: a * 1000, explain: '1千米=1000米。' }, { q: `${a * 10}毫米 = ⟦⟧厘米`, a, explain: '10毫米是1厘米。' },
    { q: `${a}吨 = ⟦⟧千克`, a: a * 1000, explain: '1吨=1000千克。' }, { q: `${a}000千克 = ⟦⟧吨`, a, explain: '1000千克=1吨。' }, { q: `1米${a}厘米 = ⟦⟧厘米`, a: 100 + a, explain: `1米=100厘米，100+${a}=${100 + a}。` }]);
});
lab(3, '📏', '尺子放大镜', '拖动滑块改变铅笔长度，看看怎么读', el => {
  const r = h('input', { type: 'range', min: 5, max: 115, value: 43, style: { width: '100%' } }), pic = h('div', { style: { overflowX: 'auto' } }), read = h('div', { class: 'big-num' }), sub = h('div', { class: 'muted' });
  const draw = () => { const mm = +r.value; pic.innerHTML = rulerSVG(mm, 12); read.textContent = `${Math.floor(mm / 10)} 厘米 ${mm % 10} 毫米`; sub.textContent = `= ${mm} 毫米。尺子上 1 大格是 1 厘米，1 小格是 1 毫米，10 小格正好 1 厘米。`; };
  r.oninput = draw; el.append(pic, r, read, sub); draw();
});

/* 4 万以内的加法和减法（二） */
skill('colAdd', 4, '三位数加法竖式', () => { const a = ri(125, 689), b = ri(117, 999 - a); return { type: 'col', col: { top: a, bot: b, op: '+', res: a + b }, q: '用竖式计算', explain: colExplain(a, b, '+') }; });
skill('colSub', 4, '三位数减法竖式', () => { const a = ri(302, 980), b = ri(108, a - 50); return { type: 'col', col: { top: a, bot: b, op: '-', res: a - b }, q: '用竖式计算', explain: colExplain(a, b, '-') }; });
skill('wordAdd', 4, '加减法解决问题', () => {
  const a = ri(230, 560), b = ri(120, 390);
  return rc([{ q: `图书角有故事书 ${a} 本，科技书比故事书多 ${b} 本。科技书有 ⟦⟧ 本。`, a: a + b, ex: { mode: 'more', a, b }, explain: `求"比 ${a} 多 ${b}"是多少，用加法：${a}+${b}=${a + b}。` },
    { q: `一套书 ${a + b} 元，妈妈先付了 ${a} 元，还要付 ⟦⟧ 元。`, a: b, ex: { mode: 'rest', a, b, u: '元' }, explain: `从总数里去掉已经付的，用减法：${a + b}−${a}=${b}。` }]);
});
