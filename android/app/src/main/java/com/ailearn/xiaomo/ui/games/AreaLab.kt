package com.ailearn.xiaomo.ui.games

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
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

/* 乘法拆开算（四 多位数乘一位数）：方块阵（面积图）把两位数拆成整十和几个一，两块分别乘再合起来；对照竖式看"先算右边小块"。
   和网页版"面积图看乘法""3D 方块阵：乘法拆开算"一样的想法。 */

private val TEN = Color(0xFF9DC3E6); private val TEN_D = Color(0xFF3D8FD1)
private val ONE = Color(0xFFFFD98A); private val ONE_D = Color(0xFFD9A21B)

/** 方块阵：a 列 b 行，左边 a 的整十部分（蓝），右边几个一（黄）。showNum：块里写不写算式。 */
@Composable
private fun AreaPic(a: Int, b: Int, showNum: Boolean, modifier: Modifier = Modifier) {
    val tm = rememberTextMeasurer()
    val t = a - a % 10; val o = a % 10
    BoxWithConstraints(modifier.fillMaxWidth()) {
    val ud = minOf((maxWidth - 28.dp) / a, 22.dp)
    Canvas(Modifier.fillMaxWidth().height(ud * b + 46.dp)) {
        val u = ud.toPx()
        val x0 = (size.width - a * u) / 2; val y0 = 30.dp.toPx()
        drawRect(TEN, Offset(x0, y0), Size(t * u, b * u)); drawRect(TEN_D, Offset(x0, y0), Size(t * u, b * u), style = Stroke(3f))
        if (o > 0) { drawRect(ONE, Offset(x0 + t * u, y0), Size(o * u, b * u)); drawRect(ONE_D, Offset(x0 + t * u, y0), Size(o * u, b * u), style = Stroke(3f)) }
        for (i in 1 until a) drawLine(Color.White.copy(alpha = .7f), Offset(x0 + i * u, y0), Offset(x0 + i * u, y0 + b * u), 1.5f)
        for (j in 1 until b) drawLine(Color.White.copy(alpha = .7f), Offset(x0, y0 + j * u), Offset(x0 + a * u, y0 + j * u), 1.5f)
        fun label(s: String, cx: Float, cy: Float, sz: Int, c: Color) {
            val l = tm.measure(s, TextStyle(fontSize = sz.sp, color = c, fontWeight = FontWeight.SemiBold))
            drawText(l, topLeft = Offset(cx - l.size.width / 2f, cy - l.size.height / 2f))
        }
        label("$t", x0 + t * u / 2, y0 - 14.dp.toPx(), 16, TEN_D)
        if (o > 0) label("$o", x0 + t * u + o * u / 2, y0 - 14.dp.toPx(), 16, ONE_D)
        label("$b", x0 - 10.dp.toPx(), y0 + b * u / 2, 16, X.text2)
        if (showNum) {
            label("$t×$b=${t * b}", x0 + t * u / 2, y0 + b * u / 2, 17, Color(0xFF1D4F7A))
            if (o > 0 && o * u > 60) label("$o×$b=${o * b}", x0 + t * u + o * u / 2, y0 + b * u / 2, 14, Color(0xFF7A5A10))
        }
    }
    }
}

/** 竖式：先算个位（右边小块），再算十位（左边大块），合起来。 */
@Composable
private fun ColumnSteps(a: Int, b: Int) {
    val t = a - a % 10; val o = a % 10
    val style = TextStyle(fontSize = 22.sp, fontFamily = FontFamily.Monospace, textAlign = TextAlign.End)
    Column(Modifier.width(150.dp).background(Color.White, RoundedCornerShape(16.dp)).padding(10.dp), horizontalAlignment = Alignment.End) {
        Text("$a", style = style); Text("× $b", style = style)
        Box(Modifier.fillMaxWidth().height(2.dp).background(X.text))
        Text("${o * b}", style = style.copy(color = ONE_D)); Text("${t * b}", style = style.copy(color = TEN_D))
        Box(Modifier.fillMaxWidth().height(2.dp).background(X.text))
        Text("${a * b}", style = style.copy(fontWeight = FontWeight.Bold))
    }
}

private data class AreaQ(val a: Int, val b: Int, val step: Int)

/** 先拖滑块看一看（两位数 × 一位数怎样拆开算），再"考一考"：3 道，每道依次填右边小块、左边大块、合起来。 */
@Composable
fun AreaLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    var x by remember(game) { mutableFloatStateOf(24f) }
    var y by remember(game) { mutableFloatStateOf(3f) }
    var quiz by remember(game) { mutableStateOf(false) }
    val qs = remember(game) { List(3) { val r = Random(System.nanoTime() + it); AreaQ(r.nextInt(1, 4) * 10 + r.nextInt(1, 10), r.nextInt(2, 10), 0) } }
    var qi by remember(game) { mutableIntStateOf(0) }
    var step by remember(game, qi) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    val wrong = remember(game, qi, step) { mutableStateListOf<Int>() }
    val av = x.roundToInt(); val bv = y.roundToInt()
    val finished = quiz && qi >= qs.size
    val stars = starsByMiss(miss, qs.size * 3)
    val say = if (!quiz) "$av × $bv = ${av - av % 10} × $bv + ${av % 10} × $bv = ${(av - av % 10) * bv} + ${(av % 10) * bv} = ${av * bv}。竖式里先算的是右边的小块，再算左边的大块。"
        else qs.getOrNull(qi)?.let { q -> listOf("右边小块：${q.a % 10} × ${q.b} = ？", "左边大块：${q.a - q.a % 10} × ${q.b} = ？", "合起来：${q.a} × ${q.b} = ？")[step] }.orEmpty()
    ProvideAsk(remember(quiz, qi) {
        Asks.unit("乘法拆开算", "孩子在用方块阵（面积图）理解两位数乘一位数：把两位数拆成整十数和几个一，分别乘一位数，再合起来；竖式先算个位（右边小块），再算十位（左边大块），满几十向前一位进几。",
            listOf("为什么可以拆开算？", "竖式里的进位是从哪里来的？", "三位数乘一位数也能这样拆吗？"))
    })
    LaunchedEffect(quiz, qi, step) { if (quiz && !finished) a.speaker.say(say) }
    GameShell("🟦 乘法拆开算", skyBg(Color(0xFFE6F2FF), Color(0xFFFFF0C7)), onBack = { a.speaker.stop(); onBack() },
        hud = { if (quiz) Text("${minOf(qi + 1, qs.size)}/${qs.size}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (!quiz) "拖一拖滑块：方块阵分成两块，分别算，再合起来。" else say, mood = if (quiz) Mood.THINK else Mood.HAPPY, size = 52.dp,
                onTapXiaomo = { a.speaker.say(say) })
            val q = qs.getOrNull(qi)
            val pa = if (quiz) q?.a ?: av else av; val pb = if (quiz) q?.b ?: bv else bv
            AreaPic(pa, pb, showNum = !quiz || step > 1, modifier = Modifier.background(Color.White, RoundedCornerShape(18.dp)).padding(vertical = 6.dp))
            if (!quiz) {
                Text("两位数：$av", style = MaterialTheme.typography.titleMedium); Slider(x, { x = it }, valueRange = 11f..39f, steps = 27)
                Text("乘几：$bv", style = MaterialTheme.typography.titleMedium); Slider(y, { y = it }, valueRange = 2f..9f, steps = 6)
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    ColumnSteps(av, bv)
                    Text(say, Modifier.weight(1f).press { a.speaker.say(say) }, style = MaterialTheme.typography.bodyLarge, color = X.text)
                }
                BigButton("我看懂了，考一考 →", Modifier.fillMaxWidth(), color = X.coral) { a.speaker.stop(); quiz = true }
            } else if (q != null) {
                val right = listOf((q.a % 10) * q.b, (q.a - q.a % 10) * q.b, q.a * q.b)[step]
                val opts = remember(game, qi, step) { (listOf(right, right + 10, if (right > 10) right - 10 else right + 1).distinct() + (right + q.b)).distinct().take(3).shuffled() }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    opts.forEach { v ->
                        val bad = v in wrong
                        Box(Modifier.weight(1f).heightIn(min = 64.dp).press(enabled = !bad) {
                            if (v == right) { Sfx.play("ding", .6f); if (step < 2) step++ else { qi++; if (qi >= qs.size) Sfx.play("win", .7f) } }
                            else { miss++; wrong += v; Sfx.play("buzz", .5f) }
                        }.background(if (bad) X.peach else Color.White, RoundedCornerShape(18.dp)).border(2.dp, X.line, RoundedCornerShape(18.dp)), contentAlignment = Alignment.Center) {
                            Text("$v", fontSize = 28.sp, fontWeight = FontWeight.SemiBold, color = X.text)
                        }
                    }
                }
                SoftButton("回去再拖一拖", Modifier.fillMaxWidth()) { quiz = false }
            }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "会拆开算啦！", "两位数乘一位数：拆成整十数和几个一，分别乘，再合起来。竖式就是把这两步写得更简单。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
