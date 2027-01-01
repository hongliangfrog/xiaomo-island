package com.ailearn.xiaomo.ui.games

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlin.math.roundToInt
import kotlin.math.sin

/** 一列火车：tokens 按顺序是对的；hint 是中文意思或提示。 */
data class TrainItem(val tokens: List<String>, val say: String, val hint: String = "", val audio: String? = null, val sub: String = "en", val en: Boolean = true, val kai: Boolean = false)

private val CAR = listOf(Color(0xFFFF7A59), Color(0xFF2FA58A), Color(0xFF3442A8), Color(0xFFFFC94A), Color(0xFFB07CE8), Color(0xFF4FB3E8))

/**
 * 句子火车：把车厢按顺序挂到火车头后面。挂错了车厢晃一晃，不扣分。
 * 整列挂好，火车读一遍句子，"呜——"开走，下一列开进来。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TrainGame(title: String, tip: String, items: List<TrainItem>, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    var ii by remember(game) { mutableIntStateOf(0) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var done by remember(game) { mutableStateOf(false) }
    val it0 = items.getOrNull(ii)
    val order = remember(ii, game) { it0?.tokens?.indices?.shuffled()?.let { s -> if (s == it0.tokens.indices.toList() && s.size > 1) s.reversed() else s }.orEmpty() }
    val placed = remember(ii, game) { mutableStateListOf<Int>() }
    var shake by remember(ii, game) { mutableIntStateOf(-1) }
    var msg by remember(ii, game) { mutableStateOf(it0?.hint.orEmpty()) }
    val drive = remember(ii, game) { Animatable(0f) }
    it0?.let { t -> ProvideAsk(remember(ii, game) { Asks.unit(title, "孩子在玩「$title」：$tip。这一列是：${t.say}（${t.hint}）", listOf("这句话什么意思？", "为什么是这个顺序？", "教我用它说一句新的")) }) }
    val complete = it0 != null && placed.size == it0.tokens.size
    LaunchedEffect(complete) {
        if (!complete || it0 == null) return@LaunchedEffect
        a.speaker.speak(it0.say, it0.audio, it0.sub, it0.en)
        delay(1300); Sfx.play("whoosh")
        drive.animateTo(1f, tween(900))
        if (ii + 1 >= items.size) done = true else ii++
    }
    LaunchedEffect(shake) { if (shake >= 0) { delay(450); shake = -1 } }
    GameShell(title, skyBg(Color(0xFFDCF3FF), Color(0xFFE9F7DF)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(ii + 1).coerceAtMost(items.size)}/${items.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (it0 != null && !done) Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text(tip, style = MaterialTheme.typography.titleMedium, color = X.text2, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            if (msg.isNotBlank()) Text(msg, style = MaterialTheme.typography.titleLarge, color = X.ink, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            // 轨道和火车
            BoxWithConstraints(Modifier.fillMaxWidth().height(120.dp)) {
                val w = constraints.maxWidth
                Box(Modifier.fillMaxWidth().align(Alignment.BottomCenter).height(6.dp).background(Color(0xFF8D7B6A), RoundedCornerShape(3.dp)))
                Row(Modifier.offset { IntOffset((drive.value * w * 1.2f).roundToInt(), 0) }.align(Alignment.BottomStart).padding(bottom = 6.dp)
                    .horizontalScroll(rememberScrollState(), enabled = !complete), verticalAlignment = Alignment.Bottom) {
                    Text("🚂", fontSize = 58.sp, modifier = Modifier.graphicsLayer { scaleX = -1f })
                    placed.forEachIndexed { k, i -> Car(it0.tokens[i], CAR[i % CAR.size], it0.kai, bob = complete, k = k) }
                }
            }
            Text(if (complete) "开车啦！" else "下一节车厢是哪个？", style = MaterialTheme.typography.titleMedium, color = X.text2,
                modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                order.filter { it !in placed }.forEach { i ->
                    Box(Modifier.graphicsLayer { translationX = if (shake == i) 14f else 0f }.press {
                        if (complete) return@press
                        val need = placed.size
                        // 相同的词放哪一个都算对
                        if (it0.tokens[i] == it0.tokens[need]) { Sfx.play("click"); placed += i; msg = it0.hint }
                        else { Sfx.play("buzz", 0.4f); miss++; shake = i; msg = if (need == 0) "想一想，句子从哪个词开始？" else "“${it0.tokens[placed.last()]}”后面接什么？" }
                    }) { Car(it0.tokens[i], CAR[i % CAR.size], it0.kai, bob = false, k = 0) }
                }
            }
        }
        if (done) {
            val st = starsByMiss(miss, items.sumOf { it.tokens.size })
            GameResult(st, "火车全部开走啦！", "挂错了 $miss 次", onAgain = { game++ }, onDone = { onFinish(st) })
        }
    }
}

@Composable
private fun Car(t: String, c: Color, kai: Boolean, bob: Boolean, k: Int) {
    Column(Modifier.padding(start = 4.dp).graphicsLayer { translationY = if (bob) sin(k * 1.3f) * 3f else 0f }, horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.background(c, RoundedCornerShape(12.dp, 12.dp, 6.dp, 6.dp)).border(2.dp, Color.White.copy(alpha = .5f), RoundedCornerShape(12.dp, 12.dp, 6.dp, 6.dp))
            .padding(horizontal = 14.dp, vertical = 10.dp)) {
            Text(t, color = Color.White, fontFamily = if (kai) Kai else null, fontSize = if (kai) 26.sp else 21.sp, fontWeight = FontWeight.SemiBold)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            repeat(2) { Box(Modifier.padding(top = 2.dp).height(12.dp).background(Color(0xFF3B3346), CircleShape).padding(horizontal = 6.dp)) }
        }
    }
}

/** 英语句子拆成车厢：标点跟着前一个词。 */
fun enTokens(s: String): List<String> = s.trim().split(Regex("\\s+")).filter { it.isNotBlank() }

/** 古诗一句按节奏拆开：五言 二三，七言 二二三。 */
fun poemTokens(line: String): List<String> {
    val t = line.trimEnd('，', '。', '？', '！', '；', '、')
    val cut = when (t.length) { 5 -> listOf(2); 7 -> listOf(2, 4); 6 -> listOf(2, 4); 4 -> listOf(2); else -> (2 until t.length step 2).toList() }
    val out = mutableListOf<String>(); var p = 0
    for (c in cut) { out += t.substring(p, c); p = c }
    out += t.substring(p)
    return out
}
