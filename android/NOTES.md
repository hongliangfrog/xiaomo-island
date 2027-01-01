# 小墨学习岛 · 原生安卓 App 开发笔记

## 已定
- 原生 Kotlin + Jetpack Compose，不用 WebView。设备：荣耀 Magic6（手机竖屏，约 410dp 宽，Android 14/15）。
- 大模型：用户给的 Anthropic 兼容地址 `https://token-plan.cn-beijing.maas.aliyuncs.com/apps/anthropic`，模型 `qwen3.8-flash`。
  Key 不写进代码，家长在 App 设置里粘贴，Keystore 加密保存。
  风险：sk-sp- 是 Token Plan 专用 Key，个人版规则只允许在 Claude Code 这类工具里交互使用。要告诉用户。
- 构建环境：JDK 17 和 Android SDK 35 装在 /data/devtools；本机外网走代理 127.0.0.1:7897。
- 教材：仓库里的 PDF 是旧版；2026 秋三年级应已换新版（新 PEP 三上 Unit 1 是 Making friends）。要请用户核对。

- 开发机连不上阿里云（DNS 解析失败；走代理 TLS 被断开）。接口只能在手机上实测；电脑上用本地模拟 SSE 服务器验证解析和界面。

## 防死机（11:08、11:18 机器重启过两次）
- 日志里没有内存耗尽记录；当时内存已经很紧（交换区用了 4 GB），所以没法确定原因。
- 所有重任务都用 `systemd-run --user --scope -p MemoryMax=… -p MemorySwapMax=0` 包起来，超了只杀这个任务，不会拖垮整台机器。
- 构建只用 `android/build.sh`：Gradle 3 GB 上限、`--no-daemon`、2 个 worker、Kotlin 在 Gradle 进程里编译，构建完自动 `--stop`。
- 模拟器：等构建结束、可用内存 > 5 GB 再开；限 3.5 GB，guest 内存 2 GB，不开窗口，软件渲染。截完图立刻关掉。
- 编辑器不监视 android/build 和 .gradle（见 .vscode/settings.json）。

## 第一版范围（纵向切片）
1. 首页「今天的旅程」：小墨问候 + 4 站（热身回想 → 攻关 → 小墨也会错 → 讲给小墨听），由规划器根据学情排。
2. 数学：三位数退位减法。
   - 题目生成器（不退位 / 借一次 / 连续借 / 中间有 0）
   - 误区库：倒过来减(SFL)、借了不减(NO_DEC)、0变9百位不减(ZERO_NINE)、跳过0(ZERO_SKIP)
   - 一个错答案就能对上是哪种误区；有怀疑时主动出能区分的题
   - BKT 掌握度；"确定/不太确定"两个提交键记录信心
   - 2D 方块（百板/十条/个块）：点一下拿走，"拆开"把 1 换成 10
3. 小墨也会错：小墨按孩子可能有的误区做错一道题，孩子找错、说理由、用加法验算。
4. 和小墨聊天：流式回复 + 系统朗读 + 系统语音识别（没有就打字/快捷回复）。
5. 家长区（乘法题验证）：大模型设置、孩子资料、每日时长、学情报告（掌握度、误区和证据、聊天记录）。
6. 每日时长到了显示休息页。

## 进度
- [x] Gradle 工程、资源、字体、XiaomoApp、MainActivity、EventLog、Settings/KeyVault
- [x] LlmClient（核对过内容）
- [x] Speaker / Listener / Prompts / Safety / ChatSession
- [x] learn：Skills、Bkt、Subtraction、Learner 存储、Planner
- [x] gradlew（8.11.1，本机已有缓存）、build.sh（内存上限）
- [x] UI：主题、小墨形象、组件、首页、数学、方块、找错、聊天、家长、欢迎、休息
- [x] 构建通过；临时单元测试 8 个通过后删除；模拟器（1264×2800/480dpi）走通全部页面，截图在 screenshots/
- [x] 设计文档：../安卓App设计方案.md；构建说明：README.md

## 模拟器测试中修掉的问题
- 首页站点只能点圆圈 → 整行可点
- 答错提示太笼统 → 指出具体哪一位、哪几个数；只高亮出错开始的那一位
- 方块里"10 个个" → 按课本说法"10 个一"；进方块时清空错答案
- 重试改对也算掌握证据、当天统计重复计数 → 只算每题第一次独立作答
- 做完一站后攻关名字会变 → 进攻关后当天锁定；进攻关前跟热身结果走（热身全对直接升一关）
- 找错的干扰项不相干（没有 0 的题出现"跳过 0"） → 只用这道题上真的会错的误区
- 小墨睡觉的嘴是往下弯的 → 改成微笑

## 模拟器注意
- 无窗口 + 软件渲染下开机会弹"System UI isn't responding"，点 Wait
- netsim（Wi-Fi 模拟）会退出并带崩模拟器 → 启动加 `-feature -Wifi,-VirtioWifi,-BluetoothEmulation`
- guest 内存 2 GB 时进程超过 3.5 GB 被杀 → 用 `-memory 1536`，进程组上限 4 GB
- 接了荣耀手机时 adb 要加 `-s emulator-5554`
