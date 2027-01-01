package com.ailearn.xiaomo.ui.english

import android.graphics.BitmapFactory
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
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
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsOf
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import org.json.JSONObject
import kotlin.coroutines.resume
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/*
 * 3D 小屋（网页版 toys3d.js 外研上册的 5 间：颜料工坊、数字气球、文具小屋、我的教室、我的家人）。
 * 玩具是 Blender 渲染的（tools/blender_toys.py → assets/img/toys），摆在会转的圆台上：
 * 点一点听英文名字，"听音找一找"听英文找东西；教室里先点玩具再点地方，听 in / on / under / beside / in front of。
 */

/** 一样东西：w 英文，img 图片名，q 找一找时说的话，fb 找对了说的话，zh 中文。 */
data class Toy(val w: String, val img: String, val zh: String, val q: String? = null, val fb: String? = null)
data class Room(val name: String, val ico: String, val mode: String, val toys: List<Toy>)

object Rooms {
    private val NUMW = listOf("one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
    private val NUMZ = "一二三四五六七八九十"
    private val COLS = listOf("red" to "红色", "orange" to "橙色", "yellow" to "黄色", "green" to "绿色", "blue" to "蓝色",
        "purple" to "紫色", "pink" to "粉红色", "brown" to "棕色", "black" to "黑色", "white" to "白色")

    /** 3D 小屋：外研社三年级上册五间；三年级下册（PEP）三间（和网页 TOY3D['下2'/'下3'/'下5'] 一样，玩具图是 tools/android_toys_web.py 从网页渲染的）。 */
    fun of(unit: Int): Room? = when (com.ailearn.xiaomo.content.Shelf.of("en")) {
        com.ailearn.xiaomo.content.Shelf.HOME -> home(unit)
        "3x" -> when (unit) {
            2 -> Room("我的家人", "👪", "find", listOf("father" to "dad" to "爸爸", "mother" to "mum" to "妈妈", "grandfather" to "grandpa" to "爷爷；外公",
                "grandmother" to "grandma" to "奶奶；外婆", "brother" to "brother" to "哥哥；弟弟", "sister" to "sister" to "姐姐；妹妹",
                "man" to "uncle" to "男人", "woman" to "aunt" to "女人").map { (wi, z) -> Toy(wi.first, wi.second, z,
                    fb = if (wi.first == "man" || wi.first == "woman") "This is a ${wi.first}." else "This is my ${wi.first}.") })
            3 -> Room("动物园", "🦒", "find", listOf("tall" to "高的", "short" to "矮的", "fat" to "胖的", "thin" to "瘦的", "big" to "大的", "small" to "小的", "long" to "长的")
                .map { (w, z) -> Toy(w, w, z, q = "It's $w.") })
            1 -> Room("地球仪", "🌍", "globe", listOf(Toy("China", "", "中国"), Toy("UK", "", "英国"), Toy("Canada", "", "加拿大"), Toy("USA", "", "美国")))
            // 我的房间（Unit 4 Where is my car?）：用教室的书桌、椅子练 in / on / under
            4 -> Room("我的房间", "🧸", "where", listOf(Toy("car", "car", "小汽车"), Toy("ball", "ball", "球"), Toy("book", "book", "书"), Toy("schoolbag", "schoolbag", "书包")))
            6 -> Room("数一数", "🔢", "count", listOf(Toy("apple", "apple", "苹果"), Toy("pear", "pear", "梨"), Toy("orange", "orange", "橙子"),
                Toy("strawberry", "strawberry", "草莓"), Toy("banana", "banana", "香蕉")))
            5 -> Room("水果店", "🍓", "find", listOf("pear" to "梨", "apple" to "苹果", "orange" to "橙子", "banana" to "香蕉", "strawberry" to "草莓",
                "grape" to "葡萄", "watermelon" to "西瓜").map { (w, z) -> Toy(w, w, z) })
            else -> null
        }
        else -> null
    }

    private fun home(unit: Int): Room? = when (unit) {
        2 -> Room("颜料工坊", "🎨", "find", COLS.map { (w, z) -> Toy(w, "paint_$w", z, q = "Show me $w.") })
        3 -> Room("数字气球", "🎈", "find", NUMW.mapIndexed { i, w -> Toy(w, "balloon_${i + 1}", NUMZ[i].toString(), q = "Show me $w.") })
        4 -> Room("文具小屋", "🎒", "find", listOf(Toy("pencil", "pencil", "铅笔"), Toy("pen", "pen", "钢笔"), Toy("eraser", "eraser", "橡皮"),
            Toy("ruler", "ruler", "尺子"), Toy("book", "book", "书"), Toy("schoolbag", "schoolbag", "书包"), Toy("pencil case", "pencil_case", "笔袋")))
        5 -> Room("我的教室", "🏫", "where", listOf(Toy("ball", "ball", "球"), Toy("book", "book", "书"), Toy("car", "car", "小汽车"), Toy("schoolbag", "schoolbag", "书包")))
        6 -> Room("我的家人", "👪", "find", listOf("dad" to "爸爸", "mum" to "妈妈", "grandpa" to "爷爷；外公", "grandma" to "奶奶；外婆",
            "brother" to "哥哥；弟弟", "sister" to "姐姐；妹妹", "uncle" to "叔叔；舅舅", "aunt" to "阿姨；姑妈").map { (w, z) -> Toy(w, w, z, fb = "This is my $w.") })
        else -> null
    }
}

/** assets 里的一张图（后台解码）。 */
@Composable
internal fun sprite(path: String): ImageBitmap? {
    val ctx = LocalContext.current
    val b by produceState<ImageBitmap?>(null, path) {
        value = withContext(Dispatchers.IO) {
            // 先找自带的，再找这本书目录里的（books/3x/img/toys/…）
            (com.ailearn.xiaomo.content.Shelf.find(ctx, path) ?: path).let { p -> runCatching { ctx.assets.open(p).use { BitmapFactory.decodeStream(it)?.asImageBitmap() } }.getOrNull() }
        }
    }
    return b
}

/** 读英文：单词、句子有课本录音就放录音，没有就用英文语音读。读完才返回。 */
internal suspend fun sayEn(a: com.ailearn.xiaomo.XiaomoApp, u: EnUnit, text: String) {
    val norm = { s: String -> s.lowercase().replace(Regex("[^a-z ]"), "").trim() }
    val key = u.words.firstOrNull { norm(it.w) == norm(text) }?.a ?: u.sents.firstOrNull { norm(it.en) == norm(text) }?.a
    suspendCancellableCoroutine { c ->
        c.invokeOnCancellation { a.speaker.stop() }
        val done = { if (c.isActive) c.resume(Unit) }
        if (!a.speaker.play(key, "en", onDone = done)) a.speaker.say(text, en = true, onDone = done)
    }
}

@Composable
fun ToyRoom(u: EnUnit, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val room = Rooms.of(u.n) ?: return com.ailearn.xiaomo.ui.screens.EmptyHint("3D 小屋", onBack)
    ProvideAsk(remember(u.n) {
        Asks.unit("3D 小屋：${room.name}", "三年级英语（外研社）${u.label} ${u.title} 的 3D 小屋「${room.name}」。东西：" +
            room.toys.joinToString("、") { "${it.w}（${it.zh}）" } + if (room.mode == "where") "。孩子在练 in / on / under / beside / in front of。" else "。",
            listOf("这个用英语怎么说？", "教我用它说一句话", "Let's talk in English!"))
    })
    when (room.mode) {
        "where" -> WhereRoom(u, room, onFinish, onBack)
        "globe" -> GlobeRoom(u, room, onFinish, onBack)
        "count" -> CountRoom(u, room, onFinish, onBack)
        else -> FindRoom(u, room, onFinish, onBack)
    }
}

/** 圆台：东西摆一圈，手指左右拖可以转，"转起来"会自己慢慢转；前面的大、后面的小。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FindRoom(u: EnUnit, room: Room, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val n = room.toys.size
    var rot by remember { mutableFloatStateOf(0f) }
    var spin by remember { mutableStateOf(false) }
    val hops = remember { List(n) { Animatable(0f) } }
    val shakes = remember { List(n) { Animatable(0f) } }
    var label by remember { mutableIntStateOf(-1) }
    var msg by remember { mutableStateOf("点一点圆台上的东西，听听它的英文名字。") }
    var sub by remember { mutableStateOf("手指左右拖，圆台会转。也可以点下面的单词。") }
    var game by remember { mutableIntStateOf(0) }
    var playing by remember { mutableStateOf(false) }
    var target by remember { mutableIntStateOf(-1) }
    var answer by remember { mutableStateOf<CompletableDeferred<Int>?>(null) }
    var result by remember { mutableStateOf<Int?>(null) }
    var job by remember { mutableStateOf<kotlinx.coroutines.Job?>(null) }
    DisposableEffect(Unit) { onDispose { job?.cancel(); a.speaker.stop() } }
    LaunchedEffect(spin) { var last = 0L; while (spin) withFrameNanos { t -> if (last != 0L) rot += (t - last) / 1e9f * 0.5f; last = t } }

    fun hop(i: Int) = scope.launch { hops[i].snapTo(0f); hops[i].animateTo(1f, tween(160)); hops[i].animateTo(0f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow)) }
    fun shake(i: Int) = scope.launch { for (x in listOf(10f, -8f, 6f, -3f, 0f)) shakes[i].animateTo(x, tween(55)) }
    fun showLabel(i: Int) = scope.launch { label = i; delay(2600); if (label == i) label = -1 }
    /** 转到正前面。 */
    fun face(i: Int) = scope.launch {
        var t = -(2 * PI.toFloat() * i / n)
        while (t - rot > PI) t -= 2 * PI.toFloat(); while (rot - t > PI) t += 2 * PI.toFloat()
        val anim = Animatable(rot); anim.animateTo(t, tween(500)) { rot = value }
    }
    fun tap(i: Int) {
        val d = answer
        if (d != null) { d.complete(i); return }
        if (playing) return
        val t = room.toys[i]
        hop(i); showLabel(i); msg = t.w; sub = t.zh
        job?.cancel(); job = scope.launch { sayEn(a, u, t.w); t.fb?.let { delay(200); sayEn(a, u, it) } }
    }
    fun readAll() {
        job?.cancel(); playing = true
        job = scope.launch {
            for (i in 0 until n) { val t = room.toys[i]; face(i); hop(i); showLabel(i); msg = t.w; sub = t.zh; sayEn(a, u, t.w); delay(250) }
            playing = false
        }
    }
    fun findGame() {
        job?.cancel(); playing = true; spin = false
        job = scope.launch {
            val qs = (0 until n).shuffled().take(minOf(6, n))
            var good = 0
            for ((k, i) in qs.withIndex()) {
                val t = room.toys[i]; target = i
                msg = "👂 第 ${k + 1} / ${qs.size} 题：听一听，点出它！"; sub = ""
                sayEn(a, u, t.q ?: t.w)
                var miss = 0
                while (true) {
                    val d = CompletableDeferred<Int>(); answer = d
                    val got = d.await(); answer = null
                    if (got == i) break
                    miss++; Sfx.play("buzz", 0.4f); shake(got)
                    if (miss == 2) { face(i); hop(i); showLabel(i) }
                    launch { sayEn(a, u, t.q ?: t.w) }
                }
                if (miss == 0) good++
                Sfx.play("ding", 0.6f); hop(i); showLabel(i); msg = "✅ ${t.w}"; sub = t.zh
                sayEn(a, u, t.fb ?: t.w); delay(400)
            }
            target = -1; playing = false
            result = starsOf(good, qs.size)
            msg = "🎉 一次就找对 $good / ${qs.size} 个！"; sub = if (good >= qs.size - 1) "太厉害了！" else "再玩一次会更好"
        }
    }

    GameShell("${room.ico} 3D 小屋：${room.name}", skyBg(Color(0xFFFFF1DC), Color(0xFFEFF6FF)), onBack = { job?.cancel(); a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            BoxWithConstraints(Modifier.fillMaxWidth().height(330.dp).clip(RoundedCornerShape(26.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFFFFF8EC), Color(0xFFFCE7CF))))
                .pointerInput(Unit) { detectHorizontalDragGestures { ch, dx -> ch.consume(); rot += dx / size.width * 3.2f } }) {
                val w = maxWidth; val h = maxHeight
                val cx = w / 2; val cy = h * 0.62f; val rx = w * 0.36f; val ry = h * 0.2f
                // 渲染图四周留了白，框要比看上去的东西大一圈
                val base: Dp = (w * (if (n > 7) 0.33f else 0.4f)).coerceAtMost(150.dp)
                // 圆台
                Canvas(Modifier.fillMaxSize()) {
                    val c = Offset(cx.toPx(), cy.toPx() + 12.dp.toPx()); val r1 = rx.toPx() * 1.28f; val r2 = ry.toPx() * 1.55f
                    drawOval(Color(0x22000000), Offset(c.x - r1, c.y - r2 + 14.dp.toPx()), Size(r1 * 2, r2 * 2))
                    drawOval(Color(0xFFE3B98A), Offset(c.x - r1, c.y - r2 + 8.dp.toPx()), Size(r1 * 2, r2 * 2))
                    drawOval(Brush.radialGradient(listOf(Color(0xFFFFF4E2), Color(0xFFF3D3A8)), c, r1), Offset(c.x - r1, c.y - r2), Size(r1 * 2, r2 * 2))
                    drawOval(Color(0x55FFFFFF), Offset(c.x - r1 * 0.8f, c.y - r2 * 0.8f), Size(r1 * 1.6f, r2 * 1.6f), style = Stroke(2.dp.toPx()))
                }
                // 东西：按远近排，后面的先画
                val order = (0 until n).map { i -> val th = rot + 2 * PI.toFloat() * i / n; Triple(i, th, (cos(th) + 1) / 2) }.sortedBy { it.third }
                for ((i, th, depth) in order) androidx.compose.runtime.key(i) {
                    val s = base * (0.55f + 0.45f * depth)
                    val x = cx + rx * sin(th); val y = cy + ry * cos(th)
                    val t = room.toys[i]
                    Box(Modifier.offset { IntOffset(((x - s / 2).toPx() + shakes[i].value).roundToInt(), ((y - s * 0.9f).toPx() - hops[i].value * 28.dp.toPx()).roundToInt()) }
                        .size(s).pointerInput(i) { detectTapGestures { tap(i) } }) {
                        // 影子
                        Canvas(Modifier.fillMaxSize()) { drawOval(Color(0x2A000000), Offset(size.width * .18f, size.height * .86f), Size(size.width * .64f, size.height * .12f)) }
                        sprite("img/toys/${t.img}.webp")?.let { Image(it, t.w, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) }
                            ?: Text(t.w, Modifier.align(Alignment.Center), fontSize = 16.sp, color = X.text)
                    }
                    if (label == i) Text(t.w, Modifier.offset { IntOffset((x - 60.dp).toPx().roundToInt(), (y - s * 1.05f - 30.dp).toPx().roundToInt()) }
                        .size(120.dp, 34.dp).background(Color.White, RoundedCornerShape(17.dp)).border(2.dp, X.sun, RoundedCornerShape(17.dp)).padding(top = 4.dp),
                        fontSize = 19.sp, fontWeight = FontWeight.Bold, color = X.ink, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                }
            }
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(18.dp)).padding(horizontal = 14.dp, vertical = 10.dp)) {
                Text(msg, fontSize = 21.sp, fontWeight = FontWeight.SemiBold, color = X.text)
                if (sub.isNotBlank()) Text(sub, style = MaterialTheme.typography.titleMedium, color = X.text2)
            }
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SoftButton("🎯 听音找一找", color = X.coral, enabled = !playing) { findGame() }
                SoftButton("🔊 全部读一遍", enabled = !playing) { readAll() }
                SoftButton(if (spin) "⏸ 停下" else "↻ 转起来") { spin = !spin }
                if (playing) SoftButton("⏹") { job?.cancel(); answer = null; playing = false; target = -1; a.speaker.stop(); msg = "停下来了。"; sub = "" }
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                room.toys.forEachIndexed { i, t ->
                    Text(t.w, Modifier.press { face(i); tap(i) }.background(Color.White, RoundedCornerShape(14.dp)).border(1.dp, X.line, RoundedCornerShape(14.dp))
                        .padding(horizontal = 12.dp, vertical = 7.dp), fontSize = 18.sp, color = X.ink)
                }
            }
            Box(Modifier.heightIn(min = 20.dp))
        }
        result?.let { st -> GameResult(st, "找得真准！", msg.removePrefix("🎉 "), onAgain = { result = null; game++; findGame() }, onDone = { onFinish(st) }) }
    }
}
