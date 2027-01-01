package com.ailearn.xiaomo.ui.games

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.BProb
import com.ailearn.xiaomo.learn.BankCheck
import com.ailearn.xiaomo.learn.MathBank
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProgressDots
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.components.shakeOn
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlin.random.Random

private val FRAC = Regex("⟨([^|⟩]*)\\|([^|⟩]*)\\|([^⟩]*)⟩")

/** 题目里的一段：文字、分数（带分数的整数部分可以为空）、第几个空。 */
private sealed interface Seg {
    data class T(val s: String) : Seg
    data class F(val w: String, val n: String, val d: String) : Seg
    data class B(val i: Int) : Seg
}

private fun segs(s: String): List<Seg> {
    val out = mutableListOf<Seg>()
    var blank = 0
    s.split("⟦⟧").forEachIndexed { k, part ->
        if (k > 0) out += Seg.B(blank++)
        var last = 0
        FRAC.findAll(part).forEach { m ->
            if (m.range.first > last) out += Seg.T(part.substring(last, m.range.first))
            out += Seg.F(m.groupValues[1], m.groupValues[2], m.groupValues[3])
            last = m.range.last + 1
        }
        if (last < part.length) out += Seg.T(part.substring(last))
    }
    return out
}

/** 一个上下排的分数（左边可以带整数部分）。 */
@Composable
fun FracView(w: String, n: String, d: String, size: TextUnit, color: Color = X.text) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (w.isNotEmpty()) Text(w, fontSize = size, color = color)
        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(horizontal = 2.dp)) {
            Text(n.ifEmpty { " " }, fontSize = size * 0.72f, color = color, lineHeight = size * 0.8f)
            Box(Modifier.width((maxOf(n.length, d.length, 1) * size.value * 0.5f + 6).dp).height(2.dp).background(color))
            Text(d.ifEmpty { " " }, fontSize = size * 0.72f, color = color, lineHeight = size * 0.8f)
        }
    }
}

/** 孩子填的答案：分数（3/4、2又1/3）也画成上下排。 */
@Composable
private fun AnsView(v: String, size: TextUnit, color: Color) {
    val m = Regex("^(-?\\d*)又(\\d*)/(\\d*)$").find(v)
    val mf = Regex("^(-?\\d*)/(\\d*)$").find(v)
    when {
        m != null -> FracView(m.groupValues[1], m.groupValues[2], m.groupValues[3], size, color)
        Regex("^(-?\\d*)又$").matches(v) -> FracView(v.dropLast(1), "", "", size, color)
        mf != null -> FracView("", mf.groupValues[1], mf.groupValues[2], size, color)
        else -> Text(v.replace("-", "−").replace(":", "∶").ifEmpty { " " }, fontSize = size, color = color, fontWeight = FontWeight.Medium)
    }
}

/**
 * 题目文字：分数画成上下排，⟦⟧ 画成可以点的空格（cur 是正在填的那个）。文字照常换行。
 */
@Composable
fun MathText(s: String, modifier: Modifier = Modifier, size: TextUnit = 22.sp, vals: List<String> = emptyList(), cur: Int = -1,
             okColor: Color? = null, onBlank: (Int) -> Unit = {}) {
    val parts = remember(s) { segs(s) }
    val inline = HashMap<String, InlineTextContent>()
    val text = buildAnnotatedString {
        parts.forEachIndexed { k, p ->
            when (p) {
                is Seg.T -> append(p.s)
                is Seg.F -> {
                    val id = "f$k"
                    appendInlineContent(id, "${p.n}/${p.d}")
                    val wEm = (maxOf(p.n.length, p.d.length, 1) * 0.42f + 0.35f + p.w.length * 0.6f)
                    inline[id] = InlineTextContent(Placeholder(wEm.em, 1.7.em, PlaceholderVerticalAlign.Center)) { FracView(p.w, p.n, p.d, size * 0.92f) }
                }
                is Seg.B -> {
                    val id = "b$k"
                    val v = vals.getOrElse(p.i) { "" }
                    appendInlineContent(id, "□")
                    val frac = v.contains('/')
                    val wEm = maxOf(2.2f, v.length * 0.62f + 0.9f) * if (frac) 0.8f else 1f
                    inline[id] = InlineTextContent(Placeholder(wEm.em, if (frac) 1.9.em else 1.35.em, PlaceholderVerticalAlign.Center)) {
                        Box(Modifier.fillMaxSize().press { onBlank(p.i) }.background(if (p.i == cur) Color(0xFFEAF1FF) else Color.White, RoundedCornerShape(8.dp))
                            .border(2.dp, okColor ?: if (p.i == cur) X.ink else X.line, RoundedCornerShape(8.dp)), contentAlignment = Alignment.Center) {
                            AnsView(v, size * 0.9f, okColor ?: X.ink)
                        }
                    }
                }
            }
        }
    }
    Text(text, modifier, fontSize = size, lineHeight = size * 1.75f, color = X.text, inlineContent = inline)
}

/** 竖式：上面两行数，下面一条线，再下面是孩子填的得数。 */
@Composable
private fun ColView(top: String, op: String, bot: String, v: String, ok: Color?) {
    val opS = when (op) { "*", "x" -> "×"; "/" -> "÷"; "-" -> "−"; else -> op }
    Column(Modifier.background(Color.White, RoundedCornerShape(16.dp)).padding(horizontal = 24.dp, vertical = 12.dp), horizontalAlignment = Alignment.End) {
        Text(top, fontSize = 34.sp, fontFamily = FontFamily.Monospace, letterSpacing = 4.sp, color = X.text)
        Text("$opS $bot", fontSize = 34.sp, fontFamily = FontFamily.Monospace, letterSpacing = 4.sp, color = X.text)
        Box(Modifier.width(((maxOf(top.length, bot.length + 2, v.length) * 26) + 10).dp).height(3.dp).background(X.text))
        Text(v.ifEmpty { "?" }, fontSize = 34.sp, fontFamily = FontFamily.Monospace, letterSpacing = 4.sp, color = ok ?: if (v.isEmpty()) X.line else X.ink)
    }
}

/** 数字键盘；extra 是这道题要用的新键（分数线、带分数、负号、比号、百分号、字母……，和网页一样答案里用到才出现）。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun BankPad(extra: List<String>, multi: Boolean, onKey: (String) -> Unit) {
    val label = mapOf("/" to "分数线", "又" to "带分数", "-" to "−", ":" to "∶", "×" to "×")
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        listOf(listOf("7", "8", "9"), listOf("4", "5", "6"), listOf("1", "2", "3"), listOf("0", ".", "⌫")).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                row.forEach { k -> PadKey(k, Modifier.weight(1f), if (k == "⌫") X.peach else Color.White) { onKey(k) } }
            }
        }
        if (extra.isNotEmpty()) FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            extra.forEach { k -> PadKey(label[k] ?: k, Modifier.widthIn(min = 72.dp), X.sky) { onKey(k) } }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (multi) PadKey("下一空 →", Modifier.weight(1f), X.lavender) { onKey("→") }
            PadKey("✓ 确定", Modifier.weight(1.4f), X.mint, Color.White) { onKey("✓") }
        }
    }
}

@Composable
private fun PadKey(t: String, modifier: Modifier, bg: Color, fg: Color = X.text, onClick: () -> Unit) {
    Box(modifier.height(54.dp).press(onClick = onClick).background(bg, RoundedCornerShape(16.dp)).border(1.dp, X.line, RoundedCornerShape(16.dp)),
        contentAlignment = Alignment.Center) { Text(t, fontSize = if (t.length > 2) 17.sp else 24.sp, color = fg, fontWeight = FontWeight.Medium) }
}

/**
 * 题库练习（网页版 runSet）：选择题、填空（一个或几个空）、竖式。第一次就答对才算进掌握度。
 * 填空错两次、选择题错一次出现"💡 想一想"（网页的讲解）；还不会可以"看答案"，再做下一题。做完按一次做对的比例给星星。
 */
@Composable
fun BankQuiz(title: String, items: List<Pair<String, BProb>>, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val list = remember(game) { if (game == 0) items else items.map { (sid, _) -> MathBank.pick(sid, 1).firstOrNull() ?: items.random() } }
    var idx by remember(game) { mutableIntStateOf(0) }
    val results = remember(game) { mutableStateListOf<Boolean?>().apply { repeat(list.size) { add(null) } } }
    var result by remember(game) { mutableStateOf(false) }
    val cur = list.getOrNull(idx)
    val p = cur?.second
    val vals = remember(game, idx) { mutableStateListOf<String>().apply { repeat(p?.a?.size ?: 1) { add("") } } }
    var blank by remember(game, idx) { mutableIntStateOf(0) }
    var tries by remember(game, idx) { mutableIntStateOf(0) }
    var solved by remember(game, idx) { mutableStateOf(false) }
    var reveal by remember(game, idx) { mutableStateOf(false) }
    var shake by remember(game, idx) { mutableIntStateOf(0) }
    val wrongOpts = remember(game, idx) { mutableStateListOf<String>() }
    var msg by remember(game, idx) { mutableStateOf(if (p?.t == 'c') "选一选。" else "点键盘填一填，填好按 ✓。") }
    val opts = remember(game, idx) { p?.opts.orEmpty().shuffled(Random(idx * 31 + game)) }
    val skillName = cur?.let { MathBank.skill(it.first)?.name }.orEmpty()
    ProvideAsk(remember(game, idx, solved || reveal) {
        Asks.unit("数学：$skillName", "${MathBank.unit(MathBank.skill(cur?.first.orEmpty())?.unit ?: 0)?.title.orEmpty()}「$skillName」。题目：${BankCheck.speakable(p?.q.orEmpty())}" +
            if (solved || reveal) "。答案：${p?.a.orEmpty().joinToString("、") { BankCheck.plain(it) }}。讲解：${BankCheck.plain(p?.ex.orEmpty())}"
            else "。孩子还没做出来：不要说答案，一步一步引导他想。",
            listOf("给我一点提示", "这一类题怎么想？", "能再出一道类似的题吗？"))
    })
    fun say(t: String) { msg = t; a.speaker.say(BankCheck.speakable(t)) }
    LaunchedEffect(game, idx) { if (p != null) { delay(300); a.speaker.say(BankCheck.speakable(p.q.replace("（ ）", "几").replace("⟦⟧", "几"))) } }

    fun record(ok: Boolean, given: String) {
        val sid = cur?.first ?: return
        a.learner.recordQ(Q(BankCheck.plain(p?.q.orEmpty()).take(60), Ans.Num(0), skill = MathBank.skillKey(sid)), given, ok, null, hinted = false, firstTry = true, bugIn = null)
    }
    fun right() {
        if (tries == 0) { results[idx] = true; record(true, vals.joinToString("、")) }
        solved = true; Sfx.play("ding", 0.7f)
        say(listOf("对啦！", "真棒！", "完全正确！", "答对了！").random())
    }
    fun wrong(given: String) {
        if (tries == 0) { results[idx] = false; record(false, given) }
        tries++; shake++; Sfx.play("buzz", 0.35f)
        if (p?.t == 'c' || tries >= 2) say("再想一想。看看下面的提示。") else say("不对哦，再算一算。")
    }
    fun next() { if (idx + 1 >= list.size) result = true else idx++ }
    fun key(k: String) {
        if (p == null || solved || reveal) return
        Sfx.play("click", 0.3f)
        when (k) {
            "⌫" -> vals[blank] = vals[blank].dropLast(1)
            "→" -> blank = (blank + 1) % vals.size
            "✓" -> {
                if (vals.any { it.isEmpty() }) { say("还有空没填。"); return }
                if (BankCheck.all(vals.toList(), p)) right() else { wrong(vals.joinToString("、")); vals.indices.forEach { vals[it] = "" }; blank = 0 }
            }
            else -> if (vals[blank].length < 14) vals[blank] = vals[blank] + k
        }
    }

    val stars = starsOf(results.count { it == true }, list.size)
    GameShell(title, skyBg(Color(0xFFE6F6EE), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { ProgressDots(list.size, idx, results) }) {
        if (p == null) { XiaomoSays("这里还没有题。", size = 60.dp); return@GameShell }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(msg, mood = when { solved -> Mood.CHEER; tries > 0 -> Mood.THINK; else -> Mood.HAPPY }, size = 52.dp,
                onTapXiaomo = { a.speaker.say(BankCheck.speakable(p.q)) })
            Column(Modifier.fillMaxWidth().shakeOn(shake).background(Color.White, RoundedCornerShape(22.dp)).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)) {
                (p.qpic ?: p.pic)?.let { AssetImage("books/${MathBank.book}/mpic/$it.webp", Modifier.fillMaxWidth().heightIn(max = 320.dp), ContentScale.Fit) }
                val okC = if (solved) X.mint else null
                if (p.t == 'v' && p.col != null) {
                    if (p.q.isNotBlank() && !p.q.contains("⟦⟧")) MathText(p.q)
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        ColView(p.col.top, p.col.op, p.col.bot, if (reveal) p.col.res else vals[0], okC)
                    }
                } else if (p.q.isNotBlank()) MathText(p.q, vals = if (reveal) p.a else vals, cur = if (p.t == 'b' && !solved && !reveal) blank else -1,
                    okColor = okC ?: if (reveal) X.notYet else null) { blank = it }
                if (p.tip.isNotBlank() && p.t == 'b') Text(BankCheck.plain(p.tip), style = MaterialTheme.typography.bodyMedium, color = X.text2)
            }
            if (p.t == 'c') {
                opts.chunked(2).forEach { row ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        row.forEach { o ->
                            val isA = BankCheck.normA(o) == BankCheck.normA(p.a.first())
                            val st = when { (solved || reveal) && isA -> 1; o in wrongOpts -> -1; else -> 0 }
                            Box(Modifier.weight(1f).heightIn(min = 60.dp).press(enabled = !solved && !reveal && o !in wrongOpts) {
                                if (isA) right() else { wrongOpts += o; wrong(BankCheck.plain(o)) }
                            }.background(when (st) { 1 -> X.mintBg; -1 -> X.peach; else -> Color.White }, RoundedCornerShape(18.dp))
                                .border(2.dp, when (st) { 1 -> X.mint; -1 -> X.notYet; else -> X.line }, RoundedCornerShape(18.dp)).padding(10.dp),
                                contentAlignment = Alignment.Center) {
                                val pi = p.opts.indexOf(o)
                                if (p.optPics.isNotEmpty() && pi in p.optPics.indices)
                                    AssetImage("books/${MathBank.book}/mpic/${p.optPics[pi]}.webp", Modifier.fillMaxWidth().heightIn(max = 140.dp), ContentScale.Fit)
                                else MathText(o, size = 20.sp)
                            }
                        }
                        if (row.size == 1) Box(Modifier.weight(1f))
                    }
                }
            }
            if ((tries >= 2 || (p.t == 'c' && tries >= 1) || reveal) && p.ex.isNotBlank()) {
                Column(Modifier.fillMaxWidth().background(X.sunBg, RoundedCornerShape(18.dp)).padding(14.dp)) {
                    Text("💡 想一想", style = MaterialTheme.typography.titleMedium, color = X.notYet)
                    MathText(p.ex, size = 18.sp)
                }
            }
            when {
                solved || reveal -> BigButton(if (idx + 1 >= list.size) "看看成绩 →" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { next() }
                p.t != 'c' -> {
                    BankPad(p.keys, vals.size > 1, ::key)
                    if (tries >= 2) SoftButton("看答案", Modifier.fillMaxWidth(), color = X.notYet) { reveal = true; say("答案在上面，看懂了再做下一题。") }
                }
                tries >= 2 -> SoftButton("看答案", Modifier.fillMaxWidth(), color = X.notYet) { reveal = true }
            }
            Box(Modifier.size(16.dp))
        }
        if (result) GameResult(stars, if (stars == 3) "全都做对啦！" else "练完了！", "一次做对 ${results.count { it == true }} / ${list.size} 题",
            onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}

/** 题库单元的小游戏数据：数学泡泡（选项短的选择题）、配对翻翻乐（一个空的算式和得数）。 */
object BankGames {
    private fun units(n: Int) = MathBank.unitSkills(n).map { it.id }
    private val popCache = HashMap<String, List<BProb>>()
    private val matchCache = HashMap<String, List<BProb>>()
    /** 能做成泡泡的题（固定的一组，路线上有没有这一关不会忽隐忽现）。 */
    fun popPool(n: Int): List<BProb> = popCache.getOrPut("${MathBank.book}:$n") { units(n).flatMap { MathBank.all(it) }
        .filter { it.t == 'c' && it.pic == null && it.qpic == null && it.optPics.isEmpty() && it.opts.size in 3..4 && it.opts.all { o -> BankCheck.plain(o).length <= 6 } && BankCheck.plain(it.q).length <= 40 } }
    fun matchPool(n: Int): List<BProb> = matchCache.getOrPut("${MathBank.book}:$n") { units(n).flatMap { MathBank.all(it) }
        .filter { it.t == 'b' && it.a.size == 1 && it.pic == null && it.qpic == null && it.q.count { c -> c == '⟦' } == 1 && it.q.trim().endsWith("⟦⟧") && BankCheck.plain(it.q).length <= 16 }
        .distinctBy { BankCheck.normA(it.a.first()) } }
    fun pop(n: Int): List<PopRound> = popPool(n)
        .filter { it.t == 'c' && it.pic == null && it.qpic == null && it.optPics.isEmpty() && it.opts.size in 3..4 && it.opts.all { o -> BankCheck.plain(o).length <= 6 } && BankCheck.plain(it.q).length <= 40 }
        .shuffled().take(8).map { p ->
            val opts = p.opts.map(BankCheck::plain)
            PopRound(BankCheck.plain(p.q), opts, opts.indexOfFirst { BankCheck.normA(it) == BankCheck.normA(BankCheck.plain(p.a.first())) }.coerceAtLeast(0),
                say = BankCheck.speakable(p.q), reveal = BankCheck.plain(p.ex).take(60))
        }.filter { it.correct >= 0 }

    fun match(n: Int): List<Pair<MCard, MCard>> = matchPool(n).shuffled().take(6).mapIndexed { i, p ->
            MCard(i, BankCheck.plain(p.q).replace("⟦⟧", "?").trim(), say = BankCheck.speakable(p.q)) to MCard(i, BankCheck.plain(p.a.first()))
        }
}
