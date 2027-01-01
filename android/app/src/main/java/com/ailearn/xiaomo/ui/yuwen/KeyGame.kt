package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay

/**
 * 找一找关键句（网页版 keyGame）：一段话里有一句把意思说出来了，别的句子都围绕它写。点出那一句。
 * keys：段号 → 关键句是这一段的第几句。
 */
@Composable
fun KeyGame(l: Lesson, keys: Map<Int, Int>, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val todo = remember(keys) { keys.entries.sortedBy { it.key }.map { it.key to it.value } }
    var game by remember { mutableIntStateOf(0) }
    var k by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var found by remember(game, k) { mutableStateOf(false) }
    val wrong = remember(game, k) { mutableStateListOf<Int>() }
    var result by remember(game) { mutableStateOf(false) }
    val finished = k >= todo.size
    val (pi, si) = todo.getOrElse(k) { todo.last() }
    val t = remember(pi) { l.paras[pi].t.replace("\n", "") }
    val rs = remember(t) { sentRanges(t) }
    var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
    ProvideAsk(remember(k, found) {
        Asks.unit("找关键句：${l.title}", "三年级语文《${l.title}》，找关键句：第 ${pi + 1} 自然段是“$t”。" +
            if (found || finished) "孩子已经找到了关键句：“${t.substring(rs[si].first, rs[si].last + 1)}”。可以讲讲别的句子怎么围绕它写。"
            else "孩子还在找，不要直接说是哪一句，引导他想“这段话主要写什么”。",
            listOf("关键句是什么意思？", "怎么找关键句？", "给我一点提示"))
    })
    LaunchedEffect(found) {
        if (!found) return@LaunchedEffect
        delay(2600)
        k++
    }

    fun tap(i: Int) {
        if (found || finished || i in wrong) return
        if (i == si) {
            found = true; Sfx.play("ding", 0.6f)
            saySpan(a.speaker, l, Span(pi, rs[i].first, rs[i].last + 1), t.substring(rs[i].first, rs[i].last + 1))
        } else { miss++; wrong += i; Sfx.play("buzz", 0.4f) }
    }

    GameShell("🔑 找一找关键句", skyBg(Color(0xFFFFF7E0), Color(0xFFFFFBF2)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(k + 1).coerceAtMost(todo.size)}/${todo.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            XiaomoSays("读一读这段话，想一想：这段话主要写什么？哪一句把意思说出来了？点出那一句！", mood = Mood.THINK, size = 56.dp)
            if (!finished) {
                Text("第 ${pi + 1} 自然段", style = MaterialTheme.typography.titleMedium, color = X.text2)
                val text = buildAnnotatedString {
                    rs.forEachIndexed { i, r ->
                        val bg = when { found && i == si -> Color(0xFFFFE08A); i in wrong -> X.peach; else -> Color.Transparent }
                        val fg = if (found && i != si) X.text2.copy(alpha = .55f) else X.text
                        withStyle(SpanStyle(background = bg, color = fg, fontWeight = if (found && i == si) FontWeight.Medium else FontWeight.Normal)) {
                            append(t.substring(r.first, r.last + 1))
                        }
                    }
                }
                Box(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(20.dp)).padding(16.dp)) {
                    Text(text, Modifier.fillMaxWidth().pointerInput(pi) {
                        detectTapGestures { p -> layout?.let { lr -> val c = lr.getOffsetForPosition(p); rs.indexOfFirst { c in it }.takeIf { it >= 0 }?.let(::tap) } }
                    }, fontFamily = Kai, fontSize = 22.sp, lineHeight = 36.sp, onTextLayout = { layout = it })
                }
                Text(when {
                    found -> "找到啦！这一段的其他句子，都是围绕这句话来写的。"
                    wrong.isNotEmpty() -> "这一句是在具体地写。再找找：哪一句能概括整段的意思？"
                    else -> "提示：关键句常常在一段话的开头。"
                }, style = MaterialTheme.typography.titleMedium, color = if (found) X.mint else X.text2)
            } else {
                DoneBlock("${todo.size} 段话的关键句都找到了！" + if (miss == 0) "一次都没点错。" else "",
                    "关键句就像一段话的“主心骨”。读一段话，先找到关键句，就知道这段主要写什么了。试着用关键句，说说《${l.title}》这几段分别写了什么。",
                    "🔑", onSay = { a.speaker.say(it) }) { result = true }
            }
            Box(Modifier.heightIn(min = 20.dp))
        }
        if (result) GameResult(starsByMiss(miss, todo.size * 2), "关键句小侦探！", "找了 ${todo.size} 段，点错 $miss 次",
            onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, todo.size * 2)) })
    }
}
