package com.ailearn.xiaomo.learn

import kotlin.random.Random

/** 题目的配图，由 ui/components/Visuals.kt 画出来。 */
sealed interface Visual {
    data class Blocks(val h: List<List<Int>>) : Visual                           // 观察物体：h[行(由后到前)][列] = 高度
    data class Grid(val cells: List<Pair<Int, Int>>, val w: Int, val hgt: Int) : Visual // 视图或展开图（小方格）
    data class Solid(val kind: String) : Visual                                   // cube / cuboid / cylinder / sphere
    data class Ruler(val startMm: Int, val endMm: Int, val color: Long) : Visual
    data class Fraction(val parts: Int, val shaded: Int, val round: Boolean, val equal: Boolean = true) : Visual
    data class FracPair(val a: Pair<Int, Int>, val b: Pair<Int, Int>) : Visual
    data class Line(val kind: String, val labels: Pair<String, String>? = null) : Visual  // segment / ray / line
    data class Angles(val list: List<Pair<Int, Float>>) : Visual                   // (角度, 边长比例)，一个或两个
    data class Points(val n: Int) : Visual                                        // 直线上 n 个点
    data class Emoji(val rows: List<String>) : Visual                             // 用表情排出的数量或天平
    data class Column(val a: Int, val b: Int, val op: Char) : Visual               // 竖式（乘法）
}

sealed interface Ans {
    /** 选择题。bugs：选项下标 → 误区 id（选了这个错项说明可能有这个误区）。 */
    data class Choice(
        val opts: List<String>, val correct: Int, val bugs: Map<Int, String> = emptyMap(), val emoji: Boolean = false,
        val vis: List<Visual> = emptyList(),   // 不为空时，选项画成图（opts 只当朗读和记录用）
    ) : Ans
    /** 填数。bugs：错误答案 → 误区 id。column=true 时从个位往前填（竖式）。 */
    data class Num(val value: Int, val bugs: Map<Int, String> = emptyMap(), val column: Boolean = false, val unit: String = "") : Ans
}

data class Q(
    val prompt: String,
    val ans: Ans,
    val skill: String? = null,        // 知识点（掌握度）
    val item: String? = null,         // 记忆卡片（间隔复习），如 yw:c:晨、en:w:pencil
    val big: String? = null,          // 题干里放大显示的字、词、算式
    val visual: Visual? = null,
    val say: String? = null, val en: Boolean = false, val audio: String? = null, val sub: String = "yw",
    // 答完才读的内容（正确读音、完整诗句）。考回忆的题答前不能读，读了就等于说出答案
    val reveal: String? = null, val revealAudio: String? = null,
    val hints: Map<String, String> = emptyMap(),   // 误区 id → 引导提示
    val hint: String = "",
    val steps: List<String> = emptyList(),         // 两次不对时的讲解
)

/** 生成选择题：正确项 + 错项（可带误区 id），打乱顺序。 */
fun choice(right: String, wrong: List<Pair<String, String?>>, rnd: Random = Random.Default, emoji: Boolean = false): Ans.Choice {
    val all = (listOf(right to null) + wrong.distinctBy { it.first }.filter { it.first != right }).shuffled(rnd)
    val bugs = all.withIndex().mapNotNull { (i, p) -> p.second?.let { i to it } }.toMap()
    return Ans.Choice(all.map { it.first }, all.indexOfFirst { it.first == right }, bugs, emoji)
}

fun choiceOf(right: String, wrong: List<String>, rnd: Random = Random.Default, emoji: Boolean = false) =
    choice(right, wrong.map { it to null }, rnd, emoji)

/** 误区说明：给家长看（parent）、给孩子的引导（hint）、正确的想法（key）。 */
data class BugInfo(val id: String, val title: String, val parent: String, val key: String, val hint: String)

/** 图形选项：正确的图 + 错图（可带误区 id），打乱顺序。 */
fun choiceVis(right: Visual, wrong: List<Pair<Visual, String?>>, rnd: Random = Random.Default): Ans.Choice {
    val all = (listOf(right to null) + wrong).distinctBy { it.first }.shuffled(rnd)
    return Ans.Choice(all.indices.map { "图${it + 1}" }, all.indexOfFirst { it.first == right },
        all.withIndex().mapNotNull { (i, p) -> p.second?.let { i to it } }.toMap(), vis = all.map { it.first })
}
