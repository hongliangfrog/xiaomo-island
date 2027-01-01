package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

/* 纸盒展开（一 观察物体 · 长方体纸盒的展开）：先猜一张展开图能不能围成正方体，再真的折一折（3D，手指拖动可以转着看）。
   折法：从连得最多的那一面开始，每一面绕着和"上一面"相连的那条边往里折（罗德里格斯旋转），折不成时会看到两个面叠在一起、空着一个面。 */

private data class V3(val x: Float, val y: Float, val z: Float) {
    operator fun plus(o: V3) = V3(x + o.x, y + o.y, z + o.z)
    operator fun minus(o: V3) = V3(x - o.x, y - o.y, z - o.z)
    operator fun times(k: Float) = V3(x * k, y * k, z * k)
    fun dot(o: V3) = x * o.x + y * o.y + z * o.z
    fun cross(o: V3) = V3(y * o.z - z * o.y, z * o.x - x * o.z, x * o.y - y * o.x)
    fun len() = kotlin.math.sqrt(dot(this))
}

/** 绕过点 p、方向 k（单位向量）的轴转 t 弧度。 */
private fun V3.rot(p: V3, k: V3, t: Float): V3 {
    val v = this - p; val c = cos(t); val s = sin(t)
    return p + v * c + k.cross(v) * s + k * (k.dot(v) * (1 - c))
}

private data class NetDef(val cells: List<Pair<Int, Int>>, val ok: Boolean, val why: String)

private val NETS = listOf(
    NetDef(listOf(1 to 0, 0 to 1, 1 to 1, 2 to 1, 3 to 1, 1 to 2), true, "中间一行 4 个，上下各 1 个（1-4-1 型）"),
    NetDef(listOf(0 to 0, 0 to 1, 1 to 1, 2 to 1, 3 to 1, 3 to 2), true, "中间一行 4 个，上下各 1 个（1-4-1 型）"),
    NetDef(listOf(0 to 0, 1 to 0, 1 to 1, 2 to 1, 3 to 1, 3 to 2), true, "2-3-1 型"),
    NetDef(listOf(0 to 0, 1 to 0, 1 to 1, 2 to 1, 2 to 2, 3 to 2), true, "像台阶一样 2-2-2"),
    NetDef(listOf(0 to 0, 1 to 0, 2 to 0, 2 to 1, 3 to 1, 4 to 1), true, "两行各 3 个错开（3-3 型）"),
    NetDef(listOf(0 to 0, 1 to 0, 0 to 1, 1 to 1, 2 to 1, 3 to 1), false, "里面有“田”字形，折起来会重叠"),
    NetDef(listOf(0 to 1, 1 to 1, 2 to 1, 3 to 1, 4 to 1, 2 to 0), false, "一行连着 5 个，第 5 个会和第 1 个重叠"),
    NetDef(listOf(0 to 0, 2 to 0, 0 to 1, 1 to 1, 2 to 1, 1 to 2), false, "上面两个面会折到同一边，叠在一起"),
)

private val FACE_COL = listOf(0xFFFFD98A, 0xFF9DC3E6, 0xFFF7B6A3, 0xFFBFE0C8, 0xFFD8C7E8, 0xFFFFC5DD).map { Color(it) }

/** 折到 th 弧度时每个面的 4 个角。返回 (角, 法线)。 */
private fun foldNet(cells: List<Pair<Int, Int>>, th: Float): List<Pair<List<V3>, V3>> {
    val n = cells.size
    val pts = cells.map { (x, y) -> mutableListOf(V3(x.toFloat(), y.toFloat(), 0f), V3(x + 1f, y.toFloat(), 0f), V3(x + 1f, y + 1f, 0f), V3(x.toFloat(), y + 1f, 0f)) }
    val nrm = MutableList(n) { V3(0f, 0f, 1f) }
    val adj = List(n) { i -> (0 until n).filter { j -> abs(cells[i].first - cells[j].first) + abs(cells[i].second - cells[j].second) == 1 } }
    val root = (0 until n).maxByOrNull { adj[it].size * 10 - it } ?: 0
    val par = HashMap<Int, Int?>().apply { put(root, null) }
    val order = mutableListOf(root); var qi = 0
    while (qi < order.size) { val u = order[qi++]; for (v in adj[u]) if (v !in par) { par[v] = u; order += v } }
    fun sub(i: Int): List<Int> = listOf(i) + par.filter { it.value == i }.keys.flatMap { sub(it) }
    for (f in order.drop(1)) {
        val p = par[f] ?: continue
        val sh = pts[f].filter { c -> pts[p].any { (it - c).len() < 1e-3f } }
        if (sh.size < 2) continue
        val e1 = sh[0]; val k = (sh[1] - e1) * (1f / (sh[1] - e1).len())
        val cen = pts[f].reduce { acc, v -> acc + v } * 0.25f
        val sign = if ((cen.rot(e1, k, 0.1f) - cen).dot(nrm[p]) > 0) 1f else -1f
        for (i in sub(f)) { for (j in 0 until 4) pts[i][j] = pts[i][j].rot(e1, k, sign * th); nrm[i] = nrm[i].rot(V3(0f, 0f, 0f), k, sign * th) }
    }
    return List(n) { pts[it] to nrm[it] }
}

/** 完全折好以后，6 个面的中心是不是都不一样（能围成正方体）。 */
private fun foldsToCube(cells: List<Pair<Int, Int>>): Boolean =
    foldNet(cells, (PI / 2).toFloat()).map { (p, _) -> p.reduce { a, v -> a + v } * 0.25f }.map { Triple(Math.round(it.x * 2), Math.round(it.y * 2), Math.round(it.z * 2)) }.toSet().size == 6

/** 3D 视图：斜着从前上方看，yaw/pitch 可以拖动改变；远的面先画（画家算法），背着我们的一面暗一点。 */
@Composable
private fun NetView(cells: List<Pair<Int, Int>>, th: Float, yaw: Float, pitch: Float, modifier: Modifier = Modifier) {
    Canvas(modifier) {
        val faces = foldNet(cells, th)
        val all = faces.flatMap { it.first }
        val c = all.reduce { a, v -> a + v } * (1f / all.size)
        val cy = cos(yaw); val sy = sin(yaw); val cp = cos(pitch); val sp = sin(pitch)
        fun cam(v: V3): Triple<Float, Float, Float> {
            val p = v - c
            val x1 = p.x * cy - p.y * sy; val y1 = p.x * sy + p.y * cy
            return Triple(x1, -(y1 * sp + p.z * cp), y1 * cp - p.z * sp)   // 屏幕 x、屏幕 y（向下）、深度（越大越远）
        }
        val span = all.map { cam(it) }.let { ps -> maxOf(ps.maxOf { it.first } - ps.minOf { it.first }, ps.maxOf { it.second } - ps.minOf { it.second }, 2.5f) }
        val k = minOf(size.width, size.height) * 0.78f / span
        val view = V3(0f, cp, -sp)
        faces.mapIndexed { i, (p, n) -> Triple(i, p.map { cam(it) }, n) }.sortedByDescending { (_, ps, _) -> ps.sumOf { it.third.toDouble() } }.forEach { (i, ps, n) ->
            val nn = V3(n.x * cy - n.y * sy, n.x * sy + n.y * cy, n.z)
            val lit = 0.72f + 0.28f * abs(nn.dot(view))
            val col = FACE_COL[i % FACE_COL.size].let { Color(it.red * lit, it.green * lit, it.blue * lit) }
            val path = Path().apply { ps.forEachIndexed { j, (x, y, _) -> val o = Offset(size.width / 2 + x * k, size.height / 2 + y * k); if (j == 0) moveTo(o.x, o.y) else lineTo(o.x, o.y) }; close() }
            drawPath(path, col.copy(alpha = 0.93f))
            drawPath(path, Color(0xFF5B4636), style = Stroke(3f))
        }
    }
}

/** 一张展开图的小图标。 */
@Composable
private fun NetIcon(cells: List<Pair<Int, Int>>, modifier: Modifier) {
    Canvas(modifier) {
        val w = cells.maxOf { it.first } + 1; val h = cells.maxOf { it.second } + 1
        val u = minOf(size.width / w, size.height / h)
        val ox = (size.width - w * u) / 2; val oy = (size.height - h * u) / 2
        cells.forEachIndexed { i, (x, y) ->
            drawRect(FACE_COL[i % FACE_COL.size], Offset(ox + x * u + 1, oy + y * u + 1), androidx.compose.ui.geometry.Size(u - 2, u - 2))
        }
    }
}

/** 6 张展开图（4 张能围成、2 张不能，顺序打乱）：先猜，再折一折看看。猜对的越多星星越多。 */
@Composable
fun NetLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    var game by remember { mutableIntStateOf(0) }
    val nets = remember(game) { (NETS.filter { it.ok }.shuffled().take(4) + NETS.filter { !it.ok }.shuffled().take(2)).shuffled() }
    var qi by remember(game) { mutableIntStateOf(0) }
    var guess by remember(game, qi) { mutableStateOf<Boolean?>(null) }
    var right by remember(game) { mutableIntStateOf(0) }
    val th = remember(game, qi) { Animatable(0f) }
    var yaw by remember { mutableFloatStateOf(-0.45f) }
    var pitch by remember { mutableFloatStateOf(0.95f) }
    val net = nets.getOrNull(qi)
    val folded = th.value > 1.5f
    val finished = qi >= nets.size
    val stars = when { right >= nets.size -> 3; right >= nets.size - 2 -> 2; else -> 1 }
    fun fold() = scope.launch { th.animateTo((PI / 2).toFloat(), tween(1800)) }
    LaunchedEffect(game, qi) { if (net != null) a.speaker.say("你猜：这张展开图能折成一个正方体吗？") }
    LaunchedEffect(folded) {
        if (folded && net != null && guess != null) {
            val ok = foldsToCube(net.cells)
            a.speaker.say((if (guess == ok) "猜对了！" else "你看，") + if (ok) "6 个面正好围成一个正方体。" else "有两个面叠在一起了，还空着一个面，折不成正方体。${net.why}。")
        }
    }
    ProvideAsk(remember(qi) {
        Asks.unit("纸盒展开", "孩子在折正方体的展开图，先猜能不能围成正方体，再看 3D 折起来。规律：正方体有 6 个面；展开图里不能有“田”字形；一行最多连着 4 个；相对的两个面在展开图里不相连。" +
            (net?.let { "这一张：${if (it.ok) "能" else "不能"}围成，${it.why}。" } ?: ""), listOf("怎样一眼看出能不能折成？", "相对的两个面在哪里？", "长方体纸盒剪开是什么样？"))
    })
    GameShell("📦 纸盒展开", skyBg(Color(0xFFFFF6EA), Color(0xFFE6F2FF)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${minOf(qi + 1, nets.size)}/${nets.size}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        if (net != null) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            val ok = foldsToCube(net.cells)
            XiaomoSays(when {
                guess == null -> "你猜：这张展开图能折成一个正方体吗？先猜，再折一折。"
                !folded -> "折起来看看！也可以拖动下面的滑块慢慢折。"
                ok -> (if (guess == true) "猜对了！" else "原来可以！") + "6 个面正好围成一个正方体。"
                else -> (if (guess == false) "猜对了！" else "你看，") + "有两个面叠在一起了：${net.why}。"
            }, mood = if (folded) (if (guess == ok) Mood.CHEER else Mood.THINK) else Mood.HAPPY, size = 52.dp)
            NetView(net.cells, th.value, yaw, pitch, Modifier.fillMaxWidth().height(300.dp).background(Color.White, RoundedCornerShape(20.dp))
                .pointerInput(Unit) { detectDragGestures { _, d -> yaw -= d.x / 220f; pitch = (pitch + d.y / 260f).coerceIn(0.25f, 1.45f) } })
            Text("用手指拖一拖，可以转着看。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
            if (guess == null) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                BigButton("能 ✓", Modifier.weight(1f), color = X.mint) { guess = true; if (ok) right++; fold() }
                BigButton("不能 ✗", Modifier.weight(1f), color = X.coral) { guess = false; if (!ok) right++; fold() }
            } else {
                Slider(th.value, { v -> scope.launch { th.snapTo(v) } }, valueRange = 0f..(PI / 2).toFloat())
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    SoftButton("↺ 展开", Modifier.weight(1f)) { scope.launch { th.animateTo(0f, tween(900)) } }
                    SoftButton("▶ 折起来", Modifier.weight(1f)) { fold() }
                }
                if (folded) BigButton(if (qi + 1 < nets.size) "下一张 →" else "完成 ✓", Modifier.fillMaxWidth(), color = X.mint) {
                    a.speaker.stop(); qi++; if (qi >= nets.size) Sfx.play("win", .7f)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { nets.forEachIndexed { i, n -> NetIcon(n.cells, Modifier.size(44.dp).background(if (i == qi) X.sunBg else Color.White, RoundedCornerShape(8.dp))) } }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "展开图小专家！", "猜对了 $right / ${nets.size} 张。记住：不能有“田”字形，一行最多连着 4 个，相对的两个面不相连。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
