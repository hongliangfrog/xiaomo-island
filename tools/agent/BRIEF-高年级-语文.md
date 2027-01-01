# 语文（统编版）四到六年级：每本书的任务说明

一个工作流做一本书（书号由启动它的那句话给出，下面用 `{BOOK}` / `{G}` / `{V}` / `{code}` 表示，例：`4上` / `四` / `上` / `4s`）。先读 `<PROJECT_ROOT>/tools/agent/CONTRACT-高年级.md`（命名、文件归属、加锁、防死机、大模型规则，一定遵守）。

工作区：`<PROJECT_ROOT>`（下面的相对路径都相对它）。

## 目标

把统编版语文 `{G}年级{V}册` 做进"学习岛"网站的语文岛：页面 `web/chinese/{G}年级{V}册.html`，质量和三年级新版上册（`web/chinese/新版上册.html`）一样高：精美、有趣、能互动，2D 精致，地图和装饰用 Blender 做的 3D 渲染。

## 必读

- `总结报告.md` 第 3、4、5 节（三年级语文有什么、做到什么程度、怎么测的）。
- `tools/agent/PROGRESS-新版.md`（新版三年级语文是怎么做的）。
- 教材 PDF：`textbooks/people/{G}年级/语文/*{V}册.pdf`；复刻 `web/books/{G}年级{V}册/语文/`（已建好）。
- 目录：`tools/chinese/books_hi.py`（`load('{BOOK}')` 给出单元、课、口语交际/习作/语文园地等板块、书末识字表/写字表/词语表的书页码；OFF=5，PDF 页 = 书页 + 5。用之前对着 PDF 核对一遍，有错就在你自己的脚本里覆盖，**不要改 books_hi.py**，别的书也在用）。

## 现有代码（读懂再用，三年级行为不能变）

- 数据管线（三年级的，按 `VOL` 环境变量分支，写死了三年级的目录）：
  - `tools/chinese/extract.py`：PDF 文字层按字体抽内容（正文 FZKT 楷体、拼音 Hanyu 字体要用 PINYIN_MAP 转、古诗题 FZS3/HY、注释/阅读提示 FZFS、课后题 FZSS 14 号）；`parse_tables` 抽书末识字表/写字表/词语表，`parse_lesson` 抽正文段落和课文注音（ruby）、课后题、阅读提示、出处、注释，`parse_poems` 抽古诗（题目、作者、诗句、注释）→ `tools/chinese/content-{VOL}.json`。函数读模块级全局变量（PDF、OFFSET、UNITS、LESSONS、TABLES、POEM_LESSONS、VERSE、MARGINS），可以 import 以后改这些全局变量来复用。四到六年级的 PDF 字体、版式可能不同，要核对。六上、六下没有识字表。
  - `tools/chinese/images.py`：抽每课插图 → `web/chinese/media/img/*.webp` + `images-{VOL}.json`。
  - `tools/chinese/build_data.py`：content + images → `web/chinese/data/content-{VOL}.js`（`window.YW = {units, lessons, ui, offset, vol}`）、语音任务 `tts_jobs-{VOL}.json`、本书汉字 `chars-{VOL}.json`、笔顺分桶 `data/hz/bNN.js`（所有 chars-*.json 的并集）。组词顺序：本课词语表 > 课文里的常用词 > 别课词语表 > 词典；`WORD_FIX` 是人工组词。
  - `tools/chinese/extras.py`：口语交际、习作、语文园地、快乐读书吧、习作例文逐页抽段落（带位置）→ `data/extras-{VOL}.js`（`window.YWX`）+ 朗读任务。
  - `tools/chinese/tts.py`：edge-tts 合成（旁白 zh-CN-XiaoxiaoNeural，小墨 zh-CN-XiaoyiNeural，带词边界）→ `media/audio/<md5>.mp3` + `data/audio.js`（`window.AUD[key] = [时长ms, [[开始ms, 字起点, 字终点]…]]`）。新书要写自己的 `data/audio-{BOOK}.js` 和 `tools/chinese/tts_marks-{BOOK}.json`，不要写三年级的 audio.js、tts_marks.json。
  - `tools/chinese/fonts.py`：字体子集（扫全站）。`tools/chinese/blender_map.py`、`blender_props_xia.py`：三年级语文岛地图的 Blender 渲染（8 个单元岛）→ `media/img/map*.webp` + `data/spots.js`（`window.MAP_SPOTS = [{n,x,y,r}]`，按图片比例的坐标）。
- 页面模板：`web/chinese/新版上册.html`（看脚本加载顺序、`window.UNIT_NAME`、`window.UNIT_ICO`、第一次打开时搬旧记录的写法——新书不需要搬）。
- `web/chinese/js/app.js`：路由（首页地图、单元页、课文页 6 个学习站 read/know/write/words/play/think、字宝库 bank、词句宝盒 box、复习 review、家长 parent）；`BOOKDIR` 现在写死 `三年级${VOL}册${新版}`，首页标题、地图图片、上下册链接也写死三年级（引擎负责人会改成认 GRADE/BOOK）。学习站：没有识字表的书 know 站自动不出现。
- 专题互动：`SPECIAL[课号] = { name, play: [{ ico, name, desc, run(panel, l, back, done) }] }`。通用玩法：`sortGame(panel, cfg, back, done, l)`（分类）、`choiceRun`（选择题）、`orderGame`（排序）、`clozeGame`（选词填空）；`web/chinese/js/special.js` 里还有 `predictReader`（边读边猜，PREDICT 表）、`keyGame`（找关键句，KEYS 表）、`sayPhrase`。例子见 `web/chinese/js/special-新.js`（宝葫芦、香港、一定要争气）。
- 闯关 `web/chinese/js/quest-yw.js`；小墨 `web/shared/agent/`。
- 测试：`tools/t_yw_new.py`、`tools/t_yw_special.py`、`tools/t_yw.py`（三年级）；基线 `.agents/tasks/ai_learn-yuwen-grade456-2026-11-05/`。

## 这本书要交付的

1. **内容抽取**（自己的脚本 `tools/yw_hi_{code}_*.py`）：每课正文段落、课文注音、古诗词（按首切分，题目、作者、诗句、注释）、文言文、现代诗（按行）、阅读提示、课后题、出处、注释；书末识字表、写字表、词语表（按课和语文园地）。打印每课统计并和书末表核对：识字数、写字数、词语数要和书上一致；随机抽 5 课和 PDF 逐句对照。→ `tools/chinese/content-{BOOK}.json`。
2. **插图、单元图**：文件名以 `{BOOK}` 开头 → `web/chinese/media/img/`。
3. **数据**：`web/chinese/data/content-{BOOK}.js`、`extras-{BOOK}.js`（所有口语交际、习作、语文园地、快乐读书吧、习作例文、综合性学习页面能点读）、语音 `audio-{BOOK}.js`（课文每段、每首诗、生字、词语、课后题、园地页面都有朗读；古诗文用更慢的语速）。笔顺分桶按约定加锁做并集。
4. **古诗词和文言文**：每首诗、每篇文言文都有逐句白话译文、重点字词解释、朗读停顿（大模型起草；程序校验诗句和课本一字不差；人工抽查），在读一读里能看、能听、能背（遮字背诵）。
5. **✨ 专题互动**：每一课至少一个（精读课必须有，略读课尽量有），紧扣这一课和这一单元的语文要素（单元导语页的 ◎ 目标）。例：四上第二单元提问策略（把问题按角度分类）、五上第二单元阅读速度（计时读 + 理解题）、六上第三单元有目的地阅读、五上第五单元说明方法分类、五下第五单元人物描写方法、四下第三单元现代诗（诗行排序、仿写）、神话和民间故事（情节梳理、缩写）、名著（人物关系）、文言文（断句、字义）。卡片里引用的句子必须在课文里一字不差找到（写校验脚本，全部通过）。三年级新版 26 课有 21 个专题，这本书不少于这个比例。
6. **综合性学习**（如五下"遨游汉字王国"、六下"难忘小学生活"、四下"轻叩诗歌大门"、六下"奋斗的历程"，以本书目录为准）：做成能互动的页面（字谜、谐音、汉字演变、诗歌朗读会、时间轴……）。
7. **地图**：用 Blender 渲染这本书的语文岛地图（8 个单元岛，造型对应单元主题，风格和三年级的 `web/chinese/media/img/map.webp` 一致），`media/img/map-{BOOK}.webp`（宽 ≤ 1920）+ `data/spots-{BOOK}.js`。单元名、图标用 `books_hi.py` 里的。
8. **页面** `web/chinese/{G}年级{V}册.html`（按约定设 GRADE/VOL/BOOK/STORE_KEY=`yw{code}-v1`，加载本书的数据、专题、地图点位；页面模板以 `tools/agent/READY-语文.flag` 里写的为准）。闯关每课一关、复习、字宝库、宝盒、家长页、小墨上下文都能用。
9. **测试**：`BOOK={BOOK} tools/t_hi_yw.py`（引擎负责人建的通用测试）+ 本书的 `tools/t_hi_yw_{code}.py`：所有路由（首页、每个单元、每课 × 每个学习站、每个专题、每个园地页、复习、字宝库、宝盒、家长、闯关）0 个 pageerror / console error；所有朗读 key 都有 mp3；专题引用句校验 0 处找不到；截图亲眼看过首页地图、一个单元页、一课的读一读、一首古诗、2 个专题。
10. **三年级回归**：`tools/t_yw_new.py`、`tools/t_yw_special.py` 照样通过；`.agents/tasks/ai_learn-yuwen-grade456-2026-11-05/baseline-sha256.txt` 里的三年级文件除 hz 分桶外 sha256 不变。
11. 最后一步：`flock /tmp/ai_learn_font.lock python3 tools/chinese/fonts.py`（缺字要报告）。进度写 `tools/agent/PROGRESS-高年级-语文-{BOOK}.md`，中文汇报：多少课、识字/写字/词语数、朗读段数、专题数、园地页数、测试结果、已知问题。

## 引擎负责人（只有「四年级上册」这个工作流做，先做完再做 4上 的内容）

- `web/chinese/js/app.js` 等改成认 `window.GRADE` / `window.BOOK`：`BOOKDIR = {G}年级{V}册`、首页标题、地图图片和点位（例如页面里设 `window.MAP_IMG`、加载 `spots-{BOOK}.js`）、本年级上下册互相跳转、回学习岛首页；三年级（没设 GRADE）完全照旧。
- 读一读支持古诗文的白话对照、注释、遮字背诵（数据字段由你定，写进 READY 文件）；略读课的阅读提示；现代诗按行。
- `quest-yw.js`：`Quest.vol = window.BOOK`（三年级照旧）。
- 通用测试 `tools/t_hi_yw.py`（BOOK 环境变量选书，打开所有路由统计报错，可选截图）。
- 三年级回归通过后写 `tools/agent/READY-语文.flag`（改了什么、新数据字段、页面模板、测试用法）。
