package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.AskMode
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.FracText
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.min
import kotlin.math.sin
import kotlin.random.Random

/*
 * 数学动手小游戏：角的张口（线和角）、分数披萨（分数的初步认识）、曹冲称象（综合与实践）。
 * 都是"先动手、再说道理"：孩子自己拖、切、搬，小墨只在做完后点破规律。
 */

/** 选项块：state 0 普通，1 对（绿），-1 选错（暖橙）。 */
@Composable
private fun OptBox(state: Int, modifier: Modifier, onClick: () -> Unit, content: @Composable () -> Unit) {
    Box(modifier.heightIn(min = 64.dp).press(onClick = onClick)
        .background(when (state) { 1 -> X.mintBg; -1 -> X.peach; else -> Color.White }, RoundedCornerShape(18.dp))
        .border(2.dp, if (state == 1) X.mint else X.line, RoundedCornerShape(18.dp)).padding(8.dp), contentAlignment = Alignment.Center) { content() }
}

/** 以 c 为中心写一行字。 */
private fun DrawScope.label(tm: TextMeasurer, s: String, c: Offset, style: TextStyle) {
    val l = tm.measure(s, style)
    drawText(l, topLeft = Offset(c.x - l.size.width / 2f, c.y - l.size.height / 2f))
}

/** 角的方向（度，从向右的边逆时针量）换成屏幕上的位移。 */
private fun ang(deg: Float, len: Float): Offset {
    val t = Math.toRadians(deg.toDouble())
    return Offset((cos(t) * len).toFloat(), -(sin(t) * len).toFloat())
}

/** 给朗读用：把 "3/4" 读成 "4分之3"。 */
private fun fracSpeech(s: String) = Regex("(\\d+)/(\\d+)").replace(s) { "${it.groupValues[2]}分之${it.groupValues[1]}" }

// ======================= 角的张口（第五单元 线和角） =======================

private enum class AT { RIGHT, ACUTE, OBTUSE, MATCH, SAME }

/** ref：MATCH 的样子角、SAME 左边（边长）的角；other：SAME 右边（边短）的角。度数只在程序里用，不给孩子看。 */
private data class AngleRound(val t: AT, val ref: Float = 0f, val other: Float = 0f)

private fun angleRounds(r: Random): List<AngleRound> {
    val kinds = listOf(AT.RIGHT, AT.ACUTE, AT.OBTUSE).shuffled(r).map { AngleRound(it) }
    val ref = listOf(35f, 45f, 55f, 120f, 130f, 140f).random(r)
    val left = listOf(40f, 50f, 60f).random(r)
    // 三次里有一次：边短的那个角张口反而更大（专治"边长的角大"）
    val right = if (r.nextInt(3) == 0) left + 25f else left
    return kinds + AngleRound(AT.MATCH, ref) + AngleRound(AT.SAME, left, right)
}

private fun startDeg(r: AngleRound?) = when (r?.t) {
    AT.ACUTE -> 135f
    AT.MATCH -> if ((r?.ref ?: 0f) < 90f) 125f else 50f
    else -> 45f
}

private fun kindOf(d: Float) = when { d == 90f -> "直角"; d < 90f -> "锐角"; else -> "钝角" }

private fun angleIntro(t: AT) = when (t) {
    AT.RIGHT -> "拖动红点，做一个直角。"
    AT.ACUTE -> "做一个锐角：比直角小的角。"
    AT.OBTUSE -> "做一个钝角：比直角大的角。"
    AT.MATCH -> "照着样子角，做一个一样大的角。"
    AT.SAME -> "这两个角，哪个大？"
}

/** 顶点在下面中间；返回顶点和边最长能画多长。 */
private fun angleGeo(w: Float, h: Float) = Offset(w * 0.5f, h * 0.84f) to min(w * 0.44f, h * 0.74f)

private val ANG_INK = Color(0xFF3442A8)
private val ANG_REF = Color(0xFF8E6CF0)
private val SQUARE = Color(0xFF3FA9F5)

/** 画一个角：一条边向右，另一条边在 deg 方向。deg 正好 90 时画直角标记。 */
private fun DrawScope.drawAngle(v: Offset, len1: Float, len2: Float, deg: Float, color: Color, width: Float, arc: Color? = null, dashed: Boolean = false) {
    val fx = if (dashed) PathEffect.dashPathEffect(floatArrayOf(width * 2.4f, width * 1.6f)) else null
    drawLine(color, v, v + Offset(len1, 0f), strokeWidth = width, cap = StrokeCap.Round, pathEffect = fx)
    drawLine(color, v, v + ang(deg, len2), strokeWidth = width, cap = StrokeCap.Round, pathEffect = fx)
    if (arc != null) {
        val ar = min(len1, len2) * 0.3f
        if (deg == 90f) {
            val s = ar * 0.7f
            drawPath(Path().apply { moveTo(v.x + s, v.y); lineTo(v.x + s, v.y - s); lineTo(v.x, v.y - s) }, arc, style = Stroke(width * 0.6f))
        } else drawArc(arc, -deg, deg, false, Offset(v.x - ar, v.y - ar), Size(ar * 2, ar * 2), style = Stroke(width * 0.7f))
    }
    drawCircle(color, width * 1.2f, v)
}

private fun angleAsk(r: AngleRound, solved: Boolean): AskCtx {
    val task = when (r.t) {
        AT.RIGHT -> "拖动一条边，做一个直角"
        AT.ACUTE -> "做一个锐角"
        AT.OBTUSE -> "做一个钝角"
        AT.MATCH -> "照着一个边很短的样子角（${if (r.ref < 90f) "比直角小" else "比直角大"}），做一个一样大的角，可以把样子角叠上去比"
        AT.SAME -> "比较两个角：左边的角边很长，右边的角边很短，问哪个大" +
            if (!solved) "" else if (r.ref == r.other) "。答案：一样大（张口相同）" else "。答案：右边的大（右边张口更大，边短不影响）"
    }
    val facts = "数学三年级上册（人教版 2024）第五单元「线和角」。角有一个顶点和两条边；角的大小看两条边张开得多大（张口），和边画得长短没有关系。" +
        "比直角小的角是锐角，比直角大的角是钝角，可以用三角尺上的直角去比一比。三年级还没有学量角器和度数，讲的时候不要用度数。\n" +
        "孩子在玩「角的张口」：手指拖动一条边做角。这一关：$task。" +
        if (solved) "孩子已经做对了。" else "孩子还在做，不要直接说答案，用提问和三角尺比一比的办法引导。"
    return AskCtx("角的张口", facts, if (solved) "做对啦！想知道生活里哪里藏着这些角吗？" else "做角的时候卡住了吗？说说你是怎么想的。",
        listOf("怎么知道是不是直角？", "锐角和钝角怎么分？", "边越长，角越大吗？", "生活里哪里有直角？"),
        if (solved) AskMode.DONE else AskMode.OPEN,
        offline = listOf("拿三角尺的直角去比：一样大是直角，比它小是锐角，比它大是钝角。", "角的大小只看张口，边画长画短都不变。"))
}

/**
 * 角的张口：拖动一条边做出直角、锐角、钝角（可以拿三角尺的直角来比）；照样子做一个一样大的角（叠上去比）；
 * 最后比一比"边长的角是不是更大"。不用度数。
 */
@Composable
fun AngleGame(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val tm = rememberTextMeasurer()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { angleRounds(Random(System.nanoTime())) }
    var ri by remember(game) { mutableIntStateOf(0) }
    var firstOk by remember(game) { mutableIntStateOf(0) }
    var done by remember(game) { mutableStateOf(false) }
    val r = rounds.getOrNull(ri)
    var deg by remember(ri, game) { mutableFloatStateOf(startDeg(r)) }
    var lenK by remember(ri, game) { mutableFloatStateOf(0.72f) }
    var tries by remember(ri, game) { mutableIntStateOf(0) }
    var solved by remember(ri, game) { mutableStateOf(false) }
    var square by remember(ri, game) { mutableStateOf(false) }
    var overlay by remember(ri, game) { mutableStateOf(false) }
    var picked by remember(ri, game) { mutableStateOf<Int?>(null) }
    val slide = remember(ri, game) { Animatable(0f) }
    var msg by remember(ri, game) { mutableStateOf(if (ri == 0) "👆 拖红点转动这条边；拖远一点，边就变长。" else "") }
    LaunchedEffect(ri, game) { if (r != null && !done) { delay(300); a.speaker.say(angleIntro(r.t)) } }
    r?.let { rr -> ProvideAsk(remember(ri, game, solved) { angleAsk(rr, solved) }) }

    fun aim(p: Offset, w: Float, h: Float) {
        val rr = r ?: return
        if (solved || rr.t == AT.SAME) return
        val (v, maxLen) = angleGeo(w, h)
        val dx = p.x - v.x; val dy = v.y - p.y
        var d = Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat()
        if (d < 0f) d = if (d < -90f) 175f else 5f
        deg = d.coerceIn(5f, 175f)
        lenK = (hypot(dx, dy) / maxLen).coerceIn(0.3f, 1f)
    }
    // 离直角很近就吸过去（手指很难正好停在直角上）
    fun snap() { if (deg != 90f && abs(deg - 90f) < 4f) { deg = 90f; Sfx.play("click", 0.5f) } }

    fun check() {
        val rr = r ?: return
        if (solved || rr.t == AT.SAME) return
        val ok = when (rr.t) {
            AT.RIGHT -> deg == 90f
            AT.ACUTE -> deg in 8f..84f
            AT.OBTUSE -> deg in 96f..175f
            else -> abs(deg - rr.ref) <= 5f
        }
        if (tries == 0) a.learner.recordSkill(if (rr.t == AT.MATCH) "g_size" else "g_kind", ok)
        if (ok) {
            if (tries == 0) firstOk++
            solved = true; Sfx.play("ding", 0.7f)
            msg = when (rr.t) {
                AT.RIGHT -> "对！和三角尺的直角正好重合，这就是直角。"
                AT.ACUTE -> "对！这个角比直角小，是锐角。"
                AT.OBTUSE -> "对！这个角比直角大，是钝角。"
                else -> "一样大！边的长短不一样，可是张口一样——角的大小看张口。"
            }
            if (rr.t == AT.MATCH) { deg = rr.ref; overlay = true } else square = true
        } else {
            tries++; Sfx.play("buzz", 0.4f)
            val near = deg != 90f && deg > 84f && deg < 96f
            msg = when (rr.t) {
                AT.RIGHT -> if (deg < 90f) "这是锐角，比直角小。拿三角尺比一比，再张开一点。" else "这是钝角，比直角大了。拿三角尺比一比，往回收一点。"
                AT.ACUTE -> if (near) "这个角和直角差不多大了。锐角比直角小，张口再小一点。" else "这是${kindOf(deg)}。锐角要比直角小，张口再小一点。"
                AT.OBTUSE -> if (near) "这个角和直角差不多大了。钝角比直角大，再张开一点。" else "这是${kindOf(deg)}。钝角要比直角大，再张开一点。"
                else -> if (deg > rr.ref) "叠在一起看：你的角张口大了一点，往回收一收。" else "叠在一起看：你的角张口小了一点，再张开一点。"
            }
            if (rr.t == AT.MATCH) overlay = true else square = true
        }
        a.speaker.say(msg)
    }

    /** SAME 关：0 左边的大，1 右边的大，2 一样大。选完把右边的角移过去叠在左边的角上。 */
    fun pickSame(i: Int) {
        val rr = r ?: return
        if (solved) return
        val ans = if (rr.ref == rr.other) 2 else 1
        picked = i
        val ok = i == ans
        if (tries == 0) a.learner.recordSkill("g_size", ok)
        if (ok) { if (tries == 0) firstOk++; solved = true; Sfx.play("ding", 0.7f) } else { tries++; Sfx.play("buzz", 0.4f) }
        msg = if (ans == 2) (if (ok) "对！叠在一起看，张口一模一样，只是边短。角的大小和边的长短没关系。" else "把右边的角移过去叠一叠：张口一模一样！边长边短不影响角的大小。")
        else (if (ok) "对！叠在一起看，右边的角张口更大。别被长长的边骗了。" else "叠在一起看：右边的角张口更大。边长的那个不一定大，要看张口。")
        scope.launch { slide.snapTo(0f); slide.animateTo(1f, tween(900)) }
        a.speaker.say(msg)
    }

    GameShell("角的张口", skyBg(Color(0xFFEDE7FF), Color(0xFFFFF6EA)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(ri + 1).coerceAtMost(rounds.size)}/${rounds.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (r != null && !done) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(angleIntro(r.t), style = MaterialTheme.typography.titleLarge, color = X.text)
            if (r.t == AT.MATCH) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Canvas(Modifier.size(120.dp, 78.dp).background(X.lavender, RoundedCornerShape(16.dp))) {
                    val v = Offset(size.width * 0.5f, size.height * 0.86f); val l = min(size.width * 0.4f, size.height * 0.72f)
                    drawAngle(v, l, l, r.ref, ANG_REF, 3.dp.toPx(), arc = ANG_REF.copy(alpha = .6f))
                }
                Text("样子角的边很短。\n你的角边长一些，张口要和它一样大。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
            }
            Box(Modifier.fillMaxWidth().height(290.dp).clip(RoundedCornerShape(24.dp)).background(Color.White)
                .pointerInput(ri, game) {
                    detectDragGestures(onDragStart = { aim(it, size.width.toFloat(), size.height.toFloat()) }, onDragEnd = { snap() }) { ch, _ ->
                        ch.consume(); aim(ch.position, size.width.toFloat(), size.height.toFloat())
                    }
                }
                .pointerInput(ri, game) { detectTapGestures { aim(it, size.width.toFloat(), size.height.toFloat()); snap() } }) {
                Canvas(Modifier.fillMaxSize()) {
                    val w = size.width; val h = size.height
                    val small = TextStyle(fontSize = 12.sp, color = X.text2)
                    if (r.t == AT.SAME) {
                        val vl = Offset(w * 0.07f, h * 0.84f); val vr0 = Offset(w * 0.6f, h * 0.84f)
                        val ll = w * 0.42f; val lr = w * 0.2f
                        val vr = Offset(vr0.x + (vl.x - vr0.x) * slide.value, vr0.y)
                        drawAngle(vl, ll, ll, r.ref, ANG_INK, 3.dp.toPx(), arc = ANG_INK.copy(alpha = .5f))
                        drawAngle(vr, lr, lr, r.other, X.coral, 3.dp.toPx(), arc = X.coral.copy(alpha = .7f))
                        if (slide.value < 0.05f) {
                            label(tm, "左边的角", vl + Offset(ll * 0.5f, 18.dp.toPx()), small)
                            label(tm, "右边的角", vr + Offset(lr * 0.5f, 18.dp.toPx()), small)
                        }
                        return@Canvas
                    }
                    val (v, maxLen) = angleGeo(w, h)
                    if (square) {
                        val a1 = maxLen * 0.62f; val b1 = maxLen * 0.5f; val s = 14.dp.toPx()
                        val tri = Path().apply { moveTo(v.x, v.y); lineTo(v.x + a1, v.y); lineTo(v.x, v.y - b1); close() }
                        drawPath(tri, SQUARE.copy(alpha = .2f)); drawPath(tri, SQUARE, style = Stroke(2.dp.toPx()))
                        drawPath(Path().apply { moveTo(v.x + s, v.y); lineTo(v.x + s, v.y - s); lineTo(v.x, v.y - s) }, SQUARE, style = Stroke(2.dp.toPx()))
                        label(tm, "三角尺", Offset(v.x + a1 * 0.32f, v.y - b1 * 0.28f), TextStyle(fontSize = 12.sp, color = Color(0xFF2F8BD8)))
                    }
                    if (overlay && r.t == AT.MATCH) drawAngle(v, maxLen, maxLen, r.ref, ANG_REF.copy(alpha = .85f), 3.dp.toPx(), dashed = true)
                    val l2 = maxLen * lenK
                    drawAngle(v, maxLen * 0.8f, l2, deg, ANG_INK, 3.5.dp.toPx(), arc = if (solved) X.mint else ANG_INK.copy(alpha = .4f))
                    // 认一认角的各部分
                    label(tm, "顶点", v + Offset(0f, 16.dp.toPx()), small)
                    label(tm, "边", v + Offset(maxLen * 0.6f, 14.dp.toPx()), small)
                    val t = Math.toRadians(deg.toDouble())
                    val n = Offset(-sin(t).toFloat(), -cos(t).toFloat()) * 14.dp.toPx()
                    label(tm, "边", v + ang(deg, l2 * 0.6f) + n, small)
                    if (!solved) {
                        val tip = v + ang(deg, l2)
                        drawCircle(X.coral.copy(alpha = .22f), 24.dp.toPx(), tip)
                        drawCircle(X.coral, 13.dp.toPx(), tip)
                        drawCircle(Color.White, 5.dp.toPx(), tip)
                    }
                }
            }
            if (r.t == AT.SAME) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val ans = if (r.ref == r.other) 2 else 1
                listOf("左边的大", "右边的大", "一样大").forEachIndexed { i, t ->
                    val st = when { solved && i == ans -> 1; picked == i && i != ans -> -1; else -> 0 }
                    OptBox(st, Modifier.weight(1f), { pickSame(i) }) { Text(t, style = MaterialTheme.typography.titleMedium, color = X.text, textAlign = TextAlign.Center) }
                }
            } else if (!solved) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                if (r.t == AT.MATCH) SoftButton(if (overlay) "收起样子角" else "叠上去比一比", Modifier.weight(1f)) { overlay = !overlay }
                else SoftButton(if (square) "收起三角尺" else "📐 拿三角尺比", Modifier.weight(1f)) { square = !square }
                BigButton("做好了", Modifier.weight(1f), color = X.mint, height = 54.dp) { check() }
            }
            if (msg.isNotBlank()) Text(msg, style = MaterialTheme.typography.titleMedium, color = if (solved) X.mint else X.text2)
            if (solved) BigButton(if (ri + 1 < rounds.size) "下一关 →" else "完成 →", Modifier.fillMaxWidth(), color = X.mint) {
                if (ri + 1 >= rounds.size) done = true else ri++
            }
        }
        if (done) GameResult(starsOf(firstOk, rounds.size), "角的小专家！", "一次就做对 $firstOk / ${rounds.size} 关",
            onAgain = { game++ }, onDone = { onFinish(starsOf(firstOk, rounds.size)) })
    }
}

// ======================= 分数披萨（第六单元 分数的初步认识） =======================

private sealed interface Pz
/** 做一个 num/den 的披萨：先平均切，再放料。 */
private data class PzMake(val num: Int, val den: Int) : Pz
/** 切成 4 块（可能不一样大），问放了料的一块是不是 1/4。 */
private data class PzFair(val sweeps: List<Float>, val equal: Boolean) : Pz
/** 比大小：a、b 是（分子, 分母）。 */
private data class PzCmp(val a: Pair<Int, Int>, val b: Pair<Int, Int>) : Pz {
    /** 0：a 大，1：b 大。分母相同比分子；分子都是 1 时分母小的大。 */
    val ans: Int get() = if (a.second == b.second) (if (a.first > b.first) 0 else 1) else (if (a.second < b.second) 0 else 1)
}

private val DENS = listOf(2, 3, 4, 5, 6, 8)

private fun pizzaRounds(r: Random): List<Pz> {
    val unit = PzMake(1, listOf(3, 4, 5, 6, 8).random(r))
    val parts = listOf(2 to 3, 3 to 4, 2 to 5, 3 to 5, 4 to 5, 5 to 6, 3 to 8, 5 to 8, 7 to 8).shuffled(r).take(2).map { PzMake(it.first, it.second) }
    val equal = r.nextInt(3) == 0
    val fair = PzFair(if (equal) List(4) { 90f } else listOf(listOf(130f, 70f, 90f, 70f), listOf(60f, 120f, 80f, 100f), listOf(115f, 85f, 60f, 100f)).random(r), equal)
    val (x, y) = DENS.shuffled(r).take(2).sorted()
    val d = listOf(5, 6, 8).random(r)
    val (p, q) = (1 until d).shuffled(r).take(2)
    val pair = if (r.nextBoolean()) (1 to x) to (1 to y) else (p to d) to (q to d)
    val cmp = if (r.nextBoolean()) PzCmp(pair.first, pair.second) else PzCmp(pair.second, pair.first)
    return listOf(unit, parts[0], fair, parts[1], cmp)
}

private fun pizzaSay(r: Pz) = fracSpeech(when (r) {
    is PzMake -> "做一个 ${r.num}/${r.den} 的披萨。先平均切，再放料。"
    is PzFair -> "放了料的这一块，是整个披萨的 1/4 吗？"
    is PzCmp -> "${r.a.first}/${r.a.second} 和 ${r.b.first}/${r.b.second}，哪个大？"
})

private fun pizzaAsk(r: Pz, solved: Boolean): AskCtx {
    val task = when (r) {
        is PzMake -> "用披萨做出 ${r.num}/${r.den}：先选把披萨平均切成几份，再点几块放上料"
        is PzFair -> "看一个切成 4 块的披萨，判断放了料的那一块是不是整个披萨的 1/4" +
            if (!solved) "" else if (r.equal) "（这次 4 块一样大，是 1/4）" else "（这次 4 块大小不一样，没有平均分，所以不是 1/4）"
        is PzCmp -> "两个一样大的披萨，比较 ${r.a.first}/${r.a.second} 和 ${r.b.first}/${r.b.second} 哪个大" +
            if (!solved) "" else "（答案：${if (r.ans == 0) "${r.a.first}/${r.a.second}" else "${r.b.first}/${r.b.second}"} 大）"
    }
    val facts = "数学三年级上册（人教版 2024）第六单元「分数的初步认识」。把一个东西平均分成几份，每份是它的几分之一；分母表示平均分成几份，分子表示取了几份。" +
        "只有平均分，才能用分数表示。同样大的东西，分的份数越多，每份越小。\n孩子在玩「分数披萨」，这一关：$task。" +
        if (solved) "孩子已经做对了。" else "孩子还在做，不要直接说答案，用提问引导。"
    return AskCtx("分数披萨", facts, if (solved) "做对啦！想聊聊生活里的分数吗？" else "哪里不明白？先说说你是怎么想的。",
        listOf("分子和分母是什么意思？", "为什么一定要平均分？", "给我一点提示", "生活里哪里用得到分数？"),
        if (solved) AskMode.DONE else AskMode.OPEN,
        offline = listOf("分母是平均分成几份，分子是取了几份。", "先看是不是平均分，再数一数取了几份。"))
}

private val CRUST = Color(0xFFD9964B)
private val CRUST_D = Color(0xFFB8732F)
private val SAUCE = Color(0xFFE2563B)
private val CHEESE = Color(0xFFFFEDB8)
private val CHEESE_ON = Color(0xFFFFC94A)
private val PEPPERONI = Color(0xFFC0392B)
private val BASIL = Color(0xFF3E9B4F)
private val PLATE = Color(0xFFE9C9A0)

/** 画披萨：sweeps 是每一块的角度（从 12 点钟方向顺时针），on 是放了料的块。sweeps 为空就是还没切。 */
private fun DrawScope.drawPizza(c: Offset, r: Float, sweeps: List<Float>, on: Set<Int>) {
    drawCircle(Color(0x22000000), r * 1.02f, c + Offset(0f, r * 0.05f))
    drawCircle(CRUST_D, r, c)
    drawCircle(CRUST, r * 0.95f, c)
    drawCircle(SAUCE, r * 0.86f, c)
    drawCircle(CHEESE, r * 0.82f, c)
    val ir = r * 0.82f
    var start = -90f
    sweeps.forEachIndexed { i, sw ->
        if (i in on) {
            drawArc(CHEESE_ON, start, sw, true, c - Offset(ir, ir), Size(ir * 2, ir * 2))
            val mid = Math.toRadians((start + sw / 2).toDouble())
            val pr = r * (if (sw < 50f) 0.075f else 0.095f)
            listOf(0.4f, 0.68f).forEach { k ->
                val p = c + Offset((cos(mid) * ir * k).toFloat(), (sin(mid) * ir * k).toFloat())
                drawCircle(PEPPERONI, pr, p)
                drawCircle(Color(0x40FFFFFF), pr * 0.4f, p - Offset(pr * 0.3f, pr * 0.3f))
            }
            val side = Math.toRadians((start + sw * 0.75f).toDouble())
            val bp = c + Offset((cos(side) * ir * 0.54f).toFloat(), (sin(side) * ir * 0.54f).toFloat())
            drawOval(BASIL, bp - Offset(pr * 0.6f, pr * 0.35f), Size(pr * 1.2f, pr * 0.7f))
        }
        start += sw
    }
    if (sweeps.size > 1) {
        var a0 = -90f
        sweeps.forEach { sw ->
            val t = Math.toRadians(a0.toDouble())
            drawLine(Color.White, c, c + Offset((cos(t) * r * 0.97f).toFloat(), (sin(t) * r * 0.97f).toFloat()), strokeWidth = r * 0.035f, cap = StrokeCap.Round)
            a0 += sw
        }
    }
}

/** 点在第几块上（点在披萨外面返回 null）。 */
private fun sliceAt(p: Offset, c: Offset, r: Float, sweeps: List<Float>): Int? {
    val d = p - c
    if (sweeps.isEmpty() || d.getDistance() > r) return null
    val ang = ((Math.toDegrees(atan2(d.y.toDouble(), d.x.toDouble())).toFloat() + 90f) % 360f + 360f) % 360f
    var acc = 0f
    sweeps.forEachIndexed { i, sw -> acc += sw; if (ang < acc) return i }
    return sweeps.lastIndex
}

/**
 * 分数披萨：自己选平均切成几份、点几块放料，做出要的分数；判断没平均分的一块是不是 1/4；两个披萨比大小。
 */
@Composable
fun PizzaGame(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { pizzaRounds(Random(System.nanoTime())) }
    var ri by remember(game) { mutableIntStateOf(0) }
    var firstOk by remember(game) { mutableIntStateOf(0) }
    var done by remember(game) { mutableStateOf(false) }
    val r = rounds.getOrNull(ri)
    var cut by remember(ri, game) { mutableIntStateOf(0) }
    val on = remember(ri, game) { mutableStateListOf<Int>() }
    var tries by remember(ri, game) { mutableIntStateOf(0) }
    var solved by remember(ri, game) { mutableStateOf(false) }
    var picked by remember(ri, game) { mutableStateOf<Int?>(null) }
    var msg by remember(ri, game) { mutableStateOf(when (r) { is PzMake -> "先选切成几份，再点几块放上料。"; is PzFair -> "仔细看看每一块的大小。"; else -> "两个披萨一样大，比一比放了料的部分。" }) }
    val bounce = remember(ri, game) { Animatable(1f) }
    LaunchedEffect(ri, game) { if (r != null && !done) { delay(300); a.speaker.say(pizzaSay(r)) } }
    r?.let { rr -> ProvideAsk(remember(ri, game, solved) { pizzaAsk(rr, solved) }) }

    fun boing() = scope.launch { bounce.snapTo(0.92f); bounce.animateTo(1f, spring(dampingRatio = 0.4f, stiffness = 400f)) }
    fun cutInto(n: Int) {
        if (solved || r !is PzMake) return
        cut = n; on.clear(); Sfx.play("whoosh", 0.6f); boing()
        msg = "切成了 $n 份。点一点，给要的那几块放上料。"
    }
    fun tapSlice(i: Int) {
        if (solved || r !is PzMake) return
        if (i in on) on.remove(i) else on.add(i)
        Sfx.play("pop", 0.5f)
    }
    fun serve() {
        val m = r as? PzMake ?: return
        if (solved || cut == 0) return
        val ok = cut == m.den && on.size == m.num
        if (tries == 0) a.learner.recordSkill(if (m.num == 1) "f_unit" else "f_part", ok)
        if (ok) {
            if (tries == 0) firstOk++
            solved = true; Sfx.play("ding", 0.7f); boing()
            msg = "对啦！平均分成 ${m.den} 份，取其中 ${m.num} 份，就是 ${m.num}/${m.den}。"
        } else {
            tries++; Sfx.play("buzz", 0.4f)
            msg = if (cut != m.den) "要做 ${m.num}/${m.den}，得把披萨平均分成 ${m.den} 份——分母 ${m.den} 说的就是平均分成几份。"
            else "切对了！分子 ${m.num} 说的是取几份，你放了 ${on.size} 份。"
        }
        a.speaker.say(fracSpeech(msg))
    }
    /** 公平吗：0 是，1 不是。 */
    fun pickFair(i: Int) {
        val f = r as? PzFair ?: return
        if (solved) return
        val ans = if (f.equal) 0 else 1
        picked = i
        val ok = i == ans
        if (tries == 0) a.learner.recordSkill("f_unit", ok)
        if (ok) { if (tries == 0) firstOk++; solved = true; Sfx.play("ding", 0.7f) } else { tries++; Sfx.play("buzz", 0.4f) }
        msg = if (f.equal) (if (ok) "对！4 块一样大，是平均分的，1 块就是 1/4。" else "再看看：4 块一样大，是平均分的，所以这一块就是 1/4。")
        else (if (ok) "对！4 块大小不一样，没有平均分，就不能说是 1/4。" else "仔细比一比：这 4 块大小不一样。没有平均分，就不能用 1/4 表示。")
        a.speaker.say(fracSpeech(msg))
    }
    fun pickCmp(i: Int) {
        val c = r as? PzCmp ?: return
        if (solved) return
        picked = i
        val ok = i == c.ans
        if (tries == 0) a.learner.recordSkill("f_cmp", ok)
        if (ok) { if (tries == 0) firstOk++; solved = true; Sfx.play("ding", 0.7f) } else { tries++; Sfx.play("buzz", 0.4f) }
        val big = if (c.ans == 0) c.a else c.b
        val small = if (c.ans == 0) c.b else c.a
        msg = (if (ok) "对！" else "看图比一比：") + if (c.a.second == c.b.second)
            "都平均分成 ${big.second} 份，${big.first} 份比 ${small.first} 份多，所以 ${big.first}/${big.second} 大。"
        else "披萨一样大，分的份数越多，每一份就越小。所以 ${big.first}/${big.second} 比 ${small.first}/${small.second} 大。"
        a.speaker.say(fracSpeech(msg))
    }

    GameShell("分数披萨", skyBg(Color(0xFFFFF0C7), Color(0xFFFFE3D3)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(ri + 1).coerceAtMost(rounds.size)}/${rounds.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (r != null && !done) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            when (r) {
                is PzMake -> Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("做一个 ", style = MaterialTheme.typography.titleLarge, color = X.text)
                    FracText("${r.num}/${r.den}", X.coral, 28)
                    Text(" 的披萨", style = MaterialTheme.typography.titleLarge, color = X.text)
                }
                is PzFair -> Column {
                    Text("放了料的这一块，", style = MaterialTheme.typography.titleLarge, color = X.text)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("是整个披萨的 ", style = MaterialTheme.typography.titleLarge, color = X.text)
                        FracText("1/4", X.coral, 24)
                        Text(" 吗？", style = MaterialTheme.typography.titleLarge, color = X.text)
                    }
                }
                is PzCmp -> Text("两个一样大的披萨，放了料的部分哪个大？", style = MaterialTheme.typography.titleLarge, color = X.text)
            }
            if (r is PzCmp) Canvas(Modifier.fillMaxWidth().height(200.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFFFFF3E0))) {
                val rad = min(size.width * 0.21f, size.height * 0.4f)
                listOf(r.a, r.b).forEachIndexed { i, (n, d) ->
                    val c = Offset(size.width * (0.25f + 0.5f * i), size.height * 0.5f)
                    drawCircle(PLATE, rad * 1.08f, c)
                    drawPizza(c, rad, List(d) { 360f / d }, (0 until n).toSet())
                }
            } else {
                val sweeps: List<Float> = when (r) { is PzMake -> if (cut == 0) emptyList() else List(cut) { 360f / cut }; is PzFair -> r.sweeps; else -> emptyList() }
                val shaded: Set<Int> = if (r is PzFair) setOf(0) else on.toSet()
                Box(Modifier.fillMaxWidth().height(270.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFFFFF3E0))
                    .pointerInput(ri, game, cut) {
                        detectTapGestures { p ->
                            val c = Offset(size.width / 2f, size.height / 2f); val rad = min(size.width, size.height) * 0.42f
                            val i = sliceAt(p, c, rad, sweeps)
                            if (i != null) { tapSlice(i) } else if (cut == 0 && r is PzMake) { msg = "先在下面选：平均切成几份？" }
                        }
                    }) {
                    Canvas(Modifier.fillMaxSize().graphicsLayer { scaleX = bounce.value; scaleY = bounce.value }) {
                        val c = Offset(size.width / 2f, size.height / 2f); val rad = min(size.width, size.height) * 0.42f
                        drawCircle(PLATE, rad * 1.1f, c)
                        drawPizza(c, rad, sweeps, shaded)
                    }
                    if (r is PzMake && cut > 0 && !solved) Text("放了 ${on.size} 块", Modifier.align(Alignment.BottomEnd).padding(12.dp),
                        style = MaterialTheme.typography.bodyMedium, color = X.text2)
                }
            }
            when (r) {
                is PzMake -> {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        Text("切成", style = MaterialTheme.typography.titleMedium, color = X.text2)
                        DENS.forEach { n ->
                            val sel = cut == n
                            Box(Modifier.weight(1f).height(48.dp).press { cutInto(n) }.background(if (sel) X.coral else Color.White, RoundedCornerShape(14.dp))
                                .border(2.dp, if (sel) X.coral else X.line, RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
                                Text("$n", style = MaterialTheme.typography.titleLarge, color = if (sel) Color.White else X.ink, fontWeight = FontWeight.Bold)
                            }
                        }
                        Text("份", style = MaterialTheme.typography.titleMedium, color = X.text2)
                    }
                    if (!solved) BigButton("🍕 上菜！", Modifier.fillMaxWidth(), color = X.coral, enabled = cut > 0) { serve() }
                }
                is PzFair -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    val ans = if (r.equal) 0 else 1
                    listOf("是", "不是").forEachIndexed { i, t ->
                        val st = when { solved && i == ans -> 1; picked == i && i != ans -> -1; else -> 0 }
                        OptBox(st, Modifier.weight(1f), { pickFair(i) }) { Text(t, style = MaterialTheme.typography.titleLarge, color = X.text) }
                    }
                }
                is PzCmp -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    listOf(r.a, r.b).forEachIndexed { i, (n, d) ->
                        val st = when { solved && i == r.ans -> 1; picked == i && i != r.ans -> -1; else -> 0 }
                        OptBox(st, Modifier.weight(1f), { pickCmp(i) }) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                FracText("$n/$d", X.text, 24)
                                Text("  大", style = MaterialTheme.typography.titleLarge, color = X.text)
                            }
                        }
                    }
                }
            }
            Text(msg, style = MaterialTheme.typography.titleMedium, color = if (solved) X.mint else X.text2)
            if (solved) BigButton(if (ri + 1 < rounds.size) "下一单 →" else "完成 →", Modifier.fillMaxWidth(), color = X.mint) {
                if (ri + 1 >= rounds.size) done = true else ri++
            }
        }
        if (done) GameResult(starsOf(firstOk, rounds.size), "披萨大厨！", "一次就做对 $firstOk / ${rounds.size} 单",
            onAgain = { game++ }, onDone = { onFinish(starsOf(firstOk, rounds.size)) })
    }
}

// ======================= 曹冲称象（综合与实践：等量替换） =======================

/** 一头大象：e 是体重（千克），tray 是岸上的石头（里面一定有几块加起来正好等于 e）。 */
private class Boat(val e: Int, val tray: List<Int>)

private val STONES = listOf(1000, 500, 300, 200, 100)
private const val MAX_LOAD = 6000f

/** 把 e 拆成几块石头，3～6 块；拆不好就从大到小拆。 */
private fun splitStones(e: Int, r: Random): List<Int> {
    repeat(20) {
        val out = mutableListOf<Int>(); var left = e
        while (left > 0) {
            val s = if (left >= 1000 && r.nextInt(3) > 0) 1000 else STONES.filter { it <= left }.random(r)
            out += s; left -= s
        }
        if (out.size in 3..6) return out
    }
    val out = mutableListOf<Int>(); var left = e
    for (s in STONES) while (left >= s) { out += s; left -= s }
    return out
}

private fun boatRounds(r: Random): List<Boat> =
    (listOf(3000) + listOf(2500, 3500, 4000, 4500).shuffled(r).take(2)).map { e ->
        Boat(e, (splitStones(e, r) + List(2 + r.nextInt(2)) { listOf(200, 300, 500, 1000).random(r) }).shuffled(r))
    }

/** "石头一共多重"的三个选项：对的，加漏一块的，多算的。 */
private fun sumOptions(e: Int, stones: List<Int>, r: Random): List<Int> {
    val wrong = listOf(e - (stones.minOrNull() ?: 100), e + 500, e - 500, e + 100, e + 1000).filter { it > 0 && it != e }.distinct().shuffled(r).take(2)
    return (wrong + e).shuffled(r)
}

private fun boatAsk(b: Boat, phase: Int, stones: List<Int>): AskCtx {
    val now = when (phase) {
        0 -> "大象还在岸上，马上要上船"
        1 -> "大象在船上，船沉下去，船身上刻了记号"
        2 -> "大象下船了，孩子正在往船上搬石头，让水面正好到记号"
        3 -> "水面正好到记号了，船上的石头是：${stones.joinToString("、") { "$it 千克" }}，孩子正在算石头一共多重"
        else -> "孩子算对了：石头一共 ${b.e} 千克，所以大象也重 ${b.e} 千克"
    }
    val facts = "数学三年级上册（人教版 2024）综合与实践「曹冲称象的故事」。曹冲让大象上船，在水面到的地方刻记号；大象下船后往船上装石头，" +
        "装到水面又到记号，石头的重量就等于大象的重量（等量的等量相等，叫等量替换）。质量单位：克、千克、吨，1 吨 = 1000 千克。\n" +
        "孩子在玩「曹冲称象」游戏，现在：$now。" + if (phase >= 4) "" else "不要直接说出石头的总重量，可以引导孩子一块一块加。"
    return AskCtx("曹冲称象", facts, "曹冲的办法妙在哪儿？有问题就问我。",
        listOf("曹冲为什么要用石头？", "为什么水面到记号就一样重？", "1 吨有多重？", "生活里还有这样的办法吗？"),
        if (phase >= 4) AskMode.DONE else AskMode.OPEN,
        offline = listOf("大象太重，秤称不了；石头可以一块一块称。让石头和大象把船压得一样深，它们就一样重。", "把船上的石头一块一块加起来，就是大象的重量。"))
}

/** 船吃水的比例：越重沉得越深。 */
private fun sink(load: Float) = 0.18f + 0.6f * (load / MAX_LOAD).coerceIn(0f, 1.2f)

/** 河、岸、船、记号、石头和大象。load：船上现在的重量（动画值）；eOn：0 大象在岸上，1 在船上。 */
private fun DrawScope.drawRiver(tm: TextMeasurer, load: Float, e: Int, mark: Float, eOn: Float, stones: List<Int>, wave: Float) {
    val w = size.width; val h = size.height
    val waterTop = h * 0.62f
    drawRect(Brush.verticalGradient(listOf(Color(0xFFCFEAFF), Color(0xFFF4FAFF))), size = Size(w, waterTop))
    drawCircle(Color(0xFFFFE08A), h * 0.07f, Offset(w * 0.86f, h * 0.14f))
    drawPath(Path().apply {
        moveTo(0f, h * 0.5f); quadraticTo(w * 0.25f, h * 0.3f, w * 0.5f, h * 0.48f); quadraticTo(w * 0.75f, h * 0.32f, w, h * 0.47f)
        lineTo(w, waterTop); lineTo(0f, waterTop); close()
    }, Color(0xFFB9DDB0))
    // 左边的岸
    drawPath(Path().apply { moveTo(0f, h * 0.5f); lineTo(w * 0.16f, h * 0.5f); quadraticTo(w * 0.24f, h * 0.56f, w * 0.22f, h); lineTo(0f, h); close() }, Color(0xFFC79A6B))
    drawRect(Color(0xFF8BD17C), Offset(0f, h * 0.48f), Size(w * 0.17f, h * 0.035f))
    // 船
    val cx = w * 0.62f; val bw = w * 0.6f; val hh = h * 0.2f
    val yTop = waterTop - hh * (1f - sink(load))
    fun halfAt(y: Float) = bw / 2 - bw * 0.14f * ((y - yTop) / hh)
    drawPath(Path().apply { moveTo(cx - bw / 2, yTop); lineTo(cx + bw / 2, yTop); lineTo(cx + bw * 0.36f, yTop + hh); lineTo(cx - bw * 0.36f, yTop + hh); close() }, Color(0xFFB0703C))
    drawRect(Color(0xFFD08A4E), Offset(cx - bw / 2, yTop), Size(bw, hh * 0.13f))
    for (k in 1..2) { val y = yTop + hh * (0.13f + 0.29f * k); drawLine(Color(0x55000000), Offset(cx - halfAt(y), y), Offset(cx + halfAt(y), y), strokeWidth = 1.dp.toPx()) }
    val my = yTop + hh * (1f - sink(e.toFloat()))
    if (mark > 0f) drawLine(X.coral.copy(alpha = mark), Offset(cx - halfAt(my) + 4f, my), Offset(cx + halfAt(my) - 4f, my), strokeWidth = 2.5.dp.toPx(),
        pathEffect = PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 4.dp.toPx())))
    // 甲板上的石头：从左往右摆，摆满一层再摆上一层
    var x = cx - bw * 0.44f; var row = 0
    stones.forEach { s ->
        val sw = w * when (s) { 1000 -> 0.12f; 500 -> 0.1f; 300 -> 0.09f; 200 -> 0.085f; else -> 0.08f }
        if (x + sw > cx + bw * 0.44f) { x = cx - bw * 0.4f; row++ }
        val sh = sw * 0.6f
        val top = yTop - sh * (row + 1) + 2f
        drawRoundRect(Color(0xFF8E98A3), Offset(x, top), Size(sw, sh), CornerRadius(sh * 0.45f))
        drawRoundRect(Color(0x33FFFFFF), Offset(x + sw * 0.12f, top + sh * 0.12f), Size(sw * 0.5f, sh * 0.3f), CornerRadius(sh * 0.2f))
        label(tm, "$s", Offset(x + sw / 2, top + sh * 0.55f), TextStyle(fontSize = 10.sp, color = Color.White, fontWeight = FontWeight.Bold))
        x += sw + 3f
    }
    // 水（半透明，盖住船在水下的部分）
    val amp = 1.2.dp.toPx()
    drawPath(Path().apply {
        moveTo(0f, waterTop)
        val n = 48
        for (i in 0..n) { val xx = w * i / n; lineTo(xx, waterTop + sin(wave + xx / w * 6f * PI.toFloat()) * amp) }
        lineTo(w, h); lineTo(0f, h); close()
    }, Brush.verticalGradient(listOf(Color(0xC87CC6F2), Color(0xEE2F7FC1)), startY = waterTop, endY = h))
    drawLine(Color(0x88FFFFFF), Offset(w * 0.3f, waterTop + h * 0.09f), Offset(w * 0.48f, waterTop + h * 0.09f), strokeWidth = 1.5.dp.toPx(), cap = StrokeCap.Round)
    drawLine(Color(0x66FFFFFF), Offset(w * 0.6f, waterTop + h * 0.2f), Offset(w * 0.86f, waterTop + h * 0.2f), strokeWidth = 1.5.dp.toPx(), cap = StrokeCap.Round)
    if (mark > 0f) label(tm, "记号", Offset(cx - halfAt(my) - 18.dp.toPx(), my), TextStyle(fontSize = 13.sp, color = X.coral.copy(alpha = mark), fontWeight = FontWeight.Bold))
    // 大象：岸上 ↔ 船上，中间跳一下
    val es = TextStyle(fontSize = 54.sp)
    val el = tm.measure("🐘", es)
    val bank = Offset(w * 0.01f, h * 0.5f - el.size.height * 0.92f)
    val deck = Offset(cx - el.size.width / 2f, yTop - el.size.height * 0.92f)
    val p = Offset(bank.x + (deck.x - bank.x) * eOn, bank.y + (deck.y - bank.y) * eOn - sin(PI.toFloat() * eOn) * h * 0.14f)
    drawText(el, topLeft = p)
}

@Composable
private fun StoneChip(kg: Int, onBoat: Boolean, onClick: () -> Unit) {
    Box(Modifier.press(onClick = onClick).background(if (onBoat) Color(0xFF6F7A86) else Color(0xFF9AA4AF), RoundedCornerShape(50))
        .padding(horizontal = 14.dp, vertical = 10.dp)) {
        Text("$kg 千克", style = MaterialTheme.typography.titleMedium, color = Color.White, fontWeight = FontWeight.Bold)
    }
}

/**
 * 曹冲称象：大象上船刻记号 → 大象下船 → 自己往船上搬石头，直到水面正好到记号 → 算石头一共多重。
 * 体会"等量替换"：石头和大象把船压得一样深，就一样重。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun BoatGame(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val tm = rememberTextMeasurer()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { boatRounds(Random(System.nanoTime())) }
    var ri by remember(game) { mutableIntStateOf(0) }
    var firstOk by remember(game) { mutableIntStateOf(0) }
    var done by remember(game) { mutableStateOf(false) }
    val b = rounds.getOrNull(ri)
    var phase by remember(ri, game) { mutableIntStateOf(0) }
    var busy by remember(ri, game) { mutableStateOf(false) }
    val onBoat = remember(ri, game) { mutableStateListOf<Int>() }
    var tries by remember(ri, game) { mutableIntStateOf(0) }
    var picked by remember(ri, game) { mutableStateOf<Int?>(null) }
    var opts by remember(ri, game) { mutableStateOf(emptyList<Int>()) }
    var msg by remember(ri, game) { mutableStateOf(if (ri == 0) "大象太重了，什么秤都称不了。曹冲说：先请大象上船。" else "又来了一头大象。先请它上船。") }
    val load = remember(ri, game) { Animatable(0f) }
    val eOn = remember(ri, game) { Animatable(0f) }
    val mark = remember(ri, game) { Animatable(0f) }
    val wave by rememberInfiniteTransition(label = "river").animateFloat(0f, 2f * PI.toFloat(), infiniteRepeatable(tween(2600, easing = LinearEasing)), label = "wave")
    val stones = onBoat.map { b?.tray?.getOrNull(it) ?: 0 }
    LaunchedEffect(ri, game) { if (b != null && !done) { delay(300); a.speaker.say(msg) } }
    b?.let { bb -> ProvideAsk(remember(ri, game, phase) { boatAsk(bb, phase, onBoat.map { bb.tray[it] }) }) }

    fun say(t: String) { msg = t; a.speaker.say(t) }
    fun board() {
        val bb = b ?: return
        if (busy || phase != 0) return
        busy = true
        scope.launch {
            Sfx.play("whoosh", 0.6f)
            eOn.animateTo(1f, tween(900))
            load.animateTo(bb.e.toFloat(), spring(dampingRatio = 0.35f, stiffness = 90f))
            mark.animateTo(1f, tween(600))
            phase = 1; busy = false
            say("船沉下去一截。水面到了哪儿，就在船身上刻一个记号。")
        }
    }
    fun leave() {
        if (busy || phase != 1) return
        busy = true
        scope.launch {
            launch { eOn.animateTo(0f, tween(900)) }
            delay(300)
            load.animateTo(0f, spring(dampingRatio = 0.4f, stiffness = 90f))
            phase = 2; busy = false
            say("大象下船，船又浮起来了。现在往船上搬石头，让水面正好到记号。")
        }
    }
    fun toggleStone(i: Int) {
        val bb = b ?: return
        if (phase != 2) return
        if (i in onBoat) { onBoat.remove(i); Sfx.play("click", 0.5f) } else { onBoat.add(i); Sfx.play("pop", 0.5f) }
        val total = onBoat.sumOf { bb.tray[it] }
        scope.launch { load.animateTo(total.toFloat(), spring(dampingRatio = 0.45f, stiffness = 120f)) }
        when {
            total == bb.e -> {
                phase = 3; opts = sumOptions(bb.e, onBoat.map { bb.tray[it] }, Random(System.nanoTime())); Sfx.play("ding", 0.7f)
                say("水面正好到记号！船上的石头和大象一样重。石头一共多重？")
            }
            total > bb.e -> { msg = "沉过记号了！点船上的一块石头，把它搬下来。"; Sfx.play("buzz", 0.35f) }
            else -> msg = "水面离记号还差一点，再搬。"
        }
    }
    fun pickSum(v: Int) {
        val bb = b ?: return
        if (phase != 3) return
        picked = v
        val ok = v == bb.e
        if (tries == 0) a.learner.recordSkill("w_swap", ok)
        if (ok) {
            if (tries == 0) firstOk++
            phase = 4; Sfx.play("ding", 0.7f)
            say("对！石头一共 ${bb.e} 千克，所以大象也重 ${bb.e} 千克" + (if (bb.e % 1000 == 0) "，也就是 ${bb.e / 1000} 吨。" else "。") +
                "这就是曹冲的办法：用石头替大象称。")
        } else {
            tries++; Sfx.play("buzz", 0.4f)
            say("再一块一块加：" + onBoat.map { bb.tray[it] }.sortedDescending().joinToString(" + ") + " = ？")
        }
    }

    GameShell("曹冲称象", skyBg(Color(0xFFDDF0FF), Color(0xFFFFF6EA)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("第 ${(ri + 1).coerceAtMost(rounds.size)}/${rounds.size} 头", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (b != null && !done) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(when (phase) { 0, 1 -> "这头大象有多重？船就是一杆大秤。"; 2 -> "搬石头上船，让水面正好到记号。"; else -> "石头和大象一样重。" },
                style = MaterialTheme.typography.titleLarge, color = X.text)
            Canvas(Modifier.fillMaxWidth().height(250.dp).clip(RoundedCornerShape(24.dp)).background(Color.White)) {
                drawRiver(tm, load.value, b.e, mark.value, eOn.value, if (phase >= 2) stones else emptyList(), wave)
            }
            Text(msg, style = MaterialTheme.typography.titleMedium, color = if (phase == 4) X.mint else X.text2)
            when (phase) {
                0 -> BigButton("🐘 请大象上船", Modifier.fillMaxWidth(), color = X.ink, enabled = !busy) { board() }
                1 -> BigButton("刻好了，大象下船", Modifier.fillMaxWidth(), color = X.ink, enabled = !busy) { leave() }
                2 -> {
                    Text("岸上的石头（点一下搬上船）", style = MaterialTheme.typography.bodyMedium, color = X.text2)
                    FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        b.tray.forEachIndexed { i, s -> if (i !in onBoat) StoneChip(s, false) { toggleStone(i) } }
                    }
                    if (onBoat.isNotEmpty()) {
                        Text("船上的石头（点一下搬下来）", style = MaterialTheme.typography.bodyMedium, color = X.text2)
                        FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            onBoat.toList().forEach { i -> StoneChip(b.tray[i], true) { toggleStone(i) } }
                        }
                    }
                }
                else -> {
                    Text("船上：" + stones.joinToString("、") { "$it 千克" }, style = MaterialTheme.typography.bodyMedium, color = X.text2)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        opts.forEach { v ->
                            val st = when { phase == 4 && v == b.e -> 1; picked == v && v != b.e -> -1; else -> 0 }
                            OptBox(st, Modifier.weight(1f), { pickSum(v) }) { Text("$v 千克", style = MaterialTheme.typography.titleMedium, color = X.text, textAlign = TextAlign.Center) }
                        }
                    }
                    if (phase == 4) BigButton(if (ri + 1 < rounds.size) "下一头大象 →" else "完成 →", Modifier.fillMaxWidth(), color = X.mint) {
                        if (ri + 1 >= rounds.size) done = true else ri++
                    }
                }
            }
        }
        if (done) GameResult(starsOf(firstOk, rounds.size), "称象小曹冲！", "一次就算对 $firstOk / ${rounds.size} 头大象",
            onAgain = { game++ }, onDone = { onFinish(starsOf(firstOk, rounds.size)) })
    }
}
