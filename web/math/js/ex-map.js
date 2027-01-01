'use strict';
/* ============ 课本例题 → 动画讲解（人教版三年级上下册，每一道例题） ============
   E(编号, 单元, 标题, 对应本领, 读题, 生成讲解)；编号 = 页码-例号，和 data/examples-*.js 对应 */
function E(id, unit, title, skills, read, build) {
  const d = (window.EXDATA || []).find(x => x.id === id) || { page: +id.split('-')[0], n: +id.split('-')[1] || 0, y0: 0.05, y1: 0.6, text: '' };
  EXAMPLES.push({ id, unit, title, skills, read: `课本第 ${d.page} 页${d.n ? '，例 ' + d.n : ''}：${read}`, build, page: d.page, n: d.n, y0: d.y0, y1: d.y1, text: d.text });
}
if (VOL === '上' && !window.ED) {   // 旧版上册；新版的例题在 ex-map-新.js
  E('3-0', 1, '认识秒', ['timeconv'], '计量很短的时间，常用秒。钟面上最长最细的针是秒针。', () => T_clock({ mode: 'sec', title: '1 分 = ? 秒', story: '秒针走一圈，分针走多少小格？我们看一看。' }));
  E('4-1', 1, '时、分的换算', ['timeconv'], '2 时 = 多少分？', () => T_clock({ mode: 'conv', n: 2, title: '2 时 = ? 分', story: '分针走一圈是多少分？时针走了多少？' }));
  E('5-2', 1, '计算经过的时间', ['elapsed'], '小明 8:05 离家，8:20 到校，用了多长时间？', () => T_elapsed({ from: [8, 5], to: [8, 20], who: '小明', title: '8:05 → 8:20，用了多长时间？', story: '小明 8 时 5 分离开家，8 时 20 分到学校。' }));
  E('10-1', 2, '两位数加两位数（口算）', ['mental2'], '一年级 35 + 34 个座位。你是怎样口算的？', () => T_mental({ a: 35, b: 34, op: '+' }));
  E('11-2', 2, '两位数减两位数（口算）', ['mental2'], '书签比折扇便宜多少元？45 − 28 怎样口算？', () => T_mental({ a: 45, b: 28, op: '-' }));
  E('14-3', 2, '几百几十加几百几十', ['hundreds'], '上午卖出 380 个钥匙扣，下午卖出 550 个，一共卖出多少个？', () => T_tensAdd({ a: 380, b: 550 }));
  E('15-4', 2, '估算：坐得下吗', ['estWord', 'estimate'], '一到三年级来了 223 人，四到六年级来了 234 人。影院有 445 个座位，坐得下吗？', () => T_est({ title: '223 + 234 和 445 比一比', story: '不用算出准确结果，估一估就能判断坐不坐得下。', items: [{ n: 223, r: 220, say: '223 比 220 多。' }, { n: 234, r: 230, say: '234 比 230 多。' }], approxExpr: '220 + 230', approx: 450, target: 445, tlabel: '座位', verdict: '220 + 230 = 450，已经比 445 多了。真实的人数比 450 还多，所以坐不下。', exactExpr: '223 + 234', exact: 457, after: '457 > 445，确实坐不下。' }));
  E('21-1', 3, '认识毫米', ['ruler'], '估一估数学书的长、宽和厚。数学书的厚度不到 1 厘米，怎么办？', () => T_len({ mode: 'mm', title: '1 厘米 = ? 毫米', story: '量比较短的东西，要用比厘米更小的单位。' }));
  E('23-2', 3, '认识分米', ['lenconv'], '在直尺上，指出 10 厘米的长度。', () => T_len({ mode: 'dm', title: '1 分米有多长', story: '10 厘米有多长？用手比一比。' }));
  E('23-3', 3, '长度单位的换算', ['lenconv'], '3 厘米 = ( ) 毫米，70 厘米 = ( ) 分米', () => T_conv({ big: '厘米', small: '毫米', f: 10, n: 3, title: '3 厘米 = ? 毫米', story: '1 厘米是 10 毫米。70 厘米里有几个 10 厘米呢？也是一样的想法。' }));
  E('26-4', 3, '认识千米', ['lenconv'], '运动场的跑道，1 圈是 400 米，2 圈半是 1000 米。', () => T_km({ title: '1 千米有多长', story: '计量比较长的路程，通常用千米作单位。' }));
  E('27-5', 3, '千米和米的换算', ['lenconv'], '3 千米 = ( ) 米，5000 米 = ( ) 千米', () => T_conv({ big: '千米', small: '米', f: 1000, n: 3, title: '3 千米 = ? 米', story: '1 千米是 1000 米。' }));
  E('27-6', 3, '估一估路程', ['unitpick'], '估一估从你家到学校大约有多远。', () => T_estDist({ title: '从家到学校有多远', story: '没有那么长的尺子，怎么知道有多远？' }));
  E('31-7', 3, '认识吨', ['unitpick'], '每袋粮食重 100 千克，10 袋重多少千克？', () => T_ton({ title: '1 吨有多重', story: '计量很重的东西，常用吨作单位。' }));
  E('32-8', 3, '吨和千克的换算', ['lenconv'], '4 吨 = ( ) 千克，3000 千克 = ( ) 吨', () => T_conv({ big: '吨', small: '千克', f: 1000, n: 4, title: '4 吨 = ? 千克', story: '1 吨是 1000 千克。' }));
  E('33-9', 3, '运煤方案（列表解决问题）', ['trucks'], '用载重 8 吨和 6 吨的车运 36 吨煤，每次都装满，怎样安排能恰好运完？', () => T_plan({ a: 8, b: 6, total: 36, title: '怎样恰好运完 36 吨煤？', story: '两种车可以一起用，有好多种安排，怎么一种都不漏掉？' }));
  E('37-1', 4, '三位数加法', ['colAdd'], '我国湿地有鸟类 271 种，爬行类 122 种，一共多少种？', () => T_colAdd({ a: 271, b: 122 }));
  E('37-2', 4, '加法：某一位满十进一', ['colAdd'], '鸟类 271 种，哺乳类 31 种，一共多少种？', () => T_colAdd({ a: 271, b: 31 }));
  E('38-3', 4, '连续进位加法和验算', ['colAdd', 'colCheck'], '某湿地有野生植物 445 种，野生动物 298 种，一共有多少种？', () => T_colAdd({ a: 445, b: 298, check: true }));
  E('41-1', 4, '三位数减法', ['colSub'], '五年级捐了 276 本，二年级捐了 124 本，五年级比二年级多捐多少本？', () => T_colSub({ a: 276, b: 124, check: false }));
  E('41-2', 4, '退位减法', ['colSub'], '一年级比四年级少捐多少本？217 − 98', () => T_colSub({ a: 217, b: 98 }));
  E('42-3', 4, '被减数中间有 0 的减法', ['colSub0', 'colSub'], '六年级比三年级多捐多少本？301 − 145', () => T_colSub({ a: 301, b: 145 }));
  E('43-4', 4, '估算还是精确计算', ['estChoose', 'estimate'], '护眼灯 166 元，吹风机 225 元，空调扇 558 元。大约要准备多少钱？', () => T_est({ title: '大约要准备多少钱？', story: '妈妈准备钱，要够用就行，可以往大了估；收银员收钱，就要精确计算。', items: [{ n: 166, r: 170 }, { n: 225, r: 230 }, { n: 558, r: 560 }], approxExpr: '170 + 230 + 560', approx: 960, exactExpr: '166 + 225 + 558', exact: 949, after: '准备 960 元一定够用。什么时候估、什么时候精确算，要看问题需要。' }));
  E('50-1', 5, '倍的认识', ['timesOf'], '一种有 2 根，另一种有 3 个 2 根。', () => T_times({ mode: 'see', a: 2, k: 3, A: '这一种', B: '那一种', u: '根', title: '什么是"倍"', story: '小兔拔萝卜，比一比两种萝卜的根数。' }));
  E('51-2', 5, '求一个数是另一个数的几倍', ['howManyTimes'], '扫地的有 4 人，擦桌椅的有 12 人。擦桌椅的人数是扫地的几倍？', () => T_times({ mode: 'div', a: 4, k: 3, A: '扫地', B: '擦桌椅', title: '12 是 4 的几倍？', story: '扫地的有 4 人，擦桌椅的有 12 人。' }));
  E('52-3', 5, '求一个数的几倍是多少', ['timesOf'], '跳棋 8 元，象棋的价钱是跳棋的 4 倍。象棋多少元？', () => T_times({ mode: 'mul', a: 8, k: 4, A: '跳棋', B: '象棋', title: '8 的 4 倍是多少？', story: '跳棋的价钱是 8 元，象棋的价钱是跳棋的 4 倍。' }));
}
if (VOL === '上' && !window.ED) {   // 旧版上册；新版的例题在 ex-map-新.js
  E('57-1', 6, '整十数乘一位数', ['mulOral'], '坐过山车每人 20 元，3 人需要多少钱？', () => T_tens({ a: 20, b: 3, op: '×' }));
  E('57-2', 6, '两位数乘一位数（口算）', ['mulOral'], '坐碰碰车每人 12 元，3 人需要多少钱？', () => T_mul1({ a: 12, k: 3, story: '12 × 3，就是 3 个 12。把 12 拆成 10 和 2 来想。' }));
  E('60-1', 6, '笔算乘法（不进位）', ['colMul'], '一共有多少支彩笔？12 × 3', () => T_mul1({ a: 12, k: 3, title: '12 × 3：乘法竖式' }));
  E('61-2', 6, '笔算乘法（进位）', ['colMul'], '一套连环画 16 本，王老师买了 3 套，一共多少本？', () => T_mul1({ a: 16, k: 3 }));
  E('62-3', 6, '先估再算', ['colMul', 'mulEst'], '9 箱饮料一共有多少瓶？每箱 24 瓶。', () => T_mul1({ a: 24, k: 9, est: '先估一估：20 × 9 = 180，30 × 9 = 270，24 × 9 一定在 180 和 270 之间。' }));
  E('66-4', 6, '0 和任何数相乘', ['mulZero'], '7 个盘子里一共有多少个桃子？', () => T_zero({ op: '×', n: 7, title: '0 × 7 = ?', story: '每个盘子里都没有桃子。' }));
  E('67-5', 6, '因数中间有 0 的乘法', ['mulZero'], '看台分 8 个区，每个区 604 个座位，一共多少个座位？', () => T_mul1({ a: 604, k: 8, story: '604 × 8。先估一估：600 × 8 = 4800，结果应该比 4800 多一些。' }));
  E('67-6', 6, '因数末尾有 0 的乘法', ['mulZero'], '买了 3 套科普丛书，每套 280 元，一共多少钱？', () => T_mul1({ a: 280, k: 3 }));
  E('70-7', 6, '估算：钱够吗', ['mulEst'], '门票每人 8 元，三（1）班 29 人去参观，带 250 元够吗？', () => T_est({ title: '29 × 8 和 250 比一比', story: '问"够不够"，可以先估一估。', items: [{ n: 29, r: 30, say: '29 比 30 少。' }], approxExpr: '30 × 8', approx: 240, target: 250, tlabel: '带的钱', verdict: '30 个人才要 240 元，29 个人比 240 元还少，带 250 元一定够。', exactExpr: '29 × 8', exact: 232, after: '232 < 250，够了。' }));
  E('71-8', 6, '归一问题', ['mulWord'], '妈妈买 3 个碗用了 18 元。如果买 8 个同样的碗，需要多少钱？', () => T_chain({ mode: 'unit', T: 18, n: 3, m: 8, item: '碗', title: '3 个碗 18 元，8 个碗多少钱？', story: '妈妈买 3 个碗用了 18 元。买 8 个同样的碗要多少钱？' }));
  E('72-9', 6, '归总问题', ['guizong', 'mulWord'], '6 元一个的碗买了 6 个，这些钱买 9 元一个的碗，可以买几个？', () => T_chain({ mode: 'total', p: 6, n: 6, p2: 9, item: '碗', title: '6 元 × 6 个，换成 9 元一个能买几个？', story: '6 元一个的碗，妈妈买了 6 个。用这些钱买 9 元一个的碗，可以买几个？' }));
  E('79-1', 7, '认识四边形', ['quad'], '把你认为是四边形的图形圈出来。', () => T_quad({ title: '什么样的图形是四边形', story: '这些图形里，哪些是四边形？' }));
  E('80-2', 7, '长方形和正方形的特点', ['quad'], '长方形和正方形有什么特点？', () => T_rect({ title: '长方形和正方形的特点', story: '量一量、比一比，找出它们的特点。' }));
  E('83-3', 7, '认识周长', ['perimRect'], '封闭图形一周的长度，是它的周长。', () => T_perimDef({ title: '什么是周长', story: '一片树叶，它的周长在哪里？' }));
  E('85-4', 7, '长方形和正方形的周长', ['perimRect', 'perimSq'], '长方形长 6 厘米、宽 4 厘米，正方形边长 5 厘米，周长各是多少？', () => T_perim({ w: 6, h: 4, title: '长 6 厘米、宽 4 厘米的长方形，周长是多少？', story: '周长就是一圈有多长。' }));
  E('86-5', 7, '拼图形：周长最短', ['perimTiles'], '用 16 张边长 1 分米的正方形纸拼长方形或正方形，怎样拼周长最短？', () => T_tiles({ n: 16, title: '16 张正方形纸，怎样拼周长最短？', story: '把 16 张正方形纸拼成长方形或正方形，有好几种拼法。' }));
  E('90-1', 8, '认识几分之一', ['fracRead'], '把一个月饼平均分成 2 份，每份是它的一半。', () => T_frac({ mode: 'unit', title: '认识几分之一', story: '两个小朋友分一个月饼，怎样分才公平？' }));
  E('91-2', 8, '折出 1/4', ['fracRead'], '拿一张正方形纸折一折，表示出它的 1/4。', () => T_frac({ mode: 'fold', title: '折一折，表示 1/4', story: '1/4 能折出来吗？' }));
  E('91-3', 8, '比较几分之一的大小', ['fracCmp'], '比一比：1/2 和 1/4，1/4 和 1/6。', () => T_frac({ mode: 'cmpUnit', a: 2, b: 4, title: '1/2 和 1/4，哪个大？', story: '同样大的月饼，一个分成 2 份，一个分成 4 份。' }));
  E('92-4', 8, '认识几分之几', ['fracRead'], '把正方形纸折成同样大的 4 份，涂上其中的一份或几份。', () => T_frac({ mode: 'many', title: '认识几分之几', story: '涂了不止一份，怎么用分数表示？' }));
  E('92-5', 8, '1 分米的十分之几', ['fracRead'], '把 1 分米长的彩条平均分成 10 份。', () => T_frac({ mode: 'tenth', title: '1 分米的 1/10', story: '1 分米平均分成 10 份。' }));
  E('93-6', 8, '分母相同的分数比大小', ['fracCmp'], '涂一涂，比一比：2/5 和 3/5，6/6 和 5/6。', () => T_frac({ mode: 'cmpSame', a: 2, b: 3, d: 5, title: '2/5 和 3/5，哪个大？', story: '分母一样的分数，怎么比？' }));
  E('96-1', 8, '同分母分数加法', ['fracAdd'], '一个西瓜，哥哥吃了 2/8，弟弟吃了 1/8，兄弟俩一共吃了这个西瓜的几分之几？', () => T_frac({ mode: 'add', a: 2, b: 1, d: 8, title: '2/8 + 1/8 = ?', story: '把西瓜平均切成 8 块，每块是 1/8。' }));
  E('96-2', 8, '同分母分数减法', ['fracAdd'], '5/6 − 2/6 = ?', () => T_frac({ mode: 'sub', a: 5, b: 2, d: 6, title: '5/6 − 2/6 = ?', story: '一张纸平均分成 6 份，涂了 5 份，去掉 2 份。' }));
  E('97-3', 8, '1 减几分之几', ['fracAdd'], '1 − 1/4 = ?', () => T_frac({ mode: 'one', b: 1, d: 4, title: '1 − 1/4 = ?', story: '1 是整个，怎么减去 1/4？' }));
  E('100-1', 8, '一些物体的几分之几', ['fracOf'], '6 个苹果平均分成 3 份，1 份是总数的几分之几？2 份呢？', () => T_fracSet({ total: 6, d: 3, k: 2, e: '🍎', title: '6 个苹果的 1/3 和 2/3', story: '分数不只能表示一个东西的几分之几，还能表示一些东西的几分之几。' }));
  E('101-2', 8, '求一个数的几分之几', ['fracOfN', 'fracOf'], '有 12 名学生，其中 1/3 是女生，2/3 是男生。男、女生各有多少人？', () => T_fracSet({ total: 12, d: 3, k: 2, e: '🧒', people: true, title: '12 人的 1/3、2/3 各是多少人？', story: '"1/3 是女生"，就是把 12 人平均分成 3 份，女生占 1 份。' }));
  E('104-1', 9, '集合：重叠问题', ['venn'], '参加跳绳的有 9 人，参加踢毽的有 8 人，参加这两项比赛的一共有多少人？', () => T_venn({ A: ['杨明', '陈东', '刘红', '李芳', '王爱华', '马超', '丁旭', '赵军', '徐强'], B: ['刘红', '于丽', '周晓', '杨明', '朱小东', '李芳', '陶伟', '卢强'], title: '参加两项比赛的一共多少人？', story: '三（1）班参加跳绳、踢毽比赛，有两张名单。' }));
}
if (VOL === '下' && !window.ED) {
  const school = [{ n: '操场', x: 0, y: 0, c: '#CDEBC5' }, { n: '教学楼', x: 0, y: -1 }, { n: '大门', x: 0, y: 1 }, { n: '体育馆', x: -1, y: 0 }, { n: '图书馆', x: 1, y: 0 }];
  const campus = [{ n: '食堂', x: -1, y: -1 }, { n: '教学楼', x: 0, y: -1 }, { n: '多功能厅', x: 1, y: -1 }, { n: '体育馆', x: -1, y: 0 }, { n: '图书馆', x: 1, y: 0 }, { n: '科技楼', x: -1, y: 1 }, { n: '存车处', x: 1, y: 1 }];
  const zoo = [{ n: '长颈鹿馆', x: -1, y: -1 }, { n: '猩猩馆', x: 0, y: -1 }, { n: '飞禽馆', x: 1, y: -1 }, { n: '象馆', x: -1, y: 0 }, { n: '狮虎山', x: 0, y: 0, c: '#CDEBC5' }, { n: '海洋馆', x: 1, y: 0 }, { n: '猴山', x: -1, y: 1 }, { n: '大门', x: 0, y: 1, c: '#FBE5E1' }, { n: '大熊猫馆', x: 1, y: 1 }];
  E('3-1', 1, '认识东、南、西、北', ['dirOpp', 'dirTurn'], '早晨，太阳在东方。面向东，背对着的方向是西。', () => T_dir({ mode: 'face', title: '东、南、西、北', story: '我们怎样知道东南西北？太阳会帮忙！' }));
  E('4-2', 1, '看示意图辨方向', ['mapDir'], '这是学校的示意图。教学楼在操场的北面，体育馆在操场的哪一面？', () => T_dir({ mode: 'map', places: school, title: '学校示意图', story: '把学校画成示意图，怎样看方向？', qs: [{ say: '教学楼在操场的北面，大门在操场的南面。', from: '操场', to: '教学楼' }, { say: '体育馆在操场的哪一面？', from: '操场', to: '体育馆', ask: { q: '体育馆在操场的哪一面？', opts: ['西面', '东面', '北面'], a: '西面', ok: '对！左西右东，体育馆在操场的西面。', no: '左边是西，体育馆在操场的西面。' } }, { say: '反过来说：操场在图书馆的西面，图书馆在体育馆的东面。', from: '图书馆', to: '操场' }] }));
  E('7-3', 1, '认识东北、西北、东南、西南', ['mapDir'], '多功能厅在校园的东北角。食堂、存车处、科技楼在校园的什么角？', () => T_dir({ mode: 'eight', places: campus, title: '八个方向', story: '只有东南西北四个方向，说不清楚角落里的地方，怎么办？', qs: [{ say: '多功能厅在校园的东北角，食堂在西北角，存车处在东南角，科技楼在西南角。', from: '图书馆', to: '多功能厅' }, { say: '食堂在存车处的哪个方向？', from: '存车处', to: '食堂', ask: { q: '食堂在存车处的哪个方向？', opts: ['西北', '东南', '东北'], a: '西北', ok: '对！从存车处看，食堂在左上方，是西北方向。', no: '从存车处看，食堂在左上方，是西北。' } }] }));
  E('8-4', 1, '看导游图', ['mapDir'], '小玲和小红在动物园大门口看导游图，怎样走去看大熊猫和长颈鹿？', () => T_dir({ mode: 'eight', places: zoo, title: '动物园导游图', story: '在大门口看导游图，说一说怎样走。', qs: [{ say: '大熊猫馆在大门的东面，向东走就到了。', from: '大门', to: '大熊猫馆' }, { say: '长颈鹿馆在西北角。可以先向北走到狮虎山，再向西北走。', from: '狮虎山', to: '长颈鹿馆', ask: { q: '长颈鹿馆在狮虎山的哪个方向？', opts: ['西北', '东北', '西南'], a: '西北', ok: '对！', no: '在狮虎山的左上方，是西北方向。' } }] }));
  E('11-1', 2, '整十数除以一位数', ['divOral'], '把 60 张彩色手工纸平均分给 3 人，每人分得多少张？', () => T_tens({ a: 60, b: 3, op: '÷' }));
  E('12-2', 2, '几百几十除以一位数', ['divOral'], '3 个班一共用了 120 张手工纸，平均每个班用了多少张？', () => T_tens({ a: 120, b: 3, op: '÷' }));
  E('12-3', 2, '两位数除以一位数（口算）', ['divOral'], '把 66 张手工纸平均分给 3 人，每人得到多少张？', () => T_tens({ a: 66, b: 3, op: '÷' }));
  E('13-4', 2, '除法的估算', ['divEst'], '李叔叔 3 天一共骑行 267 千米，平均每天大约骑行多少千米？', () => T_est({ title: '267 ÷ 3 大约是多少？', story: '问"大约"，不用算出准确结果。', items: [{ n: 267, r: 270, say: '267 接近 270。' }], approxExpr: '270 ÷ 3', approx: 90, exactExpr: '267 ÷ 3', exact: 89, after: '平均每天大约骑行 90 千米。', why: '估算除法，把被除数看成能被除数整除的、接近的整十或整百数。' }));
  E('17-1', 2, '笔算除法', ['div2'], '三年级 2 个班一共植树 42 棵，平均每班植树多少棵？', () => T_div({ n: 42, d: 2 }));
  E('18-2', 2, '笔算除法：十位有余数', ['div2'], '四年级 2 个班一共植树 52 棵，平均每班植树多少棵？', () => T_div({ n: 52, d: 2 }));
  E('19-3', 2, '三位数除以一位数', ['longDiv'], '一名快递员 2 天投递了 256 件快递，平均每天投递多少件？', () => T_div({ n: 256, d: 2 }));
  E('19-4', 2, '最高位不够除', ['longDiv'], '148 个石榴平均分给 6 个年级，每个年级分得多少个，还剩几个？', () => T_div({ n: 148, d: 6 }));
  E('25-5', 2, '0 除以一个数', ['divZero'], '0 ÷ 5 = ?', () => T_zero({ op: '÷', n: 5, title: '0 ÷ 5 = ?', story: '想一想：哪个数和 5 相乘得 0？' }));
  E('25-6', 2, '商中间有 0 的除法', ['divZero'], '小亮买了 2 套《中国古典名著》，一共 208 元，每套合多少钱？', () => T_div({ n: 208, d: 2 }));
  E('26-7', 2, '商末尾有 0 的除法', ['divZero'], '一根长跳绳 8 元，张老师用 245 元买长跳绳，可以买多少根，还剩多少钱？', () => T_div({ n: 245, d: 8 }));
  E('27-8', 2, '估算：装得下吗', ['divEst'], '一共收了 128 个菠萝，每箱装 6 个，18 个纸箱装得下吗？', () => T_est({ title: '18 个箱子能装下 128 个吗？', story: '问"装不装得下"，可以先估一估。', items: [{ n: 18, r: 20, say: '18 个箱子比 20 个少。' }], approxExpr: '6 × 20', approx: 120, target: 128, tlabel: '菠萝', verdict: '就算有 20 个箱子，也只能装 120 个，比 128 少；18 个箱子更装不下。', exactExpr: '6 × 18', exact: 108, after: '108 < 128，装不下。' }));
  E('34-1', 3, '复式统计表', ['table'], '统计一下本班同学最喜欢的运动项目（每人限选一项）。', () => T_table({ title: '把两张表合成一张', story: '男生和女生各做了一张统计表。' }));
  E('38-1', 4, '两位数乘一位数（口算）', ['mul2Oral'], '每筐有 16 盒草莓，3 筐有多少盒？', () => T_mul1({ a: 16, k: 3, story: '16 × 3，可以把 16 分成 10 和 6 来想。' }));
  E('39-2', 4, '乘整十数', ['mul2Oral'], '每袋有 6 个橙子，10 袋有多少个？', () => T_tens({ a: 10, b: 6, op: '×', title: '6 × 10 = ?', story: '6 × 10 和 10 × 6 一样多，就是 6 个十。' }));
  E('42-1', 4, '两位数乘两位数', ['mul2'], '一套书有 14 册，王老师买了 12 套，一共买了多少册？', () => T_mul2({ a: 14, b: 12 }));
  E('43-2', 4, '两位数乘两位数（进位）', ['mul2'], '48 个班，平均每班 37 人，每人一盒酸奶，一共需要多少盒？', () => T_mul2({ a: 37, b: 48, est: true }));
  E('47-3', 4, '连乘解决问题', ['mul2Word'], '一个月卖出 5 箱保温壶，每箱 12 个，每个 45 元，一共卖了多少钱？', () => T_chain({ mode: 'mul3', n: 5, m: 12, p: 45, u: '元', title: '5 × 12 × 45 = ?', story: '一共卖了多少钱？先求什么？' }));
  E('48-4', 4, '连除解决问题', ['chainDiv'], '60 人平均分成 2 队，每队再平均分成 3 组，每组有多少人？', () => T_chain({ mode: 'div3', T: 60, n: 2, m: 3, title: '60 ÷ 2 ÷ 3 = ?', story: '分了两次，每组有多少人？' }));
  E('55-1', 5, '面积的意义', ['areaUnit'], '观察黑板面和课桌面，说说哪一个面比较大。', () => T_area({ mode: 'meaning', title: '什么是面积', story: '摸一摸、比一比。' }));
  E('55-2', 5, '比较面积的大小', ['areaUnit'], '两个图形，哪个面积大？重叠也比较不出来，怎么办？', () => T_area({ mode: 'compare', title: '哪个面积大？', story: '用眼睛看不出来，怎么比？' }));
  E('57-3', 5, '面积单位', ['areaUnit'], '常用的面积单位有平方厘米、平方分米和平方米。', () => T_area({ mode: 'units', title: '面积单位', story: '量面积要用统一的单位。' }));
  E('60-4', 5, '长方形的面积', ['areaRect'], '一个长方形长 5 厘米，宽 3 厘米。它的面积是多少？', () => T_area({ mode: 'rect', w: 5, h: 3, title: '长方形的面积 = ?', story: '不想一个一个数，有没有快办法？' }));
  E('61-5', 5, '估计面积', ['areaEst'], '利用数学书封面的面积，估计你的课桌面的面积。', () => T_area({ mode: 'desk', title: '估一估课桌面', story: '课桌面有多大？用数学书来估。' }));
  E('64-6', 5, '面积单位的进率', ['areaConv'], '边长 1 分米的正方形，面积是多少平方厘米？', () => T_area({ mode: 'dm2', title: '1 平方分米 = ? 平方厘米', story: '同一个正方形，用两种单位来量。' }));
  E('65-7', 5, '面积单位换算', ['areaConv'], '交通标志牌近似正方形，边长 80 厘米，面积大约多少平方厘米？合多少平方分米？', () => T_area({ mode: 'sign', w: 80, title: '80 × 80 平方厘米合多少平方分米？', story: '算出面积，再换单位。' }));
  E('66-8', 5, '铺地砖', ['tiles'], '客厅长 6 米、宽 3 米，用边长 3 分米的地砖铺满，一共要多少块？', () => T_area({ mode: 'floor', title: '一共要多少块地砖？', story: '地砖和客厅的单位不一样，怎么办？' }));
  E('71-1', 6, '年、月、日', ['monthDays'], '观察年历，记录每月的天数。', () => T_cal({ mode: 'months', title: '大月和小月', story: '一年有几个月？每个月有几天？' }));
  E('72-2', 6, '平年和闰年', ['leap'], '观察 2013—2024 年 2 月的天数，你发现了什么？', () => T_cal({ mode: 'leap', title: '平年和闰年', story: '2 月有时 28 天，有时 29 天。' }));
  E('77-3', 6, '24 时计时法和经过的时间', ['h24', 'dayCount'], '上午 9 时发车，下午 6 时到站，小红要坐多长时间的火车？', () => T_h24({ from: 9, to: 18, title: '上午 9 时到下午 6 时，经过几小时？', story: '上午、下午都有 9 时、6 时，怎样说才不会弄混？' }));
  E('85-1', 7, '认识小数', ['decLen'], '小华身高 1 米 3 分米，只用"米"作单位怎样表示？', () => T_dec({ mode: 'm', title: '1 米 3 分米 = ? 米', story: '不够 1 米的部分，怎样用米来表示？' }));
  E('86-2', 7, '小数的大小比较', ['decCmp'], '四名男生的跳高成绩：0.8 米、1.2 米、1.1 米、0.9 米，给他们排名次。', () => T_dec({ mode: 'cmp', list: [['小明', 0.8], ['小刚', 1.2], ['小强', 1.1], ['小林', 0.9]], title: '跳高成绩排名次', story: '谁跳得最高？' }));
  E('89-3', 7, '简单的小数加减法', ['decAdd'], '0.8 元和 0.6 元，一共多少钱？贵多少钱？', () => T_dec({ mode: 'money', title: '0.8 + 0.6 = ?', story: '小数加减，可以想成元和角。' }));
  E('90-4', 7, '用小数解决问题：钱够吗', ['decWord', 'decAdd'], '小丽有 10 元，买了 6.8 元的东西，还想买 2.5 元和 0.6 元的，钱够吗？', () => T_dec({ mode: 'change', title: '钱够吗？', story: '先算剩多少，再看够不够。' }));
  E('94-1', 8, '组成没有重复数字的两位数', ['digitsCombo'], '用 0、1、3、5 能组成多少个没有重复数字的两位数？', () => T_combo({ mode: 'digits', nums: [0, 1, 3, 5], title: '0、1、3、5 能组成几个两位数？', story: '怎样写才能不重复、不遗漏？' }));
  E('95-2', 8, '搭配衣服', ['combo'], '每次上装和下装各选 1 件，一共有多少种搭配方法？', () => T_combo({ mode: 'clothes', A: 2, B: 3, title: '有几种穿法？', story: '2 件上装，3 件下装。' }));
  E('96-3', 8, '比赛场次', ['matches'], '三年级 4 个班进行足球比赛，每 2 个班踢一场，一共要踢多少场？', () => T_combo({ mode: 'games', n: 4, title: '4 个班一共踢几场？', story: '每 2 个班都要踢一场。' }));
}
/* ============ 练习题 → 讲解：用这道题自己的数来讲（"不会？看动画"） ============ */
(() => {
  const N = p => nums(p.q || ''), sub = p => /[−-]/.test(String(p.q || '').replace(/<[^>]+>/g, ''));
  const fr = q => [...String(q).matchAll(/(\d+)\s*\/\s*(\d+)/g)].map(m => [+m[1], +m[2]]);
  Object.assign(EXP, {
    colAdd: p => p.col && T_colAdd({ a: p.col.top, b: p.col.bot }),
    colSub: p => p.col && T_colSub({ a: p.col.top, b: p.col.bot }),
    colMul: p => p.col && T_mul1({ a: p.col.top, k: p.col.bot }),
    mulZero: p => p.col ? T_mul1({ a: p.col.top, k: p.col.bot }) : T_zero({ op: '×', n: 7, title: '0 × 7 = ?', story: '每个盘子里都没有桃子。' }),
    colCheck: p => { const [a, b] = N(p); return a && b ? (/\+/.test(String(p.q).split('，')[0]) ? T_colAdd({ a, b, check: true }) : T_colSub({ a, b, check: true })) : null; },
    mental2: p => { const [a, b] = N(p); return a > 9 && b > 9 && a < 100 && b < 100 ? T_mental({ a, b, op: sub(p) ? '-' : '+' }) : null; },
    hundreds: p => { const [a, b] = N(p); return a && b && !(a % 10) && !(b % 10) ? T_tensAdd({ a, b, op: sub(p) ? '-' : '+' }) : null; },
    divOral: p => { const [a, b] = N(p); if (!a || !b || b > 9) return null; const t = Math.floor(a / 10); return !(a % 10) || (a < 100 && !(t % b) && !((a % 10) % b)) ? T_tens({ a, b, op: '÷' }) : T_div({ n: a, d: b }); },
    longDiv: p => { const [a, b] = N(p); return a && b && b < 10 ? T_div({ n: a, d: b }) : null; },
    mul2: p => { const [a, b] = N(p); return a > 9 && b > 9 && a < 100 && b < 100 ? T_mul2({ a, b, est: a * b > 300 }) : null; },
    mul2Oral: p => { const [a, b] = N(p); if (!a || !b) return null; if (b === 10) return T_tens({ a: 10, b: a, op: '×' }); if (!(a % 10) && b < 10) return T_tens({ a, b, op: '×' }); if (!(a % 10) || !(b % 10)) return T_zeroTail({ a, b }); return b < 10 ? T_mul1({ a, k: b }) : null; },
    mulOral: p => { const [a, b] = N(p); if (!a || !b || b > 9) return null; return !(a % 10) ? T_tens({ a, b, op: '×' }) : T_mul1({ a, k: b }); },
    timesOf: p => { const [a, k] = N(p); return a && k ? T_times({ mode: 'mul', a, k, A: `${a}`, B: '它的 ' + k + ' 倍', mu: '', title: `${a} 的 ${k} 倍是多少？`, story: `${a} 的 ${k} 倍，就是 ${k} 个 ${a}。` }) : null; },
    howManyTimes: p => { const [b, a] = N(p); return a && b && !(b % a) ? T_times({ mode: 'div', a, k: b / a, A: `${a}`, B: `${b}`, mu: '', title: `${b} 是 ${a} 的几倍？`, story: `${b} 里面有几个 ${a}？` }) : null; },
    perimRect: p => { const n = N(p); return T_perim(n.length >= 2 && n[0] <= 12 && n[1] <= 10 ? { w: Math.max(n[0], n[1]), h: Math.min(n[0], n[1]), title: '长方形的周长' } : { w: 6, h: 4, title: '长方形的周长' }); },
    perimSq: p => { const a = N(p)[0] || 5; return T_perim({ w: Math.min(a, 10), h: Math.min(a, 10), sq: true, title: `边长 ${Math.min(a, 10)} 厘米的正方形周长` }); },
    fracAdd: p => { const f = fr(p.q); if (/^\s*1\s*[−-]/.test(String(p.q)) && f[0]) return T_frac({ mode: 'one', b: f[0][0], d: f[0][1], title: `1 − ${f[0][0]}/${f[0][1]}` }); if (f.length < 2 || f[0][1] !== f[1][1]) return null; return T_frac({ mode: sub(p) ? 'sub' : 'add', a: f[0][0], b: f[1][0], d: f[0][1], title: `${f[0][0]}/${f[0][1]} ${sub(p) ? '−' : '+'} ${f[1][0]}/${f[1][1]}` }); },
    fracCmp: p => { const f = fr(p.q); if (f.length < 2) return null; if (f[0][0] === 1 && f[1][0] === 1) return T_frac({ mode: 'cmpUnit', a: f[0][1], b: f[1][1], title: `1/${f[0][1]} 和 1/${f[1][1]}` }); return f[0][1] === f[1][1] ? T_frac({ mode: 'cmpSame', a: f[0][0], b: f[1][0], d: f[0][1], title: '分母相同，比一比' }) : null; },
    fracRead: () => T_frac({ mode: 'many', title: '认识几分之几', story: '涂色部分怎么用分数表示？' }),
    fracOf: p => { const [t, d] = N(p); return t && d && !(t % d) && t <= 24 ? T_fracSet({ total: t, d, k: 1, title: `${t} 的 1/${d} 是多少？`, story: `把 ${t} 个平均分成 ${d} 份。` }) : null; },
    venn: () => T_venn({ A: ['杨明', '陈东', '刘红', '李芳', '王爱华', '马超', '丁旭', '赵军', '徐强'], B: ['刘红', '于丽', '周晓', '杨明', '朱小东', '李芳', '陶伟', '卢强'], title: '重叠问题', story: '两张名单，有的人在两张名单上都有。' }),
    timeconv: () => T_clock({ mode: 'conv', n: 2, title: '1 时 = 60 分', story: '时、分、秒之间是 60 的关系。' }),
    elapsed: () => T_elapsed({ from: [8, 5], to: [8, 20], title: '经过的时间', story: '小明 8:05 离家，8:20 到校。' }),
    ruler: () => T_len({ mode: 'mm', title: '认识毫米', story: '1 厘米里藏着 10 个小格。' }),
    lenconv: () => T_len({ mode: 'dm', title: '长度单位', story: '毫米、厘米、分米、米之间是什么关系？' }),
    quad: () => T_quad({ title: '四边形', story: '什么样的图形是四边形？' }),
    areaRect: p => { const n = N(p); return T_area({ mode: 'rect', w: n[0] && n[0] <= 9 ? n[0] : 5, h: n[1] && n[1] <= 6 ? n[1] : 3, title: '长方形的面积', story: '面积就是铺满要几个 1 平方厘米。' }); },
    areaConv: () => T_area({ mode: 'dm2', title: '面积单位的进率', story: '1 平方分米里有多少个 1 平方厘米？' }),
    areaPerim: () => T_tiles({ n: 12, title: '面积一样，周长一样吗？', story: '用 12 个小正方形拼长方形。' }),
    monthDays: () => T_cal({ mode: 'months', title: '大月和小月', story: '哪些月是 31 天？' }),
    leap: () => T_cal({ mode: 'leap', title: '平年和闰年', story: '2 月有几天？' }),
    h24: () => T_h24({ from: 9, to: 18, title: '24 时计时法', story: '下午的时刻怎么用 24 时计时法表示？' }),
    dayCount: () => T_h24({ from: 9, to: 18, title: '经过的时间', story: '从上午 9 时到下午 6 时。' }),
    decLen: () => T_dec({ mode: 'm', title: '用小数表示长度', story: '1 米 3 分米是多少米？' }),
    decMoney: () => T_dec({ mode: 'money', title: '元、角和小数', story: '8 角是多少元？' }),
    decCmp: () => T_dec({ mode: 'cmp', list: [['小明', 0.8], ['小刚', 1.2], ['小强', 1.1], ['小林', 0.9]], title: '比较小数', story: '谁跳得最高？' }),
    decAdd: () => T_dec({ mode: 'money', title: '小数加减', story: '0.8 + 0.6 = ?' }),
    combo: () => T_combo({ mode: 'clothes', A: 2, B: 3, title: '搭配', story: '2 件上装，3 件下装。' }),
    dirOpp: () => T_dir({ mode: 'face', title: '东南西北', story: '早晨，太阳在东方。' }),
    dirTurn: () => T_dir({ mode: 'face', title: '东南西北', story: '转一转身，方向变了吗？' }),
    table: () => T_table({ title: '复式统计表', story: '两张表怎么合成一张？' }),
    estimate: p => { const [a, b] = N(p); if (!a || !b) return null; const ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
      return T_est({ title: `${a} + ${b} 大约是多少？`, story: '问"大约"，不用算出准确结果。把每个数看成和它接近的整百数。', items: [{ n: a, r: ra }, { n: b, r: rb }], approxExpr: `${ra} + ${rb}`, approx: ra + rb, exactExpr: `${a} + ${b}`, exact: a + b, after: `和估的 ${ra + rb} 很接近。` }); },
    mulEst: p => { const [a, k] = N(p); if (!a || !k) return null; const r = Math.round(a / 100) * 100;
      return T_est({ title: `${a} × ${k} 大约是多少？`, story: `把 ${a} 看成和它接近的整百数，再乘 ${k}。`, items: [{ n: a, r }], approxExpr: `${r} × ${k}`, approx: r * k, exactExpr: `${a} × ${k}`, exact: a * k }); },
    divEst: p => { const [n, d] = N(p); if (!n || !d || d > 9) return null; const t = Math.round(n / (10 * d)) * 10 * d;
      return T_est({ title: `${n} ÷ ${d} 大约是多少？`, story: `把 ${n} 看成和它接近、又能被 ${d} 整除的整十数。`, items: [{ n, r: t }], approxExpr: `${t} ÷ ${d}`, approx: t / d, why: '估算除法，把被除数看成能被除数整除的、接近的整十或整百数。' }); },
    mulWord: p => { const n = N(p); if (/照这样/.test(p.q) && n.length >= 3) return T_chain({ mode: 'unit', T: n[1], n: n[0], m: n[2], item: '盒', u: '支', title: `${n[0]} 盒 ${n[1]} 支，${n[2]} 盒多少支？`, story: '照这样，就是每盒一样多。先求什么？' });
      return n[0] && n[1] && n[1] < 10 ? T_mul1({ a: n[0], k: n[1], story: `求 ${n[1]} 个 ${n[0]} 是多少，用乘法。` }) : null; },
    divWord: p => { const [a, b] = N(p); return a && b && b < 10 && a > b ? T_div({ n: a, d: b }) : null; },
    divZero: p => { const [a, b] = N(p); return a && b && b < 10 && a > b ? T_div({ n: a, d: b }) : T_zero({ op: '÷', n: 5, title: '0 ÷ 5 = ?', story: '想一想：哪个数和 5 相乘得 0？' }); },
    divCheck: p => { const [a, b] = N(p); return a && b && b < 10 ? T_div({ n: a, d: b, title: `${a} ÷ ${b}：再算一遍，看看对不对` }) : null; },
    readclock: p => { const e = p.ex || { h: 8, m: 25 }; return T_clock({ mode: 'read', h: e.h, m: e.m, title: '钟面上是几时几分？', story: '读钟面，先看哪根针？' }); },
    wordAdd: p => { const e = p.ex; return e ? T_bar(Object.assign({ title: e.mode === 'more' ? '科技书有多少本？' : '还要付多少元？', story: e.mode === 'more' ? '"比故事书多"，谁多？画个线段图看一看。' : '一共多少钱，已经付了多少，还要付多少？画个线段图。' }, e)) : null; },
    code: p => { const e = p.ex; return e ? T_code({ code: e.code, parts: e.parts, title: '数字编码', story: '一串数字里藏着好多信息，怎么看懂？' }) : null; },
    /* 第二批本领（skills-plus2.js）：题目里带 ex，直接用这道题的数 */
    estWord: p => { const e = p.ex; if (!e) return null; const { a, b, S, fit } = e, r = x => fit ? Math.ceil(x / 10) * 10 : Math.floor(x / 10) * 10, ra = r(a), rb = r(b);
      return T_est({ title: `${a} + ${b} 和 ${S} 比一比`, story: '问"坐不坐得下"，不用算出准确结果，可以先估一估。', items: [{ n: a, r: ra, say: `${a} 比 ${ra} ${fit ? '少' : '多'}。` }, { n: b, r: rb, say: `${b} 比 ${rb} ${fit ? '少' : '多'}。` }], approxExpr: `${ra} + ${rb}`, approx: ra + rb, target: S, tlabel: '座位',
        verdict: fit ? `往大估是 ${ra + rb}，也不超过 ${S}；真实的人数比这还少，坐得下。` : `往小估已经是 ${ra + rb}，比 ${S} 多；真实的人数比这还多，坐不下。`, exactExpr: `${a} + ${b}`, exact: a + b, after: `${a + b} ${fit ? '<' : '>'} ${S}，${fit ? '确实坐得下' : '确实坐不下'}。` }); },
    estChoose: p => { const e = p.ex || { xs: [166, 225, 558], up: [170, 230, 560], s: 960 };
      return T_est({ title: '大约要准备多少钱？', story: '准备的钱要够用，可以往大估；收银员收钱，就要精确计算。', items: e.xs.map((n, i) => ({ n, r: e.up[i] })), approxExpr: e.up.join(' + '), approx: e.s, exactExpr: e.xs.join(' + '), exact: e.xs.reduce((a, b) => a + b, 0), after: `准备 ${e.s} 元一定够用。什么时候估、什么时候精确算，要看问题需要。` }); },
    colSub0: p => p.col && T_colSub({ a: p.col.top, b: p.col.bot }),
    trucks: p => { const e = p.ex || { A: 8, B: 6, T: 36 }; return T_plan({ a: e.A, b: e.B, total: e.T, title: `怎样恰好运完 ${e.T} 吨？`, story: `用 ${e.A} 吨和 ${e.B} 吨的车运 ${e.T} 吨，每次都装满。有好多种安排，怎么一种都不漏掉？` }); },
    guizong: p => { const e = p.ex || { p: 6, n: 6, p2: 9, item: '碗' }; return T_chain({ mode: 'total', p: e.p, n: e.n, p2: e.p2, item: e.item, title: `${e.p} 元 × ${e.n}，换成 ${e.p2} 元一个能买几个？`, story: '钱数不变。要先求什么？' }); },
    perimTiles: p => { const n = (p.ex && p.ex.n) || 16; return T_tiles({ n, title: `${n} 张正方形纸，怎样拼周长最短？`, story: `把 ${n} 张正方形纸拼成长方形或正方形，有好几种拼法。` }); },
    fracOfN: p => { const e = p.ex; return e ? T_fracSet({ total: e.total, d: e.d, k: e.k, e: e.e, people: e.people, title: `${e.total} 的 ${e.k}/${e.d} 是多少？`, story: `${e.k}/${e.d}，就是把 ${e.total} 平均分成 ${e.d} 份，取其中的 ${e.k} 份。` }) : null; },
    div2: p => { const [a, b] = N(p); return a && b && b < 10 ? T_div({ n: a, d: b }) : null; },
    chainDiv: p => { const e = p.ex || { T: 60, b: 2, c: 3 }; return T_chain({ mode: 'div3', T: e.T, n: e.b, m: e.c, w1: e.w1, w2: e.w2, wu: e.wu, title: `${e.T} ÷ ${e.b} ÷ ${e.c} = ?`, story: '分了两次，每一份是多少？先算什么？' }); },
    tiles: p => T_area(Object.assign({ mode: 'floor', title: '一共要多少块地砖？', story: '地砖和屋子用的单位不一样，怎么办？' }, p.ex ? { ...p.ex, room: '屋子' } : {})),
    areaUnit: p => T_area({ mode: (p.ex && p.ex.mode) || 'units', title: '面积和面积单位', story: '面积是什么？用什么来量？' }),
    decWord: p => T_dec(Object.assign({ mode: 'change', title: '钱够吗？', story: '先算剩多少，再看够不够。' }, p.ex || {})),
    digitsCombo: p => { const nums = (p.ex && p.ex.nums) || [0, 1, 3, 5]; return T_combo({ mode: 'digits', nums, title: `${nums.join('、')} 能组成几个两位数？`, story: '怎样写才能不重复、不遗漏？' }); },
    matches: p => { const n = (p.ex && p.ex.n) || 4; return T_combo({ mode: 'games', n, title: `${n} 个班一共踢几场？`, story: `${n} 个班，每 2 个班都要踢一场。` }); }
  });
})();
