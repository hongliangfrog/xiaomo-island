package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.YwQuiz
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.screens.strokeOk
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlin.math.hypot

/** 写字板的三种用法。 */
enum class PadMode {
    /** 描一描：浅灰的字垫在下面，一笔一笔描；描错一笔，这一笔亮一下，告诉你从哪里起笔。 */
    TRACE,
    /** 默写：不显示字，凭记忆写；同一笔错 3 次才亮出这一笔（网页版 hanzi-writer 的 showHintAfterMisses: 3）。 */
    DICT,
    /** 只看：一遍一遍放笔顺动画（字卡上的小格子）。 */
    SHOW,
}

private fun d(a: Offset, b: Offset) = hypot(a.x - b.x, a.y - b.y)
private fun len(p: List<Offset>) = p.zipWithNext().sumOf { (a, b) -> d(a, b).toDouble() }.toFloat()

/**
 * 田字格写字板（笔顺数据来自 assets/content/hz.json，和网页版 hanzi-writer 同一份）。
 * round 变了就清空重写；demo 每加一演示一遍笔顺（SHOW 模式自己循环）；hint 每加一就亮出下一笔（默写时"想不起来"）。
 * onStroke(这一笔对不对, 这一笔错了几次)；onDrawn(已经写好几笔)；onComplete(一共错了几笔)。
 */
@Composable
fun HanziPad(
    c: String, mode: PadMode, modifier: Modifier = Modifier, round: Int = 0, demo: Int = 0, hint: Int = 0,
    onStroke: (Boolean, Int) -> Unit = { _, _ -> }, onDrawn: (Int) -> Unit = {}, onComplete: (Int) -> Unit = {},
) {
    val strokes = remember(c) { Books.strokes(c).orEmpty() }
    val paths = remember(c) { strokes.map { PathParser().parsePathString(it.path).toPath() } }
    val medians = remember(c) { strokes.map { s -> s.median.map { Offset(it.first, it.second) } } }
    var drawn by remember(c, mode, round) { mutableIntStateOf(0) }
    var misses by remember(c, mode, round) { mutableIntStateOf(0) }
    var strokeMiss by remember(c, mode, round) { mutableIntStateOf(0) }
    var flash by remember(c, mode, round) { mutableIntStateOf(-1) }
    val anim = remember(c) { Animatable(0f) }
    var animStroke by remember(c) { mutableIntStateOf(-1) }
    val trail = remember(c) { mutableStateListOf<Offset>() }
    val stroke by rememberUpdatedState(onStroke)
    val drawnCb by rememberUpdatedState(onDrawn)
    val complete by rememberUpdatedState(onComplete)

    suspend fun play(ms: Int) {
        for (i in strokes.indices) { animStroke = i; anim.snapTo(0f); anim.animateTo(1f, tween(ms, easing = LinearEasing)) }
        animStroke = -1
    }
    LaunchedEffect(c, demo) {
        if (strokes.isEmpty()) return@LaunchedEffect
        if (mode == PadMode.SHOW) while (true) { drawn = 0; delay(300); play(420); drawn = strokes.size; delay(1400) }
        else if (demo > 0) { drawn = 0; flash = -1; play(520); delay(500) }
    }
    LaunchedEffect(c, round, hint) {
        if (hint > 0 && drawn < strokes.size) { flash = drawn; misses += 2 }
    }
    LaunchedEffect(drawn) { drawnCb(drawn) }

    Box(modifier.aspectRatio(1f).background(Color.White, RoundedCornerShape(20.dp))
        .pointerInput(c, mode, round) {
            if (mode == PadMode.SHOW) return@pointerInput
            detectDragGestures(
                onDragStart = { trail.clear(); trail += it },
                onDrag = { ch, _ -> trail += ch.position },
                onDragEnd = {
                    if (drawn >= strokes.size || animStroke >= 0) { trail.clear(); return@detectDragGestures }
                    val s = size.width / 1024f
                    val user = trail.map { Offset(it.x / s, 900f - it.y / s) }
                    if (user.size >= 2 && len(user) > 20f && strokeOk(user, medians[drawn])) {
                        drawn++; strokeMiss = 0; flash = -1; Sfx.play("click", 0.35f); stroke(true, 0)
                        if (drawn == strokes.size) complete(misses)
                    } else if (user.size >= 2) {
                        misses++; strokeMiss++; Sfx.play("buzz", 0.3f)
                        if (mode == PadMode.TRACE || strokeMiss >= 3) flash = drawn
                        stroke(false, strokeMiss)
                    }
                    trail.clear()
                })
        }, contentAlignment = Alignment.Center) {
        if (strokes.isEmpty()) { Text(c, fontFamily = Kai, fontSize = 120.sp, color = X.text); return@Box }
        Canvas(Modifier.fillMaxSize()) {
            val w = size.width; val dash = PathEffect.dashPathEffect(floatArrayOf(12f, 10f))
            drawLine(X.notYet.copy(alpha = .35f), Offset(w / 2, 0f), Offset(w / 2, w), 2f, pathEffect = dash)
            drawLine(X.notYet.copy(alpha = .35f), Offset(0f, w / 2), Offset(w, w / 2), 2f, pathEffect = dash)
            drawLine(X.notYet.copy(alpha = .2f), Offset(0f, 0f), Offset(w, w), 1.5f, pathEffect = dash)
            drawLine(X.notYet.copy(alpha = .2f), Offset(w, 0f), Offset(0f, w), 1.5f, pathEffect = dash)
            val s = w / 1024f
            withTransform({ translate(0f, 900f * s); scale(s, -s, Offset.Zero) }) {
                paths.forEachIndexed { i, p ->
                    val color = when {
                        i < drawn -> X.text
                        animStroke >= 0 && i < animStroke -> X.ink           // 演示时，写过的笔画留着
                        i == flash && i == drawn -> X.coral.copy(alpha = .55f)
                        mode == PadMode.DICT -> Color.Transparent             // 默写：不给看字
                        else -> Color(0xFFE9E1D6)
                    }
                    if (color.alpha > 0f) drawPath(p, color)
                    if (i == animStroke) clipPath(p) {
                        val m = medians[i]; var left = len(m) * anim.value
                        val part = Path().apply {
                            moveTo(m.first().x, m.first().y)
                            for ((u, v) in m.zipWithNext()) {
                                if (left <= 0) break
                                val dd = d(u, v); val t = (left / dd).coerceAtMost(1f)
                                lineTo(u.x + (v.x - u.x) * t, u.y + (v.y - u.y) * t); left -= dd
                            }
                        }
                        drawPath(part, X.ink, style = Stroke(160f, cap = StrokeCap.Round))
                    }
                }
            }
            if (trail.size > 1) for ((p, q) in trail.zipWithNext()) drawLine(X.ink.copy(alpha = .5f), p, q, 18f * w / 900f, cap = StrokeCap.Round)
        }
    }
}

/**
 * 练写一个字（读课文时点字、字宝库里点"写一写"弹出来的那一页，网页版的 practice）：看笔顺、描一描、默写。
 * 默写错 1 笔以内算记住了，记进复习卡片。
 */
@Composable
fun PracticeSheet(h: Hz, onClose: () -> Unit) {
    val a = app()
    var mode by remember { mutableStateOf(PadMode.TRACE) }
    var demo by remember { mutableIntStateOf(1) }
    var round by remember { mutableIntStateOf(0) }
    var hint by remember(mode, round) { mutableIntStateOf(0) }
    var msg by remember { mutableStateOf("${h.c}（${h.py}）${if (h.w.isNotBlank()) "，${h.w}" else ""}。先看笔顺，再描一描，最后试试默写。") }
    val n = remember(h) { Books.strokes(h.c)?.size ?: 0 }
    var drawn by remember(mode, round) { mutableIntStateOf(0) }
    LaunchedEffect(Unit) { a.speaker.speak(h.w.ifBlank { h.c }, h.a) }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
        TopBar("写一写：${h.c}", onBack = { a.speaker.stop(); onClose() })
        XiaomoSays(msg, mood = Mood.HAPPY, size = 56.dp)
        Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ModeChip("👀 看笔顺", false, Modifier.weight(1f)) { mode = PadMode.TRACE; demo++; msg = "看我写一遍：${h.c}，共 $n 笔。" }
            ModeChip("✍️ 描一描", mode == PadMode.TRACE, Modifier.weight(1f)) { mode = PadMode.TRACE; round++; msg = "照着浅灰色的字，一笔一笔描。" }
            ModeChip("🏆 默写", mode == PadMode.DICT, Modifier.weight(1f)) {
                mode = PadMode.DICT; round++; msg = "不看提示，凭记忆写出来！同一笔错 3 次，那一笔会亮起来。"
                a.speaker.speak(h.w.ifBlank { h.c }, h.a)
            }
        }
        HanziPad(h.c, mode, Modifier.fillMaxWidth().padding(vertical = 10.dp), round = round, demo = demo, hint = hint,
            onDrawn = { drawn = it },
            onStroke = { ok, sm -> if (!ok) msg = if (mode == PadMode.DICT && sm >= 3) "亮起来的就是下一笔，照着写。" else "这一笔不对，再试一次。" },
            onComplete = { miss ->
                val ok = miss <= 1
                if (mode == PadMode.DICT) a.learner.recordQ(Q("默写", Ans.Num(0), item = YwQuiz.charId(h.c)), h.c, ok, null, hinted = false, firstTry = true, bugIn = null)
                Sfx.play(if (ok) "ding" else "pop")
                msg = when {
                    miss == 0 && mode == PadMode.DICT -> "凭记忆写对了，一笔都没错！"
                    miss == 0 -> "一笔都没错，真棒！"
                    else -> "写完啦！错了 $miss 笔，再写一次会更好。"
                }
            })
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("共 $n 笔，已写 $drawn 笔", style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.weight(1f))
            if (mode == PadMode.DICT) SoftButton("💡 看提示", color = X.notYet) { hint++ }
            SoftButton("↺ 重写") { round++ }
        }
        Box(Modifier.padding(bottom = 24.dp))
    }
}

/** 一排模式按钮里的一个：选中是深蓝底白字。 */
@Composable
fun ModeChip(text: String, on: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Box(modifier.press(onClick = onClick).background(if (on) X.ink else Color.White, RoundedCornerShape(50)).padding(vertical = 11.dp),
        contentAlignment = Alignment.Center) {
        Text(text, color = if (on) Color.White else X.ink, style = MaterialTheme.typography.titleSmall, maxLines = 1)
    }
}
