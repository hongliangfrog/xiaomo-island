package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Speaker
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/*
 * 语文专题互动的公共部分：在课文里找一句话、只放课文朗读里的那一句、句子切分，以及几个通用的小部件。
 * 和网页版 special.js 的 findIn / sayPhrase / sentRanges / sentenceAt 一样。
 */

/** 课文里一段话的位置：第几段，从第几个字到第几个字（位置按去掉换行后的文字算，和朗读时间点一致）。 */
data class Span(val para: Int, val a: Int, val b: Int)

private fun flat(l: Lesson, i: Int) = l.paras[i].t.replace("\n", "")

fun findPhrase(l: Lesson, phrase: String): Span? {
    for (i in l.paras.indices) {
        val k = flat(l, i).indexOf(phrase)
        if (k >= 0) return Span(i, k, k + phrase.length)
    }
    return null
}

/** 把一段话切成句子：句号、感叹号、问号、分号（连着后引号），或者省略号。 */
fun sentRanges(t: String): List<IntRange> {
    val out = mutableListOf<IntRange>()
    var a = 0
    Regex("[。！？；]+[”’」]?|…+[”’」]?").findAll(t).forEach { m ->
        val b = m.range.last + 1
        if (t.substring(a, b).isNotBlank()) out += a until b
        a = b
    }
    if (t.substring(a).isNotBlank()) out += a until t.length
    return out
}

/** 包含这句话的那一整句（课文原句）和它的位置。 */
fun sentenceOf(l: Lesson, phrase: String): Pair<Span, String>? {
    val s = findPhrase(l, phrase) ?: return null
    val t = flat(l, s.para)
    val r = sentRanges(t).firstOrNull { s.a in it } ?: return s to phrase
    return Span(s.para, r.first, r.last + 1) to t.substring(r.first, r.last + 1).trim()
}

/** 放课文朗读里的这一段（用逐字时间点找起止）；没有录音就用系统朗读。 */
fun saySpan(sp: Speaker, l: Lesson, s: Span, text: String, onDone: (() -> Unit)? = null) {
    val key = l.paras.getOrNull(s.para)?.a
    if (key != null) {
        val m = Books.marksOf(key)
        val from = m.firstOrNull { it[2] > s.a }?.get(0) ?: 0
        val to = m.firstOrNull { it[1] >= s.b }?.get(0) ?: -1
        if (m.isNotEmpty() && sp.playSpan(key, (from - 40).coerceAtLeast(0), to, onDone = onDone)) return
    }
    sp.say(text, onDone = onDone)
}

/** 读课文里的这句话（网页版的 sayPhrase）。课文里找不到就直接朗读这几个字。 */
fun sayPhrase(sp: Speaker, l: Lesson, phrase: String, onDone: (() -> Unit)? = null) {
    val s = findPhrase(l, phrase)
    if (s == null) sp.say(phrase, onDone = onDone) else saySpan(sp, l, s, phrase, onDone)
}

/** 读出包含这句话的整句，返回那一句的文字（显示用）。 */
fun saySentence(sp: Speaker, l: Lesson, phrase: String, onDone: (() -> Unit)? = null): String {
    val (s, t) = sentenceOf(l, phrase) ?: run { sp.say(phrase, onDone = onDone); return phrase }
    saySpan(sp, l, s, t, onDone)
    return t
}

/** 旁白卡片：楷体，点一下再听一遍。 */
@Composable
fun Narr(text: String, modifier: Modifier = Modifier, color: Color = X.sunBg, onTap: (() -> Unit)? = null) {
    if (text.isBlank()) return
    Text(text, modifier.fillMaxWidth().then(if (onTap != null) Modifier.press(onClick = onTap) else Modifier)
        .background(color, RoundedCornerShape(18.dp)).padding(horizontal = 14.dp, vertical = 10.dp),
        fontFamily = Kai, fontSize = 20.sp, lineHeight = 30.sp, color = X.text)
}

/** 想一想卡片：做完游戏以后的开放问题。 */
@Composable
fun ThinkCard(ico: String, text: String, onTap: (() -> Unit)? = null) {
    Column(Modifier.fillMaxWidth().then(if (onTap != null) Modifier.press(onClick = onTap) else Modifier)
        .background(Color.White, RoundedCornerShape(20.dp)).border(2.dp, X.lavender, RoundedCornerShape(20.dp)).padding(14.dp)) {
        Text("$ico 想一想，说一说", style = MaterialTheme.typography.titleMedium, color = X.ink)
        Text(text, Modifier.padding(top = 6.dp), fontSize = 18.sp, lineHeight = 27.sp, color = X.text)
    }
}

/** 选项按钮：state 0 普通，1 对（绿），-1 选错（暖橙），2 选中（金边）。 */
@Composable
fun OptChip(text: String, state: Int, modifier: Modifier = Modifier, kai: Boolean = true, size: Int = 19, onClick: () -> Unit) {
    val bg = when (state) { 1 -> X.mintBg; -1 -> X.peach; 2 -> X.sunBg; else -> Color.White }
    val bd = when (state) { 1 -> X.mint; -1 -> X.notYet; 2 -> X.sun; else -> X.line }
    Box(modifier.heightIn(min = 48.dp).press(onClick = onClick).background(bg, RoundedCornerShape(16.dp))
        .border(if (state == 2) 3.dp else 2.dp, bd, RoundedCornerShape(16.dp)).padding(horizontal = 14.dp, vertical = 8.dp),
        contentAlignment = Alignment.Center) {
        Text(text, fontFamily = if (kai) Kai else null, fontSize = size.sp, lineHeight = (size * 1.4f).sp, color = X.text,
            textAlign = TextAlign.Center, fontWeight = if (state == 2) FontWeight.Medium else FontWeight.Normal)
    }
}

/** "#RRGGBB" 网页颜色。 */
fun hex(s: String): Color = Color(android.graphics.Color.parseColor(s))
