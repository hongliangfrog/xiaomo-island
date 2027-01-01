package com.ailearn.xiaomo.learn

import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.content.EnWord
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.content.Lesson
import kotlin.random.Random

/** 拼音干扰项：换声调、平翘舌、前后鼻音。 */
object Py {
    private val TONES = listOf("āáǎà", "ēéěè", "īíǐì", "ōóǒò", "ūúǔù", "ǖǘǚǜ")
    private const val PLAIN = "aeiouü"
    private fun split(p: String): Pair<String, Int> {
        for ((v, t) in TONES.withIndex()) { val i = p.indexOfFirst { it in t }; if (i >= 0) return p.replaceRange(i, i + 1, PLAIN[v].toString()) to t.indexOf(p[i]) + 1 }
        return p to 0
    }
    private fun mark(base: String, tone: Int): String {
        if (tone == 0) return base
        val i = listOf("a", "e", "ou").firstNotNullOfOrNull { k -> base.indexOf(k).takeIf { it >= 0 } } ?: base.indexOfLast { it in PLAIN }
        if (i < 0) return base
        return base.replaceRange(i, i + 1, TONES[PLAIN.indexOf(base[i])][tone - 1].toString())
    }
    fun variants(p: String, rnd: Random): List<String> {
        val (base, tone) = split(p)
        val tones = (1..4).filter { it != tone }.shuffled(rnd).take(2).map { mark(base, it) }
        val swaps = listOf("zh" to "z", "ch" to "c", "sh" to "s", "eng" to "en", "ing" to "in", "ang" to "an", "n" to "l", "l" to "n")
        val near = swaps.firstNotNullOfOrNull { (a, b) -> when { base.startsWith(a) -> mark(b + base.drop(a.length), tone); base.endsWith(a) -> mark(base.dropLast(a.length) + b, tone); else -> null } }
        return (tones + listOfNotNull(near)).distinct().filter { it != p }.take(3)
    }
}

object YwQuiz {
    fun charId(c: String) = "yw:c:$c"
    fun wordId(w: String) = "yw:w:$w"

    fun readChar(h: Hz, rnd: Random) = Q("这个字读什么？", choiceOf(h.py, Py.variants(h.py, rnd), rnd), item = charId(h.c), big = h.c,
        reveal = h.w.ifBlank { h.c }, revealAudio = h.a, hint = "想一想在“${h.w}”这个词里怎么读。", steps = listOf("${h.c}（${h.py}），${h.w}。"))

    fun hearChar(h: Hz, pool: List<Hz>, rnd: Random) = Q("听一听这个词，“？”是哪个字？", choiceOf(h.c, pool.filter { it.c != h.c }.shuffled(rnd).take(3).map { it.c }, rnd),
        item = charId(h.c), big = h.w.replace(h.c, "？"), say = h.w, audio = h.a, steps = listOf("“${h.w}”的“${h.c}”，读 ${h.py}。"))

    fun know(l: Lesson, rnd: Random): List<Q> = chars((l.shizi + l.xiezi).distinctBy { it.c }, rnd)

    /** 认字：一半看字选拼音，一半听词语找字（语文园地"识字加油站"也用它）。 */
    fun chars(pool: List<Hz>, rnd: Random, n: Int = 8): List<Q> =
        pool.shuffled(rnd).take(n).mapIndexed { i, h -> if (i % 2 == 0 || h.w.isBlank()) readChar(h, rnd) else hearChar(h, pool, rnd) }

    fun words(l: Lesson, rnd: Random): List<Q> {
        val ws = l.ciyu.map { it.w }
        val cl = l.cloze.filter { it.second in it.first }.shuffled(rnd).take(4).map { (s, w) ->
            Q("选词填空", choiceOf(w, (ws - w).shuffled(rnd).take(2).ifEmpty { listOf("高兴", "认真") }, rnd), item = wordId(w), big = s.replace(w, "（    ）"),
                say = s.replace(w, "，"), reveal = s, steps = listOf(s))
        }
        val hear = l.ciyu.shuffled(rnd).take((6 - cl.size).coerceAtLeast(2)).map { c ->
            Q("听一听，是哪个词？", choiceOf(c.w, (ws - c.w).shuffled(rnd).take(2), rnd), item = wordId(c.w), say = c.w, audio = c.a, steps = listOf("${c.w}（${c.py}）"))
        }
        return (cl + hear).shuffled(rnd)
    }

    fun understand(l: Lesson, rnd: Random): List<Q> = l.quiz.map { q ->
        Q(q.q, choiceOf(q.opts[0], q.opts.drop(1), rnd), say = q.q, steps = listOf("答案是：${q.opts[0]}。", "可以翻到课本第 ${l.page} 页再读一读。"))
    } + l.classic.shuffled(rnd).take(2).map { (a, b) ->
        Q("“$a”是什么意思？", choiceOf(b, (l.classic.map { it.second } - b).shuffled(rnd).take(2), rnd), big = a, say = a, steps = listOf("$a：$b。"))
    }

    fun poemFill(l: Lesson, rnd: Random): List<Q> = l.poems.flatMap { p ->
        p.lines.shuffled(rnd).take(2).map { line ->
            val t = line.t.trimEnd('，', '。', '？', '！')
            val i = rnd.nextInt(1, t.length - 1)
            val others = p.lines.flatMap { it.t.toList() }.filter { it.code > 0x4e00 && it != t[i] }.distinct().shuffled(rnd).take(2).map { it.toString() }
            // 只读空格前面的半句当提示，整句答完再读
            Q("《${p.title}》填一填", choiceOf(t[i].toString(), others, rnd), big = t.replaceRange(i, i + 1, "（　）"), say = t.substring(0, i),
                reveal = line.t, steps = listOf(line.t))
        }
    }

    /** 语文园地：本单元的字词混在一起复习。 */
    fun unitReview(lessons: List<Lesson>, rnd: Random): List<Q> =
        lessons.flatMap { l -> (l.shizi + l.xiezi).distinctBy { it.c }.shuffled(rnd).take(2).map { readChar(it, rnd) } + words(l, rnd).take(1) }.shuffled(rnd).take(10)
}

object EnQuiz {
    fun wordId(w: String) = "en:w:$w"

    fun hear(w: EnWord, pool: List<EnWord>, rnd: Random) = Q("Listen! 听一听，选出图片", choiceOf(w.e, pool.filter { it.w != w.w }.shuffled(rnd).take(3).map { it.e }, rnd, emoji = true),
        item = wordId(w.w), say = w.w, en = true, audio = w.a, sub = "en", steps = listOf("${w.e}  ${w.w}：${w.zh}"))

    fun look(w: EnWord, pool: List<EnWord>, rnd: Random) = Q("Look! 这是哪个单词？", choiceOf(w.w, pool.filter { it.w != w.w }.shuffled(rnd).take(2).map { it.w }, rnd),
        item = wordId(w.w), big = w.e, reveal = w.w, en = true, revealAudio = w.a, sub = "en", steps = listOf("${w.e}  ${w.w}：${w.zh}"))

    fun words(u: EnUnit, rnd: Random): List<Q> = u.words.shuffled(rnd).mapIndexed { i, w -> if (i % 2 == 0) hear(w, u.words, rnd) else look(w, u.words, rnd) }

    fun sentences(u: EnUnit, rnd: Random): List<Q> = (u.sents + u.dialog).distinctBy { it.en }.shuffled(rnd).take(6).map { s ->
        Q("这句英语是什么意思？", choiceOf(s.zh, (u.sents + u.dialog).map { it.zh }.filter { it != s.zh }.distinct().shuffled(rnd).take(2), rnd),
            big = s.en, say = s.en, en = true, audio = s.a, sub = "en", steps = listOf("${s.en}  ${s.zh}"))
    }

    /** 拼读：听一个词，判断里面的元音字母读字母名（长音）还是短音。 */
    fun spell(u: EnUnit, rnd: Random): List<Q> {
        val sp = u.spell ?: return emptyList()
        val lg = sp.long ?: return emptyList(); val sh = sp.short ?: return emptyList()
        val aud = sp.words.associate { it.w to it.a }
        val longOpt = "${lg.ipa}，和字母 ${sp.v.uppercase()} 的名字一样"; val shortOpt = "${sh.ipa}，短音"
        return (lg.words.map { it to true } + sh.words.map { it to false }).shuffled(rnd).map { (w, isLong) ->
            Q("“$w”里的 ${sp.v} 读哪个音？", choiceOf(if (isLong) longOpt else shortOpt, listOf(if (isLong) shortOpt else longOpt), rnd), big = w, say = w, en = true,
                audio = aud[w], sub = "en", steps = listOf(sp.note))
        }
    }

    fun letters(u: EnUnit, rnd: Random): List<Q> = u.letters.shuffled(rnd).take(8).map { l ->
        Q("听一听，这个单词是哪个字母开头的？", choiceOf(l.l, u.letters.map { it.l }.filter { it != l.l }.ifEmpty { listOf("Ss", "Tt") }.shuffled(rnd).take(2), rnd),
            say = l.w, en = true, big = l.e, steps = listOf("${l.w} 的第一个字母是 ${l.l.first()}。"))
    }
}

/** 热身：把到期的记忆卡片（字、词、单词）变成题目，混在一起考。 */
object Review {
    // 换书以后要跟着换，所以每次现算（几百个字，很快）
    private val chars get() = Books.lessons.flatMap { l -> (l.shizi + l.xiezi).map { it.c to it } }.toMap()
    private val words get() = Books.lessons.flatMap { l -> l.ciyu.map { it.w to (it to l) } }.toMap()
    private val en get() = Books.english.flatMap { u -> u.words.map { it.w to (it to u) } }.toMap()

    fun fromItem(id: String, rnd: Random): Q? {
        val key = id.substringAfter(':').substringAfter(':')
        return when {
            id.startsWith("yw:c:") -> chars[key]?.let { YwQuiz.readChar(it, rnd) }
            id.startsWith("yw:w:") -> words[key]?.let { (c, l) ->
                Q("听一听，是哪个词？", choiceOf(c.w, (l.ciyu.map { it.w } - c.w).shuffled(rnd).take(2), rnd), item = id, say = c.w, audio = c.a, steps = listOf("${c.w}（${c.py}）")) }
            id.startsWith("en:w:") -> en[key]?.let { (w, u) -> EnQuiz.hear(w, u.words, rnd) }
            else -> null
        }
    }
}
