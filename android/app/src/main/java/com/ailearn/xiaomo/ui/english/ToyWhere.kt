package com.ailearn.xiaomo.ui.english

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsOf
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject

private val PZH = mapOf("on the desk" to "书桌上", "in the desk" to "书桌里", "under the desk" to "书桌下", "on the chair" to "椅子上",
    "under the chair" to "椅子下", "beside the chair" to "椅子旁边", "in front of the window" to "窗户前面")

/** 教室里的一个地方：画面上的点（0～1）、0.6 米在画面上有多高、点哪块算这里（外框）。 */
private class Place(val name: String, val x: Float, val y: Float, val h: Float, val box: List<Float>)

private fun loadPlaces(ctx: android.content.Context): Map<String, Place> = runCatching {
    val o = JSONObject(ctx.assets.open("img/toys/room.json").bufferedReader().use { it.readText() })
    o.keys().asSequence().associateWith { k ->
        val p = o.getJSONObject(k); val b = p.optJSONArray("box")
        Place(k, p.getDouble("x").toFloat(), p.getDouble("y").toFloat(), p.getDouble("h").toFloat(), if (b == null) emptyList() else List(4) { b.getDouble(it).toFloat() })
    }
}.getOrDefault(emptyMap())

/**
 * 我的教室（Unit 5 In my classroom）：先点一个玩具，再点书桌、椅子、窗户前……玩具飞过去，听 "It's under the desk."；
 * "听口令放玩具"：听 "Put the ball under the desk."，照着放。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun WhereRoom(u: EnUnit, room: Room, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val places = remember { loadPlaces(ctx) }
    val spots = places.values.filter { it.box.size == 4 }
    val tray = places["tray"]
    val n = room.toys.size
    val homeOf = { i: Int -> Offset((tray?.x ?: 0.45f) + (i - (n - 1) / 2f) * 0.13f, tray?.y ?: 0.93f) }
    val pos = remember { List(n) { i -> Animatable(homeOf(i), Offset.VectorConverter) } }
    val at = remember { mutableStateListOf<String?>().apply { repeat(n) { add(null) } } }
    var sel by remember { mutableIntStateOf(-1) }
    var msg by remember { mutableStateOf("先点一个玩具，再点书桌、椅子或者窗户前面，听听它在哪儿。") }
    var sub by remember { mutableStateOf("on 在……上面 · in 在……里面 · under 在……下面 · beside 在……旁边 · in front of 在……前面") }
    var playing by remember { mutableStateOf(false) }
    var answer by remember { mutableStateOf<CompletableDeferred<Pair<Int, String>>?>(null) }
    var result by remember { mutableStateOf<Int?>(null) }
    var job by remember { mutableStateOf<kotlinx.coroutines.Job?>(null) }
    var flash by remember { mutableStateOf<String?>(null) }
    DisposableEffect(Unit) { onDispose { job?.cancel(); a.speaker.stop() } }

    /** 放到某个地方：同一个地方已经有东西就往旁边挪一点。 */
    suspend fun moveTo(i: Int, p: Place) {
        val k = (0 until n).count { it != i && at[it] == p.name }
        at[i] = p.name
        val dst = Offset(p.x + k * 0.05f, p.y)
        val up = Offset((pos[i].value.x + dst.x) / 2, minOf(pos[i].value.y, dst.y) - 0.18f)
        pos[i].animateTo(up, tween(260)); pos[i].animateTo(dst, tween(320))
        Sfx.play("pop", 0.4f)
    }
    fun tapToy(i: Int) {
        if (playing && answer == null) return
        sel = i; Sfx.play("click", 0.4f)
        val t = room.toys[i]
        msg = "选中了 ${t.w}，再点一个地方。"; sub = t.zh
        if (answer == null) scope.launch { sayEn(a, u, t.w) }
    }
    fun tapAt(fx: Float, fy: Float) {
        val hit = spots.filter { fx in it.box[0]..it.box[2] && fy in it.box[1]..it.box[3] }
            .minByOrNull { (it.x - fx) * (it.x - fx) + (it.y - fy) * (it.y - fy) } ?: return
        val i = sel
        if (i < 0) { msg = "先点一个玩具（ball / book / car / schoolbag），再点地方。"; sub = ""; return }
        sel = -1; flash = hit.name
        scope.launch { delay(500); if (flash == hit.name) flash = null }
        val d = answer
        val j = scope.launch {
            moveTo(i, hit)
            if (d != null) { d.complete(i to hit.name); return@launch }
            val t = room.toys[i]
            msg = "The ${t.w} is ${hit.name}."; sub = "${t.zh}在${PZH[hit.name]}"
            sayEn(a, u, "It's ${hit.name}.")
        }
        if (d == null) { job?.cancel(); job = j }
    }

    fun commandGame() {
        job?.cancel(); playing = true; sel = -1
        job = scope.launch {
            var good = 0
            val names = spots.map { it.name }
            val qs = List(5) { room.toys.indices.random() to names.random() }
            for ((k, q) in qs.withIndex()) {
                val (i, p) = q; val t = room.toys[i]
                val line = "Put the ${t.w} $p."
                msg = "👂 第 ${k + 1} / 5 题：听口令，把玩具放到对的地方"; sub = "先点玩具，再点地方"
                sayEn(a, u, line)
                var miss = 0
                while (true) {
                    val d = CompletableDeferred<Pair<Int, String>>(); answer = d
                    val (gi, gp) = d.await(); answer = null
                    if (gi == i && gp == p) break
                    miss++; Sfx.play("buzz", 0.4f)
                    msg = "不对哦，再听一遍" + if (miss >= 2) "：$line" else "。"; sub = if (miss >= 2) "${t.zh} → ${PZH[p]}" else ""
                    sayEn(a, u, line)
                }
                if (miss == 0) good++
                Sfx.play("ding", 0.6f)
                msg = "✅ $line"; sub = "把${t.zh}放在${PZH[p]}"
                sayEn(a, u, "It's $p."); delay(400)
            }
            playing = false
            result = starsOf(good, 5)
            msg = "🎉 一次就放对 $good / 5 个！"; sub = ""
        }
    }

    GameShell("${room.ico} 3D 小屋：${room.name}", skyBg(Color(0xFFFFF1DC), Color(0xFFEFF6FF)), onBack = { job?.cancel(); a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            BoxWithConstraints(Modifier.fillMaxWidth().aspectRatio(1.6f).clip(RoundedCornerShape(22.dp))
                .pointerInput(spots) { detectTapGestures { p -> tapAt(p.x / size.width, p.y / size.height) } }) {
                val w = maxWidth; val h = maxHeight
                sprite("img/toys/room.webp")?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds) }
                    ?: Box(Modifier.fillMaxSize().background(Color(0xFFF4EBDD)))
                // 刚放上去的地方闪一下
                flash?.let { f -> places[f]?.box?.takeIf { it.size == 4 }?.let { b ->
                    Box(Modifier.offset(w * b[0], h * b[1]).size(w * (b[2] - b[0]), h * (b[3] - b[1])).background(Color(0x40FFC94A), RoundedCornerShape(10.dp)))
                } }
                room.toys.forEachIndexed { i, t ->
                    val p = pos[i].value
                    // 玩具在画面上多大：跟着所在地方的远近变（夸张一点，孩子看得清），在抽屉格里小一点
                    val ph = at[i]?.let { places[it]?.h } ?: (tray?.h ?: 0.14f)
                    val s = h * ph * (if (at[i] == "in the desk") 0.75f else 1.35f)
                    Box(Modifier.offset(w * p.x - s / 2, h * p.y - s * 0.95f).size(s)
                        .then(if (sel == i) Modifier.background(Color(0x55FFC94A), RoundedCornerShape(50)) else Modifier)
                        .pointerInput(i) { detectTapGestures { tapToy(i) } }) {
                        sprite("img/toys/${t.img}.webp")?.let { Image(it, t.w, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) }
                    }
                }
            }
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(18.dp)).padding(horizontal = 14.dp, vertical = 10.dp)) {
                Text(msg, fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = X.text)
                if (sub.isNotBlank()) Text(sub, style = MaterialTheme.typography.bodyLarge, color = X.text2)
            }
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SoftButton("🎯 听口令放玩具", color = X.coral, enabled = !playing) { commandGame() }
                SoftButton("↩ 玩具放回去", enabled = !playing) {
                    sel = -1; scope.launch { for (i in 0 until n) { at[i] = null; pos[i].animateTo(homeOf(i), tween(300)) } }
                }
                if (playing) SoftButton("⏹") { job?.cancel(); answer = null; playing = false; a.speaker.stop(); msg = "停下来了。"; sub = "" }
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("in", "on", "under", "beside", "in front of", "desk", "chair", "window").forEach { wd ->
                    Text(wd, Modifier.press { scope.launch { sayEn(a, u, wd) }; msg = wd; sub = u.words.firstOrNull { it.w == wd }?.zh.orEmpty() }
                        .background(Color.White, RoundedCornerShape(14.dp)).border(1.dp, X.line, RoundedCornerShape(14.dp)).padding(horizontal = 12.dp, vertical = 7.dp),
                        fontSize = 18.sp, color = X.ink)
                }
            }
            Box(Modifier.heightIn(min = 20.dp))
        }
        result?.let { st -> GameResult(st, "放得真准！", msg.removePrefix("🎉 "), onAgain = { result = null; commandGame() }, onDone = { onFinish(st) }) }
    }
}
