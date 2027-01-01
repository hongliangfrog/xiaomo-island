package com.ailearn.xiaomo.ui.games

import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.content.YwUnit
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.EnQuiz
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.learn.YwQuiz
import kotlin.random.Random

/** 把课本内容变成小游戏的关卡。 */
object GameData {
    // ---------------- 语文 ----------------
    /** 生字泡泡：听一个词，点出“？”处的字。 */
    fun ywPop(u: YwUnit, rnd: Random): List<PopRound> {
        val pool = u.lessons.flatMap { it.shizi + it.xiezi }.distinctBy { it.c }.filter { it.w.length >= 2 && it.c in it.w }
        return pool.shuffled(rnd).take(8).map { h ->
            val targets = (pool.filter { it.c != h.c }.shuffled(rnd).take(3).map { it.c } + h.c).shuffled(rnd)
            PopRound("听一听，“？”是哪个字", targets, targets.indexOf(h.c), big = h.w.replace(h.c, "？"), say = h.w, audio = h.a, kai = true,
                reveal = "${h.c}（${h.py}），${h.w}", q = Q("听词选字", Ans.Choice(targets, targets.indexOf(h.c)), item = YwQuiz.charId(h.c)))
        }
    }

    /**
     * 一课的"听音找字"（网页版 bubbleGame）：听本课生字组的词，点出那个字。四个泡泡：本课的字为主，
     * 本课的字不够时用同一单元别的课的字补上。
     */
    fun ywPopLesson(l: com.ailearn.xiaomo.content.Lesson, rnd: Random): List<PopRound> {
        val own = (l.shizi + l.xiezi).distinctBy { it.c }
        val pool = own.filter { it.w.length >= 2 && it.c in it.w }
        val others = com.ailearn.xiaomo.content.Books.ywUnit(l.unit)?.lessons.orEmpty().flatMap { it.shizi + it.xiezi }.map { it.c }.distinct()
            .filter { c -> own.none { it.c == c } }
        return pool.shuffled(rnd).take(8).map { h ->
            val mates = own.map { it.c }.filter { it != h.c }.shuffled(rnd)
            val targets = ((mates.take(2) + others.shuffled(rnd)).distinct().take(3) + h.c).shuffled(rnd)
            PopRound("听一听，“？”是哪个字", targets, targets.indexOf(h.c), big = h.w.replace(h.c, "？"), say = h.w, audio = h.a, kai = true,
                reveal = "${h.c}（${h.py}），${h.w}", q = Q("听词选字", Ans.Choice(targets, targets.indexOf(h.c)), item = YwQuiz.charId(h.c)))
        }
    }

    /** 生字翻翻乐：字和拼音配对。 */
    fun ywMatch(u: YwUnit, rnd: Random): List<Pair<MCard, MCard>> {
        val pool = u.lessons.flatMap { it.xiezi.ifEmpty { it.shizi } }.distinctBy { it.c }.distinctBy { it.py }
        return pool.shuffled(rnd).take(6).mapIndexed { i, h ->
            MCard(i, h.c, kai = true, say = h.w.ifBlank { h.c }, audio = h.a) to MCard(i, h.py, say = h.w.ifBlank { h.c }, audio = h.a)
        }
    }

    /** 古诗火车：一联两句，按节奏拆成车厢。 */
    fun poemTrain(l: Lesson): List<TrainItem> = l.poems.flatMap { p ->
        p.lines.chunked(2).map { two ->
            TrainItem(two.flatMap { poemTokens(it.t) }, two.joinToString("") { it.t }, hint = "《${p.title}》${p.author}", sub = "yw", en = false, kai = true)
        }
    }

    // ---------------- 英语 ----------------
    fun enPop(u: EnUnit, rnd: Random): List<PopRound> {
        val ws = u.words.filter { it.e.isNotBlank() }.distinctBy { it.e }
        return ws.shuffled(rnd).take(8).map { w ->
            val targets = (ws.filter { it.w != w.w }.shuffled(rnd).take(3).map { it.e } + w.e).shuffled(rnd)
            PopRound("Listen! 点出你听到的", targets, targets.indexOf(w.e), say = w.w, audio = w.a, sub = "en", en = true, emoji = true,
                reveal = "${w.w}：${w.zh}", q = Q("听音选图", Ans.Choice(targets, targets.indexOf(w.e), emoji = true), item = EnQuiz.wordId(w.w)))
        }
    }

    fun enMatch(u: EnUnit, rnd: Random): List<Pair<MCard, MCard>> =
        u.words.filter { it.e.isNotBlank() }.distinctBy { it.e }.shuffled(rnd).take(6).mapIndexed { i, w ->
            MCard(i, w.w, say = w.w, en = true, audio = w.a, sub = "en") to MCard(i, w.e, say = w.w, en = true, audio = w.a, sub = "en")
        }

    fun enTrain(u: EnUnit, rnd: Random): List<TrainItem> =
        (u.sents + u.dialog).distinctBy { it.en }.filter { enTokens(it.en).size in 2..7 }.shuffled(rnd).take(5)
            .map { TrainItem(enTokens(it.en), it.en, hint = it.zh, audio = it.a) }

    // ---------------- 数学 ----------------
    /** 数学泡泡：这个单元的题，选择题直接做泡泡；填数题把常见的错误答案也做成泡泡。 */
    fun mathPop(unit: Int, rnd: Random): List<PopRound> {
        val skills = if (unit == MathCurriculum.REVIEW_UNIT) MathCurriculum.skills else MathCurriculum.unit(unit)?.skills.orEmpty().ifEmpty { MathCurriculum.skills }
        val out = mutableListOf<PopRound>()
        var guard = 0
        while (out.size < 8 && guard++ < 200) {
            val q = skills[rnd.nextInt(skills.size)].gen(rnd)
            if (q.visual is Visual.Blocks || q.visual is Visual.Grid) continue
            val r = when (val a = q.ans) {
                is Ans.Choice -> popFromQ(q)
                is Ans.Num -> {
                    val wrong = (a.bugs.keys + listOf(a.value + 10, a.value - 10, a.value + 1, a.value * 10, a.value - 1)).filter { it >= 0 && it != a.value }.distinct().take(3)
                    if (wrong.size < 3) null else {
                        val opts = (wrong + a.value).shuffled(rnd).map { "$it" }
                        val idx = opts.indexOf("${a.value}")
                        val bugs = opts.withIndex().mapNotNull { (i, s) -> a.bugs[s.toInt()]?.let { i to it } }.toMap()
                        PopRound(q.prompt.take(28), opts.map { it + a.unit.take(2) }, idx, big = q.big, reveal = q.steps.lastOrNull().orEmpty(),
                            q = q.copy(ans = Ans.Choice(opts, idx, bugs)))
                    }
                }
            }
            if (r != null && out.none { it.prompt == r.prompt && it.big == r.big }) out += r
        }
        return out
    }

    /** 数学翻翻乐：单位换算、分数图、算式和得数。 */
    fun mathMatch(unit: Int, rnd: Random): List<Pair<MCard, MCard>> {
        val pairs: List<Pair<MCard, MCard>> = when (unit) {
            3 -> listOf("1 厘米" to "10 毫米", "1 分米" to "10 厘米", "1 米" to "10 分米", "1 千米" to "1000 米", "3 厘米" to "30 毫米", "2 米" to "20 分米", "5 分米" to "50 厘米", "4 千米" to "4000 米")
                .shuffled(rnd).take(6).mapIndexed { i, (x, y) -> MCard(i, x, say = x) to MCard(i, y, say = y) }
            4 -> listOf("1 千克" to "1000 克", "1 吨" to "1000 千克", "2 千克" to "2000 克", "3 吨" to "3000 千克", "一个鸡蛋" to "约 50 克", "一头大象" to "约 5 吨", "一袋大米" to "10 千克")
                .shuffled(rnd).take(6).mapIndexed { i, (x, y) -> MCard(i, x, say = x) to MCard(i, y, say = y) }
            8 -> listOf(2, 3, 4, 5, 6, 8).flatMap { n -> listOf(n to 1, n to (n - 1).coerceAtLeast(1)) }.distinct().shuffled(rnd).take(6).mapIndexed { i, (n, k) ->
                MCard(i, "$k/$n", visual = Visual.Fraction(n, k, rnd.nextBoolean())) to MCard(i, "$k/$n", say = "${n}分之${k}")
            }
            2 -> List(6) { i -> val a = rnd.nextInt(2, 9); val b = rnd.nextInt(2, 9); val c = rnd.nextInt(1, 20)
                when (i % 3) { 0 -> "$c + $a × $b" to "${c + a * b}"; 1 -> "($c + $a) × $b" to "${(c + a) * b}"; else -> "${a * b + c} − $a × $b" to "$c" } }
                .distinctBy { it.second }.mapIndexed { i, (x, y) -> MCard(i, x, say = x) to MCard(i, y, say = y) }
            5 -> List(8) { val a = listOf(20, 30, 40, 200, 300, 12, 21, 13).random(rnd); val b = rnd.nextInt(2, 6); "$a × $b" to "${a * b}" }
                .distinctBy { it.second }.take(6).mapIndexed { i, (x, y) -> MCard(i, x, say = x) to MCard(i, y, say = y) }
            7 -> listOf("锐角" to Visual.Angles(listOf(50 to 1f)), "直角" to Visual.Angles(listOf(90 to 1f)), "钝角" to Visual.Angles(listOf(130 to 1f)),
                "线段" to Visual.Line("segment"), "射线" to Visual.Line("ray"), "直线" to Visual.Line("line"))
                .mapIndexed { i, (x, v) -> MCard(i, x, say = x) to MCard(i, x, visual = v) }
            else -> emptyList()
        }
        return pairs.take(6)
    }

    fun mathMatchTip(unit: Int) = when (unit) {
        3 -> "长度一样的两张牌是一对"; 4 -> "重量一样（或差不多）的是一对"; 8 -> "图和分数配一对"
        2 -> "算式和它的得数配一对"; 5 -> "乘法算式和积配一对"; 7 -> "名字和图形配一对"; else -> "找出一对一对的"
    }

    fun hasMathMatch(unit: Int) = unit in setOf(2, 3, 4, 5, 7, 8)
    fun hasMathPop(unit: Int) = unit in setOf(2, 3, 4, 5, 6, 8)
}
