package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.ui.theme.X

/** 掌握度条：从 before 慢慢长到 after，右边写百分比。 */
@Composable
fun MasteryBar(before: Double, after: Double, modifier: Modifier = Modifier) {
    val v = remember { Animatable(before.toFloat()) }
    LaunchedEffect(after) { v.animateTo(after.toFloat(), tween(1200, delayMillis = 300, easing = FastOutSlowInEasing)) }
    Column(modifier) {
        Row {
            Box(Modifier.weight(1f).height(22.dp).padding(top = 2.dp).background(X.line, RoundedCornerShape(11.dp))) {
                Box(
                    Modifier.fillMaxWidth(v.value.coerceIn(0.03f, 1f)).fillMaxHeight()
                        .background(if (v.value >= 0.95f) X.mint else X.sun, RoundedCornerShape(11.dp)),
                )
            }
            Text("${(v.value * 100).toInt()}%", style = MaterialTheme.typography.titleMedium, color = X.text, modifier = Modifier.padding(start = 10.dp))
        }
    }
}
