# 平台集成：让学习岛首页、闯关、小墨、学习报告认识四到六年级的 18 本书

先读 `<PROJECT_ROOT>/tools/agent/CONTRACT-高年级.md`（命名、文件归属、加锁、防死机规则，一定遵守）。工作区：`<PROJECT_ROOT>`。

同时有 18 个"每本书一个"的工作流在做三个学科岛里的页面（`{语文互动,数学互动,英语互动}/{四,五,六}年级{上,下}册.html`，书号 4上…6下，STORE_KEY `yw4s-v1`…`en6x-v1`，页面里设 `window.GRADE/VOL/BOOK/STORE_KEY`）。这些页面现在还不存在，会陆续出现。你只改约定 2.3 节里你负责的文件，不要动三个学科岛目录。

## 必读

- `总结报告.md`（全站结构，第 3、5 节）、`tools/agent/PROGRESS.md`、`PROGRESS-新版.md`（小墨、闯关、学习报告是怎么做的）。
- 首页 `index.html`（`HUB_SUBJ` 写死三年级 9 本书；闯关人物卡；学习报告入口；`web/shared/img/hub.webp` 是 Blender 渲染的三座岛，`web/shared/img/hub_spots.js`；`tools/blender_hub.py`）。
- `web/shared/core.js`（Store 用 window.STORE_KEY）、`web/shared/quest*.js`（`Quest.lid()` = 学科 + vol + id）、`web/shared/agent/*.js`（brain.js 的 catalog 和记录、insight.js、xiaomo.js 的提示词和"去练练"链接、think.js、report.js 的导出/导入/清空要覆盖的 STORE_KEY 列表）、`学习报告.html`。

## 要做的

1. **`web/shared/` 认年级**：凡是写死"三年级"或写死 9 个页面、9 个 STORE_KEY 的地方，改成按 `window.GRADE` / `window.BOOK` 走，或者扩展成 27 本书的表（三年级 9 本 + 新的 18 本）。三年级页面的行为不能变。重点：
   - 小墨的提示词里的年级、教材名（人教版 PEP 英语、统编版语文、人教版数学）。
   - Brain 的知识点清单（catalog）和每条记录记下是哪本书、哪个页面交的；"去练练"、学习报告的链接跳回对的那本书。
   - 学习报告的导出、导入、清空要包含新的 18 个 STORE_KEY（漏了就会丢孩子的记录，三年级时出过这个问题）。
   - 闯关：三科共用人物和金币不变；关卡统计能按年级分开看。
2. **学习岛首页 `index.html`**：加年级切换（三、四、五、六年级），默认三年级（孩子现在用的），选过的记住。每个年级三科各两本（三年级保持现在的 9 本和标签不变），每本有"进入"和"📕 原书"（复刻 `web/books/{G}年级{V}册/{语文,数学,英语-PEP}/index.html`，封面 `img/p001.webp`）。页面还没做好的书要显示"建设中"而不是坏链接（file:// 下不能用 fetch 判断，可以维护一张"已上线"清单，或者用 iframe/script 加载探测，你来定，写清楚怎么更新）。首页标题从"三年级学习岛"改成能覆盖三到六年级。可以考虑用 Blender 重新渲染首页大图（按约定第 3 节的规则），不是必须。
3. **学习报告 `学习报告.html` + `web/shared/agent/report.js`**：能按年级、按书看；新书的记录能显示、能跳转。
4. **测试**：扩展 `tools/t_all.py`、`t_links.py`、`t_report.py`、`t_blind.py`、`t_names.py`、`t_quest.py`，覆盖新的 18 个页面（不存在的页面跳过并列出来）。现在先保证三年级的 162 个页面 0 报错、t_names 0 重名、t_report/t_blind/t_links 通过。
5. 做完 GRADE 支持后写 `tools/agent/READY-平台.flag`：学科页面要怎么配合（设哪些 window 变量、Brain.catalog 怎么调、"已上线"清单怎么登记）。学科工作流需要你改的东西会写在 `tools/agent/REQUESTS-高年级.md`，做完平台主体后看一遍并处理。
6. 进度写 `tools/agent/PROGRESS-高年级-平台.md`，中文汇报：改了哪些文件、怎么测的、结果、已知问题、学科页面上线后还要做的事。

## 验证（不能只看代码）

- 无界面 Chrome（按约定加锁，一次一个浏览器）：首页每个年级切一遍、截图看过；三年级 9 本书的链接全对；学习报告导出的 JSON 里有新 STORE_KEY；三年级回归 0 报错。
