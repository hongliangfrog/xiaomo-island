package com.ailearn.xiaomo.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.ui.theme.X

/** 数字键盘：大键、圆角，按下有回弹。-1 表示删除。 */
@Composable
fun Keypad(modifier: Modifier = Modifier, onKey: (Int) -> Unit) {
    val rows = listOf(listOf(1, 2, 3, 4, 5), listOf(6, 7, 8, 9, 0))
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        rows.forEachIndexed { r, row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { k -> Key("$k", Modifier.weight(1f)) { onKey(k) } }
                if (r == 1) Key("⌫", Modifier.weight(1f), dim = true) { onKey(-1) }
                else Box(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun Key(label: String, modifier: Modifier, dim: Boolean = false, onClick: () -> Unit) {
    Box(
        modifier.height(58.dp).press(onClick = onClick)
            .background(X.line, RoundedCornerShape(18.dp))
            .background(if (dim) X.peach else X.card, RoundedCornerShape(18.dp)),
        contentAlignment = Alignment.Center,
    ) { Text(label, fontSize = 26.sp, fontWeight = FontWeight.SemiBold, color = X.text) }
}
