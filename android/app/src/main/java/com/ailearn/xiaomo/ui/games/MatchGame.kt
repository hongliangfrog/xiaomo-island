package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.VisualView
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay

/** 一张牌。pair 相同的两张是一对；visual 不为空时牌面画图（分数图）。 */
data class MCard(
    val pair: Int, val label: String, val kai: Boolean = false, val visual: Visual? = null,
    val say: String? = null, val en: Boolean = false, val audio: String? = null, val sub: String = "yw",
)

/**
 * 翻翻乐：牌背朝上，一次翻两张，是一对就留下来。翻开时会读出牌上的内容。
 * 步数越少星星越多；全部配完就过关。
 */
@Composable
fun MatchGame(title: String, tip: String, deck: List<Pair<MCard, MCard>>, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val cards = remember(game) { deck.flatMap { listOf(it.first, it.second) }.shuffled() }
    val open = remember(game) { mutableStateListOf<Int>() }
    val matched = remember(game) { mutableStateListOf<Int>() }
    var moves by remember(game) { mutableIntStateOf(0) }
    var lastPair by remember(game) { mutableIntStateOf(-1) }
    ProvideAsk(remember(game, lastPair) {
        val p = deck.getOrNull(lastPair)
        Asks.unit(title, "孩子在玩翻翻乐「$title」：$tip。一共 ${deck.size} 对：" + deck.joinToString("；") { "${it.first.label}—${it.second.label}" } +
            (p?.let { "。刚配上：${it.first.label}—${it.second.label}" } ?: ""), listOf("刚才那一对是什么意思？", "有什么记住它们的好办法？", "再给我讲一个例子"))
    })
    LaunchedEffect(open.size) {
        if (open.size < 2) return@LaunchedEffect
        val (i, j) = open[0] to open[1]
        moves++
        if (cards[i].pair == cards[j].pair) {
            delay(250); Sfx.play("ding", 0.6f); matched += i; matched += j; lastPair = cards[i].pair; open.clear()
        } else { delay(900); Sfx.play("flip", 0.4f); open.clear() }
    }
    val finished = matched.size == cards.size && cards.isNotEmpty()
    val stars = when { moves <= deck.size + 2 -> 3; moves <= deck.size + 6 -> 2; else -> 1 }
    GameShell(title, skyBg(Color(0xFFFFF0C7), Color(0xFFFFE3D3)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("翻了 $moves 次", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(tip, style = MaterialTheme.typography.titleMedium, color = X.text2, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            val cols = if (cards.size > 12) 4 else 3
            cards.indices.chunked(cols).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { i ->
                        val up = i in open || i in matched
                        FlipCard(cards[i], up, i in matched, Modifier.weight(1f)) {
                            // 用最新的状态判断（快速连点两下时，同一张牌不能翻两次、跟自己配成一对）
                            if (i in open || i in matched || open.size >= 2) return@FlipCard
                            Sfx.play("flip", 0.5f); open += i
                            cards[i].say?.let { a.speaker.speak(it, cards[i].audio, cards[i].sub, cards[i].en) }
                        }
                    }
                    repeat(cols - row.size) { Box(Modifier.weight(1f)) }
                }
            }
        }
        if (finished) GameResult(stars, "全部配对成功！", "翻了 $moves 次（最少 ${deck.size} 次）", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}

@Composable
private fun FlipCard(c: MCard, up: Boolean, done: Boolean, modifier: Modifier, onTap: () -> Unit) {
    val rot by animateFloatAsState(if (up) 180f else 0f, tween(320), label = "flip")
    Box(modifier.aspectRatio(0.8f).graphicsLayer { rotationY = rot; cameraDistance = 14f * density }.press(onClick = onTap)) {
        if (rot < 90f) {
            Box(Modifier.fillMaxSize().background(Brush.linearGradient(listOf(X.ink, Color(0xFF6A78D8))), RoundedCornerShape(18.dp))
                .border(3.dp, Color.White.copy(alpha = .6f), RoundedCornerShape(18.dp)), contentAlignment = Alignment.Center) {
                Text("墨", fontFamily = Kai, fontSize = 30.sp, color = Color.White.copy(alpha = .35f))
            }
        } else {
            Box(Modifier.fillMaxSize().graphicsLayer { rotationY = 180f }
                .background(if (done) X.mintBg else Color.White, RoundedCornerShape(18.dp))
                .border(3.dp, if (done) X.mint else X.line, RoundedCornerShape(18.dp)).padding(6.dp), contentAlignment = Alignment.Center) {
                if (c.visual != null) VisualView(c.visual, small = true)
                else Text(c.label, fontFamily = if (c.kai) Kai else null, textAlign = TextAlign.Center,
                    fontSize = when { c.label.length <= 2 -> 34.sp; c.label.length <= 5 -> 22.sp; c.label.length <= 9 -> 17.sp; else -> 14.sp },
                    fontWeight = FontWeight.SemiBold, color = X.text, lineHeight = 20.sp)
            }
        }
    }
}
