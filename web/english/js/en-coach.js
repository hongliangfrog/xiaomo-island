'use strict';
/* ============ 英语 AI 陪练（单元里的"🤖 AI 陪练"）
   1) 课文情景演练：孩子选一个角色，其他角色用课本原声说，轮到孩子时对着麦克风说，本机识别后逐词比对；
   2) 自由聊天：和 Zoom / Zip / Miss White / Sarah 聊本单元的话题（大模型驱动，角色声音）；
   3) 没开小墨老师时：问答练习（课本原声提问，孩子说完自己核对）。
   设计依据：在情景里用语言（交际法、任务型）；支架逐步撤掉（全句 → 首字母 → 只看中文）；
   说错了不说"错"，而是把正确的句子说给他听（recast）；给建议回答当拐杖；每隔几轮鼓励孩子反问。 ============ */
(() => {
  const VOX = { white: ['en-GB-SoniaNeural', '-10%', '+0Hz'], green: ['en-US-JennyNeural', '-10%', '+0Hz'], jones: ['en-GB-RyanNeural', '-10%', '+0Hz'], mum: ['en-US-AriaNeural', '-10%', '+0Hz'], dad: ['en-US-GuyNeural', '-10%', '+0Hz'],
    zoom: ['en-US-GuyNeural', '-8%', '-10Hz'], zip: ['en-GB-MaisieNeural', '-4%', '+24Hz'], sarah: ['en-US-AnaNeural', '-8%', '+0Hz'], amy: ['en-GB-MaisieNeural', '-8%', '+0Hz'], chenjie: ['en-GB-MaisieNeural', '-8%', '+12Hz'],
    mike: ['en-US-AnaNeural', '-8%', '-28Hz'], john: ['en-GB-MaisieNeural', '-8%', '-28Hz'], binbin: ['en-US-AnaNeural', '-10%', '-20Hz'],
    toby: ['en-US-GuyNeural', '-6%', '+14Hz'], tutu: ['en-US-AnaNeural', '-8%', '-26Hz'], nana: ['en-GB-MaisieNeural', '-8%', '+6Hz'], mswang: ['en-US-JennyNeural', '-10%', '+0Hz'] };   // 后四个是外研社新版的人物
  const voiceOf = (w, slow) => { const v = (VOX[w] || ['en-US-AnaNeural', '-10%', '+0Hz']).slice(); if (slow) v[1] = (parseInt(v[1], 10) - 18) + '%'; return v; };
  const PALS = window.ED ? [['toby', '爱唱爱跳的小老虎'], ['tutu', '同学图图'], ['nana', '同学娜娜'], ['mswang', '温柔的王老师']] : [['zoom', '爱开玩笑的小熊'], ['zip', '聪明的小松鼠'], ['white', '温柔的英语老师'], ['sarah', '新同学']];
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const CON = { "i'm": 'i am', "you're": 'you are', "it's": 'it is', "what's": 'what is', "that's": 'that is', "he's": 'he is', "she's": 'she is', "let's": 'let us', "name's": 'name is', "don't": 'do not', "can't": 'can not', cannot: 'can not',
    "isn't": 'is not', "aren't": 'are not', "where's": 'where is', "who's": 'who is', "here's": 'here is', "there's": 'there is', "we're": 'we are', "they're": 'they are', "i'll": 'i will', "how's": 'how is', ok: 'okay', mom: 'mum', colour: 'color',
    im: 'i am', its: 'it is', whats: 'what is', thats: 'that is', lets: 'let us', dont: 'do not', cant: 'can not', isnt: 'is not', arent: 'are not', wheres: 'where is', whos: 'who is', heres: 'here is', theres: 'there is', youre: 'you are', theyre: 'they are', hes: 'he is', shes: 'she is' };   // 识别结果常常不带撇号
  const NAMES = new Set(('sarah amy chen jie wang tong mike john wu binbin bin zhang peng sam zoom zip jones bobby tom' +
    ' toby tutu nana pit pat peck yinuo kai xiaoguo mingming shuai dongfang yutong luo lucky ma liang kong rong lili zhou yi').split(' '));   // 人名识别不准，不算分（第二行是外研社新版的人物）
  const toks = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean)
    .flatMap(w => String(CON[w] || (/^\d+$/.test(w) && NUM[+w]) || w).split(' ')).map(w => w.replace(/'/g, '')).filter(Boolean);
  const lev1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; };
  const same = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && lev1(a, b));
  /** 逐词比对（最长公共子序列）：返回 { words: [{w, ok}], score 0~1, miss: [没说对的词] } */
  function judge(expect, heard) {
    const ws = String(expect).split(/\s+/).filter(Boolean), E = [];
    ws.forEach((w, i) => toks(w).forEach(t => E.push({ t, i })));
    const H = toks(heard), n = E.length, m = H.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = same(E[i].t, H[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = new Set();
    for (let i = 0, j = 0; i < n && j < m;) { if (same(E[i].t, H[j]) && L[i][j] === L[i + 1][j + 1] + 1) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const okW = ws.map(() => true); let got = 0, tot = 0;
    E.forEach((e, k) => { if (NAMES.has(e.t)) return; tot++; if (hit.has(k)) got++; else okW[e.i] = false; });
    return { words: ws.map((w, i) => ({ w, ok: okW[i] })), score: tot ? got / tot : 1, miss: ws.filter((w, i) => !okW[i]).map(w => w.replace(/[^A-Za-z']/g, '')) };
  }
  const mask = (t, lv) => lv === 0 ? t : t.replace(/[A-Za-z]+/g, w => w[0] + '_'.repeat(Math.max(1, w.length - 1)));
  const castOf = w => (window.ES && ES.cast[w]) || { n: w === 'me' ? '我' : w, e: '🙂', c: '#888' };
  const CO = { tk: 0 }, KIDS = ['binbin', 'sarah', 'mike', 'john', 'amy', 'chenjie', 'wangtong', 'zhangpeng', 'sam', 'nana', 'tutu', 'pit', 'pat', 'mingming', 'lishuai', 'liluo', 'dongfang', 'wukai', 'zhangxg', 'zhangyinuo', 'pal', 'maliang', 'kongrong', 'playgirl', 'boy', 'littlebro', 'peck', 'toby', 'girl'];
  const uName = id => { const x = typeof EUN !== 'undefined' && EUN[String(id)]; return x && typeof uLabel === 'function' ? uLabel(x) : 'Unit ' + id; };
  const TEACH = () => (window.ES && ES.cast.white ? 'white' : 'mswang');
  const stopCo = () => { CO.tk++; XVoice.stop(); if (typeof Voice !== 'undefined') Voice.stop(); if (XEar.on && XEar.stopNow) XEar.stopNow(); };
  const bubble = (w, main, sub, me) => { const c = me ? { n: '我', e: '🧒', c: '#3D8FD1' } : castOf(w); return h('div', { class: 'co-b' + (me ? ' me' : ''), style: { '--c': c.c } }, h('div', { class: 'co-av' }, c.e), h('div', { class: 'co-tx' }, h('div', { class: 'co-n' }, c.n), main, sub || null)); };
  const scrollIn = el => { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { } };
  const WHY = { offline: '小墨老师没开，听不了你说话。大声说出来，再点"我说好了"。', nomic: '这台电脑没有麦克风。大声说出来，再点"我说好了"。', denied: '浏览器没允许用麦克风。大声说出来，再点"我说好了"。' };
  const PRAISE = ['Great! 说得真清楚！', 'Wonderful! 一个词都没漏！', 'Good job! 声音真好听！', 'Excellent! 像课本里的小朋友一样！'];
  /* ---------------- 1) 课文情景演练 ---------------- */
  const linesOf = s => s.shots.flatMap(sh => sh.items).filter(it => it.o !== undefined && it.t).sort((a, b) => a.o - b.o);   // 外研版的故事常常跨两页
  function rolePlay(body, u, scenes, pre) {
    if (!scenes.length) { body.append(h('p', null, '这个单元没有对话课文，试试"自由聊天"吧。')); return; }
    let sc = scenes.find(s => s.id === pre) || scenes[0], role = null, lv = +(localStorage.getItem('co-lv') || 0);
    const pick = h('div', { class: 'row co-row' }), roles = h('div', { class: 'bk-cast' }), hints = h('div', { class: 'row co-row' }), chat = h('div', { class: 'co-chat' }), go = h('button', { class: 'btn' }, '▶ 开始演练');
    const draw = () => {
      pick.innerHTML = ''; pick.append(h('span', { class: 'muted' }, '课文：'));
      scenes.forEach(s => pick.append(h('button', { class: 'btn sm ' + (s === sc ? 'soft' : 'ghost'), onclick: () => { stopCo(); sc = s; role = null; draw(); } }, (s.part ? s.part + ' · ' : '') + s.name)));
      const who = uniq(linesOf(sc).map(it => it.w));
      if (!who.includes(role)) role = who.find(w => KIDS.includes(w)) || who.find(w => w !== 'all' && w !== 'narr') || who[0];   // 默认演小朋友（不演旁白）
      roles.innerHTML = ''; roles.append(h('span', { class: 'muted', style: { alignSelf: 'center' } }, '我来演：'));
      who.forEach(w => { const c = castOf(w); roles.append(h('button', { class: w === role ? 'on' : '', style: { '--c': c.c }, onclick: () => { role = w; draw(); } }, h('span', { class: 'e' }, c.e), c.n)); });
      hints.innerHTML = ''; hints.append(h('span', { class: 'muted' }, '我的台词提示：'));
      ['看全句', '只看首字母', '只看中文'].forEach((t, i) => hints.append(h('button', { class: 'btn sm ' + (i === lv ? 'soft' : 'ghost'), onclick: () => { lv = i; localStorage.setItem('co-lv', i); draw(); } }, t)));
      chat.innerHTML = ''; chat.append(h('div', { class: 'co-sys' }, `我演 ${castOf(role).e} ${castOf(role).n}。其他角色由课本原声来演。轮到我时，点"🎤 我来说"，说完停一下，小墨就知道你说了什么。提示越少，越能记住！`));
      go.disabled = false;
    };
    go.onclick = async () => {
      stopCo(); const tk = CO.tk, lines = linesOf(sc), res = [], me = role;
      chat.innerHTML = ''; go.disabled = true;
      for (const it of lines) {
        if (tk !== CO.tk) return;
        if (it.w !== me && it.w !== 'all') {
          const b = bubble(it.w, h('div', { class: 'co-en' }, it.t), h('div', { class: 'co-zh' }, it.zh || '')); chat.append(b); scrollIn(b);
          await Voice.play(it.a); await sleep(300); continue;
        }
        const r = await myTurn(chat, it, lv, tk, sc);
        if (!r) return; res.push(r);
      }
      if (tk !== CO.tk) return;
      go.disabled = false;
      const avg = res.length ? res.reduce((a, r) => a + r.score, 0) / res.length : 0, stars = avg >= 0.9 ? 3 : avg >= 0.7 ? 2 : avg >= 0.4 ? 1 : 0;
      if (typeof markSec === 'function') markSec(sc.id, stars >= 2 ? 2 : 1);
      if (typeof Quest !== 'undefined' && Quest.coin && stars) try { Quest.coin(stars, '英语情景演练'); } catch (e) { }
      const box = h('div', { class: 'co-sum' }, h('div', { class: 'co-stars' }, '⭐'.repeat(stars) + '☆'.repeat(3 - stars)),
        h('div', null, `演完啦！${res.length} 句台词，平均说对 ${Math.round(avg * 100)}%。`),
        avg >= 0.85 && lv < 2 ? h('div', { class: 'co-tip' }, `🚀 太厉害了！下次试试"${['', '只看首字母', '只看中文'][lv + 1]}"，挑战更难的。`) : avg < 0.6 ? h('div', { class: 'co-tip' }, '💡 先点课本里的"🗣 跟读"多听几遍，再来演，会容易很多。') : null,
        h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => go.onclick() }, '🔁 再演一次'), h('button', { class: 'btn soft sm', onclick: () => { const who = uniq(lines.map(i => i.w)); role = who[(who.indexOf(role) + 1) % who.length]; draw(); scrollIn(roles); } }, '🎭 换个角色')));
      chat.append(box); scrollIn(box);
    };
    body.append(pick, roles, hints, h('div', { class: 'row co-row' }, go, h('button', { class: 'btn ghost sm', onclick: () => { stopCo(); draw(); } }, '⏹ 停')), chat);
    draw();
  }
  /** 轮到孩子说：按提示等级显示台词，点 🎤 说，逐词比对；听不了（没开服务/没麦克风）就"我说好了"自己核对 */
  function myTurn(chat, it, lv, tk, sc) {
    return new Promise(done => {
      const en = h('div', { class: 'co-en' }, lv < 2 ? mask(it.t, lv) : '（看中文，用英语说出来）'), res = h('div', { class: 'co-res' });
      const mic = h('button', { class: 'btn co-mic' }, '🎤 我来说'), self = h('button', { class: 'btn soft sm hide' }, '✓ 我说好了'), lis = h('button', { class: 'btn ghost sm' }, '🔊 听一听'), peek = h('button', { class: 'btn ghost sm' + (lv ? '' : ' hide') }, '👀 偷看一下'), skip = h('button', { class: 'btn ghost sm' }, '跳过');
      const b = bubble('me', en, h('div', null, h('div', { class: 'co-zh' }, it.zh || ''), h('div', { class: 'row co-row' }, mic, self, lis, peek, skip), res), true);
      chat.append(b); scrollIn(b);
      let tries = 0, best = 0, heard = '', peeked = false, listened = false, miss = []; const t0 = performance.now();
      let fin = false;
      const finish = score => {
        if (fin) return; fin = true;
        [mic, self, lis, peek, skip].forEach(x => x.remove()); en.textContent = it.t;
        if (window.Brain) Brain.attempt({ skill: 'say:' + (window.ED ? 'W' : '') + sc.id, name: `${uName(String(sc.id).split('-')[0])} ${sc.part ? sc.part + ' ' : ''}${sc.name}（说英语）`, ok: score >= 0.7, tries: Math.max(0, tries - 1), ms: performance.now() - t0, hint: peeked || listened, kind: '说', q: it.t, ans: heard });
        done({ it, score, heard, miss });
      };
      lis.onclick = () => { listened = true; Voice.play(it.a); };
      peek.onclick = () => { peeked = true; en.textContent = it.t; setTimeout(() => { if (en.isConnected && mic.isConnected) en.textContent = mask(it.t, Math.max(1, lv)); }, 2500); };
      skip.onclick = () => { if (XEar.on && XEar.stopNow) XEar.stopNow(); Voice.stop(); finish(0); };
      self.onclick = async () => { en.textContent = it.t; res.textContent = '听听课本里是怎么说的，和你说的一样吗？'; await Voice.play(it.a); finish(0.75); };
      const offline = why => { mic.classList.add('hide'); self.classList.remove('hide'); res.textContent = WHY[why] || WHY.offline; };
      if (!XEar.supported()) offline('nomic');
      mic.onclick = async () => {
        mic.disabled = true;
        const r = await XEar.listen({ lang: 'en', maxMs: 9000, onState: s => { mic.textContent = s === 'listen' ? '👂 在听……说完停一下' : s === 'think' ? '🤔 小墨在听写……' : '🎤 再说一次'; } });
        mic.disabled = false; mic.textContent = '🎤 再说一次';
        if (tk !== CO.tk) return done(null);
        if (fin) return;
        if (!r.ok) { if (WHY[r.why]) offline(r.why); else res.textContent = '没听清，靠近麦克风，大声一点再说一次～'; return; }
        tries++; heard = r.text; const J = judge(it.t, r.text); best = Math.max(best, J.score); miss = J.miss;
        res.innerHTML = ''; res.append(h('div', { class: 'co-words' }, ...J.words.map(x => h('span', { class: x.ok ? 'ok' : 'no' }, x.w))), h('div', { class: 'muted' }, '小墨听到：' + r.text));
        if (J.score >= 0.85) { res.append(h('div', { class: 'co-good' }, '🌟 ' + PRAISE[Math.floor(Math.random() * PRAISE.length)])); if (typeof Sfx !== 'undefined') Sfx.ok(); setTimeout(() => finish(J.score), 1100); }
        else if (tries >= 3) { res.append(h('div', { class: 'co-tip' }, '没关系！听一遍课本原声，我们接着演。')); await Voice.play(it.a); finish(best); }
        else { res.append(h('div', { class: 'co-tip' }, J.score >= 0.5 ? `差一点点！红色的词再说清楚一些：${J.miss.join('、')}` : '先听一遍，再跟着说。')); if (J.score < 0.5) { listened = true; Voice.play(it.a); } }
      };
    });
  }
  /* ---------------- 2) 自由聊天（大模型） ---------------- */
  const PERS = { zoom: 'a funny, kind bear', zip: 'a clever little squirrel', white: 'a kind English teacher', sarah: 'a friendly girl in the class',
    toby: 'a cheerful tiger who loves singing and jumping', tutu: 'a friendly boy in the class', nana: 'a friendly girl in the class who loves colours', mswang: 'a kind English teacher' };
  const sysOf = (pal, u, turns) => `You are ${castOf(pal).n}, ${PERS[pal] || 'a friendly character'} from the Chinese primary-school English textbook (${window.ED ? 'FLTRP, grade 3' : 'PEP, grade 3'}). You are chatting with a 9-year-old Chinese child in the first year of learning English.
Topic: ${uName(u.n)} "${u.title}". Words the child knows: ${u.words.map(w => w.w).join(', ')}. Sentences the child learned: ${u.exprs.map(e => e.en).join(' | ')}.
Rules:
1. Speak very simple English: 1-2 short sentences, at most 14 words in total. Use the unit words and sentences above, plus very common words (hello, yes, no, good, I, you, like, have, this, is, my, your).
2. Usually end with ONE easy question the child can answer with the sentences above. Every 3 or 4 turns, invite the child to ask you a question, e.g. "Ask me a question!".
3. Be warm, playful and encouraging. Never say "wrong".
4. "fb": a short tip in Chinese about the child's LAST message. If it had a mistake, or was in Chinese, give the correct English, e.g. "可以这样说：I have a pencil."; if it was good, praise one specific thing, e.g. "句子说得很完整！". Use "" for your first message.
5. "opts": 2-3 short English sentences the child could say next (each at most 6 words), using the unit sentences.
6. Keep everything kind and suitable for young children. If the child goes off topic or says something unkind, gently come back to the topic.${turns >= 10 ? '\n7. It is time to finish: praise the child, say a warm goodbye, and do not ask a new question.' : ''}
Reply with ONLY one JSON object: {"say": "...", "zh": "say 的中文意思", "fb": "...", "opts": ["...", "..."]}`;
  function freeChat(body, u) {
    let pal = localStorage.getItem('co-pal') || PALS[0][0], hist = [], turns = 0, busy = false, slow = false, zhOn = true;
    if (!PALS.some(p => p[0] === pal)) pal = PALS[0][0];
    const pals = h('div', { class: 'bk-cast' }), chat = h('div', { class: 'co-chat' }), opts = h('div', { class: 'row co-row co-opts' });
    const inp = h('input', { class: 'co-in', placeholder: '也可以在这里打字（英语）…', onkeydown: e => { if (e.key === 'Enter') sendT(); } });
    const mic = h('button', { class: 'btn co-mic' }, '🎤 说英语'), sendB = h('button', { class: 'btn ghost sm', onclick: () => sendT() }, '发送');
    const slowB = h('button', { class: 'btn ghost sm', onclick: () => { slow = !slow; slowB.textContent = slow ? '🐢 慢速：开' : '🐢 慢速：关'; } }, '🐢 慢速：关');
    const zhB = h('button', { class: 'btn ghost sm', onclick: () => { zhOn = !zhOn; chat.classList.toggle('nozh', !zhOn); zhB.textContent = zhOn ? '中文：显示' : '中文：藏起来'; } }, '中文：显示');
    const sendT = () => { const t = inp.value.trim(); if (!t) return; inp.value = ''; turn(t); };
    const drawPals = () => { pals.innerHTML = ''; pals.append(h('span', { class: 'muted', style: { alignSelf: 'center' } }, '和谁聊：')); PALS.forEach(([w, d]) => { const c = castOf(w); pals.append(h('button', { class: w === pal ? 'on' : '', style: { '--c': c.c }, title: d, onclick: () => { if (w !== pal) { pal = w; localStorage.setItem('co-pal', w); restart(); } } }, h('span', { class: 'e' }, c.e), c.n)); }); };
    const restart = () => { stopCo(); busy = false; hist = []; turns = 0; chat.innerHTML = ''; opts.innerHTML = ''; drawPals(); turn(null); };
    async function turn(text) {
      if (busy) return; busy = true; opts.innerHTML = ''; XVoice.stop(); const tk = CO.tk;
      if (text) {
        chat.append(bubble('me', h('div', { class: 'co-en' }, text), null, true)); hist.push({ role: 'user', content: text }); turns++;
        if (window.Brain) { Brain.ev('talk', { u: u.n, w: pal, n: toks(text).length }); if (/\?\s*$|^(what|how|where|who|can|do|does|is|are|may)\b/i.test(text.trim())) Brain.ask(text, `英语聊天 ${uName(u.n)}`); if (turns === 6) Brain.attempt({ skill: 'chat:' + (window.ED ? 'W' : '') + 'u' + u.n, name: `${uName(u.n)} 英语聊天`, ok: true, kind: '说' }); }
      } else hist.push({ role: 'user', content: '(The child just arrived. Say hello and start chatting about the topic.)' });
      const wait = h('div', { class: 'co-sys' }, `${castOf(pal).e} 正在想……`); chat.append(wait); scrollIn(wait);
      let j = null;
      try { const m = hist.slice(-12); while (m.length && m[0].role !== 'user') m.shift(); j = await XLLM.json({ system: sysOf(pal, u, turns), messages: m, max_tokens: 260 }); } catch (e) { j = null; }
      wait.remove(); busy = false;
      if (tk !== CO.tk) return;
      if (!j || !j.say) {
        hist.pop(); if (text) turns--;
        chat.append(h('div', { class: 'co-sys' }, XNet.ok === false ? '小墨老师没开，现在聊不了天。先运行"启动小墨老师"；也可以玩下面的问答练习。' : '刚才没连上，再说一次吧。'));
        if (XNet.ok === false) drill(chat, u); return;
      }
      hist.push({ role: 'assistant', content: JSON.stringify(j) });
      if (text && j.fb) chat.append(h('div', { class: 'co-fb' }, '💡 ' + j.fb));
      const say = String(j.say), b = bubble(pal, h('div', { class: 'co-en' }, say, h('button', { class: 'icon-btn sm', title: '再听一遍', onclick: () => XVoice.say(say, { voice: voiceOf(pal, slow) }) }, '🔊')), j.zh ? h('div', { class: 'co-zh' }, String(j.zh)) : null);
      chat.append(b); scrollIn(b);
      const os = [].concat(j.opts || []).filter(o => typeof o === 'string' && o.trim()).slice(0, 3);
      if (os.length) opts.append(h('span', { class: 'muted' }, '不知道说什么？照着说一句，或者点一下：'), ...os.map(o => h('button', { class: 'btn ghost sm', onclick: () => turn(o) }, o)));
      XVoice.say(say, { voice: voiceOf(pal, slow) });
    }
    mic.onclick = async () => {
      if (busy) return; mic.disabled = true;
      const r = await XEar.listen({ lang: 'en', maxMs: 10000, onState: s => { mic.textContent = s === 'listen' ? '👂 在听……说完停一下' : s === 'think' ? '🤔 听写中……' : '🎤 说英语'; } });
      mic.disabled = false; mic.textContent = '🎤 说英语';
      if (r.ok) turn(r.text); else chat.append(h('div', { class: 'co-sys' }, WHY[r.why] ? WHY[r.why].replace(/再点.*$/, '可以在下面打字。') : '没听清，再说一次吧。'));
    };
    if (!XEar.supported()) mic.classList.add('hide');
    body.append(pals, chat, opts, h('div', { class: 'row co-row co-input' }, mic, inp, sendB), h('div', { class: 'row co-row' }, slowB, zhB, h('button', { class: 'btn ghost sm', onclick: restart }, '🔄 重新开始')));
    drawPals();
    XNet.ping().then(ok => { if (ok) turn(null); else { chat.append(h('div', { class: 'co-sys' }, '小墨老师没开，自由聊天要先运行"启动小墨老师"。先来做问答练习吧！')); drill(chat, u); } });
  }
  /* ---------------- 3) 离线问答练习：课本原声提问 → 孩子说 → 看课本答案 ---------------- */
  function drill(box, u) {
    const ex = u.exprs || [], pairs = [];
    for (let i = 0; i < ex.length - 1; i++) if (/\?\s*$/.test(ex[i].en) && !/\?\s*$/.test(ex[i + 1].en)) pairs.push([ex[i], ex[i + 1]]);
    if (!pairs.length) { box.append(h('div', { class: 'co-sys' }, '这个单元可以先去"课文情景演练"练习说英语。')); return; }
    let k = 0; const area = h('div', { class: 'co-drill' }); box.append(area);
    const next = () => {
      if (k >= pairs.length) { area.append(h('div', { class: 'co-good' }, '🌟 问答练习做完啦！换一个单元，或者打开小墨老师来自由聊天。')); return; }
      const [q, a] = pairs[k++], ans = h('div', { class: 'hide' }, h('div', { class: 'co-en' }, a.en), h('div', { class: 'co-zh' }, a.zh || ''));
      const qb = bubble(TEACH(), h('div', { class: 'co-en' }, q.en), h('div', { class: 'co-zh' }, q.zh || '')); area.append(qb);
      const ok = h('button', { class: 'btn soft sm' }, '✓ 我说好了，看看课本怎么说');
      ok.onclick = async () => { ok.remove(); ans.classList.remove('hide'); await Voice.play(a.a); next(); };
      const mb = bubble('me', h('div', { class: 'co-en' }, '想一想，大声说出你的回答 🎙'), h('div', null, ans, h('div', { class: 'row co-row' }, ok)), true);
      area.append(mb); scrollIn(mb); Voice.play(q.a);
    };
    next();
  }
  /* ---------------- 单元里的"🤖 AI 陪练"页 ---------------- */
  window.tabCoach = function (panel, u, sub) {
    const U = typeof ESU !== 'undefined' && ESU[String(u.n)], scenes = U ? U.secs.filter(s => s.dlg && s.shots[0] && linesOf(s).length >= 2) : [];
    const st = h('div', { class: 'co-st muted' }, '正在看小墨老师在不在……'), modeBar = h('div', { class: 'row co-row' }), body = h('div', { class: 'co-body' });
    panel.append(h('h2', null, '🤖 AI 英语陪练'), h('p', { class: 'muted' }, '和课本里的人物说英语：先演一演课文对话，再自由聊一聊。说错了没关系，小墨会悄悄告诉你怎样说更好。'), st, modeBar, body);
    XNet.ping().then(ok => { st.textContent = ok ? (XNet.info && XNet.info.asr ? '🟢 小墨老师在线：对着麦克风说英语，小墨能听懂，还能陪你聊天。' : '🟢 小墨老师在线（没有语音识别，可以打字聊天）。') : '⚪ 小墨老师没开：课文演练可以说完点"我说好了"自己核对；想让 AI 听你说、陪你聊，要先运行"启动小墨老师"。'; });
    const setMode = m => { stopCo(); modeBar.innerHTML = ''; [['play', '🎭 课文情景演练'], ['chat', '💬 自由聊天']].forEach(([k, t]) => modeBar.append(h('button', { class: 'btn sm ' + (k === m ? '' : 'ghost'), onclick: () => setMode(k) }, t))); body.innerHTML = ''; (m === 'play' ? rolePlay : freeChat)(body, u, scenes, sub); };
    setMode(scenes.length && sub !== 'chat' ? 'play' : 'chat');
    App.cleanup.push(stopCo);
    if (window.XM) XM.setCtx({ subj: 'en', title: `${uName(u.n)} AI 英语陪练`, text: `本单元单词：${u.words.map(w => w.w).join(', ')}。句子：${u.exprs.map(e => e.en).join(' / ')}` });
  };
  window.coJudge = judge;   // 给自检脚本用
})();
