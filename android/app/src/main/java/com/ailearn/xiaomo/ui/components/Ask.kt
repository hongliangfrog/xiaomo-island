package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.ChatSession
import com.ailearn.xiaomo.agent.Prompts
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.summaryForAgent
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.theme.X

/** 页面调用它，把孩子正在看的内容交给"问小墨"。页面关掉时自动收回。 */
@Composable
fun ProvideAsk(ctx: AskCtx?) {
    val a = app()
    DisposableEffect(ctx) {
        a.ask.value = ctx
        onDispose { if (a.ask.value == ctx) a.ask.value = null }
    }
}

private object AskHint { var shown = 0 }

/** 顶栏右边的小墨头像：点了就和小墨聊正在学的内容。前几次出现时轻轻一跳，提醒孩子可以问。 */
@Composable
fun AskButton(onClick: () -> Unit) {
    val first = remember { AskHint.shown++ < 3 }
    val bob by rememberInfiniteTransition(label = "ask").animateFloat(1f, if (first) 1.12f else 1f,
        infiniteRepeatable(tween(650), RepeatMode.Reverse), label = "bob")
    Box(Modifier.padding(start = 8.dp).size(48.dp).scale(bob).press(onClick = onClick)) {
        Box(Modifier.size(46.dp).background(Color.White, CircleShape).border(2.dp, X.ink.copy(alpha = .25f), CircleShape),
            contentAlignment = Alignment.Center) { Xiaomo(size = 34.dp) }
        Box(Modifier.align(Alignment.TopEnd).offset(x = 2.dp, y = (-2).dp).size(19.dp).background(X.coral, CircleShape),
            contentAlignment = Alignment.Center) { Text("?", color = Color.White, fontSize = 12.sp) }
    }
}

/** 问小墨的对话框：从下面升起来，盖住大半个屏幕；关掉就回到刚才的页面，进度不丢。 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AskSheet(ctx: AskCtx, s: AppSettings, onClose: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val state = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val session = remember(ctx) {
        ChatSession(a, scope, "ask", { Prompts.discuss(s.child, a.learner.state.value.summaryForAgent(), ctx) },
            offline = if (ctx.offline.isEmpty()) null else { n -> ctx.offline[(n - 1).coerceIn(0, ctx.offline.lastIndex)] })
    }
    LaunchedEffect(session) {
        a.events.append("ask_open", mapOf("title" to ctx.title, "mode" to ctx.mode.name))
        session.opener(ctx.opener)
    }
    ModalBottomSheet(onDismissRequest = onClose, sheetState = state, containerColor = X.paper,
        dragHandle = { BottomSheetDefaults.DragHandle(color = X.line) }) {
        Column(Modifier.fillMaxWidth().fillMaxHeight(0.88f).imePadding().padding(horizontal = 16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Xiaomo(size = 44.dp)
                Column(Modifier.weight(1f).padding(start = 10.dp)) {
                    Text("问小墨", style = MaterialTheme.typography.titleLarge, color = X.ink)
                    Text(ctx.title, style = MaterialTheme.typography.bodyMedium, color = X.text2, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Text("收起", Modifier.press(onClick = onClose).background(Color.White, CircleShape).padding(horizontal = 14.dp, vertical = 8.dp),
                    color = X.text2, style = MaterialTheme.typography.bodyMedium)
            }
            if (!s.llm.ready) Text("小墨的大脑还没连上（家长区 → AI 设置），现在只能说几句固定的话。",
                style = MaterialTheme.typography.bodyMedium, color = X.notYet, modifier = Modifier.padding(top = 6.dp))
            ChatPane(session, s.llm, ctx.quick, Modifier.weight(1f).padding(top = 8.dp))
        }
    }
}
