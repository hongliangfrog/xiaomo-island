package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.learn.math.Views
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.VisualView
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.random.Random

private class Face(val pts: Array<Offset>, val depth: Float, val color: Color)

/** 看的方向：前面 (0°,0°)、左面 (90°,0°)、上面 (0°,90°)、斜着看。 */
val VIEW_ANGLES = listOf(0f to 0f, 90f to 0f, 0f to 90f, -32f to 26f)

/**
 * 一堆小正方体的实时 3D 画面（正投影，和"从前面看到的形状"一一对应）。
 * h[r][c]：r=0 是最后一排；yaw 左右转、pitch 上下翻（单位：度）。
 */
@Composable
fun Blocks3D(h: List<List<Int>>, yaw: Float, pitch: Float, modifier: Modifier = Modifier) {
    Canvas(modifier) {
        val rows = h.size; val cols = h[0].size; val maxH = h.maxOf { it.max() }.coerceAtLeast(1)
        val cx = cols / 2f; val cz = rows / 2f; val cy = maxH / 2f
        val ry = Math.toRadians(yaw.toDouble()); val rx = Math.toRadians(pitch.toDouble())
        val cyw = cos(ry).toFloat(); val syw = sin(ry).toFloat(); val cp = cos(rx).toFloat(); val sp = sin(rx).toFloat()
        val rad = sqrt((cols * cols + rows * rows + maxH * maxH).toFloat()) / 2f
        val s = min(size.width, size.height) * 0.44f / rad
        val ox = size.width / 2f; val oy = size.height / 2f
        // 世界坐标：x 向右（列），y 向上（层），z 朝着前面看的人（行号越大越近）
        fun px(x: Float, y: Float, z: Float): Offset {
            val x1 = x * cyw + z * syw; val z1 = -x * syw + z * cyw
            val y2 = y * cp - z1 * sp
            return Offset(ox + x1 * s, oy - y2 * s)
        }
        fun depth(x: Float, y: Float, z: Float): Float { val z1 = -x * syw + z * cyw; return y * sp + z1 * cp }
        fun nz(nx: Float, ny: Float, nzz: Float): Float { val z1 = -nx * syw + nzz * cyw; return ny * sp + z1 * cp }
        fun occ(r: Int, c: Int, z: Int) = r in 0 until rows && c in 0 until cols && z >= 0 && z < h[r][c]
        // 地面的影子
        val g = listOf(px(-cx - .3f, -cy, -cz - .3f), px(cx + .3f, -cy, -cz - .3f), px(cx + .3f, -cy, cz + .3f), px(-cx - .3f, -cy, cz + .3f))
        if (pitch > 3f) drawPath(Path().apply { moveTo(g[0].x, g[0].y); g.drop(1).forEach { lineTo(it.x, it.y) }; close() }, Color(0x22000000))
        val faces = ArrayList<Face>()
        val top = Color(0xFFFFE08A); val frontC = Color(0xFFFFC94A); val side = Color(0xFFF0AF2E); val back = Color(0xFFE29F27); val bottom = Color(0xFFC98A1F)
        for (r in 0 until rows) for (c in 0 until cols) for (z in 0 until h[r][c]) {
            val x0 = c - cx; val y0 = z - cy; val z0 = r - cz
            fun face(nx: Float, ny: Float, nzz: Float, nb: Boolean, color: Color, vararg p: Triple<Float, Float, Float>) {
                if (nb || nz(nx, ny, nzz) <= 0.002f) return
                val pts = Array(p.size) { px(p[it].first, p[it].second, p[it].third) }
                val d = p.sumOf { depth(it.first, it.second, it.third).toDouble() }.toFloat() / p.size
                // 越正对着看的人越亮一点
                val lit = 0.82f + 0.18f * nz(nx, ny, nzz)
                faces += Face(pts, d, color.copy(red = (color.red * lit).coerceAtMost(1f), green = (color.green * lit).coerceAtMost(1f), blue = (color.blue * lit).coerceAtMost(1f)))
            }
            val x1 = x0 + 1; val y1 = y0 + 1; val z1 = z0 + 1
            face(0f, 0f, 1f, occ(r + 1, c, z), frontC, Triple(x0, y0, z1), Triple(x1, y0, z1), Triple(x1, y1, z1), Triple(x0, y1, z1))
            face(0f, 0f, -1f, occ(r - 1, c, z), back, Triple(x1, y0, z0), Triple(x0, y0, z0), Triple(x0, y1, z0), Triple(x1, y1, z0))
            face(1f, 0f, 0f, occ(r, c + 1, z), side, Triple(x1, y0, z1), Triple(x1, y0, z0), Triple(x1, y1, z0), Triple(x1, y1, z1))
            face(-1f, 0f, 0f, occ(r, c - 1, z), side, Triple(x0, y0, z0), Triple(x0, y0, z1), Triple(x0, y1, z1), Triple(x0, y1, z0))
            face(0f, 1f, 0f, occ(r, c, z + 1), top, Triple(x0, y1, z1), Triple(x1, y1, z1), Triple(x1, y1, z0), Triple(x0, y1, z0))
            face(0f, -1f, 0f, occ(r, c, z - 1) || z == 0, bottom, Triple(x0, y0, z0), Triple(x1, y0, z0), Triple(x1, y0, z1), Triple(x0, y0, z1))
        }
        faces.sortBy { it.depth }
        val edge = Color(0xFF5B4426).copy(alpha = .75f)
        for (f in faces) {
            val path = Path().apply { moveTo(f.pts[0].x, f.pts[0].y); for (i in 1 until f.pts.size) lineTo(f.pts[i].x, f.pts[i].y); close() }
            drawPath(path, f.color)
            drawPath(path, edge, style = Stroke(2.4f))
        }
    }
}

/**
 * 3D 积木：观察物体。小正方体堆可以用手指转着看，也可以一键转到前面、左面、上面。
 * 每轮问"从某个方向看到的是哪个图形"，选完镜头会转到那个方向，让孩子亲眼验证。
 */
@Composable
fun CubeGame(onFinish: (Int) -> Unit, onBack: () -> Unit, rounds: Int = 5) {
    val a = app()
    val scope = rememberCoroutineScope()
    var game by remember { mutableIntStateOf(0) }
    val qs = remember(game) {
        val rnd = Random(System.nanoTime())
        generateSequence { Views.dir(rnd) }.filter { it.visual is Visual.Blocks }.take(rounds).toList()
    }
    var qi by remember(game) { mutableIntStateOf(0) }
    var firstOk by remember(game) { mutableIntStateOf(0) }
    var tries by remember(qi, game) { mutableIntStateOf(0) }
    var picked by remember(qi, game) { mutableStateOf<Int?>(null) }
    var solved by remember(qi, game) { mutableStateOf(false) }
    var msg by remember(qi, game) { mutableStateOf("用手指转一转，看清楚再选。") }
    var done by remember(game) { mutableStateOf(false) }
    val yaw = remember { Animatable(VIEW_ANGLES[3].first) }
    val pitch = remember { Animatable(VIEW_ANGLES[3].second) }
    val q: Q? = qs.getOrNull(qi)
    val h = (q?.visual as? Visual.Blocks)?.h
    val k = q?.let { x -> Views.DIRS.indexOfFirst { it in x.prompt } }?.coerceAtLeast(0) ?: 0
    val ans = q?.ans as? Ans.Choice
    q?.let { ProvideAsk(remember(qi, solved) { Asks.quiz("3D 积木：观察物体", it, solved, ans?.let { c -> "图${c.correct + 1}" }.orEmpty(), null, null) }) }

    fun turn(i: Int) = scope.launch {
        val (y, p) = VIEW_ANGLES[i]
        // 走近的那条路转过去
        var target = y; while (target - yaw.value > 180f) target -= 360f; while (yaw.value - target > 180f) target += 360f
        launch { yaw.animateTo(target, tween(650)) }
        pitch.animateTo(p, tween(650))
    }
    fun pick(i: Int) {
        val c = ans ?: return
        val qq = q ?: return
        if (solved) return
        picked = i
        val ok = i == c.correct
        a.learner.recordQ(qq, "图${i + 1}", ok, null, hinted = false, firstTry = tries == 0, bugIn = c.bugs[i])
        if (ok) {
            if (tries == 0) firstOk++
            solved = true; Sfx.play("ding", 0.7f)
            msg = "对！你看，从${Views.DIRS[k]}看就是这个形状。"
        } else {
            tries++; Sfx.play("buzz", 0.4f)
            msg = "我们一起转到${Views.DIRS[k]}看一看，再选一次？"
        }
        turn(k)
    }

    GameShell("3D 积木：观察物体", skyBg(Color(0xFFE3F2FF), Color(0xFFFFF6EA)), onBack = onBack,
        hud = { Text("${(qi + 1).coerceAtMost(rounds)}/$rounds", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (q != null && h != null && ans != null && !done) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("这堆小正方体，从${Views.DIRS[k]}看到的是哪个图形？", style = MaterialTheme.typography.titleLarge, color = X.text)
            Box(Modifier.fillMaxWidth().height(270.dp).background(Color.White, RoundedCornerShape(24.dp))
                .pointerInput(qi) {
                    detectDragGestures { change, d ->
                        change.consume()
                        scope.launch { yaw.snapTo(yaw.value - d.x * 0.45f); pitch.snapTo((pitch.value + d.y * 0.45f).coerceIn(-12f, 90f)) }
                    }
                }) {
                Blocks3D(h, yaw.value, pitch.value, Modifier.fillMaxSize().padding(8.dp))
                Text("👆 拖动可以转", Modifier.align(Alignment.BottomEnd).padding(10.dp), style = MaterialTheme.typography.bodyMedium, color = X.text2)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("从前面看", "从左面看", "从上面看", "斜着看").forEachIndexed { i, t ->
                    val on = abs(yaw.value - VIEW_ANGLES[i].first) % 360f < 2f && abs(pitch.value - VIEW_ANGLES[i].second) < 2f
                    Text(t, Modifier.weight(1f).press { turn(i) }.background(if (on) X.ink else Color.White, RoundedCornerShape(14.dp)).padding(vertical = 10.dp),
                        color = if (on) Color.White else X.ink, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
                }
            }
            Text(msg, style = MaterialTheme.typography.titleMedium, color = if (solved) X.mint else X.text2)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                ans.vis.forEachIndexed { i, v ->
                    val state = when { solved && i == ans.correct -> 1; picked == i && i != ans.correct -> -1; else -> 0 }
                    Box(Modifier.weight(1f).heightIn(min = 100.dp).press { pick(i) }
                        .background(when (state) { 1 -> X.mintBg; -1 -> X.peach; else -> Color.White }, RoundedCornerShape(18.dp))
                        .border(2.dp, if (state == 1) X.mint else X.line, RoundedCornerShape(18.dp)).padding(8.dp), contentAlignment = Alignment.Center) {
                        VisualView(v, small = true)
                    }
                }
            }
            if (solved) BigButton(if (qi + 1 < rounds) "下一堆 →" else "完成 →", Modifier.fillMaxWidth(), color = X.mint) {
                if (qi + 1 >= qs.size) done = true else { qi++; turn(3) }
            }
        }
        if (done) GameResult(starsOf(firstOk, rounds), "观察小能手！", "一次就选对 $firstOk / $rounds 堆", onAgain = { game++ }, onDone = { onFinish(starsOf(firstOk, rounds)) })
    }
}
