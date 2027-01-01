package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.learn.digits3
import com.ailearn.xiaomo.ui.theme.X

private val digitStyle = TextStyle(fontSize = 44.sp, fontWeight = FontWeight.SemiBold, color = X.text)
private val PLACE = listOf("个", "十", "百")

/**
 * 竖式减法。列从左到右是百、十、个（下标 2、1、0）。
 * answer[i]：答案第 i 位（null 是空格）；mod[i]：借位后上面的数改成了几；plusTen[i]：这一位借来了 10。
 * active：正在填的格；colTap 不为空时可以点整列（找错用），picked 是选中的列，bad 是标出来的错列。
 */
@Composable
fun ColumnSub(
    a: Int,
    b: Int,
    answer: List<Int?>,
    modifier: Modifier = Modifier,
    mod: List<Int?> = listOf(null, null, null),
    plusTen: List<Boolean> = listOf(false, false, false),
    active: Int? = null,
    onSlot: ((Int) -> Unit)? = null,
    colTap: ((Int) -> Unit)? = null,
    picked: Int? = null,
    bad: Set<Int> = emptySet(),
    good: Set<Int> = emptySet(),
) {
    val top = digits3(a)
    val bot = digits3(b)
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.Bottom) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Spacer(Modifier.height(96.dp))
            Text("−", style = digitStyle, modifier = Modifier.padding(bottom = 84.dp))
        }
        for (i in 2 downTo 0) {
            DigitColumn(i, top[i], bot[i], answer[i], mod[i], plusTen[i], active == i, onSlot, colTap, picked == i, i in bad, i in good)
        }
    }
}

@Composable
private fun DigitColumn(
    i: Int, top: Int, bot: Int, ans: Int?, mod: Int?, plusTen: Boolean,
    active: Boolean, onSlot: ((Int) -> Unit)?, colTap: ((Int) -> Unit)?, picked: Boolean, bad: Boolean, good: Boolean,
) {
    val bg by animateColorAsState(
        when { bad -> X.peach; good -> X.mintBg; picked -> X.sky; else -> Color.Transparent }, label = "col",
    )
    val colMod = if (colTap != null) Modifier.press { colTap(i) } else Modifier
    Column(
        colMod.background(bg, RoundedCornerShape(18.dp)).padding(horizontal = 6.dp, vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(PLACE[i], fontSize = 13.sp, color = X.text2)
        Box(Modifier.height(30.dp), contentAlignment = Alignment.Center) {
            val small = when {
                mod != null && plusTen -> "1${mod}"
                mod != null -> "$mod"
                plusTen -> "1$top"
                else -> ""
            }
            Text(small, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = X.notYet)
        }
        Text(
            "$top", style = digitStyle,
            textDecoration = if (mod != null || plusTen) TextDecoration.LineThrough else TextDecoration.None,
            color = if (mod != null || plusTen) X.text2 else X.text,
        )
        Text("$bot", style = digitStyle)
        Box(Modifier.width(56.dp).height(4.dp).background(X.text, RoundedCornerShape(2.dp)))
        Spacer(Modifier.height(8.dp))
        val slotMod = if (onSlot != null) Modifier.press { onSlot(i) } else Modifier
        Box(
            slotMod.size(56.dp, 64.dp)
                .background(if (active) X.sky else if (onSlot != null) Color.White else Color.Transparent, RoundedCornerShape(14.dp))
                .border(if (onSlot != null) 2.5.dp else 0.dp, if (active) X.ink else X.line, RoundedCornerShape(14.dp)),
            contentAlignment = Alignment.Center,
        ) {
            Text(ans?.toString() ?: "", style = digitStyle.copy(color = if (bad) X.notYet else X.ink))
        }
    }
}
