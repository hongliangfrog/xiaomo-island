# 共用引擎的追加改动记录
| 时间 | 书号 | 文件 | 改了什么 | 为什么 |
|---|---|---|---|---|
| 2026-11-05 | 4上 | web/math/js/math.js | GRADE；MBOOK 按年级；填空键盘按答案出现新键；p.eq 判对（value/frac/ratio/set）；fr()/frS()/cnNum 等 | 四到六年级要输入分数、负数、比、百分数 |
| 2026-11-05 | 4上 | web/math/js/diag.js | plainQ 先把 data-say 换成读法 | 竖排分数要能朗读 |
| 2026-11-05 | 4上 | web/math/js/math-app.js | 首页标题用 GRADE；GRADE 页面有"去上/下册"和"换一本书"；Brain.catalog 在 GRADE 页面总是登记 | 新页面的导航 |
| 2026-11-05 | 4上 | web/math/js/quest-sx.js | Quest.vol = window.BOOK；闯关标题用 GRADE | 关卡 id 带书号，不和三年级撞 |
| 2026-11-05 | 4上 | web/math/css/math.css | 追加 .fr/.xk/.eq-tip/.lab2d-*/.grade-sel | 分数竖排、新键、2D 实验室 |
| 2026-11-05 | 4上 | web/math/js/hi-kit.js（新） | E()、画图工具、lab2d、cnNum | 四到六年级数学共用 |
| 2026-11-05 | 4上 | web/shared/fonts/wenkai*.woff2 | 重新生成字体子集（2932 字，旧版备份在 .agents/tasks/hi-sx-4s/backup/） | 新页面用到新字 |
| 2026-11-05 | 4下 | web/math/js/math.js | p.eq 加 'text'（写法必须一样） | 化简小数、写成三位小数 |
| 2026-11-05 | 4下 | web/math/js/hi-kit.js | 把 tfSkill、bigN、barSVG、TF 从 skills-4上 移到 hi-kit | 各书共用 |
| 2026-11-05 | 5上 | web/math/js/hi-kit.js | 共用小数工具 fx、ds、rdec、roundStr、cnDec、dadd、dpl、dmul，实验室小工具 LB、LNOTE、press4 | 五年级小数乘除、各书实验室 |
| 2026-11-06 | 5下 | web/math/js/hi-kit.js | D.mline：一行算式里的分数竖排（'3/4'、'2又1/3'、'[2 × 4]/[3 × 4]'），文字里的空格换成不换行空格 | 分数加减、通分的讲解黑板 |
| 2026-11-06 | 5下 | web/math/js/math.js | 设了 GRADE 时，讲解朗读用 plainQ(p.explain)（分数读成“四分之三”）；三年级不变 | 分数的讲解要读得对 |
| 2026-11-06 | 6上 | web/math/js/hi-kit.js | factors、isPrime、lcmN、fstr、mstr、FS、KF 从 skills-5下.js 挪进来 | 六年级也要用；skills-5下.js 会登记五下的本领，不能在别的页面加载 |
| 2026-11-06 | 6下 | web/math/js/hi-kit.js | PI、pi（π 取 3.14）从 skills-6上b.js 挪进来；E() 多一个 o.tag（卡片上的“新知”可以换成“复习”） | 六下的圆柱圆锥也要用 π；整理和复习的讲解卡片 |
| 2026-11-06 | 6下 | web/math/js/math-app.js | 例题卡片：e.n ? 例几 : (e.tag \|\| '新知') | 同上；三年级的例题没有 tag，显示不变 |
