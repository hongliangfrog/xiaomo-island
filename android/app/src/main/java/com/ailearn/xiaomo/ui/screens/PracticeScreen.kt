package com.ailearn.xiaomo.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.learn.Diagnosis
import com.ailearn.xiaomo.learn.Skills
import com.ailearn.xiaomo.learn.Stop
import com.ailearn.xiaomo.learn.StopKind
import com.ailearn.xiaomo.learn.SubItem
import com.ailearn.xiaomo.learn.Subtraction
import com.ailearn.xiaomo.learn.digits3
import com.ailearn.xiaomo.learn.firstWrongColumn
import com.ailearn.xiaomo.learn.specificHint
import com.ailearn.xiaomo.learn.trace
import com.ailearn.xiaomo.learn.workedSteps
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.BlocksBoard
import com.ailearn.xiaomo.ui.components.ButtonRow
import com.ailearn.xiaomo.ui.components.ColumnSub
import com.ailearn.xiaomo.ui.components.Keypad
import com.ailearn.xiaomo.ui.components.MasteryBar
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProgressDots
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.theme.X

private enum class Phase { INPUT, RIGHT, WRONG, BLOCKS, EXAMPLE, SUMMARY }

/** 出题：攻关时如果怀疑某个误区，第 2、4 题专门出能把它"照出来"的题（主动诊断）；热身混一道上一关的题（交错练习）。 */
private fun makeItems(stop: Stop): List<SubItem> {
    val skill = stop.skill ?: Skills.SUB1
    val n = if (stop.kind == StopKind.WARMUP) 3 else 5
    val used = mutableSetOf<Int>()
    return List(n) { k ->
        val focus = if (stop.kind == StopKind.PRACTICE && (k == 1 || k == 3)) stop.bug else null
        val sk = if (stop.kind == StopKind.WARMUP && k == 2) Skills.chain.getOrElse(Skills.chain.indexOf(skill) - 1) { skill } else skill
        Subtraction.generate(sk, focus = focus, avoid = used).also { used += it.a }
    }
}

/** 答错时小墨说的话：按诊断出的误区问一个引导性的问题，不直接给答案。 */
private fun wrongText(item: SubItem, d: Diagnosis, sure: Boolean, tries: Int): String {
    val base = when {
        d.wrongOp -> "咦，你好像算成加法了。看看中间的符号，是加还是减？"
        d.bugs.isNotEmpty() -> specificHint(item, d.bugs.first())
        d.slipColumn != null -> "差一点点！再仔细算算${listOf("个位", "十位", "百位")[d.slipColumn]}。"
        else -> "我们从个位开始，一位一位再检查一遍。"
    }
    val cal = if (sure) "你很确定，可是答案不对。越确定的时候，越值得停下来查一查。" else ""
    return if (tries >= 2) "没关系，这题有点难。我们一起看看正确的做法。" else listOf(cal, base).filter { it.isNotBlank() }.joinToString("")
}

private fun rightText(item: SubItem, sure: Boolean, hinted: Boolean): String {
    val t = trace(item.a, item.b, null)
    val how = when {
        t.top[1] == 0 && t.plusTen[0] -> "十位是 0 的时候，你知道要先从百位借，真厉害。"
        t.plusTen[0] && t.plusTen[1] -> "借了两次，每次都记得前一位要减 1。"
        t.plusTen.any { it } -> "不够减就借 1 当 10，前一位减 1，你做到了。"
        else -> "每一位都算对了。"
    }
    val cal = when {
        !sure -> "你说不太确定，其实你做对了！你的方法是对的，可以相信它。"
        hinted -> "方块帮了大忙。下次试试不用方块，在脑子里拆。"
        else -> ""
    }
    return "对啦！$how$cal"
}

@Composable
fun PracticeScreen(stop: Stop, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    val items = remember(stop) { makeItems(stop) }
    val results = remember(stop) { mutableStateListOf<Boolean?>().apply { repeat(items.size) { add(null) } } }
    val startPL = remember(stop) { a.learner.state.value.pL(stop.skill?.id ?: "") }
    var idx by remember { mutableIntStateOf(0) }
    var phase by remember { mutableStateOf(Phase.INPUT) }
    var tries by remember { mutableIntStateOf(0) }
    var hinted by remember { mutableStateOf(false) }
    var lastDiag by remember { mutableStateOf<Diagnosis?>(null) }
    val ans = remember { mutableStateListOf<Int?>(null, null, null) }
    var active by remember { mutableIntStateOf(0) }
    var say by remember { mutableStateOf(if (stop.kind == StopKind.WARMUP) "先热热身！从个位算起，一位一位填。" else "这关是「${stop.skill?.short}」。算不出来可以用方块帮忙。") }
    val item = items[idx]

    fun speak(t: String) { say = t; a.speaker.say(t) }
    fun clearInput() { for (i in 0..2) ans[i] = null; active = 0 }
    fun nextItem() {
        if (idx + 1 >= items.size) {
            phase = Phase.SUMMARY
            a.learner.markStop(stop.id)
            a.events.append("stop_done", mapOf("stop" to stop.id, "ok" to results.count { it == true }, "n" to items.size))
            speak("这一站完成了！做对 ${results.count { it == true }} 道。")
            return
        }
        idx++; tries = 0; hinted = false; lastDiag = null; clearInput(); phase = Phase.INPUT
        speak(listOf("下一题！", "继续，从个位开始。", "这题你来试试。").random())
    }
    fun submit(sure: Boolean) {
        if (ans.any { it == null }) { speak("还有空格没填哦。"); return }
        val given = (ans[2] ?: 0) * 100 + (ans[1] ?: 0) * 10 + (ans[0] ?: 0)
        // 只有每题第一次、没用方块的作答才算掌握度的证据；看过提示后改对的不算
        val d = a.learner.recordAnswer(item, given, sure, hinted || tries > 0, firstTry = tries == 0)
        a.events.append("answer", mapOf("item" to item.text, "skill" to item.skill.id, "given" to given, "correct" to d.correct,
            "sure" to sure, "hinted" to hinted, "bugs" to d.bugs.joinToString(",") { it.id }, "try" to tries + 1, "stop" to stop.id))
        lastDiag = d
        if (d.correct) {
            if (results[idx] == null) results[idx] = true
            phase = Phase.RIGHT; speak(rightText(item, sure, hinted))
        } else {
            tries++
            if (results[idx] == null) results[idx] = false
            if (tries >= 2) { phase = Phase.EXAMPLE; speak(wrongText(item, d, sure, tries)) }
            else { phase = Phase.WRONG; speak(wrongText(item, d, sure, tries)) }
        }
    }
    fun key(k: Int) {
        if (phase != Phase.INPUT) return
        if (k == -1) { if (ans[active] == null && active > 0) active--; ans[active] = null; return }
        ans[active] = k
        if (active < 2) active++
    }

    val t = remember(item) { trace(item.a, item.b, null) }
    val example = phase == Phase.EXAMPLE
    // 只标出错开始的那一位，和小墨提示里说的"这一位"对得上
    val wrongCols = lastDiag?.let { d ->
        d.bugs.firstOrNull()?.let { firstWrongColumn(item, it) } ?: d.slipColumn
    }?.let { setOf(it) }.orEmpty()
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp)) {
        TopBar(stop.title, onBack = { a.speaker.stop(); onBack() }) {
            ProgressDots(items.size, if (phase == Phase.SUMMARY) -1 else idx, results)
        }
        if (phase == Phase.SUMMARY) {
            Summary(results.count { it == true }, items.size, startPL, a.learner.state.value.pL(stop.skill?.id ?: ""), stop.skill?.name.orEmpty(), onDone)
            return@Column
        }
        XiaomoSays(
            say, mood = when (phase) { Phase.RIGHT -> Mood.CHEER; Phase.WRONG, Phase.EXAMPLE -> Mood.THINK; else -> Mood.HAPPY },
            speaking = speaking, size = 76.dp, onTapXiaomo = { a.speaker.say(say) },
        )
        ColumnSub(
            item.a, item.b,
            answer = if (example) digits3(item.answer).toList() else ans.toList(),
            mod = if (example) t.mod.toList() else listOf(null, null, null),
            plusTen = if (example) t.plusTen.toList() else listOf(false, false, false),
            active = if (phase == Phase.INPUT) active else null,
            onSlot = if (phase == Phase.INPUT) { i -> active = i } else null,
            bad = if (phase == Phase.WRONG) wrongCols else emptySet(),
            good = if (phase == Phase.RIGHT) setOf(0, 1, 2) else emptySet(),
            modifier = Modifier.align(Alignment.CenterHorizontally).padding(vertical = 6.dp),
        )
        AnimatedContent(phase, label = "phase") { ph ->
            Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp)) {
                when (ph) {
                    Phase.INPUT -> {
                        Keypad(Modifier.fillMaxWidth(), ::key)
                        ButtonRow(Modifier.fillMaxWidth()) {
                            SoftButton("不太确定 🤔", Modifier.weight(1f)) { submit(false) }
                            BigButton("确定 ✓", Modifier.weight(1f), color = X.mint) { submit(true) }
                        }
                        SoftButton("🧱 用方块想一想", Modifier.fillMaxWidth(), color = X.text2) { phase = Phase.BLOCKS }
                    }
                    Phase.BLOCKS -> {
                        BlocksBoard(item.a, item.b, Modifier.fillMaxWidth(), onEvent = { a.events.append("blocks", mapOf("e" to it, "item" to item.text)) }) { rest ->
                            hinted = true; speak("还剩 $rest！把它填进竖式吧。"); phase = Phase.INPUT
                        }
                        SoftButton("不用方块了", Modifier.fillMaxWidth(), color = X.text2) { phase = Phase.INPUT }
                    }
                    Phase.RIGHT -> BigButton(if (idx + 1 < items.size) "下一题 →" else "完成这一站 →", Modifier.fillMaxWidth(), color = X.mint) { nextItem() }
                    Phase.WRONG -> ButtonRow(Modifier.fillMaxWidth()) {
                        SoftButton("🧱 用方块看看", Modifier.weight(1f)) { clearInput(); phase = Phase.BLOCKS }
                        BigButton("再试一次", Modifier.weight(1f)) { clearInput(); phase = Phase.INPUT }
                    }
                    Phase.EXAMPLE -> {
                        XCard(Modifier.fillMaxWidth()) {
                            Text("小墨这样想：", style = MaterialTheme.typography.titleMedium, color = X.ink)
                            workedSteps(item.a, item.b).forEach { Text(it, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(top = 6.dp)) }
                        }
                        BigButton("我看懂了，下一题 →", Modifier.fillMaxWidth()) { nextItem() }
                    }
                    Phase.SUMMARY -> Unit
                }
            }
        }
    }
}

/** 一站结束：做对几道，掌握度从多少涨到多少（看得见的进步，奖励来自"我会了"本身）。 */
@Composable
private fun Summary(ok: Int, n: Int, before: Double, after: Double, skillName: String, onDone: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(top = 20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        com.ailearn.xiaomo.ui.components.Xiaomo(size = 150.dp, mood = Mood.CHEER)
        Text("这一站完成！", style = MaterialTheme.typography.displaySmall, color = X.text)
        Text("做对 $ok / $n 道", style = MaterialTheme.typography.headlineSmall, color = X.ink)
        XCard(Modifier.fillMaxWidth()) {
            Text("「$skillName」掌握度", style = MaterialTheme.typography.titleMedium, color = X.text)
            MasteryBar(before, after, Modifier.fillMaxWidth().padding(top = 10.dp))
            Text(
                if (after >= 0.95) "快掌握了！以后热身的时候小墨还会考考你，看你还记不记得。" else "每练一次，这根条就长一点。",
                style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.padding(top = 8.dp),
            )
        }
        Spacer(Modifier.height(4.dp))
        BigButton("回到旅程 →", Modifier.fillMaxWidth(), onClick = onDone)
    }
}
