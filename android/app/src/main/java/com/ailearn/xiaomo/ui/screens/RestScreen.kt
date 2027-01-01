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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.Xiaomo
import com.ailearn.xiaomo.ui.theme.X

/** 今天的时长用完了：小墨去睡觉，给几件不用屏幕的小事。家长可以验证后再加时间。 */
@Composable
fun RestScreen(onParent: () -> Unit) {
    Column(
        Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Xiaomo(Modifier.padding(top = 40.dp), size = 150.dp, mood = Mood.SLEEP)
        Text("今天的屏幕时间用完啦", style = MaterialTheme.typography.headlineMedium, color = X.text, textAlign = TextAlign.Center)
        Text("小墨要去睡觉了。大脑也需要休息，睡一觉会把今天学的记得更牢。", style = MaterialTheme.typography.bodyLarge, color = X.text2, textAlign = TextAlign.Center)
        XCard(Modifier.fillMaxWidth(), color = X.mintBg) {
            Text("合上手机，试试这些：", style = MaterialTheme.typography.titleMedium, color = X.text)
            listOf("把今天学会的讲给爸爸妈妈听", "找三样东西，先估一估有多长，再用尺子量", "读一本纸质书，挑一句最喜欢的念给家人听")
                .forEach { Text("· $it", style = MaterialTheme.typography.bodyLarge, color = X.text, modifier = Modifier.padding(top = 6.dp)) }
        }
        SoftButton("家长", color = X.text2, onClick = onParent)
    }
}
