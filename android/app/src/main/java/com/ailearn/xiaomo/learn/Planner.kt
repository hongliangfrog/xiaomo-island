package com.ailearn.xiaomo.learn

import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.content.YwUnit
import com.ailearn.xiaomo.data.LearnerState
import java.time.LocalDate

/**
 * 一个学习活动。ref 决定打开哪个页面，比如 yw:L5:write、sx:x_col、en:U2:say。game=true 是小游戏关卡。
 * group：闯关路线上的路牌（数学是知识点名字），groupTip 是点路牌时小墨读的说明。
 */
data class Act(val ref: String, val title: String, val icon: String, val sub: String = "", val game: Boolean = false,
               val group: String? = null, val groupTip: String? = null)

object Acts {
    /** game=true 的是小游戏关卡（闯关地图上画成星形关卡）。 */
    fun ofLesson(l: Lesson): List<Act> {
        val p = "yw:L${l.n}"
        val out = mutableListOf<Act>()
        // 预测单元：先边读边猜，再完整读，免得先知道了结局
        if (l.guess.isNotEmpty()) out += Act("$p:guess", "边读边猜", "🔮", "读一段，猜一猜")
        if (l.poems.isNotEmpty()) out += Act("$p:poem", "读古诗、背古诗", "📜", "逐步遮字背诵")
        else out += Act("$p:read", if (l.skim) "读课文（略读）" else "读课文", "📖", "听朗读，点字看拼音")
        // 这一课的专题互动（网页版 SPECIAL：调色盘、牛肚子路线、找关键句……），读完课文就玩
        com.ailearn.xiaomo.ui.yuwen.YwSpecials.of(l.n).forEachIndexed { i, sp -> out += Act("$p:sp$i", sp.name, sp.ico, sp.desc, game = true) }
        out += Act("$p:know", "认一认", "🔤", "${(l.shizi + l.xiezi).distinctBy { it.c }.size} 个生字：翻翻卡、听音找字")
        if (l.xiezi.isNotEmpty()) out += Act("$p:write", "写一写", "✍️", "${l.xiezi.size} 个字：看笔顺、描一描、默写")
        // 网页版闯关的"默写挑战"：挑 3 个还没记牢的字，不看提示写
        if (l.xiezi.size >= 2) out += Act("$p:dict", "默写挑战", "🏆", "听读音，凭记忆写 3 个字", game = true)
        if (l.ciyu.isNotEmpty()) out += Act("$p:words", "词语", "🧩", "选词填空、听音选词")
        // 网页版"听词拼词"：听一个词，按顺序点字拼出来
        if (l.ciyu.count { it.w.length in 2..5 } >= 3) out += Act("$p:build", "听词拼词", "🧱", "听一听，按顺序点出组成词语的字", game = true)
        if (l.poems.isNotEmpty()) out += Act("$p:train", "古诗火车", "🚂", "按节奏把诗句接起来", game = true)
        if (l.order.isNotEmpty()) out += Act("$p:order", "排一排", "🔢", "把句子排回原来的顺序")
        if (l.quiz.isNotEmpty() || l.classic.isNotEmpty()) out += Act("$p:think", "想一想", "💭", "理解课文")
        out += Act("$p:talk", "讲给小墨听", "🎤", "用自己的话讲一讲")
        return out
    }

    fun ofYwUnit(u: YwUnit): List<Act> = u.lessons.flatMap(::ofLesson) + listOf(
        Act("yw:U${u.n}:pop", "生字泡泡", "🎈", "听词语，点出那个字", game = true),
        Act("yw:U${u.n}:match", "生字翻翻乐", "🃏", "字和拼音配成对", game = true),
    ) + u.extras.flatMapIndexed { i, x ->
        val ref = "yw:U${u.n}:x$i"
        when (x.kind) {
            "语文园地" -> listOfNotNull(Act(ref, x.title, "🌱", "点读课本：交流平台、日积月累"),
                if (u.garden.isNotEmpty()) Act("yw:U${u.n}:garden", "识字加油站", "🔤", "${u.garden.size} 个要认的字") else null,
                Act("yw:U${u.n}:review", "单元字词复习", "🧩", "这一单元的字词混在一起"))
            "习作例文", "梳理与交流" -> listOf(Act(ref, "${x.kind}：${x.title.substringAfter("· ")}", "📄", "点读课本，看看别人怎么写"))
            else -> listOf(Act(ref, "${x.kind}：${x.title}", when (x.kind) { "口语交际" -> "🗣️"; "习作" -> "📝"; "快乐读书吧" -> "📚"; else -> "🌱" }, x.goal))
        }
    }

    fun ofEnUnit(u: EnUnit): List<Act> = if (u.words.isEmpty()) listOfNotNull(
        // 复习单元（PEP 的 Recycle）：没有新单词，只有课本上的大对话
        Act("en:U${u.n}:kb", "点读课本", "📘", "点哪句读哪句，有中文意思"),
        if (u.dialogs.any { it.roles.size >= 2 }) Act("en:U${u.n}:dialog", "角色扮演", "🎭", "选一个角色来演") else null,
        if ((u.sents + u.dialog).size >= 3) Act("en:U${u.n}:think", "句子什么意思", "💭", "看句子选意思") else null,
        Act("en:U${u.n}:chat", "和小墨说英语", "💬", "用学过的话聊几句"),
    ) else listOfNotNull(
        Act("en:U${u.n}:cards", "认单词", "🃏", "${u.words.size} 个单词"),
        // 网页版 Games 里的 Listen and choose / Look and choose
        if (u.words.size >= 4) Act("en:U${u.n}:hear", "听一听、看一看", "👂", "听单词选图，看图选单词") else null,
        Act("en:U${u.n}:pop", "单词泡泡", "🎈", "听音点泡泡", game = true),
        Act("en:U${u.n}:kb", "点读课本", "📘", "点哪句读哪句，有中文意思"),
        // 3D 小屋（ui/english/ToyRoom.kt）：Unit 2～6
        com.ailearn.xiaomo.ui.english.Rooms.of(u.n)?.let { r -> Act("en:U${u.n}:room", "3D 小屋：${r.name}", r.ico,
            when (r.mode) { "where" -> "把玩具放到桌子上、下、里面"; "globe" -> "转一转地球，听音找国旗"; "count" -> "数一数有几个，用英语说"; else -> "点一点听英文，听音找一找" }, game = true) },
        if (u.stories.isNotEmpty()) Act("en:U${u.n}:story", "故事时间", "📖", u.stories.joinToString("、") { it.shots.firstOrNull()?.items?.firstOrNull { i -> !i.head }?.t.orEmpty() }.take(30)) else null,
        if (u.songSecs.isNotEmpty()) Act("en:U${u.n}:song", "唱一唱", "🎵", "听课本原声，跟着唱") else null,
        Act("en:U${u.n}:say", "跟我说", "🗣️", "${u.sents.size} 个句子"),
        if (u.dialogs.any { it.roles.size >= 2 }) Act("en:U${u.n}:dialog", "角色扮演", "🎭", "选一个角色来演") else null,
        Act("en:U${u.n}:train", "句子火车", "🚂", "把单词按顺序接成句子", game = true),
        if (u.letters.isNotEmpty()) Act("en:U${u.n}:letters", "26 个字母", "🔠", "字母名和例词") else null,
        if (u.spell != null) Act("en:U${u.n}:spell", "拼读：字母 ${u.spell.v}", "🔤", "${u.spell.long?.ipa.orEmpty()} 和 ${u.spell.short?.ipa.orEmpty()}") else null,
        Act("en:U${u.n}:match", "单词翻翻乐", "🃏", "单词和图配成对", game = true),
        // 网页版 Spell it：用字母拼出单词
        if (com.ailearn.xiaomo.ui.english.spellWords(u).size >= 3) Act("en:U${u.n}:spellw", "Spell it! 拼一拼", "🔠", "听读音，用字母拼出单词", game = true) else null,
        Act("en:U${u.n}:think", "句子什么意思", "💭", "看句子选意思"),
        Act("en:U${u.n}:chat", "和小墨说英语", "💬", "用本单元的词聊几句"),
    )

    /**
     * 别的书的数学（题库，MathBank）：看课本 → 每个知识点的本领（5 道题）→ 单元挑战（泡泡、翻翻乐、混合练）。
     * 路牌是知识点，点路牌小墨读知识点说明（和自带那本一样）。
     */
    fun ofBankUnit(n: Int): List<Act> {
        val u = MathBank.unit(n) ?: return emptyList()
        val pages = MathBank.unitPages(n)
        val out = mutableListOf(Act("sx:b:U$n:book", "看课本：${u.title}", "📗", if (pages.size > 1) "课本第 ${pages.first()}～${pages.last()} 页" else "课本第 ${u.page} 页"))
        val used = HashSet<String>()
        MathBank.kps[n].orEmpty().forEach { kp ->
            // 小墨讲题（课本例题的动画讲解，tools/android_explain.py 录的）放在这个知识点的练习前面
            Books.explains.filter { it.unit == n && Books.bankKpOf(it) == kp }.forEach { e ->
                out += Act("sx:x:${e.id}", "${e.label} ${e.title}", "🎬", "课本第 ${e.page} 页 · 小墨讲题", group = kp.t, groupTip = kp.d)
            }
            kp.sk.filter { MathBank.has(it) && used.add(it) }.forEach { id ->
                out += Act("sx:b:$id", MathBank.skill(id)?.name ?: kp.t, u.ico.ifBlank { "🧮" }, "5 道题", group = kp.t, groupTip = kp.d)
            }
            // 动手实验室（网页的 lab，App 里有对应原生实验室的才放，ui/games/LabsB.kt）
            kp.lab.mapNotNull { com.ailearn.xiaomo.ui.games.BankLabs.kindOf(it) }.distinct().filter { used.add("lab:$it") }.forEach { k ->
                val (nm, ico) = com.ailearn.xiaomo.ui.games.BankLabs.INFO[k] ?: return@forEach
                out += Act("sx:b:U$n:lab:$k", nm, ico, "动手做一做，再答几题", game = true, group = kp.t, groupTip = kp.d)
            }
        }
        val ch = "单元挑战"
        MathBank.unitSkills(n).filter { used.add(it.id) }.forEach { out += Act("sx:b:${it.id}", it.name, u.ico.ifBlank { "🧮" }, "5 道题", group = ch) }
        if (com.ailearn.xiaomo.ui.games.BankGames.popPool(n).size >= 4) out += Act("sx:b:U$n:pop", "数学泡泡", "🎈", "点中正确的答案", game = true, group = ch)
        if (com.ailearn.xiaomo.ui.games.BankGames.matchPool(n).size >= 4) out += Act("sx:b:U$n:match", "配对翻翻乐", "🃏", "算式和得数配成对", game = true, group = ch)
        if (MathBank.unitSkills(n).size >= 2) out += Act("sx:b:U$n:mix", "单元混合练", "🎯", "各知识点混在一起", group = ch)
        return out
    }

    /** 按编号找回活动（今天的旅程锁定了某个活动时用）。 */
    fun find(ref: String): Act? = when {
        ref.startsWith("yw:") -> Books.yuwen.asSequence().flatMap { ofYwUnit(it) }.firstOrNull { it.ref == ref }
        ref.startsWith("en:") -> Books.english.asSequence().flatMap { ofEnUnit(it) }.firstOrNull { it.ref == ref }
        ref.startsWith("sx:b:") || (ref.startsWith("sx:") && MathBank.active) -> MathBank.units.asSequence().flatMap { ofBankUnit(it.n) }.firstOrNull { it.ref == ref }
        ref.startsWith("sx:") -> MathCurriculum.units.asSequence().flatMap { ofMathUnit(it.n) }.firstOrNull { it.ref == ref }
        else -> null
    }

    /** 动手小游戏挂在哪个知识点后面（知识点名字和网页版 kp-上新.js 一样）。 */
    private val MATH_PLAY = mapOf(
        "sx:U1:cube" to "从不同方向观察物体", "sx:U4:boat" to "综合与实践：曹冲称象的故事",
        "sx:U7:angle" to "锐角、直角、钝角", "sx:U8:pizza" to "认识几分之几",
        // 数学实验室（ui/games/MixLab.kt、RulerLab.kt、AreaLab.kt、ComboLab.kt）
        "sx:U2:mix" to "有括号，先算括号里面的", "sx:U3:ruler" to "认识毫米、分米",
        "sx:U5:area" to "笔算乘法（不进位、进位）", "sx:U9:combo" to "数学广角：搭配问题",
        "sx:U1:net" to "长方体纸盒的展开", "sx:U4:scale" to "认识克、千克和吨", "sx:U9:frog" to "数与运算",
    )

    /**
     * 数学一个单元的闯关路线，按课本顺序一个知识点一个知识点地走（路牌是知识点）：
     * 看课本 → 每个知识点：小墨讲题（课本例题的动画讲解）→ 练一练（动手小游戏跟在相关的知识点后面）→ 单元挑战（泡泡、翻翻乐、混合练）。
     * 第七单元是复习单元：前面几个知识点各练一组混合题，最后交错复习全册。
     */
    fun ofMathUnit(n: Int): List<Act> {
        val u = MathCurriculum.unit(n) ?: return emptyList()
        val pages = Books.mathPages[n].orEmpty()
        val book = Act("sx:U$n:book", "看课本：${u.title}", "📗", if (pages.size > 1) "课本第 ${pages.first()}～${pages.last()} 页" else "课本第 ${u.page} 页")
        val plays = listOfNotNull(
            if (n == 1) Act("sx:U1:cube", "3D 积木", "🧊", "转一转，从不同方向看", game = true) else null,
            // 动手小游戏（ui/games/MathPlay.kt）
            when (n) {
                4 -> Act("sx:U4:boat", "曹冲称象", "🐘", "用石头替大象称一称", game = true)
                7 -> Act("sx:U7:angle", "角的张口", "📐", "拖一拖，做出不同的角", game = true)
                8 -> Act("sx:U8:pizza", "分数披萨", "🍕", "先平均切，再放料", game = true)
                else -> null
            },
            // 数学实验室：动手看懂道理
            when (n) {
                2 -> Act("sx:U2:mix", "算式拆一拆", "🧮", "先算哪一步？写成递等式", game = true)
                3 -> Act("sx:U3:ruler", "尺子放大镜", "📏", "看清毫米刻度", game = true)
                5 -> Act("sx:U5:area", "乘法拆开算", "🟦", "方块阵分成两块算", game = true)
                9 -> Act("sx:U9:combo", "帽子和衣服", "🎩", "有序地搭配", game = true)
                else -> null
            },
            when (n) {
                1 -> Act("sx:U1:net", "纸盒展开", "📦", "先猜，再折成正方体", game = true)
                4 -> Act("sx:U4:scale", "天平称一称", "⚖️", "克和千克", game = true)
                9 -> Act("sx:U9:frog", "数轴小青蛙", "🐸", "跳 10、跳 1，次数最少", game = true)
                else -> null
            },
        )
        val challenge = "单元挑战"
        val tail = listOfNotNull(
            if (com.ailearn.xiaomo.ui.games.GameData.hasMathPop(n)) Act("sx:U$n:pop", "数学泡泡", "🎈", "点中正确的答案", game = true, group = challenge) else null,
            if (com.ailearn.xiaomo.ui.games.GameData.hasMathMatch(n)) Act("sx:U$n:match", "配对翻翻乐", "🃏", com.ailearn.xiaomo.ui.games.GameData.mathMatchTip(n), game = true, group = challenge) else null,
        )
        val out = mutableListOf(book)
        val used = HashSet<String>()
        val shown = HashSet<String>()
        val kps = Books.mathKps[n].orEmpty()
        kps.forEachIndexed { i, kp ->
            val g = kp.t.removePrefix("综合与实践：").removePrefix("数学广角：")
            fun add(a: Act) { out += a.copy(group = g, groupTip = kp.d) }
            Books.explains.filter { it.unit == n && Books.kpOf(it) == kp }.forEach { e ->
                add(Act("sx:x:${e.id}", "${e.label} ${e.title}", "🎬", "课本第 ${e.page} 页 · 小墨讲题"))
            }
            val own = kp.sk.mapNotNull { MathCurriculum.skill(it) }.filter { it.unit == n }
            if (n == MathCurriculum.REVIEW_UNIT && own.isEmpty()) {
                // 复习单元的知识点用到的是前面几个单元的本领：练一组混合题
                if (kp.sk.isNotEmpty()) add(Act("sx:U$n:kp$i", "综合练：$g", u.icon, kp.sk.mapNotNull { MathCurriculum.skill(it)?.name }.joinToString("、")))
            } else own.filter { used.add(it.id) }.forEach { add(Act("sx:${it.id}", it.name, u.icon, "5 道题")) }
            plays.filter { MATH_PLAY[it.ref] == kp.t && shown.add(it.ref) }.forEach { add(it) }
        }
        // 没挂到知识点上的本领和小游戏（数据缺了也不丢）
        u.skills.filter { used.add(it.id) }.forEach { out += Act("sx:${it.id}", it.name, u.icon, "5 道题", group = challenge) }
        plays.filter { shown.add(it.ref) }.forEach { out += it.copy(group = challenge) }
        out += tail
        if (n == MathCurriculum.REVIEW_UNIT) {
            out += Act("sx:U$n:review", "交错复习", "🔗", "所有单元混在一起练", group = challenge)
            out += Act("sx:U$n:pop", "数学泡泡大挑战", "🎈", "各单元的题混在一起", game = true, group = challenge)
            out += Act("sx:sub", "二年级复习：退位减法", "🧱", "用方块想一想", group = challenge)
        } else out += Act("sx:U$n:review", "单元混合练", "🎯", "各知识点混在一起", group = challenge)
        return out
    }
}

enum class StopKind { WARMUP, PRACTICE, OOPS, TALK }

/** 今天旅程里的一站。ref 是要打开的活动；skill、bug 只给退位减法复习的旧页面用。 */
data class Stop(val id: String, val kind: StopKind, val title: String, val sub: String, val skill: Skill?, val bug: Bug?, val ref: String = "", val icon: String = "")

/**
 * 规划器：确定的规则，家长看得懂。每天 5 站，15～25 分钟：
 * 热身（到期的字词卡片 + 学过的数学知识点）→ 语文 → 数学 → 英语 → 小墨也会错 / 讲给小墨听（隔天轮换）。
 * 每科都从“学校正在学的单元”里找下一个没做的活动；数学找第一个还没掌握的知识点。
 */
object Planner {
    fun nextAct(acts: List<Act>, s: LearnerState): Act? = acts.firstOrNull { !s.isDone(it.ref) }

    fun ywNext(s: LearnerState): Act? {
        val start = s.unit("yw")
        return Books.yuwen.filter { it.n >= start }.firstNotNullOfOrNull { nextAct(Acts.ofYwUnit(it), s) }
    }

    fun enNext(s: LearnerState): Act? {
        val start = s.unit("en")
        return Books.english.filter { it.n >= start }.firstNotNullOfOrNull { nextAct(Acts.ofEnUnit(it), s) }
    }

    fun mathSkill(s: LearnerState): MathSkill? {
        MathCurriculum.skill(s.plan["sx"].orEmpty())?.let { return it }
        val start = s.unit("sx")
        return MathCurriculum.units.filter { it.n >= start }.flatMap { it.skills }.firstOrNull { !s.mastered(it.id) }
    }

    /** 最可能有的误区：证据多于反例、还没被推翻的那个。skillId 不为空时只看这个知识点会出现的误区。 */
    fun focusBug(s: LearnerState, skillId: String? = null): String? {
        val allowed = skillId?.let { MathCurriculum.bugsOf(it) }
        return s.bugs.entries.filter { it.value.suspected && !it.value.resolved && (allowed == null || it.key in allowed) }
            .maxByOrNull { it.value.hits - it.value.against }?.key
    }

    /**
     * 今天的旅程。某一站打开过以后，它的活动就锁定到明天（存在 plan 里），
     * 做完了那一站还显示做过的那个活动，不会换成下一个。
     */
    fun today(s: LearnerState): List<Stop> {
        val due = s.items.count { it.value.due <= System.currentTimeMillis() }
        val yw = s.plan["yw"]?.let(Acts::find) ?: ywNext(s)
        val en = s.plan["en"]?.let(Acts::find) ?: enNext(s)
        val sk = if (MathBank.active) null else mathSkill(s)
        val bank = if (!MathBank.active) null else MathBank.units.filter { it.n >= s.unit("sx") }.flatMap { MathBank.unitSkills(it.n) }
            .firstOrNull { !s.mastered(MathBank.skillKey(it.id)) }
        val odd = LocalDate.now().dayOfYear % 2 == 1
        val warmSub = when { "warm" in s.doneStops -> "今天热过身了"; due > 0 -> "$due 张卡片到了该复习的时候"; else -> "几道小题，先把大脑叫醒" }
        val list = mutableListOf(Stop("warm", StopKind.WARMUP, "热身回想", warmSub, null, null, "rv:warm", "☀️"))
        yw?.let { list += Stop("yw", StopKind.PRACTICE, "语文：${it.title}", lessonOf(it.ref) ?: it.sub, null, null, it.ref, "📖") }
        sk?.let { list += Stop("sx", StopKind.PRACTICE, "数学：${it.name}", MathCurriculum.unit(it.unit)?.title.orEmpty(), null, null, "sx:${it.id}", "🧮") }
        bank?.let { list += Stop("sx", StopKind.PRACTICE, "数学：${it.name}", MathBank.unit(it.unit)?.title.orEmpty(), null, null, "sx:b:${it.id}", "🧮") }
        en?.let { list += Stop("en", StopKind.PRACTICE, "英语：${it.title}", enTitle(it.ref), null, null, it.ref, "🌍") }
        list += if (odd) Stop("fun", StopKind.OOPS, "小墨也会错", "帮小墨检查作业，找出错在哪", null, null, "oops", "🔍")
        else Stop("fun", StopKind.TALK, "讲给小墨听", "用自己的话讲讲今天学的", null, null, "talk", "🎤")
        return list
    }

    private fun lessonOf(ref: String): String? {
        val n = Regex("yw:L(\\d+)").find(ref)?.groupValues?.get(1)?.toIntOrNull() ?: return Regex("yw:U(\\d+)").find(ref)?.let { "第 ${it.groupValues[1]} 单元" }
        return Books.lesson(n)?.let { "第 ${it.n} 课 ${it.title}" }
    }

    private fun enTitle(ref: String): String {
        val n = Regex("en:U(\\d+)").find(ref)?.groupValues?.get(1)?.toIntOrNull() ?: return ""
        return Books.enUnit(n)?.let { "${it.label} ${it.title}" }.orEmpty()
    }

    fun next(s: LearnerState, stops: List<Stop>): Stop? = stops.firstOrNull { it.id !in s.doneStops }

    fun greeting(nick: String, s: LearnerState, stops: List<Stop>): String {
        val name = nick.ifBlank { "小朋友" }
        val nxt = next(s, stops)
        return when {
            nxt == null -> "今天的旅程全部完成啦，$name！合上手机，把今天学的讲给爸爸妈妈听吧。"
            s.doneStops.isEmpty() && s.skills.isEmpty() && s.items.isEmpty() -> "你好呀，$name！我是小墨。今天的旅程有 ${stops.size} 站，语文、数学、英语都有，我们一站一站走。"
            s.doneStops.isEmpty() -> "$name，欢迎回来！先热热身，再一站一站往前走。"
            else -> "做得好！下一站是「${nxt.title}」，准备好了吗？"
        }
    }

    // 退位减法复习页（二年级内容）用
    fun typicalBug(skill: Skill): Bug = when (skill.id) { "sub0", "sub1" -> Bug.SFL; "sub2" -> Bug.NO_DEC; else -> Bug.ZERO_NINE }
    fun subFrontier(s: LearnerState): Skill = Skills.chain.firstOrNull { !s.mastered(it.id) } ?: Skills.SUBZ
}
