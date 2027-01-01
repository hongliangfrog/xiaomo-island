package com.ailearn.xiaomo.agent

import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.EnLine
import com.ailearn.xiaomo.content.KbSec
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.content.EnWord
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.content.Poem
import com.ailearn.xiaomo.content.YwUnit
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual

/** LEARN：在学一段内容；OPEN：题目还没答对（不能说答案）；DONE：题目答完了（可以讲为什么、出变式题）。 */
enum class AskMode { LEARN, OPEN, DONE }

/**
 * "问小墨"的上下文：每个页面把孩子正在看的内容交给小墨。
 * facts 只给大模型看；quick 是对话框里的快捷提问；offline 是没连大模型时按顺序说的话。
 */
data class AskCtx(
    val title: String,
    val facts: String,
    val opener: String,
    val quick: List<String>,
    val mode: AskMode = AskMode.LEARN,
    val offline: List<String> = emptyList(),
)

/** 各种页面的上下文。 */
object Asks {
    private val SOLID = mapOf("cube" to "正方体", "cuboid" to "长方体", "cylinder" to "圆柱", "sphere" to "球")
    private val LINE = mapOf("segment" to "线段", "ray" to "射线", "line" to "直线")

    /** 把配图说成文字，大模型才知道孩子看到了什么。 */
    fun describe(v: Visual?): String = when (v) {
        null -> ""
        is Visual.Blocks -> "一堆小正方体，" + v.h.withIndex().joinToString("；") { (r, row) ->
            (if (r == v.h.lastIndex) "前排" else if (r == 0) "后排" else "中间排") + "从左到右每列 " + row.joinToString("、") + " 层"
        }
        is Visual.Grid -> "方格图（宽 ${v.w} 格、高 ${v.hgt} 格），涂色的格子（列,行，行从下往上数）：" + v.cells.joinToString(" ") { "(${it.first},${it.second})" }
        is Visual.Solid -> "一个${SOLID[v.kind] ?: v.kind}"
        is Visual.Ruler -> "一把直尺，物体左端对着 ${v.startMm / 10.0} 厘米，右端对着 ${v.endMm / 10.0} 厘米"
        is Visual.Fraction -> "一个${if (v.round) "圆" else "长方形"}${if (v.equal) "平均" else "（没有平均）"}分成 ${v.parts} 份，涂色 ${v.shaded} 份"
        is Visual.FracPair -> "两个一样大的图形，左边涂了 ${v.a.second} 份里的 ${v.a.first} 份，右边涂了 ${v.b.second} 份里的 ${v.b.first} 份"
        is Visual.Line -> "一条${LINE[v.kind] ?: v.kind}" + (v.labels?.let { "，两个字母是 ${it.first}、${it.second}" } ?: "")
        is Visual.Angles -> v.list.withIndex().joinToString("，") { (i, p) -> "${i + 1} 号角 ${p.first} 度（边画得长短比例 ${p.second}）" }
        is Visual.Points -> "一条直线上有 ${v.n} 个点"
        is Visual.Emoji -> v.rows.joinToString(" / ")
        is Visual.Column -> "竖式 ${v.a} ${v.op} ${v.b}"
    }

    /**
     * 一道题。done=false 时不把答案和讲解给大模型（防止它说漏嘴），只给题目和提示。
     * given/ok：孩子第一次的答案和对错。
     */
    fun quiz(title: String, q: Q, done: Boolean, right: String, given: String?, ok: Boolean?): AskCtx {
        val skill = q.skill?.let { MathCurriculum.skill(it) }
        val opts = (q.ans as? Ans.Choice)?.let { c ->
            if (c.vis.isEmpty()) "选项：" + c.opts.joinToString(" / ") else "选项是 ${c.vis.size} 幅图：" + c.vis.withIndex().joinToString("；") { (i, v) -> "图${i + 1}，${describe(v)}" }
        }
        val facts = buildString {
            appendLine("练习：$title")
            skill?.let { appendLine("知识点：${it.name}（${MathCurriculum.unit(it.unit)?.title}）") }
            appendLine("题目：${q.prompt}" + (q.big?.let { "  $it" } ?: ""))
            describe(q.visual).takeIf { it.isNotBlank() }?.let { appendLine("配图：$it") }
            opts?.let { appendLine(it) }
            if (done) {
                appendLine("正确答案：$right")
                given?.let { appendLine("孩子第一次答的是：$it（${if (ok == true) "对" else "不对"}）") }
                if (q.steps.isNotEmpty()) appendLine("讲解：" + q.steps.joinToString(" "))
            } else {
                given?.let { appendLine("孩子刚才答了“$it”，不对，正在重新想。") }
                q.hint.takeIf { it.isNotBlank() }?.let { appendLine("可以用的提示：$it") }
            }
        }
        return if (done) AskCtx(title, facts, "这题想聊聊吗？可以问我为什么，也可以让我出一道类似的考考你。",
            listOf("为什么是这个答案？", "换个例子讲讲", "出一道类似的题考考我", "生活里哪里用得到？"), AskMode.DONE,
            offline = q.steps.ifEmpty { listOf("正确答案是：$right。") } + "你能用自己的话，把为什么讲给爸爸妈妈听吗？")
        else AskCtx(title, facts, "这题哪里卡住了？先跟我说说你是怎么想的。",
            listOf("给我一点提示", "这题在问什么？", "我该从哪里想起？"), AskMode.OPEN,
            offline = listOfNotNull(q.hint.takeIf { it.isNotBlank() }, "再读一遍题目，把最关键的几个字圈出来。", "想好了就再试一次，错了也没关系。"))
    }

    fun lesson(l: Lesson, u: YwUnit?): AskCtx {
        val facts = buildString {
            appendLine("语文${com.ailearn.xiaomo.content.Shelf.book("yw").title}（${com.ailearn.xiaomo.content.Shelf.book("yw").eds["yw"].orEmpty()}）第 ${l.unit} 单元「${u?.theme.orEmpty()}」第 ${l.n} 课《${l.title}》，课本第 ${l.page} 页" +
                if (l.skim) "（略读课文）" else "")
            u?.goals?.takeIf { it.isNotEmpty() }?.let { appendLine("这个单元要学会：" + it.joinToString("；")) }
            l.tip.takeIf { it.isNotBlank() }?.let { appendLine("课本里的阅读提示：$it") }
            l.essence.takeIf { it.isNotBlank() }?.let { appendLine("这篇课文的精髓：$it") }
            if (l.talk.isNotEmpty()) appendLine("课后题：" + l.talk.joinToString("；"))
            if (l.notes.isNotEmpty()) appendLine("注释：" + l.notes.joinToString("；"))
            appendLine("课文：" + l.gistLong)
            if (l.ciyu.isNotEmpty()) appendLine("本课词语：" + l.ciyu.joinToString("、") { it.w })
        }
        return AskCtx("《${l.title}》", facts, "《${l.title}》你最喜欢哪个地方？有不懂的词句，也可以问我。",
            (l.deep.take(2) + listOf("这篇课文讲了什么？", "作者想告诉我们什么？", "有个词我不懂")).distinct().take(5),
            offline = listOfNotNull(l.essence.takeIf { it.isNotBlank() }, "把你最喜欢的一句读给家人听，说说为什么喜欢。"))
    }

    fun poem(l: Lesson, p: Poem): AskCtx {
        val facts = buildString {
            appendLine("古诗《${p.title}》，作者：${p.author}。出自${com.ailearn.xiaomo.content.Shelf.book("yw").title}第 ${l.n} 课《${l.title}》。")
            appendLine("全诗：" + p.lines.joinToString("") { it.t })
            if (p.meaning.isNotEmpty()) appendLine("意思：" + p.meaning.joinToString(""))
            if (p.notes.isNotEmpty()) appendLine("注释：" + p.notes.joinToString("；"))
            l.essence.takeIf { it.isNotBlank() }?.let { appendLine("这一课的精髓：$it") }
        }
        return AskCtx("《${p.title}》", facts, "读《${p.title}》的时候，你脑子里出现了什么画面？",
            listOf("这首诗描写了什么画面？", "诗人是什么心情？", "哪个字用得最妙？", "怎么背得又快又牢？"),
            offline = p.meaning.ifEmpty { listOf("闭上眼睛，一句一句想象诗里的画面。") })
    }

    fun hz(l: Lesson, h: Hz, strokes: Int): AskCtx = AskCtx("生字「${h.c}」",
        "${com.ailearn.xiaomo.content.Shelf.book("yw").title}《${l.title}》的生字「${h.c}」，读 ${h.py}，组词：${h.w}。一共 $strokes 笔。",
        "“${h.c}”这个字，你想怎么记住它？", listOf("这个字怎么记最快？", "用它组几个词", "它为什么是这个偏旁？", "用它说一句话"),
        offline = listOf("${h.c}（${h.py}），${h.w}。想一想它的偏旁和什么有关。", "用“${h.c}”组两个词，说给家人听。"))

    fun enWord(u: EnUnit, w: EnWord): AskCtx = AskCtx("单词 ${w.w}",
        "英语${com.ailearn.xiaomo.content.Shelf.book("en").title}「${u.label} ${u.title}」的单词：${w.w}（${w.zh}）。本单元单词：${u.words.joinToString(", ") { it.w }}。" +
            "句子：${u.sents.joinToString(" / ") { it.en }}",
        "Let's talk about “${w.w}”! 你想用它说一句什么？", listOf("这个词怎么用？", "教我用它说一句话", "它和哪个词容易混？", "Let's talk in English!"),
        offline = listOf("${w.w} 就是“${w.zh}”。试着说：This is a ${w.w}."))

    fun enLine(u: EnUnit, line: EnLine): AskCtx = AskCtx("句子 ${line.en}",
        "英语${com.ailearn.xiaomo.content.Shelf.book("en").title}（${com.ailearn.xiaomo.content.Shelf.book("en").eds["en"].orEmpty()}）「${u.label} ${u.title}」的句子：${line.en}（${line.zh}）。本单元的对话：" +
            u.dialog.take(12).joinToString(" / ") { Books.role(it.who).n.ifBlank { "?" } + ": " + it.en },
        "“${line.en}”这句话，你想在什么时候用？", listOf("这句话什么时候用？", "别人这样说，我怎么回答？", "换个词还能怎么说？"),
        offline = listOf("${line.en}：${line.zh}。"))

    fun unit(title: String, facts: String, quick: List<String>) = AskCtx(title, facts, "想聊聊「$title」吗？问我什么都可以。", quick)

    /** 点读课本的一段（英语板块、语文园地页）。 */
    fun kb(book: String, sec: KbSec): AskCtx {
        val en = book.startsWith("英语")
        val lines = sec.shots.flatMap { it.items }.filter { it.t.isNotBlank() }
            .joinToString("\n") { (it.who?.let { w -> Books.role(w).n + ": " } ?: "") + it.t + (if (it.zh.isNotBlank()) "（${it.zh}）" else "") }
        return AskCtx(sec.name.ifBlank { sec.zh }, "$book，课本第 ${sec.shots.firstOrNull()?.p ?: 0} 页「${sec.name} ${sec.zh}」上的内容：\n" + lines.take(1600),
            if (en) "这一页你想问什么？哪个词、哪句话不懂都可以问我。" else "这一页你想聊什么？",
            if (en) listOf("这句话什么意思？", "教我读一读", "用它编一个新句子", "这个故事讲了什么？") else listOf("这一页要我做什么？", "给我举个例子", "帮我想一想怎么说"))
    }
}
