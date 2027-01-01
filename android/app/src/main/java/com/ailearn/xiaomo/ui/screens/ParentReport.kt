package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.MasteryBar
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/** 学情报告：数学各知识点的掌握度、发现的误区和证据、字词卡片、今天的自我判断。 */
@Composable
internal fun ReportSection() {
    val a = app()
    val st by a.learner.state.collectAsStateWithLifecycle()
    Section("学情报告") {
        val practiced = MathCurriculum.skills.filter { (st.skills[it.id]?.n ?: 0) > 0 }
        Text("数学", style = MaterialTheme.typography.titleLarge, color = X.text)
        if (practiced.isEmpty()) Text("还没开始练数学。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
        practiced.forEach { sk ->
            val v = st.skills[sk.id]!!
            Text("${MathCurriculum.unit(sk.unit)?.title} · ${sk.name}", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp))
            MasteryBar(v.pL, v.pL, Modifier.fillMaxWidth().padding(top = 4.dp))
            Text("做过 ${v.n} 题，第一次就独立做对 ${v.ok} 题", style = MaterialTheme.typography.bodyMedium, color = X.text2)
        }
        val bugs = st.bugs.entries.filter { it.value.hits > 0 }.mapNotNull { e -> MathCurriculum.bug(e.key)?.let { it to e.value } }
        Text("发现的误区", style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.padding(top = 16.dp))
        if (bugs.isEmpty()) Text("还没有发现固定的错误规律。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
        bugs.forEach { (b, v) ->
            val status = when { v.resolved -> "最近没再出现"; v.confirmed -> "反复出现"; v.suspected -> "可能有"; else -> "偶尔出现" }
            Column(Modifier.fillMaxWidth().padding(top = 8.dp).background(if (v.confirmed && !v.resolved) X.peach else X.paper, RoundedCornerShape(16.dp)).padding(12.dp)) {
                Text("${b.title} · $status", style = MaterialTheme.typography.titleMedium)
                Text(b.parent, style = MaterialTheme.typography.bodyMedium, color = X.text2)
                Text("证据：${v.examples.joinToString("；")}（对上 ${v.hits} 次，反例 ${v.against} 次）", style = MaterialTheme.typography.bodyMedium)
                Text("在家可以这样帮：别直接讲答案，问他为什么，让他自己说出“${b.key}”。", style = MaterialTheme.typography.bodyMedium, color = X.ink)
            }
        }
        listOf("yw:c:" to "语文生字", "yw:w:" to "语文词语", "en:w:" to "英语单词").forEach { (p, name) ->
            val its = st.items.filter { it.key.startsWith(p) }
            if (its.isEmpty()) return@forEach
            val firm = its.count { it.value.b >= 3 }
            val hard = its.filter { it.value.bad >= 2 }.entries.sortedByDescending { it.value.bad }.take(12).map { it.key.substring(p.length) }
            Text(name, style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.padding(top = 16.dp))
            Text("学过 ${its.size} 个，隔几天复习都答对、记牢了的 $firm 个。", style = MaterialTheme.typography.bodyLarge)
            if (hard.isNotEmpty()) Text("容易忘：${hard.joinToString("、")}", style = MaterialTheme.typography.bodyMedium, color = X.notYet)
        }
        val d = st.stats
        if (d.answered > 0) {
            Text("今天", style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.padding(top = 16.dp))
            Text("做了 ${d.answered} 题，一次做对 ${d.correct} 题。", style = MaterialTheme.typography.bodyLarge)
            if (d.sureWrong > 0) Text("有 ${d.sureWrong} 次说“确定”却答错了：可以多提醒他做完检查一遍。", style = MaterialTheme.typography.bodyMedium, color = X.notYet)
            if (d.unsureRight > 0) Text("有 ${d.unsureRight} 次说“不太确定”其实做对了：可以多鼓励他相信自己的方法。", style = MaterialTheme.typography.bodyMedium, color = X.mint)
        }
    }
}

/** 学校正在学的单元：小墨的旅程从这里开始排。 */
@Composable
internal fun SchoolSection() {
    val a = app()
    val st by a.learner.state.collectAsStateWithLifecycle()
    Section("学校进度") {
        Text("选孩子在学校正在学的单元。每天的旅程会从这个单元开始排，前面的单元放进复习。", style = MaterialTheme.typography.bodyMedium, color = X.text2)
        listOf("yw" to "语文", "sx" to "数学", "en" to "英语").forEach { (k, name) ->
            val us = remember(k, com.ailearn.xiaomo.content.Shelf.version.intValue) { unitsOf(k) }
            com.ailearn.xiaomo.ui.components.BookBar(k, Modifier.padding(vertical = 4.dp))
            val cur = us.firstOrNull { it.n == st.unit(k) } ?: us.first()
            val i = us.indexOf(cur)
            Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(name, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(end = 8.dp))
                Text("‹", Modifier.press(enabled = i > 0) { a.learner.setCur(k, us[i - 1].n) }.background(Color.White, RoundedCornerShape(50)).padding(14.dp, 6.dp))
                Text("${cur.no} ${cur.title}", Modifier.weight(1f).padding(horizontal = 8.dp), style = MaterialTheme.typography.bodyLarge, maxLines = 1)
                Text("›", Modifier.press(enabled = i < us.lastIndex) { a.learner.setCur(k, us[i + 1].n) }.background(Color.White, RoundedCornerShape(50)).padding(14.dp, 6.dp))
            }
        }
    }
}

private val timeFmt = DateTimeFormatter.ofPattern("MM-dd HH:mm")

/** 对话记录：孩子和小墨最近说的话。系统发现需要关注的话会标出来。 */
@Composable
internal fun ChatLogSection() {
    val a = app()
    val lines = remember { a.events.recent(600).filter { it.optString("type") in setOf("chat", "concern", "llm_error") }.take(40).reversed() }
    Section("对话记录") {
        if (lines.isEmpty()) { Text("还没有对话。", style = MaterialTheme.typography.bodyMedium, color = X.text2); return@Section }
        lines.forEach { j ->
            val time = Instant.ofEpochMilli(j.optLong("t")).atZone(ZoneId.systemDefault()).format(timeFmt)
            if (j.optString("type") == "concern") {
                Text("⚠ $time 需要关注：${j.optString("text")}", style = MaterialTheme.typography.bodyMedium, color = X.notYet, modifier = Modifier.padding(top = 6.dp))
                return@forEach
            }
            if (j.optString("type") == "llm_error") {
                Text("⚠ $time 小墨没连上大模型：${j.optString("msg")}", style = MaterialTheme.typography.bodyMedium, color = X.notYet, modifier = Modifier.padding(top = 6.dp))
                return@forEach
            }
            val who = if (j.optString("from") == "kid") "孩子" else "小墨"
            val where = mapOf("teach" to "（讲给小墨听）", "coach" to "（习作和口语）", "ask" to "（问小墨）", "en" to "（说英语）")
                .getOrDefault(j.optString("tag"), "")
            Text("$time $who$where：${j.optString("text")}", style = MaterialTheme.typography.bodyMedium,
                color = if (who == "孩子") X.text else X.text2, modifier = Modifier.padding(top = 6.dp))
        }
    }
}
