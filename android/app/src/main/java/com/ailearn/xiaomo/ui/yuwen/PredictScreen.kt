package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.AskMode
import com.ailearn.xiaomo.agent.LlmClient
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.agent.Safety
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.Confetti
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch

/** 一次预测：问题、我猜的、根据什么；comment 是小墨（大模型）的一句话点评。 */
private class Guess(val q: String, val a: String, val why: String) { var comment by mutableStateOf("") }

/**
 * 边读边猜（网页版 predictReader）：一段一段听课文朗读；读到停下的地方先猜一猜（选一个或自己写），
 * 说出"我是根据什么猜的"（题目、插图、前面的内容、生活经验），再往下读对照。最后看预测记录；课本没写完的故事讲出原来的结局。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PredictScreen(l: Lesson, cfg: PredictCfg, s: AppSettings, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val scroll = rememberScrollState()
    var shown by remember { mutableIntStateOf(0) }
    var reading by remember { mutableIntStateOf(-1) }
    var asking by remember { mutableStateOf<PStop?>(null) }
    var choice by remember { mutableStateOf<String?>(null) }
    var own by remember { mutableStateOf("") }
    var clue by remember { mutableStateOf<String?>(null) }
    var finished by remember { mutableStateOf(false) }
    val log = remember { mutableStateListOf<Guess>() }
    val sofar = l.paras.take(shown).joinToString("") { it.t }
    ProvideAsk(remember(shown, finished, log.size) {
        AskCtx("边读边猜：${l.title}", "孩子正在用“预测”的方法读三年级语文《${l.title}》。" +
            (if (finished) "已经读完了全文：$sofar" else "已经读到：$sofar\n绝对不要说出后面的情节，只帮他找猜测的依据（题目、插图、前文、生活经验）。") +
            (if (log.isNotEmpty()) "\n孩子的预测：" + log.joinToString("；") { "${it.q} 他猜：${it.a}（根据${it.why}）" } else "") +
            (if (finished && cfg.ending.isNotBlank()) "\n原来的结局：${cfg.ending}" else ""),
            if (finished) "读完啦！你的哪些预测和故事一样？哪些不一样？" else "猜不出来吗？想一想：题目、插图、前面的内容，能给你什么线索？",
            if (finished) listOf("我猜得对吗？", "故事还可以怎样结尾？", "预测有什么用？") else listOf("我猜得有道理吗？", "还能根据什么来猜？", "猜错了怎么办？"),
            AskMode.LEARN)
    })
    DisposableEffect(Unit) { onDispose { a.speaker.stop() } }

    fun read(i: Int) {
        reading = i
        val p = l.paras[i]
        if (!a.speaker.play(p.a, onDone = { if (reading == i) reading = -1 })) a.speaker.say(p.t) { if (reading == i) reading = -1 }
    }
    fun next() {
        if (shown >= l.paras.size) { finished = true; reading = -1; a.speaker.stop(); return }
        val i = shown
        shown++
        read(i)
        cfg.stops[i]?.let { st -> scope.launch { delay(700); asking = st; choice = null; own = ""; clue = null } }
    }
    fun go() {
        val st = asking ?: return
        val mine = Safety.checkInput(own).text.trim()
        val g = Guess(st.q, mine.ifBlank { choice.orEmpty() }, clue.orEmpty())
        log += g; asking = null; Sfx.play("whoosh", 0.5f)
        a.events.append("guess", mapOf("lesson" to l.title, "q" to st.q, "text" to g.a, "why" to g.why))
        if (mine.isNotBlank() && s.llm.ready) scope.launch {
            g.comment = "……"
            val ev = a.llm.stream(s.llm, Prompts.guess(s.child, l.title, sofar), listOf(LlmClient.Msg("user", "我猜：${g.a}。我是根据${g.why}猜的。")), maxTokens = 160).toList()
            g.comment = Safety.cleanOutput(ev.filterIsInstance<LlmClient.Event.Delta>().joinToString("") { it.text }.ifBlank { "有道理！我们往下读，看看猜得对不对。" })
        }
        next()
    }
    LaunchedEffect(Unit) { next() }
    LaunchedEffect(shown, asking, finished) { delay(120); scroll.animateScrollTo(scroll.maxValue) }

    Box(Modifier.fillMaxSize().background(X.paper)) {
        Column(Modifier.fillMaxSize().safeDrawingPadding().verticalScroll(scroll).padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            TopBar("🔮 边读边猜：${l.title}", onBack = { a.speaker.stop(); onBack() })
            XiaomoSays(l.tip.ifBlank { "读到停下的地方先猜一猜，再往下读，看看猜得对不对。题目、插图、前面的内容、生活经验，都能帮我们猜。" },
                mood = Mood.THINK, size = 56.dp, onTapXiaomo = { if (!a.speaker.play(l.tipA, "yw")) a.speaker.say(l.tip) })
            // 已经读到的课文
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(22.dp)).padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                for (i in 0 until shown) {
                    cfg.heads[i]?.let { Text("📖 $it", fontFamily = Kai, fontSize = 21.sp, color = X.ink, modifier = Modifier.padding(top = 6.dp)) }
                    val p = l.paras[i]
                    val gap = p.t.trim().trim('…', '.', '。').isEmpty()
                    Text(if (gap) "……（课本里省略了，你可以自己想象）" else p.t, Modifier.fillMaxWidth().press { read(i) }
                        .background(if (reading == i) X.sunBg else Color.Transparent, RoundedCornerShape(10.dp)).padding(horizontal = 6.dp, vertical = 2.dp),
                        fontFamily = Kai, fontSize = 20.sp, lineHeight = 32.sp, color = if (gap) X.text2 else X.text, fontStyle = if (gap) FontStyle.Italic else FontStyle.Normal)
                    log.getOrNull(cfg.stops.keys.sorted().indexOf(i))?.let { g -> GuessNote(g) }
                }
            }
            val st = asking
            AnimatedVisibility(st != null) { if (st != null) AskCard(st, choice, own, clue, { choice = it; Sfx.play("click", 0.4f) }, { own = it },
                { clue = it; Sfx.play("click", 0.4f) }, { a.speaker.say(st.q) }, ::go) }
            if (st == null && !finished) BigButton(if (shown >= l.paras.size) "读完了，看看我的预测记录 ▶" else "继续读 ▶", Modifier.fillMaxWidth(), color = X.ink) { next() }
            if (finished) Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(22.dp)).border(2.dp, X.lavender, RoundedCornerShape(22.dp)).padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("📋 我的预测记录", fontFamily = Kai, fontSize = 22.sp, color = X.ink)
                    log.forEachIndexed { k, g -> Text("${k + 1}. ${g.q}\n我猜：${g.a}（根据${g.why}）", fontSize = 17.sp, lineHeight = 25.sp, color = X.text) }
                    Text("对照故事看一看：哪些猜对了？哪些和故事不一样？猜得不一样也没关系，这说明你在动脑筋！", fontSize = 16.sp, color = X.text2)
                }
                if (cfg.ending.isNotBlank()) Narr("📖 ${cfg.ending}") { a.speaker.say(cfg.ending) }
                SoftButton("🗣 和小墨聊聊我的预测", Modifier.fillMaxWidth()) { a.askOpen.value = true }
                BigButton("完成 ★", Modifier.fillMaxWidth(), color = X.mint) { onFinish(3) }
            }
            Box(Modifier.heightIn(min = 24.dp))
        }
        if (finished) Confetti(Modifier.fillMaxSize(), key = "pred")
    }
    LaunchedEffect(finished) { if (finished && cfg.ending.isNotBlank()) { delay(600); a.speaker.say(cfg.ending) } }
}

@Composable
private fun GuessNote(g: Guess) {
    Column(Modifier.fillMaxWidth().background(X.lavender.copy(alpha = .6f), RoundedCornerShape(14.dp)).padding(10.dp)) {
        Text("🔮 我猜：${g.a}（根据${g.why}）", fontSize = 16.sp, color = X.ink)
        if (g.comment.isNotBlank()) Text("小墨：${g.comment}", fontSize = 15.sp, color = X.text2, modifier = Modifier.padding(top = 4.dp))
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AskCard(st: PStop, choice: String?, own: String, clue: String?, onChoice: (String) -> Unit, onOwn: (String) -> Unit,
                    onClue: (String) -> Unit, onListen: () -> Unit, onGo: () -> Unit) {
    Column(Modifier.fillMaxWidth().background(X.sunBg, RoundedCornerShape(22.dp)).border(2.dp, X.sun, RoundedCornerShape(22.dp)).padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("🔮 猜一猜：${st.q}", Modifier.press(onClick = onListen), style = MaterialTheme.typography.titleMedium, color = X.text)
        st.opts.forEach { o -> OptChip(o, if (choice == o && own.isBlank()) 2 else 0, Modifier.fillMaxWidth()) { onChoice(o) } }
        OutlinedTextField(own, onOwn, Modifier.fillMaxWidth(), placeholder = { Text("写下你自己的猜想（可以不写）") })
        Text("我是根据：", style = MaterialTheme.typography.titleMedium, color = X.text2)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            CLUES.forEach { c -> OptChip(c, if (clue == c) 2 else 0, kai = false, size = 17) { onClue(c) } }
        }
        val ok = (choice != null || own.isNotBlank()) && clue != null
        BigButton(if (st.end) "看看结局 ▶" else "往下读，看看猜得对不对 ▶", Modifier.fillMaxWidth(), color = X.coral, enabled = ok, onClick = onGo)
        if (!ok) Text(if (clue == null && (choice != null || own.isNotBlank())) "再选一个：你是根据什么猜的？" else "先选一个猜想，或者自己写一写。",
            fontSize = 15.sp, color = X.text2)
    }
}
