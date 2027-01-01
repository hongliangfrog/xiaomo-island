package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.agent.LlmClient
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.LlmConfig
import com.ailearn.xiaomo.data.SettingsRepository
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ButtonRow
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch

@Composable
internal fun Section(title: String, content: @Composable () -> Unit) {
    XCard(Modifier.fillMaxWidth()) {
        Text(title, style = MaterialTheme.typography.titleLarge, color = X.text, modifier = Modifier.padding(bottom = 10.dp))
        content()
    }
}

/** 家长区：AI 设置、孩子资料、使用时长、学情报告、对话记录、数据管理。 */
@Composable
fun ParentScreen(s: AppSettings, onBack: () -> Unit) {
    val a = app()
    var confirmClear by remember { mutableStateOf(false) }
    Column(
        Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        TopBar("家长区", onBack = onBack)
        SchoolSection()
        ReportSection()
        LlmSection(s.llm)
        ChildSection(s)
        LimitSection(s)
        ChatLogSection()
        Section("数据和隐私") {
            Text(
                "学习记录、对话记录都只存在这台手机里，不上传。和小墨聊天时，会把孩子的昵称、兴趣、正在学的单元、" +
                    "学情摘要和对话内容发给上面设置的大模型服务。不会发送真名、照片、录音和位置。",
                style = MaterialTheme.typography.bodyMedium, color = X.text2,
            )
            SoftButton("清空学习记录", Modifier.padding(top = 10.dp), color = X.notYet) { confirmClear = true }
        }
        val ver = remember { runCatching { a.packageManager.getPackageInfo(a.packageName, 0).versionName }.getOrNull().orEmpty() }
        Text("小墨学习岛 $ver", style = MaterialTheme.typography.bodyMedium, color = X.text2,
            modifier = Modifier.align(Alignment.CenterHorizontally).padding(bottom = 24.dp))
    }
    if (confirmClear) AlertDialog(
        onDismissRequest = { confirmClear = false },
        title = { Text("清空学习记录？") },
        text = { Text("掌握度、误区记录、对话记录都会删除，不能恢复。孩子资料和 AI 设置会保留。") },
        confirmButton = { TextButton({ a.clearLearning(); confirmClear = false }) { Text("清空", color = X.notYet) } },
        dismissButton = { TextButton({ confirmClear = false }) { Text("取消") } },
    )
}

@Composable
private fun LlmSection(cfg: LlmConfig) {
    val a = app()
    val scope = rememberCoroutineScope()
    var url by remember(cfg.baseUrl) { mutableStateOf(cfg.baseUrl) }
    var model by remember(cfg.model) { mutableStateOf(cfg.model) }
    var key by remember { mutableStateOf("") }
    var result by remember { mutableStateOf("") }
    Section("AI 设置") {
        Text(
            if (cfg.ready) "已保存 API Key（末尾 ${cfg.keyTail}）。" else "还没有 API Key，小墨现在只能用固定的话回答。",
            style = MaterialTheme.typography.bodyMedium, color = if (cfg.ready) X.mint else X.notYet,
        )
        // 这三项都是英文字符：告诉输入法用英文键盘、不联想、不记词（Key 是密码类型，输入法不会把它存进词库）
        OutlinedTextField(url, { url = it.trim() }, Modifier.fillMaxWidth().padding(top = 8.dp), label = { Text("接口地址（Anthropic 兼容）") }, singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri, autoCorrectEnabled = false))
        OutlinedTextField(model, { model = it.trim() }, Modifier.fillMaxWidth().padding(top = 8.dp), label = { Text("模型") }, singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Ascii, autoCorrectEnabled = false))
        OutlinedTextField(
            key, { key = it.trim() }, Modifier.fillMaxWidth().padding(top = 8.dp), singleLine = true,
            label = { Text(if (cfg.ready) "换一个 API Key（不换就留空）" else "API Key") }, visualTransformation = PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, autoCorrectEnabled = false),
        )
        Text(
            "Key 用手机系统的密钥库加密保存，不会显示出来。默认接口是阿里云百炼按量付费（北京）：${SettingsRepository.DEFAULT_BASE_URL}",
            style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.padding(top = 8.dp),
        )
        ButtonRow(Modifier.fillMaxWidth().padding(top = 10.dp)) {
            BigButton("保存", Modifier.weight(1f), color = X.ink, height = 52.dp) {
                scope.launch { a.settings.saveLlm(url, model, key); key = ""; result = "已保存。" }
            }
            SoftButton("测试连接", Modifier.weight(1f)) {
                result = "正在连接……"
                scope.launch {
                    val c = LlmConfig(url.trim().trimEnd('/'), model.trim(), key.trim().ifEmpty { cfg.apiKey })
                    if (!c.ready) { result = "请先填 API Key。"; return@launch }
                    val t0 = System.currentTimeMillis()
                    val ev = a.llm.stream(c, "你是测试助手。", listOf(LlmClient.Msg("user", "只回复两个字：你好")), maxTokens = 20).toList()
                    val err = ev.filterIsInstance<LlmClient.Event.Error>().firstOrNull()
                    val text = ev.filterIsInstance<LlmClient.Event.Delta>().joinToString("") { it.text }
                    result = err?.message ?: "连接成功（${System.currentTimeMillis() - t0} 毫秒）：$text"
                }
            }
        }
        if (cfg.ready) TextButton({ scope.launch { a.settings.clearKey(); result = "已删除 Key。" } }) { Text("删除已保存的 Key", color = X.notYet) }
        if (result.isNotEmpty()) Text(result, style = MaterialTheme.typography.bodyMedium, color = X.ink, modifier = Modifier.padding(top = 6.dp))
    }
}

@Composable
private fun ChildSection(s: AppSettings) {
    val a = app()
    val scope = rememberCoroutineScope()
    val c = s.child
    var nick by remember(c) { mutableStateOf(c.nickname) }
    var likes by remember(c) { mutableStateOf(c.interests.joinToString("、")) }
    var saved by remember { mutableStateOf(false) }
    Section("孩子资料") {
        OutlinedTextField(nick, { nick = it.take(8); saved = false }, Modifier.fillMaxWidth(), label = { Text("昵称（不要填真名）") }, singleLine = true)
        OutlinedTextField(likes, { likes = it; saved = false }, Modifier.fillMaxWidth().padding(top = 8.dp), label = { Text("喜欢的东西（用顿号隔开）") }, singleLine = true)
        BigButton(if (saved) "已保存 ✓" else "保存资料", Modifier.fillMaxWidth().padding(top = 10.dp), color = X.ink, height = 52.dp) {
            val list = likes.split('、', ',', '，', ' ').map { it.trim() }.filter { it.isNotEmpty() }.take(5)
            scope.launch { a.settings.saveChild(c.copy(nickname = nick.ifBlank { c.nickname }, interests = list)); saved = true }
        }
    }
}

@Composable
private fun LimitSection(s: AppSettings) {
    val a = app()
    val scope = rememberCoroutineScope()
    var minutes by remember(s.dailyMinutes) { mutableFloatStateOf(s.dailyMinutes.toFloat()) }
    Section("使用时长和声音") {
        Text("每天最多 ${minutes.toInt()} 分钟（今天已用 ${s.usedMinutesToday} 分钟）", style = MaterialTheme.typography.bodyLarge)
        Slider(minutes, { minutes = it }, valueRange = 15f..90f, steps = 14,
            onValueChangeFinished = { scope.launch { a.settings.saveLimits(minutes.toInt(), s.voiceOn) } })
        SoftButton("今天再加 10 分钟", Modifier.fillMaxWidth()) { scope.launch { a.settings.addUsage(-600) } }
        Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("小墨朗读", style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
            Switch(s.voiceOn, { on -> scope.launch { a.settings.saveLimits(minutes.toInt(), on) } })
        }
        if (!a.speaker.ready.value) Text("这台手机没有可用的中文朗读引擎，可以在系统设置里安装或开启。", style = MaterialTheme.typography.bodyMedium, color = X.notYet)
    }
}
