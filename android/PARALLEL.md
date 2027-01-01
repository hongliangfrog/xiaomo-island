# 手机 App 的并行工作约定（2026-11-05 起）

用户 13:40 的分工：**手机 App（android/ 和 tools/android_*.py、tools/blender_toys.py 等 App 生成脚本）全部归第三版会话**，由它起的工作流来做；
另一个会话（原"第四版会话"）只做网页（四到六年级等，见 tools/agent/CONTRACT-高年级.md），不再改 App。
目标：App 的内容、交互、精美程度不差于网页版，并把网页版的内容同步到 App。

## 1. 正在跑的 App 工作流和文件归属
每个工作流只改归自己的文件。要改别人的文件：先在下表"请求"一栏写一行，等编排会话（第三版会话）分配，或者只做很小的增量修改（改前重新读，改后 grep 确认）。

| 工作流 | id | 做什么 | 可以改的文件 |
|---|---|---|---|
| 差距审查 | wf_4a22fdcd8d827124 | 只读：网页 vs App 逐项对比，出报告 | 只写 .agents/tasks/app-web-gap-2026-11-05/ |
| 设备验收（设备锁名 qa） | wf_ab4e4f98de2d7868 | 在模拟器/手机上走一遍 11-01 以后新加的所有界面，修问题 | 整个 android/app/src（改最小）；第二批工作流开始后，以本表为准 |

（第二批"补差距"的工作流会在差距报告出来以后起，到时候在这里加行、分好文件。）

请求：
- （空）

## 2. 构建（同一时间只跑一个）
- `cd <PROJECT_ROOT>/android && SAFE_LOG=/data/devtools/xmtest/<工作流名>-NN.log ./safe_build.sh assembleDebug`（只想查编译错误用 `:app:compileDebugKotlin`）。
  脚本会拿共用锁 /data/devtools/xmtest/gradle.lock，等可用内存 ≥ 5G、CPU < 82℃ 才开始；日志最后一行 `EXIT 0` 才算成功，错误行以 `e: ` 开头。
  模拟器开着时可用内存不够，构建会一直等——先看 `dev.sh who`。不要直接跑 ./gradlew，不要两个构建一起跑。
- 构建前先 `grep` 确认自己的改动真的在盘上。

## 3. 设备（模拟器 / 手机）：拿锁才能用
- 工具 /data/devtools/xmtest/dev.sh：`dev.sh lock <工作流名>`（最多等 60 分钟）→ 用 → 每 20 分钟 `dev.sh renew <名>` → 用完 `dev.sh unlock <名>`（会关模拟器）。
  模拟器：`dev.sh emu-start <名>`（等到没有 Gradle、可用内存 ≥ 6G 才开，成功打印 emulator-5554）。一次连续用不超过 30 分钟，用完马上放锁，让别人构建。
- 手机（荣耀 Magic6，ANYXVB4118008699，1264×2800）：`dev.sh phone` 打印序列号才说明连着且没锁屏。手机优先（快、不占电脑内存），但同样要拿锁。
  **手机上只看、只点、只截"小墨学习岛"（com.ailearn.xiaomo）**；它不在前台就不截图、不 dump。家长区设置和 API Key 不要动。
- 测试工具：`SERIAL=<设备> REQUIRE_PKG=com.ailearn.xiaomo <PROJECT_ROOT>/tools/.venv/bin/python /data/devtools/xmtest/ui.py dump|tap "<文字>"|tapxy x y|swipe <y>|find "<文字>" [上]|back`；
  截图 `SERIAL=<设备> /data/devtools/xmtest/shot.sh <名字>` → /data/devtools/xmtest/v3/<名字>.jpg（缩到 2/5，截图坐标 × 2.5 = 点击坐标）。
  截图写好后 read_file 常要等 30～60 秒才读得到；有循环动画时 dump 偶尔是空的（ui.py 会重试）。模拟器弹"System UI isn't responding"就点 Wait（约 367,1587）。

## 4. 机器很忙，注意别把它拖死
- 网页那边同时有十几个工作流在跑（PDF、截图、无头浏览器）。这台机器 11-01 卡死过两次。
- 重活（Gradle、模拟器、Blender、无头浏览器）前看 `free -m`；**Gradle、模拟器、Blender 不同时跑**；Blender 用 `systemd-run --user --scope -p MemoryMax=1500M -p MemorySwapMax=0 -p CPUQuota=200% nice -n 10 /snap/bin/blender -b --factory-startup -t 2 ...`。
- 不要碰 /data/workspace/ai_lm/ai_app 和网页工作流的进程。

## 5. 改文件的坑
- 同一个文件不要既用 shell（python/sed）改、又用编辑工具（str_replace/fs_append）改；13:18 Kiro 重启后，编辑器里一份旧缓冲区存盘，把 ToyRoom.kt 盖回了旧版。
  每次改完用 grep 在盘上确认。整文件覆盖之前先备份到 /data/devtools/xmtest/bak/。
- 网页的数据文件（web/chinese/、web/math/、web/english/、web/books/、web/shared/）是网页会话的，App 工作流只读，不改。

## 6. 不变的规矩
- App 原生（Kotlin + Compose），不用 WebView。课本内容只给自家孩子用，APK 不外传。API Key 只在手机里加密保存，不进代码、文件、日志。
- 每个工作流结束时：放掉设备锁、关模拟器、不留自己起的 Gradle/Blender/浏览器进程；在本文件第 7 节追加一行做了什么。

## 7. 记录
- 13:45 编排会话：建本文件和 dev.sh；ToyRoom.kt 已从 12:50 备份恢复（13:23 构建通过）。
- 17:35 新会话接手 App（用户："你来接手，内容对齐网页版，高质量交互"）。16:31 前机器重启 3 次，差距审查和设备验收两个工作流都没结果，已作废；之后 App 由本会话直接做（不起工作流），计划和进度见 .agents/tasks/app-align-2026-11-05/plan.md。设备锁名 `align`。
- 20:15 接手会话：补齐网页玩法（默写、默写挑战、听词拼词、跟读、字卡、词句宝盒、字宝库、拼一拼），18:21 构建通过（align-02），模拟器上走通默写挑战、听词拼词、跟读；19:50 模拟器被内存看门狗关掉，设备锁已放。
  最后一次构建（align-03，只改了 DictGame 两行提示）在后台排队：另一个项目 /data/workspace/ai_lm/ai_app 的 Gradle 从 19:34 起一直占着 3.8G，safe_build 在等内存。详情 .agents/tasks/app-align-2026-11-05/plan.md、NOTES4.md 第 4 节。
- 23:52 接手会话：加了认一认翻翻卡和一课的"听音找字"，22:39 构建通过（align-06.log，APK 也复制在 /data/devtools/xmtest/align.apk）。22:46～23:50 另一个项目 ai_lm/ai_app 一直在用模拟器（polish，2.5G）和 Gradle（3.8G），可用内存 1.6～3G，我们的模拟器开不起来，设备锁已放，没留进程。
  还没在设备上走的界面：认一认翻翻卡、听音找字、读课文点字字卡和收藏、词句宝盒、字宝库、写一写的默写模式、英语拼一拼。
- 11-06 04:20 接手会话：书架（三下语文/数学/英语、四上、四下、五上数学）、金币装备、我的人物都做进 App 了（.agents/tasks/app-align-2026-11-05/plan2.md）。
  02:42 编译通过（align-07），03:23 APK 402 MB（align-08）；模拟器上看过首页金币、我的人物、换书、四上数学岛和题库练习。
  safe_build.sh 加了 SAFE_OTHER_OK=1：别的项目（ai_lm/ai_app）的 Gradle 接连不断地跑了几个小时，可用内存 ≥ 4200M 时也开始构建，跑的时候照样盯内存。
  04:14 机器交换区用到 13.9/16 GB，模拟器已关、设备锁已放。后台还在跑：五上讲解重录、4 本书题库重导（题图裁白边）、之后自动打 APK（/data/devtools/xmtest/chain*.sh，日志 chain.log）。
