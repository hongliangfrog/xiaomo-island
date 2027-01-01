package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.agent.ChatSession
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.LearnerState
import com.ailearn.xiaomo.data.summaryForAgent
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Planner
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ChatPane
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.theme.X

/** 讲给小墨听的话题：课文（讲故事、讲意思）或数学知识点（讲做法）。 */
data class TalkTopic(val title: String, val card: String, val content: String, val opener: String, val quick: List<String>, val asks: List<String>, val bug: String?)

object Topics {
    fun lesson(n: Int): TalkTopic? = Books.lesson(n)?.let { l ->
        TalkTopic("《${l.title}》", "第 ${l.n} 课《${l.title}》：用自己的话讲一讲", l.gist,
            if (l.poems.isNotEmpty()) "我还不太懂《${l.poems.first().title}》。你能给我讲讲，这首诗写了什么吗？" else "我还没读过《${l.title}》。你能讲给我听吗？里面有谁？发生了什么？",
            listOf("先说有谁", "说说发生了什么", "我最喜欢的地方是……"),
            listOf("哦！然后呢？后来发生了什么？", "你最喜欢哪个地方？为什么？", "谢谢你，讲得真清楚！今天也讲给爸爸妈妈听吧。"), null)
    }

    fun skill(id: String, s: LearnerState): TalkTopic? = MathCurriculum.skill(id)?.let { sk ->
        val q = sk.gen(kotlin.random.Random.Default)
        val ans = when (val x = q.ans) { is Ans.Choice -> x.opts[x.correct]; is Ans.Num -> "${x.value}${x.unit}" }
        val bug = Planner.focusBug(s, id)?.let { MathCurriculum.bug(it) }
        TalkTopic("「${sk.name}」", "${q.prompt} ${q.big ?: ""}", "题目：${q.prompt} ${q.big ?: ""}，答案：$ans。讲解：${q.steps.joinToString("")}",
            "这道题我总做不对：${q.prompt} ${q.big ?: ""}。你能教教我吗？先做哪一步？",
            listOf("先算……", "因为……", "给我一点提示"),
            listOf("为什么要先这样做呢？", "那如果数字换一换，还能这样做吗？", "谢谢你，你是个好老师！"), bug?.let { "${it.title}：${it.parent}" })
    }

    /** 今天讲什么：隔天轮换，课文优先挑最近学过的。 */
    fun today(s: LearnerState): TalkTopic {
        val lastLesson = Books.lessons.lastOrNull { s.isDone("yw:L${it.n}:read") || s.isDone("yw:L${it.n}:poem") }?.n
        val sk = MathCurriculum.skills.filter { (s.skills[it.id]?.n ?: 0) > 0 }.maxByOrNull { s.skills[it.id]!!.last }
        val useMath = sk != null && (lastLesson == null || java.time.LocalDate.now().dayOfMonth % 2 == 0)
        return (if (useMath) skill(sk!!.id, s) else null) ?: lesson(lastLesson ?: Books.lessons.first().n)!!
    }
}

/** 讲给小墨听：孩子当老师，小墨当糊涂的同学追问（教别人学得最牢）。孩子说两次以上可以完成。 */
@Composable
fun TalkScreen(t: TalkTopic, s: AppSettings, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val session = remember {
        ChatSession(a, scope, "teach", { Prompts.teach(s.child, a.learner.state.value.summaryForAgent(), t.title, t.content, t.bug) },
            offline = { n -> t.asks[(n - 1).coerceIn(0, t.asks.lastIndex)] })
    }
    val lines by session.lines.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { session.opener(t.opener) }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 16.dp)) {
        TopBar("讲给小墨听", onBack = onBack)
        XCard(Modifier.fillMaxWidth().padding(bottom = 8.dp), color = X.sunBg, pad = 14.dp) {
            Text(t.card, style = MaterialTheme.typography.titleMedium, color = X.text)
            Text("用你自己的话讲：先讲什么？为什么？", style = MaterialTheme.typography.bodyMedium, color = X.text2)
        }
        ChatPane(session, s.llm, quick = t.quick, modifier = Modifier.weight(1f))
        if (lines.count { it.fromKid } >= 2) BigButton("我教会小墨了，完成 ✓", Modifier.fillMaxWidth().padding(bottom = 10.dp), color = X.mint) {
            a.events.append("teach_done", mapOf("topic" to t.title)); onDone()
        }
    }
}
