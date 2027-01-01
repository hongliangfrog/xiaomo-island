package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.learn.Bug
import com.ailearn.xiaomo.learn.Planner
import com.ailearn.xiaomo.learn.Skills
import com.ailearn.xiaomo.learn.Stop
import com.ailearn.xiaomo.learn.Subtraction
import com.ailearn.xiaomo.learn.digits3
import com.ailearn.xiaomo.learn.trace
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ColumnSub
import com.ailearn.xiaomo.ui.components.Keypad
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X

private enum class Step { FIND, WHY, CHECK, DONE }
private val PLACE = listOf("个位", "十位", "百位")

/**
 * 小墨也会错：小墨按某个误区做错一道题，孩子当"检查员"。
 * 三步：找出错的那一位 → 选出错的原因 → 用加法验算（差 + 减数 = 被减数）。
 * 这样练的是找错和检查 AI 的习惯，同时把这个误区的"正确想法"说出来。
 */
@Composable
fun OopsScreen(stop: Stop, onDone: () -> Unit, onBack: () -> Unit) {
    val a = app()
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    val skill = stop.skill ?: Skills.SUB1
    val bug = stop.bug ?: Planner.typicalBug(skill)
    val item = remember(stop) { Subtraction.generate(if (bug == Bug.ZERO_NINE || bug == Bug.ZERO_SKIP) Skills.SUBZ else skill, focus = bug) }
    val wrong = remember(item) { trace(item.a, item.b, bug) }
    val badCols = remember(item) { Subtraction.wrongColumns(item, bug) }
    val options = remember(item) { Subtraction.explainOptions(bug, item) }
    var step by remember { mutableStateOf(Step.FIND) }
    var picked by remember { mutableStateOf<Int?>(null) }
    var misses by remember { mutableIntStateOf(0) }
    var say by remember { mutableStateOf("我做了一道题，可是总觉得哪里不对。你帮我检查一下，点一点你觉得错了的那一位！") }
    val check = remember { mutableStateOf("") }

    fun speak(t: String) { say = t; a.speaker.say(t) }
    fun tapCol(i: Int) {
        if (step != Step.FIND) return
        picked = i
        if (i in badCols) {
            a.events.append("oops_find", mapOf("bug" to bug.id, "item" to item.text, "misses" to misses))
            step = Step.WHY; speak("对，就是${PLACE[i]}！我是哪里想错了呢？选一选。")
        } else {
            misses++
            speak(if (misses >= 2) "提示：从个位开始，一位一位自己算一遍，看看哪一位和我算的不一样。" else "${PLACE[i]}好像没问题，再找找别的位？")
        }
    }
    fun pickWhy(b: Bug) {
        val ok = b == bug
        // 选对原因说明理解了这个误区，但它不是"会不会算"的证据，所以只记事件，不改掌握度
        a.events.append("oops_why", mapOf("bug" to bug.id, "picked" to b.id, "ok" to ok))
        if (ok) { step = Step.CHECK; speak("原来是这样！应该是：${bug.key}。那正确答案是多少？用加法检查一下：答案加 ${item.b}，要等于 ${item.a}。") }
        else speak("我再看看……不太像是这个原因。对照我的竖式，再想想？")
    }

    fun checkKey(k: Int) {
        if (step != Step.CHECK) return
        if (k == -1) { check.value = check.value.dropLast(1); return }
        if (check.value.length < 3) check.value += k
        if (check.value.length == 3) {
            val g = check.value.toInt()
            val ok = g == item.answer
            a.learner.recordSkill(Skills.CHECK.id, ok)
            a.events.append("oops_check", mapOf("given" to g, "ok" to ok, "item" to item.text))
            if (ok) {
                a.learner.markStop(stop.id); step = Step.DONE
                speak("${g} + ${item.b} = ${item.a}，对上了！谢谢你帮我找到错误。AI 也会出错，所以重要的答案要检查。")
            } else { check.value = ""; speak("$g + ${item.b} 等于 ${g + item.b}，不是 ${item.a}。再算算看？") }
        }
    }

    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp)) {
        TopBar("小墨也会错", onBack = { a.speaker.stop(); onBack() })
        XiaomoSays(say, mood = if (step == Step.DONE) Mood.CHEER else Mood.THINK, speaking = speaking, size = 76.dp, onTapXiaomo = { a.speaker.say(say) })
        Text("小墨的作业", style = MaterialTheme.typography.titleMedium, color = X.text2, modifier = Modifier.padding(top = 6.dp))
        ColumnSub(
            item.a, item.b,
            answer = if (step == Step.DONE) digits3(item.answer).toList() else wrong.res.toList(),
            mod = wrong.mod.toList(), plusTen = wrong.plusTen.toList(),
            colTap = if (step == Step.FIND) ::tapCol else null,
            picked = picked, bad = if (step != Step.FIND && step != Step.DONE) badCols else emptySet(),
            good = if (step == Step.DONE) setOf(0, 1, 2) else emptySet(),
            modifier = Modifier.align(Alignment.CenterHorizontally).padding(vertical = 6.dp),
        )
        Column(Modifier.fillMaxWidth().padding(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            when (step) {
                Step.FIND -> Text("点竖式里的一整列。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
                Step.WHY -> options.forEach { b ->
                    XCard(Modifier.fillMaxWidth().press { pickWhy(b) }, pad = 16.dp) {
                        Text(b.title, style = MaterialTheme.typography.titleMedium, color = X.text)
                        Text(b.parent, style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.padding(top = 4.dp))
                    }
                }
                Step.CHECK -> {
                    XCard(Modifier.fillMaxWidth()) {
                        Text("正确答案是：${check.value.padEnd(3, '＿')}", style = MaterialTheme.typography.headlineMedium, color = X.ink)
                        Text("验算：答案 + ${item.b} = ${item.a}", style = MaterialTheme.typography.bodyLarge, color = X.text2)
                    }
                    Keypad(Modifier.fillMaxWidth(), ::checkKey)
                }
                Step.DONE -> BigButton("回到旅程 →", Modifier.fillMaxWidth(), color = X.mint, onClick = onDone)
            }
        }
    }
}
