package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ButtonRow
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

private val LEVELS = listOf("全诗", "遮一半", "只留开头", "全部遮住")

/** 古诗：听、看意思，再一层层遮住背下来（逐步撤掉提示）。点被遮住的字可以偷看一下。 */
@Composable
fun PoemScreen(l: Lesson, onFill: () -> Unit, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    var pi by remember { mutableIntStateOf(0) }
    var level by remember(pi) { mutableIntStateOf(0) }
    var meaning by remember(pi) { mutableStateOf(false) }
    val peek = remember(pi, level) { mutableStateListOf<Pair<Int, Int>>() }
    val recited = remember { mutableStateListOf<Int>() }
    val p = l.poems[pi]
    ProvideAsk(remember(pi) { Asks.poem(l, p) })
    // 跟着朗读一个字一个字亮起来（网页版诗画卷的"听一听"）：录音的逐字时间点按"题目。朝代，作者。诗句"排的
    var hl by remember(pi) { mutableStateOf(IntRange.EMPTY) }
    var readTo by remember(pi) { mutableIntStateOf(-1) }
    var playing by remember(pi) { mutableStateOf(false) }
    val lineStart = remember(pi) {
        val au = p.author.split('·')
        var off = p.title.length + 1 + au.getOrElse(0) { "" }.length + 1 + au.getOrElse(1) { "" }.length + 1
        p.lines.map { val s = off; off += it.t.length; s }
    }
    fun listen() {
        if (playing) { a.speaker.stop(); playing = false; hl = IntRange.EMPTY; return }
        val marks = p.a?.let { com.ailearn.xiaomo.content.Books.marksOf(it) }.orEmpty()
        playing = true; readTo = -1
        val ok = a.speaker.play(p.a, "yw", onPos = { ms -> marks.lastOrNull { it[0] <= ms + 60 }?.let { hl = it[1] until it[2]; readTo = it[2] } },
            onDone = { playing = false; hl = IntRange.EMPTY; readTo = Int.MAX_VALUE })
        if (!ok) { playing = false; a.speaker.say(p.title + "，" + p.author + "。" + p.lines.joinToString("") { it.t }) }
    }
    val cell = with(LocalDensity.current) { 34.sp.toDp() }
    fun hidden(line: Int, i: Int, ch: Char): Boolean {
        if (ch in "，。？！、") return false
        return when (level) { 1 -> i % 2 == 1; 2 -> i > 0; 3 -> true; else -> false } && (line to i) !in peek
    }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
        TopBar("${l.n} ${l.title}", onBack = { a.speaker.stop(); onBack() })
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            l.poems.forEachIndexed { i, x ->
                Text(x.title, Modifier.press { a.speaker.stop(); pi = i }.background(if (i == pi) X.ink else Color.White, RoundedCornerShape(50)).padding(14.dp, 8.dp),
                    color = if (i == pi) Color.White else X.text, style = MaterialTheme.typography.titleMedium)
            }
        }
        XiaomoSays(if (level == 0) "先听一听，看看意思。读熟了，就一层一层遮起来背。" else "背不出来？点一下方框，偷看一个字。", mood = Mood.HAPPY, size = 60.dp, modifier = Modifier.padding(top = 8.dp))
        XCard(Modifier.fillMaxWidth().padding(top = 8.dp), color = X.sunBg) {
            Text(p.title, fontFamily = Kai, fontSize = 30.sp, color = X.text, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            Text(p.author, style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            p.lines.forEachIndexed { li, line ->
                Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.Center) {
                    line.t.forEachIndexed { i, ch ->
                        val hide = hidden(li, i, ch)
                        Column(Modifier.press { if (hide) peek += li to i }.padding(horizontal = 2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(if (hide || ch in "，。？！") " " else line.py.getOrNull(i).orEmpty(), fontSize = 12.sp, color = X.text2)
                            // 每个字占一样大的格子；遮住的字画成同样大的方块，一句诗有几个字一眼就能看出来
                            Box(Modifier.size(cell, cell * 1.15f), contentAlignment = Alignment.Center) {
                                if (hide) Box(Modifier.size(cell * 0.86f).background(Color.White.copy(alpha = .85f), RoundedCornerShape(8.dp))
                                    .border(1.5.dp, X.line, RoundedCornerShape(8.dp)))
                                else {
                                    val g = lineStart.getOrElse(li) { 0 } + i
                                    Text(ch.toString(), fontFamily = Kai, fontSize = 32.sp,
                                        color = when { g in hl -> X.coral; g < readTo -> X.ink; else -> X.text })
                                }
                            }
                        }
                    }
                }
                if (meaning) Text(p.meaning.getOrNull(li).orEmpty(), style = MaterialTheme.typography.bodyMedium, color = X.ink, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            }
        }
        if (meaning && p.notes.isNotEmpty()) XCard(Modifier.fillMaxWidth().padding(top = 8.dp)) { p.notes.forEach { Text(it, style = MaterialTheme.typography.bodyMedium, color = X.text2) } }
        ButtonRow(Modifier.fillMaxWidth().padding(top = 12.dp)) {
            SoftButton(if (playing) "⏹ 停" else "🔊 听一听", Modifier.weight(1f)) { listen() }
            SoftButton(if (meaning) "收起意思" else "看意思", Modifier.weight(1f)) { meaning = !meaning }
        }
        Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            LEVELS.forEachIndexed { i, t ->
                Text(t, Modifier.weight(1f).press { level = i; if (i == 3 && pi !in recited) recited += pi }.background(if (i == level) X.coral else Color.White, RoundedCornerShape(14.dp)).padding(vertical = 10.dp),
                    color = if (i == level) Color.White else X.text, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
            }
        }
        BigButton("✏️ 填一填，考考自己", Modifier.fillMaxWidth().padding(top = 14.dp), color = X.ink, onClick = onFill)
        BigButton(if (recited.size >= l.poems.size) "背完了 ✓" else "读完了 ✓", Modifier.fillMaxWidth().padding(vertical = 14.dp), color = X.mint, onClick = onDone)
    }
}
