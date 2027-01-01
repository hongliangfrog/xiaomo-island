package com.ailearn.xiaomo.ui.games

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
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import kotlin.random.Random

/* 算式拆一拆（二 混合运算）：点一点先算哪个运算符，点对了就算出来，写成下一行（递等式）。规则和网页版 labs-新.js 的 mixLab 一样。 */

private val OPS = setOf("+", "−", "×", "÷")
private fun calc(a: Int, o: String, b: Int) = when (o) { "+" -> a + b; "−" -> a - b; "×" -> a * b; else -> a / b }

/** 这一行先算哪个运算符（下标）：有括号先算括号里（括号里也先乘除）；再先乘除；同级从左往右。 */
internal fun firstOp(t: List<String>): Int {
    val lp = t.indexOf("(")
    if (lp >= 0) {
        val inner = t.subList(lp + 1, t.indexOf(")"))
        val k = inner.indices.firstOrNull { it % 2 == 1 && (inner[it] == "×" || inner[it] == "÷") }
        return lp + 1 + (k ?: 1)
    }
    val k = t.indexOfFirst { it == "×" || it == "÷" }
    return if (k >= 0) k else 1
}

/** 算掉第 i 个运算符，得到递等式的下一行；括号里只剩一个数时去掉括号。 */
internal fun stepExpr(t: List<String>, i: Int): List<String> {
    val v = calc(t[i - 1].toInt(), t[i], t[i + 1].toInt())
    val out = t.toMutableList()
    repeat(3) { out.removeAt(i - 1) }
    out.add(i - 1, v.toString())
    val lp = out.indexOf("(")
    if (lp >= 0 && out.getOrNull(lp + 2) == ")") { out.removeAt(lp + 2); out.removeAt(lp) }
    return out
}

private fun whyNot(t: List<String>, i: Int): String = when {
    "(" in t -> "先别急！有括号，要先算括号里面的。"
    t.any { it == "×" || it == "÷" } && (t[i] == "+" || t[i] == "−") -> "先别急！有乘、除法又有加、减法，要先算乘、除法。"
    else -> "先别急！同一级运算，要从左往右按顺序算。"
}

/** 出一道：0 同级运算，1 两级运算，2 带括号。数不大，每一步都是整数、不出负数。 */
internal fun genExpr(kind: Int, r: Random): List<String> = when (kind) {
    0 -> if (r.nextBoolean()) { val a = r.nextInt(30, 90); val b = r.nextInt(5, a - 5); listOf("$a", "−", "$b", "+", "${r.nextInt(5, 40)}") }
         else { val b = r.nextInt(2, 10); val q = r.nextInt(2, 10); listOf("${b * q}", "÷", "$b", "×", "${r.nextInt(2, 10)}") }
    1 -> when (r.nextInt(3)) {
        0 -> listOf("${r.nextInt(5, 60)}", "+", "${r.nextInt(2, 10)}", "×", "${r.nextInt(2, 10)}")
        1 -> { val b = r.nextInt(2, 10); val c = r.nextInt(2, 10); listOf("${b * c + r.nextInt(5, 50)}", "−", "$b", "×", "$c") }
        else -> { val b = r.nextInt(2, 10); val q = r.nextInt(2, 10); listOf("${b * q}", "÷", "$b", "+", "${r.nextInt(1, 20)}") }
    }
    else -> if (r.nextBoolean()) listOf("(", "${r.nextInt(5, 40)}", "+", "${r.nextInt(2, 30)}", ")", "×", "${r.nextInt(2, 6)}")
         else { val c = r.nextInt(2, 10); val q = r.nextInt(2, 10); val b = r.nextInt(2, 30); listOf("(", "${c * q + b}", "−", "$b", ")", "÷", "$c") }
}

private fun show(t: List<String>) = t.joinToString(" ").replace("( ", "(").replace(" )", ")")
private val KINDS = listOf(0, 1, 2, 1)

/** 算式拆一拆：4 道（同级、两级、带括号、两级），每道一行一行写成递等式。点错的次数越少星星越多。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MixLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val rnd = remember(game) { Random(System.nanoTime()) }
    var round by remember(game) { mutableIntStateOf(0) }
    var lines by remember(game, round) { mutableStateOf(listOf(genExpr(KINDS[round.coerceAtMost(KINDS.lastIndex)], rnd))) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var bad by remember(game, round) { mutableIntStateOf(-1) }
    var say by remember(game, round) { mutableStateOf(if (round == 0) "点一点：这道算式应该先算哪个运算符？点对了就会算出来，写成下一行，这叫递等式。" else "再来一道：先算哪个运算符？") }
    val cur = lines.last()
    val solved = cur.size == 1
    val finished = round >= KINDS.size
    val stars = starsByMiss(miss, KINDS.size * 2)
    ProvideAsk(remember(round, solved) {
        Asks.unit("算式拆一拆", "孩子在练混合运算的递等式：${show(lines.first())}。运算顺序：有括号先算括号里面的；既有乘除又有加减，先乘除后加减；同一级从左往右。" +
            (if (solved) "已经算完，等于 ${cur[0]}。" else "还没算完，不要直接说答案，帮他想先算哪一步。"),
            listOf("为什么要先算这一步？", "如果先算加法会怎样？", "生活里哪里会用到这样的算式？"))
    })
    LaunchedEffect(game, round) { if (!finished) a.speaker.say(say) }
    fun pick(i: Int) {
        if (solved) return
        val f = firstOp(cur)
        if (i != f) { miss++; bad = i; Sfx.play("buzz", .5f); say = whyNot(cur, i); a.speaker.say(say); return }
        Sfx.play("ding", .6f); bad = -1
        val next = stepExpr(cur, i)
        lines = lines + listOf(next)
        say = if (next.size == 1) "🌟 算完了：${show(lines.first())} = ${next[0]}。说一说：你为什么先算那一步？" else "对！再点下一步要算的运算符。"
        a.speaker.say(say)
    }
    GameShell("🧮 算式拆一拆", skyBg(Color(0xFFFFF6EA), Color(0xFFDDF4EC)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${minOf(round + 1, KINDS.size)}/${KINDS.size}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(say, mood = if (solved) Mood.CHEER else if (bad >= 0) Mood.THINK else Mood.HAPPY, size = 56.dp, onTapXiaomo = { a.speaker.say(say) })
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(22.dp)).border(2.dp, X.line, RoundedCornerShape(22.dp)).padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)) {
                lines.forEachIndexed { li, t ->
                    val last = li == lines.lastIndex
                    FlowRow(verticalArrangement = Arrangement.spacedBy(6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        if (li > 0) Tok("=", last)
                        t.forEachIndexed { i, s ->
                            if (last && !solved && s in OPS) Box(Modifier.widthIn(min = 52.dp).height(52.dp).press { pick(i) }
                                .background(if (i == bad) X.peach else X.sky, RoundedCornerShape(14.dp))
                                .border(2.dp, if (i == bad) X.notYet else X.ink.copy(alpha = .35f), RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
                                Text(s, fontSize = 28.sp, fontWeight = FontWeight.Bold, color = X.ink)
                            } else Tok(s, last)
                        }
                    }
                }
            }
            Text("口诀：有括号，先算括号里的；先乘除，后加减；同一级，从左往右。", style = MaterialTheme.typography.bodyMedium, color = X.text2,
                modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            if (solved) BigButton(if (round + 1 < KINDS.size) "下一道 →" else "完成 ✓", Modifier.fillMaxWidth(), color = X.mint) {
                a.speaker.stop(); round++; if (round >= KINDS.size) Sfx.play("win", .7f)
            }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "递等式写得真清楚！", "点错了 $miss 次。记住：每算一步，就把结果写在下一行，前面写等号。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}

@Composable
private fun Tok(s: String, strong: Boolean) {
    Box(Modifier.height(52.dp).padding(horizontal = 2.dp), contentAlignment = Alignment.Center) {
        Text(s, fontSize = 30.sp, fontWeight = if (strong) FontWeight.SemiBold else FontWeight.Normal, color = if (strong) X.text else X.text2)
    }
}
