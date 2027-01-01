package com.ailearn.xiaomo.learn.math

import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual
import kotlin.random.Random

/** 七 复习与关联 · 数学广角：搭配问题（和网页版 skills-新.js 的 combo 一样的三类题）。 */
object Combo {
    private val TOPS = listOf("👕", "🧥", "👚", "🎽")
    private val BOTTOMS = listOf("👖", "🩳", "👗", "🩲")

    fun gen(rnd: Random): Q = when (rnd.nextInt(3)) {
        0 -> wear(rnd)
        1 -> pickOne(rnd)
        else -> cards(rnd)
    }

    /** 上装、下装各选一件：乘法。 */
    private fun wear(rnd: Random): Q {
        val a = rnd.nextInt(2, 5); val b = rnd.nextInt(2, 5)
        return Q("有 $a 件上装、$b 件下装，每次上装和下装各穿 1 件，一共有几种穿法？", Ans.Num(a * b, mapOf(a + b to "m_add").filterKeys { it != a * b }, unit = "种"),
            skill = "m_combo", visual = Visual.Emoji(listOf(TOPS.take(a).joinToString(" "), BOTTOMS.take(b).joinToString(" "))),
            hints = mapOf("m_add" to "上装和下装都要穿。先拿第 1 件上装，它能配几条下装？每件上装都这样配一配。"),
            hint = "先固定一件上装，看它能配几件下装；再换下一件上装。",
            steps = listOf("每件上装都能配 $b 件下装。", "$a 件上装：$a × $b = ${a * b}（种）。", "按顺序一件一件地配，就不会重复，也不会漏掉。"))
    }

    /** 飞机、高铁只选一样：加法。 */
    private fun pickOne(rnd: Random): Q {
        val a = rnd.nextInt(2, 5); val b = rnd.nextInt(2, 5)
        return Q("去 A 市，有 $a 班飞机和 $b 班高铁可以坐，选一班去，一共有几种选择？", Ans.Num(a + b, mapOf(a * b to "m_mul").filterKeys { it != a + b }, unit = "种"),
            skill = "m_combo", visual = Visual.Emoji(listOf("✈️".repeat(a), "🚄".repeat(b))),
            hints = mapOf("m_mul" to "这次只坐一班车去，飞机和高铁不用都坐。是“选一样”，还是“两样都要选”？"),
            hint = "只选一班：可以从飞机里选，也可以从高铁里选。",
            steps = listOf("坐飞机有 $a 种选法，坐高铁有 $b 种选法，只选一班：", "$a + $b = ${a + b}（种）。", "“选一样”用加法；“两样都要选”（比如上装和下装）用乘法。"))
    }

    /** 三张数字卡片组两位数：有序地数。 */
    private fun cards(rnd: Random): Q {
        val d = (1..9).shuffled(rnd).take(3).sorted()
        val nums = d.flatMap { t -> d.filter { it != t }.map { t * 10 + it } }
        return Q("用 ${d.joinToString("、")} 三张数字卡片，能组成几个没有重复数字的两位数？", Ans.Num(6, mapOf(3 to "m_miss", 9 to "m_rep")),
            skill = "m_combo", big = d.joinToString("  ") { "[$it]" },
            hints = mapOf("m_miss" to "十位上放 ${d[0]} 时，个位可以放哪几张？十位换成 ${d[1]}、${d[2]} 呢？", "m_rep" to "卡片只有一张，同一个数字不能用两次，像 ${d[0]}${d[0]} 就不行。"),
            hint = "先定十位，再看个位能放哪几张，一个一个有序地写出来。",
            steps = listOf("十位是 ${d[0]}：${nums[0]}、${nums[1]}；十位是 ${d[1]}：${nums[2]}、${nums[3]}；十位是 ${d[2]}：${nums[4]}、${nums[5]}。", "一共 6 个。"))
    }
}
