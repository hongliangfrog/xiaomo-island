# 英语（人教版 PEP，三年级起点）四到六年级：每本书的任务说明

一个工作流做一本书（书号由启动它的那句话给出，下面用 `{BOOK}` / `{G}` / `{V}` / `{code}` 表示，例：`4上` / `四` / `上` / `4s`）。先读 `<PROJECT_ROOT>/tools/agent/CONTRACT-高年级.md`（命名、文件归属、加锁、防死机、大模型规则，一定遵守）。

工作区：`<PROJECT_ROOT>`（下面的相对路径都相对它）。

## 目标

把人教版 PEP 英语 `{G}年级{V}册` 做进"学习岛"网站的英语岛：页面 `web/english/{G}年级{V}册.html`，质量和三年级的 PEP 上下册、外研上册一样高：课本每一页逐栏目能点能听，对话动画、跟读、角色扮演配音，单词/句子/拼读/游戏，3D 单词小屋（Blender 建模），AI 陪练，闯关、复习。

## 必读

- `总结报告.md` 第 3、4、5 节（英语有什么、怎么测的）；`tools/agent/PROGRESS-新版.md` 的"英语外研版"一节和"资料"一节（国家中小学智慧教育平台的官方课本和官方录音怎么拿：`s-file-1.ykt.cbern.com.cn/zxx/ndrs/resources/tch_material/part_10x.json` 找 id，`details/{id}.json`，英语音频 `relation_audios.json` 里的 href-ogg 在 ndr-private 上不用登录）。
- 教材 PDF：`textbooks/people/{G}年级/英语/PEP（三年级起点）/*{V}册.pdf`（有文字层）；复刻 `web/books/{G}年级{V}册/英语-PEP/`（已建好）。
- 基线：`.agents/tasks/en-hi-2026-11-05/baseline-sha256.txt`、`baseline-audio.txt`（三年级英语的文件和音频清单，不能变）。

## 现有代码（读懂再用，三年级行为不能变）

- PEP 三年级的数据管线（按上/下分支）：`tools/english_prep.py`、`tools/en_struct.py`（按栏目切活动）→ `en_struct-{上,下}.json`；`tools/en_pages.py` → `en_pages-*.json`；`tools/en_scenes.py`、`tools/en_montage.py`（对话场景、说话人拼图，人工定说话人写在 `en_cast.json`）→ `en_scenes-*.json`；`tools/en_build2.py`、`tools/english_build.py`（+ `en_fix.json` 校对、`en_zh*.json` 中文、`en_say.json`）→ `web/english/data/units-{上,下}.js`、`scenes-{上,下}.js`；`tools/en_tts.py`（`en_tts_jobs.json` → `web/english/media/audio/` + `data/audio.js`、`en_tts_marks.json`）。外研版的管线 `tools/en_wy.py`（含官方原声处理：OGG 转 mp3 48k 单声道，放 `media/wy/`）可以参考。
- 页面：`web/english/index.html`（PEP 三上）、`下册.html`（PEP 三下）、`外研上册.html`（外研三上，最新做法）。脚本：`js/english.js`、`english-tabs.js`、`english-games.js`、`english-book.js`（逐栏目点读、对话动画、角色扮演、配音）、`en-coach.js`（AI 陪练：课文情景演练、自由聊天、离线问答）、`toys3d.js`（3D 小屋）、`wy.js`、`quest-en.js`；`web/shared/toys.js`、`toykit.js`（3D 玩具）；模型脚本 `tools/blender_toys.py`。
- 测试：`tools/t_en.py`、`t_en_wy.py`、`t_en_wy3d.py`、`t_coach.py`、`t_3d.py`、`t_games.py`。

## 这本书要交付的

1. **结构抽取**（自己的脚本 `tools/en_hi_{code}_*.py`，可以 import 三年级的脚本，不要改它们）：每个单元（Unit 1–6 或本书实际的单元数、Recycle、词表）每一页按栏目切开（Let's talk / Let's learn / Let's spell / Read and write / Let's check / Let's wrap it up / Story time / Main scene / Let's try……以本书为准），每个文字块的位置（能在课本原图上点读）、说话人、中文。说话人对着课本图核对（PEP 四到六年级的人物：Mike、Wu Binbin / Wu Yifan、John、Amy、Chen Jie、Sarah、Zhang Peng、Oliver、Zip、Zoom、Robin、老师们……以本书为准）。中文逐句写（大模型起草 + 人工抽查；英文原句必须在课本里一字不差）。
2. **声音**：先试着从国家中小学智慧教育平台拿这本书的官方录音（方法见上面）；拿到就按活动对上，原声优先。拿不到或缺的，用 edge-tts，不同人物用不同的声音（孩子、大人、男女分开），带词边界。→ `web/english/data/audio-{BOOK}.js` + `media/audio/` 或 `media/pep-{BOOK}/`；`tools/en_tts_marks-{BOOK}.json`。不要写三年级的 audio.js、en_tts_marks.json。
3. **数据**：`web/english/data/units-{BOOK}.js`、`scenes-{BOOK}.js`（每个单元：栏目、点读块、单词、句型、拼读规则、对话场景）。四到六年级的单词要能"会写"：单词拼写练习。
4. **互动**：逐栏目点读、对话动画、跟读、角色扮演、录音配音、听音找气泡；单词（听、认、拼、写）、句子（排序、填空、情景选择）、拼读（Let's spell 的字母组合规则：听音辨词、分类、拼词）、Read and write（阅读理解题、填空）、Let's check（听力题）、游戏；Story time 动画。四到六年级新出现的栏目要有好的互动形式（放自己书号的 js，例如 `js/pep-{BOOK}.js`，或按约定追加通用的到引擎）。
5. **3D 小屋**：每个单元一个 3D 场景，单词对应的物体用 Blender 建模导出 GLB（`web/english/media/3d/{BOOK}-*.glb`，约定第 3 节的 Blender 规则），在小屋里点物体听单词、找一找、说一说。参考三年级的 `toys3d.js`、`wy.js`、`web/shared/toys.js`、`tools/blender_toys.py`。
6. **AI 陪练**：这本书的人物和每单元的话题、句型接进 `en-coach.js` 的课文情景演练和自由聊天（离线问答也要能用）。
7. **页面** `web/english/{G}年级{V}册.html`（GRADE/VOL/BOOK/STORE_KEY=`en{code}-v1`；页面模板以 `tools/agent/READY-英语.flag` 为准）：首页、单元页各页签、复习、单词本、闯关（Quest.vol = 书号）、小墨上下文。
8. **测试**：`BOOK={BOOK} tools/t_hi_en.py`（引擎负责人建的通用测试）+ 本书的 `tools/t_hi_en_{code}.py`：所有单元、所有栏目、所有页签、对话动画、游戏、3D 小屋、AI 陪练离线部分 0 pageerror / console error；所有点读块都有声音和中文；截图亲眼看过首页、一个单元页、一个栏目点读、一段对话动画、一个 3D 小屋。`tools/t_coach.py {页面} …` 模拟孩子说话的课文演练通过。
9. **三年级回归**：`tools/t_en.py`、`t_en_wy.py`、`t_en_wy3d.py`、`t_coach.py` 照样通过；基线里的文件 sha256 不变、音频一个不少。
10. 最后一步：`flock /tmp/ai_learn_font.lock python3 tools/chinese/fonts.py`。进度写 `tools/agent/PROGRESS-高年级-英语-{BOOK}.md`，中文汇报：单元、栏目、点读块、单词、句子、对话、原声段数、3D 小屋数、测试结果、已知问题。

## 引擎负责人（只有「四年级上册」这个工作流做，先做完再做 4上 的内容）

- `web/english/js/*.js` 改成认 `window.GRADE` / `window.BOOK`：复刻路径（现在按三年级写死）、首页标题、本年级上下册互相跳转、回学习岛首页、每本书自己的 `audio-{BOOK}.js`、`TOY3D` 的键带书号、`quest-en.js` 的 `Quest.vol = window.BOOK`。三年级（没设 GRADE）完全照旧。
- 四到六年级通用的栏目渲染和练习（Read and write 阅读题、Let's spell 拼读、Let's check 听力、单词拼写、Story time）做成通用接口，数据字段写清楚。
- `en-coach.js` 支持按书配置人物、话题和难度。
- 通用测试 `tools/t_hi_en.py`（BOOK 环境变量选书）。
- 三年级回归通过后写 `tools/agent/READY-英语.flag`（改了什么、新数据字段、页面模板、测试用法）。
