package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.foundation.background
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/**
 * 文言小翻译官（第 23 课《司马光》，网页版 simaGame）：① 读出停顿（"/" 的地方停一下，可以慢慢听）；
 * ② 古文和白话连一连：先点左边的古文（会读出来），再点右边意思一样的白话；③ 看课本注释，用自己的话讲故事。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SimaGame(l: Lesson, onFinish: (Int) -> Unit, onBack: () -> Unit, cfg: ClassicCfg? = null) {
    val pairs_ = cfg?.pairs ?: SIMA
    val pause_ = cfg?.pause?.ifBlank { null } ?: SIMA_PAUSE
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    val left = remember(game) { pairs_.indices.shuffled() }
    val right = remember(game) { pairs_.indices.shuffled() }
    var sel by remember(game) { mutableStateOf<Int?>(null) }
    val ok = remember(game) { mutableStateListOf<Int>() }
    var bad by remember(game) { mutableStateOf<Int?>(null) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var result by remember(game) { mutableStateOf(false) }
    val won = ok.size == pairs_.size
    val p = l.paras.firstOrNull()
    val chars = p?.t?.replace(Regex("[，。？！\\s]"), "")?.length ?: 30
    ProvideAsk(remember(won) {
        Asks.unit("文言小翻译官", "三年级语文《${l.title}》，文言文：${p?.t.orEmpty()}\n停顿：$pause_\n白话：" +
            pairs_.joinToString("；") { "${it.first}——${it.second}" } + "\n注释：" + l.notes.joinToString("；"),
            listOf("“瓮”是什么？", "司马光为什么要砸缸？", "文言文怎么读出停顿？", "帮我把故事讲一遍"))
    })
    fun tapRight(i: Int) {
        val s = sel ?: run { Sfx.play("click", 0.3f); return }
        if (i in ok) return
        if (s == i) { ok += i; sel = null; Sfx.play("ding", 0.6f); a.speaker.say(pairs_[i].second) }
        else { miss++; bad = i; Sfx.play("buzz", 0.4f) }
    }
    GameShell("🏺 文言小翻译官", skyBg(Color(0xFFF7EBD9), Color(0xFFFFFBF2)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${ok.size}/${pairs_.size}", fontSize = 18.sp, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays("这是我们学的第一篇文言文。先读出停顿，再把古文和白话连起来。", mood = Mood.THINK, size = 56.dp)
            // ① 读出停顿
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(20.dp)).padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("① 读出停顿", fontFamily = Kai, fontSize = 20.sp, color = X.ink, modifier = Modifier.weight(1f))
                    SoftButton("🔊 慢慢读") { if (!a.speaker.play(p?.a, speed = 0.8f)) a.speaker.say(p?.t.orEmpty()) }
                }
                Text(buildAnnotatedString {
                    pause_.forEach { c -> if (c == '/') withStyle(SpanStyle(color = X.coral, fontWeight = FontWeight.Bold)) { append(" / ") } else append(c) }
                }, fontFamily = Kai, fontSize = 23.sp, lineHeight = 38.sp, color = X.text)
                Text("“/” 的地方稍微停一下。", fontSize = 15.sp, color = X.text2)
            }
            // ② 古文 ↔ 白话
            Text("② 古文 ↔ 白话：先点左边，再点右边意思相同的", fontFamily = Kai, fontSize = 19.sp, color = X.ink)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Column(Modifier.weight(0.42f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    left.forEach { i ->
                        val st = when { i in ok -> 1; sel == i -> 2; else -> 0 }
                        OptChip((if (i in ok) "${ok.indexOf(i) + 1} " else "") + pairs_[i].first, st, Modifier.fillMaxWidth(), size = 19) {
                            if (i in ok) return@OptChip
                            sel = i; bad = null; Sfx.play("click", 0.4f); sayPhrase(a.speaker, l, pairs_[i].first)
                        }
                    }
                }
                Column(Modifier.weight(0.58f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    right.forEach { i ->
                        val st = when { i in ok -> 1; bad == i -> -1; else -> 0 }
                        OptChip((if (i in ok) "${ok.indexOf(i) + 1} " else "") + pairs_[i].second, st, Modifier.fillMaxWidth(), kai = false, size = 16) { tapRight(i) }
                    }
                }
            }
            if (sel == null && !won && ok.isNotEmpty()) Text("连对了！再点左边下一句古文。", fontSize = 15.sp, color = X.mint)
            // ③ 课本注释
            if (l.notes.isNotEmpty()) Column(Modifier.fillMaxWidth().background(X.sunBg, RoundedCornerShape(18.dp)).padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("📌 课本注释", fontFamily = Kai, fontSize = 19.sp, color = X.ink)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    l.notes.forEach { Text(it, Modifier.background(Color.White, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 5.dp), fontSize = 15.sp, color = X.text) }
                }
            }
            if (won) DoneBlock("全部连对！古文只有 $chars 个字，却讲清楚了一整件事。",
                "现在借助注释，用自己的话把这个故事讲给爸爸妈妈听吧。想一想：别的小孩都跑了，司马光为什么能想出好办法？", "🗣", onSay = { a.speaker.say(it) }) { result = true }
            Box(Modifier.heightIn(min = 20.dp))
        }
        if (result) GameResult(starsByMiss(miss, pairs_.size), "文言小翻译官！", "连错 $miss 次", onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, pairs_.size)) })
    }
}
