package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.agent.ChatSession
import com.ailearn.xiaomo.agent.LlmClient
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.agent.Safety
import com.ailearn.xiaomo.content.Extra
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.summaryForAgent
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ChatPane
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch
import java.io.File

/** 口语交际、习作、快乐读书吧：小墨按步骤一次问一个问题，帮孩子想清楚；草稿自己写，存在手机里。 */
@Composable
fun CoachScreen(x: Extra, key: String, s: AppSettings, onDone: () -> Unit, onBack: () -> Unit, onBook: (() -> Unit)? = null) {
    val a = app()
    val scope = rememberCoroutineScope()
    var tab by remember { mutableIntStateOf(0) }
    val file = remember(key) { File(a.filesDir, "drafts/${key.replace(':', '_')}.txt") }
    var draft by remember { mutableStateOf(runCatching { file.readText() }.getOrDefault("")) }
    val asks = remember(x) { x.steps.map { it + (if (it.last() in "。？！") "" else "。") + "你先说说看？" } + "说得真具体！把刚才说的写到草稿里吧。" }
    val session = remember {
        ChatSession(a, scope, "coach", { Prompts.coach(s.child, a.learner.state.value.summaryForAgent(), x) }, offline = { n -> asks[(n).coerceAtMost(asks.lastIndex)] })
    }
    LaunchedEffect(Unit) { session.opener("我们来准备${x.kind}「${x.title}」。${x.goal}。${asks.first()}") }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 16.dp)) {
        TopBar("${x.kind}：${x.title}", onBack = onBack)
        XCard(Modifier.fillMaxWidth(), color = X.sunBg, pad = 12.dp) {
            Text("课本第 ${x.page} 页 · ${x.goal}", style = MaterialTheme.typography.titleMedium)
            x.steps.forEachIndexed { i, t -> Text("${i + 1}. $t", style = MaterialTheme.typography.bodyMedium, color = X.text2) }
            onBook?.let { Text("📖 点读课本这一页 ›", Modifier.padding(top = 8.dp).press(onClick = it).background(Color.White, RoundedCornerShape(50)).padding(14.dp, 7.dp),
                color = X.ink, style = MaterialTheme.typography.titleMedium) }
        }
        Row(Modifier.padding(vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("和小墨想一想", if (x.kind == "习作") "我的草稿" else "我的记录").forEachIndexed { i, t ->
                Text(t, Modifier.press { tab = i }.background(if (tab == i) X.ink else Color.White, RoundedCornerShape(50)).padding(14.dp, 8.dp), color = if (tab == i) Color.White else X.text)
            }
        }
        if (tab == 0) ChatPane(session, s.llm, quick = listOf("我想好了", "给我一点提示", "我不知道写什么"), modifier = Modifier.weight(1f))
        else Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            OutlinedTextField(draft, { draft = it; runCatching { file.parentFile?.mkdirs(); file.writeText(it) } }, Modifier.fillMaxWidth().heightIn(min = 260.dp),
                placeholder = { Text("在这里写下来。写完读给家人听，把不通顺的地方改一改。") }, textStyle = MaterialTheme.typography.bodyLarge)
            Text("已经写了 ${draft.count { !it.isWhitespace() }} 个字", color = X.text2, modifier = Modifier.padding(top = 6.dp))
        }
        BigButton("完成 ✓", Modifier.fillMaxWidth().padding(vertical = 10.dp), color = X.mint) {
            a.events.append("coach_done", mapOf("title" to x.title, "chars" to draft.length)); onDone()
        }
    }
}


/** 预测单元的“边读边猜”：读一段、停下来猜，说出凭什么这么猜，再往下读对照。 */
@Composable
fun GuessScreen(l: Lesson, s: AppSettings, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    // 在课本情节的转折处停下来（guessAt 是停顿处的段号），每次停下都问一个预测问题
    val segs = remember(l) {
        val ps = l.paras.map { it.t }
        val cuts = l.guessAt.filter { it < ps.lastIndex }.sorted()
        when {
            l.story.isNotEmpty() -> l.story
            cuts.isNotEmpty() -> (listOf(-1) + cuts + ps.lastIndex).zipWithNext { a, b -> ps.subList(a + 1, b + 1).joinToString("\n") }.filter { it.isNotBlank() }
            else -> { val k = (ps.size + 3) / 4; ps.chunked(k.coerceAtLeast(1)).map { it.joinToString("\n") } }
        }
    }
    val asks = remember(l) { l.guess.ifEmpty { List(segs.size - 1) { "你猜接下来会发生什么？你是根据什么猜的？" } } }
    var shown by remember { mutableIntStateOf(1) }
    ProvideAsk(remember(shown) {
        Asks.unit("边读边猜：${l.title}", "孩子正在用“预测”的方法读《${l.title}》，已经读到：" + segs.take(shown).joinToString("") +
            "\n绝对不要说出后面的情节，只帮他找猜测的依据（题目、插图、前文、生活经验）。", listOf("我猜得有道理吗？", "还能根据什么来猜？", "作者为什么在这里停下来？"))
    })
    var input by remember { mutableStateOf("") }
    var reply by remember { mutableStateOf("") }
    val guesses = remember { mutableStateListOf<String>() }
    fun submit() {
        val g = Safety.checkInput(input).text
        if (g.isBlank()) return
        guesses += g; input = ""
        a.events.append("guess", mapOf("lesson" to l.title, "seg" to shown, "text" to g))
        if (!s.llm.ready) { reply = "有道理！你是根据前面的内容猜的吧？我们往下读，看看猜得对不对。"; a.speaker.say(reply); return }
        reply = "……"
        scope.launch {
            val ev = a.llm.stream(s.llm, Prompts.guess(s.child, l.title, segs.take(shown).joinToString("")), listOf(LlmClient.Msg("user", "我猜：$g")), maxTokens = 160).toList()
            reply = Safety.cleanOutput(ev.filterIsInstance<LlmClient.Event.Delta>().joinToString("") { it.text }.ifBlank { "有道理！我们往下读，看看猜得对不对。" })
            a.speaker.say(reply)
        }
    }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        TopBar("边读边猜：${l.title}", onBack = { a.speaker.stop(); onBack() })
        XiaomoSays("读一段，停下来猜一猜。猜错了没关系，有理由就好：题目、插图、前面的情节，都是线索。", mood = Mood.THINK, size = 60.dp)
        segs.take(shown).forEachIndexed { i, t ->
            XCard(Modifier.fillMaxWidth().press { a.speaker.say(t) }, pad = 14.dp) {
                val end = t.trim().trim('…', '\n').isEmpty()
                Text(if (end) "……\n课本里的故事到这里就停住了。后面会怎样？结局由你来想！" else t, fontFamily = Kai, fontSize = 21.sp, lineHeight = 32.sp,
                    color = if (end) X.ink else X.text)
                guesses.getOrNull(i)?.let { Text("我猜：$it", color = X.coral, modifier = Modifier.padding(top = 6.dp)) }
            }
        }
        if (shown < segs.size) {
            XCard(Modifier.fillMaxWidth(), color = X.lavender) {
                Text("🔮 " + asks[(shown - 1).coerceAtMost(asks.lastIndex)], style = MaterialTheme.typography.titleMedium)
                if (guesses.size < shown) {
                    OutlinedTextField(input, { input = it }, Modifier.fillMaxWidth().padding(top = 8.dp), placeholder = { Text("我猜……因为……") })
                    BigButton("说出我的猜测", Modifier.fillMaxWidth().padding(top = 8.dp), enabled = input.isNotBlank(), onClick = ::submit)
                } else {
                    if (reply.isNotBlank()) Text(reply, color = X.ink, modifier = Modifier.padding(top = 6.dp))
                    BigButton("往下读 →", Modifier.fillMaxWidth().padding(top = 8.dp)) { shown++; reply = ""; a.speaker.say(segs[shown - 1]) }
                }
            }
        } else BigButton("读完了，对照一下我的猜测 ✓", Modifier.fillMaxWidth().padding(bottom = 18.dp), color = X.mint, onClick = onDone)
    }
}
