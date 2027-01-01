package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.sin

enum class Mood { HAPPY, THINK, WOW, CHEER, SLEEP }

/** 小墨：一滴会说话的墨水。speaking=true 时嘴巴一张一合，配合系统朗读。 */
@Composable
fun Xiaomo(modifier: Modifier = Modifier, size: Dp = 120.dp, mood: Mood = Mood.HAPPY, speaking: Boolean = false) {
    val t = rememberInfiniteTransition(label = "xiaomo")
    val phase by t.animateFloat(0f, 6.2832f, infiniteRepeatable(tween(2600, easing = LinearEasing)), label = "bob")
    val blink by t.animateFloat(
        1f, 1f,
        infiniteRepeatable(keyframes { durationMillis = 4200; 1f at 3900; 0.1f at 4000; 1f at 4100 }),
        label = "blink",
    )
    val mouth by t.animateFloat(0.25f, 1f, infiniteRepeatable(tween(170), RepeatMode.Reverse), label = "mouth")
    val hop = if (mood == Mood.CHEER) 7f else 2.5f
    Canvas(modifier.size(size, size * 1.1f)) {
        val s = this.size.width / 100f
        translate(top = sin(phase * if (mood == Mood.CHEER) 2 else 1) * hop * s) {
            withTransform({ scale(s, s, Offset.Zero) }) {
                drawBody()
                drawFace(mood, if (mood == Mood.SLEEP) 0f else blink, if (speaking) mouth else -1f)
            }
        }
    }
}

private val dropPath = Path().apply {
    moveTo(50f, 4f)
    cubicTo(58f, 22f, 88f, 42f, 88f, 68f)
    cubicTo(88f, 90f, 71f, 104f, 50f, 104f)
    cubicTo(29f, 104f, 12f, 90f, 12f, 68f)
    cubicTo(12f, 42f, 42f, 22f, 50f, 4f)
    close()
}
private val leafPath = Path().apply { moveTo(52f, 2f); quadraticTo(62f, -4f, 70f, 4f); quadraticTo(61f, 10f, 52f, 2f); close() }
private val shinePath = Path().apply { moveTo(50f, 4f); cubicTo(46f, 14f, 40f, 20f, 34f, 28f) }

private fun DrawScope.drawBody() {
    drawPath(
        dropPath,
        Brush.radialGradient(listOf(Color(0xFF5B6BD6), Color(0xFF3442A8), Color(0xFF232B73)), center = Offset(38f, 36f), radius = 80f),
    )
    drawPath(shinePath, Color.White.copy(alpha = .35f), style = Stroke(5f, cap = StrokeCap.Round))
    drawPath(leafPath, Color(0xFF5FC27E))
}

private fun DrawScope.drawFace(mood: Mood, open: Float, mouth: Float) {
    val dark = Color(0xFF1B1B2F)
    for (cx in listOf(36f, 64f)) {
        if (open < 0.2f) {
            drawArc(dark, 0f, 180f, false, Offset(cx - 7f, 50f), Size(14f, 10f), style = Stroke(3.5f, cap = StrokeCap.Round))
            continue
        }
        val eh = 24f * open
        drawOval(Color.White, Offset(cx - 10f, 54f - eh / 2), Size(20f, eh))
        val look = if (mood == Mood.THINK) -2.5f else 2f
        drawOval(dark, Offset(cx + look - 5.5f, 56f - 5.5f * open - (if (mood == Mood.THINK) 3f else 0f)), Size(11f, 11f * open))
        drawCircle(Color.White, 2f, Offset(cx + look + 2f, 53f - (if (mood == Mood.THINK) 3f else 0f)))
    }
    for (cx in listOf(26f, 74f)) drawOval(Color(0xFFFF8FB1).copy(alpha = .75f), Offset(cx - 6f, 66f), Size(12f, 8f))
    val lip = Color(0xFF7A2E3A)
    when {
        mouth >= 0f -> drawOval(lip, Offset(44f, 63f), Size(12f, 4f + 8f * mouth))
        mood == Mood.WOW -> drawOval(lip, Offset(44f, 59f), Size(12f, 14f))
        mood == Mood.THINK -> drawPath(
            Path().apply { moveTo(43f, 66f); quadraticTo(50f, 63f, 57f, 66f) }, lip, style = Stroke(3.5f, cap = StrokeCap.Round),
        )
        // 睡着了：嘴角微微上扬，睡得很香
        mood == Mood.SLEEP -> drawPath(
            Path().apply { moveTo(44f, 65f); quadraticTo(50f, 69f, 56f, 65f) }, lip, style = Stroke(3.5f, cap = StrokeCap.Round),
        )
        else -> {
            val smile = Path().apply { moveTo(41f, 62f); quadraticTo(50f, if (mood == Mood.CHEER) 76f else 72f, 59f, 62f); close() }
            drawPath(smile, Color(0xFFE86A6A))
            drawPath(smile, lip, style = Stroke(3f, cap = StrokeCap.Round))
        }
    }
}
