# PROGRESS · 高年级 · 语文（引擎 + 6 本书）

主会话直接做（不用工作流）。数学 6 本已全部完成（见 READY-数学.flag）。

## 计划（2026-11-06 04:50 起）
1. 引擎：web/chinese/js/app.js 认 window.GRADE/BOOK（BOOKDIR、标题、地图图片 MAP_IMG + spots-{BOOK}.js、上下册跳转、回首页）；quest-yw.js 的 Quest.vol = BOOK；
   读一读支持古诗文白话对照、注释、遮字背诵，略读课阅读提示，现代诗按行。三年级不变。通用测试 tools/t_hi_yw.py。写 READY-语文.flag。
2. 数据管线（一个通用脚本跑 6 本，BOOK 环境变量）：tools/yw_hi_extract.py（复用 tools/chinese/extract.py 的函数，改全局变量）→ tools/chinese/content-{BOOK}.json；
   插图 → web/chinese/media/img/{BOOK}*.webp；build → web/chinese/data/content-{BOOK}.js、extras-{BOOK}.js、chars-{BOOK}.json、hz 分桶并集（加锁）；
   朗读 tts → data/audio-{BOOK}.js + tools/chinese/tts_marks-{BOOK}.json（不写三年级的 audio.js / tts_marks.json）。
3. 古诗文白话、注释、停顿：大模型起草 → 校验诗句一字不差。
4. 专题互动：每课一个以上（精读课必有），大模型按单元语文要素起草卡片 → 校验引用句在课文里一字不差 → special-{BOOK}.js。
5. 地图：Blender 渲染 map-{BOOK}.webp + spots-{BOOK}.js。
6. 页面 {G}年级{V}册.html；测试 t_hi_yw.py + 截图；三年级回归 t_yw_new.py、t_yw_special.py；字体。

## 进度
- 04:50 开始读引擎代码。

## 调查结果（05:00）
- 引擎：app.js 的 BOOKDIR、首页标题、地图图片（map.webp / map-下.webp）、上下册按钮写死三年级；special.js 一加载就登记三年级的 SPECIAL[4、6、7……]（新页面要先清空 SPECIAL、PREDICT、KEYS 再登记本书的，可放在新的共用文件 js/hi-yw.js 里，hi-yw.js 只在设了 GRADE 的页面加载）；
  quest-yw.js 的 Quest.vol = VOL + ED、标题写死“三年级”；extras.js 的 XICO 没有“综合性学习”“古诗词诵读”；poemReader（special.js）已有遮字背诵和注释，缺逐句白话。
- 课文数据字段（content-*.js 的 YW.lessons）：n、unit、title、skim、paras[{t, py[], r[], a}]、shizi/xiezi[{c, py, w?, a}]、ciyu[{w, a}]、imgs[{f, a?}]、pages、tip{t,a}、titleAudio、verse、poems[{title, author, lines[{t, py, r}], notes, a}]、questions[{q, items, a}]、cloze、order。units：n、poem、a、goals、img、extra[{kind,title,page}]、garden。
- PDF 字体（课文页统计）：4上/4下 正文 FZKT 16、课后题 FZSS 14（和三年级一样）；5上～6下 正文 FZSS 14、课后题 FZSS 12（题里的例句 FZKT 12、括号里的提示 FZFS 12）；注释、出处 FZFS 10.5；
  课文后的生字条是 FZKT 18～24 一行汉字（没有标点）→ 正文结束。拼音 HanyuXi-JZ 10（字体映射照三年级 PINYIN_MAP）。PDF 0 起的页序号 = 书页 + 4（PDF 页码 = 书页 + 5）。
- 三年级抽取脚本 tools/chinese/extract.py 的字号写死（15～17、14），不能直接用；新写 tools/yw_hi_extract.py，复用它的 page_chars、group_lines、visible、clean、is_spaced、pinyin_tokens。

## 抽取（05:40）✅
- tools/yw_hi_extract.py（BOOK=4上…6下）→ tools/chinese/content-{BOOK}.json。书末表全部对上：识字 250/250/200/200（不算蓝色多音字，蓝字标 poly）、写字 250/250/220/180/180/120、词语表楷体字数 = 抽到的词语字数（533/400/530/319/508/350）。
- 古诗（P）、文言文（C）、现代诗（V）按首/篇切分（题目、作者、句子、注释、诗节 br）；正文段落按全书奇偶页边距 + 缩进分段；小标题（一、二……）单独成段 h。
- 核对：每段正文按句子到 PDF 文字层里找，找不到的 8～16 句/本，查过几处都是文字层顺序被泡泡、生字条、页眉打断（抽取本身是对的）。

## 06:20 管线和引擎 ✅（6 本都跑过）
- 插图 tools/yw_hi_images.py（约 400 张，{BOOK}L01_…webp）；构建 tools/yw_hi_build.py（content-{BOOK}.js、hi_jobs-{BOOK}.json、chars-{BOOK}.json、hz 分桶并集 3475 字，加 /tmp/ai_learn_hz.lock）；
  园地板块 tools/yw_hi_extras.py（extras-{BOOK}.js、hi_jobs-园地{BOOK}.json）；朗读 tools/yw_hi_tts.py（audio-{BOOK}.js、tts_marks-{BOOK}.json；后台在跑，日志 scratch/logs/yw-hi-tts-1.log；4上 的园地朗读要再跑一次）。
- 页面 tools/yw_hi_page.py 生成 6 个 {G}年级{V}册.html + 空的 js/special-{BOOK}.js；引擎改动：app.js（GRADE、BOOKDIR、UNIT_NAME/ICO 取自 YW.units、MAP_IMG、上下册按钮、综合性学习图标、小标题段 sub-h）、
  quest-yw.js（Quest.vol = BOOK、标题）、extras.js（XICO、XSPECIAL 钩子、Brain 目录判断加 !GRADE）；新共用文件 js/hi-yw.js（清三年级专题、hiPoemReader 古诗文阅读器、YWS 数据驱动专题 sort/choice/order/key/match/speed/pause、hiRegister）。
- 测试 tools/t_hi_yw.py：4上 路由 179 个 0 pageerror；缺地图（map-4上.webp）和园地朗读。
## 接下来
1. 大模型：古诗文逐句白话、字词、停顿 → tools/chinese/hi_poem-{BOOK}.json（校验诗句一字不差）；专题 → js/special-{BOOK}.js 的 YWS（校验引用句）。
2. Blender 地图 6 张 + spots-{BOOK}.js。3. 综合性学习互动（XSPECIAL）。4. READY-语文.flag + 三年级回归（t_yw_new.py、t_yw_special.py、baseline sha）。
