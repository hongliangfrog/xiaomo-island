package com.ailearn.xiaomo.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.content.Shelf
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.theme.X

private val SUBJ = mapOf("yw" to "语文", "sx" to "数学", "en" to "英语")

/** 换书：这一科有几本书可选时，一行"📚 三年级上册 · 人教版 2024   换一本 ›"；点开从下面弹出书单。 */
@Composable
fun BookBar(subj: String, modifier: Modifier = Modifier) {
    val ver = Shelf.version.intValue
    val books = remember(ver) { Shelf.booksFor(subj) }
    if (books.size < 2) return
    var open by remember { mutableStateOf(false) }
    val b = Shelf.book(subj)
    Row(modifier.fillMaxWidth().press { open = true }.background(Color.White, RoundedCornerShape(18.dp)).padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Text("📚 ${b.title} · ${b.eds[subj].orEmpty()}", Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = X.text)
        Text("换一本 ›", color = X.ink, style = MaterialTheme.typography.titleSmall)
    }
    if (open) BookSheet(subj) { open = false }
}

/** 书单：现在用的那本打勾。换了书，今天这一科的旅程重新排，岛上的路线换成那本书的。 */
@Composable
fun BookSheet(subj: String, onClose: () -> Unit) {
    val a = app()
    val books = Shelf.booksFor(subj)
    androidx.compose.ui.window.Dialog(onDismissRequest = onClose) {
        Column(Modifier.fillMaxWidth().background(X.paper, RoundedCornerShape(28.dp)).padding(18.dp).navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("${SUBJ[subj]}用哪一本书？", style = MaterialTheme.typography.titleLarge, color = X.text)
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                books.forEach { bk ->
                    val on = bk.id == Shelf.of(subj)
                    Row(Modifier.fillMaxWidth().press {
                        if (!on) { Shelf.set(subj, bk.id); a.learner.clearPlan(subj); a.speaker.stop() }
                        onClose()
                    }.background(if (on) X.mintBg else Color.White, RoundedCornerShape(18.dp))
                        .border(2.dp, if (on) X.mint else X.line, RoundedCornerShape(18.dp)).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(bk.title, style = MaterialTheme.typography.titleMedium, color = X.text)
                            Text(bk.eds[subj].orEmpty() + if (bk.id == Shelf.HOME) "（孩子现在用的新版课本）" else "", fontSize = 14.sp, color = X.text2)
                        }
                        if (on) Text("✓", fontSize = 22.sp, color = X.mint)
                    }
                }
            }
            Text("每本书的星星和进度各记各的，换回来还在。", fontSize = 13.sp, color = X.text2)
        }
    }
}
