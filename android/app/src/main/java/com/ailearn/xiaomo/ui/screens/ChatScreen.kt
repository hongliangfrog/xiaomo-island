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
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.agent.ChatSession
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.summaryForAgent
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.ChatPane
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.theme.X

/** 自由聊天：孩子问"为什么"、和小墨讨论；小墨会在合适的时候用孩子喜欢的东西出小题。 */
@Composable
fun ChatScreen(s: AppSettings, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val session = remember {
        ChatSession(a, scope, "chat", { Prompts.chat(s.child, a.learner.state.value.summaryForAgent()) })
    }
    LaunchedEffect(Unit) {
        session.opener("你好呀！想问我什么“为什么”都可以，也可以叫我考考你。不过小墨也会说错，你要帮我把关哦。")
    }
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 16.dp)) {
        TopBar("和小墨聊一聊", onBack = onBack)
        Text(
            "小墨是 AI：它是从很多文字里学会说话的，不是什么都对。重要的事要查书、问大人。",
            style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp),
        )
        ChatPane(
            session, s.llm,
            quick = listOf("考考我", "为什么天空是蓝色的？", "AI 是怎么学会说话的？", "你会说错吗？", "给我讲个数学小故事"),
            modifier = Modifier.weight(1f),
        )
    }
}
