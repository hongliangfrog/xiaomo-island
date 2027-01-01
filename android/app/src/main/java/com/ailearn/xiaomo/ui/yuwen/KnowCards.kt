package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.learn.YwQuiz
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/** 这个字在课文（或古诗）里出现的那一小段：前半、字、后半。句子太长就只留字前后十来个字（网页版 snippet）。 */
fun snippetOf(l: Lesson, c: String): Triple<String, String, String>? {
    val texts = l.paras.map { it.t.replace("\n", "") } + l.poems.flatMap { p -> p.lines.map { it.t } }
    for (t in texts) {
        val i = t.indexOf(c)
        if (i < 0) continue
        val r = sentRanges(t).firstOrNull { i in it } ?: (0 until t.length)
        var s = r.first; var e = r.last + 1
        if (e - s > 26) { s = maxOf(r.first, i - 12); e = minOf(r.last + 1, i + 13) }
        return Triple(t.substring(s, i).trimStart(), c, t.substring(i + c.length, e).trimEnd())
    }
    return null
}

/**
 * 认一认（网页版 panelKnow）：本课要认的字做成翻翻卡。正面是拼音和字，点一下翻过来，看它组的词、它在课文里的那一句，同时听读音。
 * 翻过的字记进复习卡片。下面接"🎈 听音找字"（泡泡）和"✅ 认一认小测"。
 */
@Composable
fun KnowCards(l: Lesson, onBubble: () -> Unit, onQuiz: () -> Unit, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val chars = remember(l) { l.shizi.ifEmpty { l.xiezi }.distinctBy { it.c } }
    val open = remember(l) { mutableStateListOf<String>() }
    val seen = remember(l) { mutableStateListOf<String>().apply { addAll(chars.map { it.c }.filter { a.learner.state.value.items[YwQuiz.charId(it)] != null }) } }
    ProvideAsk(remember(l) { Asks.lesson(l, Books.ywUnit(l.unit)) })
    DisposableEffect(Unit) { onDispose { a.speaker.stop() } }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 14.dp)) {
        TopBar("认一认：${l.title}", onBack = { a.speaker.stop(); onBack() }) {
            Text("${seen.size}/${chars.size}", style = MaterialTheme.typography.titleMedium, color = X.text2, modifier = Modifier.padding(end = 6.dp))
        }
        LazyVerticalGrid(GridCells.Adaptive(104.dp), Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)) {
            item(span = { GridItemSpan(maxLineSpan) }) {
                XiaomoSays("本课要认识 ${chars.size} 个字。点一点卡片：先听读音，再翻过来看看它在课文里的样子。", mood = Mood.HAPPY, size = 56.dp)
            }
            items(chars, key = { it.c }) { h ->
                FlipCard(h, h.c in open, h.c in seen, l) {
                    if (h.c in open) open.remove(h.c) else open.add(h.c)
                    Sfx.play("flip", 0.5f)
                    a.speaker.speak(h.w.ifBlank { h.c }, h.a)
                    if (h.c !in seen) { seen.add(h.c); a.learner.touch(listOf(YwQuiz.charId(h.c))) }
                }
            }
            item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.padding(top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        if ((l.shizi + l.xiezi).any { it.w.length >= 2 && it.c in it.w }) SoftButton("🎈 听音找字", Modifier.weight(1f), color = X.coral, onClick = onBubble)
                        SoftButton("✅ 认一认小测", Modifier.weight(1f), onClick = onQuiz)
                    }
                    BigButton(if (seen.size >= chars.size) "都认识了 ✓" else "认完了 ✓", Modifier.fillMaxWidth(), color = X.mint, onClick = onDone)
                }
            }
        }
    }
}

@Composable
private fun FlipCard(h: Hz, open: Boolean, seen: Boolean, l: Lesson, onClick: () -> Unit) {
    val rot by animateFloatAsState(if (open) 180f else 0f, tween(420), label = "flip")
    val back = rot > 90f
    val sn = remember(h, l) { snippetOf(l, h.c) }
    Box(Modifier.fillMaxWidth().aspectRatio(0.78f).press(onClick = onClick)
        .graphicsLayer { rotationY = rot; cameraDistance = 14f * density }
        .background(if (back) X.sunBg else Color.White, RoundedCornerShape(20.dp))
        .border(2.dp, if (seen) X.mint.copy(alpha = .5f) else X.line, RoundedCornerShape(20.dp)), contentAlignment = Alignment.Center) {
        if (!back) Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(h.py, fontSize = 17.sp, color = X.text2)
            Text(h.c, fontFamily = Kai, fontSize = 50.sp, color = X.text)
        } else Column(Modifier.graphicsLayer { rotationY = 180f }.padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(h.w.ifBlank { h.c }, fontFamily = Kai, fontSize = 24.sp, color = X.ink, textAlign = TextAlign.Center)
            sn?.let { (x, c, y) ->
                Text(buildAnnotatedString {
                    append("…$x"); withStyle(SpanStyle(color = X.coral, background = Color.White)) { append(c) }; append("$y…")
                }, fontFamily = Kai, fontSize = 13.sp, lineHeight = 18.sp, color = X.text, textAlign = TextAlign.Center, maxLines = 4)
            }
        }
        if (seen && !back) Text("✓", Modifier.align(Alignment.TopEnd).padding(6.dp).size(18.dp), fontSize = 13.sp, color = X.mint)
    }
}
