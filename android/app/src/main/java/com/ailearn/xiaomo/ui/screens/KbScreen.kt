package com.ailearn.xiaomo.ui.screens

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.BitmapRegionDecoder
import android.graphics.Rect
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.KbItem
import com.ailearn.xiaomo.content.KbSec
import com.ailearn.xiaomo.content.KbShot
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** 从课本页图里只解码这一块（top～bottom），省内存；太大就隔一个像素取一个。 */
private fun decodeShot(ctx: android.content.Context, path: String, top: Float, bottom: Float): Bitmap? = runCatching {
    ctx.assets.open(path).use { ins ->
        @Suppress("DEPRECATION")
        val dec = BitmapRegionDecoder.newInstance(ins, false) ?: return null
        val w = dec.width; val h = dec.height
        val r = Rect(0, (top * h).toInt().coerceIn(0, h - 1), w, (bottom * h).toInt().coerceIn(1, h))
        val opts = BitmapFactory.Options().apply { inSampleSize = if (r.width().toLong() * r.height() > 2_000_000L) 2 else 1 }
        dec.decodeRegion(r, opts).also { dec.recycle() }
    }
}.getOrNull()

/**
 * 点读课本：课本页图上的每一句、每一个词都能点，点了就读，英语还显示中文意思。
 * 一段一段往下翻；"连读"按顺序把这一段读完；有原声录音（歌曲、故事）时可以听原声。
 * book="en" 用英语课本，"yw" 用语文课本。
 */
@Composable
fun KbScreen(title: String, book: String, secs: List<KbSec>, onDone: () -> Unit, onBack: () -> Unit, ask: AskCtx? = null) {
    val a = app()
    val bookName = when (book) { "en" -> "英语三年级上册（外研社）"; "sx" -> "数学三年级上册（人教版）"; else -> "语文三年级上册（统编版）" }
    if (secs.isEmpty()) { EmptyHint(title, onBack); return }
    var cur by remember { mutableStateOf<KbItem?>(null) }
    var curSec by remember { mutableIntStateOf(0) }
    var chain by remember { mutableStateOf<List<KbItem>>(emptyList()) }
    var playingOrig by remember { mutableStateOf<String?>(null) }
    // 英语课本的玩法：跟读、听音点一点、遮住文字、看动画、听音找气泡（ui/english/BookTools.kt）
    val tools = com.ailearn.xiaomo.ui.english.rememberBookTools(book == "en")
    DisposableEffect(Unit) { onDispose { tools.stop() } }
    val list = rememberLazyListState()
    DisposableEffect(Unit) { onDispose { a.speaker.stop() } }
    ProvideAsk(remember(curSec) { ask ?: secs.getOrNull(curSec)?.let { Asks.kb(bookName, it) } })

    fun say(it: KbItem, next: (() -> Unit)? = null) {
        cur = it
        val sub = if (book == "en") "en" else "yw"
        if (!a.speaker.play(it.a, sub, onDone = { next?.invoke() })) {
            a.speaker.say(it.t, en = book == "en") { next?.invoke() }
        }
    }
    fun readAll(items: List<KbItem>) {
        chain = items
        fun step(i: Int) { if (i < items.size && chain === items) say(items[i]) { step(i + 1) } else if (chain === items) { chain = emptyList(); cur = null } }
        step(0)
    }

    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding()) {
        TopBar(title, onBack = { a.speaker.stop(); onBack() }, modifier = Modifier.padding(horizontal = 14.dp))
        LazyColumn(Modifier.weight(1f), state = list, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            secs.forEachIndexed { si, sec ->
                item(key = "h$si") {
                    Column(Modifier.fillMaxWidth().padding(horizontal = 14.dp)) {
                        Text(sec.zh.ifBlank { sec.name }, style = MaterialTheme.typography.titleMedium, color = X.ink)
                        if (sec.name.isNotBlank() && sec.zh.isNotBlank() && book == "en") Text(sec.name, style = MaterialTheme.typography.bodyMedium, color = X.text2)
                        val reads = sec.shots.flatMap { it.items }.filter { !it.head && it.t.isNotBlank() }
                            .let { its -> if (its.any { it.o >= 0 }) its.sortedBy { if (it.o >= 0) it.o else 999 } else its }
                        val lead: @Composable () -> Unit = {
                            if (reads.size > 1) SoftButton(if (chain.isNotEmpty() && curSec == si) "⏹ 停" else "▶ 连读") {
                                curSec = si; tools.stop()
                                if (chain.isNotEmpty()) { chain = emptyList(); a.speaker.stop(); cur = null } else readAll(reads)
                            }
                            sec.orig?.let { o ->
                                SoftButton(if (playingOrig == o) "⏹ 停" else "🎧 课本原声", color = X.coral) {
                                    curSec = si; chain = emptyList(); tools.stop()
                                    if (playingOrig == o) { a.speaker.stop(); playingOrig = null }
                                    else { playingOrig = o; a.speaker.play(o, "wy", onDone = { playingOrig = null }) }
                                }
                            }
                        }
                        if (book == "en" && sec.shots.any { sh -> sh.items.isNotEmpty() })
                            com.ailearn.xiaomo.ui.english.BookToolbar(tools, si, sec, reads, before = { curSec = si; chain = emptyList(); playingOrig = null; a.speaker.stop() },
                                show = { cur = it }, lead = lead)
                        else Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { lead() }
                    }
                }
                items(sec.shots, key = { "s$si-${it.p}-${it.top}" }) { shot ->
                    ShotView(book, shot, cur, { tools.deco(si, it, cur) }) { item ->
                        curSec = si
                        if (!tools.onTap(si, item)) { chain = emptyList(); playingOrig = null; if (tools.mode.isNotEmpty()) tools.stop(); say(item) }
                    }
                }
            }
            item { BigButton("读完了 ✓", Modifier.fillMaxWidth().padding(14.dp), color = X.mint, onClick = onDone) }
        }
        // 底部字幕：正在读的那一句和中文意思
        val tip = tools.msg
        if (tip != null && cur == null) Text(tip, Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 18.dp, vertical = 14.dp),
            fontSize = 20.sp, color = X.coral, fontWeight = FontWeight.SemiBold)
        cur?.let { it ->
            Column(Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 18.dp, vertical = 12.dp)) {
                tip?.let { m -> Text(m, color = X.coral, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold) }
                it.who?.let { w -> val r = Books.role(w); Text("${r.e} ${r.n}", color = Color(r.c), style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold) }
                Text(it.t, fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = X.text)
                if (it.zh.isNotBlank() && tools.zh) Text(it.zh, style = MaterialTheme.typography.titleMedium, color = X.text2)
            }
        }
    }
}

@Composable
private fun ShotView(book: String, shot: KbShot, cur: KbItem?, deco: (KbItem) -> Int = { 0 }, onTap: (KbItem) -> Unit) {
    val ctx = LocalContext.current
    val path = "${com.ailearn.xiaomo.content.Shelf.pageDir(book)}/p${shot.p}.webp"
    val bmp by produceState<Bitmap?>(null, path, shot.top, shot.bottom) {
        value = withContext(Dispatchers.IO) { decodeShot(ctx, path, shot.top, shot.bottom) }
    }
    val span = (shot.bottom - shot.top).coerceAtLeast(0.05f)
    val ratio = bmp?.let { it.width.toFloat() / it.height } ?: (0.71f / span)
    Box(Modifier.fillMaxWidth().padding(horizontal = 8.dp).clip(RoundedCornerShape(14.dp)).background(Color.White)
        .border(1.dp, X.line, RoundedCornerShape(14.dp)).aspectRatio(ratio)) {
        bmp?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds) }
            ?: Text("……", Modifier.align(Alignment.Center), color = X.text2)
        val items = shot.items.filter { it.bb.size == 4 }
        Canvas(Modifier.fillMaxSize().pointerInput(shot) {
            detectTapGestures { pos ->
                val x = pos.x / size.width; val y = shot.top + pos.y / size.height * span
                // 点在框里，或者离框很近（孩子的手指比框大）
                val hit = items.minByOrNull { it.dist(x, y) }?.takeIf { it.dist(x, y) < 0.03f }
                hit?.let(onTap)
            }
        }) {
            for (it in items) {
                val l = it.bb[0] * size.width; val r = it.bb[2] * size.width
                val t = (it.bb[1] - shot.top) / span * size.height; val b = (it.bb[3] - shot.top) / span * size.height
                val on = cur === it
                // 遮住 / 点错 / 提示（ui/english/BookTools.kt 的 deco）
                when (deco(it)) {
                    1 -> { drawRoundRect(Color(0xFFFFF3DD), Offset(l - 4, t - 3), Size(r - l + 8, b - t + 6), CornerRadius(8f)); drawRoundRect(Color(0xFFE8C99A), Offset(l - 4, t - 3), Size(r - l + 8, b - t + 6), CornerRadius(8f), style = Stroke(2f)); continue }
                    2 -> drawRoundRect(Color(0x88FF8A65), Offset(l - 4, t - 3), Size(r - l + 8, b - t + 6), CornerRadius(8f))
                    3 -> drawRoundRect(Color(0xFF2FA58A), Offset(l - 6, t - 5), Size(r - l + 12, b - t + 10), CornerRadius(10f), style = Stroke(6f))
                }
                if (on) drawRoundRect(Color(0x66FFC94A), Offset(l - 4, t - 3), Size(r - l + 8, b - t + 6), CornerRadius(8f))
                drawRoundRect(if (on) Color(0xFFFF7A59) else Color(0x333442A8), Offset(l - 4, t - 3), Size(r - l + 8, b - t + 6), CornerRadius(8f),
                    style = Stroke(if (on) 4f else 2f))
            }
        }
    }
    Box(Modifier.height(2.dp))
}

/** 点到框的距离（在框里是 0）。 */
private fun KbItem.dist(x: Float, y: Float): Float {
    val dx = maxOf(bb[0] - x, 0f, x - bb[2]); val dy = maxOf(bb[1] - y, 0f, y - bb[3])
    return dx + dy
}
