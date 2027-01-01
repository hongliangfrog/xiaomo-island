package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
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
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Ci
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.YwQuiz
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.components.shakeOn
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsOf
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withTimeoutOrNull

/** 一条细进度条。 */
@Composable
fun ProgressBar(v: Float, modifier: Modifier = Modifier, color: Color = X.mint) {
    Box(modifier.height(10.dp).background(X.line, RoundedCornerShape(5.dp))) {
        Box(Modifier.fillMaxHeight().fillMaxWidth(v.coerceIn(0f, 1f)).background(color, RoundedCornerShape(5.dp)))
    }
}

/**
 * 默写挑战（网页版闯关里的 questWrite）：挑这一课 3 个还没记牢的会写字，听读音、看拼音，不看提示写出来。
 * 同一笔错 3 次那一笔会亮；"想不起来"直接亮出下一笔（算错 2 笔）。错 1 笔以内算写对，记进复习卡片。
 */
@Composable
fun DictGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val list = remember(game) {
        val st = a.learner.state.value
        l.xiezi.filter { Books.strokes(it.c)?.isNotEmpty() == true }.shuffled()
            .sortedBy { st.items[YwQuiz.charId(it.c)]?.b ?: -1 }.take(3)
    }
    var k by remember(game) { mutableIntStateOf(0) }
    var good by remember(game) { mutableIntStateOf(0) }
    var result by remember(game) { mutableStateOf(false) }
    var hint by remember(game, k) { mutableIntStateOf(0) }
    var done by remember(game, k) { mutableStateOf<Int?>(null) }
    var msg by remember(game, k) { mutableStateOf("听读音，写出这个字。同一笔错 3 次，那一笔会亮起来。") }
    val h = list.getOrNull(k)
    if (h != null) ProvideAsk(remember(h) { Asks.hz(l, h, Books.strokes(h.c)?.size ?: 0) })
    LaunchedEffect(game, k) { if (h != null) { delay(350); a.speaker.speak(h.w.ifBlank { h.c }, h.a) } }
    LaunchedEffect(done) {
        if (done == null) return@LaunchedEffect
        delay(1600)
        if (k + 1 >= list.size) result = true else k++
    }
    val stars = starsOf(good, list.size)
    GameShell("🏆 默写挑战：${l.title}", skyBg(Color(0xFFEAF1FF), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(k + 1).coerceAtMost(list.size.coerceAtLeast(1))}/${list.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (h == null) { XiaomoSays("这一课没有要会写的字。", size = 60.dp); return@GameShell }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            XiaomoSays(msg, mood = if (done != null) Mood.CHEER else Mood.THINK, size = 56.dp)
            Row(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(20.dp)).padding(14.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(h.py, fontSize = 30.sp, color = X.ink, fontWeight = FontWeight.Medium)
                // 写完以后把空填上，让孩子对一对
                if (h.w.isNotBlank()) Text("🔊 " + if (done != null) h.w else h.w.replace(h.c, "（  ）"), Modifier.weight(1f).press { a.speaker.speak(h.w, h.a) },
                    fontFamily = Kai, fontSize = 24.sp, color = X.text)
                else Text("🔊", Modifier.weight(1f).press { a.speaker.speak(h.c, h.a) }, fontSize = 24.sp)
            }
            HanziPad(h.c, PadMode.DICT, Modifier.fillMaxWidth().padding(horizontal = 6.dp), round = game * 100 + k, hint = hint,
                onStroke = { ok, sm ->
                    msg = when { ok -> "对！接着写下一笔。"; sm >= 3 -> "亮起来的就是下一笔，照着写。"; else -> "这一笔不对，想一想下一笔是什么？" }
                },
                onComplete = { miss ->
                    val ok = miss <= 1
                    if (ok) good++
                    a.learner.recordQ(Q("默写", Ans.Num(0), item = YwQuiz.charId(h.c)), h.c, ok, null, hinted = false, firstTry = true, bugIn = null)
                    Sfx.play(if (ok) "ding" else "pop")
                    msg = when { miss == 0 -> "${h.c}！凭记忆写对了，一笔都没错！"; ok -> "${h.c}，写对了！只错了 1 笔。"; else -> "${h.c}，写出来了。错了 $miss 笔，过几天热身时再默写一次。" }
                    a.speaker.speak(h.w.ifBlank { h.c }, h.a)
                    done = miss
                })
            if (done == null) SoftButton("💡 想不起来，看提示", Modifier.fillMaxWidth(), color = X.notYet) { hint++; msg = "看，亮起来的是下一笔。" }
            Box(Modifier.heightIn(min = 16.dp))
        }
        if (result) GameResult(stars, if (good == list.size) "默写小能手！" else "默写挑战完成", "凭记忆写对 $good / ${list.size} 个。没写好的字，过几天热身时会再见面。",
            onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}

/**
 * 听词拼词（网页版 panelWords）：听一个词，按顺序点出组成它的字；拼好了读出课文里的那一句，词语放进"词语篮"。
 * 点错的字会抖；"💡 看拼音"算用了提示。一次拼对（没点错、没看拼音）才算第一次就对。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WordBuild(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val words = remember(game) { l.ciyu.filter { it.w.length in 2..5 }.distinctBy { it.w }.shuffled().take(6) }
    val pool = remember { Books.lessons.flatMap { x -> x.ciyu.flatMap { c -> c.w.map { it.toString() } } }.filter { it.isNotBlank() }.distinct() }
    var k by remember(game) { mutableIntStateOf(0) }
    var first by remember(game) { mutableIntStateOf(0) }
    val basket = remember(game) { mutableStateListOf<Ci>() }
    var result by remember(game) { mutableStateOf(false) }
    val w = words.getOrNull(k)
    var tries by remember(game, k) { mutableIntStateOf(0) }
    var showPy by remember(game, k) { mutableStateOf(false) }
    val gone = remember(game, k) { mutableStateListOf<Int>() }
    val shakes = remember(game, k) { mutableStateMapOf<Int, Int>() }
    var won by remember(game, k) { mutableStateOf(false) }
    var spoke by remember(game, k) { mutableStateOf(false) }
    var sentence by remember(game, k) { mutableStateOf<String?>(null) }
    val tiles = remember(game, k) {
        w?.let { ww -> (ww.w.map { it.toString() } + pool.filter { it !in ww.w }.shuffled().take(maxOf(3, 8 - ww.w.length))).shuffled() }.orEmpty()
    }
    ProvideAsk(remember(l) { Asks.lesson(l, Books.ywUnit(l.unit)) })
    LaunchedEffect(game, k) { if (w != null) { delay(300); a.speaker.speak(w.w, w.a) } }
    LaunchedEffect(won) {
        if (!won) return@LaunchedEffect
        delay(1500)
        withTimeoutOrNull(8000) { snapshotFlow { spoke }.first { it } }
        delay(500)
        if (k + 1 >= words.size) result = true else k++
    }

    fun win(ww: Ci) {
        if (tries == 0) first++
        a.learner.recordQ(Q("听词拼词", Ans.Num(0), item = YwQuiz.wordId(ww.w)), ww.w, tries == 0, null, hinted = showPy, firstTry = true, bugIn = null)
        basket += ww
        Sfx.play("ding", 0.7f)
        won = true
        val s = sentenceOf(l, ww.w)
        if (s != null) { sentence = s.second; saySpan(a.speaker, l, s.first, s.second) { spoke = true } }
        else a.speaker.say(ww.w) { spoke = true }
    }
    fun tap(i: Int) {
        val ww = w ?: return
        if (won || i in gone) return
        val need = ww.w[gone.size].toString()
        if (tiles[i] == need) { Sfx.play("click", 0.5f); gone += i; if (gone.size == ww.w.length) win(ww) }
        else { tries++; Sfx.play("buzz", 0.35f); shakes[i] = (shakes[i] ?: 0) + 1 }
    }

    val stars = starsOf(first, words.size)
    GameShell("🧩 听词拼词：${l.title}", skyBg(Color(0xFFE6F6EE), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(k + 1).coerceAtMost(words.size.coerceAtLeast(1))}/${words.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (w == null) { XiaomoSays("这一课没有词语。", size = 60.dp); return@GameShell }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (won) "拼对了！听听它在课文里怎么用。" else "听一听，按顺序点出组成这个词的字。", mood = if (won) Mood.CHEER else Mood.HAPPY, size = 56.dp)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(58.dp).press { a.speaker.speak(w.w, w.a) }.background(X.ink, CircleShape), contentAlignment = Alignment.Center) {
                    Text("🔊", fontSize = 26.sp)
                }
                ProgressBar(k.toFloat() / words.size + if (won) 1f / words.size else 0f, Modifier.weight(1f))
                Text("💡 看拼音", Modifier.press { showPy = true; tries++ }.background(Color.White, RoundedCornerShape(50)).padding(12.dp, 8.dp), color = X.notYet)
            }
            Text(if (showPy || won) w.py else " ", Modifier.fillMaxWidth(), fontSize = 22.sp, color = X.text2, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally)) {
                w.w.forEachIndexed { i, ch ->
                    Box(Modifier.size(66.dp).background(if (i < gone.size) X.sunBg else Color.White, RoundedCornerShape(16.dp))
                        .border(2.dp, if (i == gone.size && !won) X.sun else X.line, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                        if (i < gone.size) Text(ch.toString(), fontFamily = Kai, fontSize = 36.sp, color = X.text)
                    }
                }
            }
            FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(10.dp)) {
                tiles.forEachIndexed { i, t ->
                    Box(Modifier.size(62.dp).shakeOn(shakes[i] ?: 0).alpha(if (i in gone) 0.2f else 1f).press(enabled = i !in gone && !won) { tap(i) }
                        .background(Color.White, RoundedCornerShape(16.dp)).border(2.dp, X.ink.copy(alpha = .25f), RoundedCornerShape(16.dp)),
                        contentAlignment = Alignment.Center) { Text(t, fontFamily = Kai, fontSize = 30.sp, color = X.text) }
                }
            }
            sentence?.let { s ->
                val i = s.indexOf(w.w)
                val text = buildAnnotatedString {
                    if (i < 0) append(s) else {
                        append(s.substring(0, i))
                        withStyle(SpanStyle(color = X.coral, fontWeight = FontWeight.Medium, background = X.sunBg)) { append(w.w) }
                        append(s.substring(i + w.w.length))
                    }
                }
                Text(text, Modifier.fillMaxWidth().press { sayPhrase(a.speaker, l, s) }.background(Color.White, RoundedCornerShape(18.dp)).padding(14.dp),
                    fontFamily = Kai, fontSize = 21.sp, lineHeight = 32.sp, color = X.text)
            }
            if (basket.isNotEmpty()) {
                Text("🧺 我的词语篮", style = MaterialTheme.typography.titleMedium, color = X.text2)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    basket.forEach { c ->
                        Text(c.w, Modifier.press { a.speaker.speak(c.w, c.a) }.background(X.mintBg, RoundedCornerShape(50)).padding(14.dp, 8.dp),
                            fontFamily = Kai, fontSize = 20.sp, color = X.text)
                    }
                }
            }
            Box(Modifier.heightIn(min = 16.dp))
        }
        if (result) GameResult(stars, if (first == words.size) "拼词小高手！" else "词语拼好啦", "一次拼对 $first / ${words.size} 个词",
            onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
