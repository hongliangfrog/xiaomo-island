package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

private const val DW = 900f
private const val DH = 420f
/** 46 朵蒲公英的位置和大小（和网页版的算法一样，每次都一样）。 */
private val DLS = List(46) { i -> Triple(30f + (i * 197) % 840 + sin(i.toFloat()) * 12f, 300f + (i * 53) % 90, .7f + ((i * 37) % 10) / 20f) }

/** t：0 早上 → 0.5 中午 → 1 傍晚。open：花开了多少（中午全开）。 */
private fun openAt(t: Float) = (1f - abs(t - .5f) * 3.2f).coerceIn(0f, 1f)

private fun DrawScope.drawMeadow(t: Float) {
    val open = openAt(t)
    drawRect(lerp(Color(0xFFF9D9B5), Color(0xFFBDE3F7), sin(PI.toFloat() * t)), size = Size(DW, DH))
    // 太阳：从左边升起，中午最高，傍晚落到右边
    val ang = PI * (1 - t); val sun = Offset(450f + cos(ang).toFloat() * 380f, 330f - sin(ang).toFloat() * 250f)
    drawCircle(Color(0x40FFC93C), 46f, sun); drawCircle(Color(0xFFFFC93C), 34f, sun)
    drawPath(Path().apply { moveTo(0f, 230f); quadraticTo(160f, 200f, 330f, 225f); quadraticTo(500f, 250f, 680f, 215f); quadraticTo(790f, 200f, 900f, 228f); lineTo(900f, DH); lineTo(0f, DH); close() },
        Color(0x999BC9A0))
    drawRect(lerp(Color(0xFF7DBA5A), Color(0xFFE9C23A), open), Offset(0f, 270f), Size(DW, 150f))
    // 小房子
    drawRect(Color(0xFFF3E3C8), Offset(630f, 140f), Size(140f, 90f)); drawRect(Color(0xFF8A6142), Offset(630f, 140f), Size(140f, 90f), style = Stroke(4f))
    drawPath(Path().apply { moveTo(615f, 140f); lineTo(700f, 80f); lineTo(785f, 140f); close() }, Color(0xFFC2563C))
    drawRect(Color(0xFF9BD3F0), Offset(660f, 165f), Size(35f, 35f)); drawRect(Color(0xFF8A6142), Offset(660f, 165f), Size(35f, 35f), style = Stroke(3f))
    // 蒲公英：花瓣张开（中午）或合拢成绿色的花苞
    DLS.forEach { (x, y, s) ->
        withTransform({ translate(x, y); scale(s, s, Offset.Zero) }) {
            drawLine(Color(0xFF4F8F35), Offset.Zero, Offset(0f, 34f), 3f)
            if (open > 0.05f) for (j in 0 until 10) rotate(j * 36f, Offset.Zero) {
                drawOval(Color(0xFFFFD02E), Offset(-3.4f * open, -9f * open - 11f * open), Size(6.8f * open, 22f * open))
            }
            if (open < 0.6f) drawOval(Color(0xFF6FA84A).copy(alpha = 1f - open), Offset(-6f, -14f), Size(12f, 20f))
            drawCircle(Color(0xFFF0A90E), 4f * (0.5f + open / 2), Offset.Zero)
        }
    }
}

/** 填空：两个选项里选一个，选对了就定下来。 */
@Composable
private fun Blank(opts: List<String>, ans: String, picked: String?, onPick: (String) -> Unit) {
    if (picked == ans) { Text(ans, fontFamily = Kai, fontSize = 20.sp, color = X.mint); return }
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { opts.forEach { o -> OptChip(o, if (picked == o) -1 else 0, size = 17) { onPick(o) } } }
}

/**
 * 会变色的草地（第 15 课《金色的草地》，网页版 dandelionGame）：拖动太阳，从早上到傍晚，看蒲公英一张一合，草地变绿又变金；
 * 早中晚都看过以后，补全课后题：什么时候草地是什么颜色，为什么。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DandelionGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    var t by remember(game) { mutableFloatStateOf(0f) }
    val seen = remember(game) { mutableStateListOf<Int>() }
    val picks = remember(game) { mutableStateMapOf<String, String>() }
    var miss by remember(game) { mutableIntStateOf(0) }
    var narr by remember(game) { mutableStateOf("拖动下面的太阳，从早上到傍晚，看看草地有什么变化。") }
    var result by remember(game) { mutableStateOf(false) }
    val phase = if (t < .3f) 0 else if (t < .7f) 1 else 2
    val right = DL_TIMES.withIndex().sumOf { (i, x) -> (if (picks["c$i"] == x.second) 1 else 0) + (if (picks["w$i"] == x.third) 1 else 0) }
    val won = right == 6
    ProvideAsk(remember(won) {
        Asks.unit("会变色的草地", "三年级语文第 15 课《金色的草地》：草地早上是绿色的（蒲公英花瓣合拢），中午是金色的（花朵张开），傍晚又变绿（花瓣合拢）。" +
            "原来蒲公英的花像手掌一样可以张开、合上。孩子在拖动太阳观察变化，再补全课后题。", listOf("草地为什么会变颜色？", "作者是怎么发现的？", "我也想观察一种植物"))
    })
    androidx.compose.runtime.LaunchedEffect(phase, game) {
        if (phase in seen) return@LaunchedEffect
        seen += phase
        narr = listOf("早上，草地是绿色的。", "中午，草地是金色的。", "傍晚，草地又变绿了。")[phase]
        sayPhrase(a.speaker, l, DL_SAY[phase])
    }
    fun pick(key: String, o: String, ans: String) {
        if (picks[key] == ans) return
        picks[key] = o
        if (o == ans) {
            Sfx.play("ding", 0.6f)
            if (DL_TIMES.withIndex().sumOf { (i, x) -> (if (picks["c$i"] == x.second) 1 else 0) + (if (picks["w$i"] == x.third) 1 else 0) } == 6) {
                narr = "原来，蒲公英的花就像我们的手掌，可以张开、合上！作者观察得多仔细呀。"; sayPhrase(a.speaker, l, DL_WIN)
            }
        } else { miss++; Sfx.play("buzz", 0.4f) }
    }
    GameShell("🌼 会变色的草地", skyBg(Color(0xFFFFF4D6), Color(0xFFF2FBEF)), onBack = { a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.fillMaxWidth().aspectRatio(DW / DH).clip(RoundedCornerShape(20.dp))) {
                Canvas(Modifier.fillMaxSize()) { val s = size.width / DW; withTransform({ scale(s, s, Offset.Zero) }) { drawMeadow(t) } }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("🌅", fontSize = 26.sp)
                Slider(t, { t = it }, Modifier.weight(1f).padding(horizontal = 6.dp), colors = SliderDefaults.colors(thumbColor = X.sun, activeTrackColor = X.sun))
                Text("🌇", fontSize = 26.sp)
                Text(listOf("早上", "中午", "傍晚")[phase], Modifier.padding(start = 8.dp), fontFamily = Kai, fontSize = 20.sp, color = X.ink)
            }
            Narr(narr)
            if (seen.size == 3) Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("✏️ 补充完整（课后题）", fontFamily = Kai, fontSize = 21.sp, color = X.ink)
                DL_TIMES.forEachIndexed { i, (w, c, why) ->
                    FlowRow(verticalArrangement = Arrangement.spacedBy(6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp), itemVerticalAlignment = Alignment.CenterVertically) {
                        Text("${w}，草地", fontFamily = Kai, fontSize = 20.sp)
                        Blank(listOf("绿色的", "金色的"), c, picks["c$i"]) { pick("c$i", it, c) }
                        Text("，因为蒲公英", fontFamily = Kai, fontSize = 20.sp)
                        Blank(listOf("花瓣合拢了", "花朵张开了"), why, picks["w$i"]) { pick("w$i", it, why) }
                        Text("。", fontFamily = Kai, fontSize = 20.sp)
                    }
                }
            }
            if (won) DoneBlock("全部填对了！", "你也选一种植物（比如含羞草、牵牛花），早上、中午、傍晚各看一次，它有什么变化？", "🔍", onSay = { a.speaker.say(it) }) { result = true }
            Box(Modifier.heightIn(min = 20.dp))
        }
        if (result) GameResult(starsByMiss(miss, 6), "细心的观察家！", "填错 $miss 次", onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, 6)) })
    }
}
