package com.ailearn.xiaomo.ui.games

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.text.TextMeasurer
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
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import kotlin.math.roundToInt
import kotlin.random.Random

/* 尺子放大镜（三 毫米、分米和千米）：拖滑块改变铅笔的长度，放大镜里看清毫米刻度；铅笔不从 0 开始时，用"终点 − 起点"。 */

private val INK2 = Color(0xFF2F2A33)

/** 尺子（0～12 厘米）和铅笔（从 s 毫米到 e 毫米）；右上角是铅笔尖那里放大 4 倍的放大镜。 */
private fun DrawScope.rulerScene(s: Int, e: Int, tm: TextMeasurer) {
    val pad = 14.dp.toPx(); val mm = (size.width - 2 * pad) / 120f
    val top = size.height * 0.66f; val rh = size.height - top - 4f
    fun ticks(scale: Float, ox: Float, oy: Float, from: Int, to: Int) {
        for (i in from..to) {
            val x = ox + i * mm * scale; val len = (if (i % 10 == 0) 22f else if (i % 5 == 0) 15f else 9f) * scale.coerceAtMost(2.2f)
            drawLine(INK2, Offset(x, oy), Offset(x, oy + len), if (i % 10 == 0) 2.6f else 1.3f)
            if (i % 10 == 0) { val l = tm.measure("${i / 10}", TextStyle(fontSize = (11 * scale.coerceAtMost(1.6f)).sp, color = INK2)); drawText(l, topLeft = Offset(x - l.size.width / 2f, oy + len + 2)) }
        }
    }
    drawRoundRect(Color(0xFFFFF0C7), Offset(pad - 8, top), Size(size.width - 2 * pad + 16, rh), CornerRadius(8f))
    ticks(1f, pad, top, 0, 120)
    // 铅笔：笔杆 + 削尖的笔头（笔尖正好在 e）
    val y0 = top - 34.dp.toPx(); val ph = 22.dp.toPx(); val tip = 7f * mm
    val x0 = pad + s * mm; val x1 = pad + e * mm
    drawRect(Color(0xFFF2B135), Offset(x0, y0), Size((x1 - x0 - tip).coerceAtLeast(2f), ph))
    drawRect(Color(0xFFE5872E), Offset(x0, y0), Size(6f, ph))
    drawPath(Path().apply { moveTo(x1 - tip, y0); lineTo(x1, y0 + ph / 2); lineTo(x1 - tip, y0 + ph); close() }, Color(0xFFF6DDB8))
    drawLine(Color(0xFFE05A47), Offset(x0, y0 + ph + 2), Offset(x0, top + 22f), 2f)
    drawLine(Color(0xFFE05A47), Offset(x1, y0 + ph / 2), Offset(x1, top + 22f), 2f)
    // 放大镜：以铅笔尖为中心，放大 4 倍
    val r = size.height * 0.22f; val c = Offset((x1).coerceIn(r + 4, size.width - r - 4), r + 4)
    val circle = Path().apply { addOval(androidx.compose.ui.geometry.Rect(c.x - r, c.y - r, c.x + r, c.y + r)) }
    clipPath(circle) {
        drawRect(Color(0xFFFFF7DD), Offset(c.x - r, c.y - r), Size(2 * r, 2 * r))
        val k = 4f; val ox = c.x - e * mm * k
        ticks(k, ox, c.y, (e - 9).coerceAtLeast(0), (e + 9).coerceAtMost(120))
        drawLine(Color(0xFFE05A47), Offset(c.x, c.y - r), Offset(c.x, c.y + 6), 3f)
    }
    drawCircle(X.ink, r, c, style = Stroke(4f))
}

@Composable
private fun RulerPic(s: Int, e: Int) {
    val tm = rememberTextMeasurer()
    Canvas(Modifier.fillMaxWidth().height(260.dp).background(Color.White, RoundedCornerShape(18.dp))) { rulerScene(s, e, tm) }
}

private fun cmMm(v: Int) = if (v % 10 == 0) "${v / 10} 厘米" else if (v < 10) "$v 毫米" else "${v / 10} 厘米 ${v % 10} 毫米"

private data class RulerQ(val s: Int, val e: Int)

/** 先拖一拖看怎么读，再"考一考"：3 支铅笔（有的不从 0 开始），选出长度。 */
@Composable
fun RulerLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    var len by remember(game) { mutableFloatStateOf(43f) }
    var shift by remember(game) { mutableStateOf(false) }
    var quiz by remember(game) { mutableStateOf(false) }
    val qs = remember(game) { val r = Random(System.nanoTime()); listOf(0, 20, 10).map { s -> RulerQ(s, s + r.nextInt(12, 85)) } }
    var qi by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    val wrong = remember(game, qi) { mutableStateListOf<String>() }
    val s0 = if (shift) 20 else 0
    val e0 = (s0 + len.roundToInt()).coerceAtMost(120)
    val v = e0 - s0
    val finished = quiz && qi >= qs.size
    val stars = starsByMiss(miss, qs.size)
    val read = if (s0 == 0) "铅笔长 ${cmMm(v)}，就是 $v 毫米。" else "终点 $e0 毫米 − 起点 $s0 毫米 = $v 毫米，也就是 ${cmMm(v)}。"
    ProvideAsk(remember(quiz, qi) {
        Asks.unit("尺子放大镜", "孩子在学用毫米量长度：尺子上 1 大格是 1 厘米，1 小格是 1 毫米，10 小格是 1 厘米；物体不从 0 刻度开始量时，长度 = 终点刻度 − 起点刻度。",
            listOf("1 毫米有多长？", "为什么不从 0 开始也能量？", "身边什么东西大约长 1 厘米？"))
    })
    LaunchedEffect(quiz, qi) { if (quiz && !finished) a.speaker.say("这支铅笔有多长？" + if (qs[qi].s > 0) "注意，它不是从 0 开始的。" else "") }
    GameShell("📏 尺子放大镜", skyBg(Color(0xFFFFF6EA), Color(0xFFE6F2FF)), onBack = { a.speaker.stop(); onBack() },
        hud = { if (quiz) Text("${minOf(qi + 1, qs.size)}/${qs.size}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (!quiz) {
                XiaomoSays("拖动滑块，铅笔变长变短。放大镜里看清楚：1 小格是 1 毫米，10 小格是 1 厘米。", size = 52.dp)
                RulerPic(s0, e0)
                Slider(len, { len = it }, valueRange = 5f..95f, steps = 89)
                Text(read, Modifier.fillMaxWidth().press { a.speaker.say(read) }.background(X.sunBg, RoundedCornerShape(16.dp)).padding(12.dp),
                    style = MaterialTheme.typography.titleLarge, color = X.text)
                SoftButton(if (shift) "让铅笔从 0 开始" else "让铅笔不从 0 开始", Modifier.fillMaxWidth()) { shift = !shift }
                BigButton("我会读了，考一考 →", Modifier.fillMaxWidth(), color = X.coral) { a.speaker.stop(); quiz = true }
            } else qs.getOrNull(qi)?.let { q ->
                XiaomoSays(if (q.s > 0) "这支铅笔有多长？它不是从 0 开始的，用终点减起点。" else "这支铅笔有多长？", mood = Mood.THINK, size = 52.dp)
                RulerPic(q.s, q.e)
                val right = cmMm(q.e - q.s)
                val opts = remember(game, qi) { (listOf(right, cmMm(q.e), cmMm(q.e - q.s + 1), cmMm(q.e - q.s + 10)).distinct().take(3)).shuffled() }
                opts.forEach { o ->
                    val bad = o in wrong
                    Box(Modifier.fillMaxWidth().heightIn(min = 60.dp).press(enabled = !bad) {
                        if (o == right) { Sfx.play("ding", .6f); a.speaker.say("对！${if (q.s > 0) "${q.e} − ${q.s} = ${q.e - q.s}，" else ""}是 $right。"); qi++; if (qi >= qs.size) Sfx.play("win", .7f) }
                        else { miss++; wrong += o; Sfx.play("buzz", .5f); a.speaker.say(if (q.s > 0 && o == cmMm(q.e)) "这是终点的刻度。铅笔是从 ${q.s / 10} 厘米开始的，要减去起点。" else "再看看放大镜里的小格。") }
                    }.background(if (bad) X.peach else Color.White, RoundedCornerShape(18.dp)).border(2.dp, X.line, RoundedCornerShape(18.dp)), contentAlignment = Alignment.Center) {
                        Text(o, fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = X.text)
                    }
                }
            }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "会用毫米量了！", "量很短的东西用毫米：1 厘米 = 10 毫米。不从 0 开始量时，用终点的刻度减去起点的刻度。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
