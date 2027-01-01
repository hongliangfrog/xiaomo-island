'use strict';
/* ============ 数学：看孩子的错答案，猜是哪一种常见错误（误区诊断） ============ */
const nums = s => (String(s).replace(/<[^>]+>/g, ' ').match(/\d+(\.\d+)?/g) || []).map(Number);
const dAdd = (a, b) => { let r = 0, m = 1; while (a || b) { r += ((a % 10 + b % 10) % 10) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; };
const dSub = (a, b) => { let r = 0, m = 1; while (a || b) { r += Math.abs(a % 10 - b % 10) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; };
/** 退位后忘了把前一位减 1 */
const subNoDec = (a, b) => { let r = 0, m = 1; while (a || b) { const x = a % 10, y = b % 10; r += (x >= y ? x - y : x + 10 - y) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; };
/** 一位数乘多位数，不加进位 */
const mulNoC = (a, k) => { let r = 0, m = 1; while (a) { r += ((a % 10) * k % 10) * m; a = Math.floor(a / 10); m *= 10; } return r; };
const carryLost = (a, b, v) => { for (let m = 10; m <= 10000; m *= 10) if (v === a + b - m) return true; return false; };
function diagnose(sid, p, v) {
  if (v === undefined || v === null || v === '') return null;
  const val = Array.isArray(v) ? v.map(Number) : Number(v), a = Array.isArray(p.a) ? p.a.map(Number) : Number(p.a);
  if (p.type === 'col') {
    const { top, bot, op } = p.col, x = Number(v);
    if (op === '+') { if (x === dAdd(top, bot)) return 'noCarry'; if (carryLost(top, bot, x)) return 'carryLost'; }
    if (op === '-') { if (x === dSub(top, bot)) return 'subSwap'; if (x === subNoDec(top, bot)) return /0/.test(String(top).slice(1)) ? 'zeroBorrow' : 'noDecrement'; if (/0/.test(String(top).slice(1, -1))) return 'zeroBorrow'; }
    if (op === '×') { if (x === mulNoC(top, bot)) return 'mulNoCarry'; if (String(x).length < String(top * bot).length) return 'dropZero'; }
  }
  const N = nums(p.q);
  if (typeof val === 'number' && typeof a === 'number') {
    if (/秒|分|时/.test(p.q) && sid === 'timeconv') { const m = a % 60, hh = Math.floor(a / 60); if (val === hh * 100 + m || val === a / 60 * 100) return 'unit60'; }
    if (['lenconv', 'areaConv', 'unitConv', 'decLen'].includes(sid) && val && a) { const r = val > a ? val / a : a / val; if ([10, 100, 1000].includes(Math.round(r))) return 'unitFactor'; }
    if (['perimRect', 'perimSq'].includes(sid) && N.length >= 1) { const w = N[0], d = N[1] || N[0]; if (val === w * d) return 'perimArea'; if (val === w + d) return 'halfPerim'; }
    if (sid === 'areaRect' && N.length >= 1) { const w = N[0], d = N[1] || N[0]; if (val === (w + d) * 2) return 'perimArea'; }
    if (sid === 'timesOf' && N.length >= 2 && val === N[0] + N[1]) return 'addVsMul';
    if (sid === 'howManyTimes' && N.length >= 2 && val === N[0] * N[1]) return 'mulVsDiv';
    if (sid === 'mul2' && N.length >= 2) { const [x, y] = N; if (val === x * (y % 10) + x * Math.floor(y / 10)) return 'mulPlace'; }
    if (['mental2', 'hundreds'].includes(sid) && N.length >= 2 && /\+/.test(p.q) && val === dAdd(N[0], N[1])) return 'noCarry';
    if (['mental2', 'hundreds'].includes(sid) && N.length >= 2 && /[−-]/.test(p.q) && val === dSub(N[0], N[1])) return 'subSwap';
    if (['divZero', 'longDiv', 'div2', 'divOral'].includes(sid) && String(val).length < String(a).length && String(a).includes('0')) return 'dropZero';
    if (sid === 'elapsed' && Math.abs(val - a) % 40 === 0 && val !== a) return 'elapsedDec';
    if (Math.abs(val - a) === 1) return 'offByOne';
    if (val * 10 === a || val === a * 10) return 'dropZero';
  }
  if (Array.isArray(val) && Array.isArray(a)) {
    if (sid === 'fracAdd' && val[0] === a[0] && val[1] === a[1] * 2) return 'fracAddDen';
    if (/……/.test(p.q) && a.length === 2 && N.length >= 2) { const d = N[1]; if (val[1] >= d) return 'remBig'; }
    if (/……/.test(p.q) && String(val[0]).length < String(a[0]).length) return 'dropZero';
  }
  if (p.type === 'choice') {
    if (sid === 'fracCmp' && /^1\/\d+ ○ 1\/\d+$/.test(p.q)) return 'fracWhole';
    if (sid === 'decCmp') return 'decLonger';
    if (/方向|东|西|南|北/.test(p.q)) return 'dirSwap';
  }
  return null;
}
const plainQ = q => sayMarks(String(q || '')).replace(/<[^>]+>/g, ' ').replace(/⟦⟧/g, '（ ）').replace(/\s+/g, ' ').trim();
/** 四到六年级：fr() 写的分数等带 data-say 的地方换成读法（"四分之三"）；三年级的题目里没有 data-say，原样返回 */
function sayMarks(s) {
  if (!/data-say=/.test(s) || typeof document === 'undefined') return s;
  const t = document.createElement('template'); t.innerHTML = s;
  t.content.querySelectorAll('[data-say]').forEach(e => e.replaceWith(document.createTextNode(e.getAttribute('data-say'))));
  const d = document.createElement('div'); d.append(t.content); return d.innerHTML;
}
