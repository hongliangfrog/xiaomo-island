package com.ailearn.xiaomo.learn.math

import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.learn.choice
import com.ailearn.xiaomo.learn.choiceOf
import com.ailearn.xiaomo.learn.choiceVis
import kotlin.random.Random

/** 一 观察物体：前面、左面、上面看到的形状；看一个面推测立体图形；正方体展开图。 */
object Views {
    /** h[r][c]：r=0 是最后一排，最后一行离看的人最近。 */
    fun front(h: List<List<Int>>) = Visual.Grid(h[0].indices.flatMap { c -> (0 until h.maxOf { it[c] }).map { c to it } }, h[0].size, 2)
    fun left(h: List<List<Int>>) = Visual.Grid(h.indices.flatMap { r -> (0 until h[r].max()).map { r to it } }, h.size, 2)
    fun top(h: List<List<Int>>) = Visual.Grid(h.indices.flatMap { r -> h[r].indices.filter { h[r][it] > 0 }.map { c -> c to (h.size - 1 - r) } }, h[0].size, h.size)
    val DIRS = listOf("前面", "左面", "上面")

    fun dir(rnd: Random): Q {
        repeat(200) {
            val h = List(2) { List(3) { if (rnd.nextInt(10) < 2) 0 else rnd.nextInt(1, 3) } }
            if (h.sumOf { it.sum() } !in 4..8 || h[1].all { it == 0 }) return@repeat
            val v = listOf(front(h), left(h), top(h))
            if (v.map { it.cells.toSet() }.toSet().size < 3) return@repeat
            val k = rnd.nextInt(3)
            val name = listOf("前面", "左面", "上面")[k]
            val others = v.indices.filter { it != k }.map { v[it] to "v_mix" }
            return Q("这堆小正方体，从${name}看到的是哪个图形？", choiceVis(v[k], others, rnd), skill = "v_dir",
                visual = Visual.Blocks(h), hints = mapOf("v_mix" to "你选的是从另一个方向看到的形状。站到${name}去，想一想离你最近的那一排是什么样子？"),
                steps = listOf("从${name}看，前后挡住的方块只看得到一个。", "数一数每一列最高有几层，画出来就是从${name}看到的形状。"))
        }
        return solid(rnd)
    }

    private val SOLIDS = mapOf("cube" to "正方体", "cuboid" to "长方体", "cylinder" to "圆柱", "sphere" to "球")
    private fun viewOf(kind: String, dir: Int): String = when (kind) {
        "cube" -> "正方形"; "sphere" -> "圆形"; "cylinder" -> if (dir == 2) "圆形" else "长方形"; else -> "长方形"
    }

    fun solid(rnd: Random): Q {
        if (rnd.nextInt(3) == 0) {
            val circle = rnd.nextBoolean()
            return if (circle) Q("一个立体图形，从某个方向看是圆形。它可能是什么？",
                choice("可能是圆柱，也可能是球", listOf("一定是球" to "v_one", "一定是正方体" to null), rnd), skill = "v_solid",
                hints = mapOf("v_one" to "从上面看圆柱，看到的也是圆形哦。只看一个面，能确定是哪一个吗？"),
                steps = listOf("从上面看圆柱是圆形，从哪个方向看球都是圆形。", "所以只看到一个圆，可能是圆柱，也可能是球。"))
            else Q("一个立体图形，从前面看是正方形。它可能是什么？",
                choice("可能是正方体，也可能是长方体", listOf("一定是正方体" to "v_one", "一定是球" to null), rnd), skill = "v_solid",
                hints = mapOf("v_one" to "有的长方体，有一个面正好是正方形。只看一个面，能确定吗？"),
                steps = listOf("正方体的每个面都是正方形。", "有的长方体也有两个面是正方形，所以两种都有可能。"))
        }
        val kind = SOLIDS.keys.random(rnd)
        val dir = rnd.nextInt(3)
        val ans = viewOf(kind, dir)
        return Q("从${listOf("前面", "左面", "上面")[dir]}看这个${SOLIDS[kind]}，看到的是什么形状？",
            choiceOf(ans, listOf("正方形", "长方形", "圆形").filter { it != ans }, rnd), skill = "v_solid", visual = Visual.Solid(kind),
            steps = listOf("想象自己站在那个方向看过去。", "${SOLIDS[kind]}从这个方向看是$ans。"))
    }

    private fun g(vararg c: Pair<Int, Int>) = Visual.Grid(c.toList(), c.maxOf { it.first } + 1, c.maxOf { it.second } + 1)
    private fun strip(t: Int, b: Int) = g(0 to 1, 1 to 1, 2 to 1, 3 to 1, t to 2, b to 0)
    private val GOOD = listOf(strip(0, 0), strip(1, 0), strip(1, 2), strip(0, 3), strip(2, 1),
        g(0 to 0, 1 to 0, 2 to 0, 2 to 1, 3 to 1, 4 to 1), g(0 to 0, 1 to 0, 1 to 1, 2 to 1, 2 to 2, 3 to 2))
    private val BAD = listOf(
        g(0 to 0, 1 to 0, 0 to 1, 1 to 1, 2 to 1, 3 to 1) to "n_tian",          // 有田字形
        g(0 to 1, 1 to 1, 2 to 1, 3 to 1, 4 to 1, 2 to 0) to "n_five",          // 一行 5 个
        g(0 to 1, 1 to 1, 2 to 1, 3 to 1, 0 to 2, 3 to 2) to "n_same",          // 两块折到同一面
    )

    fun net(rnd: Random): Q = Q("哪一个能折成一个正方体？", choiceVis(GOOD.random(rnd), BAD.shuffled(rnd), rnd), skill = "v_net",
        hints = mapOf("n_tian" to "这个图里有“田”字形，四个面挤在一起，折起来会重叠。",
            "n_five" to "一行连着 5 个，折一圈只需要 4 个，第 5 个会和第 1 个重叠。",
            "n_same" to "上面那两块折起来会盖到同一个面上，就缺了一面。"),
        steps = listOf("记住两条：一行最多连着 4 个；不能出现田字形。", "不确定时，在脑子里一面一面折起来试试。"))
}

/** 二 混合运算：同级从左往右；先乘除后加减；有括号先算括号里。 */
object Expr {
    private fun steps(vararg s: String) = s.toList()

    fun same(rnd: Random): Q {
        return if (rnd.nextBoolean()) {
            val a = rnd.nextInt(50, 99); val b = rnd.nextInt(10, a - 10); val c = rnd.nextInt(5, 30)
            val right = a - b + c
            Q("算一算", Ans.Num(right, mapOf(a - (b + c) to "e_r2l").filterKeys { it != right && it >= 0 }), skill = "e_same",
                big = "$a − $b + $c", hints = mapOf("e_r2l" to "只有加减法的算式，要从左往右一步一步算。先算 $a − $b。"),
                steps = steps("只有加、减法，从左往右算。", "$a − $b = ${a - b}", "${a - b} + $c = $right"))
        } else {
            val c = rnd.nextInt(2, 5); val b = rnd.nextInt(2, 6); val q = rnd.nextInt(2, 9); val a = b * q * c
            val right = a / b * c
            Q("算一算", Ans.Num(right, mapOf(a / (b * c) to "e_r2l").filterKeys { it != right }), skill = "e_same",
                big = "$a ÷ $b × $c", hints = mapOf("e_r2l" to "只有乘除法的算式，也要从左往右算。先算 $a ÷ $b。"),
                steps = steps("只有乘、除法，从左往右算。", "$a ÷ $b = ${a / b}", "${a / b} × $c = $right"))
        }
    }

    fun two(rnd: Random): Q {
        val b = rnd.nextInt(2, 10); val c = rnd.nextInt(2, 10); val a = rnd.nextInt(10, 60)
        return when (rnd.nextInt(3)) {
            0 -> Q("算一算", Ans.Num(a + b * c, mapOf((a + b) * c to "e_l2r")), skill = "e_two", big = "$a + $b × $c",
                hints = mapOf("e_l2r" to "这里既有加法又有乘法，要先算乘法：$b × $c 是多少？"),
                steps = steps("先乘除，后加减。", "$b × $c = ${b * c}", "$a + ${b * c} = ${a + b * c}"))
            1 -> { val x = b * c + a
                Q("算一算", Ans.Num(x - b * c, mapOf((x - b) * c to "e_l2r").filterKeys { it >= 0 }), skill = "e_two", big = "$x − $b × $c",
                    hints = mapOf("e_l2r" to "减号后面跟着乘法，要先算 $b × $c。"),
                    steps = steps("先乘除，后加减。", "$b × $c = ${b * c}", "$x − ${b * c} = $a")) }
            else -> { val p = b * c
                Q("这道题第一步先算什么？", choice("$p ÷ $b", listOf("$a + $p" to "e_l2r"), rnd), skill = "e_two", big = "$a + $p ÷ $b",
                    hints = mapOf("e_l2r" to "加法写在前面，可是要先算除法哦。"),
                    steps = steps("先乘除，后加减：先算 $p ÷ $b = $c。", "再算 $a + $c = ${a + c}。")) }
        }
    }

    fun paren(rnd: Random): Q {
        val a = rnd.nextInt(10, 40); val b = rnd.nextInt(5, 30); val c = rnd.nextInt(2, 6)
        return if (rnd.nextBoolean()) Q("算一算", Ans.Num((a + b) * c, mapOf(a + b * c to "e_nopar")), skill = "e_par", big = "($a + $b) × $c",
            hints = mapOf("e_nopar" to "有括号，要先算括号里面的 $a + $b。"),
            steps = steps("有括号先算括号里的。", "$a + $b = ${a + b}", "${a + b} × $c = ${(a + b) * c}"))
        else { val s = c * rnd.nextInt(3, 12); val x = s + b
            Q("算一算", Ans.Num((x - b) / c, if ((b) % c == 0) mapOf(x - b / c to "e_nopar") else emptyMap()), skill = "e_par", big = "($x − $b) ÷ $c",
                hints = mapOf("e_nopar" to "括号里的 $x − $b 要先算。"),
                steps = steps("有括号先算括号里的。", "$x − $b = $s", "$s ÷ $c = ${s / c}")) }
    }

    fun word(rnd: Random): Q {
        val k = rnd.nextInt(3)
        if (k == 0) {
            val p = rnd.nextInt(3, 9); val n = rnd.nextInt(2, 6); val pay = (p * n / 10 + 1) * 10 + 10
            return Q("每盒彩笔 $p 元，买 $n 盒，付了 $pay 元。应找回多少元？哪个综合算式对？",
                choice("$pay − $p × $n", listOf("($pay − $p) × $n" to "e_l2r", "$pay − $p + $n" to null), rnd), skill = "e_word",
                hints = mapOf("e_l2r" to "先要算出买 $n 盒一共花了多少钱，再从 $pay 元里减去。按这个算式会先算哪一步？"),
                steps = listOf("先求花了多少钱：$p × $n = ${p * n}（元）。", "再求找回多少：$pay − ${p * n} = ${pay - p * n}（元）。", "先算乘法，所以不用加括号：$pay − $p × $n。"))
        }
        val a = rnd.nextInt(12, 25); val b = rnd.nextInt(12, 25); val g = listOf(2, 4, 5).random(rnd)
        val sum = a + b - (a + b) % g
        val b2 = sum - a
        return if (k == 1) Q("一班去了 $a 人，二班去了 $b2 人，平均分成 $g 组。每组几人？哪个综合算式对？",
            choice("($a + $b2) ÷ $g", listOf("$a + $b2 ÷ $g" to "e_nopar", "$a × $b2 ÷ $g" to null), rnd), skill = "e_word",
            hints = mapOf("e_nopar" to "要先算两个班一共多少人。可是不加括号的话，会先算除法哦。"),
            steps = listOf("先求一共多少人：$a + $b2 = $sum（人）。", "再平均分：$sum ÷ $g = ${sum / g}（人）。", "第一步是加法，合起来要加括号：($a + $b2) ÷ $g。"))
        else Q("一班去了 $a 人，二班去了 $b2 人，平均分成 $g 组。每组几人？", Ans.Num(sum / g), skill = "e_word",
            hint = "先算两个班一共有多少人，再平均分成 $g 组。",
            steps = listOf("$a + $b2 = $sum（人）", "$sum ÷ $g = ${sum / g}（人）"))
    }
}

/** 三 毫米、分米和千米：读尺子、单位换算、选合适的单位、千米。 */
object Length {
    fun ruler(rnd: Random): Q {
        val start = if (rnd.nextBoolean()) 0 else rnd.nextInt(1, 4) * 10
        val len = rnd.nextInt(12, 58)
        val end = start + len
        val name = listOf("橡皮", "回形针", "小钥匙", "蜡笔").random(rnd)
        return Q("这个${name}长多少毫米？", Ans.Num(len, if (start > 0) mapOf(end to "l_start") else emptyMap(), unit = "毫米"), skill = "l_mm",
            visual = Visual.Ruler(start, end, listOf(0xFFFF7A59, 0xFF2FA58A, 0xFF3442A8).random(rnd)),
            hints = mapOf("l_start" to "它不是从 0 刻度开始量的。终点的刻度要减去起点的刻度。"),
            hint = "1 厘米里有 10 个小格，每一小格是 1 毫米。",
            steps = listOf("起点在 ${start / 10} 厘米${if (start % 10 > 0) "${start % 10} 毫米" else ""}，终点在 ${end / 10} 厘米 ${end % 10} 毫米。",
                "$end − $start = $len，所以长 $len 毫米。"))
    }

    private data class Conv(val big: String, val small: String, val rate: Int, val wrong: Int)
    private val CONV = listOf(Conv("厘米", "毫米", 10, 100), Conv("分米", "厘米", 10, 100), Conv("米", "分米", 10, 100),
        Conv("米", "厘米", 100, 10), Conv("千米", "米", 1000, 100))

    fun conv(rnd: Random): Q {
        val c = CONV.random(rnd)
        val n = rnd.nextInt(2, 10)
        return when (rnd.nextInt(3)) {
            0 -> Q("${n}${c.big} = ？${c.small}", Ans.Num(n * c.rate, mapOf(n * c.wrong to "l_rate"), unit = c.small), skill = "l_conv", big = "${n}${c.big} = ？${c.small}",
                hints = mapOf("l_rate" to "想一想：1 ${c.big}等于多少${c.small}？"),
                steps = listOf("1 ${c.big} = ${c.rate} ${c.small}", "$n ${c.big} = $n × ${c.rate} = ${n * c.rate} ${c.small}"))
            1 -> Q("${n * c.rate}${c.small} = ？${c.big}", Ans.Num(n, mapOf(n * c.rate * c.rate to "l_dir"), unit = c.big), skill = "l_conv", big = "${n * c.rate}${c.small} = ？${c.big}",
                hints = mapOf("l_dir" to "小单位换成大单位，数会变小还是变大？"),
                steps = listOf("${c.rate} ${c.small} = 1 ${c.big}", "${n * c.rate} ÷ ${c.rate} = $n"))
            else -> { val m = rnd.nextInt(1, 9)
                Q("${n}厘米${m}毫米 = ？毫米", Ans.Num(n * 10 + m, mapOf(n + m to "l_rate", n * 100 + m to "l_rate"), unit = "毫米"), skill = "l_conv", big = "${n}厘米${m}毫米 = ？毫米",
                    hints = mapOf("l_rate" to "1 厘米 = 10 毫米。先把 $n 厘米换成毫米，再加上 $m 毫米。"),
                    steps = listOf("$n 厘米 = ${n * 10} 毫米", "${n * 10} + $m = ${n * 10 + m}（毫米）")) }
        }
    }

    private val UNITS = listOf("一枚硬币厚约 2" to "毫米", "一支铅笔长约 18" to "厘米", "课桌高约 7" to "分米", "教室门高约 2" to "米",
        "一张银行卡厚约 1" to "毫米", "一根跳绳长约 2" to "米", "学校跑道一圈约 400" to "米", "北京到天津约 120" to "千米", "火车每小时约行 200" to "千米", "数学书宽约 2" to "分米")

    fun unit(rnd: Random): Q {
        val (s, u) = UNITS.random(rnd)
        return Q("$s（  ），括号里填什么单位？", choiceOf(u, listOf("毫米", "厘米", "分米", "米", "千米").filter { it != u }.shuffled(rnd).take(3), rnd),
            skill = "l_unit", hint = "想一想 1 毫米、1 厘米、1 分米、1 米、1 千米大概有多长，再比一比。",
            steps = listOf("1 毫米约一张银行卡的厚度；1 厘米约指甲盖宽；1 分米约一拃；1 米约一大步多一点；1 千米要走十几分钟。", "所以填“$u”。"))
    }

    fun km(rnd: Random): Q {
        val k = rnd.nextInt(2, 6); val m = k * 1000 + listOf(-100, 100, 0).random(rnd)
        val right = when { k * 1000 > m -> ">"; k * 1000 < m -> "<"; else -> "=" }
        val wrong = if (k * 100 > m) ">" else "<"
        return Q("比一比：${k}千米 ○ ${m}米", choice(right, listOf(">", "<", "=").filter { it != right }.map { it to (if (it == wrong) "l_rate" else null) }, rnd),
            skill = "l_km", big = "${k}千米 ○ ${m}米", hints = mapOf("l_rate" to "1 千米 = 1000 米。先把 $k 千米换成米再比。"),
            steps = listOf("$k 千米 = ${k * 1000} 米", "${k * 1000} 米 $right $m 米"))
    }
}
