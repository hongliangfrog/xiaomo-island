package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlin.math.sin
import kotlin.random.Random

/**
 * 一轮：听到（或看到）提示，点中对的那个泡泡。kai=true 时泡泡上用楷体（汉字）。
 * q 不为空时，第一次点的对错记进学情（字词卡片、知识点掌握度）。
 */
data class PopRound(
    val prompt: String, val targets: List<String>, val correct: Int,
    val big: String? = null, val say: String? = null, val audio: String? = null, val sub: String = "yw", val en: Boolean = false,
    val kai: Boolean = false, val emoji: Boolean = false, val reveal: String = "", val q: Q? = null,
)

private class Bubble(var x: Float, var y: Float, val speed: Float, val phase: Float, val label: Int, val color: Color) {
    var gone = false
    var wrong = false
}

private val BUBBLE = listOf(Color(0xFF7FC8F8), Color(0xFFFFB4A2), Color(0xFFA0E7C9), Color(0xFFFFD97A), Color(0xFFC9B6FF), Color(0xFFFF9EC7))

/**
 * 泡泡（气球）游戏：泡泡从下往上飘，点中对的就"啵"一声破掉。飘走的会从下面再冒出来，不会因为慢就输。
 * 点错的泡泡变灰晃一晃，再听一遍就好。
 */
@Composable
fun PopGame(title: String, rounds: List<PopRound>, balloon: Boolean, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    var ri by remember(game) { mutableIntStateOf(0) }
    var firstOk by remember(game) { mutableIntStateOf(0) }
    var missed by remember(ri, game) { mutableStateOf(false) }
    var done by remember(game) { mutableStateOf(false) }
    var msg by remember(ri, game) { mutableStateOf("") }
    val r = rounds.getOrNull(ri)
    val tick = remember { mutableLongStateOf(0L) }
    val rnd = remember(ri, game) { Random(ri * 31 + game * 7 + 1) }
    val bubbles = remember(ri, game) {
        r?.targets?.indices?.shuffled(rnd)?.mapIndexed { k, idx ->
            Bubble((k + 0.5f) / r.targets.size, 0.95f + rnd.nextFloat() * 0.3f, 0.10f + rnd.nextFloat() * 0.06f, rnd.nextFloat() * 6.28f, idx, BUBBLE[(idx + ri) % BUBBLE.size])
        }.orEmpty()
    }
    val popScale = remember(ri, game) { Animatable(1f) }
    var popped by remember(ri, game) { mutableIntStateOf(-1) }

    fun speakPrompt() { r?.let { x -> x.say?.let { a.speaker.speak(it, x.audio, x.sub, x.en) } } }
    LaunchedEffect(ri, game) { if (!done) { delay(250); speakPrompt() } }
    LaunchedEffect(ri, game) {
        var last = withFrameNanos { it }
        while (true) withFrameNanos { now ->
            val dt = ((now - last) / 1e9f).coerceAtMost(0.05f); last = now
            for (b in bubbles) {
                b.y -= b.speed * dt
                if (b.y < -0.25f) { b.y = 1.08f; b.wrong = false }   // 飘走了就从下面再冒出来
            }
            tick.longValue = now
        }
    }
    LaunchedEffect(popped) {
        if (popped < 0) return@LaunchedEffect
        popScale.animateTo(1.6f, tween(220))
        delay(550)
        if (ri + 1 >= rounds.size) { done = true } else ri++
    }
    r?.let { ProvideAsk(remember(ri, game) { Asks.unit(title, "孩子在玩「$title」：${it.prompt}" + (it.big?.let { b -> " $b" } ?: "") +
        if (popped >= 0 || missed) "（正确的是 ${it.targets[it.correct]}${it.reveal.let { v -> if (v.isBlank()) "" else "，$v" }}）" else "（还没点对，不要说出答案）",
        listOf("给我一点提示", "这个字（词）怎么记？", "再给我讲一个例子")) }) }

    GameShell(title, if (balloon) skyBg(Color(0xFFBFE6FF), Color(0xFFFFF6EA)) else skyBg(Color(0xFFDFF7FF), Color(0xFFB9E3FF)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(ri + 1).coerceAtMost(rounds.size)}/${rounds.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (r != null && !done) {
            Column(Modifier.fillMaxWidth().align(Alignment.TopCenter).padding(top = 4.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Row(Modifier.background(Color.White.copy(alpha = .9f), RoundedCornerShape(24.dp)).press { speakPrompt() }.padding(horizontal = 18.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Text(r.prompt, style = MaterialTheme.typography.titleLarge, color = X.text)
                    if (r.say != null) Text("  🔊", fontSize = 22.sp)
                }
                r.big?.let { Text(it, fontFamily = if (r.kai) Kai else null, fontSize = 40.sp, fontWeight = FontWeight.SemiBold, color = X.ink, modifier = Modifier.padding(top = 6.dp)) }
                if (msg.isNotBlank()) Text(msg, style = MaterialTheme.typography.titleMedium, color = X.notYet, modifier = Modifier.padding(top = 4.dp))
            }
            BoxWithConstraints(Modifier.fillMaxSize().padding(top = 110.dp)) {
                val d = 96.dp
                val dPx = with(LocalDensity.current) { d.toPx() }
                val wPx = constraints.maxWidth.toFloat(); val hPx = constraints.maxHeight.toFloat()
                for (b in bubbles) {
                    val isPop = popped == b.label
                    Box(Modifier
                        .offset {
                            tick.longValue
                            val sway = sin(b.y * 7f + b.phase) * 0.06f
                            IntOffset(((b.x + sway) * (wPx - dPx) * 0.9f + wPx * 0.05f - dPx * 0.0f).toInt().coerceIn(0, (wPx - dPx).toInt()), (b.y * hPx).toInt())
                        }
                        .size(d)
                        .graphicsLayer {
                            val sc = if (isPop) popScale.value else 1f
                            scaleX = sc; scaleY = sc
                            alpha = if (isPop) (1.6f - popScale.value) / 0.6f else if (popped >= 0) 0.5f else 1f
                            rotationZ = if (b.wrong) sin(tick.longValue / 6e7f) * 8f else 0f
                        }
                        .alpha(if (b.gone) 0f else 1f)
                        .press(enabled = popped < 0 && !b.gone) {
                            if (b.label == r.correct) {
                                Sfx.play("pop"); Sfx.play("ding", 0.5f)
                                if (!missed) firstOk++
                                r.q?.let { q -> a.learner.recordQ(q, r.targets[b.label], true, null, hinted = false, firstTry = !missed, bugIn = null) }
                                popped = b.label
                                if (r.reveal.isNotBlank()) msg = r.reveal
                                r.say?.let { s -> a.speaker.speak(s, r.audio, r.sub, r.en) }
                            } else {
                                Sfx.play("buzz", 0.5f); b.wrong = true
                                if (!missed) r.q?.let { q -> a.learner.recordQ(q, r.targets[b.label], false, null, hinted = false, firstTry = true, bugIn = (q.ans as? Ans.Choice)?.bugs?.get(b.label)) }
                                missed = true
                                msg = "不是这个，再听一遍？"
                                speakPrompt()
                            }
                        },
                        contentAlignment = Alignment.Center,
                    ) {
                        BubbleBody(if (b.wrong) Color(0xFFD9D4CF) else b.color, balloon)
                        Text(r.targets[b.label], fontFamily = if (r.kai) Kai else null, fontSize = if (r.emoji) 40.sp else if (r.kai) 38.sp else 28.sp,
                            fontWeight = FontWeight.SemiBold, color = X.text)
                    }
                }
            }
        }
        if (done) GameResult(starsOf(firstOk, rounds.size), "闯关成功！", "一次就点对 $firstOk / ${rounds.size} 个",
            onAgain = { game++ }, onDone = { onFinish(starsOf(firstOk, rounds.size)) })
    }
}

/** 泡泡：半透明渐变 + 高光；气球多一根线。 */
@Composable
private fun BubbleBody(c: Color, balloon: Boolean) {
    androidx.compose.foundation.Canvas(Modifier.fillMaxSize()) {
        val r = size.minDimension / 2
        val ctr = Offset(size.width / 2, size.height / 2)
        if (balloon) drawLine(Color(0x66556677), Offset(ctr.x, ctr.y + r), Offset(ctr.x + 6f, ctr.y + r * 1.9f), 3f)
        drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha = .95f), c, c.copy(alpha = if (balloon) 1f else .75f)),
            Offset(ctr.x - r * .35f, ctr.y - r * .4f), r * 1.4f), r, ctr)
        if (!balloon) drawCircle(Color.White.copy(alpha = .55f), r, ctr, style = androidx.compose.ui.graphics.drawscope.Stroke(3f))
        drawOval(Color.White.copy(alpha = .7f), Offset(ctr.x - r * .55f, ctr.y - r * .62f), androidx.compose.ui.geometry.Size(r * .42f, r * .26f))
    }
}

/** 选择题直接变成泡泡（数学口算、单位换算）。 */
fun popFromQ(q: Q, prompt: String = q.prompt): PopRound? {
    val c = q.ans as? Ans.Choice ?: return null
    if (c.vis.isNotEmpty() || c.opts.any { it.length > 6 }) return null
    return PopRound(prompt, c.opts, c.correct, big = q.big, q = q, reveal = q.steps.lastOrNull().orEmpty())
}
