package com.ailearn.xiaomo.learn

import kotlin.math.abs
import kotlin.random.Random

/**
 * 三位数减法的"错误规则库"（参考 Brown & Burton 1978、VanLehn 1990 对减法错误的整理）。
 * 每一种误区都是一个确定的算法：给定题目，就能算出有这个误区的孩子会写出什么答案。
 * 所以孩子的一个错答案，往往就能对上是哪一种误区。
 */
enum class Bug(val id: String, val title: String, val parent: String, val key: String, val hint: String) {
    SFL(
        "sfl", "不够减时倒过来减",
        "某一位不够减时，用下面的数减上面的数（比如个位 5−8 算成 8−5），没有借位。",
        "上面的数不够减，要向前一位借 1 当 10，变成十几再减",
        "这一位上面的数比下面小，够减吗？不够的话该怎么办？",
    ),
    NO_DEC(
        "nodec", "借了 1，前一位忘了减 1",
        "向前一位借了 1，但前一位没有减掉这个 1。",
        "向前一位借走了 1，前一位就要少 1",
        "借走了一个，那一位还剩几个呢？",
    ),
    ZERO_NINE(
        "zero9", "0 改成 9，百位忘了减 1",
        "被减数中间是 0 时，把 0 改成了 9，但百位没有减 1。",
        "十位的 0 借不出，要先从百位借 1，百位要少 1",
        "十位本来是 0，它借给个位的那个 1 是从哪里来的？",
    ),
    ZERO_SKIP(
        "zskip", "跳过 0 直接从百位借",
        "被减数中间是 0 时，跳过十位直接从百位借，十位的 0 没有变成 9。",
        "百位借 1 给十位变成 10，十位再借 1 给个位，十位还剩 9",
        "十位先变成 10，借给个位一个以后，还剩几个？",
    );

    companion object {
        fun byId(id: String): Bug? = entries.firstOrNull { it.id == id }
    }
}

/**
 * 一道减法题的竖式过程。下标 0 = 个位，1 = 十位，2 = 百位。
 * mod[i]：上面这一位最后被改成了几（借出后），null 表示没改；plusTen[i]：这一位借来了 10。
 */
class Trace(val top: IntArray, val bot: IntArray, val mod: Array<Int?>, val plusTen: BooleanArray, val res: IntArray) {
    val answer: Int get() = res[2] * 100 + res[1] * 10 + res[0]
    val valid: Boolean get() = res.all { it in 0..9 }
}

fun digits3(n: Int) = intArrayOf(n % 10, n / 10 % 10, n / 100 % 10)

/** 按某一种做法（bug=null 是正确做法）把 a−b 算一遍，记下每一步。 */
fun trace(a: Int, b: Int, bug: Bug?): Trace {
    val top = digits3(a)
    val bot = digits3(b)
    val d = top.copyOf()
    val mod = arrayOfNulls<Int>(3)
    val plusTen = BooleanArray(3)
    val res = IntArray(3)
    for (i in 0 until 3) {
        if (bug == Bug.SFL) {
            res[i] = abs(top[i] - bot[i])
            continue
        }
        if (d[i] < bot[i]) {
            when (bug) {
                Bug.NO_DEC -> Unit
                Bug.ZERO_NINE -> if (i + 1 < 3) {
                    if (d[i + 1] == 0) d[i + 1] = 9 else d[i + 1] -= 1
                    mod[i + 1] = d[i + 1]
                }
                Bug.ZERO_SKIP -> {
                    var j = i + 1
                    while (j < 3 && d[j] == 0) j++
                    if (j < 3) { d[j] -= 1; mod[j] = d[j] }
                }
                else -> {
                    var j = i + 1
                    while (j < 3 && d[j] == 0) j++
                    if (j < 3) {
                        d[j] -= 1; mod[j] = d[j]
                        for (k in j - 1 downTo i + 1) { d[k] = 9; mod[k] = 9 }
                    }
                }
            }
            d[i] += 10
            plusTen[i] = true
        }
        res[i] = d[i] - bot[i]
    }
    return Trace(top, bot, mod, plusTen, res)
}

data class SubItem(val a: Int, val b: Int, val skill: Skill) {
    val answer: Int get() = a - b
    val text: String get() = "$a − $b"
}

/** 对一个答案的诊断。slipColumn：只有一位差一点点，多半是口算失误。 */
data class Diagnosis(val correct: Boolean, val bugs: List<Bug>, val slipColumn: Int?, val wrongOp: Boolean)

object Subtraction {
    fun diagnose(item: SubItem, given: Int): Diagnosis {
        val c = item.answer
        if (given == c) return Diagnosis(true, emptyList(), null, false)
        val bugs = Bug.entries.filter { trace(item.a, item.b, it).answer.let { x -> x == given && x != c } }
        val g = digits3(given)
        val r = digits3(c)
        val diff = (0 until 3).filter { g[it] != r[it] }
        val slip = if (bugs.isEmpty() && given in 0..999 && diff.size == 1 && abs(g[diff[0]] - r[diff[0]]) <= 2) diff[0] else null
        return Diagnosis(false, bugs, slip, given == item.a + item.b)
    }

    /** 这道题能不能把某种误区"暴露"出来（有这个误区的孩子会答错）。 */
    fun reveals(item: SubItem, bug: Bug): Boolean = trace(item.a, item.b, bug).answer != item.answer

    /** 小墨"做错"的题里，哪几位和正确做法不一样（孩子点到其中一位就算找到了）。 */
    fun wrongColumns(item: SubItem, bug: Bug): Set<Int> {
        val t = trace(item.a, item.b, bug)
        val c = trace(item.a, item.b, null)
        return (0 until 3).filter { t.res[it] != c.res[it] || t.mod[it] != c.mod[it] }.toSet()
    }

    /**
     * "选一选"：正确的误区 + 最多两个干扰项。干扰项只用在这道题上真的会算错的误区，
     * 比如题里没有 0，就不出"跳过 0"这种一看就不相干的选项。
     */
    fun explainOptions(bug: Bug, item: SubItem, rnd: Random = Random.Default): List<Bug> {
        val plausible = Bug.entries.filter { it != bug && reveals(item, it) && trace(item.a, item.b, it).answer != trace(item.a, item.b, bug).answer }
        return (listOf(bug) + plausible.shuffled(rnd).take(2)).shuffled(rnd)
    }

    /**
     * 按知识点出题。focus 不为空时，挑一道"有这个误区就会答错、而且错得和别的误区不一样"的题，
     * 用来验证对这个误区的怀疑（主动诊断）。
     */
    fun generate(skill: Skill, rnd: Random = Random.Default, focus: Bug? = null, avoid: Set<Int> = emptySet()): SubItem {
        repeat(300) { attempt ->
            val item = candidate(skill, rnd)
            if (item.a in avoid) return@repeat
            if (!Bug.entries.all { trace(item.a, item.b, it).valid }) return@repeat
            if (focus != null) {
                val f = trace(item.a, item.b, focus).answer
                if (f == item.answer) return@repeat
                val others = Bug.entries.filter { it != focus }.map { trace(item.a, item.b, it).answer }
                if (f in others && attempt < 200) return@repeat
            }
            return item
        }
        return fallback(skill)
    }

    private fun candidate(skill: Skill, rnd: Random): SubItem {
        fun r(lo: Int, hi: Int) = if (hi <= lo) lo else rnd.nextInt(lo, hi + 1)
        val a2 = r(3, 9)
        val (a1, a0, b2, b1, b0) = when (skill.id) {
            "sub0" -> { val a1 = r(1, 9); val a0 = r(1, 9); listOf(a1, a0, r(1, a2 - 1), r(0, a1), r(1, a0)) }
            "sub1" -> { val a1 = r(1, 9); val a0 = r(0, 8); listOf(a1, a0, r(1, a2 - 1), r(0, a1 - 1), r(a0 + 1, 9)) }
            "sub2" -> { val a1 = r(1, 8); val a0 = r(0, 8); listOf(a1, a0, r(1, a2 - 2), r(a1, 9), r(a0 + 1, 9)) }
            else -> { val a0 = r(0, 8); listOf(0, a0, r(1, a2 - 2), r(1, 9), r(a0 + 1, 9)) }
        }
        return SubItem(a2 * 100 + a1 * 10 + a0, b2 * 100 + b1 * 10 + b0, skill)
    }

    private fun fallback(skill: Skill) = when (skill.id) {
        "sub0" -> SubItem(586, 243, skill)
        "sub1" -> SubItem(352, 128, skill)
        "sub2" -> SubItem(432, 158, skill)
        else -> SubItem(305, 128, skill)
    }
}

private val PLACE_ZH = listOf("个位", "十位", "百位")

/** 正确做法的分步讲解（完整例题），从个位往前说。 */
fun workedSteps(a: Int, b: Int): List<String> {
    val t = trace(a, b, null)
    val out = mutableListOf<String>()
    for (i in 0 until 3) {
        val shown = t.mod[i] ?: t.top[i]
        val before = if (t.plusTen[i]) shown + 10 else shown
        val head = when {
            t.mod[i] == null -> "${PLACE_ZH[i]}："
            t.top[i] == 0 -> "${PLACE_ZH[i]}：0 先变成 10，借走 1 以后剩 $shown，"
            else -> "${PLACE_ZH[i]}：${t.top[i]} 借走 1 以后剩 $shown，"
        }
        if (t.plusTen[i]) {
            // 左边一位原来是 0：借不出，要隔一位借（只会出现在个位向百位借的时候）
            val via = if (i + 2 < 3 && t.top[i + 1] == 0)
                "，${PLACE_ZH[i + 1]}是 0 借不出，要先从${PLACE_ZH[i + 2]}借" else ""
            out += "$head$shown 不够减 ${t.bot[i]}$via，借来 1 当 10，变成 $before，$before − ${t.bot[i]} = ${t.res[i]}。"
        } else {
            out += "$head$shown − ${t.bot[i]} = ${t.res[i]}。"
        }
    }
    return out
}

/** 出错开始的那一位：误区最先在哪一位露出来（下标 0 = 个位）。 */
fun firstWrongColumn(item: SubItem, bug: Bug): Int? = Subtraction.wrongColumns(item, bug).minOrNull()

/** 针对这道题的具体提示：说出是哪一位、哪几个数，还是用问题引导，不给答案。 */
fun specificHint(item: SubItem, bug: Bug): String {
    val t = trace(item.a, item.b, null)
    val i = firstWrongColumn(item, bug) ?: return bug.hint
    val p = PLACE_ZH
    return when (bug) {
        Bug.SFL -> {
            val c = (0 until 3).firstOrNull { t.top[it] < t.bot[it] } ?: i
            "看${p[c]}：上面是 ${t.top[c]}，下面是 ${t.bot[c]}。${t.top[c]} 够减 ${t.bot[c]} 吗？不够的话该怎么办？"
        }
        Bug.NO_DEC -> {
            val c = (0 until 2).firstOrNull { t.plusTen[it] } ?: i
            if (c == 0 && t.top[1] == 0) "十位是 0，借不出来，要先从百位借 1。百位的 ${t.top[2]} 借走 1 以后还剩几？十位又变成几？"
            else "${p[c]}向${p[c + 1]}借了 1。${p[c + 1]}原来是 ${t.top[c + 1]}，借走 1 个以后还剩几？"
        }
        Bug.ZERO_NINE -> "十位本来是 0，借不出来。借给个位的那个 1，其实是从百位来的。百位的 ${t.top[2]} 要怎么变？"
        Bug.ZERO_SKIP -> "百位借给十位 1 个，十位先变成 10。十位再借给个位 1 个，还剩几？"
    }
}
