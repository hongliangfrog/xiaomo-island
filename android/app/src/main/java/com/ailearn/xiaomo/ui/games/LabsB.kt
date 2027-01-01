package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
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
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import com.ailearn.xiaomo.ui.yuwen.OptChip
import java.time.LocalDate
import java.time.YearMonth

/*
 * 三年级下册（人教版）的数学实验室，和网页 skills-下.js 里的 lab 一样的玩法：
 * 我是小导游（位置与方向）、分糖果（有余数的除法）、方格纸上的面积、万年历（年月日）、元角和小数。
 * 每个都是"先动手看明白，再答几题"，按答错的次数给星星。
 */

/** 实验室的一道选择题：opts 里第一个是对的，显示时打乱。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun LabChoice(q: String, opts: List<String>, key: Any, onRight: () -> Unit, onWrong: () -> Unit) {
    val shuffled = remember(key) { opts.shuffled() }
    val wrong = remember(key) { mutableStateListOf<String>() }
    var ok by remember(key) { mutableStateOf(false) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(q, style = MaterialTheme.typography.titleLarge, color = X.text)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            shuffled.forEach { o ->
                OptChip(o, when { ok && o == opts[0] -> 1; o in wrong -> -1; else -> 0 }, Modifier.heightIn(min = 52.dp), kai = false, size = 20) {
                    if (ok || o in wrong) return@OptChip
                    if (o == opts[0]) { ok = true; Sfx.play("ding", 0.6f); onRight() } else { wrong += o; Sfx.play("buzz", 0.35f); onWrong() }
                }
            }
        }
    }
}

private val DIRS = listOf("北", "东北", "东", "东南", "南", "西南", "西", "西北")
private val PLACES = listOf("📚 图书馆", "🏥 医院", "🏞 公园", "🛒 超市", "🏦 银行", "🏟 体育馆", "🏠 小明家", "🚉 车站", "🍰 面包店")
/** 3×3 地图上的位置（0～8，4 是中间）对应的方向。 */
private val POS = mapOf("西北" to 0, "北" to 1, "东北" to 2, "西" to 3, "东" to 5, "西南" to 6, "南" to 7, "东南" to 8)

/** 我是小导游（网页版 lab「我是小导游」）：学校在中间，点地图上的地方听它在学校的哪面；再考几题。 */
@Composable
fun DirLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val around = remember(game) { DIRS.zip(PLACES.shuffled()).toMap() }
    var quiz by remember(game) { mutableStateOf(false) }
    val qs = remember(game) { DIRS.shuffled().take(5) }
    var qi by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var right by remember(game, qi) { mutableStateOf(false) }
    var msg by remember(game) { mutableStateOf("地图上北下南、左西右东。点一点地图上的地方，听听它在学校的哪一面。") }
    var result by remember { mutableStateOf(false) }
    GameShell("🧭 我是小导游", skyBg(Color(0xFFE8F4FF), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(msg, mood = if (quiz) Mood.THINK else Mood.HAPPY, size = 52.dp)
            Text("北 ↑", Modifier.fillMaxWidth(), textAlign = TextAlign.Center, color = X.coral, fontWeight = FontWeight.Bold)
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(20.dp)).padding(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                for (r in 0 until 3) Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (c in 0 until 3) {
                        val i = r * 3 + c
                        val dir = POS.entries.firstOrNull { it.value == i }?.key
                        val name = if (i == 4) "🏫 学校" else around[dir].orEmpty()
                        Box(Modifier.weight(1f).aspectRatio(1.1f).press(enabled = dir != null && !quiz) {
                            msg = "${name.drop(2)}在学校的${dir}面。"; a.speaker.say(msg); Sfx.play("click", 0.4f)
                        }.background(if (i == 4) X.sunBg else if (quiz && dir == qs.getOrNull(qi) && right) X.mintBg else X.paper, RoundedCornerShape(14.dp)),
                            contentAlignment = Alignment.Center) { Text(name, fontSize = 15.sp, textAlign = TextAlign.Center, color = X.text) }
                    }
                }
            }
            Text("🌅 早晨太阳在东方。东北、东南、西北、西南：先说东西，再说南北。", fontSize = 15.sp, color = X.text2)
            if (!quiz) BigButton("考考我 →", Modifier.fillMaxWidth(), color = X.mint) { quiz = true; msg = "${around[qs[0]]!!.drop(2)}在学校的哪一面？"; a.speaker.say(msg) }
            else qs.getOrNull(qi)?.let { d ->
                LabChoice("${around[d]!!.drop(2)}在学校的哪一面？", listOf(d) + DIRS.filter { it != d }.shuffled().take(3), "$game-$qi",
                    onRight = { right = true; msg = "对！${around[d]!!.drop(2)}在学校的${d}面。" }, onWrong = { miss++; msg = "再看看地图：上北下南，左西右东。" })
                if (right) BigButton(if (qi + 1 >= qs.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) {
                    if (qi + 1 >= qs.size) result = true else { qi++; msg = "${around[qs[qi]]!!.drop(2)}在学校的哪一面？"; a.speaker.say(msg) }
                }
            }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, qs.size), "小导游真棒！", "答了 ${qs.size} 题，错 $miss 次", onAgain = { result = false; game++ }, onDone = { onFinish(starsByMiss(miss, qs.size)) })
    }
}

/** 分糖果（网页版 lab「分糖果」）：一轮一轮地给每个小朋友发一颗，发不够一轮就停，剩下的就是余数。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CandyLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { List(4) { val k = (2..5).random(); val q = (2..6).random(); k to (k * q + (0 until k).random()) } }
    var ri by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var result by remember { mutableStateOf(false) }
    val (k, n) = rounds.getOrElse(ri) { rounds.last() }
    var given by remember(game, ri) { mutableIntStateOf(0) }   // 已经发了几轮
    var right by remember(game, ri) { mutableStateOf(false) }
    val left = n - given * k
    val done = left < k
    val q = n / k; val r = n % k
    GameShell("🍬 分糖果", skyBg(Color(0xFFFFEEF3), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${ri + 1}/${rounds.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (!done) "把 $n 颗糖平均分给 $k 个小朋友。点“发一轮”，每人发 1 颗。" else "发不够一轮了！每人分到几颗？还剩几颗？", mood = if (done) Mood.THINK else Mood.HAPPY, size = 52.dp)
            Text("还没发：" + "🍬".repeat(left), Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(18.dp)).padding(12.dp), fontSize = 22.sp, lineHeight = 30.sp)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                repeat(k) { i ->
                    Column(Modifier.weight(1f).background(X.sunBg, RoundedCornerShape(16.dp)).padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(listOf("👦", "👧", "🧒", "👦🏻", "👧🏻")[i], fontSize = 30.sp)
                        Text("🍬".repeat(given), fontSize = 14.sp, lineHeight = 16.sp, textAlign = TextAlign.Center)
                        Text("$given 颗", fontSize = 13.sp, color = X.text2)
                    }
                }
            }
            if (!done) BigButton("🍬 发一轮（每人 1 颗）", Modifier.fillMaxWidth(), color = X.coral) { given++; Sfx.play("pop", 0.5f) }
            else {
                LabChoice("$n ÷ $k = ？", listOf(if (r == 0) "$q" else "$q …… $r", "${q + 1}", if (r == 0) "$q …… 1" else "$q", "${q - 1} …… ${r + k}").distinct(), "$game-$ri",
                    onRight = { right = true; a.speaker.say("$n 除以 $k 等于 $q" + if (r > 0) "，余 $r。余数比除数小。" else "，正好分完。") }, onWrong = { miss++ })
                if (right) {
                    Text("$n ÷ $k = $q" + if (r > 0) " …… $r　（余数 $r 比除数 $k 小）" else "　（正好分完，没有剩下）", fontSize = 20.sp, color = X.ink, fontWeight = FontWeight.Medium)
                    BigButton(if (ri + 1 >= rounds.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { if (ri + 1 >= rounds.size) result = true else ri++ }
                }
            }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, rounds.size), "分糖果小能手！", "分了 ${rounds.size} 次，错 $miss 次", onAgain = { result = false; game++ }, onDone = { onFinish(starsByMiss(miss, rounds.size)) })
    }
}

/** 方格纸上的面积（网页版 lab「方格纸上的面积」）：在方格纸上一格一格铺，数一数一共几格；长方形的面积 = 长 × 宽。 */
@Composable
fun GridAreaLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { List(4) { (2..7).random() to (2..5).random() } }
    var ri by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var result by remember { mutableStateOf(false) }
    val (w, h) = rounds.getOrElse(ri) { rounds.last() }
    val filled = remember(game, ri) { mutableStateListOf<Int>() }
    var right by remember(game, ri) { mutableStateOf(false) }
    GameShell("🟩 方格纸上的面积", skyBg(Color(0xFFE9F7EC), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${ri + 1}/${rounds.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (filled.size < w * h) "每个小方格是 1 平方厘米。点格子把长方形铺满，看看一共几格。" else "铺满了！长方形的面积是多少？", size = 52.dp)
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(18.dp)).padding(10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                for (y in 0 until 6) Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                    for (x in 0 until 8) {
                        val inside = x < w && y < h; val i = y * 8 + x
                        val on = i in filled
                        Box(Modifier.weight(1f).aspectRatio(1f).press(enabled = inside && !on) { filled += i; Sfx.play("click", 0.3f) }
                            .background(if (on) X.mint else if (inside) X.mintBg else X.paper, RoundedCornerShape(4.dp))
                            .border(if (inside) 2.dp else 1.dp, if (inside) X.mint.copy(alpha = .6f) else X.line, RoundedCornerShape(4.dp)),
                            contentAlignment = Alignment.Center) { if (on) Text("${filled.indexOf(i) + 1}", fontSize = 11.sp, color = Color.White) }
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                SoftButton("一行一行铺", Modifier.weight(1f)) { for (y in 0 until h) for (x in 0 until w) { val i = y * 8 + x; if (i !in filled) filled += i }; Sfx.play("whoosh", 0.4f) }
                Text("长 $w 厘米，宽 $h 厘米", Modifier.weight(1f).padding(top = 12.dp), color = X.text2)
            }
            if (filled.size >= w * h) {
                LabChoice("这个长方形的面积是多少？", listOf("${w * h} 平方厘米", "${2 * (w + h)} 平方厘米", "${w * h} 厘米", "${w + h} 平方厘米").distinct(), "$game-$ri",
                    onRight = { right = true; a.speaker.say("一行 $w 个，有 $h 行，$w 乘 $h 等于 ${w * h}，面积是 ${w * h} 平方厘米。") }, onWrong = { miss++ })
                if (right) {
                    Text("$w × $h = ${w * h}（平方厘米）　长方形的面积 = 长 × 宽", fontSize = 18.sp, color = X.ink)
                    BigButton(if (ri + 1 >= rounds.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { if (ri + 1 >= rounds.size) result = true else ri++ }
                }
            }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, rounds.size), "面积小专家！", "量了 ${rounds.size} 个长方形，错 $miss 次", onAgain = { result = false; game++ }, onDone = { onFinish(starsByMiss(miss, rounds.size)) })
    }
}

/** 万年历（网页版 lab「万年历」）：翻年份、翻月份，看每个月有几天、2 月是 28 天还是 29 天；再考几题。 */
@Composable
fun CalendarLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var ym by remember { mutableStateOf(YearMonth.now()) }
    var quiz by remember { mutableStateOf(false) }
    var game by remember { mutableIntStateOf(0) }
    val qs = remember(game) {
        val m = (1..12).filter { it != 2 }.shuffled().take(3).map { mm -> "$mm 月有几天？" to YearMonth.of(2025, mm).lengthOfMonth() }
        val y = listOf(2024, 2025, 2026, 2028, 2100).shuffled().take(2).map { yy -> "$yy 年的 2 月有几天？" to YearMonth.of(yy, 2).lengthOfMonth() }
        (m + y).shuffled()
    }
    var qi by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var right by remember(game, qi) { mutableStateOf(false) }
    var result by remember { mutableStateOf(false) }
    val days = ym.lengthOfMonth(); val lead = ym.atDay(1).dayOfWeek.value % 7
    val big = ym.monthValue in listOf(1, 3, 5, 7, 8, 10, 12)
    GameShell("📅 万年历", skyBg(Color(0xFFFFF3E0), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            XiaomoSays(if (ym.monthValue == 2) "${ym.year} 年是${if (ym.isLeapYear) "闰年，2 月有 29 天" else "平年，2 月有 28 天"}。" else "${ym.monthValue} 月是${if (big) "大月，有 31 天" else "小月，有 30 天"}。",
                size = 52.dp)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SoftButton("‹ 年") { ym = ym.minusYears(1) }; SoftButton("‹ 月") { ym = ym.minusMonths(1) }
                Text("${ym.year} 年 ${ym.monthValue} 月", Modifier.weight(1f), textAlign = TextAlign.Center, style = MaterialTheme.typography.titleLarge, color = X.ink)
                SoftButton("月 ›") { ym = ym.plusMonths(1) }; SoftButton("年 ›") { ym = ym.plusYears(1) }
            }
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(18.dp)).padding(8.dp)) {
                Row { listOf("日", "一", "二", "三", "四", "五", "六").forEach { Text(it, Modifier.weight(1f), textAlign = TextAlign.Center, color = X.text2, fontSize = 14.sp) } }
                val cells = List(lead) { 0 } + (1..days).toList()
                cells.chunked(7).forEach { row ->
                    Row { for (i in 0 until 7) { val d = row.getOrElse(i) { 0 }
                        val today = d > 0 && ym == YearMonth.now() && d == LocalDate.now().dayOfMonth
                        Text(if (d > 0) "$d" else "", Modifier.weight(1f).padding(2.dp).background(if (today) X.sunBg else Color.Transparent, CircleShape).padding(vertical = 6.dp),
                            textAlign = TextAlign.Center, fontSize = 16.sp, color = if (i == 0 || i == 6) X.coral else X.text) } }
                }
            }
            Text("一、三、五、七、八、十、腊（十二月），三十一天永不差。四年一闰；整百年要四百年一闰。", fontSize = 15.sp, color = X.text2)
            if (!quiz) BigButton("考考我 →", Modifier.fillMaxWidth(), color = X.mint) { quiz = true }
            else qs.getOrNull(qi)?.let { (q, ans) ->
                LabChoice(q, listOf("$ans 天") + listOf(28, 29, 30, 31).filter { it != ans }.map { "$it 天" }, "$game-$qi", onRight = { right = true }, onWrong = { miss++ })
                if (right) BigButton(if (qi + 1 >= qs.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { if (qi + 1 >= qs.size) result = true else qi++ }
            }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, qs.size), "日历小专家！", "答了 ${qs.size} 题，错 $miss 次", onAgain = { result = false; game++ }, onDone = { onFinish(starsByMiss(miss, qs.size)) })
    }
}

/** 元角和小数（网页版 lab「元角和小数」）：往盘子里放 1 元和 1 角，凑出要的钱数；3 元 5 角就是 3.5 元。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MoneyLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val rounds = remember(game) { List(4) { (1..9).random() * 10 + (1..9).random() } }   // 单位：角
    var ri by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var result by remember { mutableStateOf(false) }
    val target = rounds.getOrElse(ri) { rounds.last() }
    var yuan by remember(game, ri) { mutableIntStateOf(0) }
    var jiao by remember(game, ri) { mutableIntStateOf(0) }
    var right by remember(game, ri) { mutableStateOf(false) }
    val total = yuan * 10 + jiao
    val show = { t: Int -> "${t / 10}.${t % 10} 元" }
    val sc by animateFloatAsState(if (total == target) 1.1f else 1f, tween(200), label = "m")
    GameShell("🪙 元角和小数", skyBg(Color(0xFFFFF6D6), Color(0xFFFFF8EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${ri + 1}/${rounds.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(if (total != target) "凑出 ${show(target)}：点 1 元、1 角放进盘子。10 角就是 1 元。" else "凑好了！${target / 10} 元 ${target % 10} 角写成小数是几元？", size = 52.dp)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                BigButton("💴 1 元", Modifier.weight(1f), color = X.coral, enabled = !right) { yuan++; Sfx.play("click", 0.4f) }
                BigButton("🪙 1 角", Modifier.weight(1f), color = X.sun, textColor = X.text, enabled = !right) { jiao++; if (jiao >= 10) { jiao -= 10; yuan++; Sfx.play("ding", 0.5f) } else Sfx.play("click", 0.4f) }
                SoftButton("↺") { yuan = 0; jiao = 0 }
            }
            FlowRow(Modifier.fillMaxWidth().heightIn(min = 90.dp).background(Color.White, RoundedCornerShape(20.dp)).padding(10.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                repeat(yuan) { Text("💴", fontSize = 30.sp) }; repeat(jiao) { Text("🪙", fontSize = 24.sp) }
            }
            Text("盘子里：$yuan 元 $jiao 角 = ${show(total)}", Modifier.fillMaxWidth().alpha(if (total > 0) 1f else 0.5f), textAlign = TextAlign.Center,
                fontSize = (22 * sc).sp, color = if (total == target) X.mint else if (total > target) X.coral else X.ink, fontWeight = FontWeight.Medium)
            if (total > target) Text("多了！点 ↺ 重新放。", color = X.coral)
            if (total == target) {
                LabChoice("${target / 10} 元 ${target % 10} 角 = ？ 元", listOf("${target / 10}.${target % 10}", "${target / 10}.0${target % 10}", "${target % 10}.${target / 10}", "${target}").distinct(), "$game-$ri",
                    onRight = { right = true; a.speaker.say("${target / 10} 元 ${target % 10} 角是 ${target / 10} 点 ${target % 10} 元。小数点左边是元，右边一位是角。") }, onWrong = { miss++ })
                if (right) BigButton(if (ri + 1 >= rounds.size) "完成 ★" else "下一题 →", Modifier.fillMaxWidth(), color = X.mint) { if (ri + 1 >= rounds.size) result = true else ri++ }
            }
            Box(Modifier.heightIn(min = 12.dp))
        }
        if (result) GameResult(starsByMiss(miss, rounds.size), "理财小能手！", "凑了 ${rounds.size} 次，错 $miss 次", onAgain = { result = false; game++ }, onDone = { onFinish(starsByMiss(miss, rounds.size)) })
    }
}

/** 题库书的实验室：网页实验室的名字 → App 里的实验室（编号）。没对上的不显示。 */
object BankLabs {
    private val MAP = listOf(
        "小导游" to "dir", "东南西北" to "dir", "分糖果" to "candy", "平均分" to "candy", "方格纸上的面积" to "grid", "铺一铺" to "grid",
        "万年历" to "cal", "元角和小数" to "money", "搭配" to "combo", "从不同方向看" to "cube",
    )
    val INFO = mapOf("dir" to ("我是小导游" to "🧭"), "candy" to ("分糖果" to "🍬"), "grid" to ("方格纸上的面积" to "🟩"), "cal" to ("万年历" to "📅"),
        "money" to ("元角和小数" to "🪙"), "combo" to ("搭配：帽子和衣服" to "🎩"), "cube" to ("3D 积木：从不同方向看" to "🧊"))
    fun kindOf(labName: String): String? = MAP.firstOrNull { labName.contains(it.first) }?.second

    @Composable
    fun Open(kind: String, onFinish: (Int) -> Unit, onBack: () -> Unit) = when (kind) {
        "dir" -> DirLab(onFinish, onBack)
        "candy" -> CandyLab(onFinish, onBack)
        "grid" -> GridAreaLab(onFinish, onBack)
        "cal" -> CalendarLab(onFinish, onBack)
        "money" -> MoneyLab(onFinish, onBack)
        "combo" -> ComboLab(onFinish = onFinish, onBack = onBack)
        "cube" -> CubeGame(onFinish = onFinish, onBack = onBack)
        else -> com.ailearn.xiaomo.ui.screens.EmptyHint("实验室", onBack)
    }
}
