# 四到六年级（人教版）并行开发约定 v2

2026-11-05 13:40 起生效，替换上午的 v1（4 个工作流）。v1 的 4 个工作流在 13:18 Kiro 重启时中断了。

现在 **19 个工作流同时跑**：每本书一个（语文、数学、英语 × 四上、四下、五上、五下、六上、六下 = 18 个），外加 1 个平台集成。每个工作流开始前先读这份约定，只改自己负责的文件。

## 0. 已经有的东西（不用重做）

- 18 本书的课本复刻都建好了：`web/books/{四,五,六}年级{上,下}册/{语文,数学,英语-PEP}/`（index.html + img/pNNN.webp + 文字层，日志 `scratch/logs/build_sx_*.log`、`build_html-英语-*.log`、`hi-yw-replica-*.log`，全部 exit 0）。
- 语文 6 本书的目录（单元、课、板块、书末表的书页码，OFF=5）：`tools/chinese/books_hi.py`（`load('4上')`）。
- 基线：语文 `.agents/tasks/ai_learn-yuwen-grade456-2026-11-05/`（baseline-sha256.txt、baseline-tests.md）；英语 `.agents/tasks/en-hi-2026-11-05/`（baseline-sha256.txt、baseline-audio.txt）。
- 数学的详细代码说明：`.agents/tasks/sx-hi/TASK.md`（上一轮"一个工作流做 6 本数学"的说明；代码说明、命名、质量标准、验证要求照用，分工以本约定为准）。
- 改动前的代码备份：`.backup/before-grade456-2026-11-05.tar.gz`。
- 三年级的功能、标准、测试：`总结报告.md` 第 3、4、5 节；做法：`tools/agent/PROGRESS.md`、`PROGRESS-新版.md`。

## 1. 书和命名

| 书 | 书号 BOOK | 英文代号 | 页面文件（每个学科岛目录下） | 复刻目录 |
|---|---|---|---|---|
| 四上 / 四下 | `4上` / `4下` | `4s` / `4x` | `四年级上册.html` / `四年级下册.html` | `web/books/四年级上册/`、`web/books/四年级下册/` |
| 五上 / 五下 | `5上` / `5下` | `5s` / `5x` | `五年级上册.html` / `五年级下册.html` | `web/books/五年级上册/`、`web/books/五年级下册/` |
| 六上 / 六下 | `6上` / `6下` | `6s` / `6x` | `六年级上册.html` / `六年级下册.html` | `web/books/六年级上册/`、`web/books/六年级下册/` |

- 教材 PDF（都有文字层）：`textbooks/people/{四,五,六}年级/语文/*{上,下}册.pdf`、`…/数学/*{上,下}册.pdf`、`…/英语/PEP（三年级起点）/*{上,下}册.pdf`。PDF 页 = 书页 + 偏移，偏移每本自己核对。
- 每个新页面在 `<script>` 里设：`window.GRADE = '四'; window.VOL = '上'; window.BOOK = '4上'; window.STORE_KEY = 'yw4s-v1';`
- STORE_KEY：`yw{4,5,6}{s,x}-v1`、`sx…`、`en…`（s = 上册，x = 下册）。例：`yw4s-v1`、`sx5x-v1`、`en6s-v1`。
- 闯关：`Quest.vol` 设成书号，关卡 id 自然变成 `yw4上:…`、`sx5下:…`、`en6上:…`（见 `web/shared/quest.js` 的 `lid()`），不和三年级撞。

## 2. 文件归属（只改自己的）

### 2.1 每本书的工作流：只建、只改带自己书号的文件

- 页面：`{语文互动,数学互动,英语互动}/{G}年级{V}册.html`
- 数据、脚本：文件名带书号。例：`web/chinese/data/content-4上.js`、`extras-4上.js`、`audio-4上.js`、`spots-4上.js`、`js/special-4上.js`；`web/math/data/units-4上.js`、`kp-4上.js`、`examples-4上.js`、`js/skills-4上.js`、`js/labs-4上.js`、`js/ex-tpl-4上.js`、`js/ex-map-4上.js`；`web/english/data/units-4上.js`、`scenes-4上.js`、`audio-4上.js`、`js/toys-4上.js`。
- 图片、模型：文件名以书号开头，放在自己学科岛的 media 下。例：`web/chinese/media/img/4上L01_….webp`、`map-4上.webp`；`web/math/media/img/4上U1.webp`；3D 模型 `{学科岛}/media/3d/4上-*.glb`。
- 生成脚本：`tools/{yw,sx,en}_hi_{4s,4x,5s,5x,6s,6x}_*.py`（例 `tools/yw_hi_4s_extract.py`）。可以 `import` 三年级的脚本（`tools/chinese/extract.py`、`tools/math_*.py`、`tools/en_*.py`……）复用函数，但**不要改它们**。中间数据带书号：`tools/chinese/content-4上.json`、`tools/en_struct-4上.json`、`tools/math_audit-4上.json`……
- 书特有的测试：`tools/t_hi_{yw,sx,en}_{4s…6x}.py`。
- 进度：`tools/agent/PROGRESS-高年级-{语文,数学,英语}-{书号}.md`。
- 汇报、截图等过程文件：`.agents/tasks/hi-{yw,sx,en}-{4s…6x}/`。

### 2.2 学科共用引擎：负责人是这一科的「四年级上册」工作流

| 学科 | 共用引擎文件（三年级也在用） |
|---|---|
| 语文 | `web/chinese/js/*.js`（app.js、extras.js、special*.js、quest-yw.js）、`web/chinese/css/*` |
| 数学 | `web/math/js/*.js`（math.js、math-app.js、diag.js、ex-engine.js、ex-tpl*.js、ex-map*.js、common-labs.js、labs3d.js、labs-新.js、games3d.js、quest-sx.js……）、`web/math/css/*` |
| 英语 | `web/english/js/*.js`（english.js、english-tabs.js、english-games.js、english-book.js、en-coach.js、toys3d.js、wy.js、quest-en.js）、`web/english/css/*` |

- 负责人第一件事（尽快做完，目标 1.5 小时内）：
  1. 把引擎改成认 `window.GRADE` / `window.BOOK`（复刻路径、标题、上下册切换、回首页、闯关的 `Quest.vol`、小墨上下文……）。没设时默认三年级，**三年级页面行为一点不变**。
  2. 把这一科四到六年级都要用的能力先加上（见各科任务说明里"引擎负责人"一节）。
  3. 建这一科共用的页面测试 `tools/t_hi_{yw,sx,en}.py`（`BOOK=4上` 选书；打开这本书所有路由，统计 pageerror 和 console error）。
  4. 这一科三年级回归测试全过以后，写 `tools/agent/READY-{语文,数学,英语}.flag`：做了什么、新加的接口怎么用、新页面该按什么顺序加载哪些脚本（给一个页面模板）。
- 其他 5 本书：先做不依赖引擎的事（读 PDF、抽数据、写内容、配音、Blender 建模出图）。要把页面接上引擎、跑页面测试之前，等 READY 文件出现：`for i in $(seq 1 25); do [ -f 文件 ] && break; sleep 60; done`（一次最多等 25 分钟，可以多次）。
- READY 以后，谁都可能要给引擎加点东西。规则：
  - 能放进自己书号文件里的（新出题器、新讲解模板、新实验室、新专题玩法、新栏目渲染），一律放自己的文件。
  - 必须改引擎时，只做小的、向后兼容的追加（一个可选参数、一个钩子、一个新函数）。改之前先重新读那一段（别人可能刚改过），用 str_replace 只改最小的一段，绝不整文件重写；改完跑这一科三年级回归和 `tools/t_hi_{yw,sx,en}.py`；在 `tools/agent/CHANGES-共用.md` 追加一行（时间、书号、文件、改了什么、为什么）。

### 2.3 平台集成工作流

可以改：`index.html`、`学习报告.html`、`web/shared/**`（除了 `web/shared/agent/lines.js`、`web/shared/agent/audio/`、`web/shared/fonts/`）、`tools/t_all.py`、`t_links.py`、`t_report.py`、`t_blind.py`、`t_names.py`、`t_quest.py`。不改三个学科岛目录。做完 `web/shared/` 的 GRADE 支持后写 `tools/agent/READY-平台.flag`（接口说明）。

### 2.4 多本书都要写的共用产物：加锁，按"全集"重建（只增不减）

- 语文笔顺分桶 `web/chinese/data/hz/b00–b31.js`：`flock /tmp/ai_learn_hz.lock …`，用所有 `tools/chinese/chars-*.json` 的并集重建（`tools/chinese/build_data.py` 末尾那段就是这么做的，可以照抄）。三年级的字一个不能少。
- 字体子集 `web/shared/fonts/wenkai*.woff2`：每本书最后一步跑 `flock /tmp/ai_learn_font.lock python3 tools/chinese/fonts.py`（它扫全站文件，后跑的包含先跑的）。
- 小墨预录旁白 `web/shared/agent/lines.js` + `web/shared/agent/audio/`：`flock /tmp/ai_learn_lines.lock …`，只增不减，三年级已有的 1402 句一句都不能丢。
- 三年级的 `web/chinese/data/audio.js`、`tools/chinese/tts_marks.json`、`web/english/data/audio.js`、`tools/en_tts_marks.json` 不要再写。新书用自己的 `audio-{书号}.js` 和 `tts_marks-{书号}.json`。音频文件按内容哈希命名、放在学科岛的 `media/audio/`，不会撞名。

### 2.5 别的

- 不要碰 `android/`（另一个会话在做）。
- 不要改 `tools/build_html.py`。复刻都建好了，一般不用重跑；真要重跑，只传自己的学科和自己的 GRADE/VOL。
- 三年级的数据文件内容不能变（hz 分桶、字体、lines.js 只能变大）。
- 文件没进版本库：直接原地改，不用 git worktree，不要 git 操作。

## 3. 防死机（11 月 1 日死机 4 次；今天 CPU 常在 80～88℃；Kiro 13:18 重启过一次）

- 重任务（无界面 Chrome、PDF 渲染、图片转换、Blender、批量计算）：`flock /tmp/ai_learn_heavy.lock tools/safe.sh 命令…`。整台机器同一时间只跑一个重任务。`safe.sh` 会先等空闲内存够、CPU 降到 85℃ 以下再开始。
- 每个重任务控制在 15 分钟以内；更长的拆成几段跑，中间放开锁，让别的工作流也能跑。
- 一次只开一个浏览器，用完就关。
- **Blender 现在可以用**，但只用后台模式：`flock /tmp/ai_learn_heavy.lock env MEM=2500 CPU=200 tools/safe.sh blender -b -t 2 --python 脚本.py`。出图宽不超过 1920；用 Eevee，或 Cycles 采样 ≤ 64 加降噪；给 three.js 用的模型导出 GLB（尽量 < 1.5 MB）。参考：`tools/blender_toys.py`、`blender_props.py`、`blender_hub.py`、`blender_avatar.py`、`tools/chinese/blender_map.py`、`blender_props_xia.py`。
- 语音合成（edge-tts，联网）：`flock /tmp/ai_learn_tts.lock …`，并发 ≤ 6。用 nohup 后台跑，日志写 `scratch/logs/`，别让工作流干等。
- 大模型：每个工作流同时最多 2 个请求；遇到 429 / 5xx 退避重试。
- 不要开 Ollama。长任务后台跑，日志写 `scratch/logs/{书号}-*.log`。
- 每一步都要能接着做：脚本能重复运行（做过的跳过），进度随时写进自己的 PROGRESS 文件。Kiro 再重启的话，新会话照 PROGRESS 文件接着做。

## 4. 大模型（起草内容用）

- 配置在 `tools/agent/secret.json` 的 `llm`：Anthropic 兼容接口 `POST {base_url}/v1/messages`，头 `x-api-key: {token}` + `anthropic-version: 2023-06-01`。模型：`qwen3.8-max`（起草内容）、`qwen3.8-flash`（快）。
- 密钥只在脚本里从 secret.json 读，不要打印，不要写进网页、日志或别的文件。
- 大模型写的东西（翻译、诗意、文言白话对照、讲题步骤、题目、专题玩法的卡片）都要自动校验（算式用程序算一遍；引用的句子必须在课本原文里一字不差找到；英语句子必须在课本里），再人工抽查一批，才能放进网站。课本原文以 PDF 抽出来的为准。

## 5. 质量标准（和三年级一样高，见 `总结报告.md` 第 3、4 节）

- 每本书都要有：课本复刻（已有）、逐段朗读/点读、互动练习、闯关、复习、家长/进度页、小墨（右下角 AI 助教，能拿到当前内容，能提示、追问、讲为什么）。
- 语文：课文逐字朗读（字词高亮）、点字看拼音和笔顺、生字词、写字、词语、选词填空和排序、每课的 ✨ 专题互动、古诗文的注释和白话对照、口语交际/习作/语文园地/快乐读书吧/综合性学习页面、Blender 渲染的单元岛地图。
- 数学：每个知识点有本领（每次随机出题，300 题自检无错）、误区诊断、实验室（含 3D）、每道课本例题有动画讲解（第一步放课本原图，中途猜一猜，讲完你来试一试，说说为什么）。
- 英语：课本逐栏目点读、对话动画、跟读、角色扮演配音、单词/句子/拼读/游戏、3D 小屋（Blender 建模）、AI 陪练。
- 2D 要精致（SVG/CSS 动画、配色和三年级一致）；3D 要省电（看不见不画，静止降帧）。
- 不能只看代码说"好了"：每本书都要用无界面 Chrome 打开所有路由 0 报错，并截图亲眼看过（首页、单元页、几个互动/实验室/动画）。

## 6. 进度和交付

- 每个工作流写自己的进度：`tools/agent/PROGRESS-高年级-{语文,数学,英语,平台}-{书号}.md`（做了什么、数量、怎么验证的、结果、没做的、已知问题）。
- 最后用中文汇报：这本书做完了什么、各有多少内容、怎么测的、结果、已知问题。
