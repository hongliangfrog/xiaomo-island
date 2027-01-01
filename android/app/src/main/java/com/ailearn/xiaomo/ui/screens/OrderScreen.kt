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
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X

/** 排一排：把打乱的句子按原来的顺序点出来。点错了会轻轻提示，不扣分。 */
@Composable
fun OrderScreen(title: String, groups: List<List<String>>, onDone: () -> Unit, onBack: () -> Unit, ask: AskCtx? = null) {
    val a = app()
    ProvideAsk(ask)
    var gi by remember { mutableIntStateOf(0) }
    val g = groups[gi]
    val shuffled = remember(gi) { g.indices.shuffled().let { if (it == g.indices.toList() && g.size > 1) it.reversed() else it } }
    val placed = remember(gi) { mutableStateListOf<Int>() }
    var say by remember(gi) { mutableStateOf("这几句话被打乱了。按课文里的顺序，一句一句点出来。") }
    var wrong by remember { mutableIntStateOf(0) }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        TopBar("排一排：$title", onBack = onBack)
        XiaomoSays(say, mood = if (placed.size == g.size) Mood.CHEER else Mood.HAPPY, size = 60.dp)
        placed.forEachIndexed { k, i ->
            Text("${k + 1}. ${g[i]}", Modifier.fillMaxWidth().background(X.mintBg, RoundedCornerShape(16.dp)).padding(14.dp), style = MaterialTheme.typography.bodyLarge)
        }
        if (placed.size < g.size) Text("还剩这些：", style = MaterialTheme.typography.titleMedium, color = X.text2)
        shuffled.filter { it !in placed }.forEach { i ->
            Text(g[i], Modifier.fillMaxWidth().press {
                if (i == placed.size) { placed += i; a.speaker.say(g[i]); say = if (placed.size == g.size) "排好了！读一读，是不是很通顺？" else "对！下一句呢？" }
                else { wrong++; say = "好像还不是这一句。想一想，前面那句之后应该接什么？" }
            }.background(Color.White, RoundedCornerShape(16.dp)).padding(14.dp), style = MaterialTheme.typography.bodyLarge)
        }
        if (placed.size == g.size) BigButton(if (gi + 1 < groups.size) "下一组 →" else "完成 ✓", Modifier.fillMaxWidth(), color = X.mint) {
            if (gi + 1 < groups.size) gi++ else { a.events.append("order_done", mapOf("title" to title, "wrong" to wrong)); onDone() }
        }
    }
}
