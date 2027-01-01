package com.ailearn.xiaomo.ui.yuwen

/*
 * 语文专题互动的内容（从网页版 web/chinese/js/special.js、special-新.js 移植，课号是 2024 新版的课号）。
 * 课文里的原句都核对过新版课文（tools/t_yw_special.py 会检查一遍：要读的句子在课文里找得到）。
 */

/** 边读边猜的一个停顿：读完第 i 段停下来猜。end=true 是最后一次猜，之后看结局。 */
data class PStop(val q: String, val opts: List<String>, val end: Boolean = false)

/** heads：第几段前面加小标题（几种结局）；ending：课本里没写完的故事，原来的结局。 */
data class PredictCfg(val stops: Map<Int, PStop>, val heads: Map<Int, String> = emptyMap(), val ending: String = "")

val CLUES = listOf("题目", "插图", "前面的内容", "生活经验")

val PREDICT: Map<Int, PredictCfg> = mapOf(
    8 to PredictCfg(mapOf(   // 总也倒不了的老屋
        1 to PStop("老屋要倒下了。接下来会发生什么？", listOf("老屋马上倒下了", "有谁请老屋先别倒", "老屋自己不想倒了")),
        5 to PStop("小猫走了，老屋又要倒下了。你猜会怎样？", listOf("这次真的倒下了", "又有小动物来请它帮忙", "小猫又回来了")),
        9 to PStop("老母鸡和小鸡也走了。还会有谁来吗？老屋会怎么做？", listOf("又有小动物来，老屋又答应了", "没人来了，老屋倒下了", "老屋觉得很烦，不答应了")),
        14 to PStop("小蜘蛛要给老屋讲故事。老屋最后倒下了吗？", listOf("故事一直讲不完，老屋一直站着", "故事讲完了，老屋倒下了")),
    )),
    9 to PredictCfg(mapOf(   // 犟龟
        2 to PStop("陶陶爬得那么慢，路又那么远。路上会遇到什么？她能坚持下去吗？", listOf("会有动物劝她别去", "她半路就回家了", "她很快就到了")),
        6 to PStop("陶陶没听蜘蛛的劝。接下来她还会遇到谁？会发生什么？", listOf("还会有动物劝她放弃", "她爬累了，不去了", "有动物背着她去")),
        9 to PStop("蜗牛说她走反了方向！陶陶会怎么做？", listOf("谢谢蜗牛，掉头接着赶路", "生气地不去了", "不相信蜗牛，继续往前走")),
        14 to PStop("壁虎也看不起陶陶。故事还没讲完，你猜陶陶最后赶上狮王的婚礼了吗？", listOf("赶上了，大家都很佩服她", "没赶上那一场婚礼，可是……", "我有自己的想法"), end = true),
    ), ending = "原来的故事是这样结束的：陶陶一步一步，终于爬到了狮王的洞前。狮王二十八世的婚礼早就办完了，可这时候，正好赶上狮王二十九世的婚礼！" +
        "陶陶高兴地说：“我早就说过，我会准时赶到的！”你的预测和原文哪里一样，哪里不一样？"),
    10 to PredictCfg(mapOf(   // 小狗学叫（新版课文，停顿点重新设过）
        8 to PStop("大家都指责小狗不会叫。小狗会怎么办？", listOf("它去学别人叫", "它不在乎", "它很伤心，躲起来了")),
        16 to PStop("狐狸听见了小狗学的公鸡叫。接下来会发生什么？", listOf("狐狸以为有小公鸡，跑来想吃掉它", "狐狸来教小狗叫", "狐狸被吓跑了")),
        28 to PStop("小狗学会了杜鹃叫，正高兴呢。你猜接下来会怎样？", listOf("猎人以为是杜鹃，朝它开枪", "大家都夸它", "它又去学别的叫声")),
        31 to PStop("小狗跑啊，跑啊……故事的结局可能是怎样的？", listOf("它遇到了能教它的动物", "它终于学会了汪汪叫", "它还是不会叫"), end = true),
    ), heads = mapOf(32 to "第一种结局", 41 to "第二种结局", 43 to "第三种结局")),
)

/** "卡片上的字|课文里的原句"：两个不一样时用竖线隔开（读的时候找原句）。 */
private fun items(vararg p: Pair<String, String>) = p.map { SortItem(it.first.substringBefore("|"), it.second, it.first.substringAfter("|", it.first)) }

val SORT_BAOHULU = SortCfg("🏺 靠宝葫芦，还是靠自己？", "先点一件事，再点你觉得该怎么办。",
    listOf(SortCat("g", "交给宝葫芦", "🏺", "#C9A227", "#FFF6D6"), SortCat("s", "靠自己努力", "💪", "#3E9B4F", "#E3F2E2")),
    items("算术题不会列式，让宝葫芦把答案写上" to "s", "自己的向日葵长得瘦，让宝葫芦变一棵最好的" to "s", "和同学闹翻了，让宝葫芦变得谁都听我的" to "s",
        "想吃水蜜桃，宝葫芦马上变出一盘" to "g", "想要一条大花狗，马上冒出来一条" to "g", "比赛种向日葵：每天浇水、松土，看着它长高" to "s"),
    intro = "王葆遇到难题就想：“假如我有一个宝葫芦，那可就省心了。”我们来想一想，每件事交给宝葫芦，真的好吗？",
    after = "课文里说，王葆真的得到宝葫芦以后，带给他的不是幸福，而是烦恼。为什么考试、比赛这些事，靠宝葫芦反而不好？如果你有一个宝葫芦，你会用它做什么？说给爸爸妈妈听。")

val SORT_CUINIAO = SortCfg("🔎 观察小翠鸟", "这些是写翠鸟“长什么样”，还是写它“在做什么”？",
    listOf(SortCat("look", "样子（外形）", "🪶", "#2FA58A"), SortCat("act", "动作", "💨", "#3D8FD1")),
    items("羽毛是翠绿的" to "look", "翅膀带着一些蓝色" to "look", "一张红色的长嘴" to "look", "比鹦鹉还漂亮" to "look",
        "静悄悄地停在船头" to "act", "一下子冲进水里" to "act", "长嘴衔着一条小鱼" to "act", "一口把小鱼吞了下去" to "act"),
    intro = "作者观察得真仔细！他先看到了翠鸟的样子，又看到了它捕鱼的动作。", say = true,
    after = "你也观察一种小动物：先看它的样子，再看它的动作，说三句话。", afterIco = "👀")

val SORT_XISHA = SortCfg("🗺️ 西沙寻宝图", "把宝贝放回它在的地方。",
    listOf(SortCat("w", "海水", "🌊", "#4F9BD8"), SortCat("b", "海底", "🪸", "#E98F8F"), SortCat("f", "海里的鱼", "🐠", "#F2B135"), SortCat("i", "海岛", "🏝️", "#7CC36E")),
    items("五光十色" to "w", "深蓝、淡青、浅绿、杏黄" to "w", "珊瑚" to "b", "海参" to "b", "大龙虾" to "b", "彩色的条纹" to "f", "头上一簇红缨" to "f",
        "鼓起气来像皮球" to "f", "茂密的树林" to "i", "各种海鸟" to "i", "遍地都是鸟蛋" to "i"),
    after = "为什么说西沙群岛是“富饶”的？用寻宝图上的宝贝说一说。", afterIco = "💎")

val SORT_SIJI = SortCfg("🍁 小兴安岭的四季", "先点景色，再点它属于的季节。",
    listOf(SortCat("1", "春天", "🌱", "#8FD3A8", "#E6F6EC"), SortCat("2", "夏天", "☀️", "#3E9B4F", "#E3F2E2"),
        SortCat("3", "秋天", "🍂", "#E5872E", "#FCEBD8"), SortCat("4", "冬天", "❄️", "#7FA7C9", "#E8F0F8")),
    items("抽出新的枝条" to "1", "积雪融化了" to "1", "小鹿在溪边散步" to "1", "葱葱茏茏" to "2", "乳白色的浓雾" to "2", "野花像个大花坛|真像个美丽的大花坛" to "2",
        "落叶在林间飞舞" to "3", "山葡萄和榛子|酸甜可口的山葡萄，又香又脆的榛子" to "3", "蘑菇和木耳" to "3", "雪花在空中飞舞" to "4", "黑熊躲进洞里冬眠|黑熊躲进自己的洞里冬眠" to "4", "紫貂捕捉野兔" to "4"),
    say = true, after = "如果去小兴安岭旅游，你会选哪个季节？用课文里的句子说说理由。", afterIco = "🧳")

val SORT_HK = SortCfg("🌃 香港的名片", "把每张小卡片放到它属于的那一段。",
    listOf(SortCat("t", "贸易港城市", "🚢", "#3D8FD1", "#E7F0FA"), SortCat("f", "美食天堂", "🍜", "#E5872E", "#FCEBD8"), SortCat("v", "旅游胜地", "🎆", "#8E6BCF", "#EFE8FA")),
    items("世界各地的商人来做生意|世界各地的商人都乐意来这里做生意" to "t", "商品琳琅满目，应有尽有|琳琅满目，应有尽有" to "t", "粤菜、川菜" to "f", "欧洲各国的佳肴" to "f", "游客大饱口福|游客不仅能大饱口福" to "f",
        "维多利亚港" to "v", "金紫荆雕塑" to "v", "夜晚变成灯的海洋|香港便成了灯的海洋" to "v"),
    say = true, after = "为什么说香港是一颗“璀璨的明珠”？用课文里的关键句说一说。", afterIco = "💎")

val SORT_MUSICIAN = SortCfg("🧺 谁是音乐家", "先点一张卡片，再点它属于的那一组。",
    listOf(SortCat("w", "风", "🪗", "#8FD3A8"), SortCat("s", "水", "🥁", "#9CC9F0"), SortCat("a", "动物", "🎤", "#F6C945")),
    items("手风琴" to "w", "呢喃细语" to "w", "雄伟的乐曲" to "w", "打击乐器" to "s", "滴滴答答" to "s", "叮叮咚咚" to "s", "淙淙" to "s", "潺潺" to "s",
        "哗哗" to "s", "叽叽喳喳" to "a", "唧哩哩" to "a", "青蛙的歌唱" to "a"),
    after = "闭上眼睛听一听你身边的声音：哪些像音乐？学着课文的样子说一说：“______是音乐家，它……”", afterIco = "🎼")

val SORT_ZHENGQI = SortCfg("🧪 童第周的两次“争气”", "先点一件事，再点它发生在什么时候。",
    listOf(SortCat("1", "17 岁在中学", "🏫", "#E5872E", "#FCEBD8"), SortCat("2", "28 岁在比利时留学", "🔬", "#3D8FD1", "#E7F0FA")),
    items("第一学期平均成绩才 45 分|平均成绩才45分" to "1", "再三恳求，才能再试读一学期|经过童第周再三恳求，才同意他跟班再试读一个学期" to "1", "天不亮就借着路灯看书|借着校园的路灯看书" to "1", "几何考了满分|几何还考了满分" to "1",
        "中国学生常常被外国同学瞧不起" to "2", "剥离青蛙卵的外膜，多年没人做成|需要剥离青蛙卵的外膜" to "2", "不声不响地刻苦钻研，反复实践" to "2", "教授兴奋地说：“童第周真行！”" to "2"),
    intro = "童第周两次在心里说“一定要争气”。第一次在中学，第二次在国外。他遇到了什么困难？又是怎样争气的？", say = true,
    after = "第一次，他想“我并不比别人笨”；第二次，他想“中国人并不比外国人笨”。你有没有过想“争气”的时候？你是怎么做的？", afterIco = "💪")

/** 找关键句：第几段 → 关键句是这一段的第几句（都在段首）。 */
val KEYS: Map<Int, Map<Int, Int>> = mapOf(16 to mapOf(1 to 0, 3 to 0, 4 to 0), 17 to mapOf(3 to 0, 4 to 0, 5 to 0), 19 to mapOf(1 to 0, 2 to 0, 3 to 0))

/** 一种声音：kind 是 assets/audio/nat 里合成的声音（tools/android_nature.py）；phrase 是课文里写它的句子，line 是要显示的整句。 */
data class SoundItem(val ico: String, val name: String, val word: String, val kind: String, val color: String, val phrase: String = "", val line: String = "")

/** ask：听音猜的时候猜什么（word 猜声音的词，name 猜是谁）。 */
data class SoundCfg(val title: String, val sub: String, val ask: String, val askText: String, val sounds: List<SoundItem>)

val SOUND_QIU = SoundCfg("👂 听听，秋的声音", "闭上眼睛听一听，再找一找诗里是怎么写的。", "name", "听一听，是谁发出的声音？", listOf(
    SoundItem("🍂", "黄叶", "“唰唰”", "leaves", "#F0B429", "是黄叶道别的话音", "大树抖抖手臂，“唰唰”，是黄叶道别的话音。"),
    SoundItem("🦗", "蟋蟀", "“㘗㘗”", "cricket", "#B7C98A", "是和阳台告别的歌韵", "蟋蟀振动翅膀，“㘗㘗”，是和阳台告别的歌韵。"),
    SoundItem("🪿", "大雁", "暖暖的叮咛", "geese", "#9CC9F0", "撒下一阵暖暖的叮咛", "一排排大雁追上白云，撒下一阵暖暖的叮咛。"),
    SoundItem("🌾", "秋风", "丰收的歌吟", "breeze", "#E5872E", "送来一片丰收的歌吟", "一阵阵秋风掠过田野，送来一片丰收的歌吟。"),
))

val SOUND_NATURE = SoundCfg("🎼 大自然音乐会", "风是音乐家，水是音乐家，动物是歌手。", "word", "听一听，这是哪种声音？", listOf(
    SoundItem("🍃", "微风", "轻轻柔柔", "breeze", "#8FD3A8", "当微风拂过，那声音轻轻柔柔的"),
    SoundItem("🌪️", "狂风", "雄伟的乐曲", "gale", "#7FA7C9", "当狂风吹起，整座森林都激动起来"),
    SoundItem("🌧️", "小雨滴", "滴滴答答", "rain", "#9CC9F0", "小雨滴敲敲打打"),
    SoundItem("💧", "雨滴敲屋顶", "叮叮咚咚", "drip", "#B7D7F5", "滴滴答答……叮叮咚咚……"),
    SoundItem("🏞️", "小溪", "淙淙", "stream", "#7DD3E0", "小溪淙淙，流向河流"),
    SoundItem("🌊", "大海", "哗哗", "sea", "#4F9BD8", "大海哗哗，汹涌澎湃"),
    SoundItem("🐦", "小鸟", "叽叽喳喳", "bird", "#F6C945", "听听树上叽叽喳喳的鸟叫"),
    SoundItem("🦗", "小虫", "唧哩哩", "cricket", "#C3D98A", "听听唧哩哩唧哩哩的虫鸣"),
    SoundItem("🐸", "青蛙", "青蛙的歌唱", "frog", "#7CC36E", "在水塘边散步，听听青蛙的歌唱"),
))

/** 秋天的雨把颜色分给了谁（key 是课文里那一句的开头，用来找整句读出来）。 */
data class PaintTarget(val k: String, val name: String, val cols: List<String>, val key: String)
val PAINT = listOf(
    PaintTarget("ginkgo", "银杏树", listOf("黄色"), "黄色给了银杏树"),
    PaintTarget("maple", "枫树", listOf("红色"), "红色给了枫树"),
    PaintTarget("field", "田野", listOf("金黄色"), "金黄色是给田野的"),
    PaintTarget("fruit", "果树", listOf("橙红色"), "橙红色是给果树的"),
    PaintTarget("flower", "菊花", listOf("紫红", "淡黄", "雪白"), "菊花仙子得到的颜色就更多了"),
)
val PAINT_COLORS = linkedMapOf("黄色" to "#F7D14C", "红色" to "#E2503F", "金黄色" to "#F0B429", "橙红色" to "#F27B35", "紫红" to "#B5487A", "淡黄" to "#F6E7A1", "雪白" to "#FFFFFF")

/** 红头在牛肚子里的旅行：按顺序点。say 是课文里的句子（读整句）。 */
data class CowStep(val k: String, val name: String, val say: String)
val COW_STEPS = listOf(
    CowStep("mouth", "牛嘴", "就和草一起被大黄牛卷到嘴里了"),
    CowStep("s1", "第一个胃", "它和草已经一起进了牛的肚子"),
    CowStep("s2", "第二个胃", "从第一个胃室到了第二个胃室"),
    CowStep("mouth", "回到牛嘴", "又从第二个胃室回到了牛嘴里"),
    CowStep("nose", "喷出来", "红头随着一团草一下子给喷了出来"),
)
const val COW_FACT = "牛有四个胃：瘤胃、网胃、瓣胃、皱胃。课文里青头说：“牛的胃有四个胃室，前三个主要是储存食物的，第四个才是管消化的！”" +
    "牛休息时会把草送回嘴里慢慢嚼，这叫“反刍”。红头就是趁这个机会出来的！"

/** 金色的草地：早上、中午、傍晚，草地什么颜色，为什么。 */
val DL_TIMES = listOf(
    Triple("早上", "绿色的", "花瓣合拢了"), Triple("中午", "金色的", "花朵张开了"), Triple("傍晚", "绿色的", "花瓣合拢了"),
)
val DL_SAY = listOf("发现草地并不是金色的，而是绿色的", "中午回家的时候，我看见草地是金色的", "傍晚的时候，草地又变绿了")
const val DL_WIN = "原来，蒲公英的花就像我们的手掌"

/** 司马光：古文和白话；朗读的停顿。 */
val SIMA = listOf(
    "群儿戏于庭" to "一群小孩在庭院里玩耍",
    "一儿登瓮，足跌没水中" to "一个小孩爬上大缸，脚一滑掉进缸里的水中",
    "众皆弃去" to "别的小孩都丢下他跑了",
    "光持石击瓮破之" to "司马光拿起石头砸破了大缸",
    "水迸，儿得活" to "水涌了出来，小孩得救了",
)
const val SIMA_PAUSE = "群儿/戏于庭，一儿/登瓮，足跌/没水中。众/皆弃去，光/持石/击瓮/破之，水迸，儿/得活。"
