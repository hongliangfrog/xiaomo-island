package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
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
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.theme.X
import kotlin.math.abs
import kotlin.random.Random

/* 数轴小青蛙（七 复习与关联 · 数与运算）：用 +10、+1（或 −10、−1）跳够要加（减）的数，青蛙落到的地方就是答案。怎样跳的次数最少？ */

private data class FrogQ(val a: Int, val b: Int, val add: Boolean) {
    val goal get() = if (add) a + b else a - b
    val text get() = "$a ${if (add) "+" else "−"} $b"
}

/** 最少跳几次：可以先多跳一个十再往回跳（28 = 30 − 2，跳 3 + 2 = 5 次）。 */
private fun leastJumps(b: Int) = listOf(b / 10, b / 10 + 1).minOf { k -> k + abs(b - 10 * k) }

private val FROG_JUMPS = listOf(-10, -1, 1, 10)

@Composable
fun FrogLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val tm = rememberTextMeasurer()
    var game by remember { mutableIntStateOf(0) }
    val qs = remember(game) {
        val r = Random(System.nanoTime())
        listOf(FrogQ(r.nextInt(21, 48), r.nextInt(12, 29), true), FrogQ(r.nextInt(52, 79), r.nextInt(18, 39), false),
            FrogQ(r.nextInt(14, 39), r.nextInt(31, 49).let { if (it % 10 < 7) it - it % 10 + 8 else it }, true), FrogQ(r.nextInt(61, 89), r.nextInt(21, 39).let { it - it % 10 + 9 }, false))
    }
    var qi by remember(game) { mutableIntStateOf(0) }
    val hops = remember(game, qi) { mutableStateListOf<Int>() }
    var score by remember(game) { mutableIntStateOf(0) }
    val q = qs.getOrNull(qi)
    val pos = (q?.a ?: 0) + hops.sum()
    val need = q?.let { (if (it.add) it.b else -it.b) - hops.sum() } ?: 0
    val landed = q != null && need == 0
    val finished = qi >= qs.size
    val stars = (score * 3f / qs.size.coerceAtLeast(1)).let { if (it >= 2.6f) 3 else if (it >= 1.8f) 2 else 1 }
    val x = remember(game, qi) { Animatable((q?.a ?: 0).toFloat()) }
    LaunchedEffect(pos) { x.animateTo(pos.toFloat(), tween(380)) }
    LaunchedEffect(landed) { if (landed && q != null) { Sfx.play("win", .5f); a.speaker.say("落到了 ${q.goal}！${q.text} = ${q.goal}。你跳了 ${hops.size} 次，最少要 ${leastJumps(q.b)} 次。") } }
    LaunchedEffect(game, qi) { q?.let { a.speaker.say("${it.text} 等于多少？用 ${if (it.add) "加" else "减"} 10、${if (it.add) "加" else "减"} 1 跳够 ${it.b}，看青蛙落在哪里。") } }
    ProvideAsk(remember(qi) {
        Asks.unit("数轴小青蛙", "孩子在数轴上用跳 10、跳 1 的办法算两位数加减法（${q?.text}）。窍门：先跳整十，再跳几个一；接近整十的数可以先多跳一个十再往回跳，比如加 29 就是加 30 再减 1。",
            listOf("怎样跳次数最少？", "为什么可以先多跳再往回跳？", "这和口算有什么关系？"))
    })
    GameShell("🐸 数轴小青蛙", skyBg(Color(0xFFEAF6E2), Color(0xFFE6F2FF)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${minOf(qi + 1, qs.size)}/${qs.size}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        if (q != null) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (landed) "${q.text} = ${q.goal}！你跳了 ${hops.size} 次" + (if (hops.size <= leastJumps(q.b)) "，就是最少的跳法！" else "。还能更少吗？想想先跳整十。")
                else "${q.text} = ？用 10 和 1 跳够 ${q.b}。" + if (hops.isEmpty()) "" else if (need > 0) "还要往右跳 $need。" else "还要往左跳 ${-need}。",
                mood = if (landed) Mood.CHEER else Mood.THINK, size = 52.dp)
            // 数轴：以青蛙为中心，左右各 22 格
            Canvas(Modifier.fillMaxWidth().height(170.dp).background(Color.White, RoundedCornerShape(18.dp))) {
                val unit = size.width / 46f; val cx = size.width / 2; val y = size.height * 0.72f
                val v = x.value
                fun sx(n: Float) = cx + (n - v) * unit
                drawLine(X.text, Offset(0f, y), Offset(size.width, y), 3f)
                val lo = (v - 24).toInt(); val hi = (v + 24).toInt()
                for (n in lo..hi) {
                    if (n < 0 || n > 120) continue
                    val big = n % 10 == 0
                    drawLine(X.text, Offset(sx(n.toFloat()), y - if (big) 14f else 7f), Offset(sx(n.toFloat()), y + if (big) 14f else 7f), if (big) 3f else 1.5f)
                    if (big || n == q.a) { val l = tm.measure("$n", TextStyle(fontSize = 13.sp, color = if (n == q.a) X.coral else X.text2, fontWeight = FontWeight.SemiBold))
                        drawText(l, topLeft = Offset(sx(n.toFloat()) - l.size.width / 2f, y + 18f)) }
                }
                // 跳过的弧线
                var p = q.a.toFloat()
                for (h in hops) {
                    val p2 = p + h; val x1 = sx(p); val x2 = sx(p2); val top = y - (if (abs(h) == 10) 70f else 34f)
                    drawPath(Path().apply { moveTo(x1, y); quadraticTo((x1 + x2) / 2, top, x2, y) }, if (abs(h) == 10) X.ink else X.coral, style = Stroke(4f))
                    p = p2
                }
                val l = tm.measure("🐸", TextStyle(fontSize = 34.sp)); drawText(l, topLeft = Offset(cx - l.size.width / 2f, y - l.size.height - 6f))
            }
            Text("已经跳了 ${if (hops.sum() >= 0) "+" else ""}${hops.sum()}（${hops.size} 次）", style = MaterialTheme.typography.titleMedium, color = X.ink)
            if (!landed) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FROG_JUMPS.forEach { d -> BigButton(if (d > 0) "+$d" else "−${-d}", Modifier.weight(1f), color = if (abs(d) == 10) X.ink else X.coral, height = 56.dp) {
                    if (abs(pos + d - q.goal) > 60 || pos + d < 0) return@BigButton
                    hops += d; Sfx.play("pop", .5f)
                } }
            }
            if (!landed && hops.isNotEmpty()) SoftButton("↩ 退一步", Modifier.fillMaxWidth()) { hops.removeAt(hops.lastIndex) }
            if (landed) BigButton(if (qi + 1 < qs.size) "下一道 →" else "完成 ✓", Modifier.fillMaxWidth(), color = X.mint) {
                if (hops.size <= leastJumps(q.b)) score++
                a.speaker.stop(); qi++; if (qi >= qs.size) Sfx.play("win", .7f)
            }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "青蛙跳到啦！", "有 $score 道是最少的跳法。窍门：先跳整十，再跳几个一；像 29 这样接近整十的，先跳 30 再往回跳 1。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
