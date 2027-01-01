package com.ailearn.xiaomo.ui.english

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.components.shakeOn
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

/** 地球仪上的一个国家：英文名、国旗、中文名、在球面上的经度（转到正面时亮起来）和纬度。 */
private data class Land(val w: String, val flag: String, val zh: String, val lon: Float, val lat: Float, val say: String)

private val LANDS = listOf(
    Land("China", "🇨🇳", "中国", 105f, 35f, "I'm from China."), Land("UK", "🇬🇧", "英国", -2f, 54f, "I'm from the UK."),
    Land("Canada", "🇨🇦", "加拿大", -100f, 58f, "I'm from Canada."), Land("USA", "🇺🇸", "美国", -98f, 38f, "I'm from the USA."),
)

/**
 * 地球仪（网页版 TOY3D['下1'] t3Globe）：手指左右拖地球转起来，国旗转到正面就能点，点了读"I'm from …"。
 * "🎯 听音找一找"：听"Where are you from? I'm from Canada."，点出那面国旗。
 */
@Composable
internal fun GlobeRoom(u: EnUnit, room: Room, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val rot = remember { Animatable(0f) }
    var quiz by remember { mutableStateOf(false) }
    var game by remember { mutableIntStateOf(0) }
    val order = remember(game) { LANDS.shuffled() + LANDS.shuffled().take(2) }
    var qi by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    val shakes = remember(game, qi) { mutableStateListOf<String>() }
    var result by remember(game) { mutableStateOf(false) }
    var msg by remember { mutableStateOf("拖一拖，让地球转起来。国旗转到前面，点一点听一听！") }
    val tr = rememberInfiniteTransition(label = "g")
    val spin by tr.animateFloat(0f, 360f, infiniteRepeatable(tween(60_000, easing = LinearEasing), RepeatMode.Restart), label = "s")
    fun ask() { val l = order[qi]; scope.launch { sayEn(a, u, "Where are you from?"); sayEn(a, u, l.say) } }
    GameShell("🌍 ${room.name}", skyBg(Color(0xFFDDEEFF), Color(0xFFFFF6EA)), onBack = { a.speaker.stop(); onBack() },
        hud = { if (quiz) Text("${(qi + 1).coerceAtMost(order.size)}/${order.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(msg, mood = if (quiz) Mood.THINK else Mood.HAPPY, size = 52.dp)
            BoxWithConstraints(Modifier.fillMaxWidth().aspectRatio(1f).padding(10.dp)
                .hDrag { dx -> scope.launch { rot.snapTo(rot.value + dx * 0.4f) } }) {
                val w = constraints.maxWidth.toFloat()
                val flagDp = with(LocalDensity.current) { (w * 0.14f).toDp() }
                Canvas(Modifier.fillMaxSize()) {
                    val c = Offset(size.width / 2, size.height / 2); val r = size.width * 0.44f
                    drawCircle(Brush.radialGradient(listOf(Color(0xFF8FD0FF), Color(0xFF2F7FC9), Color(0xFF1C4F8C)), Offset(c.x - r * 0.3f, c.y - r * 0.35f), r * 1.5f), r, c)
                    // 经线、纬线：跟着转
                    for (k in 0 until 12) {
                        val lon = Math.toRadians((k * 30 + rot.value + spin).toDouble())
                        val sx = sin(lon).toFloat()
                        if (cos(lon) > 0) drawOval(Color.White.copy(alpha = .18f), Offset(c.x - kotlin.math.abs(sx) * r, c.y - r),
                            androidx.compose.ui.geometry.Size(kotlin.math.abs(sx) * 2 * r + 1f, 2 * r), style = Stroke(2f))
                    }
                    for (k in -2..2) { val y = c.y - r * k / 3f; val hw = kotlin.math.sqrt((r * r - (r * k / 3f) * (r * k / 3f)).coerceAtLeast(0f))
                        drawLine(Color.White.copy(alpha = .18f), Offset(c.x - hw, y), Offset(c.x + hw, y), 2f) }
                    drawCircle(Color.White.copy(alpha = .25f), r * 0.28f, Offset(c.x - r * 0.42f, c.y - r * 0.45f))
                }
                LANDS.forEach { l ->
                    val lon = Math.toRadians((l.lon + rot.value + spin).toDouble()); val lat = Math.toRadians(l.lat.toDouble())
                    val z = (cos(lon) * cos(lat)).toFloat()
                    if (z > 0.05f) {
                        val x = w / 2 + w * 0.44f * (sin(lon) * cos(lat)).toFloat(); val y = w / 2 - w * 0.44f * sin(lat).toFloat()
                        val sc = 0.6f + 0.6f * z
                        Box(Modifier.offset { IntOffset((x - w * 0.07f).toInt(), (y - w * 0.07f).toInt()) }.size(flagDp).scale(sc)
                            .shakeOn(if (l.w in shakes) shakes.size else 0).press {
                                if (!quiz) { msg = "${l.flag} ${l.w}（${l.zh}）：${l.say}"; Sfx.play("pop", 0.5f); scope.launch { sayEn(a, u, l.w); sayEn(a, u, l.say) } }
                                else if (l == order[qi]) {
                                    Sfx.play("ding", 0.6f); msg = "对！${l.say}"
                                    if (qi + 1 >= order.size) result = true else { qi++; ask() }
                                } else { miss++; shakes += l.w; Sfx.play("buzz", 0.35f); msg = "这是 ${l.w}（${l.zh}）。再听一遍。"; ask() }
                            }.background(Color.White, CircleShape).border(3.dp, X.sun, CircleShape), contentAlignment = Alignment.Center) {
                            Text(l.flag, fontSize = 30.sp)
                        }
                    }
                }
            }
            if (!quiz) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    LANDS.forEach { l -> Text("${l.flag} ${l.w}", Modifier.weight(1f).press { msg = "${l.flag} ${l.w}（${l.zh}）：${l.say}"; scope.launch { sayEn(a, u, l.say) } }
                        .background(Color.White, RoundedCornerShape(14.dp)).padding(vertical = 10.dp), textAlign = TextAlign.Center, fontSize = 14.sp, color = X.text) }
                }
                BigButton("🎯 听音找一找", Modifier.fillMaxWidth(), color = X.mint) { quiz = true; msg = "听一听：他从哪里来？转一转地球，点出那面国旗。"; ask() }
            } else BigButton("🔊 再听一遍", Modifier.fillMaxWidth(), color = X.ink) { ask() }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, order.size), "小小环球旅行家！", "找了 ${order.size} 次，点错 $miss 次",
            onAgain = { game++; quiz = true }, onDone = { onFinish(starsByMiss(miss, order.size)) })
    }
}

/** 左右拖动（地球仪用）：只关心横向的位移。 */
private fun Modifier.hDrag(onDx: (Float) -> Unit): Modifier = this.pointerInput(Unit) {
    androidx.compose.foundation.gestures.detectHorizontalDragGestures { ch, dx -> ch.consume(); onDx(dx) }
}

private val NUMS = listOf("eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty")

/**
 * 数一数（网页版 TOY3D['下6'] t3Count，PEP 三下 Unit 6 How many?）：桌上摆着 11～20 个水果或风筝，
 * 听"How many … do you see?"，数一数，点出那个数（英文）。点一个东西它会跳一下、读出数到第几个。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun CountRoom(u: EnUnit, room: Room, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { (11..20).shuffled().take(5).map { n -> n to room.toys.random() } }
    var k by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var result by remember(game) { mutableStateOf(false) }
    val (n, toy) = rounds.getOrElse(k) { rounds.last() }
    val counted = remember(game, k) { mutableStateListOf<Int>() }
    val wrong = remember(game, k) { mutableStateListOf<Int>() }
    var right by remember(game, k) { mutableStateOf(false) }
    val opts = remember(game, k) { (listOf(n) + (11..20).filter { it != n }.shuffled().take(3)).shuffled() }
    val plural = if (toy.w.endsWith("y")) toy.w.dropLast(1) + "ies" else if (toy.w.endsWith("h")) toy.w + "es" else toy.w + "s"
    fun ask() = scope.launch { sayEn(a, u, "How many $plural do you see?") }
    androidx.compose.runtime.LaunchedEffect(game, k) { kotlinx.coroutines.delay(400); ask() }
    GameShell("🔢 ${room.name}", skyBg(Color(0xFFFFF3DD), Color(0xFFEFF7EE)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(k + 1).coerceAtMost(rounds.size)}/${rounds.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (right) "${NUMS[n - 11].replaceFirstChar { it.uppercase() }}! 一共 $n 个。" else "How many $plural do you see? 点一个数一个，数完选数字。",
                mood = if (right) Mood.CHEER else Mood.THINK, size = 52.dp)
            FlowRow(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(22.dp)).padding(10.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                repeat(n) { i ->
                    val hop = remember(game, k, i) { Animatable(0f) }
                    Box(Modifier.size(56.dp).offset { IntOffset(0, (-hop.value * 18).toInt()) }.press {
                        if (i !in counted) counted += i
                        val c = counted.size
                        scope.launch { hop.animateTo(1f, tween(120)); hop.animateTo(0f, spring(Spring.DampingRatioMediumBouncy)) }
                        Sfx.play("click", 0.4f)
                        if (c in 11..20) scope.launch { sayEn(a, u, NUMS[c - 11]) } else a.speaker.say(c.toString(), en = true)
                    }.background(if (i in counted) X.sunBg else Color.Transparent, CircleShape), contentAlignment = Alignment.Center) {
                        sprite("img/toys/${toy.img}.webp")?.let { Image(it, toy.w, Modifier.fillMaxSize().padding(4.dp), contentScale = ContentScale.Fit) }
                            ?: Text("🍎", fontSize = 30.sp)
                    }
                }
            }
            Text("已经数了 ${counted.size} 个", style = MaterialTheme.typography.bodyLarge, color = X.text2)
            opts.chunked(2).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { o ->
                        val st = when { right && o == n -> X.mintBg; o in wrong -> X.peach; else -> Color.White }
                        Column(Modifier.weight(1f).shakeOn(if (o in wrong) wrong.size else 0).press {
                            if (right || o in wrong) return@press
                            if (o == n) { right = true; Sfx.play("ding", 0.6f); scope.launch { sayEn(a, u, NUMS[n - 11]) } }
                            else { wrong += o; miss++; Sfx.play("buzz", 0.35f); scope.launch { sayEn(a, u, NUMS[o - 11]) } }
                        }.background(st, RoundedCornerShape(18.dp)).border(2.dp, X.line, RoundedCornerShape(18.dp)).padding(vertical = 10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("$o", fontSize = 26.sp, fontWeight = FontWeight.Bold, color = X.ink)
                            Text(NUMS[o - 11], fontSize = 16.sp, color = X.text2)
                        }
                    }
                }
            }
            if (right) BigButton(if (k + 1 >= rounds.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { if (k + 1 >= rounds.size) result = true else k++ }
            else BigButton("🔊 再听一遍", Modifier.fillMaxWidth(), color = X.ink) { ask() }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, rounds.size), "数数小能手！", "数了 ${rounds.size} 次，选错 $miss 次",
            onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, rounds.size)) })
    }
}
