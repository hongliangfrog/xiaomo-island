package com.ailearn.xiaomo.ui.screens

import android.graphics.BitmapFactory
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.text.font.FontWeight
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.ui.yuwen.CharCard
import com.ailearn.xiaomo.ui.yuwen.PracticeSheet
import com.ailearn.xiaomo.ui.yuwen.ProgressBar
import com.ailearn.xiaomo.ui.yuwen.Span
import com.ailearn.xiaomo.ui.yuwen.saySpan
import com.ailearn.xiaomo.ui.yuwen.sentRanges
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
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
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.content.KbSec
import com.ailearn.xiaomo.content.KbShot
import com.ailearn.xiaomo.content.Para
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.FullOverlay
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/** 拼音怎么显示：只给这一课的生字注音（和网页版一样，默认）、全部注音、不注音。 */
enum class PyMode(val label: String) { NEW("生字"), ALL("全部"), OFF("不显示") }

/** 去掉换行后的第 a～b 个字，在原文（带换行）里是第几到第几个。朗读时间点按去掉换行算，显示按原文算。 */
private fun rawRange(t: String, a: Int, b: Int): Pair<Int, Int> {
    var k = 0; var ra = -1; var rb = t.length
    for (i in t.indices) {
        if (t[i] == '\n') continue
        if (k == a && ra < 0) ra = i
        if (k == b) { rb = i; break }
        k++
    }
    return (if (ra < 0) 0 else ra) to rb
}

/** 读课文时点了一个字：弹出的字卡要显示的内容。sentence 是这个字所在的那一句（收藏用）。 */
private data class ReadCard(val h: Hz, val sentence: String?)

/** 读课文的设置在几课之间保留（换一课不用重新选）。 */
private object ReadPrefs { var py = PyMode.NEW; var speed = 1f }

/**
 * 读课文：听录好的朗读（逐字高亮），点任意一个字听它的读音。和网页版一样可以选拼音（生字 / 全部 / 不显示）、语速（慢 / 中 / 快），
 * 插图插在段落之间，"📕 看原书"翻到课本上的这几页。
 * 🎙 跟读（网页版 startEcho）：一句一句放课文朗读，每句放完停下来，按这句的长短留出时间让孩子跟着读（下面有倒计时条，可以点"下一句"）。
 * 点任意一个字弹出字卡（网页版 charPop）：笔顺动画、拼音、组词，可以听、写一写（描 / 默写），还能把这一句收进词句宝盒。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ReadScreen(l: Lesson, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    var playing by remember { mutableIntStateOf(-1) }
    var hl by remember { mutableStateOf(-1 to -1) }
    var py by remember { mutableStateOf(ReadPrefs.py) }
    var speed by remember { mutableStateOf(ReadPrefs.speed) }
    var book by remember { mutableStateOf(false) }
    var tip by remember { mutableStateOf("点 ▶ 听课文，也可以点任何一个字，听听它怎么读。橙色的字是这一课的生字。") }
    val words = remember(l) { (l.shizi + l.xiezi).associateBy { it.c } }
    val scope = rememberCoroutineScope()
    val scroll = rememberScrollState()
    val paraY = remember { mutableStateMapOf<Int, Int>() }
    var echo by remember { mutableStateOf(false) }
    var echoTurn by remember { mutableStateOf(false) }
    var echoProg by remember { mutableFloatStateOf(0f) }
    var skipN by remember { mutableIntStateOf(0) }
    var echoJob by remember { mutableStateOf<Job?>(null) }
    var card by remember { mutableStateOf<ReadCard?>(null) }
    var practice by remember { mutableStateOf<Hz?>(null) }
    DisposableEffect(Unit) { onDispose { echoJob?.cancel(); a.speaker.stop() } }
    // 读到哪一段，就把那一段滚到屏幕上方
    LaunchedEffect(playing) { if (playing >= 0) paraY[playing]?.let { scroll.animateScrollTo((it - 240).coerceAtLeast(0)) } }
    BackHandler(enabled = card != null) { card = null }
    if (!book) ProvideAsk(remember(l) { Asks.lesson(l, Books.ywUnit(l.unit)) })

    fun playPara(i: Int, chain: Boolean) {
        val p = l.paras.getOrNull(i) ?: run { playing = -1; hl = -1 to -1; return }
        val marks = p.a?.let { Books.marksOf(it) }.orEmpty()
        playing = i
        val ok = a.speaker.play(p.a, onPos = { ms ->
            marks.lastOrNull { it[0] <= ms + 60 }?.let { hl = it[1] to it[2] }
        }, onDone = { hl = -1 to -1; if (chain) playPara(i + 1, true) else playing = -1 }, speed = speed)
        if (!ok) { a.speaker.say(p.t); playing = -1 }
    }
    fun stopAll() { echoJob?.cancel(); echoJob = null; echo = false; echoTurn = false; a.speaker.stop(); playing = -1; hl = -1 to -1 }
    fun startEcho() {
        stopAll()
        echo = true
        tip = "跟读：先听一句，轮到你的时候大声读出来。"
        echoJob = scope.launch {
            for (i in l.paras.indices) {
                val p = l.paras[i]
                val flat = p.t.replace("\n", "")
                val marks = p.a?.let { Books.marksOf(it) }.orEmpty()
                for (r in sentRanges(flat)) {
                    val sent = flat.substring(r.first, r.last + 1).trim()
                    if (sent.isBlank()) continue
                    playing = i; hl = rawRange(p.t, r.first, r.last + 1)
                    echoTurn = false; echoProg = 0f
                    val heard = CompletableDeferred<Unit>()
                    val sk0 = skipN
                    saySpan(a.speaker, l, Span(i, r.first, r.last + 1), sent) { heard.complete(Unit) }
                    val t1 = System.currentTimeMillis()
                    while (!heard.isCompleted && skipN == sk0 && System.currentTimeMillis() - t1 < 20_000) delay(50)
                    if (skipN != sk0) { a.speaker.stop(); continue }
                    // 留给孩子读的时间：这句录音的长短 × 1.25 再加一点（网页版一样）
                    val from = marks.firstOrNull { it[2] > r.first }?.get(0)
                    val to = marks.firstOrNull { it[1] >= r.last + 1 }?.get(0)
                    val dur = if (from != null && to != null && to > from) to - from else sent.length * 260
                    val wait = (dur * 1.25f + 900).toInt().coerceAtMost(14_000)
                    echoTurn = true
                    val sk = skipN; val t0 = System.currentTimeMillis()
                    while (skipN == sk) {
                        val e = System.currentTimeMillis() - t0
                        echoProg = e.toFloat() / wait
                        if (e >= wait) break
                        delay(50)
                    }
                }
            }
            echo = false; echoTurn = false; playing = -1; hl = -1 to -1
            tip = "跟读完了！读得真认真。再听一遍全文，或者点“读完了”。"
            com.ailearn.xiaomo.ui.games.Sfx.play("win", 0.6f)
        }
    }
    // 插图：第一张放在课文前面，其余的均匀插在段落之间
    val imgAt = remember(l) {
        val rest = l.imgs.drop(1)
        val n = l.paras.size
        rest.mapIndexed { k, f -> (((k + 1) * n) / (rest.size + 1)).coerceIn(1, maxOf(1, n - 1)) to f }.groupBy({ it.first }, { it.second })
    }

    Box(Modifier.fillMaxSize()) {
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(scroll).padding(horizontal = 16.dp)) {
        TopBar("${l.n} ${l.title}", onBack = { stopAll(); onBack() }) {
            if (l.pages.isNotEmpty()) Text("📕 原书", Modifier.press { stopAll(); book = true }
                .background(Color.White, RoundedCornerShape(50)).padding(12.dp, 8.dp), color = X.ink)
        }
        XiaomoSays(tip, mood = Mood.HAPPY, size = 64.dp)
        LessonImage(l.imgs.firstOrNull())
        // 略读课文前面的阅读提示（课本原话），点一下可以听
        if (l.tip.isNotBlank()) XCard(Modifier.fillMaxWidth().padding(top = 10.dp).press { a.speaker.speak(l.tip, l.tipA) }, color = X.lavender, pad = 14.dp) {
            Text("阅读提示", style = MaterialTheme.typography.titleMedium, color = X.ink)
            Text(l.tip, style = MaterialTheme.typography.bodyLarge, color = X.text)
        }
        if (l.paras.isEmpty() && l.story.isNotEmpty()) {
            l.story.forEachIndexed { i, s ->
                XCard(Modifier.fillMaxWidth().padding(top = 10.dp).press { a.speaker.say(s) }, pad = 16.dp) {
                    Text(s, fontFamily = Kai, fontSize = 22.sp, lineHeight = 34.sp, color = X.text)
                }
            }
            SoftButton("🔊 听梗概", Modifier.fillMaxWidth().padding(top = 12.dp)) { a.speaker.say(l.story.joinToString("")) }
        } else {
            Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                SoftButton(if (playing >= 0 && !echo) "⏹ 停止" else "▶ 听全文", Modifier.weight(1f)) {
                    if (playing >= 0 && !echo) stopAll() else { stopAll(); playPara(0, true) }
                }
                SoftButton(if (echo) "⏹ 停止跟读" else "🎙 跟读", Modifier.weight(1f), color = X.coral) { if (echo) stopAll() else startEcho() }
            }
            // 拼音、语速
            Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                Seg("拼音", PyMode.entries.map { it.label }, py.ordinal, Modifier.weight(1.15f)) { py = PyMode.entries[it]; ReadPrefs.py = py }
                Seg("语速", listOf("慢", "中", "快"), listOf(0.8f, 1f, 1.2f).indexOf(speed).let { if (it < 0) 1 else it }, Modifier.weight(1f)) {
                    speed = listOf(0.8f, 1f, 1.2f)[it]; ReadPrefs.speed = speed
                    if (playing >= 0 && !echo) playPara(playing, true)   // 正在读：从这一段开始按新语速接着读
                }
            }
            l.paras.forEachIndexed { i, p ->
                Box(Modifier.onGloballyPositioned { paraY[i] = it.positionInParent().y.toInt() }) {
                ParaView(p, py, if (playing == i) hl else -1 to -1, onPlay = { stopAll(); playPara(i, false) }) { idx ->
                    val ch = p.t[idx].toString()
                    if (ch.isBlank() || ch[0].code < 0x3400) return@ParaView   // 标点不弹字卡
                    val w = words[ch]
                    val pyc = w?.py ?: p.py.getOrNull(idx).orEmpty()
                    tip = if (w != null) "$ch（${w.py}），${w.w}" else ch + (if (pyc.isNotBlank()) "（$pyc）" else "")
                    if (playing < 0) a.speaker.speak(w?.w ?: ch, w?.a)
                    // 这个字所在的那一句（按去掉换行的位置找）
                    val flat = p.t.replace("\n", "")
                    val fi = idx - p.t.substring(0, idx).count { it == '\n' }
                    val sent = sentRanges(flat).firstOrNull { fi in it }?.let { flat.substring(it.first, it.last + 1).trim() }
                    card = ReadCard(w ?: Hz(ch, pyc, "", null), sent)
                }
                }
                imgAt[i + 1]?.forEach { LessonImage(it) }
            }
        }
        BigButton("读完了 ✓", Modifier.fillMaxWidth().padding(vertical = 18.dp), color = X.mint) { stopAll(); onDone() }
        if (echo) Box(Modifier.size(80.dp))   // 留出跟读条的位置
    }
    if (echo) Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().navigationBarsPadding().padding(12.dp)
        .shadow(10.dp, RoundedCornerShape(26.dp)).background(Color.White, RoundedCornerShape(26.dp)).padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(if (echoTurn) "🗣️ 该你读啦" else "🔊 听一听", color = if (echoTurn) X.coral else X.ink, fontWeight = FontWeight.Medium, fontSize = 17.sp)
        ProgressBar(if (echoTurn) echoProg else 0f, Modifier.weight(1f), color = X.coral)
        Text("下一句 ›", Modifier.press { skipN++ }.background(X.ink, RoundedCornerShape(50)).padding(12.dp, 8.dp), color = Color.White, fontSize = 15.sp)
        Text("停", Modifier.press { stopAll() }.background(X.line, RoundedCornerShape(50)).padding(12.dp, 8.dp), color = X.text, fontSize = 15.sp)
    }
    card?.let { c ->
        Box(Modifier.fillMaxSize().background(Color(0x44231E3A)).pointerInput(c) { detectTapGestures { card = null } }, contentAlignment = Alignment.BottomCenter) {
            CharCard(c.h, l, c.sentence, onWrite = { practice = c.h; card = null }, onClose = { card = null })
        }
    }
    practice?.let { h -> FullOverlay(onClose = { practice = null }) { PracticeSheet(h) { practice = null } } }
    if (book) FullOverlay(onClose = { book = false }) {
        KbScreen("看原书：${l.title}", "yw", remember(l) {
            l.pages.map { p -> KbSec("yw-L${l.n}-p$p", "book", l.title, "课本第 $p 页", null, listOf(KbShot(p, 0f, 1f, emptyList()))) }
        }, onDone = { book = false }, onBack = { book = false })
    }
    }
}

/** 一组互斥的小按钮（拼音：生字 / 全部 / 不显示；语速：慢 / 中 / 快）。 */
@Composable
private fun Seg(label: String, opts: List<String>, sel: Int, modifier: Modifier = Modifier, onPick: (Int) -> Unit) {
    Row(modifier.background(Color.White, RoundedCornerShape(50)).padding(4.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(label, Modifier.padding(start = 8.dp, end = 4.dp), color = X.text2, fontSize = 13.sp)
        opts.forEachIndexed { i, o ->
            Box(Modifier.weight(1f).press { onPick(i) }.background(if (i == sel) X.ink else Color.Transparent, RoundedCornerShape(50))
                .padding(vertical = 7.dp), contentAlignment = Alignment.Center) {
                Text(o, color = if (i == sel) Color.White else X.text, fontSize = 14.sp, maxLines = 1)
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ParaView(p: Para, py: PyMode, hl: Pair<Int, Int>, onPlay: () -> Unit, onTap: (Int) -> Unit) {
    XCard(Modifier.fillMaxWidth().padding(top = 10.dp), pad = 12.dp) {
        Row(verticalAlignment = Alignment.Top) {
            FlowRow(Modifier.weight(1f)) {
                // 一组 = 前引号 + 一个字 + 后面的标点，整组一起换行，标点就不会跑到行首
                punctGroups(p.t).forEach { g ->
                    Row {
                        for (i in g) {
                            val on = i >= hl.first && i < hl.second
                            Column(Modifier.press { onTap(i) }.background(if (on) X.sunBg else Color.Transparent, RoundedCornerShape(6.dp)).padding(horizontal = 1.dp),
                                horizontalAlignment = Alignment.CenterHorizontally) {
                                val isNew = i in p.r   // 这一课的生字，用橙色标出来
                                // 只给生字注音时，别的字上面留出同样高的空，行距不跳
                                if (py != PyMode.OFF) Text(if (py == PyMode.ALL || isNew) p.py.getOrNull(i).orEmpty().ifEmpty { " " } else " ",
                                    fontSize = 11.sp, color = if (isNew) X.coral else X.text2)
                                Text(p.t[i].toString(), fontFamily = Kai, fontSize = 23.sp, color = when { on -> X.ink; isNew -> X.coral; else -> X.text })
                            }
                        }
                    }
                }
            }
            if (p.a != null) Box(Modifier.size(40.dp).press(onClick = onPlay).background(X.sky, CircleShape), contentAlignment = Alignment.Center) { Text("▶", color = X.ink) }
        }
    }
}

private const val CLOSE_P = "，。！？；：、”’）》」』…—"
private const val OPEN_P = "“‘（《「『"

/** 按中文排版规则分组：后标点并到前一个字上，前引号并到后一个字上。返回每组的下标范围。 */
internal fun punctGroups(t: String): List<IntRange> {
    val out = mutableListOf<IntRange>()
    var i = 0
    while (i < t.length) {
        var j = i
        while (j < t.length - 1 && t[j] in OPEN_P) j++
        j++
        while (j < t.length && t[j] in CLOSE_P) j++
        out += i until j
        i = j
    }
    return out
}

/** 课文插图：整张显示（不裁掉），太高的限制在 260dp，白底圆角。 */
@Composable
fun LessonImage(file: String?) {
    val ctx = LocalContext.current
    val bmp = remember(file) { file?.let { f -> com.ailearn.xiaomo.content.Shelf.find(ctx, "img/yw/$f")?.let { p -> runCatching { ctx.assets.open(p).use { BitmapFactory.decodeStream(it) } }.getOrNull() } } }
    bmp?.let {
        Box(Modifier.fillMaxWidth().padding(top = 10.dp).clip(RoundedCornerShape(20.dp)).background(Color.White), contentAlignment = Alignment.Center) {
            Image(it.asImageBitmap(), null, Modifier.fillMaxWidth().heightIn(max = 260.dp), contentScale = ContentScale.Fit)
        }
    }
}
