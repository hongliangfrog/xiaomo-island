'use strict';
/* ============ 小墨的分析：习惯、误区、瓶颈、盲区 -> 建议和今日计划 ============ */
/* 数学本领之间的先后关系：后面的本领卡住时，先查前面的有没有学牢 */
const PRE = {
  'sx上:colAdd': ['sx上:mental2', 'sx上:hundreds'], 'sx上:colSub': ['sx上:mental2'], 'sx上:colSub0': ['sx上:colSub'], 'sx上:colCheck': ['sx上:colAdd', 'sx上:colSub'],
  'sx上:estWord': ['sx上:estimate'], 'sx上:estChoose': ['sx上:estimate', 'sx上:colAdd'], 'sx上:elapsed': ['sx上:readclock'], 'sx上:lenconv': ['sx上:ruler'],
  'sx上:howManyTimes': ['sx上:timesOf'], 'sx上:colMul': ['sx上:mulOral'], 'sx上:mulZero': ['sx上:colMul'], 'sx上:mulEst': ['sx上:mulOral', 'sx上:estimate'],
  'sx上:mulWord': ['sx上:colMul'], 'sx上:guizong': ['sx上:mulWord'], 'sx上:perimRect': ['sx上:quad'], 'sx上:perimSq': ['sx上:quad'], 'sx上:perimTiles': ['sx上:perimRect'],
  'sx上:fracCmp': ['sx上:fracRead'], 'sx上:fracAdd': ['sx上:fracRead'], 'sx上:fracOf': ['sx上:fracRead'], 'sx上:fracOfN': ['sx上:fracOf'],
  'sx下:longDiv': ['sx下:div2'], 'sx下:div2': ['sx下:divOral'], 'sx下:divZero': ['sx下:longDiv'], 'sx下:divCheck': ['sx下:longDiv'], 'sx下:divWord': ['sx下:longDiv'],
  'sx下:chainDiv': ['sx下:divWord'], 'sx下:mul2': ['sx下:mul2Oral'], 'sx下:mul2Word': ['sx下:mul2'], 'sx下:areaRect': ['sx下:areaUnit'], 'sx下:areaConv': ['sx下:areaRect'],
  'sx下:tiles': ['sx下:areaConv'], 'sx下:areaPerim': ['sx下:areaRect'], 'sx下:decCmp': ['sx下:decMoney'], 'sx下:decAdd': ['sx下:decMoney'], 'sx下:decWord': ['sx下:decAdd'],
  'sx下:dayCount': ['sx下:monthDays'], 'sx下:h24': ['sx下:dayCount'], 'sx下:matches': ['sx下:combo'], 'sx下:digitsCombo': ['sx下:combo'],
};
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const ago = t => { const d = (Date.now() - t) / 864e5; return d < 1 ? '今天' : d < 2 ? '昨天' : Math.round(d) + ' 天前'; };
const SVN = sv => (SUBJ_NAME[sv.slice(0, 2)] || '') + (sv[2] ? sv[2] + '册' : '');
Object.assign(Brain, {
  /** 本领清单（可以按科目筛选），附带掌握度和最常见的错误 */
  skills(prefix = '') {
    return Object.entries(this.d.sk).filter(([k]) => k.startsWith(prefix)).map(([k, s]) => {
      const bug = Object.entries(s.bugs).sort((a, b) => b[1] - a[1])[0];
      return { id: k, sv: k.split(':')[0], name: s.name, kind: s.kind, n: s.n, acc: pct(s.f, s.n), p: s.p, ms: median(s.ms), bug: bug && bug[1] >= 2 ? bug[0] : null, bugN: bug ? bug[1] : 0, hint: pct(s.hint, s.n), last: s.last, lb: s.lb, conf: s.conf };
    });
  },
  minutes(days = 7) {
    const out = { yw: 0, sx: 0, en: 0, all: 0, days: 0 }, t0 = Date.now() - days * 864e5;
    for (const [d, v] of Object.entries(this.d.days)) if (new Date(d).getTime() >= t0) { let any = 0; for (const [s, ms] of Object.entries(v.ms)) { out[s] = (out[s] || 0) + ms / 60000; out.all += ms / 60000; any += ms; } if (any > 60000) out.days++; }
    for (const k in out) out[k] = Math.round(out[k]);
    return out;
  },
  habits() {
    const H = {}, d = this.d;
    const hours = Array(24).fill(0); for (const v of Object.values(d.days)) for (const [hh, ms] of Object.entries(v.h)) hours[+hh] += ms;
    const tot = hours.reduce((a, b) => a + b, 0);
    H.peak = tot ? hours.indexOf(Math.max(...hours)) : -1;
    H.late = tot ? pct(hours.slice(21).reduce((a, b) => a + b, 0), tot) : 0;
    const ss = d.ses.filter(s => s[1] - s[0] > 3 * 60000).map(s => (s[1] - s[0]) / 60000);
    H.sesN = ss.length; H.sesAvg = ss.length ? Math.round(ss.reduce((a, b) => a + b, 0) / ss.length) : 0; H.sesMax = ss.length ? Math.round(Math.max(...ss)) : 0;
    const tries = d.ev.filter(e => e[2] === 'try' && e[3].ms);
    const fast = tries.filter(e => e[3].ms < 3500), fastWrong = fast.filter(e => !e[3].ok);
    H.rush = fast.length >= 6 ? pct(fastWrong.length, fast.length) : null;
    H.hint = tries.length >= 8 ? pct(tries.filter(e => e[3].h).length, tries.length) : null;
    // 疲劳：长时间学习里，后三分之一的正确率是否明显下降
    let early = [0, 0], lateP = [0, 0];
    for (const s of d.ses.filter(s => s[1] - s[0] > 25 * 60000)) {
      const es = d.ev.filter(e => e[2] === 'try' && e[0] >= s[0] && e[0] <= s[1]), cut = s[0] + (s[1] - s[0]) * 2 / 3;
      for (const e of es) { const b = e[0] < cut ? early : lateP; b[0] += e[3].ok; b[1]++; }
    }
    H.fatigue = early[1] >= 10 && lateP[1] >= 6 ? pct(early[0], early[1]) - pct(lateP[0], lateP[1]) : null;
    // 坚持：先错后对的比例
    const sk = Object.values(d.sk).filter(s => s.kind === '');
    const n = sk.reduce((a, s) => a + s.n, 0), f = sk.reduce((a, s) => a + s.f, 0), ok = sk.reduce((a, s) => a + s.ok, 0);
    H.persist = n - f >= 5 ? pct(ok - f, n - f) : null;
    // 自我判断准不准：说"有把握"的题对了多少
    const c = sk.reduce((a, s) => [a[0] + s.conf[0], a[1] + s.conf[1], a[2] + s.conf[2], a[3] + s.conf[3]], [0, 0, 0, 0]);
    H.calib = c[0] >= 5 ? { sure: pct(c[1], c[0]), unsure: c[2] >= 3 ? pct(c[3], c[2]) : null } : null;
    const qs = d.qs.filter(q => Date.now() - q.t < 14 * 864e5);
    H.qs = qs.length; H.deep = qs.filter(q => q.deep).length; H.ref = d.ref.filter(r => Date.now() - r.t < 14 * 864e5).length;
    return H;
  },
  /** 盲区：已经学到的单元里（学到第几单元 = 打开过的最大单元），从来没练过（有本领的看练没练）、没打开过（没本领的看去没去过）的知识点 */
  blind() {
    const out = [];
    for (const [sv, c] of Object.entries(this.d.cat)) {
      const tried = new Set(Object.keys(this.d.sk).filter(k => k.startsWith(sv + ':')).map(k => k.slice(sv.length + 1)));
      const seenK = Object.keys(this.d.seen).filter(k => k.startsWith(sv + ':')).map(k => k.slice(sv.length + 1)), seenS = new Set(seenK);
      const hit = it => (it.sk || []).length ? it.sk.some(s => tried.has(s)) : [String(it.href || '').replace(/^#\/?/, ''), ...(it.alt || [])].some(x => x && seenS.has(x));
      const maxU = Math.max(0, ...seenK.map(k => +((k.match(/^u\/(\d+)/) || [])[1] || 0)), ...c.items.filter(hit).map(it => +it.u || 0));
      for (const it of c.items) if (+it.u && +it.u <= maxU && !hit(it)) out.push(Object.assign({ sv, pg: c.pg }, it));
    }
    return out;
  },
  /** 瓶颈：练了好几次还没掌握的本领；顺带找出没学牢的前置本领 */
  bottlenecks() {
    return this.skills().filter(s => s.n >= 4 && s.p < 0.5 && s.acc < 60).sort((a, b) => a.p - b.p).slice(0, 5).map(s => {
      const pre = (PRE[s.id] || []).map(id => this.d.sk[id] ? { id, name: this.d.sk[id].name, p: this.d.sk[id].p } : { id, name: id.split(':')[1], p: null }).filter(x => x.p === null || x.p < 0.6);
      return Object.assign(s, { pre });
    });
  },
  /** 快要忘了的：以前会、但很久没碰的 */
  fading() { return this.skills().filter(s => s.p >= 0.6 && Date.now() - s.last > 10 * 864e5).sort((a, b) => a.last - b.last).slice(0, 4); },
  insights() {
    const I = [], H = this.habits(), m = this.minutes(7), sks = this.skills();
    const push = (lvl, title, kid, parent, act) => I.push({ lvl, title, kid, parent, act });
    if (m.all) push('info', '这周学了多久', `这周你学了 ${m.all} 分钟，有 ${m.days} 天都在学习。`, `近 7 天共 ${m.all} 分钟（语文 ${m.yw}，数学 ${m.sx}，英语 ${m.en}），${m.days} 天有学习记录。`);
    const bugs = sks.filter(s => s.bug).sort((a, b) => b.bugN - a.bugN).slice(0, 3);
    for (const s of bugs) {
      const B = BUGS[s.bug] || [s.bug, s.bug];
      push('warn', '常见错误：' + B[0], `在"${s.name}"里，你有 ${s.bugN} 次${B[0]}。我们看个动画，把它弄明白。`, `"${s.name}"（${SVN(s.sv)}）出现 ${s.bugN} 次同类错误：${B[1]}。${s.lb ? `例：${s.lb.q} 孩子答 ${s.lb.a}。` : ''}建议先看讲解动画，再做"找茬"练习。`, { kind: 'explain', skill: s.id });
    }
    for (const s of this.bottlenecks().slice(0, 2)) {
      const pre = s.pre.length ? `可能是前面的"${s.pre.map(p => p.name).join('、')}"还没学牢。` : '';
      push('warn', '卡住的地方：' + s.name, `"${s.name}"有点难，我们先${s.pre.length ? '复习一下' + s.pre[0].name : '用实验室动手摆一摆'}。`, `"${s.name}"练了 ${s.n} 次，一次做对 ${s.acc}%，掌握度约 ${Math.round(s.p * 100)}%。${pre}`, { kind: 'practice', skill: s.pre.length && s.pre[0].p !== null ? s.pre[0].id : s.id });
    }
    if (H.rush !== null && H.rush >= 50) push('tip', '做题有点着急', '有时候你做得特别快，但是容易错。先估一估，再动笔。', `用时不到 3.5 秒的作答里，${H.rush}% 是错的，可能在猜。建议做题前先说出"大约是多少"，答完说一句"我怎么检查"。`);
    if (H.hint !== null && H.hint >= 50) push('tip', '常常要看提示', '你常常先看提示。下次先自己想 1 分钟，实在想不出再点提示。', `${H.hint}% 的题看了讲解或提示。可以约定"先试一次再看提示"，培养独立思考。`);
    if (H.persist !== null) push(H.persist >= 60 ? 'good' : 'tip', '错了以后', H.persist >= 60 ? `做错的题，你有 ${H.persist}% 最后改对了，真能坚持！` : '错了没关系，再试一次常常就对了。', `第一次做错的题里，${H.persist}% 最后改对。${H.persist >= 60 ? '抗挫力不错，可以多肯定"改对"的过程。' : '可以多鼓励孩子"再试一次"，少给答案。'}`);
    if (H.calib) push(H.calib.sure >= 80 ? 'good' : 'tip', '自己判断准不准', H.calib.sure >= 80 ? '你说"有把握"的题，大多数真的对了。你很了解自己！' : '有时候你觉得有把握，结果却错了。做完检查一遍会更好。', `孩子说"有把握"的题，正确率 ${H.calib.sure}%${H.calib.unsure !== null ? `；说"没把握"的题，正确率 ${H.calib.unsure}%` : ''}。这反映元认知（知道自己会不会）。`);
    if (H.fatigue !== null && H.fatigue >= 15) push('tip', '学久了会累', '学得太久会累，正确率会下降。每学 20 分钟休息一下吧。', `长时间学习时，后三分之一的正确率比前面低 ${H.fatigue} 个百分点。建议每次 20～25 分钟，中间休息。`);
    if (H.late >= 30) push('tip', '学习时间偏晚', '晚上太晚学习会困，早一点学效果更好哦。', `${H.late}% 的学习在晚上 9 点以后，建议提前，保证睡眠。`);
    if (H.qs) push(H.deep ? 'good' : 'info', '提问', H.deep ? `这两周你问了 ${H.qs} 个问题，其中 ${H.deep} 个是"为什么""如果……会怎样"这样的好问题！` : `这两周你问了 ${H.qs} 个问题。试试问"为什么"和"如果……会怎样"。`, `近两周提问 ${H.qs} 个，深层问题（为什么/如果/区别）${H.deep} 个。可以在问题本里看看孩子关心什么。`, { kind: 'qs' });
    else push('tip', '多问问题', '会提问的孩子最会学习！今天问小墨一个"为什么"吧。', '近两周孩子还没有主动提问。可以每天睡前问一句："今天有什么让你好奇的？"', { kind: 'wonder' });
    const bl = this.blind();
    if (bl.length) push('warn', '还没碰过的地方', `有 ${bl.length} 个地方你还没学过，比如"${bl[0].t}"。`, `已学到的单元里，有 ${bl.length} 个知识点还没有打开或练习过：${bl.slice(0, 6).map(b => `${SVN(b.sv)}·${b.t}`).join('、')}${bl.length > 6 ? '……' : ''}。`, { kind: 'go', href: bl[0].href, sv: bl[0].sv, pg: bl[0].pg });
    const fd = this.fading();
    if (fd.length) push('tip', '快要忘了', `"${fd[0].name}"很久没练了，复习一下就不会忘。`, `${fd.map(s => `${s.name}（${ago(s.last)}）`).join('、')} 以前掌握了，但很久没复习，按遗忘规律该温习了。`, { kind: 'practice', skill: fd[0].id });
    const good = sks.filter(s => s.n >= 5 && s.p >= 0.85).sort((a, b) => b.n - a.n).slice(0, 3);
    if (good.length) push('good', '已经学牢的', `你已经把"${good.map(s => s.name).join('、')}"学牢了！`, `掌握较好：${good.map(s => `${s.name}（${s.acc}%）`).join('、')}。`);
    return I;
  },
  /** 今天的计划：先复习快忘的，再攻一个误区，再学一个新的，最后一个思考挑战（大约 20 分钟） */
  plan() {
    const P = [], ins = this.insights();
    const due = typeof SRS !== 'undefined' ? SRS.due().length : 0;
    if (due) P.push({ ico: '🔁', t: `复习 ${due} 个快要忘的${SUBJ.s === 'en' ? '单词' : SUBJ.s === 'yw' ? '字词' : '本领'}`, min: 5, href: '#/review' });
    const fix = ins.find(i => i.act && (i.act.kind === 'explain' || i.act.kind === 'practice'));
    if (fix) P.push({ ico: '🎬', t: fix.title.replace(/^[^：]+：/, '弄懂：'), min: 6, act: fix.act });
    const bl = this.blind().find(b => b.sv === this.sv()) || this.blind()[0];
    if (bl) P.push({ ico: '🌱', t: `新学：${bl.t}（${SVN(bl.sv)}）`, min: 8, act: { kind: 'go', href: bl.href, sv: bl.sv, pg: bl.pg } });
    P.push({ ico: '🧠', t: '思考小挑战：找找小墨的错', min: 3, act: { kind: 'think' } });
    return P;
  },
  /** 给大模型看的学习画像（短） */
  profile() {
    const H = this.habits(), m = this.minutes(7), sks = this.skills();
    const weak = sks.filter(s => s.n >= 3 && s.p < 0.6).sort((a, b) => a.p - b.p).slice(0, 5).map(s => `${s.name}（${SVN(s.sv)}，掌握约${Math.round(s.p * 100)}%${s.bug ? '，常错：' + (BUGS[s.bug] || [s.bug])[0] : ''}）`);
    const strong = sks.filter(s => s.n >= 4 && s.p >= 0.85).slice(0, 5).map(s => s.name);
    const qs = this.d.qs.slice(-3).map(q => q.q);
    return [`近7天学习 ${m.all} 分钟（语文${m.yw}/数学${m.sx}/英语${m.en}）。`, weak.length ? '还不牢：' + weak.join('；') + '。' : '', strong.length ? '学得好：' + strong.join('、') + '。' : '',
      H.rush !== null && H.rush >= 50 ? '有时答题太快、容易错。' : '', H.hint !== null && H.hint >= 50 ? '常依赖提示。' : '', qs.length ? '最近问过：' + qs.join('；') + '。' : '还很少主动提问。'].filter(Boolean).join('');
  },
  /** 家长报告用的完整数据 */
  report() {
    return { minutes7: this.minutes(7), minutes30: this.minutes(30), habits: this.habits(), weak: this.bottlenecks(), bugs: this.skills().filter(s => s.bug).map(s => ({ skill: s.name, subject: SVN(s.sv), bug: (BUGS[s.bug] || [s.bug, ''])[1], n: s.bugN, eg: s.lb })),
      strong: this.skills().filter(s => s.n >= 5 && s.p >= 0.85).map(s => s.name).slice(0, 12), blind: this.blind().slice(0, 15).map(b => `${SVN(b.sv)}·${b.t}`), fading: this.fading().map(s => s.name),
      questions: this.d.qs.slice(-15).map(q => q.q), reflections: this.d.ref.slice(-8).map(r => r.x) };
  }
});
