package com.ailearn.xiaomo.learn.math

import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.learn.choice
import com.ailearn.xiaomo.learn.choiceOf
import com.ailearn.xiaomo.learn.choiceVis
import kotlin.random.Random

/** 五 线和角：线段、射线、直线；角的大小与边长无关；锐角、直角、钝角；数线段。 */
object Geo {
    private val NAME = mapOf("segment" to "线段", "ray" to "射线", "line" to "直线")

    fun line(rnd: Random): Q {
        return when (rnd.nextInt(3)) {
            0 -> { val k = NAME.keys.random(rnd)
                Q("这是什么线？", choiceOf(NAME[k]!!, NAME.values.filter { it != NAME[k] }, rnd), skill = "g_line", visual = Visual.Line(k),
                    hint = "数一数有几个端点：线段两个，射线一个，直线没有。",
                    steps = listOf("线段有 2 个端点，能量长度；射线有 1 个端点，向一边无限延伸；直线没有端点，向两边无限延伸。", "图上的是${NAME[k]}。")) }
            1 -> Q("射线 AB 和射线 BA 是同一条射线吗？", choice("不是，它们延伸的方向相反", listOf("是同一条" to "g_ab"), rnd), skill = "g_line",
                visual = Visual.Line("ray", "A" to "B"), hints = mapOf("g_ab" to "射线 AB 从 A 出发朝 B 延伸；射线 BA 从 B 出发朝 A 延伸。方向一样吗？"),
                steps = listOf("射线的名字，第一个字母是端点。", "AB 从 A 往 B 那边无限延伸，BA 从 B 往 A 那边延伸，所以不是同一条。"))
            else -> Q("哪一种线可以量出长度？", choice("线段", listOf("射线" to "g_inf", "直线" to "g_inf"), rnd), skill = "g_line",
                hints = mapOf("g_inf" to "射线和直线都能无限延伸，没有尽头，能量完吗？"),
                steps = listOf("只有线段两头都有端点，长度是固定的，能量出来。"))
        }
    }

    fun size(rnd: Random): Q {
        val small = rnd.nextInt(35, 60).toFloat(); val big = small + rnd.nextInt(25, 50)
        if (rnd.nextInt(3) == 0) {   // 一样大，边长不同
            return Q("哪个角大？", choice("一样大", listOf("①" to "g_arm", "②" to null), rnd), skill = "g_size",
                visual = Visual.Angles(listOf(small.toInt() to 1f, small.toInt() to 0.5f)),
                hints = mapOf("g_arm" to "角的大小看两条边张开得多大，跟边画得长短没有关系。"),
                steps = listOf("两条边张开的程度一样，所以两个角一样大。", "边画长一点、短一点，都不影响角的大小。"))
        }
        val bigFirst = rnd.nextBoolean()
        val list = if (bigFirst) listOf(big.toInt() to 0.45f, small.toInt() to 1f) else listOf(small.toInt() to 1f, big.toInt() to 0.45f)
        val right = if (bigFirst) "①" else "②"; val wrong = if (bigFirst) "②" else "①"
        return Q("哪个角大？", choice(right, listOf(wrong to "g_arm", "一样大" to null), rnd), skill = "g_size", visual = Visual.Angles(list),
            hints = mapOf("g_arm" to "边长的那个看起来大，可是要看两条边张开的大小。用三角尺比一比？"),
            steps = listOf("比角的大小，看两条边张口的大小，跟边的长短没关系。", "$right 号角张口更大，所以$right 号角大。"))
    }

    fun kind(rnd: Random): Q {
        val k = rnd.nextInt(3)
        val deg = when (k) { 0 -> rnd.nextInt(25, 72); 1 -> 90; else -> rnd.nextInt(110, 165) }
        val names = listOf("锐角", "直角", "钝角")
        return Q("这是什么角？", choiceOf(names[k], names.filter { it != names[k] }, rnd), skill = "g_kind",
            visual = Visual.Angles(listOf(deg to 1f)), hint = "用三角尺上的直角比一比：顶点对顶点，一条边对齐，看另一条边在里面还是外面。",
            steps = listOf("比直角小的是锐角，和直角一样的是直角，比直角大的是钝角。", "这个角是${names[k]}。"))
    }

    fun count(rnd: Random): Q {
        val n = rnd.nextInt(3, 6)
        val right = n * (n - 1) / 2
        return Q("直线上有 $n 个点，一共有几条线段？", Ans.Num(right, mapOf(n - 1 to "g_order").filterKeys { it != right }), skill = "g_count",
            visual = Visual.Points(n), hints = mapOf("g_order" to "不能只数相邻的两个点。从第一个点出发，它和后面每个点都能连成线段。"),
            steps = listOf("从第 1 个点出发数，有 ${n - 1} 条；从第 2 个点出发，有 ${n - 2} 条……", (n - 1 downTo 1).joinToString(" + ") + " = $right"))
    }
}

/** 六 分数的初步认识：几分之一、几分之几、比大小、同分母加减、一个整体的几分之几。 */
object Frac {
    private fun f(a: Int, b: Int) = "$a/$b"

    fun unit(rnd: Random): Q {
        val n = listOf(2, 3, 4, 5, 6, 8).random(rnd)
        return if (rnd.nextBoolean()) Q("涂色部分是这个图形的几分之一？", choiceOf(f(1, n), listOf(f(1, n + 1), f(n, 1), f(1, n - 1).takeIf { n > 2 } ?: f(2, n)), rnd),
            skill = "f_unit", visual = Visual.Fraction(n, 1, rnd.nextBoolean()), hint = "数一数一共平均分成了几份，涂色的是其中的几份。",
            steps = listOf("把这个图形平均分成 $n 份，涂色的是其中 1 份。", "所以是它的 ${f(1, n)}。"))
        else { val r = rnd.nextBoolean()
            Q("哪个图形的涂色部分是它的 ${f(1, 4)}？", choiceVis(Visual.Fraction(4, 1, r),
                listOf(Visual.Fraction(4, 1, r, equal = false) to "f_equal", Visual.Fraction(3, 1, r) to null, Visual.Fraction(2, 1, r) to null), rnd),
                skill = "f_unit", hints = mapOf("f_equal" to "这个图虽然分成了 4 份，可是每份一样大吗？只有平均分，才能用分数表示。"),
                steps = listOf("分数要先“平均分”：每一份必须一样大。", "平均分成 4 份，涂其中 1 份，才是 ${f(1, 4)}。")) }
    }

    fun part(rnd: Random): Q {
        val n = listOf(3, 4, 5, 6, 8).random(rnd); val k = rnd.nextInt(2, n)
        return Q("涂色部分是这个图形的几分之几？", choice(f(k, n), listOf(f(n, k) to "f_flip", f(n - k, n) to "f_rest", f(k, n + 1) to null), rnd),
            skill = "f_part", visual = Visual.Fraction(n, k, rnd.nextBoolean()),
            hints = mapOf("f_flip" to "分母（下面的数）表示平均分成几份，分子（上面的数）表示取了几份。", "f_rest" to "你数的是没涂色的部分。要数涂色的有几份。"),
            steps = listOf("平均分成 $n 份，分母是 $n。", "涂色的有 $k 份，分子是 $k，所以是 ${f(k, n)}。"))
    }

    fun cmp(rnd: Random): Q {
        return if (rnd.nextBoolean()) {
            val a = rnd.nextInt(2, 7); val b = a + rnd.nextInt(1, 4)
            Q("比大小：${f(1, a)} ○ ${f(1, b)}", choice(">", listOf("<" to "f_denom", "=" to null), rnd), skill = "f_cmp", big = "${f(1, a)} ○ ${f(1, b)}",
                visual = Visual.FracPair(1 to a, 1 to b), hints = mapOf("f_denom" to "分母越大，表示分的份数越多，每一份是变大还是变小？看看图。"),
                steps = listOf("同样大的饼，分成 $a 份和分成 $b 份。", "分的份数越多，每份越小，所以 ${f(1, a)} > ${f(1, b)}。"))
        } else {
            val n = rnd.nextInt(5, 10); val a = rnd.nextInt(1, n - 1); val b = rnd.nextInt(a + 1, n)
            Q("比大小：${f(a, n)} ○ ${f(b, n)}", choice("<", listOf(">" to "f_num", "=" to null), rnd), skill = "f_cmp", big = "${f(a, n)} ○ ${f(b, n)}",
                visual = Visual.FracPair(a to n, b to n), hints = mapOf("f_num" to "分母一样，每一份一样大，取的份数多的就大。"),
                steps = listOf("分母相同，每份一样大。", "$a 份比 $b 份少，所以 ${f(a, n)} < ${f(b, n)}。"))
        }
    }

    fun add(rnd: Random): Q {
        val n = rnd.nextInt(5, 10)
        return when (rnd.nextInt(3)) {
            0 -> { val a = rnd.nextInt(1, n - 2); val b = rnd.nextInt(1, n - a)
                Q("算一算：${f(a, n)} + ${f(b, n)}", choice(f(a + b, n), listOf(f(a + b, n + n) to "f_adddenom", f(a + b + 1, n) to null), rnd), skill = "f_add",
                    big = "${f(a, n)} + ${f(b, n)} = ？", hints = mapOf("f_adddenom" to "分母表示每份的大小，相加时每份大小变了吗？只把份数（分子）相加。"),
                    steps = listOf("$a 个 ${f(1, n)} 加 $b 个 ${f(1, n)}，是 ${a + b} 个 ${f(1, n)}。", "所以等于 ${f(a + b, n)}。")) }
            1 -> { val a = rnd.nextInt(3, n); val b = rnd.nextInt(1, a)
                Q("算一算：${f(a, n)} − ${f(b, n)}", choice(f(a - b, n), listOf(f(a - b, 0).let { "${a - b}/0" } to "f_adddenom", f(a - b, n - 1) to null), rnd), skill = "f_add",
                    big = "${f(a, n)} − ${f(b, n)} = ？", hints = mapOf("f_adddenom" to "分母不变，只把分子相减。"),
                    steps = listOf("$a 个 ${f(1, n)} 减去 $b 个 ${f(1, n)}，还剩 ${a - b} 个。", "所以等于 ${f(a - b, n)}。")) }
            else -> { val a = rnd.nextInt(1, n)
                Q("算一算：1 − ${f(a, n)}", choice(f(n - a, n), listOf(f(1 - 0, n).let { f(a - 1, n) } to "f_one", f(n - a, 1) to null), rnd), skill = "f_add",
                    big = "1 − ${f(a, n)} = ？", hints = mapOf("f_one" to "把 1 看成 ${f(n, n)}，再减。"),
                    steps = listOf("1 = ${f(n, n)}", "${f(n, n)} − ${f(a, n)} = ${f(n - a, n)}")) }
        }
    }

    fun set(rnd: Random): Q {
        val n = listOf(2, 3, 4, 5).random(rnd); val each = rnd.nextInt(2, 6); val total = n * each
        val k = if (rnd.nextBoolean() && n > 2) rnd.nextInt(2, n) else 1
        val fruit = listOf("🍑", "🍓", "🍬", "⚽").random(rnd)
        return Q("一共有 $total 个$fruit，它的 ${f(k, n)} 是几个？", Ans.Num(k * each, mapOf(total * n to "f_setmul", each to "f_setone").filterKeys { it != k * each }),
            skill = "f_set", visual = Visual.Emoji(List(n) { fruit.repeat(each) }),
            hints = mapOf("f_setmul" to "把 $total 个平均分成 $n 份，每份是几个？", "f_setone" to "1 份是 $each 个，${f(k, n)} 是这样的 $k 份。"),
            steps = listOf("把 $total 个平均分成 $n 份：$total ÷ $n = $each（个）。", "取其中 $k 份：$each × $k = ${each * k}（个）。"))
    }
}
