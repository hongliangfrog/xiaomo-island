package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.AskMode
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.data.LearnerState
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Planner
import com.ailearn.xiaomo.learn.Visual
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.VisualView
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import java.time.LocalDate
import kotlin.random.Random

/** 小墨故意做错的一道题。sentence 不为空时是语文错别字（wrongAt 是错字的位置）。 */
data class OopsCase(
    val subject: String, val skill: String?, val title: String, val shown: String, val visual: Visual?, val wrong: String,
    val right: String, val options: List<String>, val reason: String?, val reasons: List<String>, val key: String,
    val sentence: String? = null, val wrongAt: Int = -1,
)

object Oops {
    fun math(s: LearnerState, rnd: Random): OopsCase? {
        val sk = Planner.mathSkill(s) ?: MathCurriculum.skills.first()
        val focus = Planner.focusBug(s, sk.id)
        repeat(60) {
            val q = sk.gen(rnd)
            val (right, bugPairs) = when (val a = q.ans) {
                is Ans.Choice -> if (a.vis.isNotEmpty()) return@repeat else a.opts[a.correct] to a.bugs.map { a.opts[it.key] to it.value }
                is Ans.Num -> "${a.value}" to a.bugs.map { "${it.key}" to it.value }
            }
            val pick = bugPairs.firstOrNull { it.second == focus } ?: bugPairs.randomOrNull(rnd) ?: return@repeat
            val info = MathCurriculum.bug(pick.second) ?: return@repeat
            val others = MathCurriculum.bugs.values.filter { it.id != info.id && it.id in MathCurriculum.bugsOf(sk.id) + MathCurriculum.bugs.keys.shuffled(rnd).take(4) }.shuffled(rnd).take(2)
            return OopsCase("sx", sk.id, sk.name, "${q.prompt}  ${q.big.orEmpty()}", q.visual, pick.first, right,
                listOf(right, pick.first, (right.toIntOrNull()?.let { "${it + 10}" } ?: "都不对")).distinct().shuffled(rnd),
                info.parent, (others.map { it.parent } + info.parent).shuffled(rnd), info.key)
        }
        return null
    }

    fun yuwen(s: LearnerState, rnd: Random): OopsCase? {
        val upTo = s.unit("yw")
        val pool = Books.lessons.flatMap { it.shizi + it.xiezi }.distinctBy { it.c }
        fun base(p: String) = p.map { ch -> "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ".indexOf(ch).let { if (it < 0) ch else "aeiouü"[it / 4] } }.joinToString("")
        val cands = Books.lessons.filter { it.unit <= upTo }.flatMap { l -> l.cloze.map { it to l } }.shuffled(rnd)
        for ((cz, _) in cands) {
            val (sent, w) = cz
            val i0 = sent.indexOf(w); if (i0 < 0) continue
            for ((k, ch) in w.withIndex()) {
                val h = pool.firstOrNull { it.c == ch.toString() } ?: continue
                val twin = pool.filter { it.c != h.c && base(it.py) == base(h.py) }.randomOrNull(rnd) ?: continue
                val at = i0 + k
                return OopsCase("yw", null, "找错别字", "", null, twin.c, h.c, (listOf(h.c, twin.c) + pool.filter { it.c != h.c && it.c != twin.c }.random(rnd).c).shuffled(rnd),
                    null, emptyList(), "“${w}”的“${h.c}”读 ${h.py}，和“${twin.c}”读音一样，但意思不同", sentence = sent.replaceRange(at, at + 1, twin.c), wrongAt = at)
            }
        }
        return null
    }

    fun english(s: LearnerState, rnd: Random): OopsCase? {
        val u = Books.enUnit(s.unit("en")) ?: Books.english.first()
        if (u.words.size < 3) return null
        val w = u.words.random(rnd); val bad = (u.words - w).random(rnd)
        return OopsCase("en", null, "Check it!", w.e, null, bad.w, w.w, (listOf(w.w, bad.w) + (u.words - w - bad).random(rnd).w).shuffled(rnd),
            null, emptyList(), "${w.e} 是 ${w.w}（${w.zh}），${bad.w} 是${bad.zh}")
    }

    fun today(s: LearnerState, rnd: Random = Random.Default): OopsCase {
        val order = listOf<(LearnerState, Random) -> OopsCase?>(::math, ::yuwen, ::english).let { l -> List(3) { l[(LocalDate.now().dayOfYear / 2 + it) % 3] } }
        return order.firstNotNullOfOrNull { it(s, rnd) } ?: english(s, rnd)!!
    }
}

/**
 * 小墨也会错：孩子当检查员。① 小墨做对了吗？（语文是点出错字）② 正确的是什么？③ 小墨错在哪里？（数学）
 * 练的是检查 AI、不盲信，同时把这个误区的正确想法说出来。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun OopsAnyScreen(c: OopsCase, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    var step by remember { mutableIntStateOf(0) }
    var misses by remember { mutableIntStateOf(0) }
    var say by remember { mutableStateOf(when (c.subject) {
        "yw" -> "我写了一句话，里面有一个错别字。你能找出来吗？点一点那个字。"
        "en" -> "Look! 我说这是 “${c.wrong}”。我说对了吗？"
        else -> "这道题我算出来是 ${c.wrong}。我做对了吗？帮我检查一下！"
    }) }
    fun speak(t: String) { say = t; a.speaker.say(t) }
    fun miss(t: String) { misses++; speak(t) }
    val shown = c.sentence ?: "${c.shown} 小墨的答案：${c.wrong}"
    ProvideAsk(remember(step == 9) {
        if (step == 9) AskCtx("小墨也会错", "小墨故意做错了一题，孩子当检查员，已经找出了错误。题目：$shown。正确的是：${c.right}。" +
            (c.reason?.let { "小墨错在：$it。" } ?: "") + "要记住：${c.key}。",
            "谢谢你帮我检查！你是怎么发现我错了的？", listOf("小墨为什么会错？", "怎么检查才不会错？", "再给我出一道让我检查"), AskMode.DONE)
        else AskCtx("小墨也会错", "小墨故意做错了一题，孩子正在检查。题目：$shown。（不要告诉孩子哪里错、正确答案是什么，只能提示他怎么检查。）",
            "要我提示你怎么检查吗？", listOf("我该怎么检查？", "从哪里开始找？"), AskMode.OPEN)
    })
    fun finish() {
        step = 9
        c.skill?.let { a.learner.recordSkill(it, misses == 0) }
        a.events.append("oops", mapOf("subject" to c.subject, "skill" to c.skill, "misses" to misses))
        speak("谢谢你帮我找到错误！${c.key}。AI 也会出错，重要的答案一定要检查。")
    }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        TopBar("小墨也会错", onBack = { a.speaker.stop(); onBack() })
        XiaomoSays(say, mood = if (step == 9) Mood.CHEER else Mood.THINK, size = 70.dp, onTapXiaomo = { a.speaker.say(say) })
        XCard(Modifier.fillMaxWidth()) {
            Text(c.title, style = MaterialTheme.typography.titleMedium, color = X.text2)
            when {
                c.sentence != null -> FlowRow(Modifier.padding(top = 8.dp)) {
                    punctGroups(c.sentence).forEach { g -> Row { for (i in g) {
                        val ch = c.sentence[i]
                        val fixed = step > 0 && i == c.wrongAt
                        Text(if (fixed && step == 9) c.right else ch.toString(), Modifier.press {
                            if (step != 0) return@press
                            if (i == c.wrongAt) { step = 1; speak("找到了！这个字应该是哪一个？") } else miss("“$ch”没有写错哦，再找找。")
                        }.background(if (fixed) X.peach else Color.Transparent, RoundedCornerShape(6.dp)).padding(2.dp), fontFamily = Kai, fontSize = 26.sp)
                    } } }
                }
                c.subject == "en" -> Text("${c.shown}  “${if (step == 9) c.right else c.wrong}”", fontSize = 48.sp, color = if (step == 9) X.mint else X.text)
                else -> {
                    Text(c.shown, style = MaterialTheme.typography.titleLarge)
                    c.visual?.let { VisualView(it) }
                    Text("小墨的答案：${c.wrong}", style = MaterialTheme.typography.headlineSmall, color = X.notYet, modifier = Modifier.padding(top = 8.dp))
                }
            }
        }
        if (step == 0 && c.sentence == null) listOf("对", "不对").forEach { t ->
            Opt(t) { if (t == "不对") { step = 1; speak("你发现了！那正确的应该是什么？") } else miss("再仔细算一算、看一看？我好像哪里错了。") }
        }
        if (step == 1) c.options.forEach { o -> Opt(o) {
            if (o == c.right) { if (c.reason != null) { step = 2; speak("对！那我是哪里想错了呢？") } else finish() } else miss("好像还不是这个，再想想？")
        } }
        if (step == 2) c.reasons.forEach { r -> Opt(r) { if (r == c.reason) finish() else miss("我不太像是这样错的。再对照一下我的答案？") } }
        if (step == 9) BigButton("完成 ✓", Modifier.fillMaxWidth().padding(vertical = 12.dp), color = X.mint, onClick = onDone)
    }
}

@Composable
private fun Opt(t: String, onClick: () -> Unit) {
    Text(t, Modifier.fillMaxWidth().press(onClick = onClick).background(Color.White, RoundedCornerShape(18.dp)).padding(16.dp), style = MaterialTheme.typography.titleMedium)
}
