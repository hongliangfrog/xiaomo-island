package com.ailearn.xiaomo.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.foundation.gestures.animateScrollBy
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.data.LearnerState
import com.ailearn.xiaomo.learn.Act
import com.ailearn.xiaomo.learn.Acts
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.AssetImage
import com.ailearn.xiaomo.ui.games.Confetti
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.StarRow
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/** 一个单元：编号、标题、副标题、活动列表；banner 是单元开篇的图，intro 是单元导语（可以点了听）。 */
data class UnitCard(val n: Int, val no: String, val title: String, val sub: String, val acts: List<Act>,
                    val banner: String? = null, val intro: List<String> = emptyList(), val introA: String? = null)

private val CN = "一二三四五六七八九"

fun unitsOf(subj: String): List<UnitCard> = when (subj) {
    "yw" -> Books.yuwen.map { u -> UnitCard(u.n, "第${CN.getOrElse(u.n - 1) { '十' }}单元", u.theme, u.lessons.joinToString("、") { it.title }, Acts.ofYwUnit(u),
        u.img?.let { "img/yw/$it" }, u.poem, u.a) }
    "sx" -> if (com.ailearn.xiaomo.learn.MathBank.active) com.ailearn.xiaomo.learn.MathBank.units.map { u ->
        UnitCard(u.n, "第${CN.getOrElse(u.n - 1) { '十' }}单元", u.title, com.ailearn.xiaomo.learn.MathBank.unitSkills(u.n).joinToString("、") { it.name }.take(40),
            Acts.ofBankUnit(u.n), u.img.ifBlank { null }?.let { "books/${com.ailearn.xiaomo.learn.MathBank.book}/img/sx/$it" })
    } else MathCurriculum.units.map { u -> UnitCard(u.n, u.label, u.title, u.intro, Acts.ofMathUnit(u.n), "img/sx/u${u.n}.webp", listOf(u.intro)) }
    else -> Books.english.map { u -> UnitCard(u.n, u.label, u.title, u.words.take(5).joinToString(" ") { it.w }, Acts.ofEnUnit(u)) }
}

val SUBJ_NAME = mapOf("yw" to "语文岛", "sx" to "数学岛", "en" to "英语岛")
val SUBJ_COLOR = mapOf("yw" to X.coral, "sx" to X.mint, "en" to X.ink)

fun starsOfSubject(subj: String, st: LearnerState): Int = com.ailearn.xiaomo.content.Shelf.key("$subj:").let { pre -> st.stars.filterKeys { it.startsWith(pre) }.values.sum() }

/** 每座岛上次看到哪里、展开的是哪个单元：做完一关回来，还在原来的位置。 */
private object IslandMemory {
    val pos = HashMap<String, Pair<Int, Int>>()
    val open = HashMap<String, Int>()
}

/** 科目岛：一个单元一张卡片，展开就是一条闯关路线。学校正在学的单元默认展开。 */
@Composable
fun SubjectScreen(subj: String, onAct: (Act) -> Unit, onBack: () -> Unit) {
    val a = app()
    val st by a.learner.state.collectAsStateWithLifecycle()
    val ver = com.ailearn.xiaomo.content.Shelf.version.intValue
    val units = remember(subj, ver) { unitsOf(subj) }
    // 每本书的岛各记各的位置（换了书从头看）
    val mk = remember(subj, ver) { subj + com.ailearn.xiaomo.content.Shelf.of(subj) }
    var open by remember(mk) { mutableIntStateOf(IslandMemory.open[mk] ?: st.unit(subj)) }
    val saved = IslandMemory.pos[mk]
    val list = key(mk) { rememberLazyListState(saved?.first ?: 0, saved?.second ?: 0) }
    DisposableEffect(mk) { onDispose { IslandMemory.pos[mk] = list.firstVisibleItemIndex to list.firstVisibleItemScrollOffset; IslandMemory.open[mk] = open } }
    // 第一次上岛：先翻到正在学的单元，再把"下一关"滑到屏幕中间（回到岛上时保持原来的位置）
    // 这三个值只在下面的协程里读，布局时更新不会引起重组
    var listTop by remember { mutableStateOf(0f) }
    var listH by remember { mutableStateOf(0f) }
    var nextY by remember { mutableStateOf<Float?>(null) }
    LaunchedEffect(Unit) {
        if (saved != null) return@LaunchedEffect
        withFrameNanos { }
        val i = units.indexOfFirst { it.n == open }
        if (i > 0 && list.layoutInfo.visibleItemsInfo.none { it.index == i }) { list.scrollToItem(i); withFrameNanos { }; withFrameNanos { } }
        val y = nextY ?: return@LaunchedEffect
        val d = y - (listTop + listH * 0.42f)
        if (d > 0f) list.animateScrollBy(d)
    }
    val toNext: (Float) -> Unit = { nextY = it }
    val color = SUBJ_COLOR[subj]!!
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 14.dp)) {
        TopBar(SUBJ_NAME[subj]!!, onBack = onBack) {
            // 语文岛：字宝库、词句宝盒（网页版首页的两张卡片）
            if (subj == "yw") {
                Text("💎", Modifier.press { onAct(Act("yw:bank", "字宝库", "💎")) }.background(X.card, CircleShape).padding(9.dp), fontSize = 20.sp)
                Text("⭐", Modifier.padding(start = 6.dp, end = 8.dp).press { onAct(Act("yw:box", "词句宝盒", "⭐")) }.background(X.card, CircleShape).padding(9.dp), fontSize = 20.sp)
            }
            Text("★ ${starsOfSubject(subj, st)}", style = MaterialTheme.typography.titleLarge, color = X.sun, fontWeight = FontWeight.Bold)
        }
        com.ailearn.xiaomo.ui.components.BookBar(subj, Modifier.padding(bottom = 8.dp))
        LazyColumn(state = list, verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize().onGloballyPositioned { listTop = it.positionInRoot().y; listH = it.size.height.toFloat() }) {
            items(units, key = { it.n }) { u ->
                UnitBlock(u, st, color, open == u.n, st.unit(subj) == u.n, { open = if (open == u.n) -1 else u.n }, onAct, if (open == u.n) toNext else null)
            }
            item { Box(Modifier.size(24.dp)) }
        }
    }
}

@Composable
private fun UnitBlock(u: UnitCard, st: LearnerState, color: Color, expanded: Boolean, current: Boolean, onToggle: () -> Unit, onAct: (Act) -> Unit,
                      onNextY: ((Float) -> Unit)? = null) {
    val a = app()
    val done = u.acts.count { st.isDone(it.ref) }
    val stars = u.acts.sumOf { st.star(it.ref) }
    val all = done == u.acts.size && u.acts.isNotEmpty()
    Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(26.dp)).padding(12.dp)) {
        Row(Modifier.fillMaxWidth().press(onClick = onToggle), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(54.dp).background(color.copy(alpha = if (all) .25f else .16f), CircleShape), contentAlignment = Alignment.Center) {
                if (all) { if (!AssetImage("img/props/trophy.webp", Modifier.size(44.dp))) Text("🏆", fontSize = 26.sp) }
                else Text("$done/${u.acts.size}", color = color, fontSize = 14.sp)
            }
            Column(Modifier.weight(1f).padding(start = 12.dp)) {
                Text("${u.no}  ${u.title}" + if (current) "  · 正在学" else "", style = MaterialTheme.typography.titleMedium, color = X.text, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(u.sub, style = MaterialTheme.typography.bodyMedium, color = X.text2, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Text("★$stars", color = X.sun, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 6.dp))
            Text(if (expanded) "▲" else "▼", color = X.text2)
        }
        AnimatedVisibility(expanded) {
            Column(Modifier.padding(top = 10.dp)) {
                u.banner?.let { b ->
                    Box(Modifier.fillMaxWidth().heightIn(max = 190.dp).clip(RoundedCornerShape(18.dp))) { AssetImage(b, Modifier.fillMaxWidth(), ContentScale.Crop) }
                }
                if (u.intro.isNotEmpty()) Text(u.intro.joinToString(""), Modifier.fillMaxWidth().padding(top = 8.dp)
                    .press { a.speaker.speak(u.intro.joinToString(""), u.introA) }.background(X.sunBg, RoundedCornerShape(16.dp)).padding(12.dp),
                    fontFamily = Kai, fontSize = 18.sp, lineHeight = 27.sp, color = X.text)
                LevelPath(u.acts, st, color, onAct, onNextY)
            }
        }
    }
}

private sealed interface Row0
private data class Sign(val text: String, val tip: String? = null) : Row0
private data class Node(val act: Act, val k: Int) : Row0
private object Chest : Row0

/** 闯关路线：关卡左右蜿蜒排开，中间用小路连起来；做过的关卡涂上颜色、亮出星星，下一关一闪一闪。 */
@Composable
private fun LevelPath(acts: List<Act>, st: LearnerState, color: Color, onAct: (Act) -> Unit, onNextY: ((Float) -> Unit)? = null) {
    val rows = remember(acts) {
        val out = mutableListOf<Row0>()
        var lastLesson = ""
        var k = 0
        for (act in acts) {
            val lesson = Regex("^yw:L(\\d+):").find(act.ref)?.groupValues?.get(1)
            // 路牌：数学是知识点（Act.group），语文是第几课
            val sign = act.group ?: when {
                lesson != null -> Books.lesson(lesson.toInt())?.let { "第 ${it.n} 课  ${it.title}" }
                act.ref.startsWith("yw:U") -> "单元练习"
                else -> null
            }
            if (sign != null && sign != lastLesson) { out += Sign(sign, act.groupTip); lastLesson = sign }
            out += Node(act, k++)
        }
        out += Chest
        out
    }
    val a = app()
    val next = acts.firstOrNull { !st.isDone(it.ref) }
    val pulse by rememberInfiniteTransition(label = "lv").animateFloat(1f, 1.12f, infiniteRepeatable(tween(650), RepeatMode.Reverse), label = "p")
    val signH = 46.dp; val nodeH = 104.dp
    val total = rows.sumOf { (if (it is Sign) signH else nodeH).value.toDouble() }.toFloat().dp
    val allDone = acts.all { st.isDone(it.ref) }
    var party by remember { mutableIntStateOf(0) }
    BoxWithConstraints(Modifier.fillMaxWidth().height(total).padding(top = 6.dp)) {
        val w = maxWidth
        val xs = listOf(0.2f, 0.5f, 0.8f, 0.5f)
        // 先算每个关卡的中心位置
        var y = 0.dp
        val centers = ArrayList<Pair<Row0, Pair<Dp, Dp>>>()
        var nodeIdx = 0
        for (r in rows) {
            when (r) {
                is Sign -> { centers += r to (w / 2 to y + signH / 2); y += signH }
                else -> { val x = w * xs[nodeIdx % xs.size]; centers += r to (x to y + 36.dp); nodeIdx++; y += nodeH }
            }
        }
        val density = LocalDensity.current
        val nodes = rows.filterIsInstance<Node>()
        Canvas(Modifier.fillMaxSize()) {
            val pts = centers.filter { it.first !is Sign }.map { (_, c) -> with(density) { Offset(c.first.toPx(), c.second.toPx()) } }
            for (i in 0 until pts.size - 1) {
                val p0 = pts[i]; val p1 = pts[i + 1]
                val path = Path().apply { moveTo(p0.x, p0.y); cubicTo(p0.x, (p0.y + p1.y) / 2, p1.x, (p0.y + p1.y) / 2, p1.x, p1.y) }
                val ok = nodes.getOrNull(i)?.let { st.isDone(it.act.ref) } == true
                drawPath(path, if (ok) color.copy(alpha = .55f) else X.line, style = Stroke(6.dp.toPx(), cap = StrokeCap.Round,
                    pathEffect = if (ok) null else PathEffect.dashPathEffect(floatArrayOf(14f, 14f))))
            }
        }
        for ((r, c) in centers) {
            when (r) {
                is Sign -> Text(r.text, Modifier.offset(y = c.second - 16.dp).align(Alignment.TopCenter)
                    .press { a.speaker.say(r.tip?.let { "${r.text}。$it" } ?: r.text) }
                    .background(Color(0xFFF6E7CF), RoundedCornerShape(12.dp)).border(2.dp, Color(0xFFE2C9A2), RoundedCornerShape(12.dp))
                    .padding(horizontal = 14.dp, vertical = 5.dp), fontFamily = Kai, fontSize = 16.sp, color = Color(0xFF7A5B35), maxLines = 1)
                is Node -> {
                    val isDone = st.isDone(r.act.ref); val isNext = r.act == next
                    val n = st.star(r.act.ref)
                    Column(Modifier.offset(x = c.first - 56.dp, y = c.second - 34.dp).width(112.dp)
                        .then(if (isNext && onNextY != null) Modifier.onGloballyPositioned { onNextY(it.positionInRoot().y) } else Modifier)
                        .press { onAct(r.act) },
                        horizontalAlignment = Alignment.CenterHorizontally) {
                        val bg = when { isDone -> color; else -> Color.White }
                        val shape = if (r.act.game) RoundedCornerShape(20.dp) else CircleShape
                        Box(Modifier.size(64.dp).scale(if (isNext) pulse else 1f).then(if (r.act.game) Modifier.rotate(if (isDone) 0f else 8f) else Modifier)
                            .background(bg, shape).border(if (isNext) 4.dp else 3.dp, if (r.act.game) X.sun else if (isNext) color else X.line, shape),
                            contentAlignment = Alignment.Center) {
                            Text(r.act.icon, fontSize = 28.sp)
                        }
                        Text(r.act.title, style = MaterialTheme.typography.bodyMedium, color = if (isNext) color else X.text, maxLines = 1, overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center, fontWeight = if (isNext) FontWeight.Bold else FontWeight.Normal, modifier = Modifier.padding(top = 2.dp))
                        if (isDone) StarRow(n, 13.dp) else if (isNext) Text("下一关", fontSize = 11.sp, color = color)
                    }
                }
                Chest -> {
                    val got = acts.sumOf { st.star(it.ref) }
                    Column(Modifier.offset(x = c.first - 60.dp, y = c.second - 40.dp).width(120.dp).press {
                        if (allDone) { Sfx.play("win"); party++ } else Sfx.play("click")
                    }, horizontalAlignment = Alignment.CenterHorizontally) {
                        // Blender 渲染的宝箱：通关后打开，里面金光闪闪
                        if (!AssetImage(if (allDone) "img/props/chest_open.webp" else "img/props/chest.webp", Modifier.size(70.dp)))
                            Text(if (allDone) "🏆" else "🎁", fontSize = 46.sp)
                        Text(if (allDone) "全部通关！" else "通关宝箱", style = MaterialTheme.typography.titleMedium, color = if (allDone) X.sun else X.text2)
                        Text("★ $got / ${acts.size * 3}", fontSize = 12.sp, color = X.text2)
                    }
                }
            }
        }
        if (party > 0) Confetti(Modifier.fillMaxSize(), key = party)
    }
}
