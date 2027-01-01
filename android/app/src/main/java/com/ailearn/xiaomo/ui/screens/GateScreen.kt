package com.ailearn.xiaomo.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.ui.components.Keypad
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.theme.X
import kotlin.random.Random

/** 家长验证：两位数乘两位数，心算得出 4 位数答案。挡住随手乱点，不是严格的安全措施。 */
@Composable
fun GateScreen(onPass: () -> Unit, onBack: () -> Unit) {
    var q by remember { mutableStateOf(Random.nextInt(31, 99) to Random.nextInt(31, 99)) }
    var input by remember { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }
    val ans = q.first * q.second
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        TopBar("家长验证", onBack = onBack)
        XCard(Modifier.fillMaxWidth()) {
            Text("请家长计算", style = MaterialTheme.typography.titleMedium, color = X.text2)
            Text("${q.first} × ${q.second} = ${input.ifEmpty { "？" }}", style = MaterialTheme.typography.headlineMedium, color = X.text)
            if (msg.isNotEmpty()) Text(msg, style = MaterialTheme.typography.bodyMedium, color = X.notYet)
        }
        Keypad(Modifier.fillMaxWidth()) { k ->
            if (k == -1) { input = input.dropLast(1); return@Keypad }
            if (input.length >= 4) return@Keypad
            input += k
            if (input.length == ans.toString().length) {
                if (input.toInt() == ans) onPass()
                else { msg = "不对，换一道题。"; input = ""; q = Random.nextInt(31, 99) to Random.nextInt(31, 99) }
            }
        }
    }
}
