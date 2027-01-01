'use strict';
/* ============ 三年级下册：本领（出题器）和实验室 ============ */
const opts4 = (ans, cands) => shuffle(uniq([ans, ...shuffle(cands.filter(c => String(c) !== String(ans)))]).slice(0, 4));
const DIRS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];

/* 1 位置与方向（一） */
skill('dirOpp', 1, '相对的方向', () => { const i = ri(0, 7), a = DIRS[(i + 4) % 8]; return { type: 'choice', q: `${DIRS[i]}的对面是哪个方向？`, a, opts: opts4(a, DIRS), explain: `东和西相对，南和北相对；东北和西南相对，东南和西北相对。` }; });
skill('dirTurn', 1, '辨认左右前后', () => {
  const f = ri(0, 3) * 2, side = rc(['左边', '右边', '后面']), d = { '左边': 6, '右边': 2, '后面': 4 }[side], a = DIRS[(f + d) % 8];
  return { type: 'choice', q: `小明面向${DIRS[f]}站着，他的${side}是哪个方向？`, a, opts: opts4(a, ['东', '南', '西', '北']), explain: `面向北时，右边是东，左边是西，后面是南。转过身来，方向跟着一起转。` };
});
const PLACES = ['🏫 学校', '📚 图书馆', '🏥 医院', '🏞️ 公园', '🛒 超市', '🏦 银行', '🏟️ 体育馆', '🏠 小明家', '🚉 车站'];
function mapGrid(center, around) {
  let s = '<div style="display:grid;grid-template-columns:repeat(3,96px);gap:6px;justify-content:center;font-size:17px">';
  const pos = { '西北': 0, '北': 1, '东北': 2, '西': 3, '东': 5, '西南': 6, '南': 7, '东南': 8 };
  for (let i = 0; i < 9; i++) { const k = Object.keys(pos).find(x => pos[x] === i); const p = i === 4 ? center : k ? around[k] : ''; s += `<div style="height:80px;border-radius:14px;background:${i === 4 ? '#FFF3C9' : '#fff'};display:grid;place-items:center;box-shadow:0 2px 6px #0001">${p || ''}</div>`; }
  return s + '</div><div class="muted" style="font-size:15px">地图：上北 下南 左西 右东</div>';
}
skill('mapDir', 1, '看地图说方向', () => {
  const pl = shuffle(PLACES), center = pl[0], around = {}; shuffle(DIRS).slice(0, 5).forEach((d, i) => around[d] = pl[i + 1]);
  const [d, p] = rc(Object.entries(around));
  return { type: 'choice', pic: mapGrid(center, around), q: `${p.slice(3)}在${center.slice(3)}的哪个方向？`, a: d, opts: opts4(d, DIRS), explain: `以${center.slice(3)}为中心看：上面是北，右面是东。${p.slice(3)}在${d}面。` };
});
lab(1, '🧭', '我是小导游', '点地图上的地方，说说它在学校的哪个方向', el => {
  const around = {}; shuffle(PLACES.slice(1)).forEach((p, i) => around[DIRS[i]] = p);
  const box = h('div', { html: mapGrid(PLACES[0], around) }), say = h('div', { class: 'narr' }, '点一点地图上的地方。');
  $$('div[style*="height:80px"]', box).forEach((c, i) => c.onclick = () => { const pos = ['西北', '北', '东北', '西', null, '东', '西南', '南', '东南'][i]; if (!pos) return; Sfx.tap(); say.textContent = `${around[pos].slice(3)}在学校的${pos}面。`; });
  el.append(h('div', { class: 'lab-row' }, box, h('div', { class: 'grow', style: { fontSize: '20px' } }, say,
    h('p', null, '🌅 早晨太阳在东方；面向东方时，后面是西，左面是北，右面是南。'), h('p', null, '东北、东南、西北、西南：先说东西，再说南北。'))));
});

/* 2 除数是一位数的除法 */
skill('divOral', 2, '口算除法', () => rc([
  (() => { const b = ri(2, 9), q = ri(2, 9) * 10; return { q: `${b * q} ÷ ${b} = ⟦⟧`, a: q, explain: `${b * q / 10} 个十除以 ${b} 是 ${q / 10} 个十，就是 ${q}。` }; })(),
  (() => { const b = ri(2, 4), q = ri(2, 3) * 100; return { q: `${b * q} ÷ ${b} = ⟦⟧`, a: q, explain: `${b * q / 100} 个百除以 ${b} 是 ${q / 100} 个百，就是 ${q}。` }; })(),
  (() => { const b = ri(2, 4), q = ri(11, 23); return b * q < 100 ? { q: `${b * q} ÷ ${b} = ⟦⟧`, a: q, explain: `把 ${b * q} 分成 ${b * (q - q % 10)} 和 ${b * (q % 10)}，分别除以 ${b} 得 ${q - q % 10} 和 ${q % 10}，合起来 ${q}。` } : { q: `${b * 12} ÷ ${b} = ⟦⟧`, a: 12, explain: '' }; })()]));
skill('longDiv', 2, '笔算除法', () => {
  const b = ri(2, 9), q = ri(Math.ceil(100 / b), Math.floor(999 / b)), r = Math.random() < .5 ? 0 : ri(1, b - 1), a = b * q + r;
  return r ? { q: `${a} ÷ ${b} = ⟦⟧ …… ⟦⟧`, a: [q, r], explain: `${b}×${q}=${b * q}，${a}−${b * q}=${r}，余数 ${r} 比除数 ${b} 小。验算：${q}×${b}+${r}=${a}。` } :
    { q: `${a} ÷ ${b} = ⟦⟧`, a: q, explain: `从最高位除起：先看百位够不够除，不够就看前两位。验算：${q}×${b}=${a}。` };
});
skill('divWord', 2, '除法解决问题', () => {
  const b = ri(3, 8), q = ri(12, 48), r = ri(1, b - 1);
  return rc([{ q: `${b * q} 本书平均放在 ${b} 个书架上，每个书架放 ⟦⟧ 本。`, a: q, explain: `平均分用除法：${b * q}÷${b}=${q}（本）。` },
    { q: `有 ${b * q + r} 个苹果，每 ${b} 个装一袋，可以装满 ⟦⟧ 袋，还剩 ⟦⟧ 个。`, a: [q, r], explain: `${b * q + r}÷${b}=${q}……${r}。` }]);
});
lab(2, '🍬', '分糖果', '把糖果一个一个平均分给小朋友，看看有没有剩下', el => {
  const N = h('input', { type: 'range', min: 6, max: 48, value: 23 }), K = h('input', { type: 'range', min: 2, max: 6, value: 4 });
  const plates = h('div', { style: { display: 'flex', gap: '14px', flexWrap: 'wrap' } }), left = h('div', { style: { fontSize: '26px', minHeight: '40px' } }), say = h('div', { class: 'big-num', style: { fontSize: '30px' } });
  let t = null;
  const run = () => {
    clearInterval(t); const n = +N.value, k = +K.value; plates.innerHTML = ''; const ps = Array.from({ length: k }, (_, i) => { const p = h('div', { class: 'card', style: { padding: '10px', minWidth: '120px', minHeight: '90px' } }, h('div', { style: { fontSize: '30px' } }, ['🧒', '👧', '👦', '🧒🏻', '👧🏽', '👦🏼'][i])); plates.append(p); return p; });
    let given = 0; left.textContent = '🍬'.repeat(n); say.textContent = '';
    t = setInterval(() => {
      if (n - given < k) { clearInterval(t); say.textContent = `${n} ÷ ${k} = ${Math.floor(n / k)}` + (n % k ? ` …… ${n % k}` : '') + (n % k ? `（剩下 ${n % k} 个，不够每人再分一个）` : '（正好分完）'); Sfx.star(); return; }
      for (let i = 0; i < k; i++) ps[i].append(h('span', { class: 'new' }, '🍬'));
      given += k; left.textContent = '🍬'.repeat(n - given); Sfx.tap();
    }, 600);
  };
  el.append(h('div', { class: 'row' }, '糖果', N, '小朋友', K, h('button', { class: 'btn', onclick: run }, '开始分')), left, plates, say);
  onLeave(() => clearInterval(t));
});

/* 3 复式统计表 */
skill('table', 3, '读复式统计表', () => {
  const acts = shuffle(['跳绳', '踢毽子', '拍球', '跑步']).slice(0, 3), cls = ['三(1)班', '三(2)班'];
  const v = cls.map(() => acts.map(() => ri(5, 18)));
  let s = '<table class="t" style="max-width:460px;margin:auto;font-size:20px;background:#fff"><tr><th>班级＼项目</th>' + acts.map(a => `<th>${a}</th>`).join('') + '</tr>';
  cls.forEach((c, i) => s += `<tr><td>${c}</td>${v[i].map(x => `<td>${x}</td>`).join('')}</tr>`);
  s += '</table>';
  const j = ri(0, 2), i = ri(0, 1);
  return rc([{ pic: s, q: `${cls[i]}喜欢${acts[j]}的有 ⟦⟧ 人。`, a: v[i][j], explain: `先找到"${cls[i]}"那一行，再找"${acts[j]}"那一列，交叉的格子就是答案。` },
    { pic: s, q: `两个班喜欢${acts[j]}的一共有 ⟦⟧ 人。`, a: v[0][j] + v[1][j], explain: `把"${acts[j]}"这一列的两个数加起来：${v[0][j]}+${v[1][j]}=${v[0][j] + v[1][j]}。` },
    { pic: s, q: `${cls[i]}一共有 ⟦⟧ 人参加了统计。`, a: v[i].reduce((a, b) => a + b, 0), explain: `把"${cls[i]}"这一行的数都加起来。` }]);
});

/* 4 两位数乘两位数 */
skill('mul2Oral', 4, '整十数的乘法口算', () => rc([
  (() => { const a = ri(2, 9) * 10, b = ri(2, 9) * 10; return { q: `${a} × ${b} = ⟦⟧`, a: a * b, explain: `先算 ${a / 10}×${b / 10}=${a * b / 100}，再在末尾添上两个 0。` }; })(),
  (() => { const a = ri(11, 32), b = ri(2, 3) * 10; return { q: `${a} × ${b} = ⟦⟧`, a: a * b, explain: `先算 ${a}×${b / 10}=${a * b / 10}，再在末尾添一个 0。` }; })()]));
skill('mul2', 4, '两位数乘两位数', () => {
  const a = ri(12, 48), b = ri(12, 39);
  return { q: `${a} × ${b} = ⟦⟧`, a: a * b, explain: `把 ${b} 分成 ${b - b % 10} 和 ${b % 10}：${a}×${b % 10}=${a * (b % 10)}，${a}×${b - b % 10}=${a * (b - b % 10)}，合起来 ${a * (b % 10)}+${a * (b - b % 10)}=${a * b}。竖式里，第二行的积要和十位对齐。` };
});
lab(4, '🟦', '面积图看两位数乘两位数', '把两个乘数都拆开，四块加起来就是积', el => {
  const A = h('input', { type: 'range', min: 11, max: 39, value: 23 }), B = h('input', { type: 'range', min: 11, max: 29, value: 14 });
  const pic = h('div'), say = h('div', { class: 'explain', style: { background: '#fff' } });
  const draw = () => {
    const a = +A.value, b = +B.value, at = a - a % 10, ao = a % 10, bt = b - b % 10, bo = b % 10, u = 12, W = a * u + 60, H = b * u + 50;
    const R = (x, y, w, hh, f, t) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${f}" stroke="#fff" stroke-width="2"/><text x="${x + w / 2}" y="${y + hh / 2 + 6}" text-anchor="middle" font-size="${Math.max(11, Math.min(18, w / 4))}">${t}</text>`;
    pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%"><text x="${30 + at * u / 2}" y="20" text-anchor="middle">${at}</text><text x="${30 + at * u + ao * u / 2}" y="20" text-anchor="middle">${ao}</text>
      <text x="10" y="${34 + bt * u / 2}">${bt}</text><text x="10" y="${34 + bt * u + bo * u / 2}">${bo}</text>` +
      R(30, 30, at * u, bt * u, '#9DC3E6', at * bt) + R(30 + at * u, 30, ao * u, bt * u, '#FFD98A', ao * bt) + R(30, 30 + bt * u, at * u, bo * u, '#B7E3CF', at * bo) + R(30 + at * u, 30 + bt * u, ao * u, bo * u, '#F7B6A3', ao * bo) + '</svg>';
    say.innerHTML = `${a}×${b} = ${at * bt} + ${ao * bt} + ${at * bo} + ${ao * bo} = <b>${a * b}</b>`;
  };
  A.oninput = B.oninput = draw; el.append(h('div', { class: 'row' }, A, '×', B), pic, say); draw();
});

/* 5 面积 */
skill('areaRect', 5, '长方形、正方形的面积', () => { const w = ri(2, 9), hh = ri(2, 8); return { pic: rectSVG(w, hh, { unit: 26 }), q: `这个图形的面积是 ⟦⟧ 平方厘米。`, a: w * hh, explain: `每个小方格是 1 平方厘米。每行 ${w} 个，有 ${hh} 行：${w}×${hh}=${w * hh}（平方厘米）。面积 = 长×宽。` }; });
skill('areaConv', 5, '面积单位换算', () => { const a = ri(2, 9); return rc([{ q: `${a}平方米 = ⟦⟧平方分米`, a: a * 100, explain: '1平方米=100平方分米（边长 1 米的正方形里，每边能摆 10 个 1 分米）。' }, { q: `${a}平方分米 = ⟦⟧平方厘米`, a: a * 100, explain: '1平方分米=100平方厘米。' }, { q: `${a}00平方厘米 = ⟦⟧平方分米`, a, explain: '100平方厘米=1平方分米。' }]); });
skill('areaPerim', 5, '分清周长和面积', () => { const w = ri(3, 8), hh = ri(2, 6); return rc([{ pic: rectSVG(w, hh, { unit: 24 }), q: `这个长方形的周长是 ⟦⟧ 厘米，面积是 ⟦⟧ 平方厘米。`, a: [2 * (w + hh), w * hh], explain: `周长是一圈的长度：(${w}+${hh})×2=${2 * (w + hh)}；面积是里面的大小：${w}×${hh}=${w * hh}。` },
  { type: 'choice', q: `给花坛围一圈栅栏，要算的是花坛的……`, a: '周长', opts: ['周长', '面积'], explain: '围一圈的长度是周长；铺满一个面才是面积。' }, { type: 'choice', q: `给教室铺地砖，要算的是地面的……`, a: '面积', opts: ['周长', '面积'], explain: '铺满地面要看面积。' }]); });
lab(5, '🟩', '方格纸上的面积', '拖出一个长方形，数一数有多少个方格', el => gridLab(el, { showArea: true }));

/* 6 年、月、日 */
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
skill('monthDays', 6, '大月、小月', () => { const m = ri(1, 12); if (m === 2) { const y = rc([2023, 2024, 2025, 2028]); return { q: `${y}年的2月有 ⟦⟧ 天。`, a: isLeap(y) ? 29 : 28, explain: `${y} ${isLeap(y) ? '是 4 的倍数，是闰年，2月29天' : '不是闰年，是平年，2月28天'}。` }; } return { q: `${m}月有 ⟦⟧ 天。`, a: MDAYS[m - 1], explain: '一、三、五、七、八、十、腊（十二月），三十一天永不差；四、六、九、冬（十一月）三十天。' }; });
skill('leap', 6, '平年和闰年', () => { const y = rc([1996, 2000, 2008, 2016, 2019, 2021, 2024, 2026, 2100, 1900, 2030, 2032]); const a = isLeap(y) ? '闰年' : '平年'; return { type: 'choice', q: `${y}年是平年还是闰年？`, a, opts: ['平年', '闰年'], explain: `公历年份是 4 的倍数的，一般是闰年；整百的年份必须是 400 的倍数才是闰年。${y}年是${a}。` }; });
skill('h24', 6, '24时计时法', () => { const hh = ri(1, 11), pm = Math.random() < .6; return pm ? { q: `下午 ${hh} 时，用 24 时计时法是 ⟦⟧ 时。`, a: hh + 12, explain: `下午的时刻要加 12：${hh}+12=${hh + 12}。` } : { q: `${hh + 12} 时是下午（晚上）⟦⟧ 时。`, a: hh, explain: `超过 12 的时刻减去 12：${hh + 12}−12=${hh}。` }; });
skill('dayCount', 6, '算天数', () => { const m = ri(3, 11), a = ri(1, 10), b = ri(a + 5, 28); return { q: `${m}月${a}日到${m}月${b}日（两头都算），一共 ⟦⟧ 天。`, a: b - a + 1, explain: `两头都算要加 1：${b}−${a}+1=${b - a + 1}（天）。` }; });
lab(6, '📅', '万年历', '换年份和月份，看看每个月有几天', el => {
  const Y = h('input', { type: 'number', value: new Date().getFullYear(), min: 1900, max: 2100, class: 'inp', style: { width: '7em' } });
  const M = h('input', { type: 'range', min: 1, max: 12, value: new Date().getMonth() + 1 });
  const cal = h('div', { class: 'cal' }), info = h('div', { class: 'narr' }), kn = h('div', { class: 'knuckle' });
  for (let i = 1; i <= 12; i++) kn.append(h('span', { class: MDAYS[i - 1] === 31 ? 'big' : 'small' }, `${i}月`));
  const draw = () => {
    const y = +Y.value, m = +M.value, first = new Date(y, m - 1, 1).getDay(), n = m === 2 ? (isLeap(y) ? 29 : 28) : MDAYS[m - 1];
    cal.innerHTML = ''; '日一二三四五六'.split('').forEach(d => cal.append(h('div', { class: 'hd' }, d)));
    for (let i = 0; i < first; i++) cal.append(h('div', { style: { background: 'none' } }));
    for (let d = 1; d <= n; d++) cal.append(h('div', null, d));
    info.innerHTML = `${y}年${m}月有 <b>${n}</b> 天，是${m === 2 ? '二月（特殊）' : n === 31 ? '大月' : '小月'}。${y}年是${isLeap(y) ? '闰年，全年 366 天' : '平年，全年 365 天'}。`;
  };
  Y.oninput = M.oninput = draw;
  el.append(h('div', { class: 'row' }, '年份', Y, '月份', M), h('div', { class: 'lab-row' }, cal, h('div', { class: 'grow' }, info, h('p', null, '✊ 拳头记月法：凸起的是大月（31天），凹下去的是小月（2月除外）。'), kn))); draw();
});

/* 7 小数的初步认识 */
skill('decMoney', 7, '用小数表示钱数', () => { const y = ri(1, 9), j = ri(1, 9); return rc([{ q: `${y}元${j}角 = ⟦⟧ 元`, a: `${y}.${j}`, explain: `1角是 1/10 元，写成 0.1 元，${j} 角就是 0.${j} 元，所以是 ${y}.${j} 元。` }, { q: `${j}角 = ⟦⟧ 元`, a: `0.${j}`, explain: `${j} 角是 ${j}/10 元，写成 0.${j} 元。` }]); });
skill('decLen', 7, '用小数表示长度', () => { const d = ri(1, 9); return rc([{ q: `${d}分米 = ⟦⟧ 米`, a: `0.${d}`, explain: `1米=10分米，${d} 分米是 ${d}/10 米 = 0.${d} 米。` }, { q: `1米${d}分米 = ⟦⟧ 米`, a: `1.${d}`, explain: `1 米再加 0.${d} 米，就是 1.${d} 米。` }]); });
skill('decCmp', 7, '比较小数大小', () => { const a = ri(1, 9) + ri(0, 9) / 10; let b = ri(1, 9) + ri(0, 9) / 10; if (b === a) b = a + .1; b = Math.round(b * 10) / 10; const s = a > b ? '>' : '<'; return { type: 'choice', q: `${a.toFixed(1)} ○ ${b.toFixed(1)}`, a: s, opts: ['>', '<', '='], explain: '先比整数部分，整数部分一样再比十分位。' }; });
skill('decAdd', 7, '简单的小数加减', () => { const a = ri(11, 59), b = ri(11, 39); return Math.random() < .5 ? { q: `${(a / 10).toFixed(1)} + ${(b / 10).toFixed(1)} = ⟦⟧`, a: ((a + b) / 10).toFixed(1).replace(/\.0$/, ''), explain: '小数点要对齐，相同数位相加，满十进一。' } : { q: `${((a + b) / 10).toFixed(1)} − ${(b / 10).toFixed(1)} = ⟦⟧`, a: (a / 10).toFixed(1).replace(/\.0$/, ''), explain: '小数点对齐，相同数位相减。' }; });
lab(7, '🪙', '元角和小数', '拖动滑块买东西，看看价钱怎么写成小数', el => {
  const R = h('input', { type: 'range', min: 1, max: 99, value: 35, style: { width: '100%' } }), box = h('div', { style: { fontSize: '28px', minHeight: '80px' } }), say = h('div', { class: 'big-num' });
  const draw = () => { const v = +R.value, y = Math.floor(v / 10), j = v % 10; box.innerHTML = '💴'.repeat(y) + ' ' + '🪙'.repeat(j); say.textContent = `${y}元${j}角 = ${y}.${j} 元`; };
  R.oninput = draw; el.append(h('div', { class: 'muted' }, '💴 = 1 元，🪙 = 1 角，10 角 = 1 元'), R, box, say, h('p', null, '小数点左边是"元"，右边第一位是"角"（十分之几）。')); draw();
});

/* 8 数学广角——搭配（二） */
skill('combo', 8, '搭配问题', () => rc([
  (() => { const a = ri(2, 4), b = ri(2, 3); return { q: `有 ${a} 件上衣、${b} 条裤子，一件上衣配一条裤子，一共有 ⟦⟧ 种穿法。`, a: a * b, explain: `每件上衣都能配 ${b} 条裤子：${a}×${b}=${a * b}（种）。` }; })(),
  { q: '用 1、2、3 三张数字卡片，能组成 ⟦⟧ 个没有重复数字的两位数。', a: 6, explain: '十位是1：12、13；十位是2：21、23；十位是3：31、32，一共 6 个。' },
  { q: '4 个小朋友，每两人握一次手，一共握 ⟦⟧ 次。', a: 6, explain: '第1人和另外3人握3次，第2人再和剩下2人握2次，第3人和第4人握1次：3+2+1=6（次）。' }]));
lab(8, '👕', '搭配衣服', '一件上衣配一条裤子，你能找出所有穿法吗？', el => {
  const tops = ['👕', '👔', '🧥'], bots = ['👖', '🩳'], found = new Set();
  let t = null, b = null;
  const list = h('div', { class: 'combo-list' }), say = h('div', { class: 'narr' }, `一共能搭配出几种？（${tops.length}×${bots.length}）`);
  const row = (arr, set) => h('div', { class: 'combo-pick' }, ...arr.map(e => h('button', { onclick: ev => { $$('button', ev.currentTarget.parentNode).forEach(x => x.classList.remove('on')); ev.currentTarget.classList.add('on'); set(e); add(); Sfx.tap(); } }, e)));
  const add = () => { if (!t || !b) return; const k = t + b; if (!found.has(k)) { found.add(k); list.append(h('span', null, k)); Sfx.ok(); if (found.size === tops.length * bots.length) { confetti(); say.textContent = `全部找到啦：${tops.length}×${bots.length}=${found.size} 种。按顺序一件一件试，就不会漏掉。`; } } };
  el.append(h('div', { class: 'muted' }, '上衣'), row(tops, v => t = v), h('div', { class: 'muted' }, '裤子'), row(bots, v => b = v), list, say);
});
