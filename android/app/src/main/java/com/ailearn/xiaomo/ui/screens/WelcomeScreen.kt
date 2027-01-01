package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.data.ChildProfile
import com.ailearn.xiaomo.data.SettingsRepository
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.launch

/** 第一次打开：起个昵称（不用真名），选最多 3 样喜欢的东西，小墨会用它们打比方、编题目。 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WelcomeScreen(onDone: () -> Unit, onParent: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    var nick by remember { mutableStateOf("") }
    val likes = remember { mutableStateListOf<String>() }
    val hello = "你好！我是小墨，一滴会说话的墨水。给自己起个昵称吧，不用写真名哦。"
    LaunchedEffect(Unit) { a.speaker.say(hello) }

    Column(
        Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(22.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Text("小墨学习岛", style = MaterialTheme.typography.displaySmall, color = X.ink, modifier = Modifier.padding(top = 18.dp))
        XiaomoSays(hello, mood = Mood.WOW, speaking = speaking, size = 120.dp, onTapXiaomo = { a.speaker.say(hello) })
        OutlinedTextField(
            nick, { nick = it.take(8) }, Modifier.fillMaxWidth(),
            label = { Text("我的昵称") }, placeholder = { Text("比如：小星星") }, singleLine = true,
            shape = RoundedCornerShape(20.dp), textStyle = MaterialTheme.typography.titleLarge,
        )
        Text("我喜欢（最多选 3 个）", style = MaterialTheme.typography.titleMedium, color = X.text)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            SettingsRepository.INTEREST_OPTIONS.forEach { w ->
                val on = w in likes
                Text(
                    w,
                    Modifier.press { if (on) likes.remove(w) else if (likes.size < 3) likes.add(w) }
                        .background(if (on) X.ink else Color.White, RoundedCornerShape(50))
                        .padding(horizontal = 18.dp, vertical = 10.dp),
                    style = MaterialTheme.typography.titleMedium, color = if (on) Color.White else X.text,
                )
            }
        }
        BigButton("出发！", Modifier.fillMaxWidth().padding(top = 6.dp), enabled = nick.isNotBlank()) {
            scope.launch {
                a.settings.saveChild(ChildProfile(nickname = nick.trim(), interests = likes.toList()))
                a.events.append("welcome", mapOf("interests" to likes.joinToString(",")))
                onDone()
            }
        }
        // 家长可以先做好 AI 设置再把手机交给孩子，昵称留给孩子自己起
        Text(
            "爸爸妈妈先设置 ›",
            Modifier.align(Alignment.CenterHorizontally).press(onClick = onParent).background(Color.White, RoundedCornerShape(50)).padding(horizontal = 18.dp, vertical = 10.dp),
            style = MaterialTheme.typography.titleMedium, color = X.ink,
        )
        Text(
            "AI 设置、每天的使用时长、学习报告，以后都在首页右上角的「家长」里。",
            style = MaterialTheme.typography.bodyMedium, color = X.text2, modifier = Modifier.align(Alignment.CenterHorizontally),
        )
    }
}
