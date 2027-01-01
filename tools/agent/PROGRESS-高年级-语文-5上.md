# 语文 五年级上册（5上）进度

- 2026-11-05 规划步骤开始：读文档、调查 PDF。
- 已读：BRIEF、CONTRACT、PROGRESS-新版、总结报告 3-5、books_hi 5上 目录、extract.py。READY-语文.flag 还没有。下一步：PDF 字体/版式调查。
- PDF 调查（进行中）：133 页，OFF=5 对（书页 2 = PDF 7 白鹭）。正文是 FZSSJW 宋体 14 号（三年级是 FZKT 楷体 16），拼音 HanyuXi-JZ 8.9–10.5，课题 FZS3 21 号，课后题 FZSS 12 号，阅读提示 FZFS 12，出处 FZFS 10.5，识字条 FZKT 18，写字格 FZKT 24。extract.py 的字体/字号判断不能直接用。
- 目录核对：8 单元、27 课、板块起始页都对得上（L24 月迹 标题字没在文字层里找到，待查；“______即景”只是名字比对失败）。单元 ◎ 语文要素已抄到（见 plan.md）。
- 略读：4/11/15/20/24/27 有 *（24 的 * 在 y≈149），和 books_hi 一致。第二单元 5–8 精读课也有 FZFS 12 号"阅读提示"（计时默读要求），要抽成 tip。古诗作者也是 FZFS 12。
- 本书没有综合性学习（全文搜不到）。书页 70 是第五单元"交流平台·初试身手"，books_hi 漏了 → 覆盖：加 X 交流平台 70，L17 松鼠 结束页改 69。日积月累在 14/30/46/64/90/104/118。小练笔 5/34/79，阅读链接 8/56/98，资料袋 42，书写提示 64/117。
- 书末表：识字表 119–121（FZKT 18 字 + HanyuXi 10.5 拼音，行首课号 FZKT 18），写字表 122–123（行首 "\u2006\u200a1\t" + 一串字），词语表 124–126；127 是后记。E=118 对。识字表约 220 字、写字表约 220 字（待脚本精确核对）。
- 古诗页：诗题 FZS3 18 号，作者 FZFS 12 "[宋]"+"陆游" 两段，诗句 FZKT 18 号（楷体），注释右栏 x≥310 FZFS 10.5，注释号 FZKT/FZS3 8.2。L12 示儿/题临安邸/己亥杂诗(51)；L21 山居秋暝/枫桥夜泊(92)、长相思(93，词，跨行，"帐"是 FZKTRJK 字体)。文言 L13 少年中国说、L25 古人谈读书（一/二 小标题 FZS3 16）正文是 FZSS 14 宋体，注释号 8.2 夹在正文里要去掉，"矞"是 FZSSK 字体。
- 工作流现状：plan(我) → extract → content-loop(content+content-review, 门 content-review.json) → media → page-loop(门 page-review.json) → finalize。
- 已读 build_data.py（main 读 content-{VOL}.json；输出路径写死 VOL；hz 分桶末尾那段可照抄）、extras.py（VOLS 环境变量、PDF 路径写死三年级）、tts.py（MARKS 和 audio.js 写死 → 5上 要自己的 tts 包装脚本）。下一步：页面/引擎/测试/Blender 代码，然后写 plan.md。
- 已读 新版上册.html（脚本加载顺序）、special*.js 里 SPECIAL 登记方式（sortGame/orderGame/choiceRun/clozeGame 在 app.js 523–640 行，predictReader/keyGame/soundBoard/poemReader/classicGame 在 special*.js）。下一步：special-新.js 全文、测试脚本、blender_map.py，然后写 plan.md。
- 已读 special-新.js、special-下.js classicGame、t_yw_new.py、blender_map.py（Cycles 1920×1080，输出 map.png + map_spots.json，VOL 参数）。下一步：写 plan.md（不重组工作流：现有 extract→content-loop→media→page-loop→finalize 已对应 5 个阶段）。
- 11-05 17:42 规划步骤续跑（工作流 wf_e6dd0c1f10033d0a）：读进度、CONTRACT、BRIEF、总结报告 3-5；补查书末表计数、板块字体、Blender/GLB 条件，然后写 plan.md。
- 补查：课文页字体 正文 FZSSJW 14；课后题 FZSSJW 12（题内引句/词 FZKTJW 12）；阅读链接/资料袋 标题 FZLTHJW 12 + 正文 FZKTJW 12；小练笔 FZLANTY_JW 12；交流平台(70) FZHTJW 16 小标题 + FZKTJW 12；文言注释号 FZS3JW/FZSSJW 8.2 夹在正文；古人谈读书 一/二 FZS3JW 16、出处《论语》FZKTJW 12。→ extract.parse_lesson 不能复用（它把 FZSS 14 当课后题），要自写；parse_tables、parse_poems（FZKT 18 诗句、FZS3 18 题）、parse_unit_intro 可复用。
- 书末表用 extract.parse_tables 实测：识字 217（含蓝色多音字 17 个：119 页 8、120 页 5、121 页 4，颜色 0xaeef → 生字 200）、写字 220（21 课）、词语 240（17 课），书末表没有语文园地行。
