package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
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
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlin.math.cos
import kotlin.math.sin

/* 天平：克和千克（三 毫米、分米和千米 · 认识克、千克和吨）：东西放在左边，右边加砝码，平衡了就知道它有多重。1 千克 = 1000 克。 */

private data class Thing(val ico: String, val name: String, val g: Int)
private val THINGS = listOf(Thing("🥚", "一个鸡蛋", 50), Thing("🍎", "一个苹果", 200), Thing("🧂", "一袋盐", 500), Thing("📘", "一本字典", 1000), Thing("🍉", "一个西瓜", 3000))
private val WEIGHTS = listOf(50, 100, 200, 500, 1000, 2000)
private fun gName(g: Int) = if (g >= 1000 && g % 1000 == 0) "${g / 1000} 千克" else "$g 克"

/** 称 5 样东西：右边加砝码（点盘里的砝码可以拿下来），平衡了再说出它有多重；加得太多就会往右边沉。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun BalanceLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val tm = rememberTextMeasurer()
    var game by remember { mutableIntStateOf(0) }
    var qi by remember(game) { mutableIntStateOf(0) }
    val pan = remember(game, qi) { mutableStateListOf<Int>() }
    var over by remember(game) { mutableIntStateOf(0) }
    val t = THINGS.getOrNull(qi)
    val right = pan.sum()
    val diff = (t?.g ?: 0) - right
    val tilt by animateFloatAsState((diff.toFloat() / maxOf(t?.g ?: 1, right, 1) * 14f).coerceIn(-14f, 14f), spring(dampingRatio = .45f), label = "tilt")
    val even = t != null && diff == 0
    val finished = qi >= THINGS.size
    val stars = when { over <= 1 -> 3; over <= 4 -> 2; else -> 1 }
    LaunchedEffect(game, qi) { t?.let { a.speaker.say("把${it.name}放在天平左边。右边加砝码，让天平平衡。") } }
    LaunchedEffect(even) { if (even && t != null) { Sfx.play("ding", .6f); a.speaker.say("平衡了！${t.name}重 ${gName(t.g)}。" + if (t.g >= 1000) "${t.g} 克就是 ${t.g / 1000} 千克。" else "") } }
    ProvideAsk(remember(qi) {
        Asks.unit("天平：克和千克", "孩子在用天平称东西：东西放左边，右边加砝码，平衡时两边一样重。1 千克 = 1000 克；轻的东西用克作单位，重一些的用千克。现在称的是：${t?.name}（${t?.g} 克）。",
            listOf("1 千克有多重？", "为什么天平平衡就说明一样重？", "家里有什么东西大约重 1 千克？"))
    })
    GameShell("⚖️ 天平：克和千克", skyBg(Color(0xFFFFF6EA), Color(0xFFFFF0C7)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${minOf(qi + 1, THINGS.size)}/${THINGS.size}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        if (t != null) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(when { even -> "平衡了！${t.name}重 ${gName(t.g)}。"; diff < 0 -> "右边太重了，往右沉了。拿下一个砝码试试。"; right == 0 -> "${t.name}有多重？右边加砝码试试。"; else -> "左边还重，再加一点。" },
                mood = if (even) Mood.CHEER else Mood.THINK, size = 52.dp)
            Canvas(Modifier.fillMaxWidth().height(230.dp).background(Color.White, RoundedCornerShape(18.dp))) {
                val c = Offset(size.width / 2, size.height * 0.30f); val arm = size.width * 0.36f
                drawRect(Color(0xFF8A6142), Offset(c.x - 6, c.y), Size(12f, size.height * 0.62f))
                drawRect(Color(0xFF7A4F33), Offset(c.x - 60, size.height - 22f), Size(120f, 16f))
                val rad = Math.toRadians(tilt.toDouble())
                // 横梁往重的一边沉：左边重（diff > 0）时左端往下
                val l = Offset(c.x - arm * cos(rad).toFloat(), c.y + arm * sin(rad).toFloat()); val r = Offset(c.x + arm * cos(rad).toFloat(), c.y - arm * sin(rad).toFloat())
                drawLine(Color(0xFF5B4636), l, r, 10f)
                drawCircle(Color(0xFFE5872E), 10f, c)
                for ((p, items) in listOf(l to listOf(t.ico), r to pan.map { gName(it) })) {
                    val py = p.y + 70f
                    drawLine(Color(0xFF9AA3AD), p, Offset(p.x - 50, py), 2f); drawLine(Color(0xFF9AA3AD), p, Offset(p.x + 50, py), 2f)
                    drawRect(Color(0xFFD9D4C7), Offset(p.x - 62, py), Size(124f, 10f))
                    val txt = items.joinToString(" ")
                    val lay = tm.measure(txt, TextStyle(fontSize = if (items.size <= 1 && txt.length <= 2) 34.sp else 13.sp, color = X.text))
                    drawText(lay, topLeft = Offset(p.x - lay.size.width / 2f, py - lay.size.height - 2f))
                }
            }
            Text("右边：${if (pan.isEmpty()) "还没有砝码" else pan.joinToString(" + ") { gName(it) } + " = ${gName(right)}"}", style = MaterialTheme.typography.titleMedium, color = X.ink)
            if (!even) {
                Text("点砝码放上去：", style = MaterialTheme.typography.bodyMedium, color = X.text2)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    WEIGHTS.forEach { w -> Text(gName(w), Modifier.press { pan += w; Sfx.play("click", .5f); if (pan.sum() > t.g) over++ }
                        .background(Color(0xFFEFE3D2), RoundedCornerShape(12.dp)).border(2.dp, Color(0xFFB9A88F), RoundedCornerShape(12.dp))
                        .padding(horizontal = 14.dp, vertical = 10.dp), fontFamily = Kai, fontSize = 20.sp, color = X.text) }
                }
                if (pan.isNotEmpty()) FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("拿下来：", color = X.text2, modifier = Modifier.padding(top = 8.dp))
                    pan.forEachIndexed { i, w -> Text("✕ ${gName(w)}", Modifier.press { pan.removeAt(i) }.background(X.peach, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 8.dp), color = X.text) }
                }
            } else {
                Text("${t.ico} ${t.name} = ${gName(t.g)}" + if (t.g >= 1000) "（${t.g} 克）" else "", fontFamily = Kai, fontSize = 26.sp, color = X.mint)
                BigButton(if (qi + 1 < THINGS.size) "称下一样 →" else "完成 ✓", Modifier.fillMaxWidth(), color = X.mint) { a.speaker.stop(); qi++; if (qi >= THINGS.size) Sfx.play("win", .7f) }
            }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "称得真准！", "1 千克 = 1000 克。鸡蛋、苹果这样轻的东西用“克”，字典、西瓜这样重一些的用“千克”。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
