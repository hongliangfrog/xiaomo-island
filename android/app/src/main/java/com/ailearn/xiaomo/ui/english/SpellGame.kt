package com.ailearn.xiaomo.ui.english

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.EnQuiz
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.components.shakeOn
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsOf
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay

private val SPELLABLE = Regex("^[A-Za-z]{2,7}$")

/** 这一单元能拼的单词（2～7 个字母，不含空格）。 */
fun spellWords(u: EnUnit) = u.words.filter { SPELLABLE.matches(it.w) }.distinctBy { it.w.lowercase() }

/**
 * 🔠 Spell it! 拼一拼（网页版 spellGame）：看图、听读音，按顺序点字母拼出单词。多给 3 个干扰字母。
 * 点错的字母会抖一下；一个都没点错算一次拼对，记进复习卡片。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SpellWordGame(u: EnUnit, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val words = remember(game) { spellWords(u).shuffled().take(6) }
    var k by remember(game) { mutableIntStateOf(0) }
    var first by remember(game) { mutableIntStateOf(0) }
    var result by remember(game) { mutableStateOf(false) }
    val w = words.getOrNull(k)
    var miss by remember(game, k) { mutableIntStateOf(0) }
    val gone = remember(game, k) { mutableStateListOf<Int>() }
    val shakes = remember(game, k) { mutableStateMapOf<Int, Int>() }
    var won by remember(game, k) { mutableStateOf(false) }
    val tiles = remember(game, k) {
        w?.let { ww ->
            val low = ww.w.lowercase()
            (ww.w.map { it.toString() } + ('a'..'z').map { it.toString() }.filter { it !in low }.shuffled().take(3)).shuffled()
        }.orEmpty()
    }
    ProvideAsk(remember(u) { Asks.unit("拼单词：${u.label}", "三年级英语 ${u.label} ${u.title}，拼单词游戏。单词：" + u.words.joinToString("、") { "${it.w}（${it.zh}）" },
        listOf("这个单词怎么记？", "有没有拼读的小窍门？")) })
    fun say() { w?.let { a.speaker.speak(it.w, it.a, sub = "en", en = true) } }
    LaunchedEffect(game, k) { delay(300); say() }
    LaunchedEffect(won) {
        if (!won) return@LaunchedEffect
        delay(1400)
        if (k + 1 >= words.size) result = true else k++
    }
    fun tap(i: Int) {
        val ww = w ?: return
        if (won || i in gone) return
        if (tiles[i].equals(ww.w[gone.size].toString(), ignoreCase = true)) {
            Sfx.play("click", 0.5f); gone += i
            if (gone.size == ww.w.length) {
                won = true
                if (miss == 0) first++
                a.learner.recordQ(Q("拼单词", Ans.Num(0), item = EnQuiz.wordId(ww.w)), ww.w, miss == 0, null, hinted = false, firstTry = true, bugIn = null)
                Sfx.play("ding", 0.7f); say()
            }
        } else { miss++; Sfx.play("buzz", 0.35f); shakes[i] = (shakes[i] ?: 0) + 1 }
    }
    val stars = starsOf(first, words.size)
    GameShell("🔠 Spell it! 拼一拼", skyBg(Color(0xFFE3F0FF), Color(0xFFFFF6EA)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${(k + 1).coerceAtMost(words.size.coerceAtLeast(1))}/${words.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        if (w == null) { XiaomoSays("这一单元没有能拼的单词。", size = 60.dp); return@GameShell }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally) {
            XiaomoSays(if (won) "Great! ${w.w}！" else "听一听，按顺序点字母，拼出这个单词。", mood = if (won) Mood.CHEER else Mood.HAPPY, size = 56.dp,
                modifier = Modifier.fillMaxWidth())
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Text(w.e, fontSize = 64.sp)
                Column {
                    Text(w.zh, style = MaterialTheme.typography.titleLarge, color = X.text)
                    Box(Modifier.padding(top = 6.dp).size(52.dp).press { say() }.background(X.ink, CircleShape), contentAlignment = Alignment.Center) { Text("🔊", fontSize = 22.sp) }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                w.w.forEachIndexed { i, ch ->
                    Box(Modifier.size(40.dp, 54.dp).background(if (i < gone.size) X.sunBg else Color.White, RoundedCornerShape(12.dp))
                        .border(2.dp, if (i == gone.size && !won) X.sun else X.line, RoundedCornerShape(12.dp)), contentAlignment = Alignment.Center) {
                        if (i < gone.size) Text(ch.toString(), fontSize = 30.sp, color = X.ink, fontWeight = FontWeight.Bold)
                    }
                }
            }
            FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(10.dp)) {
                tiles.forEachIndexed { i, t ->
                    Box(Modifier.size(58.dp).shakeOn(shakes[i] ?: 0).alpha(if (i in gone) 0.2f else 1f).press(enabled = i !in gone && !won) { tap(i) }
                        .background(Color.White, RoundedCornerShape(16.dp)).border(2.dp, X.ink.copy(alpha = .25f), RoundedCornerShape(16.dp)),
                        contentAlignment = Alignment.Center) { Text(t, fontSize = 28.sp, color = X.text, fontWeight = FontWeight.Medium) }
                }
            }
            if (miss > 0 && !won) Text("提示：下一个字母是第 ${gone.size + 1} 个，听一听再点。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
            Box(Modifier.heightIn(min = 16.dp))
        }
        if (result) GameResult(stars, if (first == words.size) "Spelling star!" else "拼完啦！", "一次拼对 $first / ${words.size} 个单词",
            onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}
