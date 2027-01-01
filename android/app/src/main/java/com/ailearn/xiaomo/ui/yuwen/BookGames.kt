package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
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
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.X
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

/** 网页上专门画的几个专题（三年级下册），按专题名对上。 */
object BookGames {
    fun kindOf(name: String): String? = when {
        "花钟" in name -> "flowers"
        "肥皂泡" in name -> "soap"
        "火烧云" in name -> "firecloud"
        else -> null
    }
}

private val FLOWERS = listOf(
    Triple(4, "牵牛花", "🌺") to "凌晨四点，牵牛花吹起了紫色的小喇叭", Triple(5, "蔷薇", "🌹") to "五点左右，艳丽的蔷薇绽开了笑脸",
    Triple(7, "睡莲", "🪷") to "七点，睡莲从梦中醒来", Triple(12, "午时花", "🌼") to "中午十二点左右，午时花开花了",
    Triple(15, "万寿菊", "🏵️") to "下午三点，万寿菊欣然怒放", Triple(17, "紫茉莉", "💮") to "下午五点，紫茉莉苏醒过来",
    Triple(19, "月光花", "🤍") to "月光花在七点左右舒展开自己的花瓣", Triple(20, "夜来香", "🌸") to "夜来香在晚上八点开花",
    Triple(21, "昙花", "🌙") to "昙花却在九点左右含笑一现",
)

/**
 * 花钟（网页版 flowerClock）：拖动时间，表针转起来，到了那一刻那种花就开了，读出课文里的那句话。
 * "考考我"：看花选几点开，六题，按点错的次数给星星。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FlowerClockGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var hr by remember { mutableFloatStateOf(4f) }
    var last by remember { mutableIntStateOf(-1) }
    var quiz by remember { mutableStateOf(false) }
    var game by remember { mutableIntStateOf(0) }
    val qs = remember(game) { FLOWERS.shuffled().take(6) }
    var qi by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    val wrong = remember(game, qi) { mutableStateListOf<Int>() }
    var right by remember(game, qi) { mutableStateOf(false) }
    var result by remember(game) { mutableStateOf(false) }
    val h = hr.roundToInt()
    val fl = FLOWERS.firstOrNull { it.first.first == h }
    ProvideAsk(remember { Asks.unit("花钟", "三年级语文《花钟》：不同的花开放的时间不同。" + FLOWERS.joinToString("；") { it.second }, listOf("为什么花开的时间不一样？", "花钟是怎么做的？")) })
    LaunchedEffect(h) { if (fl != null && h != last) { last = h; Sfx.play("pop", 0.5f); sayPhrase(a.speaker, l, fl.second) } }
    val angle by animateFloatAsState((h % 12) / 12f * 360f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow), label = "hand")
    GameShell("🕰️ 花钟", skyBg(Color(0xFFFFF1E6), Color(0xFFEAF6EE)), onBack = { a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (!quiz) {
                XiaomoSays(fl?.let { "${it.first.third} ${it.second}。" } ?: "$h 点，没有花开。再拖一拖！", mood = if (fl != null) Mood.WOW else Mood.HAPPY, size = 52.dp)
                BoxWithConstraints(Modifier.fillMaxWidth().aspectRatio(1f).padding(8.dp)) {
                    val w = constraints.maxWidth.toFloat()
                    Canvas(Modifier.fillMaxSize()) {
                        val c = Offset(size.width / 2, size.height / 2); val r = size.width / 2
                        drawCircle(Color.White, r, c); drawCircle(X.line, r, c, style = Stroke(6f))
                        for (i in 0 until 12) { val t = i / 12f * 2 * Math.PI - Math.PI / 2
                            drawLine(X.text2.copy(alpha = .4f), Offset(c.x + (r - 18) * cos(t).toFloat(), c.y + (r - 18) * sin(t).toFloat()),
                                Offset(c.x + (r - 6) * cos(t).toFloat(), c.y + (r - 6) * sin(t).toFloat()), 4f) }
                        val t = Math.toRadians(angle.toDouble() - 90)
                        val len = if (h < 12) 0.62f else 0.34f
                        drawLine(X.coral, c, Offset(c.x + r * len * cos(t).toFloat(), c.y + r * len * sin(t).toFloat()), 12f, cap = StrokeCap.Round)
                        drawCircle(X.ink, 14f, c)
                    }
                    FLOWERS.forEach { (f, _) ->
                        val t = (f.first % 12) / 12.0 * 2 * Math.PI - Math.PI / 2
                        val open = f.first == h
                        val sc by animateFloatAsState(if (open) 1.45f else 0.85f, spring(Spring.DampingRatioMediumBouncy), label = "f")
                        // 上午开的花在外圈，下午、晚上开的在里圈（5 点的蔷薇和 17 点的紫茉莉在表盘上是同一个位置）
                        val rr = if (f.first < 12) 0.37f else 0.22f
                        Column(Modifier.offset { IntOffset((w / 2 + w * rr * cos(t).toFloat() - w * 0.08f).toInt(), (w / 2 + w * rr * sin(t).toFloat() - w * 0.08f).toInt()) }
                            .scale(sc), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(f.third, fontSize = 30.sp, modifier = Modifier.then(if (open) Modifier else Modifier))
                            Text(f.second, fontSize = 11.sp, color = if (open) X.coral else X.text2)
                        }
                    }
                }
                Text((if (h < 12) "上午 " else "下午 ") + "$h:00", Modifier.fillMaxWidth(), textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall, color = X.ink)
                Slider(hr, { hr = it }, valueRange = 0f..23f, steps = 22, colors = SliderDefaults.colors(thumbColor = X.coral, activeTrackColor = X.sun))
                BigButton("考考我：几点开花？", Modifier.fillMaxWidth(), color = X.mint) { quiz = true }
            } else {
                val q = qs.getOrNull(qi)
                if (q != null) {
                    val opts = remember(game, qi) { (listOf(q.first.first) + FLOWERS.map { it.first.first }.filter { it != q.first.first }.shuffled().take(3)).shuffled() }
                    XiaomoSays(if (right) "对！${q.second}。" else "${q.first.second}大约几点开花？", mood = if (right) Mood.CHEER else Mood.THINK, size = 52.dp)
                    Text(q.first.third, Modifier.fillMaxWidth(), textAlign = TextAlign.Center, fontSize = 90.sp)
                    opts.chunked(2).forEach { row ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            row.forEach { o -> OptChip("$o 点", when { right && o == q.first.first -> 1; o in wrong -> -1; else -> 0 }, Modifier.weight(1f), kai = false, size = 22) {
                                if (right || o in wrong) return@OptChip
                                if (o == q.first.first) { right = true; Sfx.play("ding", 0.6f); sayPhrase(a.speaker, l, q.second) } else { wrong += o; miss++; Sfx.play("buzz", 0.35f) }
                            } }
                        }
                    }
                    if (right) BigButton(if (qi + 1 >= qs.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { if (qi + 1 >= qs.size) result = true else qi++ }
                }
                SoftButton("← 回到花钟", Modifier.fillMaxWidth()) { quiz = false }
            }
            Box(Modifier.heightIn(min = 16.dp))
        }
        if (result) GameResult(starsByMiss(miss, qs.size), "花钟小专家！", "6 种花，点错 $miss 次", onAgain = { game++; quiz = true }, onDone = { onFinish(starsByMiss(miss, qs.size)) })
    }
}

private val SKY = listOf(Triple("红彤彤", 0xFFF0503C, 0xFFFF9A5A), Triple("金灿灿", 0xFFF2B135, 0xFFFFE07A), Triple("半紫半黄", 0xFF8E5BC8, 0xFFF5C84C),
    Triple("半灰半百合色", 0xFF9AA0A8, 0xFFF4EEE3), Triple("葡萄灰", 0xFF6B5B7A, 0xFFA898B6), Triple("梨黄", 0xFFE8D36A, 0xFFF7EEB4), Triple("茄子紫", 0xFF5B2A6E, 0xFF9A5BB0))
private val SHAPES = listOf(Triple("🐎", "一匹马", "天空出现一匹马"), Triple("🐕", "一条大狗", "忽然又来了一条大狗"), Triple("🦁", "一头大狮子", "又来了一头大狮子"))

/** 变来变去的火烧云（网页版 fireCloud）：点颜色，天空跟着变；点动物，云变成那个样子。点过 6 样就完成。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FireCloudGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var top by remember { mutableStateOf(Color(0xFFF0503C)) }
    var bot by remember { mutableStateOf(Color(0xFFFF9A5A)) }
    val tc by animateColorAsState(top, tween(700), label = "t")
    val bc by animateColorAsState(bot, tween(700), label = "b")
    var shape by remember { mutableStateOf("☁️") }
    val morph = remember { Animatable(1f) }
    var narr by remember { mutableStateOf("晚饭过后，火烧云上来了……") }
    val used = remember { mutableStateListOf<String>() }
    var result by remember { mutableStateOf(false) }
    var kick by remember { mutableIntStateOf(0) }
    LaunchedEffect(kick) { if (kick > 0) { morph.snapTo(0.2f); morph.animateTo(1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow)) } }
    ProvideAsk(remember { Asks.unit("火烧云", "三年级语文《火烧云》：火烧云的颜色和形状变化极快。颜色：" + SKY.joinToString("、") { it.first } + "；形状：马、大狗、大狮子。", listOf("火烧云为什么会变？", "还能变成什么？")) })
    GameShell("🌅 变来变去的火烧云", skyBg(Color(0xFFFFF0E6), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${used.size.coerceAtMost(6)}/6", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays("点颜色，让天空变一变；再点动物，看看云会变成什么。", size = 52.dp)
            Box(Modifier.fillMaxWidth().height(260.dp).background(Brush.verticalGradient(listOf(tc, bc, Color(0xFF3A2A3A))), RoundedCornerShape(24.dp)),
                contentAlignment = Alignment.Center) {
                Text(shape, fontSize = 110.sp, modifier = Modifier.scale(morph.value))
                Text(narr, Modifier.align(Alignment.BottomCenter).padding(12.dp), color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Medium)
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                SKY.forEach { (n, c1, c2) ->
                    Text(n, Modifier.press {
                        top = Color(c1); bot = Color(c2); narr = "一会儿$n 的……"; sayPhrase(a.speaker, l, n); if (n !in used) used += n
                    }.background(Brush.horizontalGradient(listOf(Color(c1), Color(c2))), RoundedCornerShape(50)).padding(14.dp, 9.dp), color = Color.White, fontSize = 18.sp)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SHAPES.forEach { (e, n, s) ->
                    Text("$e $n", Modifier.weight(1f).press { shape = e; kick++; narr = "$s……"; sayPhrase(a.speaker, l, s); if (n !in used) used += n }
                        .background(Color.White, RoundedCornerShape(16.dp)).border(2.dp, X.line, RoundedCornerShape(16.dp)).padding(vertical = 12.dp),
                        textAlign = TextAlign.Center, fontSize = 17.sp, color = X.text)
                }
            }
            if (used.size >= 6) BigButton("天空变得真快！完成 ★", Modifier.fillMaxWidth(), color = X.mint) { result = true }
            ThinkCard("🌅", "火烧云的颜色有“红彤彤”“金灿灿”“半紫半黄”……你能照这个样子，再说几个表示颜色的词吗？")
            Box(Modifier.heightIn(min = 16.dp))
        }
        if (result) GameResult(3, "天空的魔术师！", "颜色和形状都变过了", onAgain = { used.clear(); result = false }, onDone = { onFinish(3) })
    }
}

private class Soap(var x: Float, var y: Float, var r: Float, var vx: Float, var vy: Float, var flying: Boolean = false, var popT: Float = -1f, var high: Boolean = false)

/**
 * 吹肥皂泡（网页版 bubbleBlow）：先按课文的三步调好肥皂水，再在画面里按住吹泡，松手让它飘起来；
 * 太小、太大都会破。点"扇一扇"送它飞高，大泡有时分裂成两三个小泡——分裂过一次就完成。
 */
@Composable
fun SoapGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val steps = listOf(Triple("🧼", "把碎肥皂放在小木碗里，加上点儿水", "把用剩的碎肥皂放在一只小木碗里"),
        Triple("🥄", "和弄和弄，使它溶化", "和弄和弄，使它溶化"), Triple("🪈", "用竹笔套管蘸上黏稠的肥皂水", "蘸上那黏稠的肥皂水"))
    var si by remember { mutableIntStateOf(0) }
    val soaps = remember { mutableStateListOf<Soap>() }
    var blowing by remember { mutableStateOf<Soap?>(null) }
    var tick by remember { mutableIntStateOf(0) }
    var narr by remember { mutableStateOf("下雨的时节，母亲总教我们在廊子上吹肥皂泡……") }
    var flown by remember { mutableIntStateOf(0) }
    var split by remember { mutableIntStateOf(0) }
    var result by remember { mutableStateOf(false) }
    var stageW by remember { mutableFloatStateOf(1f) }
    var stageH by remember { mutableFloatStateOf(1f) }
    ProvideAsk(remember { Asks.unit("吹泡泡", "三年级语文《肥皂泡》（冰心）：吹肥皂泡的方法——碎肥皂放木碗里加水，和弄溶化，用竹笔套管蘸肥皂水，吹成网球大小，轻轻一提，用扇子扇送。", listOf("为什么泡泡是五颜六色的？", "泡泡为什么会破？")) })
    LaunchedEffect(Unit) {
        var lastT = 0L
        while (true) withFrameNanos { now ->
            val dt = if (lastT == 0L) 0f else ((now - lastT) / 1e9f).coerceAtMost(0.05f); lastT = now
            blowing?.let { b ->
                b.r += 38f * dt
                if (b.r >= 70f) { b.popT = 0f; blowing = null; narr = "吹得太大了，它颤巍巍的……无声地散裂了！"; Sfx.play("pop", 0.6f) }
            }
            soaps.forEach { s ->
                if (s.popT >= 0) s.popT += dt
                else if (s.flying) { s.x += s.vx * dt; s.y += s.vy * dt * (if (s.high) 2.2f else 1f); s.vx += (Random.nextFloat() - 0.5f) * 20f * dt }
            }
            soaps.removeAll { it.popT > 0.35f || it.y < -120f }
            tick++
        }
    }
    GameShell("🫧 吹肥皂泡", skyBg(Color(0xFFE6F3FF), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            XiaomoSays(narr, size = 50.dp)
            if (si < steps.size) {
                val (ico, t, ph) = steps[si]
                BigButton("$ico 第${si + 1}步：$t", Modifier.fillMaxWidth(), color = X.ink) { Sfx.play("pop", 0.5f); narr = "$t。"; sayPhrase(a.speaker, l, ph); si++ }
            } else Text("✓ 肥皂水准备好了：在下面按住吹泡泡，松开它就飘起来", color = X.mint, style = MaterialTheme.typography.titleMedium)
            Box(Modifier.fillMaxWidth().weight(1f).background(Brush.verticalGradient(listOf(Color(0xFFBFE0FF), Color(0xFFEFF7FF))), RoundedCornerShape(24.dp))
                .pointerInput(si) {
                    stageW = size.width.toFloat(); stageH = size.height.toFloat()
                    awaitEachGesture {
                        awaitFirstDown()
                        if (si < steps.size) { narr = "先按顺序把肥皂水准备好。"; return@awaitEachGesture }
                        val b = Soap(size.width / 2f, size.height - 60f, 8f, 0f, 0f); soaps += b; blowing = b; Sfx.play("whoosh", 0.4f)
                        waitForUpOrCancellation()
                        if (blowing === b) {
                            blowing = null
                            if (b.r < 22f) { b.popT = 0f; narr = "太小了，再吹大一点，像网球那么大。" }
                            else {
                                b.flying = true; b.vx = (Random.nextFloat() - 0.5f) * 120f; b.vy = -60f; flown++
                                narr = "吹成一个轻圆的网球大小的泡儿，再轻轻地一提，软悠悠地在空中飘游。"
                                if (flown == 1) sayPhrase(a.speaker, l, "吹成一个轻圆的网球大小的泡儿")
                            }
                        }
                    }
                }) {
                Canvas(Modifier.fillMaxSize()) {
                    if (tick < 0) return@Canvas   // 读一下 tick：每一帧都重画
                    drawRoundRect(Color(0xFFB98B5A), Offset(size.width / 2 - 8, size.height - 50), androidx.compose.ui.geometry.Size(16f, 50f))
                    soaps.forEach { s ->
                        val k = density
                        val alpha = if (s.popT >= 0) (1f - s.popT / 0.35f).coerceIn(0f, 1f) else 1f
                        val rr = s.r * k * (if (s.popT >= 0) 1f + s.popT * 2 else 1f)
                        drawCircle(Brush.radialGradient(listOf(Color(0x33FFFFFF), Color(0x55B4E4FF), Color(0x99FFC6F0)), Offset(s.x, s.y), rr), rr, Offset(s.x, s.y), alpha = alpha)
                        drawCircle(Color.White.copy(alpha = .7f * alpha), rr, Offset(s.x, s.y), style = Stroke(2.5f))
                        drawCircle(Color.White.copy(alpha = .8f * alpha), rr * 0.18f, Offset(s.x - rr * 0.35f, s.y - rr * 0.35f))
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                SoftButton("🪭 扇一扇", Modifier.weight(1f), enabled = flown > 0) {
                    val fly = soaps.filter { it.flying && it.popT < 0 }
                    if (fly.isEmpty()) { narr = "先吹一个泡泡飞起来。"; return@SoftButton }
                    Sfx.play("whoosh", 0.5f)
                    var did = false
                    fly.forEach { b -> b.high = true
                        if (b.r > 28f && Random.nextBoolean()) { did = true; b.popT = 0f
                            repeat(2) { i -> soaps += Soap(b.x, b.y, b.r * 0.45f, if (i == 0) -90f else 90f, -90f, flying = true, high = true) } } }
                    if (did) split++
                    narr = if (split > 0) "扇得好，一个大球分裂成两三个玲珑娇软的小球，四散分飞！" else "用扇子在下面轻轻地扇送，有时能飞得很高很高。"
                    if (did && split == 1) sayPhrase(a.speaker, l, "一个大球会分裂成两三个玲珑娇软的小球")
                }
                if (split > 0) BigButton("完成 ★", Modifier.weight(1f), color = X.mint, height = 52.dp) { result = true }
            }
        }
        if (result) GameResult(3, "吹泡泡高手！", "吹飞了 $flown 个泡泡", onAgain = { soaps.clear(); flown = 0; split = 0; result = false }, onDone = { onFinish(3) })
    }
}
