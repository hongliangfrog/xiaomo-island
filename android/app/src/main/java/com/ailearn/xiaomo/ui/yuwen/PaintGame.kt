package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.Confetti
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

/* 画布坐标和网页版的 SVG 一样：900 × 430。 */
private const val PW = 900f
private const val PH = 430f
private val UNPAINTED = Color(0xFFE8E3D6)
private val EDGE = Color(0xFFC9C2B3)
private val GINKGO = listOf(Triple(137f, 150f, 70f), Triple(95f, 185f, 48f), Triple(180f, 185f, 50f), Triple(137f, 105f, 46f))
private val MAPLE = listOf(Triple(338f, 150f, 62f), Triple(300f, 190f, 40f), Triple(378f, 190f, 40f))
private val FRUITS = listOf(520f to 140f, 555f to 120f, 600f to 135f, 630f to 170f, 540f to 185f, 585f to 175f, 505f to 172f, 612f to 105f)
private val FLOWERS = listOf(720f to 330f, 780f to 300f, 840f to 335f, 760f to 370f, 690f to 375f)

/** 点在画上的哪个东西：返回 (目标, 第几朵菊花)。 */
private fun hitPaint(x: Float, y: Float): Pair<String, Int>? {
    FLOWERS.forEachIndexed { i, (fx, fy) -> if (hypot(x - fx, y - fy) < 40f) return "flower" to i }
    if (x in 45f..232f && y in 55f..215f) return "ginkgo" to 0
    if (x in 255f..425f && y in 82f..235f) return "maple" to 0
    if (((x - 569f) / 100f).let { it * it } + ((y - 160f) / 78f).let { it * it } <= 1f) return "fruit" to 0
    if (y > 318f) return "field" to 0
    return null
}

private fun fan(x: Float, y: Float, r: Float) = Path().apply {
    // 银杏叶：一个扇形（和网页版的 path 一样）
    moveTo(x, y + r * .2f); lineTo(x - r, y - r * .3f)
    arcTo(androidx.compose.ui.geometry.Rect(x - r, y - r * .3f - r, x + r, y - r * .3f + r), 180f, 180f, false)
    close()
}

private fun star(x: Float, y: Float, r: Float) = Path().apply {
    for (i in 0 until 10) {
        val a = PI * 2 * i / 10 - PI / 2; val rr = if (i % 2 == 1) r * .55f else r
        val px = x + rr * cos(a).toFloat(); val py = y + rr * sin(a).toFloat()
        if (i == 0) moveTo(px, py) else lineTo(px, py)
    }
    close()
}

private fun DrawScope.fillAndEdge(p: Path, c: Color?) {
    drawPath(p, c ?: UNPAINTED)
    if (c == null) drawPath(p, EDGE, style = Stroke(2f))
}

/** 画出秋天的画：fill 是每个目标涂上的颜色（菊花按朵："flower0"…）。rain 是雨丝的位置。 */
private fun DrawScope.drawAutumn(fill: Map<String, Color>, rain: List<Offset>) {
    drawRect(Color(0xFFEEF5FA), size = Size(PW, PH))
    drawPath(Path().apply { moveTo(0f, 300f); quadraticTo(220f, 250f, 450f, 290f); quadraticTo(680f, 330f, 900f, 280f); lineTo(900f, PH); lineTo(0f, PH); close() }, Color(0xFFD9D4C7))
    // 田野
    val f = fill["field"]
    fillAndEdge(Path().apply { moveTo(0f, 330f); quadraticTo(200f, 300f, 420f, 330f); quadraticTo(640f, 360f, 900f, 320f); lineTo(900f, PH); lineTo(0f, PH); close() }, f)
    drawPath(Path().apply { moveTo(0f, 370f); quadraticTo(260f, 345f, 520f, 372f); quadraticTo(780f, 399f, 900f, 362f); lineTo(900f, PH); lineTo(0f, PH); close() },
        (f ?: UNPAINTED).copy(alpha = .75f))
    // 银杏树
    drawRoundRect(Color(0xFF8A6142), Offset(128f, 190f), Size(18f, 120f), androidx.compose.ui.geometry.CornerRadius(6f))
    GINKGO.forEach { (x, y, r) -> fillAndEdge(fan(x, y, r), fill["ginkgo"]) }
    // 枫树
    drawRoundRect(Color(0xFF7A4F33), Offset(330f, 200f), Size(16f, 110f), androidx.compose.ui.geometry.CornerRadius(6f))
    MAPLE.forEach { (x, y, r) -> fillAndEdge(star(x, y, r), fill["maple"]) }
    // 果树
    drawRoundRect(Color(0xFF7A4F33), Offset(560f, 190f), Size(18f, 120f), androidx.compose.ui.geometry.CornerRadius(6f))
    drawOval(Color(0xFF7DA35A), Offset(569f - 95f, 160f - 70f), Size(190f, 140f))
    FRUITS.forEach { (x, y) ->
        drawCircle(fill["fruit"] ?: UNPAINTED, 15f, Offset(x, y))
        if (fill["fruit"] == null) drawCircle(EDGE, 15f, Offset(x, y), style = Stroke(2f)) else drawCircle(Color(0x55FFFFFF), 5f, Offset(x - 5f, y - 5f))
    }
    // 菊花：一朵一朵涂
    FLOWERS.forEachIndexed { i, (x, y) ->
        drawLine(Color(0xFF5C9E3F), Offset(x, y), Offset(x, y + 60f), 5f, StrokeCap.Round)
        val c = fill["flower$i"]
        for (j in 0 until 12) rotate(j * 30f, Offset(x, y)) {
            drawOval(c ?: UNPAINTED, Offset(x - 7f, y - 40f), Size(14f, 40f))
            drawOval(if (c == null) EDGE else Color(0x33000000), Offset(x - 7f, y - 40f), Size(14f, 40f), style = Stroke(1.5f))
        }
        drawCircle(Color(0xFFE5A52B), 9f, Offset(x, y))
    }
    // 秋雨
    rain.forEach { drawLine(Color(0x8C9FB7C8), it, it + Offset(-6f, 16f), 2f) }
}

/**
 * 秋雨的颜料盒（第 6 课《秋天的雨》，网页版 paintGame）：选一种颜色，再点画上的东西。
 * 涂对了读课文里那一句（"它把黄色给了银杏树……"）；五样都涂上，秋天就五彩缤纷了。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PaintGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    var game by remember { mutableIntStateOf(0) }
    var color by remember(game) { mutableStateOf<String?>(null) }
    val fill = remember(game) { mutableStateMapOf<String, Color>() }
    val filled = remember(game) { mutableStateMapOf<String, Boolean>() }
    var miss by remember(game) { mutableIntStateOf(0) }
    var narr by remember(game) { mutableStateOf("秋天的雨，有一盒五彩缤纷的颜料……先选一种颜色，再点画上的东西。") }
    var result by remember(game) { mutableStateOf(false) }
    var party by remember { mutableIntStateOf(0) }
    val shake = remember { Animatable(0f) }
    val rain = remember { val r = Random(6); List(26) { Offset(r.nextFloat() * PW, r.nextFloat() * 260f) } }
    val done = filled.size == PAINT.size
    ProvideAsk(remember(done) {
        Asks.unit("秋雨的颜料盒", "三年级语文第 6 课《秋天的雨》：秋天的雨把颜色分给了银杏树（黄色）、枫树（红色）、田野（金黄色）、果树（橙红色）、菊花（紫红、淡黄、雪白）。" +
            "孩子在给画涂颜色，体会课文怎样把颜色写得生动（把颜色“给”了谁、像什么）。", listOf("课文是怎么写颜色的？", "“五彩缤纷”是什么意思？", "我还能把颜色分给谁？"))
    })
    fun tap(x: Float, y: Float) {
        if (result) return
        val (k, i) = hitPaint(x, y) ?: return
        val t = PAINT.first { it.k == k }
        val c = color ?: run { narr = "先在上面选一种颜色。"; Sfx.play("click", 0.3f); return }
        if (c !in t.cols) {
            miss++; Sfx.play("buzz", 0.4f)
            narr = "${c}不是给${t.name}的。想一想课文里怎么说？"
            scope.launch { shake.snapTo(0f); for (v in listOf(12f, -9f, 6f, -3f, 0f)) shake.animateTo(v, tween(50)) }
            return
        }
        Sfx.play("ding", 0.6f)
        fill[if (k == "flower") "flower$i" else k] = hex(PAINT_COLORS.getValue(c))
        if (filled[k] != true) {
            filled[k] = true
            narr = "「" + saySentence(a.speaker, l, t.key) + "」"
            if (filled.size == PAINT.size) { party++; narr = "五彩缤纷！秋天的雨把颜色分给了这么多朋友。" }
        } else if (k == "flower") narr = "菊花仙子得到的颜色就更多了：紫红的、淡黄的、雪白的……"
    }

    GameShell("🎨 秋雨的颜料盒", skyBg(Color(0xFFFFF1DC), Color(0xFFF5F9FF)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${filled.size}/${PAINT.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            // 颜料盒
            FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                PAINT_COLORS.forEach { (n, h) ->
                    val on = color == n
                    Column(Modifier.press { color = n; Sfx.play("click", 0.4f) }.background(if (on) X.sunBg else Color.White, RoundedCornerShape(16.dp))
                        .border(if (on) 3.dp else 1.dp, if (on) X.sun else X.line, RoundedCornerShape(16.dp)).padding(horizontal = 8.dp, vertical = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(Modifier.size(30.dp).background(hex(h), CircleShape).border(1.dp, Color(0x33000000), CircleShape))
                        Text(n, fontFamily = Kai, fontSize = 15.sp, color = X.text)
                    }
                }
            }
            Box(Modifier.fillMaxWidth().aspectRatio(PW / PH).offset { IntOffset(shake.value.roundToInt(), 0) }.clip(RoundedCornerShape(20.dp))
                .pointerInput(game) { detectTapGestures { p -> val s = size.width / PW; tap(p.x / s, p.y / s) } }) {
                Canvas(Modifier.fillMaxSize()) { val s = size.width / PW; withTransform({ scale(s, s, Offset.Zero) }) { drawAutumn(fill, rain) } }
                if (party > 0) Confetti(Modifier.fillMaxSize(), key = party, count = 60)
            }
            Narr(narr) { if (narr.startsWith("「")) a.speaker.say(narr.trim('「', '」')) }
            if (done) DoneBlock("全部涂好了！" + if (miss == 0) "一次都没涂错。" else "",
                "照样子说一说：秋天的雨还会把颜色分给谁？“它把____给了____，____。”比如：它把红色给了苹果，苹果像一盏盏小灯笼。", "✏️",
                onSay = { a.speaker.say(it) }) { result = true }
            Box(Modifier.heightIn(min = 20.dp))
        }
        if (result) GameResult(starsByMiss(miss, PAINT.size), "秋天的小画家！", "涂错 $miss 次", onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, PAINT.size)) })
    }
}
