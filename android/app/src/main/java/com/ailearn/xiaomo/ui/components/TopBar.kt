package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.theme.X

/** 顶栏：左边圆形返回键，中间标题，右边可以放进度点；页面给了"问小墨"的内容时，最右边是小墨按钮。 */
@Composable
fun TopBar(title: String, onBack: () -> Unit, modifier: Modifier = Modifier, trailing: @Composable () -> Unit = {}) {
    val a = app()
    Row(modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(46.dp).press(onClick = onBack).background(X.card, CircleShape),
            contentAlignment = Alignment.Center,
        ) { Text("←", fontSize = 24.sp, color = X.text) }
        Text(title, style = MaterialTheme.typography.titleLarge, color = X.text, maxLines = 1, overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f).padding(horizontal = 12.dp))
        trailing()
        if (a.ask.value != null) AskButton { a.askOpen.value = true }
    }
}

/** 进度点：做完的是实心，当前这题拉长。 */
@Composable
fun ProgressDots(total: Int, current: Int, results: List<Boolean?>) {
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
        for (i in 0 until total) {
            val w by animateDpAsState(if (i == current) 26.dp else 12.dp, label = "dot")
            val c by animateColorAsState(
                when { i == current -> X.ink; results.getOrNull(i) == true -> X.mint; results.getOrNull(i) == false -> X.notYet; else -> X.line },
                label = "dotc",
            )
            Box(Modifier.width(w).height(12.dp).background(c, RoundedCornerShape(6.dp)))
        }
    }
}
