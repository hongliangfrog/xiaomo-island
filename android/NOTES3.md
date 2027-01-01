# 第三版：小游戏闯关 + 处处能问小墨 + 精装修（三上，新版 2024）

用户要求（2026-11-01）：
0. 精美小游戏，无摩擦学习；闯关模式、动画、3D（用 Blender）、精美图像。
1. 每个部分都能和小墨（大模型）讨论、提问、把题目想深；用千问按量付费 Key（只在手机 App 里加密保存，不进代码和文件）。
2. 三上语数英全面细化、精装修；内容全覆盖、审美顶级、讲清思想精髓；装到手机上自己用一遍。

## 已确认的事实
- 按量付费接口：https://dashscope.aliyuncs.com/apps/anthropic ，模型 qwen3.8-flash，流式正常（电脑和手机都连得上）。
- 手机：荣耀 Magic6，序列号 ANYXVB4118008699，1264×2800，**560 dpi（约 361dp 宽，比模拟器窄）**，输入法豆包。
  USB 安装要在手机上点"继续安装"；锁屏时安装直接失败。
- Blender 5.2（/snap/bin/blender），工具箱 tools/bkit.py（M、ball、cyl、cone、box、torus、capsule、text、join、setup_render、frame、render_to）。
  网页版已有渲染：web/shared/img/hub.webp（三座岛）、web/chinese/media/img/map.webp。
- 另一个项目（/data/workspace/ai_lm/ai_app）的 Gradle 会占 4 GB，别动它；构建前看 free -m。

## 计划和进度
- [x] A 问小墨：每个页面右上角的小墨头像（agent/Ask.kt、ui/components/Ask.kt、Prompts.discuss）。题目答对前只给提示，答完可以讲为什么、出类似的题。
      接到：练习、读课文、古诗、写字、排一排、单词卡、跟读/角色扮演、小墨也会错、边读边猜、点读课本、各个小游戏。英语每单元有"和小墨说英语"。
- [x] B 手机上装好，Key 已在家长区加密保存（末尾 VqQ0）。测试连接：Key 有效，但阿里云账户欠费（错误码 Arrearage），要家长充值。
      App 里现在把这个错误说成人话；连不上时孩子听到温和的备用话，家长区记下原因。
- [x] C 小游戏（ui/games/）：生字泡泡、单词泡泡、数学泡泡；生字/单词/数学翻翻乐；古诗火车、句子火车；3D 积木（实时 3D，拖动旋转，一键转到前面/左面/上面）。
      结算有星星、彩带、音效（tools/android_sfx.py 生成）。星星存在学情里（只留最好的一次）。
      数学动手游戏（ui/games/MathPlay.kt）：曹冲称象（大象上船刻记号 → 搬石头到记号 → 算石头多重，sx:U4:boat）、
      角的张口（拖边做直角/锐角/钝角，三角尺比、样子角叠上去比、边长不影响角的大小，sx:U7:angle）、
      分数披萨（自己平均切、点块放料做出几分之几；没平均分的一块是不是 1/4；比大小，sx:U8:pizza）。
- [x] D 闯关地图：科目岛是一条蜿蜒的关卡路线（课文路牌、关卡星星、下一关一闪一闪、单元宝箱），首页显示总星星和网页版渲染的三座岛（点哪座进哪座）。
- [x] E Blender：3D 小墨四种表情（tools/blender_xiaomo.py）、宝箱/打开的宝箱/奖杯/星星（tools/blender_props.py），只用 CPU、限内存渲染。
- [x] F 内容：改用网页版整理的新版课本（26 课全文、拼音、朗读、生字位置、阅读提示、课后题、插图、单元导语和开篇图）；
      理解题按新版课文重新核对；每课写了"精髓"和讨论题；预测单元按情节转折停下来猜；英语换成外研社真实的单词、句子、26 个字母、拼读、
      14 段课本对话（真实角色）、131 段点读（80 页课本图 + 原声歌曲故事）；数学每单元能看课本例题页。
- [ ] G 真机走一遍：首页、语文岛闯关地图在真机上看过；游戏、点读、3D 积木、问小墨在模拟器上走过（真机当时有人在用别的应用）。

## 实现备忘
（随做随记：文件名、接口、坑）
- 17:46、18:07 机器两次死机重启（日志里没有 OOM 记录，是硬卡死）。当时另一个项目在跑 Blender（build_mannequin.py，1440px/128 采样）和 4 GB 的 Gradle。
  规矩：重活前看 free -m（可用 < 5 GB 不开 Gradle）；Gradle、模拟器、Blender 不同时跑；测试用真机不用模拟器；Blender 用 systemd-run 限内存、小分辨率。
  /tmp 重启会清空：测试脚本放在 /data/devtools/xmtest/（ui.py 支持 REQUIRE_PKG 防止点进别的应用；shot.sh）。
- 已完成（build 13 通过）：问小墨（agent/Ask.kt、ui/components/Ask.kt、Prompts.discuss、TopBar 小墨按钮、AppRoot 的 AskSheet），
  接到 Quiz/Read/Poem/Write/Order/Cards/EnSpeak/Oops/Guess；EnChatScreen（en:U{n}:chat）。默认接口改成按量付费。
- 已写未编译：ui/games/GameKit.kt（Sfx、Confetti、GameResult、XiaomoHero、LocalActRef）、PopGame、MatchGame、TrainGame；
  Learner.stars/saveStars；res/raw/sfx_*.wav（tools/android_sfx.py）。
- 网页版已有新版课本数据（另一个会话做的，用户说可以参考移植）：
  语文 web/chinese/data/content-新上.js（26 课全文、拼音、朗读音频、生字词、插图 NL*.webp、课后题、阅读提示）、extras-新上.js（园地等页面的点读框）；
  英语是外研社刘兆义版：web/english/data/units-外研上.js（单词、句子、26 字母、拼读）、scenes-外研上.js（80 页 860 个点读框，带角色和对话）、media/wy（原声）；
  课本页图 web/books/三年级上册新版/{语文,英语-外研,数学}/img/p{页码+5}.webp；岛图 web/shared/img/hub.webp+hub_spots.js；语文地图 web/chinese/media/img/map.webp+data/spots.js。
  页面上的水印句“仅供个人学习使用，未经授权不得另做他用”要去掉。课本内容只给自家孩子用，APK 不外传（写进文档）。
- 测试时只在小墨学习岛在前台时点和截图（REQUIRE_PKG、shot.sh 都会检查），不看、不截手机里别的应用。
- 安装包 104 MB（音频 70 MB：语文朗读 1248 段、英语 846 段、外研原声 18 段；课本页图 15 MB）。
- 修过的坑：opt() 把 0 当成空值丢掉（Welcome 单元编号、对话第一句）；Blender reset() 会删掉先建的材质；布尔运算把箱盖整个挖没了（改用 bmesh 直接拼半圆柱）；
  翻翻乐快速连点同一张牌会和自己配成一对；做完一关回到岛上会跳回顶部（IslandMemory 记住位置）。
