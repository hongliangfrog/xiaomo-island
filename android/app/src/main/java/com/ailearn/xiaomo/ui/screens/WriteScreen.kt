package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.YwQuiz
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import com.ailearn.xiaomo.ui.yuwen.HanziPad
import com.ailearn.xiaomo.ui.yuwen.ModeChip
import com.ailearn.xiaomo.ui.yuwen.PadMode
import kotlin.math.hypot

/** 笔画的中线和手指轨迹都换算到 1024×1024 的字框坐标里（y 向上，和笔顺数据一致）。 */
private fun dist(a: Offset, b: Offset) = hypot(a.x - b.x, a.y - b.y)
private fun polyLen(p: List<Offset>) = p.zipWithNext().sumOf { (a, b) -> dist(a, b).toDouble() }.toFloat()
private fun distToPoly(p: Offset, poly: List<Offset>): Float = poly.zipWithNext().minOfOrNull { (a, b) ->
    val dx = b.x - a.x; val dy = b.y - a.y; val l2 = dx * dx + dy * dy
    val t = if (l2 == 0f) 0f else (((p.x - a.x) * dx + (p.y - a.y) * dy) / l2).coerceIn(0f, 1f)
    dist(p, Offset(a.x + t * dx, a.y + t * dy))
} ?: dist(p, poly.first())

/** 判断孩子描的这一笔：起点、终点在中线两头附近，整体贴着中线，方向对。 */
fun strokeOk(user: List<Offset>, median: List<Offset>): Boolean {
    if (user.size < 2 || median.isEmpty()) return false
    val short = polyLen(median) < 160f
    val avg = user.map { distToPoly(it, median) }.average().toFloat()
    val startOk = dist(user.first(), median.first()) < (if (short) 230f else 200f)
    val endOk = short || dist(user.last(), median.last()) < 210f
    val longEnough = polyLen(user) > polyLen(median) * 0.35f
    return startOk && endOk && avg < (if (short) 150f else 120f) && longEnough
}

/**
 * 写一写（和网页版一样三步）：👀 看笔顺 → ✍️ 描一描（浅灰的字垫在下面）→ 🏆 默写（不显示字，同一笔错 3 次才亮出那一笔）。
 * 默写时上面的字卡只显示拼音，不露出字。
 */
@Composable
fun WriteScreen(l: Lesson, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val chars = l.xiezi.ifEmpty { l.shizi }
    var cur by remember { mutableStateOf(chars.first()) }
    val done = remember { mutableStateListOf<String>() }
    val dictOk = remember { mutableStateListOf<String>() }
    var mode by remember { mutableStateOf(PadMode.TRACE) }
    var demo by remember { mutableIntStateOf(1) }
    var round by remember { mutableIntStateOf(0) }
    var hint by remember(cur, mode, round) { mutableIntStateOf(0) }
    var drawn by remember(cur, mode, round) { mutableIntStateOf(0) }
    var finished by remember(cur, mode, round) { mutableStateOf(false) }
    val n = remember(cur) { Books.strokes(cur.c)?.size ?: 0 }
    var say by remember(cur) { mutableStateOf("${cur.c}（${cur.py}），${cur.w}。先看我写一遍，再用手指描。") }
    ProvideAsk(remember(cur) { Asks.hz(l, cur, n) })

    fun speak(t: String) { say = t; a.speaker.say(t) }
    fun pick(h: Hz) {
        cur = h
        if (mode == PadMode.TRACE) demo++
        else { say = "默写：${h.py}。${if (h.w.isNotBlank()) "听一听“${h.w}”。" else ""}"; a.speaker.speak(h.w.ifBlank { h.c }, h.a) }
    }
    fun finishChar(miss: Int) {
        val dict = mode == PadMode.DICT
        val ok = if (dict) miss <= 1 else miss <= 2
        a.learner.recordQ(Q(if (dict) "默写" else "写字", Ans.Num(0), item = YwQuiz.charId(cur.c)), cur.c, ok, null, hinted = false, firstTry = true, bugIn = null)
        a.events.append("write", mapOf("char" to cur.c, "misses" to miss, "mode" to if (dict) "dict" else "trace"))
        if (cur.c !in done) done += cur.c
        if (dict && ok && cur.c !in dictOk) dictOk += cur.c
        finished = true
        speak(when {
            dict && miss == 0 -> "${cur.c}，凭记忆写对了，一笔都没错！"
            dict && ok -> "默写成功！只错了 1 笔。"
            dict -> "写出来了，错了 $miss 笔。再看看笔顺，描一遍，过一会儿再默写。"
            miss == 0 -> "${cur.c}，一笔都没错！试试不看提示默写？"
            else -> "写完了！错了 $miss 笔，再写一遍会更好。"
        })
    }
    LaunchedEffect(cur) { if (mode == PadMode.TRACE) a.speaker.speak(cur.w, cur.a) }

    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
        TopBar("写一写：${l.title}", onBack = { a.speaker.stop(); onBack() })
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            chars.forEach { h -> CharChip(h, h == cur, h.c in done, h.c in dictOk, mode == PadMode.DICT) { pick(h) } }
        }
        XiaomoSays(say, mood = if (finished) Mood.CHEER else Mood.HAPPY, size = 60.dp, modifier = Modifier.padding(top = 8.dp))
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ModeChip("👀 看笔顺", false, Modifier.weight(1f)) {
                mode = PadMode.TRACE; demo++; say = "看我写一遍：${cur.c}，共 $n 笔。"
            }
            ModeChip("✍️ 描一描", mode == PadMode.TRACE, Modifier.weight(1f)) {
                if (mode != PadMode.TRACE) { mode = PadMode.TRACE; round++ }
                say = "照着浅灰色的字，一笔一笔描。"
            }
            ModeChip("🏆 默写", mode == PadMode.DICT, Modifier.weight(1f)) {
                if (mode != PadMode.DICT) { mode = PadMode.DICT; demo = 0; round++ }
                say = "不看提示，凭记忆写出来！同一笔错 3 次，那一笔会亮起来。"
                a.speaker.speak(cur.w.ifBlank { cur.c }, cur.a)
            }
        }
        if (mode == PadMode.DICT) Row(Modifier.fillMaxWidth().padding(top = 10.dp).background(Color.White, RoundedCornerShape(18.dp)).padding(12.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(cur.py, style = MaterialTheme.typography.headlineSmall, color = X.ink)
            if (cur.w.isNotBlank()) Text("🔊 " + cur.w.replace(cur.c, "（  ）"), Modifier.weight(1f).press { a.speaker.speak(cur.w, cur.a) },
                fontFamily = Kai, fontSize = 22.sp, color = X.text)
            else Box(Modifier.weight(1f))
        }
        HanziPad(cur.c, mode, Modifier.fillMaxWidth().padding(8.dp), round = round, demo = demo, hint = hint,
            onDrawn = { drawn = it },
            onStroke = { ok, sm ->
                if (!ok) speak(when {
                    mode == PadMode.DICT && sm >= 3 -> "亮起来的那一笔就是下一笔，照着写。"
                    mode == PadMode.DICT -> "这一笔不对。想一想，下一笔是什么？"
                    sm >= 3 -> "看好这一笔从哪里起笔，跟着亮的那一笔描。"
                    else -> "这一笔不太对，再试一次。"
                })
            },
            onComplete = ::finishChar)
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("共 $n 笔，已写 $drawn 笔", style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.weight(1f))
            if (mode == PadMode.DICT && !finished) SoftButton("💡 想不起来", color = X.notYet) { hint++; say = "看，亮起来的是下一笔。" }
            SoftButton("↺ 重写") { round++ }
        }
        val next = chars.firstOrNull { it.c !in done && it != cur }
        if (finished) BigButton(if (next != null) "下一个字 →" else "全部写完 ✓", Modifier.fillMaxWidth().padding(vertical = 14.dp),
            color = X.mint) { if (next != null) pick(next) else onDone() }
        if (done.size == chars.size) SoftButton("完成这一站", Modifier.fillMaxWidth().padding(bottom = 18.dp), onClick = onDone)
        Box(Modifier.size(12.dp))
    }
}

/** 上面一排字：默写时只显示拼音（不露出字，默写过关的才显示字）；写过的是绿底，默写过关的右上角有 ★。 */
@Composable
private fun CharChip(h: Hz, on: Boolean, ok: Boolean, star: Boolean, dict: Boolean, onClick: () -> Unit) {
    Box(Modifier.size(if (dict) 64.dp else 52.dp, 52.dp).press(onClick = onClick)
        .background(if (on) X.ink else if (ok) X.mintBg else Color.White, RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
        if (dict && !star) Text(h.py, fontSize = 15.sp, color = if (on) Color.White else X.text, maxLines = 1)
        else Text(h.c, fontFamily = Kai, fontSize = 26.sp, color = if (on) Color.White else X.text)
        if (star) Text("★", Modifier.align(Alignment.TopEnd).padding(2.dp), fontSize = 11.sp, color = X.sun)
    }
}
