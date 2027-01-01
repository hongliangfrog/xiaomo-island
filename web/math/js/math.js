'use strict';
/* ============ 数学岛：技能注册、出题、作答 ============ */
const VOL = window.VOL || '上';
const SK = {};          // 技能：id -> {id, unit, name, gen}
const LABS = {};        // 单元号 -> [{ico, name, desc, run(el)}]
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rc = a => a[Math.floor(Math.random() * a.length)];
function skill(id, unit, name, gen) { SK[id] = { id, unit, name, gen }; }
function lab(unit, ico, name, desc, run) { (LABS[unit] ??= []).push({ ico, name, desc, run }); }
const GRADE = window.GRADE || '';   // 四到六年级的页面设 window.GRADE = '四' 等；三年级页面不设
const MBOOK = GRADE ? `../books/${GRADE}年级${VOL}册/数学` : `../books/三年级${VOL}册${window.ED ? '新版' : ''}/数学`;   // 新版课本的复刻在"三年级上册新版"
const BOOKM = p => `${MBOOK}/index.html#p${p + (MU.offset || 5)}`;
const UNITM = Object.fromEntries(MU.units.map(u => [u.n, u]));
const isReviewUnit = n => /总复习|复习与关联/.test((MU.units.find(u => u.n === n) || {}).title || '');
const unitSkills = n => isReviewUnit(n) ? Object.values(SK).filter(s => s.unit) : Object.values(SK).filter(s => s.unit === n);   // unit 为 0：这本书里没有（新版课本隐藏的旧本领）
function skillLevel(id) { return SRS.level('s:' + id); }
function unitMastery(n) { const ss = unitSkills(n); if (!ss.length) return 0; return ss.reduce((a, s) => a + skillLevel(s.id), 0) / (ss.length * 3); }

/** 题目渲染：q 里的 ⟦⟧ 是要填的空；a 是答案数组（按空的顺序） */
function renderProb(p) {
  const box = h('div', { class: 'prob' });
  if (p.pic) box.append(typeof p.pic === 'string' ? h('div', { html: p.pic }) : p.pic);
  const blanks = [];
  const line = h('div');
  String(p.q).split(/(⟦⟧)/).forEach(seg => {
    if (seg === '⟦⟧') { const b = h('span', { class: 'ans-box' }); blanks.push(b); line.append(b); }
    else line.append(h('span', { html: seg }));
  });
  box.append(line);
  return { box, blanks };
}
const norm = v => String(v).replace(/\s/g, '');

/* ============ 四到六年级：分数、负数、比、百分数、字母的输入和判对 ============
   键盘：答案里用到才出现新键（也可以题目自己写 p.keys = ['/', '又', ...]，同一个本领最好每题都给同样的键，免得键盘泄露答案的样子）。
   答案写法（p.a 里的字符串）：分数 '3/4'，带分数 '2又1/3'，负数 '-5'，比 '3:4'，百分数 '25%'，字母式 '3x'、'a+5'。
   判对（p.eq，题目自己声明；没声明 = 三年级的老规则：数值相等或写法完全相同）：
     'value'  数值相等就对：0.5、1/2、2/4、50% 都算对
     'frac'   数值相等，而且是最简分数：分子分母不能再约分；结果是整数要写整数；带分数和假分数都行（p.mixed = true 只收带分数，false 只收假分数）；小数不算
     'ratio'  比：写成 a:b，比值相等而且是最简整数比（p.lowest === false 时不要求最简）
     'set'    几个空不分先后（例：写出 12 的所有因数），每个空按老规则比
     'text'   写法必须和答案一样（例：0.70 化简成 0.7；把 0.2 写成三位小数 0.200）
   p.eqTip 可以自己写一句提示；false 不显示提示。 */
const KEYX = { '/': ['<span class="fr"><i>□</i><i>□</i></span>', '分数线：先输入分子，按这个键，再输入分母'], '又': ['带<br>分数', '带分数：先输入整数部分，按这个键，再输入分子、分数线、分母'], '-': ['−', '负号'], ':': ['∶', '比号'], '%': ['%', '百分号'], '+': ['+', '加号'], '×': ['×', '乘号'], '(': ['(', '左括号'], ')': [')', '右括号'] };
function extraKeys(p) {
  if (p.keys) return p.keys;
  const s = [].concat(p.a).map(String).join(' '), k = [];
  if (/又/.test(s)) k.push('又');
  if (/\//.test(s)) k.push('/');
  if (/(^|\s)[-−]/.test(s)) k.push('-');
  if (/[:∶]/.test(s)) k.push(':');
  if (/%/.test(s)) k.push('%');
  for (const c of new Set(s.match(/[a-z]/gi) || [])) k.push(c);
  if (/[a-z]/i.test(s)) { if (/\+/.test(s)) k.push('+'); if (/×/.test(s)) k.push('×'); }
  return k;
}
const normA = v => String(v).replace(/\s/g, '').replace(/∶/g, ':').replace(/[−－]/g, '-').replace(/／/g, '/').replace(/％/g, '%');
const gcdN = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
/** 字符串 → 有理数 [分子, 分母]（分母 > 0，已约分）；不是数返回 null */
function ratV(s) {
  s = normA(s); let neg = 1, m, n, d;
  if (s.startsWith('-')) { neg = -1; s = s.slice(1); }
  if ((m = s.match(/^(\d+)又(\d+)\/(\d+)$/))) { d = +m[3]; n = +m[1] * d + +m[2]; }
  else if ((m = s.match(/^(\d+)\/(\d+)$/))) { n = +m[1]; d = +m[2]; }
  else if ((m = s.match(/^(\d*)(?:\.(\d+))?(%?)$/)) && (m[1] || m[2])) { const f = m[2] || ''; n = +((m[1] || '0') + f); d = 10 ** f.length * (m[3] ? 100 : 1); }
  else return null;
  if (!d) return null;
  const g = gcdN(n, d) || 1; return [neg * n / g, d / g];
}
const ratEq = (x, y) => !!x && !!y && x[0] * y[1] === y[0] * x[1];
/** 是不是"最简"的分数写法（整数、最简真分数、最简假分数、带分数的分数部分最简且是真分数） */
function fracLowest(s, p) {
  s = normA(s).replace(/^-/, ''); let m;
  const v = ratV(s); if (!v) return false;
  if (/^\d+$/.test(s)) return true;
  if ((m = s.match(/^(\d+)又(\d+)\/(\d+)$/))) return p.mixed !== false && +m[1] > 0 && +m[2] > 0 && +m[2] < +m[3] && gcdN(+m[2], +m[3]) === 1;
  if ((m = s.match(/^(\d+)\/(\d+)$/))) return v[1] !== 1 && gcdN(+m[1], +m[2]) === 1 && !(p.mixed === true && +m[1] > +m[2]);
  return false;
}
function ansEq(v, a, p) {
  const eq = p.eq;
  if (eq === 'text') return normA(v) === normA(a);   // 写法也要一样（例：化简小数、写成三位小数）
  if (eq === 'value') return ratEq(ratV(v), ratV(a)) || normA(v) === normA(a);
  if (eq === 'frac') return ratEq(ratV(v), ratV(a)) && fracLowest(v, p);
  if (eq === 'ratio') {
    const m = normA(v).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/), w = normA(a).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
    if (!m || !w || !+m[2] || !+w[2]) return false;
    if (+m[1] * +w[2] !== +w[1] * +m[2]) return false;
    return p.lowest === false || (/^\d+$/.test(m[1]) && /^\d+$/.test(m[2]) && gcdN(+m[1], +m[2]) === 1);
  }
  return Number(v) === Number(a) || normA(v) === normA(a);
}
function ansAll(vals, ans, p) {
  if (p.eq === 'set') { const A = ans.map(normA).sort(), V = vals.map(normA).sort(); return A.length === V.length && A.every((x, i) => Number(x) === Number(V[i]) || x === V[i]); }
  return vals.every((v, i) => ansEq(v, ans[i], p));
}
function eqTip(p) {
  if (p.eqTip) return p.eqTip;
  return { frac: '结果写成最简分数；是整数就写整数。' + (p.mixed === true ? '假分数要化成带分数。' : ''), ratio: '写成最简整数比，例如 3∶4。', set: '几个空不分先后。', text: '按题目要求的样子写。' }[p.eq] || '';
}
/** 显示孩子输入的答案：分数竖着排 */
function fmtAns(s) {
  const esc = String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return esc.replace(/(\d*)又(\d*)\/(\d*)|(\d*)又$|(\d*)\/(\d*)/g, (m0, w, n1, d1, w2, n2, d2) => w !== undefined ? `${w}<span class="fr"><i>${n1 || '\u00a0'}</i><i>${d1 || '\u00a0'}</i></span>` : w2 !== undefined ? `${w2}<span class="fr"><i>\u00a0</i><i>\u00a0</i></span>` : `<span class="fr"><i>${n2 || '\u00a0'}</i><i>${d2 || '\u00a0'}</i></span>`)
    .replace(/-/g, '−').replace(/:/g, '∶');
}
/** 题目里写分数：fr(3, 4) → 竖排的 3/4；fr(1, 3, 2) → 2又1/3。朗读时读作"四分之三""二又三分之一" */
function fr(n, d, w) {
  const say = `${w ? w + '又' : ''}${d}分之${n}`;
  return `<span class="frw" data-say="${say}">${w ? `<b class="fr-w">${w}</b>` : ''}<span class="fr"><i>${n}</i><i>${d}</i></span></span>`;
}
/** 把 '3/4'、'2又1/3' 这样的答案字符串变成 fr() 的写法（讲解、选项里用） */
function frS(s) { const m = String(s).match(/^(-?)(?:(\d+)又)?(\d+)\/(\d+)$/); return m ? (m[1] ? '−' : '') + fr(m[3], m[4], m[2]) : String(s).replace(/^-/, '−'); }
/** 做一组题：probs = [{skill, p}]，结束回调 onEnd(结果) */
function runSet(panel, probs, { title, onEnd, back }) {
  let k = 0, firstOK = 0, conf = null; const per = {};
  panel.innerHTML = '';
  const prog = h('div', { class: 'progress' }, h('i'));
  const area = h('div');
  panel.append(h('div', { class: 'panel-head' }, h('h2', null, title), h('span', { class: 'grow' }), back ? h('button', { class: 'btn ghost sm', onclick: back }, '返回') : null), prog, area);
  const keyHandler = e => area._key && area._key(e);
  document.addEventListener('keydown', keyHandler); onLeave(() => document.removeEventListener('keydown', keyHandler));
  function next() {
    if (k >= probs.length) return finish();
    const { skill: sid, p } = probs[k]; let tries = 0, firstBug = null, firstAns, hinted = false; conf = null;
    const t0 = performance.now(); let tAns = 0;
    const needConf = (k % 5 === 3) && p.type !== 'choice';
    area.innerHTML = '';
    const qtext = plainQ(p.q), sayQ = () => XVoice.say(qtext.replace(/（ ）/g, '多少'));
    area.append(h('div', { class: 'muted row', style: { margin: '10px 0', alignItems: 'center' } }, `第 ${k + 1} 题 · ${SK[sid].name}`, h('button', { class: 'icon-btn sm', title: '读题', onclick: sayQ }, '🔊'),
      window.explainFor && explainFor(sid, p) ? h('button', { class: 'btn ghost sm', onclick: () => explainFor(sid, p)() }, '🎬 不会？看动画') : null));
    if (window.XM) XM.setCtx({ subj: 'sx', title: SK[sid].name, problem: { q: qtext, a: [].concat(p.a !== undefined ? p.a : p.col ? p.col.res : '').join('、'), explain: String(p.explain || '').replace(/<[^>]+>/g, ''), skill: sid },
      explainProblem: window.explainFor && explainFor(sid, p) ? () => explainFor(sid, p)() : null, onHint: () => { hinted = true; } });
    if (XS.auto && (qtext.match(/[\u4e00-\u9fff]/g) || []).length >= 14) setTimeout(sayQ, 350);
    const rec = (ok) => { Brain.attempt({ skill: sid, name: SK[sid].name, ok, tries, ms: (tAns || performance.now()) - t0, bug: firstBug, hint: hinted, conf, q: qtext, ans: firstAns, choice: p.type === 'choice' }); };
    const done = ok => {
      per[sid] ??= [0, 0]; per[sid][1]++; if (ok) { per[sid][0]++; firstOK++; }
      k++; prog.firstChild.style.width = (k / probs.length * 100) + '%';
    };
    const fail = (cont, val) => {
      if (!tries) { tAns = performance.now(); firstAns = Array.isArray(val) ? val.join('、') : val; firstBug = diagnose(sid, p, val); }
      if (window.XM && XM.ctx.problem) { XM.ctx.problem.last = firstAns; XM.ctx.problem.bug = firstBug; }
      tries++; Sfx.bad();
      if (tries >= 2 || p.type === 'choice') {
        hinted = true;
        if (!area.querySelector('.explain')) area.append(h('div', { class: 'explain' }, h('b', null, '💡 想一想：'), h('span', { html: (firstBug && BUGS[firstBug] ? `<b style="color:#c0392b">小墨发现：可能是"${BUGS[firstBug][0]}"。</b>` : '') + (p.explain || `正确答案是 ${[].concat(p.a).join('、')}`) }),
          h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn sm', onclick: () => { rec(false); done(false); next(); } }, '我明白了，下一题 →'),
            window.explainFor && explainFor(sid, p) ? h('button', { class: 'btn soft sm', onclick: () => explainFor(sid, p)() }, '🎬 看动画讲解') : null,
            window.XM ? h('button', { class: 'btn ghost sm', onclick: () => { XM.toggle(true); XM.why(); } }, '🙋 问小墨为什么') : null)));
        if (XS.auto && window.XVoice) XVoice.say((firstBug && BUGS[firstBug] ? '小墨发现，可能是' + BUGS[firstBug][0] + '。' : '') + (GRADE ? plainQ(p.explain) : String(p.explain || '').replace(/<[^>]+>/g, '')));
      } else toast('再想一想，你可以的！');
      cont && cont();
    };
    const win = () => { if (!tries) tAns = performance.now(); Sfx.ok(); burst(innerWidth / 2, innerHeight / 2.4, '#3D8FD1'); rec(true); done(tries === 0); setTimeout(next, 900); };
    if (p.type === 'choice') {
      const { box } = renderProb(p); area.append(box);
      const ch = h('div', { class: 'choices' });
      for (const o of p.opts) {
        const b = h('button', { class: 'choice', style: { fontFamily: 'var(--ui)', fontSize: '26px' }, html: String(o) });
        b.onclick = () => { if (norm(o) === norm(p.a)) { b.classList.add('right'); $$('.choice', ch).forEach(x => x.disabled = true); win(); } else { b.classList.add('wrong'); shake(b); fail(null, o); } };
        ch.append(b);
      }
      area.append(ch);
    } else if (p.type === 'col') {
      colInput(area, p, (ok, got) => ok ? win() : fail(null, got), retry => needConf && conf === null ? askConf(retry) : true);
    } else {
      const { box, blanks } = renderProb(p); area.append(box);
      const ans = [].concat(p.a).map(String);
      const xk = extraKeys(p), maxLen = p.maxLen || (GRADE || xk.length ? 14 : 7);   // 三年级的题没有新键，一切照旧
      let cur = 0; const vals = blanks.map(() => '');
      const paint = () => blanks.forEach((b, i) => { if (xk.length) b.innerHTML = vals[i] ? fmtAns(vals[i]) : '\u00a0'; else b.textContent = vals[i] || '\u00a0'; b.style.background = i === cur ? '#EAF3FC' : ''; });
      blanks.forEach((b, i) => b.onclick = () => { cur = i; paint(); });
      const press = key => {
        if (key === '⌫') vals[cur] = vals[cur].slice(0, -1);
        else if (key === '→') cur = (cur + 1) % blanks.length;
        else if (key === '✓') {
          if (vals.some(v => v === '')) { toast('还有空没填'); return; }
          if (needConf && conf === null) { askConf(() => press('✓')); return; }
          if (ansAll(vals, ans, p)) { blanks.forEach(b => b.style.color = 'var(--jade)'); area._key = null; win(); }
          else { shake(box); fail(() => { vals.fill(''); cur = 0; paint(); }, vals.length > 1 ? vals.slice() : vals[0]); }
          return;
        } else if (vals[cur].length < maxLen) vals[cur] += key;
        Sfx.tap(); paint();
      };
      const keyRe = xk.length ? new RegExp('^[0-9.' + xk.map(k => k.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('') + ']$') : /^[0-9.]$/;
      area._key = e => { const k = e.key === '−' ? '-' : e.key === '∶' ? ':' : e.key; if (keyRe.test(k)) press(k); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter') press('✓'); else if (e.key === 'Tab') { e.preventDefault(); press('→'); } };
      const pad = h('div', { class: 'keypad' }, ...['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫'].map(x => h('button', { class: x === '⌫' ? 'del' : '', onclick: () => press(x) }, x)),
        ...xk.map(x => h('button', { class: 'xk', title: KEYX[x] ? KEYX[x][1] : x, onclick: () => press(x), html: KEYX[x] ? KEYX[x][0] : x })),
        blanks.length > 1 ? h('button', { onclick: () => press('→'), style: { gridColumn: 'span 2' } }, '下一空 →') : null, h('button', { class: 'ok', onclick: () => press('✓') }, '✓ 确定'));
      const tip = p.eqTip !== false && eqTip(p); if (tip) area.append(h('div', { class: 'muted eq-tip' }, tip));
      area.append(pad); paint();
    }
  }
  /** 元认知：交答案前问一句"有把握吗"（每 5 题问 1 次） */
  function askConf(then) {
    if (area.querySelector('.conf')) return false;
    const c = h('div', { class: 'conf' }, h('span', null, '交答案前想一想：你有把握吗？'),
      ...[['sure', '😀 有把握'], ['mid', '🤔 有点拿不准'], ['no', '😟 没把握']].map(([k2, t]) => h('button', { class: 'btn sm ghost', onclick: () => { conf = k2; c.remove(); Brain.ev('conf', { c: k2 }); then && then(); } }, t)));
    area.append(c); if (window.XVoice) XVoice.say('交答案前想一想：你有把握吗？'); return false;
  }
  function finish() {
    area._key = null;
    for (const [sid, [ok, n]] of Object.entries(per)) SRS.grade('s:' + sid, ok / n >= 0.8, 0);
    showResult(panel, firstOK, probs.length, () => onEnd && onEnd('again'), () => onEnd && onEnd('back'), null, null);
  }
  next();
}

/* ============ 竖式：孩子从个位开始一格一格填 ============ */
function colInput(area, p, cb, before) {
  const { top, bot, op, res } = p.col;
  const W = Math.max(String(top).length, String(bot).length + 1, String(res).length);
  const pad = (n) => String(n).padStart(W, ' ').split('');
  const g = h('div', { class: 'col' });
  const carryRow = h('div', { class: 'r carry' }, ...Array.from({ length: W }, () => { const c = h('div', { class: 'c' }); c.onclick = () => { c.textContent = c.textContent ? '' : (op === '-' ? '•' : '1'); Sfx.tap(); }; return c; }));
  const row = (arr, lead) => h('div', { class: 'r' }, ...arr.map((d, i) => h('div', { class: 'c' }, i === 0 && lead ? lead : d.trim())));
  const ansArr = pad(res);
  const cells = ansArr.map(() => h('div', { class: 'c in' }));
  g.append(carryRow, row(pad(top)), row(pad(bot), { '+': '+', '-': '−', '×': '×' }[op]), h('div', { class: 'line' }), h('div', { class: 'r' }, ...cells));
  const box = h('div', { class: 'prob' }, p.q ? h('div', { style: { fontSize: '26px', marginBottom: '6px' }, html: p.q }) : null, g,
    h('div', { class: 'muted', style: { fontSize: '16px' } }, op === '-' ? '提示：不够减，在上面点一下做"退位点"' : '提示：满十进一，在上面点一下写进位的"1"'));
  area.append(box);
  let cur = cells.length - 1;
  const paint = () => cells.forEach((c, i) => c.classList.toggle('on', i === cur));
  cells.forEach((c, i) => c.onclick = () => { cur = i; paint(); });
  const press = key => {
    if (key === '⌫') { cells[cur].textContent = ''; }
    else if (key === '✓') {
      if (before && before(() => press('✓')) === false) return;
      const got = cells.map(c => c.textContent).join('').trim(), want = String(res);
      if (got.replace(/^0+(?=\d)/, '') === want) { cells.forEach(c => c.classList.add('good')); area._key = null; cb(true); }
      else { cells.forEach((c, i) => c.classList.toggle('bad', c.textContent !== (ansArr[i].trim()))); shake(box); cb(false, got.replace(/\s/g, '')); }
      return;
    } else { cells[cur].textContent = key; cells[cur].classList.remove('bad'); if (cur > 0) cur--; }
    Sfx.tap(); paint();
  };
  area._key = e => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter') press('✓'); };
  area.append(h('div', { class: 'keypad' }, ...['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '⌫'].map(x => h('button', { class: x === '⌫' ? 'del' : '', onclick: () => press(x) }, x)), h('button', { class: 'ok', onclick: () => press('✓') }, '✓ 确定')));
  paint();
}
function colExplain(top, bot, op) {
  const res = op === '+' ? top + bot : op === '-' ? top - bot : top * bot;
  const steps = [];
  if (op === '+' || op === '-') {
    const a = String(top).split('').reverse().map(Number), b = String(bot).split('').reverse().map(Number);
    let c = 0; const names = ['个位', '十位', '百位', '千位'];
    for (let i = 0; i < a.length; i++) {
      const x = a[i], y = b[i] || 0;
      if (op === '+') { const s = x + y + c; steps.push(`${names[i]}：${x}+${y}${c ? '+1（进位）' : ''}=${s}${s >= 10 ? '，写' + (s % 10) + '，向前一位进1' : ''}`); c = s >= 10 ? 1 : 0; }
      else { let v = x - c; let s = v - y; const borrow = s < 0; if (borrow) s += 10; steps.push(`${names[i]}：${c ? x + '先减去被借走的1，' : ''}${borrow ? '不够减，向前一位借1当10，' : ''}${borrow ? v + 10 : v}−${y}=${s}`); c = borrow ? 1 : 0; }
    }
  } else steps.push(`先用${bot}乘个位，再乘十位、百位，哪一位满几十就向前一位进几。`);
  return `${top} ${op === '-' ? '−' : op} ${bot} = ${res}<br>` + steps.join('<br>');
}

/* ============ 图形小工具（SVG） ============ */
function clockSVG(hh, mm, size = 220, opts = {}) {
  const c = size / 2, r = c - 8;
  let s = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="#fff" stroke="#3D8FD1" stroke-width="6"/>`;
  for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * Math.PI, l = i % 5 ? 6 : 12; s += `<line x1="${c + Math.sin(a) * (r - 4)}" y1="${c - Math.cos(a) * (r - 4)}" x2="${c + Math.sin(a) * (r - 4 - l)}" y2="${c - Math.cos(a) * (r - 4 - l)}" stroke="#555" stroke-width="${i % 5 ? 1 : 2.5}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i / 12 * 2 * Math.PI; s += `<text x="${c + Math.sin(a) * (r - 28)}" y="${c - Math.cos(a) * (r - 28) + 7}" text-anchor="middle" font-size="${size / 12}" font-family="sans-serif" fill="#333">${i}</text>`; }
  const ha = ((hh % 12) + mm / 60) / 12 * 360, ma = mm / 60 * 360;
  s += `<line class="hh" x1="${c}" y1="${c}" x2="${c}" y2="${c - r * .5}" stroke="#2F2A33" stroke-width="8" stroke-linecap="round" transform="rotate(${ha} ${c} ${c})"/>`;
  s += `<line class="mh" x1="${c}" y1="${c}" x2="${c}" y2="${c - r * .78}" stroke="#E05A47" stroke-width="5" stroke-linecap="round" transform="rotate(${ma} ${c} ${c})"/>`;
  if (opts.sec != null) s += `<line x1="${c}" y1="${c + 12}" x2="${c}" y2="${c - r * .85}" stroke="#F2B135" stroke-width="2" transform="rotate(${opts.sec * 6} ${c} ${c})"/>`;
  return s + `<circle cx="${c}" cy="${c}" r="7" fill="#2F2A33"/></svg>`;
}
function rulerSVG(mm, maxCm = 12, item = '✏️') {
  const W = 40 + maxCm * 40, s0 = 20;
  let s = `<svg viewBox="0 0 ${W} 120" width="${W}"><rect x="${s0 - 10}" y="60" width="${maxCm * 40 + 20}" height="50" rx="6" fill="#FFF3C9" stroke="#D9A21B"/>`;
  for (let i = 0; i <= maxCm * 10; i++) { const x = s0 + i * 4, l = i % 10 ? (i % 5 ? 8 : 14) : 22; s += `<line x1="${x}" y1="60" x2="${x}" y2="${60 + l}" stroke="#7a5a10" stroke-width="${i % 10 ? 1 : 2}"/>`; if (i % 10 === 0) s += `<text x="${x}" y="102" text-anchor="middle" font-size="15" fill="#7a5a10">${i / 10}</text>`; }
  s += `<rect x="${s0}" y="30" width="${mm * 4}" height="22" rx="11" fill="#F27B35"/><polygon points="${s0 + mm * 4},30 ${s0 + mm * 4 + 16},41 ${s0 + mm * 4},52" fill="#F6C89A"/>`;
  return s + `</svg>`;
}
function fracSVG(num, den, kind = 'circle', size = 160, color = '#F2B135') {
  let s = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`;
  if (kind === 'circle') {
    const c = size / 2, r = c - 4;
    for (let i = 0; i < den; i++) {
      const a0 = i / den * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / den * 2 * Math.PI - Math.PI / 2;
      const p = den === 1 ? `M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` : `M${c} ${c}L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z`;
      s += `<path d="${p}" fill="${i < num ? color : '#fff'}" stroke="#555" stroke-width="2" data-i="${i}"/>`;
    }
  } else {
    const w = (size - 8) / den;
    for (let i = 0; i < den; i++) s += `<rect x="${4 + i * w}" y="${size * .3}" width="${w}" height="${size * .4}" fill="${i < num ? color : '#fff'}" stroke="#555" stroke-width="2" data-i="${i}"/>`;
  }
  return s + '</svg>';
}
function rectSVG(w, hgt, { unit = 30, grid = true, label = true } = {}) {
  const W = w * unit + 60, H = hgt * unit + 60;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(W, 520)}">`;
  s += `<rect x="30" y="30" width="${w * unit}" height="${hgt * unit}" fill="#E3EFFA" stroke="#3D8FD1" stroke-width="4"/>`;
  if (grid) { for (let i = 1; i < w; i++) s += `<line x1="${30 + i * unit}" y1="30" x2="${30 + i * unit}" y2="${30 + hgt * unit}" stroke="#9DC3E6"/>`; for (let j = 1; j < hgt; j++) s += `<line x1="30" y1="${30 + j * unit}" x2="${30 + w * unit}" y2="${30 + j * unit}" stroke="#9DC3E6"/>`; }
  if (label) s += `<text x="${30 + w * unit / 2}" y="22" text-anchor="middle" font-size="18">${label === true ? w + '厘米' : label[0]}</text><text x="${36 + w * unit}" y="${34 + hgt * unit / 2}" font-size="18">${label === true ? hgt + '厘米' : label[1]}</text>`;
  return s + '</svg>';
}
