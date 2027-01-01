package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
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
import kotlinx.coroutines.launch
import kotlin.math.hypot

/* 画布坐标和网页版 COW_SVG 一样：900 × 400。 */
private const val CW = 900f
private const val CH = 400f
/* 手机上只画牛这一块（裁掉右边空草地和天空），画面大一些。 */
private const val VX = 30f
private const val VY = 70f
private const val VW = 760f
private const val VH = 290f
private val COW = Color(0xFFB97A4A)
private val COW_D = Color(0xFF7A4A2A)
/** 每一站红头停在哪儿。 */
private val BUG_AT = mapOf("mouth" to Offset(118f, 196f), "s1" to Offset(430f, 210f), "s2" to Offset(320f, 252f), "nose" to Offset(70f, 150f))

private fun inEllipse(p: Offset, c: Offset, rx: Float, ry: Float) = ((p.x - c.x) / rx).let { it * it } + ((p.y - c.y) / ry).let { it * it } <= 1f

/** 点到了哪个地方（第三、四个胃红头没去过，点了也不算）。 */
private fun hitCow(p: Offset): String? = when {
    hypot(p.x - 70f, p.y - 150f) < 30f -> "nose"
    inEllipse(p, Offset(100f, 205f), 50f, 32f) -> "mouth"
    hypot(p.x - 320f, p.y - 252f) < 44f -> "s2"
    inEllipse(p, Offset(440f, 200f), 90f, 58f) -> "s1"
    hypot(p.x - 565f, p.y - 252f) < 42f || inEllipse(p, Offset(640f, 195f), 50f, 38f) -> "other"
    else -> null
}

private fun DrawScope.label(tm: TextMeasurer, s: String, c: Offset, size: Float, color: Color = Color(0xFF5B3A22)) {
    val l = tm.measure(s, TextStyle(fontSize = size.sp, color = color))
    drawText(l, topLeft = Offset(c.x - l.size.width / 2f, c.y - l.size.height / 2f))
}

private fun DrawScope.drawCow(tm: TextMeasurer, done: Set<String>, bug: Offset, scale: Float) {
    val sc = 1f / scale   // 画布整体放大了 scale 倍，字号先缩回去，屏幕上才是想要的大小
    drawRect(Color(0xFFEAF6E2), size = Size(CW, CH))
    drawRect(Color(0xFF9CCB6F), Offset(0f, 330f), Size(CW, 70f))
    val st = Stroke(3f)
    for (x in listOf(270f, 340f, 560f, 630f)) { drawRoundRect(COW, Offset(x, 270f), Size(34f, 80f), CornerRadius(10f)); drawRoundRect(COW_D, Offset(x, 270f), Size(34f, 80f), CornerRadius(10f), style = st) }
    drawOval(COW, Offset(220f, 110f), Size(500f, 210f)); drawOval(COW_D, Offset(220f, 110f), Size(500f, 210f), style = st)
    drawPath(Path().apply { moveTo(712f, 190f); quadraticTo(772f, 200f, 762f, 270f) }, COW_D, style = Stroke(8f, cap = StrokeCap.Round))
    val head = Path().apply { moveTo(230f, 170f); relativeQuadraticTo(-80f, -40f, -150f, -10f); relativeQuadraticTo(-40f, 30f, -10f, 80f); relativeQuadraticTo(40f, 40f, 120f, 20f); close() }
    drawPath(head, COW); drawPath(head, COW_D, style = st)
    drawOval(COW, Offset(174f, 93f), Size(52f, 24f)); drawOval(COW_D, Offset(174f, 93f), Size(52f, 24f), style = st)
    drawPath(Path().apply { moveTo(150f, 112f); relativeQuadraticTo(-8f, -30f, 6f, -46f); moveTo(196f, 104f); relativeQuadraticTo(14f, -30f, 30f, -36f) }, Color(0xFFEADBC2), style = Stroke(9f, cap = StrokeCap.Round))
    drawCircle(Color(0xFF2B1D12), 7f, Offset(150f, 150f))
    // 肚子里
    drawOval(Color(0xD9FFF1E0), Offset(255f, 145f), Size(430f, 160f))
    drawOval(Color(0xFFE2B48F), Offset(255f, 145f), Size(430f, 160f), style = Stroke(3f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(8f, 6f))))
    fun ring(k: String) = if (k in done) Color(0xFF2FA58A) else Color.Transparent
    drawOval(Color(0xFFF7B6A3), Offset(354f, 146f), Size(172f, 108f)); drawOval(ring("s1"), Offset(354f, 146f), Size(172f, 108f), style = Stroke(5f))
    drawCircle(Color(0xFFF5C97A), 40f, Offset(320f, 252f)); drawCircle(ring("s2"), 40f, Offset(320f, 252f), style = Stroke(5f))
    drawCircle(Color(0xFFD8C7E8), 38f, Offset(565f, 252f))
    drawOval(Color(0xFFBFE0C8), Offset(594f, 161f), Size(92f, 68f))
    drawOval(Color(0xFFE98F8F), Offset(56f, 179f), Size(88f, 52f)); drawOval(ring("mouth"), Offset(56f, 179f), Size(88f, 52f), style = Stroke(5f))
    drawCircle(Color(0xFFF2C6C6), 26f, Offset(70f, 150f)); drawCircle(ring("nose"), 26f, Offset(70f, 150f), style = Stroke(5f))
    drawPath(Path().apply { moveTo(118f, 196f); cubicTo(250f, 150f, 360f, 160f, 430f, 205f); cubicTo(400f, 240f, 360f, 252f, 320f, 252f); cubicTo(250f, 240f, 160f, 215f, 118f, 196f) },
        Color(0x80C0563B), style = Stroke(3f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4f, 8f))))
    val big = 13f * sc; val sm = 10f * sc; val xs = 8.5f * sc
    label(tm, "第一个胃", Offset(440f, 190f), big); label(tm, "瘤胃", Offset(440f, 218f), xs, Color(0xFF8A5A40))
    label(tm, "第二个胃", Offset(320f, 244f), sm); label(tm, "网胃", Offset(320f, 266f), xs, Color(0xFF8A5A40))
    label(tm, "第三个胃", Offset(565f, 244f), sm, Color(0xFF6A5A78)); label(tm, "瓣胃", Offset(565f, 266f), xs, Color(0xFF6A5A78))
    label(tm, "第四个胃", Offset(640f, 186f), sm, Color(0xFF3F6A4C)); label(tm, "管消化", Offset(640f, 207f), xs, Color(0xFF3F6A4C))
    label(tm, "牛嘴", Offset(100f, 205f), big); label(tm, "鼻子", Offset(70f, 150f), sm)
    label(tm, "🦗", bug, 28f * sc)
}

/**
 * 红头的旅行路线（第 12 课《在牛肚子里旅行》，网页版 cowGame）：红头在牛肚子里是怎么走的？按顺序点一点。
 * 点对了红头走过去，读课文里那一句；走完讲"反刍"的小知识。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CowGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val tm = rememberTextMeasurer()
    var game by remember { mutableIntStateOf(0) }
    var k by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var narr by remember(game) { mutableStateOf("红头被大黄牛吃进去了！它会经过哪里呢？先点第一站。") }
    var result by remember(game) { mutableStateOf(false) }
    val bug = remember(game) { Animatable(Offset(760f, 330f), Offset.VectorConverter) }
    val finished = k >= COW_STEPS.size
    val done = COW_STEPS.take(k).map { it.k }.toSet()
    ProvideAsk(remember(finished) {
        Asks.unit("红头的旅行路线", "三年级语文第 12 课《在牛肚子里旅行》：蟋蟀红头被牛吃进嘴里，进了第一个胃，又到第二个胃，再回到牛嘴里，最后被牛的喷嚏喷了出来。" +
            "青头告诉它牛有四个胃室，会反刍。孩子在按顺序点出红头的路线。" + if (finished) "孩子已经点完了。" else "不要直接说下一站，引导他回课文里找。",
            listOf("牛为什么会把草送回嘴里？", "青头是怎么帮红头的？", "红头的心情有什么变化？"))
    })
    fun tap(p: Offset) {
        if (finished) return
        val key = hitCow(p) ?: return
        val step = COW_STEPS[k]
        if (key != step.k) {
            miss++; Sfx.play("buzz", 0.4f)
            narr = if (key == "other") "红头没去过这个胃哦。想一想课文：红头接下来到了哪里？" else "不对哦，想一想课文：红头接下来到了哪里？"
            return
        }
        Sfx.play("ding", 0.6f)
        scope.launch { bug.animateTo(BUG_AT.getValue(key), tween(800)) }
        k++
        narr = saySentence(a.speaker, l, step.say)
        if (k == COW_STEPS.size) Sfx.play("star")
    }
    GameShell("🐄 红头的旅行路线", skyBg(Color(0xFFEAF6E2), Color(0xFFFFFBF2)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${k}/${COW_STEPS.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("红头在牛肚子里是怎么走的？按顺序点一点。", fontFamily = Kai, fontSize = 20.sp, color = X.text)
            Box(Modifier.fillMaxWidth().aspectRatio(VW / VH).clip(RoundedCornerShape(20.dp))
                .pointerInput(game) { detectTapGestures { p -> val s = size.width / VW; tap(Offset(p.x / s + VX, p.y / s + VY)) } }) {
                Canvas(Modifier.fillMaxSize()) {
                    val s = size.width / VW
                    withTransform({ scale(s, s, Offset.Zero); translate(-VX, -VY) }) { drawCow(tm, done, bug.value, s) }
                }
            }
            if (k > 0) FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                COW_STEPS.take(k).forEachIndexed { i, s -> Text("${i + 1}. ${s.name}", Modifier.background(X.mintBg, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 5.dp),
                    fontFamily = Kai, fontSize = 16.sp, color = X.text) }
            }
            Narr(narr)
            if (finished) {
                Narr("🔎 小知识：$COW_FACT", color = X.lavender) { a.speaker.say(COW_FACT) }
                DoneBlock("红头的旅行路线画完啦！", "红头遇到危险时，青头是怎么做的？从中你看出它们是怎样的朋友？", "🦗", onSay = { a.speaker.say(it) }) { result = true }
            }
            Box(Modifier.heightIn(min = 20.dp))
        }
        if (result) GameResult(starsByMiss(miss, COW_STEPS.size), "小小探险家！", "点错 $miss 次", onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, COW_STEPS.size)) })
    }
}
