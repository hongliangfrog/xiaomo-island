package com.ailearn.xiaomo.learn.math

import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.learn.choice
import com.ailearn.xiaomo.learn.choiceOf
import kotlin.random.Random

/** 综合与实践 曹冲称象的故事：克、千克、吨；换算；等量替换。 */
object Mass {
    private val ITEMS = listOf("一个鸡蛋约 50" to "克", "一个苹果约 200" to "克", "一枚 1 元硬币约 6" to "克", "一袋大米约 10" to "千克",
        "一个三年级同学约 30" to "千克", "一个西瓜约 5" to "千克", "一头大象约 5" to "吨", "一辆卡车能装 8" to "吨", "一箱牛奶约 6" to "千克", "一块橡皮约 10" to "克")

    fun unit(rnd: Random): Q {
        val (s, u) = ITEMS.random(rnd)
        val n = s.substringAfterLast(' ').toInt()
        val numBug = if (n >= 50) "克" else "千克"
        return Q("$s（  ），括号里填什么单位？", choice(u, listOf("克", "千克", "吨").filter { it != u }.map { it to (if (it == numBug) "w_num" else null) }, rnd),
            skill = "w_unit", hints = mapOf("w_num" to "别只看数字大小，先想一想这个东西到底重不重。"),
            steps = listOf("较轻的东西用克，一般的东西用千克，很重的东西用吨。", "所以填“$u”。"))
    }

    fun conv(rnd: Random): Q {
        val n = rnd.nextInt(2, 9)
        return when (rnd.nextInt(3)) {
            0 -> Q("${n}千克 = ？克", Ans.Num(n * 1000, mapOf(n * 100 to "w_rate", n * 10 to "w_rate"), unit = "克"), skill = "w_conv", big = "${n}千克 = ？克",
                hints = mapOf("w_rate" to "1 千克 = 1000 克，进率是 1000。"), steps = listOf("1 千克 = 1000 克", "$n 千克 = ${n * 1000} 克"))
            1 -> Q("${n}吨 = ？千克", Ans.Num(n * 1000, mapOf(n * 100 to "w_rate"), unit = "千克"), skill = "w_conv", big = "${n}吨 = ？千克",
                hints = mapOf("w_rate" to "1 吨 = 1000 千克。"), steps = listOf("1 吨 = 1000 千克", "$n 吨 = ${n * 1000} 千克"))
            else -> { val g = rnd.nextInt(1, 10) * 100
                Q("${n}千克${g}克 = ？克", Ans.Num(n * 1000 + g, mapOf(n * 100 + g to "w_rate", n + g to "w_rate"), unit = "克"), skill = "w_conv", big = "${n}千克${g}克 = ？克",
                    hints = mapOf("w_rate" to "先把 $n 千克换成克（1 千克 = 1000 克），再加上 $g 克。"), steps = listOf("$n 千克 = ${n * 1000} 克", "${n * 1000} + $g = ${n * 1000 + g}（克）")) }
        }
    }

    fun swap(rnd: Random): Q {
        if (rnd.nextBoolean()) {
            val baskets = rnd.nextInt(4, 9); val each = listOf(200, 250, 500).random(rnd)
            return Q("大象上船，船沉到刻线；换成 $baskets 筐石头，船也沉到同一条刻线。每筐石头重 $each 千克，大象重多少千克？",
                Ans.Num(baskets * each, mapOf(baskets + each to "w_add"), unit = "千克"), skill = "w_swap",
                visual = Visual.Emoji(listOf("🐘 = " + "🪨".repeat(baskets), "每筐 $each 千克")),
                hints = mapOf("w_add" to "船沉到同一刻线，说明大象和石头一样重。$baskets 筐、每筐 $each 千克，一共多重？"),
                steps = listOf("等量的等量相等：大象的重量 = 石头的总重量。", "$baskets × $each = ${baskets * each}（千克）"))
        }
        val a = rnd.nextInt(2, 4); val b = rnd.nextInt(2, 4)
        return Q("天平平衡了：$a 个🍎 和 1 个🍐 一样重，$b 个🍐 和 1 个🍉 一样重。1 个🍉 和几个🍎 一样重？", Ans.Num(a * b, mapOf(a + b to "w_add").filterKeys { it != a * b }), skill = "w_swap",
            visual = Visual.Emoji(listOf("🍎".repeat(a) + " = 🍐", "🍐".repeat(b) + " = 🍉")),
            hints = mapOf("w_add" to "把每个🍐都换成 $a 个🍎，$b 个🍐 就要换成多少个🍎？"),
            steps = listOf("1 个🍉 = $b 个🍐", "每个🍐 = $a 个🍎，所以 1 个🍉 = $b × $a = ${a * b} 个🍎"))
    }
}

/** 四 多位数乘一位数：口算、笔算（进位）、中间或末尾有 0、估算、解决问题。 */
object Mul {
    private fun digits(a: Int) = a.toString().reversed().map { it - '0' }

    /** 按某种做法算竖式。bug：nocarry 进位没加；carryfirst 先加进位再乘；zero 遇到 0 把进位丢了。 */
    fun calc(a: Int, b: Int, bug: String?): Int {
        val d = digits(a)
        val out = StringBuilder()
        var carry = 0
        for (i in d.indices) {
            val last = i == d.lastIndex
            val p = when (bug) {
                "x_carryfirst" -> (d[i] + carry) * b
                "x_nocarry" -> d[i] * b
                "x_zero" -> if (d[i] == 0) 0 else d[i] * b + carry
                else -> d[i] * b + carry
            }
            if (last) out.insert(0, p) else out.insert(0, p % 10)
            carry = if (bug == "x_nocarry") 0 else p / 10
        }
        return out.toString().toInt()
    }

    private fun colSteps(a: Int, b: Int): List<String> {
        val d = digits(a)
        val s = mutableListOf("用 $b 去乘 $a 的每一位，从个位乘起。")
        var carry = 0
        val names = listOf("个位", "十位", "百位", "千位")
        for (i in d.indices) {
            val p = d[i] * b + carry
            val write = if (i == d.lastIndex) "$p" else "${p % 10}"
            s += "${names[i]}：${d[i]} × $b${if (carry > 0) " + 进上来的 $carry" else ""} = $p，写 $write" + if (i < d.lastIndex && p >= 10) "，向前一位进 ${p / 10}。" else "。"
            carry = p / 10
        }
        return s + "所以 $a × $b = ${a * b}。"
    }

    private fun colQ(a: Int, b: Int, skill: String): Q {
        val right = a * b
        val bugs = listOf("x_nocarry", "x_carryfirst", "x_zero").associateBy { calc(a, b, it) }.filterKeys { it != right }
        return Q("用竖式算一算", Ans.Num(right, bugs.entries.associate { it.key to it.value }, column = true), skill = skill,
            visual = Visual.Column(a, b, '×'), big = "$a × $b",
            hints = mapOf("x_nocarry" to "哪一位乘出来满十了？满几十就要向前一位进几，别忘了加上。",
                "x_carryfirst" to "要先乘，再加上进上来的数。不能先把进位加到这一位上再乘。",
                "x_zero" to "0 乘任何数都得 0，可是别忘了加上后一位进上来的数。"),
            steps = colSteps(a, b))
    }

    fun col(rnd: Random): Q {
        val b = rnd.nextInt(3, 10)
        val a = if (rnd.nextBoolean()) rnd.nextInt(13, 99) else rnd.nextInt(112, 489)
        return colQ(if (a % 10 == 0) a + 3 else a, b, "x_col")
    }

    fun zero(rnd: Random): Q {
        val b = rnd.nextInt(3, 10)
        return if (rnd.nextBoolean()) {
            val a = rnd.nextInt(1, 9) * 100 + rnd.nextInt(3, 10)    // 中间有 0，比如 307
            colQ(a, b, "x_zero")
        } else {
            val a = rnd.nextInt(11, 99) * 10                          // 末尾有 0，比如 250
            Q("算一算", Ans.Num(a * b, mapOf(a / 10 * b to "x_endzero"), column = true), skill = "x_zero", visual = Visual.Column(a, b, '×'), big = "$a × $b",
                hints = mapOf("x_endzero" to "先算 ${a / 10} × $b，算完别忘了在后面添上 $a 末尾的那个 0。"),
                steps = listOf("先算 ${a / 10} × $b = ${a / 10 * b}", "$a 末尾有 1 个 0，在积的末尾添 1 个 0：${a * b}"))
        }
    }

    fun oral(rnd: Random): Q {
        return if (rnd.nextBoolean()) {
            val a = rnd.nextInt(2, 10) * listOf(10, 100).random(rnd); val b = rnd.nextInt(2, 10)
            val bugs = if ((a / (if (a >= 100) 100 else 10)) * b % 10 == 0) mapOf(a * b / 10 to "x_endzero") else emptyMap()
            Q("口算", Ans.Num(a * b, bugs), skill = "x_oral", big = "$a × $b",
                hints = mapOf("x_endzero" to "想一想：${a / (if (a >= 100) 100 else 10)} × $b 是多少？再看看后面要添几个 0。"),
                steps = listOf("先算 ${a / (if (a >= 100) 100 else 10)} × $b = ${a / (if (a >= 100) 100 else 10) * b}", "$a 末尾有${if (a >= 100) "两" else "一"}个 0，积的末尾也添上：${a * b}"))
        } else {
            val a = rnd.nextInt(11, 35); val b = rnd.nextInt(2, 6)
            Q("口算", Ans.Num(a * b, mapOf(a / 10 * 10 * b + a % 10 to "x_split").filterKeys { it != a * b }), skill = "x_oral", big = "$a × $b",
                hints = mapOf("x_split" to "把 $a 拆成 ${a / 10 * 10} 和 ${a % 10}，两部分都要乘 $b 哦。"),
                steps = listOf("${a / 10 * 10} × $b = ${a / 10 * 10 * b}", "${a % 10} × $b = ${a % 10 * b}", "${a / 10 * 10 * b} + ${a % 10 * b} = ${a * b}"))
        }
    }

    fun est(rnd: Random): Q {
        val near = rnd.nextInt(2, 9) * 100; val a = near + listOf(-2, -1, 1, 2, 3).random(rnd); val b = rnd.nextInt(3, 9)
        val right = near * b
        return Q("$a × $b 大约是多少？", choice("$right", listOf("${right / 10}" to null, "${right + 100 * b}" to null), rnd), skill = "x_est",
            big = "$a × $b ≈ ？", steps = listOf("$a 接近 $near。", "$near × $b = $right，所以大约是 $right。"))
    }

    fun word(rnd: Random): Q {
        return if (rnd.nextBoolean()) {
            val each = rnd.nextInt(12, 36); val n = rnd.nextInt(3, 9)
            Q("每箱有 $each 瓶水，$n 箱一共有多少瓶？", Ans.Num(each * n, mapOf(each + n to "x_add")), skill = "x_word",
                hints = mapOf("x_add" to "$n 箱，每箱都有 $each 瓶，是求 $n 个 $each 是多少。"),
                steps = listOf("求 $n 个 $each 是多少，用乘法。", "$each × $n = ${each * n}（瓶）"))
        } else {
            val a = rnd.nextInt(8, 25); val t = rnd.nextInt(2, 6)
            Q("小红有 $a 张贴纸，小明的贴纸是小红的 $t 倍。小明有多少张？", Ans.Num(a * t, mapOf(a + t to "x_add")), skill = "x_word",
                hints = mapOf("x_add" to "“是小红的 $t 倍”，就是有 $t 个 $a 那么多。"),
                steps = listOf("求一个数的几倍是多少，用乘法。", "$a × $t = ${a * t}（张）"))
        }
    }
}

/** 综合与实践 数字编码：身份证号、邮政编码、自己编学号。号码都是编出来的示例。 */
object Codes {
    fun id(rnd: Random): Q {
        val y = rnd.nextInt(1950, 2019); val m = rnd.nextInt(1, 13); val d = rnd.nextInt(1, 29)
        val g = rnd.nextInt(0, 10)
        val num = "110105" + "%04d%02d%02d".format(y, m, d) + "%02d".format(rnd.nextInt(0, 100)) + g + listOf("3", "7", "X").random(rnd)
        val shown = num.chunked(6).let { "${num.substring(0, 6)} ${num.substring(6, 14)} ${num.substring(14)}" }
        return if (rnd.nextBoolean()) Q("这是一个编出来的身份证号。它的主人是哪一年出生的？", Ans.Num(y, mapOf(num.substring(0, 4).toInt() to "c_pos")), skill = "c_code",
            big = shown, hints = mapOf("c_pos" to "前 6 位是地址码。出生日期从第 7 位开始，共 8 位。"),
            steps = listOf("身份证号一共 18 位：前 6 位是地址，第 7～14 位是出生日期。", "第 7～10 位是 $y，所以是 $y 年出生。"))
        else Q("这是一个编出来的身份证号。它的主人是男性还是女性？", choice(if (g % 2 == 1) "男性" else "女性", listOf((if (g % 2 == 1) "女性" else "男性") to "c_pos"), rnd),
            skill = "c_code", big = shown, hints = mapOf("c_pos" to "看倒数第 2 位：单数是男性，双数是女性。"),
            steps = listOf("第 17 位（倒数第 2 位）表示性别：单数是男性，双数是女性。", "这里是 $g，所以是${if (g % 2 == 1) "男性" else "女性"}。"))
    }

    fun school(rnd: Random): Q {
        val k = rnd.nextInt(1, 9); val s = rnd.nextInt(1, 46)
        val code = "3%d%02d".format(k, s)
        return if (rnd.nextBoolean()) Q("学号规则：第 1 位是年级，第 2 位是班级，最后两位是座号。$code 表示什么？",
            choice("三年级${k}班${s}号", listOf("三年级${s}班${k}号" to "c_pos", "${k}年级3班${s}号" to "c_pos"), rnd), skill = "c_code", big = code,
            hints = mapOf("c_pos" to "按规则一位一位地对：第 1 位、第 2 位、最后两位各表示什么？"),
            steps = listOf("3 → 三年级；$k → ${k}班；%02d → ${s}号。".format(s)))
        else Q("邮政编码一共有几位数字？", Ans.Num(6, mapOf(5 to "c_pos", 4 to "c_pos")), skill = "c_code",
            hint = "看看信封右上角的小方格，数一数。", steps = listOf("我国的邮政编码是 6 位数字，比如北京市的一个邮编是 100000。"))
    }
}
