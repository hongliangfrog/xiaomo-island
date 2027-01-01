package com.ailearn.xiaomo.ui.games

import android.content.Context
import android.graphics.BitmapFactory
import android.media.AudioAttributes
import android.media.SoundPool
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.R
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.Xiaomo
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlin.random.Random

/** 当前打开的活动编号（ActRoute 提供），练习和游戏用它记星星。 */
val LocalActRef = staticCompositionLocalOf<String?> { null }

/** 小游戏音效。声音开关跟着家长区的"小墨朗读"。 */
object Sfx {
    private var pool: SoundPool? = null
    private val ids = HashMap<String, Int>()
    var enabled = true

    fun init(ctx: Context) {
        if (pool != null) return
        val p = SoundPool.Builder().setMaxStreams(4).setAudioAttributes(
            AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build(),
        ).build()
        mapOf("pop" to R.raw.sfx_pop, "ding" to R.raw.sfx_ding, "buzz" to R.raw.sfx_buzz, "whoosh" to R.raw.sfx_whoosh,
            "win" to R.raw.sfx_win, "flip" to R.raw.sfx_flip, "star" to R.raw.sfx_star, "click" to R.raw.sfx_click)
            .forEach { (k, r) -> ids[k] = p.load(ctx, r, 1) }
        pool = p
    }

    fun play(name: String, vol: Float = 0.8f) {
        if (!enabled) return
        val id = ids[name] ?: return
        pool?.play(id, vol, vol, 1, 0, 1f)
    }
}

/** 一次做对的比例换成星星：九成以上 3 颗，六成以上 2 颗，做完就有 1 颗。 */
fun starsOf(ok: Int, n: Int): Int = when {
    n <= 0 -> 1
    ok * 10 >= n * 9 -> 3
    ok * 10 >= n * 6 -> 2
    else -> 1
}

/** 错的次数换成星星。 */
fun starsByMiss(miss: Int, n: Int): Int = when { miss <= n / 5 -> 3; miss <= n / 2 + 1 -> 2; else -> 1 }

@Composable
fun StarRow(n: Int, size: Dp = 22.dp, max: Int = 3) {
    Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
        for (i in 0 until max) Text(if (i < n) "★" else "☆", fontSize = (size.value).sp, color = if (i < n) X.sun else X.line)
    }
}

/** 从 assets 读一张图（Blender 渲染的小墨、宝箱、奖杯……），没有就返回空。 */
@Composable
fun AssetImage(path: String, modifier: Modifier = Modifier, scale: ContentScale = ContentScale.Fit): Boolean {
    val ctx = LocalContext.current
    val bmp = remember(path) {
        runCatching { ctx.assets.open(path).use { BitmapFactory.decodeStream(it) } }.getOrNull()
            ?: com.ailearn.xiaomo.content.Shelf.find(ctx, path)?.let { p -> runCatching { ctx.assets.open(p).use { BitmapFactory.decodeStream(it) } }.getOrNull() }
    }
    if (bmp != null) Image(bmp.asImageBitmap(), null, modifier, contentScale = scale)
    return bmp != null
}

/** 3D 小墨（Blender 渲染）；图片还没有时用画出来的小墨。 */
@Composable
fun XiaomoHero(mood: Mood, size: Dp, modifier: Modifier = Modifier) {
    val name = when (mood) { Mood.CHEER -> "cheer"; Mood.THINK -> "think"; Mood.WOW -> "wow"; else -> "happy" }
    if (!AssetImage("img/xm/$name.webp", modifier.size(size))) Xiaomo(modifier, size = size, mood = mood)
}

private class Bit(val x: Float, val vx: Float, val vy: Float, val spin: Float, val rot: Float, val color: Color, val w: Float, val h: Float)

private val CONFETTI = listOf(Color(0xFFFF7A59), Color(0xFFFFC94A), Color(0xFF2FA58A), Color(0xFF3442A8), Color(0xFFFF8FB1), Color(0xFF7FC8F8))

/** 彩带：从中间往上喷，再慢慢飘下来，三秒后消失。key 变了就再喷一次。 */
@Composable
fun Confetti(modifier: Modifier = Modifier, key: Any = Unit, count: Int = 110) {
    val bits = remember(key) {
        val r = Random(key.hashCode())
        List(count) { Bit(0.5f + r.nextFloat() * 0.1f - 0.05f, (r.nextFloat() - 0.5f) * 1.3f, -(0.7f + r.nextFloat() * 0.9f),
            (r.nextFloat() - 0.5f) * 720f, r.nextFloat() * 360f, CONFETTI[r.nextInt(CONFETTI.size)], 10f + r.nextFloat() * 8f, 6f + r.nextFloat() * 5f) }
    }
    var t by remember(key) { mutableFloatStateOf(0f) }
    LaunchedEffect(key) {
        val start = withFrameNanos { it }
        while (t < 3.4f) withFrameNanos { now -> t = (now - start) / 1e9f }
    }
    if (t >= 3.4f) return
    Canvas(modifier) {
        val alpha = if (t > 2.4f) (3.4f - t).coerceIn(0f, 1f) else 1f
        for (b in bits) {
            val drag = 1f / (1f + t * 0.9f)
            val x = (b.x + b.vx * t * drag) * size.width
            val y = size.height * 0.42f + (b.vy * t + 0.55f * t * t) * size.height * 0.45f
            rotate(b.rot + b.spin * t, Offset(x, y)) { drawRect(b.color.copy(alpha = alpha), Offset(x - b.w / 2, y - b.h / 2), Size(b.w, b.h)) }
        }
    }
}

/** 游戏外框：渐变背景 + 顶栏（右边可以放分数、生命）。 */
@Composable
fun GameShell(title: String, bg: Brush, onBack: () -> Unit, hud: @Composable () -> Unit = {}, content: @Composable BoxScope.() -> Unit) {
    Column(Modifier.fillMaxSize().background(bg).safeDrawingPadding().padding(horizontal = 14.dp)) {
        TopBar(title, onBack = onBack, trailing = hud)
        Box(Modifier.weight(1f).fillMaxWidth(), content = content)
    }
}

fun skyBg(top: Color, bottom: Color) = Brush.verticalGradient(listOf(top, bottom))

/**
 * 闯关结算：小墨欢呼，星星一颗一颗蹦出来，彩带。可以再玩一次（换一组题），也可以继续。
 */
@Composable
fun GameResult(stars: Int, title: String, detail: String, onAgain: () -> Unit, onDone: () -> Unit) {
    val s1 = remember { Animatable(0f) }; val s2 = remember { Animatable(0f) }; val s3 = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        Sfx.play("win")
        delay(350)
        listOf(s1, s2, s3).forEachIndexed { i, a ->
            if (i < stars) { Sfx.play("star"); a.animateTo(1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow)) } else a.snapTo(1f)
            delay(140)
        }
    }
    Box(Modifier.fillMaxSize().background(Color(0x99231E3A)), contentAlignment = Alignment.Center) {
        Confetti(Modifier.fillMaxSize(), key = title)
        Column(Modifier.padding(22.dp).background(X.paper, RoundedCornerShape(32.dp)).padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoHero(Mood.CHEER, 150.dp)
            Text(title, style = MaterialTheme.typography.headlineMedium, color = X.ink, textAlign = TextAlign.Center)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(s1, s2, s3).forEachIndexed { i, a ->
                    Text(if (i < stars) "★" else "☆", fontSize = 54.sp, color = if (i < stars) X.sun else X.line, modifier = Modifier.scale(a.value))
                }
            }
            Text(detail, style = MaterialTheme.typography.titleMedium, color = X.text2, textAlign = TextAlign.Center)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                SoftButton("再玩一次", Modifier.weight(1f), onClick = onAgain)
                BigButton("继续 →", Modifier.weight(1f), color = X.mint, height = 54.dp, onClick = onDone)
            }
        }
    }
}
