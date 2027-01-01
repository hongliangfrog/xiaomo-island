package com.ailearn.xiaomo.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.R

/** 配色：暖纸底 + 小墨的墨蓝；答错用暖橙"还差一点"，不用刺眼的红。 */
object X {
    val paper = Color(0xFFFFF6EA)
    val card = Color(0xFFFFFFFF)
    val ink = Color(0xFF3442A8)
    val inkDeep = Color(0xFF232B73)
    val text = Color(0xFF2B2233)
    val text2 = Color(0xFF6B6275)
    val line = Color(0xFFEFE3D2)
    val coral = Color(0xFFFF7A59)
    val sun = Color(0xFFFFC94A)
    val mint = Color(0xFF2FA58A)
    val notYet = Color(0xFFF08A3C)
    val sky = Color(0xFFDCEBFF)
    val lavender = Color(0xFFE9E3FF)
    val peach = Color(0xFFFFE3D3)
    val mintBg = Color(0xFFDDF4EC)
    val sunBg = Color(0xFFFFF0C7)
    val leaf = Color(0xFF5FC27E)
    val blush = Color(0xFFFF8FB1)
}

/** 霞鹜文楷：标题、按钮、小墨的固定台词用；大模型生成的文字用系统字体（楷体子集只有 2500 个常用字）。 */
val Kai = FontFamily(Font(R.font.wenkai, FontWeight.Normal), Font(R.font.wenkai_medium, FontWeight.Medium))

private val typo = Typography(
    displaySmall = TextStyle(fontFamily = Kai, fontWeight = FontWeight.Medium, fontSize = 34.sp, lineHeight = 42.sp),
    headlineMedium = TextStyle(fontFamily = Kai, fontWeight = FontWeight.Medium, fontSize = 28.sp, lineHeight = 36.sp),
    headlineSmall = TextStyle(fontFamily = Kai, fontWeight = FontWeight.Medium, fontSize = 24.sp, lineHeight = 32.sp),
    titleLarge = TextStyle(fontFamily = Kai, fontWeight = FontWeight.Medium, fontSize = 21.sp, lineHeight = 28.sp),
    titleMedium = TextStyle(fontFamily = Kai, fontWeight = FontWeight.Medium, fontSize = 18.sp, lineHeight = 25.sp),
    bodyLarge = TextStyle(fontSize = 17.sp, lineHeight = 26.sp),
    bodyMedium = TextStyle(fontSize = 15.sp, lineHeight = 22.sp),
    labelLarge = TextStyle(fontFamily = Kai, fontWeight = FontWeight.Medium, fontSize = 18.sp),
)

@Composable
fun XiaomoTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = X.ink, onPrimary = Color.White, secondary = X.coral, onSecondary = Color.White,
            tertiary = X.mint, background = X.paper, onBackground = X.text, surface = X.card, onSurface = X.text,
            surfaceVariant = X.paper, onSurfaceVariant = X.text2, outline = X.line, error = X.notYet,
        ),
        typography = typo,
        shapes = Shapes(small = RoundedCornerShape(14.dp), medium = RoundedCornerShape(22.dp), large = RoundedCornerShape(30.dp)),
        content = content,
    )
}
