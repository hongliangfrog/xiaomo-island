package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Hz
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.data.ItemState
import com.ailearn.xiaomo.data.SentBox
import com.ailearn.xiaomo.learn.YwQuiz
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.FullOverlay
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XCard
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/** 字宝石的颜色：按复习盒子号（记得多牢）。没学过是灰的。 */
private fun gem(s: ItemState?): Pair<Color, Color> = when {
    s == null -> Color(0xFFF1ECE4) to Color(0xFFB9AFA3)
    s.b <= 0 -> X.peach to X.text
    s.b <= 2 -> X.sky to X.text
    s.b <= 4 -> X.mintBg to X.text
    else -> X.sunBg to X.text
}

/**
 * 💎 字宝库（网页版 viewBank）：全册的生字按单元排开，每个字是一颗宝石，学过就点亮，记得越牢颜色越亮。
 * 点一颗：看笔顺、听读音、写一写。
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CharBank(onBack: () -> Unit) {
    val a = app()
    val st by a.learner.state.collectAsStateWithLifecycle()
    val units = remember { Books.yuwen.map { u -> u to u.lessons.flatMap { l -> (l.shizi + l.xiezi).map { it to l } }.distinctBy { it.first.c } } }
    val total = remember { units.flatMap { it.second }.distinctBy { it.first.c }.size }
    val lit = units.flatMap { it.second }.distinctBy { it.first.c }.count { st.items[YwQuiz.charId(it.first.c)] != null }
    val strong = units.flatMap { it.second }.distinctBy { it.first.c }.count { (st.items[YwQuiz.charId(it.first.c)]?.b ?: 0) >= 3 }
    var pick by remember { mutableStateOf<Pair<Hz, Lesson>?>(null) }
    var write by remember { mutableStateOf<Hz?>(null) }
    Box(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 14.dp)) {
            TopBar("💎 字宝库", onBack = { a.speaker.stop(); onBack() })
            LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                item {
                    XiaomoSays("点亮了 $lit / $total 颗字宝石，$strong 颗已经记牢。颜色越亮，记得越牢！点一颗看看。", mood = Mood.WOW, size = 56.dp)
                    Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        listOf("还没学" to null, "刚学" to ItemState(b = 0), "在记" to ItemState(b = 1), "快记住" to ItemState(b = 3), "记牢了" to ItemState(b = 5))
                            .forEach { (t, s) -> val (bg, fg) = gem(s); Text(t, Modifier.background(bg, RoundedCornerShape(50)).padding(10.dp, 4.dp), fontSize = 13.sp, color = fg) }
                    }
                }
                items(units, key = { it.first.n }) { (u, list) ->
                    XCard(Modifier.fillMaxWidth(), pad = 14.dp) {
                        val n = list.count { st.items[YwQuiz.charId(it.first.c)] != null }
                        Text("第 ${u.n} 单元 · ${u.theme}　$n/${list.size}", style = MaterialTheme.typography.titleMedium, color = X.ink)
                        FlowRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            list.forEach { (h, l) ->
                                val s = st.items[YwQuiz.charId(h.c)]
                                val (bg, fg) = gem(s)
                                Box(Modifier.size(46.dp).press { pick = h to l; a.speaker.speak(h.w.ifBlank { h.c }, h.a) }.background(bg, RoundedCornerShape(12.dp))
                                    .then(if ((s?.b ?: 0) >= 5) Modifier.border(2.dp, X.sun, RoundedCornerShape(12.dp)) else Modifier),
                                    contentAlignment = Alignment.Center) { Text(h.c, fontFamily = Kai, fontSize = 24.sp, color = fg) }
                            }
                        }
                    }
                }
                item { Box(Modifier.size(24.dp)) }
            }
        }
        pick?.let { (h, l) ->
            Box(Modifier.fillMaxSize().background(Color(0x55231E3A)).pointerInput(Unit) { detectTapGestures { pick = null } }, contentAlignment = Alignment.BottomCenter) {
                CharCard(h, l, onWrite = { write = h; pick = null }, onClose = { pick = null })
            }
        }
        write?.let { h -> FullOverlay(onClose = { write = null }) { PracticeSheet(h) { write = null } } }
    }
}

/** 一个字的卡片：笔顺动画、拼音、组词、出自哪一课；可以听、可以写。sentence 不为空时还能收藏这一句。 */
@Composable
fun CharCard(h: Hz, l: Lesson?, sentence: String? = null, onWrite: () -> Unit, onClose: () -> Unit) {
    val a = app()
    val ctx = LocalContext.current
    remember { SentBox.init(ctx) }
    var saved by remember(sentence) { mutableStateOf(sentence != null && SentBox.has(sentence)) }
    Column(Modifier.fillMaxWidth().padding(10.dp).background(X.paper, RoundedCornerShape(28.dp)).pointerInput(Unit) { detectTapGestures { } }.padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            if (Books.strokes(h.c)?.isNotEmpty() == true) HanziPad(h.c, PadMode.SHOW, Modifier.size(118.dp))
            else Text(h.c, fontFamily = Kai, fontSize = 80.sp, color = X.text)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(h.py, style = MaterialTheme.typography.headlineSmall, color = X.ink)
                if (h.w.isNotBlank()) Text("组词：${h.w}", fontFamily = Kai, fontSize = 21.sp, color = X.text)
                if (l != null) Text("第 ${l.n} 课《${l.title}》", style = MaterialTheme.typography.bodyMedium, color = X.text2)
                Books.strokes(h.c)?.size?.takeIf { it > 0 }?.let { Text("共 $it 笔", style = MaterialTheme.typography.bodyMedium, color = X.text2) }
            }
            Text("✕", Modifier.press(onClick = onClose).padding(8.dp), fontSize = 22.sp, color = X.text2)
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SoftButton("🔊 读", Modifier.weight(1f)) { a.speaker.speak(h.w.ifBlank { h.c }, h.a) }
            SoftButton("✍️ 写一写", Modifier.weight(1.3f), onClick = onWrite)
            if (sentence != null) SoftButton(if (saved) "已收藏 ✓" else "⭐ 收藏这句", Modifier.weight(1.5f), color = X.notYet, enabled = !saved) {
                if (SentBox.add(sentence, l?.n ?: 0)) { saved = true; com.ailearn.xiaomo.ui.games.Sfx.play("ding", 0.6f) }
            }
        }
        if (sentence != null) Text("“$sentence”", fontFamily = Kai, fontSize = 18.sp, lineHeight = 27.sp, color = X.text2, maxLines = 3)
    }
}

/** ⭐ 词句宝盒（网页版 viewBox）：收藏的好句子，点 🔊 听课文里的朗读，可以移出。 */
@Composable
fun SentBoxScreen(onBack: () -> Unit) {
    val a = app()
    val ctx = LocalContext.current
    remember { SentBox.init(ctx) }
    val list = SentBox.items.reversed()
    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 14.dp)) {
        TopBar("⭐ 词句宝盒", onBack = { a.speaker.stop(); onBack() })
        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            item {
                XiaomoSays(if (list.isEmpty()) "宝盒还是空的。读课文时点一个字，再点「⭐ 收藏这句」，喜欢的句子就放进来啦。"
                    else "宝盒里有 ${list.size} 句好句子。点 🔊 听课文里的朗读，读一读、背一背。", size = 56.dp)
            }
            items(list, key = { it.t }) { s ->
                val l = Books.lesson(s.n)
                XCard(Modifier.fillMaxWidth(), pad = 14.dp) {
                    Text(s.t, fontFamily = Kai, fontSize = 21.sp, lineHeight = 32.sp, color = X.text)
                    Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(l?.let { "第 ${it.n} 课《${it.title}》" }.orEmpty(), Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium, color = X.text2)
                        Text("🔊 听", Modifier.press { if (l != null) sayPhrase(a.speaker, l, s.t) else a.speaker.say(s.t) }
                            .background(X.sky, RoundedCornerShape(50)).padding(14.dp, 8.dp), color = X.ink)
                        Text("移出", Modifier.press { SentBox.remove(s.t) }.background(Color.White, RoundedCornerShape(50)).padding(14.dp, 8.dp), color = X.text2)
                    }
                }
            }
            item { Box(Modifier.size(24.dp)) }
        }
    }
}
