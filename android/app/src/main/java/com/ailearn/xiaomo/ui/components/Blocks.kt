package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.learn.digits3
import com.ailearn.xiaomo.ui.theme.X

private val PLACE_NAME = listOf("个", "十", "百")
/** 计数单位，和课本说法一致："1 个十是 10 个一"。 */
private val UNIT = listOf("一", "十", "百")
private val PLACE_COLOR = listOf(X.coral, X.mint, X.sun)

/**
 * 方块教具：百板、十条、个块。点一列拿走一个；不够拿时，点左边一列的"拆开"把 1 个换成 10 个。
 * 全部拿完后 onDone(剩下的数)。onEvent 记录孩子的操作（拆开了几次、有没有先拆再拿），给学情模型用。
 */
@Composable
fun BlocksBoard(a: Int, b: Int, modifier: Modifier = Modifier, onEvent: (String) -> Unit = {}, onDone: (Int) -> Unit) {
    val need = remember(a, b) { digits3(b) }
    val have = remember(a, b) { mutableStateOf(digits3(a).toList()) }
    val taken = remember(a, b) { mutableStateOf(listOf(0, 0, 0)) }
    var tip by remember(a, b) { mutableStateOf("从个位开始：点一点个块，拿走 ${need[0]} 个。") }
    var lend by remember(a, b) { mutableIntStateOf(-1) }

    fun left(i: Int) = need[i] - taken.value[i]
    fun take(i: Int) {
        val firstUnfinished = (0..2).firstOrNull { left(it) > 0 } ?: return
        if (i != firstUnfinished) { tip = "先把${PLACE_NAME[firstUnfinished]}位拿完，再拿${PLACE_NAME[i]}位。"; return }
        if (left(i) == 0) return
        if (have.value[i] == 0) {
            tip = "${PLACE_NAME[i]}位一个都没有了，不够拿！向${PLACE_NAME[i + 1]}位借一个，点它下面的「拆开」。"
            lend = i + 1; onEvent("blocks_short_$i"); return
        }
        have.value = have.value.toMutableList().also { it[i]-- }
        taken.value = taken.value.toMutableList().also { it[i]++ }
        tip = when {
            left(i) > 0 -> "还要拿走 ${left(i)} 个${UNIT[i]}。"
            i < 2 && left(i + 1) > 0 -> "${PLACE_NAME[i]}位拿完了！接着拿${PLACE_NAME[i + 1]}位，要拿走 ${need[i + 1]} 个。"
            else -> "全拿完了！数一数还剩多少？"
        }
        if ((0..2).all { left(it) == 0 }) onDone(have.value[2] * 100 + have.value[1] * 10 + have.value[0])
    }
    fun breakOne(i: Int) {
        if (i == 0 || have.value[i] == 0) { if (i > 0) tip = "${PLACE_NAME[i]}位也没有了，再向左边借。"; if (i < 2) lend = i + 1; return }
        have.value = have.value.toMutableList().also { it[i]--; it[i - 1] += 10 }
        tip = "1 个${UNIT[i]}换成了 10 个${UNIT[i - 1]}！${PLACE_NAME[i]}位少了 1 个${UNIT[i]}。"
        lend = -1; onEvent("blocks_break_$i")
    }

    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(tip, style = MaterialTheme.typography.titleMedium, color = X.ink, modifier = Modifier.fillMaxWidth().height(52.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            for (i in 2 downTo 0) {
                Column(
                    Modifier.weight(1f).background(PLACE_COLOR[i].copy(alpha = .12f), RoundedCornerShape(20.dp)).padding(8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text("${PLACE_NAME[i]}位  ${have.value[i]}", style = MaterialTheme.typography.titleMedium, color = X.text)
                    Text(if (left(i) > 0) "还要拿 ${left(i)}" else "拿完了 ✓", fontSize = 13.sp, color = if (left(i) > 0) X.text2 else X.mint)
                    PlacePile(i, have.value[i], Modifier.fillMaxWidth().height(168.dp).press { take(i) })
                    if (i > 0) {
                        Text(
                            "拆开", textAlign = TextAlign.Center,
                            modifier = Modifier.padding(top = 6.dp).width(84.dp)
                                .background(if (lend == i) X.notYet else Color.White, RoundedCornerShape(50))
                                .press { breakOne(i) }.padding(vertical = 8.dp),
                            color = if (lend == i) Color.White else X.text, style = MaterialTheme.typography.titleMedium,
                        )
                    }
                }
            }
        }
    }
}

/** 一列方块。数量变多时（刚拆开），新出来的那几个弹一下。 */
@Composable
private fun PlacePile(place: Int, count: Int, modifier: Modifier) {
    val pop = remember { Animatable(1f) }
    var last by remember { mutableIntStateOf(count) }
    LaunchedEffect(count) {
        if (count > last) { pop.snapTo(0.2f); pop.animateTo(1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow)) }
        last = count
    }
    Canvas(modifier) {
        val fresh = if (pop.value < 1f) 10 else 0
        for (k in 0 until count) {
            val sc = if (k >= count - fresh) pop.value else 1f
            when (place) {
                2 -> drawUnit(Offset((k % 2) * size.width / 2 + 6f, (k / 2) * 34.dp.toPx()), Size(size.width / 2 - 12f, 30.dp.toPx()), X.sun, sc, grid = 10)
                1 -> drawUnit(Offset((k % 6) * size.width / 6 + 3f, (k / 6) * 54.dp.toPx()), Size(size.width / 6 - 6f, 48.dp.toPx()), X.mint, sc, grid = 0)
                else -> drawUnit(Offset((k % 5) * size.width / 5 + 3f, (k / 5) * (size.width / 5)), Size(size.width / 5 - 6f, size.width / 5 - 6f), X.coral, sc, grid = 0)
            }
        }
    }
}

private fun DrawScope.drawUnit(o: Offset, s: Size, c: Color, scale: Float, grid: Int) {
    val w = s.width * scale
    val h = s.height * scale
    val p = Offset(o.x + (s.width - w) / 2, o.y + (s.height - h) / 2)
    drawRoundRect(c, p, Size(w, h), CornerRadius(5f))
    drawRoundRect(c.darker(), p, Size(w, h), CornerRadius(5f), style = Stroke(2f))
    if (grid > 0) for (g in 1 until grid) {
        drawLine(c.darker(.86f), Offset(p.x + w * g / grid, p.y), Offset(p.x + w * g / grid, p.y + h), 1f)
    }
}
