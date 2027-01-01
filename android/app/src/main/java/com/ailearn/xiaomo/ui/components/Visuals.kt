package com.ailearn.xiaomo.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.ui.theme.X
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/** 画题目配图。small=true 用在选项里。 */
@Composable
fun VisualView(v: Visual, modifier: Modifier = Modifier, small: Boolean = false) {
    val tm = rememberTextMeasurer()
    val h: Dp = if (small) 84.dp else 170.dp
    when (v) {
        is Visual.Emoji -> Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
            v.rows.forEach { Text(it, fontSize = if (it.length > 18) 22.sp else 30.sp, color = X.text) }
        }
        is Visual.Column -> ColumnForm(v.a, v.b, v.op, modifier)
        is Visual.Ruler -> Canvas(modifier.fillMaxWidth().height(if (small) 70.dp else 120.dp)) { drawRuler(v, tm) }
        is Visual.Grid -> Canvas(modifier.height(h).aspectRatio(v.w.toFloat() / v.hgt.coerceAtLeast(1))) { drawGrid(v) }
        else -> Canvas(modifier.fillMaxWidth().height(h)) {
            when (v) {
                is Visual.Blocks -> drawBlocks(v.h)
                is Visual.Solid -> drawSolid(v.kind)
                is Visual.Fraction -> drawFraction(v, Offset(size.width / 2, size.height / 2), size.minDimension * 0.42f)
                is Visual.FracPair -> drawFracPair(v, tm)
                is Visual.Line -> drawLineKind(v, tm)
                is Visual.Angles -> drawAngles(v, tm)
                is Visual.Points -> drawPoints(v.n, tm)
                else -> Unit
            }
        }
    }
}

private val INK = Color(0xFF2B2233)

private fun DrawScope.cube(x: Float, y: Float, s: Float, c: Color) {
    val d = s * 0.5f
    val front = Path().apply { moveTo(x, y); lineTo(x + s, y); lineTo(x + s, y - s); lineTo(x, y - s); close() }
    val top = Path().apply { moveTo(x, y - s); lineTo(x + s, y - s); lineTo(x + s + d, y - s - d); lineTo(x + d, y - s - d); close() }
    val side = Path().apply { moveTo(x + s, y); lineTo(x + s + d, y - d); lineTo(x + s + d, y - s - d); lineTo(x + s, y - s); close() }
    drawPath(front, c); drawPath(top, c.copy(red = minOf(1f, c.red + .18f), green = minOf(1f, c.green + .18f), blue = minOf(1f, c.blue + .18f)))
    drawPath(side, c.darker(.8f))
    listOf(front, top, side).forEach { drawPath(it, INK.copy(alpha = .6f), style = Stroke(2f)) }
}

/** 斜二测画法的小正方体堆：后排在右上方，先画远处的。 */
private fun DrawScope.drawBlocks(h: List<List<Int>>) {
    val rows = h.size; val cols = h[0].size; val maxH = h.maxOf { it.max() }
    val s = minOf(size.width / (cols + rows * 0.5f + 0.5f), size.height / (maxH + rows * 0.5f + 0.4f))
    val x0 = (size.width - (cols + rows * 0.5f) * s) / 2; val y0 = size.height - 6f
    for (r in 0 until rows) for (c in 0 until cols) for (z in 0 until h[r][c]) {
        val dep = rows - 1 - r
        cube(x0 + c * s + dep * s * 0.5f, y0 - z * s - dep * s * 0.5f, s, Color(0xFFFFC94A))
    }
}

private fun DrawScope.drawGrid(v: Visual.Grid) {
    val s = minOf(size.width / v.w, size.height / v.hgt)
    val ox = (size.width - s * v.w) / 2; val oy = (size.height - s * v.hgt) / 2
    for (x in 0 until v.w) for (y in 0 until v.hgt) drawRect(X.line, Offset(ox + x * s, oy + (v.hgt - 1 - y) * s), Size(s, s), style = Stroke(1.5f))
    v.cells.forEach { (x, y) ->
        val o = Offset(ox + x * s, oy + (v.hgt - 1 - y) * s)
        drawRect(Color(0xFF7FC8F8), o, Size(s, s)); drawRect(INK, o, Size(s, s), style = Stroke(2.5f))
    }
}

private fun DrawScope.drawSolid(kind: String) {
    val cx = size.width / 2; val base = size.height - 10f; val s = size.height * 0.62f
    val fill = Color(0xFF8FD3C7)
    when (kind) {
        "cube" -> cube(cx - s * 0.7f, base, s, fill)
        "cuboid" -> {
            val w = s * 1.5f; val hh = s * 0.75f; val d = s * 0.4f; val x = cx - w * 0.6f
            val front = Path().apply { moveTo(x, base); lineTo(x + w, base); lineTo(x + w, base - hh); lineTo(x, base - hh); close() }
            val top = Path().apply { moveTo(x, base - hh); lineTo(x + w, base - hh); lineTo(x + w + d, base - hh - d); lineTo(x + d, base - hh - d); close() }
            val side = Path().apply { moveTo(x + w, base); lineTo(x + w + d, base - d); lineTo(x + w + d, base - hh - d); lineTo(x + w, base - hh); close() }
            drawPath(front, fill); drawPath(top, fill.copy(alpha = .7f)); drawPath(side, fill.darker(.8f))
            listOf(front, top, side).forEach { drawPath(it, INK.copy(alpha = .6f), style = Stroke(2f)) }
        }
        "cylinder" -> {
            val w = s * 0.9f; val e = s * 0.22f; val top = base - s
            drawRect(fill, Offset(cx - w / 2, top), Size(w, s))
            drawOval(fill.darker(.85f), Offset(cx - w / 2, base - e / 2), Size(w, e))
            drawOval(fill.copy(alpha = .75f), Offset(cx - w / 2, top - e / 2), Size(w, e))
            drawOval(INK.copy(alpha = .6f), Offset(cx - w / 2, top - e / 2), Size(w, e), style = Stroke(2f))
            drawLine(INK.copy(alpha = .6f), Offset(cx - w / 2, top), Offset(cx - w / 2, base), 2f)
            drawLine(INK.copy(alpha = .6f), Offset(cx + w / 2, top), Offset(cx + w / 2, base), 2f)
        }
        else -> drawCircle(Brush.radialGradient(listOf(Color(0xFFCFF1EA), fill, fill.darker(.7f)), Offset(cx - s * .15f, base - s * .65f), s * .7f), s * 0.5f, Offset(cx, base - s * 0.5f))
    }
}

private fun DrawScope.drawRuler(v: Visual.Ruler, tm: TextMeasurer) {
    val cm = (v.endMm + 9) / 10 + 1
    val pad = 16f; val mm = (size.width - 2 * pad) / (cm * 10)
    val top = size.height * 0.45f
    drawRect(Color(0xFFFFF0C7), Offset(pad - 6, top), Size(size.width - 2 * pad + 12, size.height - top - 2))
    for (i in 0..cm * 10) {
        val x = pad + i * mm; val len = if (i % 10 == 0) 26f else if (i % 5 == 0) 18f else 10f
        drawLine(INK, Offset(x, top), Offset(x, top + len), if (i % 10 == 0) 2.5f else 1.2f)
        if (i % 10 == 0) drawText(tm, "${i / 10}", Offset(x - 6, top + 28), TextStyle(fontSize = 12.sp, color = INK))
    }
    drawRect(Color(v.color), Offset(pad + v.startMm * mm, top - size.height * 0.28f), Size((v.endMm - v.startMm) * mm, size.height * 0.24f))
    drawText(tm, "厘米", Offset(size.width - 44, size.height - 18), TextStyle(fontSize = 10.sp, color = X.text2))
}

fun DrawScope.drawFraction(v: Visual.Fraction, c: Offset, r: Float) {
    val n = v.parts
    val weights = if (v.equal) List(n) { 1f } else List(n) { if (it == 0) 2.2f else 1f }
    val total = weights.sum()
    if (v.round) {
        var a = -90f
        weights.forEachIndexed { i, w ->
            val sw = 360f * w / total
            drawArc(if (i < v.shaded) Color(0xFFFF7A59) else Color.White, a, sw, true, Offset(c.x - r, c.y - r), Size(2 * r, 2 * r))
            drawArc(INK, a, sw, true, Offset(c.x - r, c.y - r), Size(2 * r, 2 * r), style = Stroke(3f))
            a += sw
        }
    } else {
        val w = r * 2.6f; val h = r * 0.9f; var x = c.x - w / 2
        weights.forEachIndexed { i, wt ->
            val pw = w * wt / total
            drawRect(if (i < v.shaded) Color(0xFFFF7A59) else Color.White, Offset(x, c.y - h / 2), Size(pw, h))
            drawRect(INK, Offset(x, c.y - h / 2), Size(pw, h), style = Stroke(3f))
            x += pw
        }
    }
}

private fun DrawScope.drawFracPair(v: Visual.FracPair, tm: TextMeasurer) {
    val r = size.height * 0.2f
    listOf(v.a, v.b).forEachIndexed { i, (k, n) ->
        val cy = size.height * (if (i == 0) 0.27f else 0.73f)
        drawFraction(Visual.Fraction(n, k, round = false), Offset(size.width * 0.55f, cy), r)
        drawText(tm, "$k/$n", Offset(8f, cy - 18), TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = INK))
    }
}

private fun DrawScope.arrow(at: Offset, dir: Float) {
    val l = 18f
    drawLine(INK, at, Offset(at.x - l * cos(dir - 0.45f), at.y - l * sin(dir - 0.45f)), 4f)
    drawLine(INK, at, Offset(at.x - l * cos(dir + 0.45f), at.y - l * sin(dir + 0.45f)), 4f)
}

private fun DrawScope.drawLineKind(v: Visual.Line, tm: TextMeasurer) {
    val y = size.height / 2; val a = Offset(size.width * 0.18f, y); val b = Offset(size.width * 0.72f, y)
    val left = if (v.kind == "line") Offset(16f, y) else a
    val right = if (v.kind == "segment") b else Offset(size.width - 16f, y)
    drawLine(INK, left, right, 5f)
    if (v.kind == "line") { arrow(left, PI.toFloat()); arrow(right, 0f) }
    if (v.kind == "ray") arrow(right, 0f)
    if (v.kind != "line") drawCircle(INK, 9f, a)
    if (v.kind == "segment") drawCircle(INK, 9f, b) else drawCircle(INK, 7f, b)
    v.labels?.let { (p, q) ->
        drawText(tm, p, Offset(a.x - 8, y + 16), TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Bold, color = INK))
        drawText(tm, q, Offset(b.x - 8, y + 16), TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Bold, color = INK))
    }
}

private fun DrawScope.drawAngles(v: Visual.Angles, tm: TextMeasurer) {
    val n = v.list.size
    v.list.forEachIndexed { i, (deg, scale) ->
        val cellW = size.width / n
        val vx = cellW * i + cellW * (if (deg > 100) 0.55f else 0.18f); val vy = size.height * 0.85f
        val len = minOf(cellW * 0.75f, size.height * 0.8f) * scale.coerceAtLeast(0.35f)
        val rad = Math.toRadians(deg.toDouble()).toFloat()
        val p1 = Offset(vx + len, vy); val p2 = Offset(vx + len * cos(rad), vy - len * sin(rad))
        drawLine(INK, Offset(vx, vy), p1, 5f); drawLine(INK, Offset(vx, vy), p2, 5f)
        drawCircle(INK, 6f, Offset(vx, vy))
        if (deg == 90) drawRect(X.coral, Offset(vx, vy - 22f), Size(22f, 22f), style = Stroke(3f))
        else drawArc(X.coral, -deg.toFloat(), deg.toFloat(), false, Offset(vx - 26f, vy - 26f), Size(52f, 52f), style = Stroke(4f))
        if (n > 1) drawText(tm, if (i == 0) "①" else "②", Offset(cellW * i + 8f, 8f), TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = X.ink))
    }
}

private fun DrawScope.drawPoints(n: Int, tm: TextMeasurer) {
    val y = size.height / 2
    drawLine(INK, Offset(12f, y), Offset(size.width - 12f, y), 4f)
    arrow(Offset(12f, y), PI.toFloat()); arrow(Offset(size.width - 12f, y), 0f)
    for (i in 0 until n) {
        val x = size.width * (0.15f + 0.7f * i / (n - 1))
        drawCircle(X.coral, 10f, Offset(x, y))
        drawText(tm, ('A' + i).toString(), Offset(x - 8, y + 16), TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Bold, color = INK))
    }
}

/** 竖式：被乘数在上，乘数在下，下面一条横线（答案格在作答区）。 */
@Composable
fun ColumnForm(a: Int, b: Int, op: Char, modifier: Modifier = Modifier) {
    val style = TextStyle(fontSize = 40.sp, fontWeight = FontWeight.SemiBold, color = INK)
    val w = maxOf(a.toString().length, b.toString().length + 1) + 1
    Column(modifier, horizontalAlignment = Alignment.End) {
        Text(a.toString(), style = style)
        Row(verticalAlignment = Alignment.CenterVertically) { Text("$op", style = style); Box(Modifier.width(18.dp)); Text(b.toString(), style = style) }
        HorizontalDivider(Modifier.width((w * 26).dp), thickness = 4.dp, color = INK)
    }
}

/** 选项里的“3/4”画成上下排的分数。 */
@Composable
fun FracText(s: String, color: Color = X.text, size: Int = 26) {
    val m = Regex("^(\\d+)/(\\d+)$").find(s)
    if (m == null) { Text(s, fontSize = size.sp, color = color, fontWeight = FontWeight.SemiBold); return }
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(m.groupValues[1], fontSize = size.sp, color = color, fontWeight = FontWeight.SemiBold)
        HorizontalDivider(Modifier.width((size + 8).dp), thickness = 3.dp, color = color)
        Text(m.groupValues[2], fontSize = size.sp, color = color, fontWeight = FontWeight.SemiBold)
    }
}
