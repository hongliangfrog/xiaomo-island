package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.ui.theme.X

/** 按下时缩小一点并轻震一下；松手弹回。所有可点的大块都用它，手感统一。 */
@Composable
fun Modifier.press(enabled: Boolean = true, onClick: () -> Unit): Modifier {
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    val sc by animateFloatAsState(if (pressed) 0.94f else 1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessMedium), label = "press")
    val haptic = LocalHapticFeedback.current
    return this.scale(sc).clickable(src, indication = null, enabled = enabled) {
        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        onClick()
    }
}

/** 主按钮：大、圆、颜色饱满，底部有一层深色"厚度"，像一块能按下去的糖。 */
@Composable
fun BigButton(
    text: String,
    modifier: Modifier = Modifier,
    color: Color = X.coral,
    textColor: Color = Color.White,
    enabled: Boolean = true,
    height: Dp = 60.dp,
    onClick: () -> Unit,
) {
    Box(
        modifier
            .alpha(if (enabled) 1f else 0.45f)
            .press(enabled, onClick)
            .heightIn(min = height)
            .shadow(0.dp, RoundedCornerShape(height / 2))
            .background(color.darker(), RoundedCornerShape(height / 2))
            .padding(bottom = 5.dp)
            .background(color, RoundedCornerShape(height / 2))
            .padding(horizontal = 26.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(text, style = MaterialTheme.typography.labelLarge, color = textColor, textAlign = TextAlign.Center)
    }
}

/** 次要按钮：白底描边。 */
@Composable
fun SoftButton(text: String, modifier: Modifier = Modifier, color: Color = X.ink, enabled: Boolean = true, onClick: () -> Unit) {
    Box(
        modifier
            .alpha(if (enabled) 1f else 0.45f)
            .press(enabled, onClick)
            .heightIn(min = 52.dp)
            .background(Color.White, RoundedCornerShape(26.dp))
            .border(2.dp, color.copy(alpha = .35f), RoundedCornerShape(26.dp))
            .padding(horizontal = 20.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center,
    ) { Text(text, style = MaterialTheme.typography.titleMedium, color = color, textAlign = TextAlign.Center) }
}

fun Color.darker(f: Float = 0.78f) = Color(red * f, green * f, blue * f, alpha)

/** 白色圆角卡片，带很淡的阴影。 */
@Composable
fun XCard(modifier: Modifier = Modifier, color: Color = X.card, pad: Dp = 18.dp, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier
            .shadow(6.dp, RoundedCornerShape(26.dp), ambientColor = X.inkDeep.copy(alpha = .08f), spotColor = X.inkDeep.copy(alpha = .10f))
            .background(color, RoundedCornerShape(26.dp))
            .padding(pad),
        content = content,
    )
}

/** 小墨说话：左边小墨，右边气泡。点小墨可以再听一遍。 */
@Composable
fun XiaomoSays(
    text: String,
    modifier: Modifier = Modifier,
    mood: Mood = Mood.HAPPY,
    speaking: Boolean = false,
    size: Dp = 92.dp,
    onTapXiaomo: (() -> Unit)? = null,
) {
    Row(modifier, verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Xiaomo(if (onTapXiaomo != null) Modifier.press(onClick = onTapXiaomo) else Modifier, size = size, mood = mood, speaking = speaking)
        Box(
            Modifier
                .padding(bottom = size * 0.35f)
                .shadow(4.dp, RoundedCornerShape(22.dp, 22.dp, 22.dp, 6.dp), ambientColor = X.inkDeep.copy(alpha = .08f))
                .background(Color.White, RoundedCornerShape(22.dp, 22.dp, 22.dp, 6.dp))
                .padding(horizontal = 16.dp, vertical = 12.dp),
        ) { Text(text, style = MaterialTheme.typography.titleMedium, color = X.text) }
    }
}

/** 只有气泡（左下角是尖），放在 3D 小墨旁边用。 */
@Composable
fun SpeechBubble(text: String, modifier: Modifier = Modifier) {
    Box(
        modifier
            .shadow(4.dp, RoundedCornerShape(22.dp, 22.dp, 22.dp, 6.dp), ambientColor = X.inkDeep.copy(alpha = .08f))
            .background(Color.White, RoundedCornerShape(22.dp, 22.dp, 22.dp, 6.dp))
            .padding(horizontal = 16.dp, vertical = 12.dp),
    ) { Text(text, style = MaterialTheme.typography.titleMedium, color = X.text) }
}

/** 小标签。 */
@Composable
fun Tag(text: String, color: Color = X.ink, bg: Color = X.sky, modifier: Modifier = Modifier) {
    Text(
        text, modifier.background(bg, RoundedCornerShape(50)).padding(horizontal = 12.dp, vertical = 5.dp),
        style = MaterialTheme.typography.bodyMedium, color = color,
    )
}

/** 一行按钮平分宽度。 */
@Composable
fun ButtonRow(modifier: Modifier = Modifier, content: @Composable RowScope.() -> Unit) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically, content = content)
}
