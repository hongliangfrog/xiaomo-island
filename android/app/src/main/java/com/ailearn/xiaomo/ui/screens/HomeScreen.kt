package com.ailearn.xiaomo.ui.screens

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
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
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.layout.ContentScale
import com.ailearn.xiaomo.ui.games.AssetImage
import com.ailearn.xiaomo.ui.games.XiaomoHero
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.agent.LlmClient
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.agent.Safety
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.summaryForAgent
import com.ailearn.xiaomo.learn.Planner
import com.ailearn.xiaomo.learn.Stop
import com.ailearn.xiaomo.learn.StopKind
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SpeechBubble
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.flow.toList

private object HomeOnce { var spoke = false }

@Composable
fun HomeScreen(s: AppSettings, onStop: (Stop) -> Unit, onChat: () -> Unit, onParent: () -> Unit, onSubject: (String) -> Unit, onHero: () -> Unit = {}) {
    val a = app()
    val st by a.learner.state.collectAsStateWithLifecycle()
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    // 数学进了攻关就锁定到当天结束；其他科目跟着完成情况往前走
    val stops = remember(st) { Planner.today(st) }
    val next = Planner.next(st, stops)
    val greeting = st.greeting.ifBlank { Planner.greeting(s.child.nickname, st, stops) }

    // 连上大模型后，每天让小墨按孩子的兴趣重写一句问候（失败就用规则写的那句）
    LaunchedEffect(s.llm.ready, st.day, next?.id) {
        if (!s.llm.ready || next == null || st.greeting.isNotBlank()) return@LaunchedEffect
        val sys = Prompts.greeting(s.child, st.summaryForAgent(), next.title)
        val out = a.llm.stream(s.llm, sys, listOf(LlmClient.Msg("user", "写今天的问候。")), maxTokens = 80).toList()
        val text = out.filterIsInstance<LlmClient.Event.Delta>().joinToString("") { it.text }
        if (text.isNotBlank() && out.none { it is LlmClient.Event.Error }) a.learner.setGreeting(Safety.cleanOutput(text, 40))
    }
    LaunchedEffect(Unit) { if (!HomeOnce.spoke) { HomeOnce.spoke = true; a.speaker.say(greeting) } }

    Column(
        Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp),
    ) {
        Row(Modifier.fillMaxWidth().padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("你好，${s.child.nickname.ifBlank { "小朋友" }}", style = MaterialTheme.typography.headlineMedium, color = X.text)
                Text("今天用了 ${s.usedMinutesToday} / ${s.dailyMinutes} 分钟", style = MaterialTheme.typography.bodyMedium, color = X.text2)
            }
            // 我的人物：小人像 + 金币（网页顶栏的"我的人物"）
            com.ailearn.xiaomo.ui.hero.CoinChip(onHero)
            Spacer(Modifier.width(8.dp))
            Text(
                "家长", style = MaterialTheme.typography.bodyMedium, color = X.text2,
                modifier = Modifier.press(onClick = onParent).background(Color.White, RoundedCornerShape(50)).padding(horizontal = 14.dp, vertical = 8.dp),
            )
        }
        // 首页的小墨用 Blender 渲染的 3D 形象，说话时轻轻跳动
        Row(Modifier.padding(top = 14.dp), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            val bob by rememberInfiniteTransition(label = "xm").animateFloat(0f, 1f, infiniteRepeatable(tween(1300), RepeatMode.Reverse), label = "b")
            XiaomoHero(if (next == null) Mood.CHEER else Mood.HAPPY, 116.dp,
                Modifier.offset(y = (-6 * bob).dp).scale(if (speaking) 1f + 0.04f * bob else 1f).press { a.speaker.say(greeting) })
            SpeechBubble(greeting, Modifier.padding(bottom = 34.dp))
        }
        Text("今天的旅程", style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.padding(top = 18.dp, bottom = 6.dp))
        Journey(stops, st.doneStops, next, onStop)
        Row(Modifier.fillMaxWidth().padding(top = 12.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("三座小岛 · 闯关", style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.weight(1f))
            AssetImage("img/props/star.webp", Modifier.size(30.dp))
            Text(" ${st.totalStars}", style = MaterialTheme.typography.titleLarge, color = X.sun)
        }
        // 网页版用 Blender 渲染的三座岛：点哪座岛就进哪座
        Box(Modifier.fillMaxWidth().aspectRatio(1920f / 820f).clip(RoundedCornerShape(24.dp))) {
            AssetImage("img/hub/hub.webp", Modifier.fillMaxSize(), ContentScale.Crop)
            Row(Modifier.fillMaxSize()) {
                listOf("yw", "sx", "en").forEach { k ->
                    Box(Modifier.weight(1f).fillMaxHeight().press { onSubject(k) }, contentAlignment = Alignment.BottomCenter) {
                        Text("${SUBJ_NAME[k]} ★${starsOfSubject(k, st)}", Modifier.padding(bottom = 6.dp).background(Color.White.copy(alpha = .88f), RoundedCornerShape(50))
                            .padding(horizontal = 10.dp, vertical = 3.dp), style = MaterialTheme.typography.bodyMedium, color = SUBJ_COLOR[k]!!)
                    }
                }
            }
        }
        Text(listOf("yw", "sx", "en").joinToString("   ") { "${SUBJ_NAME[it]} ${islandSub(it, st)}" }, style = MaterialTheme.typography.bodyMedium, color = X.text2,
            modifier = Modifier.fillMaxWidth().padding(top = 6.dp), textAlign = TextAlign.Center)
        Spacer(Modifier.height(18.dp))
        BigButton("🎙  和小墨聊一聊", Modifier.fillMaxWidth(), color = X.ink, onClick = onChat)
        Text(
            if (s.llm.ready) "想问什么都可以，小墨也可能说错，要动脑想一想哦。" else "家长在「家长」里填好 AI 设置后，小墨就能聊天了。",
            style = MaterialTheme.typography.bodyMedium, color = X.text2, textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 28.dp),
        )
    }
}

private fun islandSub(k: String, st: com.ailearn.xiaomo.data.LearnerState): String {
    val acts = unitsOf(k).flatMap { it.acts }
    return "${acts.count { st.isDone(it.ref) }}/${acts.size}"
}

private fun icon(s: Stop) = s.icon.ifBlank { icon(s.kind) }
private fun tint(s: Stop) = when (s.id) { "yw" -> X.coral; "sx" -> X.mint; "en" -> X.ink; "warm" -> X.sun; else -> X.notYet }

private fun icon(k: StopKind) = when (k) {
    StopKind.WARMUP -> "☀️"
    StopKind.PRACTICE -> "🧮"
    StopKind.OOPS -> "🔍"
    StopKind.TALK -> "🎤"
}

private fun tint(k: StopKind) = when (k) {
    StopKind.WARMUP -> X.sun
    StopKind.PRACTICE -> X.coral
    StopKind.OOPS -> X.mint
    StopKind.TALK -> X.ink
}

/** 弯弯曲曲的旅程路线：站点左右交替，虚线连起来。完成的打勾，下一站一闪一闪，后面的先灰着。 */
@Composable
private fun Journey(stops: List<Stop>, done: Set<String>, next: Stop?, onStop: (Stop) -> Unit) {
    val pulse by rememberInfiniteTransition(label = "pulse").animateFloat(1f, 1.12f, infiniteRepeatable(tween(700), RepeatMode.Reverse), label = "p")
    val rowH = 112.dp
    Box(Modifier.fillMaxWidth().height(rowH * stops.size)) {
        Canvas(Modifier.matchParentSize()) {
            val h = rowH.toPx()
            for (i in 0 until stops.size - 1) {
                val x0 = if (i % 2 == 0) size.width * .2f else size.width * .8f
                val x1 = if (i % 2 == 0) size.width * .8f else size.width * .2f
                val y0 = h * i + h / 2
                val path = androidx.compose.ui.graphics.Path().apply {
                    moveTo(x0, y0); cubicTo(x0, y0 + h * .55f, x1, y0 + h * .45f, x1, y0 + h)
                }
                val ok = stops[i].id in done
                drawPath(
                    path, if (ok) X.mint else X.line,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(
                        7.dp.toPx(), cap = StrokeCap.Round, pathEffect = if (ok) null else PathEffect.dashPathEffect(floatArrayOf(18f, 16f)),
                    ),
                )
            }
        }
        stops.forEachIndexed { i, stop ->
            val isDone = stop.id in done
            val isNext = stop == next
            val locked = !isDone && !isNext
            val left = i % 2 == 0
            // 整行都能点（圆圈和站名），目标大，孩子点哪里都行
            Row(
                Modifier.offset(y = rowH * i).fillMaxWidth().height(rowH).alpha(if (locked) .55f else 1f)
                    .press(enabled = !locked) { onStop(stop) },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = if (left) Arrangement.Start else Arrangement.End,
            ) {
                if (!left) StopLabel(stop, isNext, Modifier.weight(1f).padding(end = 10.dp), TextAlign.End)
                Box(
                    Modifier.size(78.dp).scale(if (isNext) pulse else 1f)
                        .background(if (isDone) X.mint else tint(stop), CircleShape)
                        .border(5.dp, Color.White, CircleShape),
                    contentAlignment = Alignment.Center,
                ) { Text(if (isDone) "✓" else icon(stop), fontSize = if (isDone) 34.sp else 32.sp, color = Color.White) }
                if (left) StopLabel(stop, isNext, Modifier.weight(1f).padding(start = 10.dp), TextAlign.Start)
            }
        }
    }
}

@Composable
private fun StopLabel(stop: Stop, isNext: Boolean, modifier: Modifier, align: TextAlign) {
    Column(modifier) {
        Text(stop.title, style = MaterialTheme.typography.titleLarge, color = if (isNext) X.ink else X.text, textAlign = align, modifier = Modifier.fillMaxWidth())
        Text(stop.sub, style = MaterialTheme.typography.bodyMedium, color = X.text2, textAlign = align, modifier = Modifier.fillMaxWidth())
    }
}
