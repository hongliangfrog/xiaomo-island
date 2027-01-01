package com.ailearn.xiaomo.ui.screens

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.text.style.TextOverflow
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Explain
import com.ailearn.xiaomo.ui.components.FullOverlay
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.XiaomoApp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ButtonRow
import com.ailearn.xiaomo.ui.components.FracText
import com.ailearn.xiaomo.ui.components.Keypad
import com.ailearn.xiaomo.ui.components.MasteryBar
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProgressDots
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.VisualView
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.Xiaomo
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.LocalActRef
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.StarRow
import com.ailearn.xiaomo.ui.games.XiaomoHero
import com.ailearn.xiaomo.ui.games.starsOf
import com.ailearn.xiaomo.ui.theme.X

private enum class QP { ASK, RIGHT, WRONG, EXPLAIN, SUMMARY }

fun XiaomoApp.sayQ(q: Q) = q.say?.let { speaker.speak(it, q.audio, q.sub, q.en) }
private val PRAISE = listOf("对啦！", "真棒！", "答对了！", "就是这样！", "你想对了！")

/**
 * 通用练习：所有科目的选择题、填数题都在这里做。
 * 选择题点了就判断；填数题有“确定 / 不太确定”两个键（记录孩子对自己的判断）。
 * 答错先按误区给引导，不给答案；第二次还错就看讲解。每道题第一次作答才算掌握度的证据。
 */
@Composable
fun QuizScreen(title: String, items: List<Q>, doneKey: String?, onDone: () -> Unit, onBack: () -> Unit, intro: String = "") {
    val a = app()
    val actRef = LocalActRef.current
    // 数学：做题时看小墨讲题，讲解盖在练习页上，看完关掉，题目的进度都还在
    var overlay by remember { mutableStateOf<Explain?>(null) }
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    if (items.isEmpty()) { EmptyHint(title, onBack); return }
    val skills = remember(items) { items.mapNotNull { it.skill }.distinct() }
    val before = remember(items) { skills.associateWith { a.learner.state.value.pL(it) } }
    val results = remember(items) { mutableStateListOf<Boolean?>().apply { repeat(items.size) { add(null) } } }
    var idx by remember { mutableIntStateOf(0) }
    var phase by remember { mutableStateOf(QP.ASK) }
    var tries by remember { mutableIntStateOf(0) }
    var picked by remember { mutableStateOf<Int?>(null) }
    var digits by remember { mutableStateOf("") }
    var say by remember { mutableStateOf(intro.ifBlank { "我们开始吧！" }) }
    val q = items[idx.coerceAtMost(items.lastIndex)]
    // 问小墨：答对或看完讲解前，小墨只给提示；之后可以讲为什么、出类似的题
    var lastGiven by remember(idx) { mutableStateOf<String?>(null) }
    var firstOk by remember(idx) { mutableStateOf<Boolean?>(null) }
    val answered = phase == QP.RIGHT || phase == QP.EXPLAIN
    ProvideAsk(if (overlay != null) null else if (phase == QP.SUMMARY) remember(phase) {
        Asks.unit("练习：$title", "孩子刚做完「$title」，一共 ${items.size} 题，一次做对 ${results.count { it == true }} 题。" +
            "题目和对错：" + items.withIndex().joinToString("；") { (i, x) -> (x.big ?: x.prompt) + if (results[i] == true) "（对）" else "（错过）" },
            listOf("我哪里还不熟？", "给我出一道有挑战的", "这些题有什么共同点？"))
    } else remember(q, answered, lastGiven) { Asks.quiz(title, q, answered, correctText(q), lastGiven, firstOk) })
    LaunchedEffect(items) { a.learner.touch(items.mapNotNull { it.item }) }
    LaunchedEffect(idx) { if (phase != QP.SUMMARY) a.sayQ(q) }

    fun speak(t: String) { say = t; a.speaker.say(t) }
    /** 答完：先说评语，再放正确读音或完整句子（答前不能放，放了就是说出答案）。 */
    fun speakReveal(t: String) {
        say = t
        val r = q.reveal ?: return a.speaker.say(t)
        val (audio, sub, en) = Triple(q.revealAudio, q.sub, q.en)
        a.speaker.say(t) { a.speaker.speak(r, audio, sub, en) }
    }
    fun finish() {
        phase = QP.SUMMARY
        doneKey?.let { a.learner.markDone(it) }
        actRef?.let { a.finish(it, starsOf(results.count { r -> r == true }, items.size)) }
        Sfx.play("win", 0.7f)
        a.events.append("quiz_done", mapOf("title" to title, "ok" to results.count { it == true }, "n" to items.size))
        speak("完成啦！一次就做对 ${results.count { it == true }} 道。")
    }
    fun next() {
        if (idx + 1 >= items.size) { finish(); return }
        idx++; tries = 0; picked = null; digits = ""; phase = QP.ASK; say = listOf("下一题！", "继续！", "这题你来试试。").random()
    }
    /** sure 为 null：这题没问“确定吗”（选择题），不说“你很确定”这类话，也不记进自我判断的统计。 */
    fun judge(given: String, correct: Boolean, sure: Boolean?, bug: String?) {
        if (tries == 0) firstOk = correct
        lastGiven = given
        a.learner.recordQ(q, given, correct, sure, hinted = false, firstTry = tries == 0, bugIn = bug)
        a.events.append("answer", mapOf("q" to (q.big ?: q.prompt), "given" to given, "correct" to correct, "sure" to sure, "bug" to bug, "try" to tries + 1, "skill" to q.skill, "item" to q.item))
        if (results[idx] == null) results[idx] = correct
        if (correct) {
            phase = QP.RIGHT
            Sfx.play("ding", 0.5f)
            speakReveal(PRAISE.random() + if (sure == false) "你说不太确定，其实你的方法是对的，可以相信它。" else "")
        } else {
            tries++
            val h = bug?.let { q.hints[it] } ?: q.hint.ifBlank { "再仔细想一想。" }
            if (tries >= 2) { phase = QP.EXPLAIN; speakReveal("没关系，我们一起看看。") }
            else { phase = QP.WRONG; speak((if (sure == true) "你很确定，可是不对哦。越确定越要查一查。" else "") + h) }
        }
    }
    fun pick(i: Int) {
        val c = q.ans as Ans.Choice
        if (phase != QP.ASK && phase != QP.WRONG) return
        picked = i
        judge(c.opts[i], i == c.correct, null, c.bugs[i])
    }
    fun submit(sure: Boolean) {
        val n = q.ans as Ans.Num
        val v = digits.toIntOrNull() ?: run { speak("先填上答案哦。"); return }
        judge(digits, v == n.value, sure, n.bugs[v])
    }
    fun key(k: Int) {
        if (phase != QP.ASK && phase != QP.WRONG) return
        if (phase == QP.WRONG) phase = QP.ASK
        val col = (q.ans as? Ans.Num)?.column == true
        digits = when {
            k == -1 -> if (col) digits.drop(1) else digits.dropLast(1)
            digits.length >= 6 -> digits
            col -> "$k$digits"           // 竖式从个位往前填
            else -> digits + k
        }
    }

    Box(Modifier.fillMaxSize()) {
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp)) {
        TopBar(title, onBack = { a.speaker.stop(); onBack() }) { ProgressDots(items.size, if (phase == QP.SUMMARY) -1 else idx, results) }
        if (phase == QP.SUMMARY) {
            QuizSummary(results.count { it == true }, items.size, skills.map { (MathCurriculum.skill(it)?.name ?: it) to (before[it]!! to a.learner.state.value.pL(it)) }, onDone)
            return@Column
        }
        XiaomoSays(say, mood = when (phase) { QP.RIGHT -> Mood.CHEER; QP.WRONG, QP.EXPLAIN -> Mood.THINK; else -> Mood.HAPPY },
            speaking = speaking, size = 70.dp, onTapXiaomo = { a.speaker.say(say) })
        // 数学：这个知识点有小墨讲题、还没看过时，第一题上面提醒一句"先看讲解"
        val firstEx = q.skill?.let { s -> Books.explainsForSkill(s).firstOrNull() }
        if (firstEx != null && skills.size == 1 && idx == 0 && phase == QP.ASK && results.all { it == null } && !a.learner.state.value.isDone("sx:x:${firstEx.id}")) {
            Row(Modifier.fillMaxWidth().padding(top = 8.dp).press { a.speaker.stop(); overlay = firstEx }.background(X.lavender, RoundedCornerShape(18.dp))
                .padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("🎬", fontSize = 26.sp)
                Column(Modifier.weight(1f).padding(start = 10.dp)) {
                    Text("第一次练？先看小墨讲题", style = MaterialTheme.typography.titleMedium, color = X.ink)
                    Text("课本第 ${firstEx.page} 页 ${firstEx.label}：${firstEx.title}", style = MaterialTheme.typography.bodyMedium, color = X.text2,
                        maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Text("▶", color = X.ink, fontSize = 20.sp)
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(q.prompt, style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.weight(1f))
            val answered = phase == QP.RIGHT || phase == QP.EXPLAIN
            if (q.say != null || (answered && q.reveal != null)) Box(Modifier.size(48.dp).press {
                val r = q.reveal
                if (answered && r != null) a.speaker.speak(r, q.revealAudio, q.sub, q.en) else a.sayQ(q)
            }.background(X.sky, CircleShape), contentAlignment = Alignment.Center) { Text("🔊", fontSize = 22.sp) }
        }
        q.big?.let { b ->
            val sz = when { b.length <= 2 -> 76; b.length <= 8 -> 44; b.length <= 16 -> 32; else -> 24 }
            Box(Modifier.fillMaxWidth().padding(vertical = 10.dp), contentAlignment = Alignment.Center) {
                Text(b, fontSize = sz.sp, fontWeight = FontWeight.SemiBold, color = X.text, textAlign = TextAlign.Center,
                    fontFamily = if (b.length <= 2) com.ailearn.xiaomo.ui.theme.Kai else null)
            }
        }
        q.visual?.let { v ->
            XCard(Modifier.fillMaxWidth().padding(vertical = 8.dp), pad = 12.dp) { VisualView(v, Modifier.align(Alignment.CenterHorizontally)) }
        }
        when (val ans = q.ans) {
            is Ans.Choice -> ChoiceGrid(ans, picked, phase == QP.EXPLAIN || phase == QP.RIGHT, ::pick)
            is Ans.Num -> NumberArea(ans, digits, phase, ::key, ::submit)
        }
        Spacer(Modifier.height(12.dp))
        when (phase) {
            QP.RIGHT -> BigButton(if (idx + 1 < items.size) "下一题 →" else "完成 →", Modifier.fillMaxWidth(), color = X.mint, onClick = ::next)
            QP.EXPLAIN -> {
                XCard(Modifier.fillMaxWidth()) {
                    Text("小墨这样想：", style = MaterialTheme.typography.titleMedium, color = X.ink)
                    q.steps.ifEmpty { listOf("正确答案是：" + correctText(q)) }.forEach { Text(it, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(top = 6.dp)) }
                }
                // 两次没做对：可以去看课本例题的动画讲解，看完回到这里
                val ex = q.skill?.let { s -> Books.explainsForSkill(s).firstOrNull() }
                if (ex != null) SoftButton("🎬 看小墨讲题：${ex.title}", Modifier.fillMaxWidth().padding(top = 12.dp)) { a.speaker.stop(); overlay = ex }
                BigButton("我看懂了，下一题 →", Modifier.fillMaxWidth().padding(top = 12.dp), onClick = ::next)
            }
            else -> Unit
        }
        Spacer(Modifier.height(24.dp))
    }
    overlay?.let { e ->
        FullOverlay(onClose = { overlay = null }) {
            ExplainScreen(e, onFinished = { n -> a.finish("sx:x:${e.id}", n) }, onDone = { overlay = null }, onBack = { overlay = null },
                onTry = null, fromQuiz = true)
        }
    }
    }
}

private fun correctText(q: Q) = when (val a = q.ans) { is Ans.Choice -> a.opts[a.correct]; is Ans.Num -> "${a.value}${a.unit}" }

@Composable
private fun ChoiceGrid(c: Ans.Choice, picked: Int?, reveal: Boolean, onPick: (Int) -> Unit) {
    val rows = c.opts.indices.chunked(if (c.vis.isNotEmpty() || c.emoji || c.opts.all { it.length <= 6 }) 2 else 1)
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        rows.forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { i ->
                    val state = when { reveal && i == c.correct -> 1; i == picked && i == c.correct -> 1; i == picked -> -1; else -> 0 }
                    val bg by animateColorAsState(when (state) { 1 -> X.mintBg; -1 -> X.peach; else -> Color.White }, label = "opt")
                    Box(Modifier.weight(1f).heightIn(min = if (c.vis.isNotEmpty()) 110.dp else 64.dp).press { onPick(i) }
                        .background(bg, RoundedCornerShape(20.dp)).border(2.dp, if (state == 1) X.mint else X.line, RoundedCornerShape(20.dp)).padding(10.dp),
                        contentAlignment = Alignment.Center) {
                        when {
                            c.vis.isNotEmpty() -> VisualView(c.vis[i], small = true)
                            c.emoji -> Text(c.opts[i], fontSize = 44.sp)
                            else -> FracText(c.opts[i], size = if (c.opts[i].length > 12) 17 else 22)
                        }
                    }
                }
                if (row.size == 1 && rows.first().size == 2) Box(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun NumberArea(n: Ans.Num, digits: String, phase: QP, onKey: (Int) -> Unit, onSubmit: (Boolean) -> Unit) {
    val show = if (phase == QP.EXPLAIN || phase == QP.RIGHT) (if (phase == QP.EXPLAIN) n.value.toString() else digits) else digits
    Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), horizontalArrangement = if (n.column) Arrangement.Center else Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
        if (n.column) {
            val slots = maxOf(n.value.toString().length + 1, show.length)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                for (i in 0 until slots) {
                    val ch = show.padStart(slots, ' ')[i]
                    val active = phase == QP.ASK && i == slots - 1 - digits.length
                    Box(Modifier.size(52.dp, 60.dp).background(if (active) X.sky else Color.White, RoundedCornerShape(14.dp))
                        .border(2.5.dp, if (active) X.ink else X.line, RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
                        Text(ch.toString().trim(), fontSize = 34.sp, fontWeight = FontWeight.SemiBold, color = if (phase == QP.EXPLAIN) X.mint else X.ink)
                    }
                }
            }
        } else {
            Box(Modifier.heightIn(min = 64.dp).background(Color.White, RoundedCornerShape(18.dp)).border(2.5.dp, X.ink.copy(alpha = .4f), RoundedCornerShape(18.dp))
                .padding(horizontal = 26.dp, vertical = 8.dp), contentAlignment = Alignment.Center) {
                Text(show.ifEmpty { "？" }, fontSize = 36.sp, fontWeight = FontWeight.SemiBold, color = if (phase == QP.EXPLAIN) X.mint else X.ink)
            }
            if (n.unit.isNotBlank()) Text(" ${n.unit}", style = MaterialTheme.typography.titleLarge, color = X.text2)
        }
    }
    if (n.column) Text("从个位开始，一位一位往前填", style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
    if (phase == QP.ASK || phase == QP.WRONG) {
        Keypad(Modifier.fillMaxWidth().padding(top = 8.dp), onKey)
        ButtonRow(Modifier.fillMaxWidth().padding(top = 10.dp)) {
            SoftButton("不太确定 🤔", Modifier.weight(1f)) { onSubmit(false) }
            BigButton("确定 ✓", Modifier.weight(1f), color = X.mint) { onSubmit(true) }
        }
    }
}

@Composable
private fun QuizSummary(ok: Int, n: Int, bars: List<Pair<String, Pair<Double, Double>>>, onDone: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
        XiaomoHero(Mood.CHEER, 150.dp)
        Text("完成啦！", style = MaterialTheme.typography.displaySmall, color = X.text)
        StarRow(starsOf(ok, n), 44.dp)
        Text("一次就做对 $ok / $n 道", style = MaterialTheme.typography.headlineSmall, color = X.ink)
        bars.forEach { (name, ba) ->
            XCard(Modifier.fillMaxWidth()) {
                Text("「$name」掌握度", style = MaterialTheme.typography.titleMedium)
                MasteryBar(ba.first, ba.second, Modifier.fillMaxWidth().padding(top = 8.dp))
            }
        }
        BigButton("回去 →", Modifier.fillMaxWidth(), onClick = onDone)
    }
}

@Composable
fun EmptyHint(title: String, onBack: () -> Unit) {
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(18.dp)) {
        TopBar(title, onBack = onBack)
        XiaomoSays("这一项暂时没有题目。换一个试试吧！", mood = Mood.THINK)
    }
}
