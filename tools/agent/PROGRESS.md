# 第三轮升级进度（小墨老师 + 数学动画 + 英语陪练）

用户 8 项要求：数学动画讲底层逻辑；更多 3D 小游戏/动画；智能体底层（分析习惯、意图、问题、瓶颈、盲区，给建议，启发提问和批判性思考）；
认知心理学和教育学设计；更多互动（页面 + 智能体，语音默认）；数学覆盖人教版全部内容；英语 AI 对话陪练；名师式讲解。

## 已完成
- 本机服务 `tools/agent/server.py`（启动：`./start_xiaomo.sh`）：/api/chat（云端 qwen3.8-flash，thinking 关闭，首字约 1.6 秒；失败用 Ollama 兜底）、
  /api/tts（edge-tts + 缓存）、/api/asr（SenseVoice int8，zh/en）。只听 127.0.0.1，要口令（web/shared/agent/token.js）。密钥在 tools/agent/secret.json（600 权限，已排除 git）。
- 前端 `web/shared/agent/`：brain.js（事件、BKT 掌握度、误区、计时）、insight.js（习惯、瓶颈、盲区、快忘、计划、画像、报告）、
  voice.js（XVoice 分句流式说话、XEar 录音识别、XLLM 流式对话）、xiaomo.js（右下角小墨面板、主动提醒、提示/为什么/讲一讲/提问/计划）、
  think.js（找小墨的错、估一估、哪个不一样、我来出题、英语"这样回答合适吗"）、xiaomo.css。7 个页面都已引入。
- 数学 `math.js` 做题：记录每次作答（用时、尝试次数、误区诊断 diag.js、提示、把握度），读题，错了显示"小墨发现：可能是……"。
- `web/math/js/ex-engine.js`：动画讲解播放器 XP + SVG 画图工具 D（步骤、旁白、猜一猜、你来试一试、说说你怎么想）。
- 审计：`tools/math_audit.py` → 上册例题 53、下册例题 41（见 math_audit-*.json）。

## 待办（按顺序）
1. [完成] 修 math.js：rec 记录"最后对没对"（不是 done 的首对）。小墨默认上下文（页面标题 + 正文）。
2. [完成] ex-tpl.js + ex-tpl2.js：36 个参数化讲解模板。
3. [完成] 例题数据 + ex-map.js：上 54 + 下 41 道例题都能看动画（第一步是课本原图），本领 → 讲解 12/12。单元页加"课本例题"列表。t_ex.py 全过。
4. [完成] skills-plus2.js：上册 +7、下册 +7 个本领（上 36、下 33），t_gen 0 问题；每个本领都有"看动画"（新模板 T_clock read、T_bar、T_code；没有专门讲解的用课本同类例题）。
   原计划：skills-plus2.js：补齐例题对应的新本领（PRE 里提到的 colSub0、estWord、guizong、perimTiles、fracOfN、div2、chainDiv、areaUnit、tiles、decWord、matches、digitsCombo 等）。
5. [完成] 英语 AI 陪练 en-coach.js：单元里"🤖 AI 陪练"页 + 课文对话里的按钮。课文情景演练（原声演其他角色、提示三级、逐词比对、记入大脑）、
   自由聊天（大模型 JSON：say/zh/fb/opts，角色声音，慢速，藏中文）、离线问答练习。Brain.catalog 三科都接上了（盲区能找出来）。
6. [完成] 学习报告页 学习报告.html + web/shared/agent/report.js（概览、14 天图、发现、误区/瓶颈/盲区/快忘、习惯、各科掌握、问题本、讲给小墨听、AI 深度分析、导出/导入/清空）。学习岛首页加了入口。
   顺手修了首页的大问题：首页内联脚本的 const SUBJ 和 brain.js 重名，学科卡片和闯关卡都不显示（已改名 HUB_SUBJ）。
7. [完成] 3D 小游戏 web/math/js/games3d.js：🐸 数轴小青蛙（上2，凑整）、🍕 分数披萨店（上8，含 1/3 和 1/5 比大小）、🧩 拼图周长挑战（上7、下5）。
   知识点卡片上有"3D"按钮；做对记进大脑（fracRead、fracCmp、perimTiles/areaPerim）。
8. [完成] 预先录好 95 道例题动画的固定旁白 968 句（26 MB，web/shared/agent/audio/ + lines.js）：tools/agent/collect_lines.py 收集，make_lines.py 合成（可重复运行，已有的跳过）。
9. [完成] 3D 舞台省电：看不见就不画、静止时降帧（防止电脑卡死）。
10. [完成] 回归测试：t_names 0（现在也查页面里直接写的脚本）、t_gen 69 个本领 0 问题、t_ex 95 道例题 + 全部练习讲解 0 错误、t_cover 每个本领都有动画、
    t_all 111 页 0 报错、t_agent / t_coach / t_games / t_blind / t_report 通过。字体子集重做（含 web/shared/agent 和学习报告页的字）。

## 注意
- 电脑 11:08、11:18 重启过两次（没有日志）。测试时不要开太多浏览器，3D 测试用单页、短时间；不要同时跑 Ollama 大模型。
- 例题 id 用 `册+页码-例号`，如 `上37-1`。
