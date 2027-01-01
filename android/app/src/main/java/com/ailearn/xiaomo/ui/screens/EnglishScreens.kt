package com.ailearn.xiaomo.ui.screens

import kotlinx.coroutines.launch
import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.foundation.horizontalScroll
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.agent.ChatSession
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.content.EnLine
import com.ailearn.xiaomo.content.EnUnit
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ChatPane
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ButtonRow
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X

/** 单词卡、字母卡：大图、单词、中文，点一下听一遍。 */
@Composable
fun CardsScreen(u: EnUnit, letters: Boolean, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val cards = if (letters) u.letters.map { Triple(it.l, it.e, it.ex.joinToString("  ") { e -> e.w }) } else u.words.map { Triple(it.w, it.e, it.zh) }
    var i by remember { mutableIntStateOf(0) }
    val c = cards[i]
    ProvideAsk(remember(i) {
        if (!letters) Asks.enWord(u, u.words[i])
        else u.letters[i].let { l -> Asks.unit("字母 ${l.l}", "三年级英语「${u.label} ${u.title}」的字母 ${l.l}，例词 ${l.w}。本单元字母：${u.letters.joinToString(" ") { it.l }}",
            listOf("这个字母怎么写？", "还有哪些单词是它开头的？", "它和哪个字母长得像？")) }
    })
    // 单词表的官方录音（外研社课本配套），整张表连着读一遍
    var orig by remember { mutableStateOf(false) }
    fun hear() {
        orig = false
        if (!letters) { a.speaker.speak(u.words[i].w, u.words[i].a, "en", true); return }
        // 字母：先读字母名，再接着读两个例词
        val l = u.letters[i]
        val exs = l.ex
        fun ex(k: Int) { exs.getOrNull(k)?.let { e -> if (!a.speaker.play(e.a, "en", onDone = { ex(k + 1) })) a.speaker.say(e.w, en = true, flush = false) } }
        if (!a.speaker.play(l.a, "en", onDone = { ex(0) })) a.speaker.say("${l.l.first()}. " + exs.joinToString(", ") { it.w }, en = true)
    }
    LaunchedEffect(i) { hear() }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 18.dp), horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp)) {
        TopBar(if (letters) "字母和发音" else "认单词：${u.title}", onBack = { a.speaker.stop(); onBack() }) {
            if (!letters && u.wordsOrig != null) Text(if (orig) "⏹ 停" else "🎧 原声", Modifier.press {
                if (orig) { a.speaker.stop(); orig = false } else { orig = true; if (!a.speaker.play(u.wordsOrig, "wy", onDone = { orig = false })) orig = false }
            }.background(androidx.compose.ui.graphics.Color.White, androidx.compose.foundation.shape.RoundedCornerShape(50)).padding(horizontal = 12.dp, vertical = 8.dp), color = X.coral)
        }
        Text("${i + 1} / ${cards.size}", color = X.text2)
        XCard(Modifier.fillMaxWidth().press { hear() }, pad = 28.dp) {
            Text(c.second, fontSize = 110.sp, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            Text(c.first, fontSize = if (letters) 64.sp else 40.sp, fontWeight = FontWeight.Bold, color = X.ink, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            Text(c.third, style = MaterialTheme.typography.titleLarge, color = X.text2, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
        }
        Text("点卡片再听一遍，跟着说一说。", color = X.text2)
        ButtonRow(Modifier.fillMaxWidth()) {
            SoftButton("← 上一个", Modifier.weight(1f), enabled = i > 0) { i-- }
            if (i + 1 < cards.size) BigButton("下一个 →", Modifier.weight(1f)) { i++ } else BigButton("学完了 ✓", Modifier.weight(1f), color = X.mint, onClick = onDone)
        }
    }
}

private fun norm(s: String) = s.lowercase().replace(Regex("[^a-z' ]"), " ").split(' ').filter { it.isNotBlank() }

/** 说得像不像：认出的词里，有几成是句子里的词。 */
fun sayScore(target: String, heard: String): Int {
    val t = norm(target); if (t.isEmpty()) return 0
    val h = norm(heard).toMutableList()
    val hit = t.count { w -> h.remove(w) }
    return (hit * 100 / t.size)
}

/**
 * 跟我说 / 角色扮演。dialog=false：一句一句听和说；dialog=true：小墨演 A，孩子演 B。
 * 手机有英文语音识别时，说完会给星星；没有就按“我说了”。只看说出的词对不对，不给发音打分。
 */
@Composable
fun EnSpeakScreen(u: EnUnit, dialog: Boolean, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val ctx = LocalContext.current
    // 角色扮演：用课本里的对话和故事，孩子选一个角色来演，其他角色小墨来演
    val dialogs = remember(u) { u.dialogs.filter { it.roles.size >= 2 }.sortedBy { it.lines.size } }
    var di by remember { mutableIntStateOf(0) }
    val dlg = dialogs.getOrNull(di)
    val roles = dlg?.roles.orEmpty()
    var me by remember(di) { mutableStateOf(roles.getOrNull(1) ?: roles.firstOrNull()) }
    val lines: List<EnLine> = if (dialog) dlg?.lines.orEmpty() else u.sents
    var i by remember(di, me) { mutableIntStateOf(0) }
    var stars by remember { mutableStateOf("") }
    var listening by remember { mutableStateOf(false) }
    var say by remember(di, me) { mutableStateOf(if (dialog) "你来演 ${Books.role(me).n}，别的角色我来演。轮到你时，看着句子说出来。" else "先听，再跟着说。") }
    val line = lines.getOrNull(i)
    ProvideAsk(remember(i, di) { line?.let { Asks.enLine(u, it) } })
    val kidTurn = line != null && (!dialog || line.who == me)
    // 录音配音（ui/english/Dub.kt）：开了以后，轮到你就录下来；演完能连起来放"我的配音"
    val dub = remember { com.ailearn.xiaomo.ui.english.Dubber(ctx) }
    var dubOn by remember { mutableStateOf(false) }
    var recOn by remember { mutableStateOf(false) }
    var movieAt by remember { mutableIntStateOf(-1) }
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    var movie by remember { mutableStateOf<kotlinx.coroutines.Job?>(null) }
    DisposableEffect(Unit) { onDispose { movie?.cancel(); dub.clear() } }
    LaunchedEffect(di, me) { dub.clear(); recOn = false; movieAt = -1 }
    fun play(l: EnLine) = a.speaker.speak(l.en, l.a, "en", true)
    fun advance() {
        stars = ""
        if (i + 1 >= lines.size) { i = lines.size; say = "Great job! 你说得真棒！"; return }
        i++
        val n = lines[i]
        if (dialog && n.who != me) play(n)
    }
    LaunchedEffect(di, me) { lines.firstOrNull()?.let { if (!dialog || it.who != me) play(it) } }
    DisposableEffect(Unit) { onDispose { a.listener.stop(); a.speaker.stop() } }
    val perm = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> if (!ok) say = "没有麦克风权限，说完按“我说了”就行。" }
    fun record() {
        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { perm.launch(Manifest.permission.RECORD_AUDIO); return }
        if (recOn) { dub.stop(); recOn = false; say = "录好了！"; advance(); return }
        a.speaker.stop()
        if (dub.start(i)) { recOn = true; say = "🔴 录音中，说吧！说完点“录好了”。" } else say = "录不了音，说完按“我说了”就行。"
    }
    fun listen() {
        val l = line ?: return
        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { perm.launch(Manifest.permission.RECORD_AUDIO); return }
        listening = true; a.speaker.stop()
        a.listener.start(onPartial = {}, onFinal = { heard ->
            listening = false
            val sc = sayScore(l.en, heard)
            stars = when { sc >= 80 -> "⭐⭐⭐"; sc >= 50 -> "⭐⭐"; else -> "⭐" }
            say = if (sc >= 80) "说得很清楚！我听到：$heard" else "我听到的是：$heard。再听一遍原句，再说一次？"
            a.events.append("en_say", mapOf("target" to l.en, "heard" to heard, "score" to sc))
        }, onError = { listening = false; say = it }, lang = "en-US")
    }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        TopBar(if (dialog) "角色扮演：${u.title}" else "跟我说：${u.title}", onBack = { a.speaker.stop(); onBack() })
        XiaomoSays(say, mood = if (line == null) Mood.CHEER else Mood.HAPPY, size = 64.dp)
        if (dialog && dlg != null) {
            if (dialogs.size > 1) Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                dialogs.forEachIndexed { k, d ->
                    Text(d.zh.ifBlank { d.name }.take(14), Modifier.press { di = k }.background(if (k == di) X.ink else Color.White, RoundedCornerShape(50)).padding(12.dp, 7.dp),
                        color = if (k == di) Color.White else X.text, style = MaterialTheme.typography.bodyMedium)
                }
            }
            Text("我来演：", style = MaterialTheme.typography.titleMedium, color = X.text2)
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                roles.forEach { r ->
                    val role = Books.role(r)
                    Text("${role.e} ${role.n}", Modifier.press { me = r }.background(if (r == me) Color(role.c) else Color.White, RoundedCornerShape(50))
                        .padding(12.dp, 7.dp), color = if (r == me) Color.White else X.text, style = MaterialTheme.typography.titleMedium)
                }
            }
        }
        lines.forEachIndexed { k, l ->
            val on = if (movieAt >= 0) k == movieAt else k == i
            Row(Modifier.fillMaxWidth().press { play(l) }.background(if (on) X.sunBg else Color.White, RoundedCornerShape(18.dp)).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                if (dialog) {
                    val role = Books.role(l.who)
                    Text(if (l.who == me) "🙋 你" else "${role.e} ${role.n}", fontWeight = FontWeight.Bold, color = if (l.who == me) X.coral else Color(role.c),
                        modifier = Modifier.padding(end = 10.dp))
                }
                Column(Modifier.weight(1f)) {
                    Text(l.en, fontSize = 21.sp, fontWeight = FontWeight.SemiBold, color = if (k < i) X.text2 else X.text)
                    Text(l.zh, style = MaterialTheme.typography.bodyMedium, color = X.text2)
                }
                Text(if (k < i) "✓" else "🔊", color = X.mint)
            }
        }
        if (line != null) {
            if (stars.isNotEmpty()) Text(stars, fontSize = 34.sp, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
            if (dialog) SoftButton(if (dubOn) "🎙 录音配音：开" else "🎙 录音配音：关", Modifier.fillMaxWidth(), color = if (dubOn) X.coral else X.ink) {
                if (recOn) { dub.stop(); recOn = false }
                dubOn = !dubOn
                say = if (dubOn) "轮到你的时候，点“🔴 录音”把你的台词录下来，演完能听“我的配音”。" else "好的，不录音了。"
            }
            ButtonRow(Modifier.fillMaxWidth()) {
                if (kidTurn && dialog && dubOn) SoftButton(if (recOn) "⏹ 录好了" else "🔴 录音", Modifier.weight(1f), color = X.coral) { record() }
                else if (kidTurn && a.listener.available) SoftButton(if (listening) "在听……" else "🎙 我来说", Modifier.weight(1f)) { listen() }
                BigButton(if (kidTurn) "我说了 →" else "下一句 →", Modifier.weight(1f)) { if (recOn) { dub.stop(); recOn = false }; advance() }
            }
        } else {
            if (dialog && dub.files.isNotEmpty()) BigButton(if (movie?.isActive == true) "⏹ 停" else "🎬 听我的配音", Modifier.fillMaxWidth(), color = X.coral) {
                if (movie?.isActive == true) { movie?.cancel(); a.speaker.stop(); movieAt = -1 }
                else movie = scope.launch { say = "你的声音 + 其他角色的声音，像一部小电影！"; dub.playMovie(lines, me, a.speaker) { movieAt = it } }
            }
            BigButton("完成 ✓", Modifier.fillMaxWidth(), color = X.mint, onClick = onDone)
        }
    }
}

/** 和小墨说英语：用本单元的词和句子，跟小墨用简单英语聊几句。说中文也行，小墨会教怎么用英语说。 */
@Composable
fun EnChatScreen(u: EnUnit, s: AppSettings, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val offline = remember(u) { (u.dialog + u.sents).map { "${it.en}（${it.zh}）" }.ifEmpty { listOf("Hello! Nice to meet you.（你好！很高兴认识你。）") } }
    val session = remember(u) { ChatSession(a, scope, "en", { Prompts.english(s.child, u) }, offline = { n -> offline[(n - 1) % offline.size] }) }
    LaunchedEffect(session) { session.opener(u.sents.firstOrNull()?.let { "${it.en}（${it.zh}）" } ?: "Hello! Let's talk.（你好！我们聊一聊吧。）") }
    val turns by session.lines.collectAsStateWithLifecycle()
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 16.dp)) {
        TopBar("和小墨说英语：${u.title}", onBack = { a.speaker.stop(); onBack() })
        Text("本单元的词：" + u.words.joinToString("  ") { it.w }, style = MaterialTheme.typography.bodyMedium, color = X.text2)
        ChatPane(session, s.llm, quick = (u.sents.take(3).map { it.en } + "教我说一句").distinct(), modifier = Modifier.weight(1f).padding(top = 6.dp))
        if (turns.count { it.fromKid } >= 3) BigButton("聊完了 ✓", Modifier.fillMaxWidth().padding(vertical = 8.dp), color = X.mint, onClick = onDone)
    }
}

/** 拼读小课堂：一个元音字母的两种读法，左边读字母名（长音），右边读短音。点词听读音，再考考自己。 */
@Composable
fun SpellScreen(u: EnUnit, onQuiz: () -> Unit, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val sp = u.spell ?: return EmptyHint("拼读", onBack)
    val aud = remember(u) { sp.words.associate { it.w to it.a } }
    ProvideAsk(remember(u) { Asks.unit("拼读：字母 ${sp.v}", "三年级英语（外研社）${u.label} 的拼读：${sp.note}",
        listOf("怎么分清长音和短音？", "还有哪些词是这样读的？", "教我读一读 ${sp.v}")) })
    fun hear(w: String) { if (!a.speaker.play(aud[w], "en")) a.speaker.say(w, en = true) }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TopBar("拼读：字母 ${sp.v}", onBack = { a.speaker.stop(); onBack() })
        XiaomoSays(sp.note, mood = Mood.HAPPY, size = 60.dp)
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf(Triple("读字母名", sp.long, X.coral), Triple("读短音", sp.short, X.ink)).forEach { (name, g, c) ->
                if (g != null) XCard(Modifier.weight(1f), pad = 12.dp) {
                    Text(name, style = MaterialTheme.typography.titleMedium, color = c)
                    Text(g.ipa, fontSize = 30.sp, fontWeight = FontWeight.Bold, color = c)
                    g.words.forEach { w ->
                        Text(w, Modifier.padding(top = 8.dp).fillMaxWidth().press { hear(w) }.background(c.copy(alpha = .1f), RoundedCornerShape(14.dp))
                            .padding(10.dp), fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = X.text, textAlign = TextAlign.Center)
                    }
                }
            }
        }
        Text("点一点每个词，听听 ${sp.v} 在里面怎么读。", color = X.text2)
        ButtonRow(Modifier.fillMaxWidth()) {
            SoftButton("考考自己", Modifier.weight(1f), onClick = onQuiz)
            BigButton("学会了 ✓", Modifier.weight(1f), color = X.mint, onClick = onDone)
        }
    }
}
