package com.ailearn.xiaomo.ui.components

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.agent.ChatSession
import com.ailearn.xiaomo.data.LlmConfig
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.theme.X

/** 对话面板：上面是气泡，下面是快捷回复和输入行。按住说话的识别结果直接发出去。 */
@Composable
fun ChatPane(session: ChatSession, cfg: LlmConfig, quick: List<String>, modifier: Modifier = Modifier) {
    val a = app()
    val ctx = LocalContext.current
    val lines by session.lines.collectAsStateWithLifecycle()
    val busy by session.busy.collectAsStateWithLifecycle()
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    var input by remember { mutableStateOf("") }
    var listening by remember { mutableStateOf(false) }
    var micMsg by remember { mutableStateOf<String?>(null) }
    val list = rememberLazyListState()
    LaunchedEffect(lines.size, lines.lastOrNull()?.text?.length) { if (lines.isNotEmpty()) list.animateScrollToItem(lines.lastIndex) }
    DisposableEffect(Unit) { onDispose { a.listener.stop(); session.cancel(); a.speaker.stop() } }

    fun send(t: String) { if (t.isNotBlank()) { a.speaker.stop(); session.send(t, cfg); input = "" } }
    fun listen() {
        micMsg = null; listening = true; a.speaker.stop()
        a.listener.start(
            onPartial = { input = it },
            onFinal = { listening = false; send(it) },
            onError = { listening = false; micMsg = it },
        )
    }
    val perm = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) listen() else micMsg = "没有麦克风权限，可以打字告诉小墨。"
    }
    fun mic() {
        if (listening) { a.listener.stop(); listening = false; return }
        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) listen()
        else perm.launch(Manifest.permission.RECORD_AUDIO)
    }

    Column(modifier.imePadding()) {
        LazyColumn(Modifier.weight(1f).fillMaxWidth(), state = list, verticalArrangement = Arrangement.spacedBy(10.dp)) {
            itemsIndexed(lines) { i, l ->
                if (l.fromKid) KidBubble(l.text)
                else XiaomoBubble(if (l.pending && l.text.isBlank()) "……" else l.text, talking = speaking && i == lines.lastIndex)
            }
        }
        micMsg?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = X.notYet, modifier = Modifier.padding(top = 6.dp)) }
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            quick.forEach { q ->
                Text(q, Modifier.press(enabled = !busy) { send(q) }.background(Color.White, RoundedCornerShape(50)).padding(horizontal = 14.dp, vertical = 9.dp),
                    style = MaterialTheme.typography.bodyMedium, color = X.ink)
            }
        }
        InputRow(input, { input = it }, busy, listening, a.listener.available, ::mic) { send(input) }
    }
}

@Composable
private fun InputRow(text: String, onText: (String) -> Unit, busy: Boolean, listening: Boolean, micOk: Boolean, onMic: () -> Unit, onSend: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        if (micOk) {
            Box(
                Modifier.size(58.dp).press(onClick = onMic).background(if (listening) X.coral else X.ink, CircleShape),
                contentAlignment = Alignment.Center,
            ) { Text(if (listening) "■" else "🎙", fontSize = 24.sp, color = Color.White) }
        }
        OutlinedTextField(
            text, onText, Modifier.weight(1f),
            placeholder = { Text(if (listening) "小墨在听……" else "想说什么？") },
            maxLines = 3, shape = RoundedCornerShape(24.dp),
            colors = OutlinedTextFieldDefaults.colors(focusedContainerColor = Color.White, unfocusedContainerColor = Color.White,
                focusedBorderColor = X.ink, unfocusedBorderColor = X.line),
        )
        Box(
            Modifier.size(52.dp).press(enabled = !busy && text.isNotBlank(), onClick = onSend)
                .background(if (!busy && text.isNotBlank()) X.coral else X.line, CircleShape),
            contentAlignment = Alignment.Center,
        ) { Text("➤", fontSize = 22.sp, color = Color.White) }
    }
}

@Composable
private fun KidBubble(text: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
        Text(text, Modifier.widthIn(max = 280.dp).background(X.ink, RoundedCornerShape(22.dp, 22.dp, 6.dp, 22.dp)).padding(horizontal = 16.dp, vertical = 11.dp),
            style = MaterialTheme.typography.bodyLarge, color = Color.White)
    }
}

@Composable
private fun XiaomoBubble(text: String, talking: Boolean) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Xiaomo(size = 44.dp, speaking = talking)
        Text(text, Modifier.widthIn(max = 280.dp).background(Color.White, RoundedCornerShape(22.dp, 22.dp, 22.dp, 6.dp)).padding(horizontal = 16.dp, vertical = 11.dp),
            style = MaterialTheme.typography.bodyLarge, color = X.text)
    }
}
