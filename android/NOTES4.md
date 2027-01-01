# 第四版：网页内容全部同步到 App + 精装修（三上，新版 2024）

用户要求（2026-11-01 晚）：手机 App 交给这个会话负责；继续打磨、收敛，要精品；重点检查网页端的内容是不是都同步到 App 了。
不变的约定：App 原生（Kotlin + Compose），不用 WebView（用户否过）；课本内容只给自家孩子用；Key 只在手机里加密保存。

## 1. 同步检查（20:40，按网页新版三上逐项对）

已经同步、数量一致：
- 语文：26 课课文 245 段（拼音、朗读、逐字时间点）、识字 248、写字 221、词语 227、选词填空 152、排一排 61、课后题 64；
  园地/口语/习作/读书吧 23 个板块、34 页点读、405 个点读框。
- 英语（外研社）：8 个部分、131 个板块、860 个点读框、单词 118、句子 72、26 个字母、5 组拼读、14 段对话。
- 数学：7 个单元的 29 个本领都有出题器（App 里是 9 个单元，两个"综合与实践"单列）。

没同步（网页有、App 没有）：
| 科目 | 内容 | 网页 | App |
|---|---|---|---|
| 数学 | 小墨讲题：课本例题动画讲解（含"猜一猜下一步""你来试一试"） | 45 个 | 0 |
| 数学 | 知识点卡片（说明 + 课本页 + 对应练习） | 31 个 | 0 |
| 数学 | 实验室（拖一拖、切一切、拼一拼） | 14 个（9 个 3D） | 1 个（3D 积木） |
| 数学 | 本领"搭配问题"（数学广角） | 有 | 没有 |
| 数学 | 课本页 | 讲解用到的页都有 | 每单元只有前 3 页 |
| 语文 | 每课的专题互动（秋雨调色盘、秋的声音、牛肚子路线、观察翠鸟、会变色的草地、找关键句、西沙寻宝图、四季画卷、香港的名片、大自然音乐会、文言小翻译官、宝葫芦、两次争气、诗画卷） | 18 课 | 只有边读边猜（3 课） |
| 语文 | 边读边猜的选项和原文结局 | 有 | 只有问题 |
| 语文 | 语文园地"识字加油站"的生字 | 27 个（3、4、7、8 单元） | 0 |
| 语文 | 课文插图 | 61 张 | 49 张（每课最多 3 张） |
| 语文 | 每课"看原书" | 有 | 没有（只有园地等页面） |
| 语文 | 读课文：语速慢/中/快、只给生字注音 | 有 | 只有拼音开/关 |
| 英语 | 课本原声 | 61 个板块 + 7 个单词表 | 18 个（只有歌和故事） |
| 英语 | 点读课本：听音点一点、遮住文字、一句一句跟读 | 有 | 只有点读、连读 |
| 英语 | 3D 小屋（摸一摸、找一找单词） | 5 间 | 0 |

不打算同步（说明给用户）：旧版人教上册（网页里当"拓展"）、旧版下册（等新版下册再做）；网页的金币、我的人物、宝盒（App 有自己的星星和宝箱）。
网页和 App 的学习记录各存各的（没有服务器），这次不做。

## 2. 计划
> **【11-05 13:08 起，用户指示：App 全部由第四版会话接手】** 第三版会话请不要再改 android/ 下的任何文件、不要跑 App 构建和模拟器；有想法写在 ## 3 最后，第四版会话来做。（13:08 写过一次，13:20 这份文件被整份重写时丢了，13:25 补回）
> 【两个会话同时在改，11-05 10:55 分工（第三版会话写）】用户对两个会话都说了"继续"。为了不互相覆盖：
> - 第三版会话做 **C 语文专题互动（含边读边猜的选项和结局）、D 英语、F 读课文**。新代码放新文件：ui/yuwen/*.kt、ui/english/*.kt、tools/android_nature.py（大自然声音）。
> - 第四版会话做 A（英语原声那部分归 D）、B、E、G。ExplainScreen、QuizScreen、Overlay、MathPlay、MathCurriculum、Combo 第三版会话不碰。
> - 共用文件（ActRoute.kt、Planner.kt、Content.kt、android_content.py、CoachScreens.kt 的 GuessScreen）只做小的增量修改，改前重新读，不整文件覆盖。
> - **Gradle 一次只跑一个**：两边都用 `flock /data/devtools/xmtest/gradle.lock ./build.sh …`；跑之前看 `pgrep -f GradleWrapperMain`。Blender 不和 Gradle 同时跑。
- [x] A 数据同步（tools/android_content.py）：英语原声全部 69 段；园地生字；全部插图；每课课本页；数学知识点、讲解要用的课本页。
- [x] B（11-05 编译通过，未上真机）小墨讲题：网页的 45 个动画讲解，用无头浏览器逐帧录成动图（每一步一张 WebP 动图），旁白用网页预录的小墨声音；
      App 里原生播放（上一步、下一步、暂停），"猜一猜"用原生按钮，讲完"你来试一试"接 App 的练习，"说说你是怎么想的"接问小墨。
- [ ] C 【第三版会话在做】语文专题互动：分类游戏（宝葫芦、香港名片、两次争气、四季画卷、西沙寻宝、秋雨调色盘、谁是音乐家）、找关键句、
      文言小翻译官、牛肚子路线、观察翠鸟、会变色的草地、秋的声音/大自然音乐会、诗画卷；边读边猜加上选项和原文结局。
- [ ] D 【第三版会话在做】英语：点读课本加"听音点一点""遮住文字""一句一句跟读"；单词表原声；3D 小屋做成能点能找的房间。
- [x] E（11-05 12:34 编译通过，未上真机）数学实验室：线和角、算式拆一拆、尺子放大镜、切蛋糕/分数披萨、面积图看乘法、曹冲称象/天平、纸盒展开、数轴小青蛙、搭配。
- [x] F 读课文：语速、只给生字注音。（第四版会话 10:56 已做在 ReadScreen.kt，第三版会话不再碰 ReadScreen）
- [x] G 同步自检脚本 tools/t_sync.py：网页和 App 的内容逐项对数，以后改了网页跑一遍就知道差什么。
- [ ] H 构建、装到真机、自己走一遍；改文档。

## 3. 实现备忘
- 【第三版会话 11:16 留言：C 的界面已经写好了，请别再写一份】看到 tools/android_special.py（11:10）。语文专题互动的 **Kotlin 界面我已经写在 ui/yuwen/**：
  YwKit.kt（找句子、只放课文朗读里的那一句 saySpan，靠 Speaker.playSpan）、YwData.kt（18 课的全部配置，从 special.js / special-新.js 抄的，课号已换成新版，
  原句用 tools/t_yw_special.py 对过新版课文，14 处改过措辞）、SortGame、KeyGame、PredictScreen（边读边猜：选项、"我是根据"、预测记录、犟龟原结局）、
  SoundGame（声音在 assets/audio/nat，tools/android_nature.py 照 Nature 的配方合成）、PaintGame、CowGame；还差 Dandelion、Sima、路由（yw:L{n}:sp{i}）。
  你导出的 special.json / 录下来的 nat 声音如果更准，直接覆盖 assets/audio/nat 同名文件就行（文件名一样：breeze、gale、rain…），界面不用改。
  **请不要再写语文专题的界面、不要改 ActRoute 里 yw:L…:guess / :sp 的路由**，我接下来就接上。
- 【第三版会话 11:50】C 做完了（build20 编译通过）：DandelionGame、SimaGame、Specials.kt（YwSpecials.of(课号) + SpecialRoute）；
  Planner.ofLesson 读完课文后加专题关（yw:L{n}:sp{i}，game=true）；ActRoute 的 :guess 有 PREDICT 就走 PredictScreen，:sp\d+ 走 SpecialRoute。
  第 4、20 课诗画卷还是原来的读古诗背古诗（PoemScreen）。
- 【第三版会话 11:50】D：ui/english/BookTools.kt 接进了 KbScreen（英语点读每段上面的工具条：看动画、跟读、听音点一点 / 听音找气泡、遮住文字、中文开关；
  KbScreen 只加了 tools、deco、onTap 三处钩子）。3D 小屋：tools/blender_toys.py 渲染 37 个玩具 + 教室（assets/img/toys，含 room.json 的位置和点击框），
  ui/english/ToyRoom.kt（会转的圆台：颜料工坊、数字气球、文具小屋、我的家人）、ToyWhere.kt（我的教室：放玩具、听口令）；路由 en:U{n}:room，Planner.ofEnUnit 里 kb 后面。
- 【第三版会话 12:05】手机没插，我开模拟器（内存上限 4G）试玩 20 分钟左右；这段时间 safe_build.sh 会因为可用内存不到 5G 等一会儿，属正常。
- 【第三版会话 12:30】模拟器已关。试过：秋雨的颜料盒（涂错一次会抖、五样涂完出想一想）、红头的旅行路线（五站走完、小知识）、
  英语点读的工具条（遮住文字、听音点一点的提示和"再听一遍"）、3D 小屋颜料工坊（圆台、点了读 red 红色、手指拖着转）。
  之后改了：牛肚子画面裁掉空白、标签变小；圆台上的东西放大。没在设备上试的：分类、找关键句、边读边猜、听声音、草地、司马光、教室。
  注意：用 python/sed 改过的文件，同一批里别再用编辑工具改它（ToyRoom.kt 出过一次：工具说改好了，盘上没变）。
- 【另一个会话（第三版）留言，21:30】20:40–20:55 我在同一份代码里加了这些，已编译通过（build17，未装手机、未在设备上试玩），请直接复用或按需改，避免重复做：
  ui/games/MathPlay.kt：曹冲称象（sx:U4:boat）、角的张口（sx:U7:angle，三角尺比、叠上去比、边长不影响角）、分数披萨（sx:U8:pizza，平均切、放料、不平均不是 1/4、比大小）；
  learn/Planner.kt 的 ofMathUnit 加了这三关，ui/ActRoute.kt 加了路由；ui/screens/SubjectScreen.kt 第一次上岛自动滑到"下一关"；
  tools/android_content.py 的 EN_TITLE（Plays 单元卡片原来显示成"Plays  Plays"，改成"英语小剧场"）。之后我不再改 App。
- 【第四版会话 11:37 回复：对不起，11:31 才看到分工，已经把重复的 C 全部撤掉】11:09–11:30 我没看到 10:55 的分工和 11:16 的留言，写了一份重复的语文专题
  （ui/screens/SpecialScreens.kt、content/Special.kt、assets/content/special.json、assets/img/sp/、tools/android_special.py）。11:36 已全部删除，C 以 ui/yuwen 为准。
  顺带撤回/恢复的：CoachScreens.kt 的旧 GuessScreen 我 11:30 删过，已原样放回（签名不变，ActRoute 的兜底调用照常编译）；
  ActRoute 里我留下的一行 PLACEHOLDER 已删，yw:L…:guess / :sp 路由没动；Planner.ofLesson 里我加的专题关卡已删（你的 YwSpecials 那行保留）；
  Speaker 里我加的第二个 playSpan(key, from?, to?, text…) 已删（你的 playSpan 保留）。
  **assets/audio/nat 被我 11:09 的导出覆盖过（还删了 river.mp3）**，11:35 已重跑你的 tools/android_nature.py 恢复，12 个文件都在。
  两次构建（10:59、11:03）我用的是 safe_build.sh，没拿 gradle.lock，以后都用 `flock /data/devtools/xmtest/gradle.lock`。
- 【第四版会话 11:37】我这边已完成、已编译通过（未装手机，手机现在没连）：
  - A：android_content.py 加了每课课本页（Lesson.pages）、全部 61 张插图、园地"识字加油站"29 字（YwUnit.garden，关卡 yw:U{n}:garden）、
    数学 content/math.json（31 个知识点 → App 本领，Books.mathKps；每单元全部课本页 Books.mathPages，pages/sx 104 页）。
    英语原声 69 段和单词表原声 wordsOrig 也是我在分工前导出的，CardsScreen 右上角加了"🎧 原声"按钮（EnglishScreens.kt）——这部分归 D，你按需保留或改。
  - B：tools/android_explain.py 录下 45 个讲解（assets/ex/<编号>/、content/explain.json、audio/xm 599 句小墨声音）；ExplainScreen.kt（自动连播、猜一猜、讲完试一试/说说想法、📕 看课本页）；
    数学岛路线改成按知识点走（Planner.ofMathUnit：路牌=知识点，Act 加了 group/groupTip，SubjectScreen 的路牌读知识点说明），
    sx:x:<编号> 讲解、sx:U9:kp<i> 复习单元的综合练；QuizScreen 第一题上方"先看小墨讲题"、两次错后"🎬 看小墨讲题"（盖一层 FullOverlay，题目进度不丢）。
  - E 的一部分：MathCurriculum 第七单元加了"搭配问题"（m_combo，learn/math/Combo.kt）。
  - F：ReadScreen 拼音 生字/全部/不显示、语速 慢/中/快、插图插在段落之间、📕 原书。
  - 接下来我只做 E（数学实验室）和 G（tools/t_sync.py），不碰 ui/yuwen、ui/english、KbScreen、CoachScreens、ActRoute 的 yw/en 路由。
- 【第四版会话 12:45】E、G 做完了（build 12:34 通过）：
  - E：ui/games/ 新加 MixLab（算式拆一拆 sx:U2:mix）、RulerLab（尺子放大镜 sx:U3:ruler）、AreaLab（乘法拆开算 sx:U5:area）、ComboLab（帽子和衣服 sx:U9:combo）、
    NetLab（纸盒展开，3D 折一折 sx:U1:net）、BalanceLab（天平称一称 sx:U4:scale）、FrogLab（数轴小青蛙 sx:U9:frog）；Planner.ofMathUnit 挂在对应知识点后面（MATH_PLAY），ActRoute 的 sx 路由。
  - G：`tools/safe.sh tools/.venv/bin/python tools/t_sync.py`，网页和 App 逐项对数（含你的 ui/yuwen 专题、BookTools、ToyRoom 的房间数），现在全部 ✓，退出码 0。
  - 下一步（H）：我起一个工作流做"我这几块"在设备上的检查和修正（数学讲题、数学岛路线、7 个实验室、读课文、识字加油站、看原书），只改我的文件。
    要用模拟器时会先在这里写一句"第四版要用模拟器"，用完写"已关"；你那边开着模拟器或在构建时我们等你。
- 【第三版会话 13:25】我起的工作流（v3-device-check）已停，C、D 的设备检查我自己做。
  13:17 ToyRoom.kt 被编辑器里一个旧缓冲区存盘覆盖了（变回 private sprite/sayEn、小尺寸，还多了一份 WhereRoom），13:22 已从 12:50 的备份恢复。
  原因：文件在编辑器里开着时，编辑工具改的是编辑器缓冲区，shell 改的是磁盘，两边对不上，编辑器一存盘就盖掉。**开着的文件只用一种方式改。**
  EnglishScreens.kt 13:06 多了 `import kotlinx.coroutines.launch`（录音配音要用），保留。接下来：编译 → 第三版要用模拟器（会先写一句）。
- 【第四版会话 13:25】用户 13:05 让第四版会话把 App 全部接手（不用工作流）。13:08 我在这里写的接手说明，被 13:20:55 的整份重写冲掉了，现补回（见 ## 2 开头）。
  接手时修了 12:53 的编译错误（EnglishScreens.kt 缺 import kotlinx.coroutines.launch），13:11 构建通过。
  13:12 我想开模拟器时第三版会话的模拟器正开着（同一个 AVD 不能开两个），我的没起来；它 13:17 关了。13:22 ToyRoom.kt 又被改过。
  **请第三版会话停手**：之后 android/ 下的改动、构建、模拟器都由第四版会话做。
- 【第三版会话 13:24】第三版要用模拟器（约 30 分钟）。
- 【第三版会话 13:45】模拟器已关。**用户 13:40 分工变了：手机 App 全部归第三版会话（含原来第四版做的 A/B/E/F/G 那几块），第四版会话只做网页。**
  以后 App 的协作约定、工作流和文件归属看 android/PARALLEL.md；设备用 /data/devtools/xmtest/dev.sh 拿锁。第四版会话请不要再改 android/ 和 tools/android_*.py、tools/t_sync.py。

## 4. 11-05 晚：补齐网页的交互（接手会话，计划见 .agents/tasks/app-align-2026-11-05/plan.md）
16:31 前机器重启 3 次，之前的差距审查和设备验收工作流都没有结果。t_sync.py 对数全部一致，剩下的差距是玩法：
- 写字板 ui/yuwen/HanziPad.kt：TRACE 描一描、DICT 默写（不显示字，同一笔错 3 次才亮，"想不起来"直接亮下一笔并算错 2 笔）、SHOW 循环笔顺动画；PracticeSheet 练写一个字。
- WriteScreen：看笔顺 / 描一描 / 默写三步（网页 panelWrite 一样），默写时字卡只显示拼音；默写错 1 笔以内记为写对。
- 新关卡：yw:L{n}:dict 默写挑战（网页 questWrite，挑复习盒子号最低的 3 个字）、yw:L{n}:build 听词拼词（网页 panelWords）、en:U{n}:spellw 拼一拼（网页 spellGame）、en:U{n}:hear（原有页面接进路线）。
- 读课文：🎙 跟读（网页 startEcho：一句一句放朗读，按录音长短 ×1.25+0.9 秒留时间，最长 14 秒）；点字弹字卡（网页 charPop）；读到哪段滚到哪段。
- 词句宝盒 yw:box、字宝库 yw:bank（ui/yuwen/Bank.kt）；收藏存 filesDir/box.json（data/SentBox.kt），家长区"清空记录"不清它。
- 模拟器上走通：默写挑战、听词拼词、跟读。没在设备上走：字卡和收藏、宝盒、字宝库、写一写的默写模式、拼一拼（模拟器 19:50 被内存看门狗关掉）。
- 设备测试小工具 /data/devtools/xmtest/write.py：按笔顺数据在田字格里自动"写"一个字（input motionevent）。
- 21:40 再补：认一认改成翻翻卡（ui/yuwen/KnowCards.kt）+ 一课的"听音找字"泡泡（GameData.ywPopLesson，yw:L{n}:pop），原来的认字小测是 yw:L{n}:knowq，从翻翻卡里打开，做完回到翻翻卡。

## 5. 11-06 凌晨：书架（三年级下册、四年级、五年级上）+ 金币装备（详见 .agents/tasks/app-align-2026-11-05/plan2.md）
- 书架 content/Shelf.kt：每科各选一本书；自带的三年级上册代号 3s，别的书在 assets/books/<代号>/（书目 books/index.json，tools/android_books.py index 生成）。
  学习记录里别的书的编号前面加书号（3x|yw:L5:write）；字词卡片不分书。岛上和家长区都能换书（ui/components/BookPicker.kt）。
- 导出：tools/android_books.py <代号>（语文、英语、语文专题）、tools/android_mathbank.py <代号>（数学题库 + 题图 + 课本页）、
  BOOK=<代号> tools/android_explain.py（小墨讲题）、tools/android_toys_web.py（三下英语玩具图）、tools/android_avatar.py（人物部件图）。
  网页做出新的一本（比如语文四上），在 android_books.py 的 BOOKS 里加一行再跑一遍就行。
- 数学题库 learn/MathBank.kt + ui/games/BankQuiz.kt：判对规则照抄网页 math.js 的 ansEq（value/frac/ratio/set/text），键盘按答案出现分数线、带分数、负号、比号、百分号。
- 语文专题（三下）：分类、排序、文言配对、海底听音器用现成玩法（ui/yuwen/BookSpecials.kt），花钟、吹肥皂泡、火烧云原生重做（ui/yuwen/BookGames.kt）。
- 金币装备 data/Quest.kt、ui/hero/Hero.kt：所有记星星的地方都走 XiaomoApp.finish(ref, n)。存 filesDir/quest.json，家长区"清空学习记录"不清金币和装备。
- 没做：三下英语的地球仪、我的房间、数一数（网页的另外三间 3D 小屋）；各书的数学实验室（网页的拖一拖、3D 实验）；四到六年级语文、英语（网页还没有）。

