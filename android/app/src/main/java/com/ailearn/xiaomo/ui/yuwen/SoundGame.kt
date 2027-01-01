package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsOf
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay

/**
 * 听一听（网页版 soundBoard + soundQuiz）：点卡片听大自然的声音，再读课文里写它的那句话；
 * 然后"听声音，猜一猜"：只放声音，选出是谁（或是哪个词）。
 */
@Composable
fun SoundGame(l: Lesson, cfg: SoundCfg, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var quiz by remember { mutableStateOf(false) }
    var game by remember { mutableIntStateOf(0) }
    var on by remember { mutableStateOf<String?>(null) }
    var narr by remember { mutableStateOf("点一点，听听它们的声音。") }
    val heard = remember { mutableStateListOf<String>() }
    DisposableEffect(Unit) { onDispose { a.speaker.stop() } }
    ProvideAsk(remember(quiz) {
        Asks.unit(cfg.title, "三年级语文《${l.title}》的专题活动「${cfg.title}」：${cfg.sub}。声音：" +
            cfg.sounds.joinToString("；") { "${it.name}（${it.word}）" + if (it.line.isNotBlank()) "：${it.line}" else "" } +
            "。孩子在听合成的大自然声音，把声音和课文里的句子对上。", listOf("课文里是怎么写这个声音的？", "还有哪些像音乐的声音？", "怎样把声音写得生动？"))
    })
    fun play(it: SoundItem) {
        on = it.name
        narr = if (it.phrase.isNotBlank()) "「${it.line.ifBlank { it.phrase }}」" else it.word
        if (it.name !in heard) heard += it.name
        val after = { on = null; if (it.phrase.isNotBlank()) sayPhrase(a.speaker, l, it.phrase) }
        if (!a.speaker.play(it.kind, "nat", onDone = after)) after()
    }

    GameShell(if (quiz) "👂 听声音，猜一猜" else cfg.title, skyBg(Color(0xFFE6F4FF), Color(0xFFF2FBEF)), onBack = { a.speaker.stop(); if (quiz) quiz = false else onBack() }) {
        if (!quiz) Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            XiaomoSays(cfg.sub, mood = Mood.HAPPY, size = 56.dp)
            cfg.sounds.chunked(2).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { s -> SoundCard(s, on == s.name, s.name in heard, Modifier.weight(1f)) { play(s) } }
                    if (row.size == 1) Box(Modifier.weight(1f))
                }
            }
            Narr(narr)
            BigButton("👂 听声音，猜一猜", Modifier.fillMaxWidth(), color = X.ink) { a.speaker.stop(); quiz = true; game++ }
            Box(Modifier.heightIn(min = 20.dp))
        } else SoundQuiz(l, cfg, game, onAgain = { game++ }, onFinish = onFinish)
    }
}

@Composable
private fun SoundCard(s: SoundItem, playing: Boolean, heard: Boolean, modifier: Modifier, onTap: () -> Unit) {
    val col = hex(s.color)
    val pulse by rememberInfiniteTransition(label = "snd").animateFloat(1f, 1.06f, infiniteRepeatable(tween(380), RepeatMode.Reverse), label = "p")
    Column(modifier.scale(if (playing) pulse else 1f).press(onClick = onTap).background(col.copy(alpha = if (playing) .45f else .2f), RoundedCornerShape(22.dp))
        .border(3.dp, if (playing) col else col.copy(alpha = .5f), RoundedCornerShape(22.dp)).padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(s.ico, fontSize = 40.sp)
        Text(s.name + if (heard) " ✓" else "", fontFamily = Kai, fontSize = 20.sp, color = X.text)
        Text(s.word, fontFamily = Kai, fontSize = 16.sp, color = X.text2, textAlign = TextAlign.Center)
    }
}

/** 听音猜：每轮放一种声音，四个选项（谁 / 哪个词）。 */
@Composable
private fun SoundQuiz(l: Lesson, cfg: SoundCfg, game: Int, onAgain: () -> Unit, onFinish: (Int) -> Unit) {
    val a = app()
    fun key(s: SoundItem) = if (cfg.ask == "word") s.word else s.name
    val rounds = remember(game) {
        cfg.sounds.shuffled().take(6).map { s ->
            s to (listOf(key(s)) + cfg.sounds.map(::key).filter { it != key(s) }.distinct().shuffled().take(3)).shuffled()
        }
    }
    var ri by remember(game) { mutableIntStateOf(0) }
    var firstOk by remember(game) { mutableIntStateOf(0) }
    val wrong = remember(game, ri) { mutableStateListOf<String>() }
    var solved by remember(game, ri) { mutableStateOf(false) }
    var msg by remember(game, ri) { mutableStateOf(cfg.askText) }
    var done by remember(game) { mutableStateOf(false) }
    val r = rounds.getOrNull(ri)
    LaunchedEffect(game, ri) { if (r != null) { delay(400); a.speaker.play(r.first.kind, "nat") } }
    fun pick(o: String) {
        val (s, _) = r ?: return
        if (solved || o in wrong) return
        if (o == key(s)) {
            solved = true; Sfx.play("ding", 0.6f)
            if (wrong.isEmpty()) firstOk++
            msg = "对！是${s.name}：${s.line.ifBlank { s.phrase.ifBlank { s.word } }}"
            if (s.phrase.isNotBlank()) sayPhrase(a.speaker, l, s.phrase)
        } else { wrong += o; Sfx.play("buzz", 0.4f); msg = "再听一遍，想一想？" }
    }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally) {
        if (r != null && !done) {
            Text("第 ${ri + 1} / ${rounds.size} 个", style = MaterialTheme.typography.titleMedium, color = X.text2)
            Box(Modifier.size(132.dp).press { a.speaker.play(r.first.kind, "nat") }.background(Color.White, CircleShape)
                .border(4.dp, X.sky, CircleShape), contentAlignment = Alignment.Center) { Text(if (solved) r.first.ico else "👂", fontSize = 62.sp) }
            Text("点耳朵再听一遍", style = MaterialTheme.typography.bodyMedium, color = X.text2)
            r.second.chunked(2).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { o -> OptChip(o, when { solved && o == key(r.first) -> 1; o in wrong -> -1; else -> 0 }, Modifier.weight(1f), size = 21) { pick(o) } }
                }
            }
            Narr(msg, color = if (solved) X.mintBg else X.sunBg)
            if (solved) BigButton(if (ri + 1 < rounds.size) "下一个 →" else "完成 →", Modifier.fillMaxWidth(), color = X.mint) {
                a.speaker.stop(); if (ri + 1 >= rounds.size) done = true else ri++
            }
        }
    }
    if (done) GameResult(starsOf(firstOk, rounds.size), "小小音乐家！", "一次就听对 $firstOk / ${rounds.size} 个", onAgain = onAgain,
        onDone = { onFinish(starsOf(firstOk, rounds.size)) })
}
