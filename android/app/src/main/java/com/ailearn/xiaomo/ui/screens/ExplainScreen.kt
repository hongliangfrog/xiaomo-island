package com.ailearn.xiaomo.ui.screens

import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.graphics.drawable.AnimatedImageDrawable
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import android.widget.ImageView
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.AskMode
import com.ailearn.xiaomo.agent.Speaker
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.ExAsk
import com.ailearn.xiaomo.content.Explain
import com.ailearn.xiaomo.content.KbSec
import com.ailearn.xiaomo.content.KbShot
import com.ailearn.xiaomo.content.VPart
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.FullOverlay
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.Xiaomo
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.Confetti
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlin.coroutines.resume

/** 讲解画面的底色，和网页版的讲题舞台一样，动图边缘看不出接缝。 */
private val STAGE = Color(0xFFFFFDF7)

private fun List<VPart>.pairs(text: String) = ifEmpty { listOf(VPart(text, null)) }.map { it.t to it.a }

/** 一串旁白读完再往下走；被取消（换步、暂停、离开）就马上停声音。读不出声音时按字数留出看字的时间。 */
private suspend fun narrate(sp: Speaker, parts: List<VPart>, text: String) {
    if (text.isBlank() && parts.isEmpty()) return
    val t0 = System.currentTimeMillis()
    suspendCancellableCoroutine { c ->
        c.invokeOnCancellation { sp.stop() }
        sp.sayParts(parts.pairs(text)) { if (c.isActive) c.resume(Unit) }
    }
    val used = System.currentTimeMillis() - t0
    if (used < 400) delay(minOf(9000L, 1200L + text.count { !it.isWhitespace() } * 210L) - used)
}

private enum class ExPhase { PLAY, ASK, END }

/**
 * 小墨讲题：网页版的课本例题动画讲解（tools/android_explain.py 逐帧录下来的动图 + 网页预录的小墨声音）。
 * 和网页一样：先看课本原题，再一步一步讲；一步讲完自动接下一步；中途停下来"猜一猜"；
 * 讲完"你来试一试"（接这个知识点的练习）、"说说你是怎么想的"（和小墨聊）。可以暂停、上一步、下一步、从头再看。
 * onFinished(星星)：讲到最后时调用一次（猜一猜第一次就对 3 颗，错一次 2 颗，更多 1 颗）。
 * fromQuiz：做题时点进来的（盖在练习页上），看完只有"回去接着做题"。
 */
@Composable
fun ExplainScreen(e: Explain, onFinished: (Int) -> Unit, onDone: () -> Unit, onBack: () -> Unit, onTry: (() -> Unit)?, fromQuiz: Boolean = false) {
    // 讲解里点"📕 第几页"：课本那一页盖在上面，关掉回到讲解
    var page by remember { mutableStateOf(false) }
    Box(Modifier.fillMaxSize()) {
        ExplainBody(e, page, onFinished, onDone, onBack, onTry, fromQuiz) { page = true }
        if (page) FullOverlay(onClose = { page = false }) {
            KbScreen("课本第 ${e.page} 页", "sx", remember(e) {
                listOf(KbSec("sx-p${e.page}", "book", "数学三年级上册", "课本第 ${e.page} 页 · ${e.label}", null, listOf(KbShot(e.page, 0f, 1f, emptyList()))))
            }, onDone = { page = false }, onBack = { page = false })
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ExplainBody(e: Explain, covered: Boolean, onFinished: (Int) -> Unit, onDone: () -> Unit, onBack: () -> Unit, onTry: (() -> Unit)?,
                        fromQuiz: Boolean, onBook: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    val speaking by a.speaker.speaking.collectAsStateWithLifecycle()
    var k by remember { mutableIntStateOf(0) }
    var phase by remember { mutableStateOf(ExPhase.PLAY) }
    var paused by remember { mutableStateOf(false) }
    var cap by remember { mutableStateOf(e.steps.firstOrNull()?.say.orEmpty()) }
    var img by remember { mutableStateOf(e.steps.firstOrNull()?.img) }
    var replay by remember { mutableIntStateOf(0) }
    var ask by remember { mutableStateOf<ExAsk?>(null) }
    val wrong = remember { mutableStateListOf<Int>() }
    var revealed by remember { mutableStateOf(false) }
    var answer by remember { mutableStateOf<CompletableDeferred<Int>?>(null) }
    var job by remember { mutableStateOf<Job?>(null) }
    var self by remember { mutableStateOf(false) }
    var party by remember { mutableIntStateOf(0) }
    var misses by remember { mutableIntStateOf(0) }   // 猜一猜一共错了几次（第一次没猜对算一次）
    var finished by remember { mutableStateOf(false) }
    val kp = remember(e) { Books.kpOf(e) }
    val skillName = remember(e) { kp?.sk?.firstNotNullOfOrNull { MathCurriculum.skill(it) }?.name }
    val asks = remember(e) { e.steps.count { it.ask != null } }

    val facts = remember(e) {
        "数学三年级上册（人教版 2024）课本第 ${e.page} 页${e.label}：${e.q}\n" +
            (kp?.let { "知识点：${it.t}。${it.d}\n" } ?: "") +
            "小墨的动画讲解，一步一步是：" + e.steps.joinToString(" ") { it.say } + "\n要点：${e.why}"
    }
    // 课本页盖在上面时，问小墨的内容交给课本页
    if (!covered) ProvideAsk(remember(self) {
        if (self) AskCtx("说说你是怎么想的", facts + "\n孩子刚看完这个讲解，现在用自己的话讲道理。请判断孩子说的道理对不对，具体地夸一个点，再补充或纠正一点。",
            "用你自己的话，把“${e.title}”讲给小墨听：${e.self.ifBlank { "为什么要这样做？" }}", listOf("我来说说我的想法", "我还有一点不懂"), AskMode.DONE,
            offline = listOf("讲得好！${e.why}", "再把关键的那一步讲给爸爸妈妈听，看看他们能不能听懂。"))
        else AskCtx("小墨讲题：${e.title}", facts, "这道题哪一步没看懂？告诉我，我换个说法讲。",
            listOf("为什么要这样做？", "再讲一遍最关键的那一步", "换个数给我出一道", "生活里哪里用得到？"), AskMode.LEARN,
            offline = listOfNotNull(e.why.ifBlank { null }, "回到没看懂的那一步，点“⏮”再看一遍，边看边说出每一步在做什么。"))
    })
    // "说说你是怎么想的"：先换好问小墨的内容再打开对话框；对话框关了就换回来
    LaunchedEffect(self) { if (self) a.askOpen.value = true }
    LaunchedEffect(a.askOpen.value) { if (!a.askOpen.value) self = false }

    fun stopAll() { job?.cancel(); job = null; answer = null; a.speaker.stop() }

    suspend fun playAsk(q: ExAsk) {
        ask = q; wrong.clear(); revealed = false
        phase = ExPhase.ASK
        cap = q.q
        val d = CompletableDeferred<Int>()
        answer = d
        a.speaker.sayParts(q.qv.pairs(q.q))
        val ok = d.await() == 0
        if (!ok) misses++
        revealed = true
        cap = if (ok) q.ok else q.no
        narrate(a.speaker, if (ok) q.okv else q.nov, cap)
        q.after?.let { img = it; replay++; delay(q.afterMs + 150L) }
        phase = ExPhase.PLAY
    }

    fun finish() {
        phase = ExPhase.END; ask = null
        cap = when { fromQuiz -> "讲完啦！回去再试一试那道题吧。"; onTry != null -> "讲完啦！现在你来试一试，好吗？"; else -> "讲完啦！你能用自己的话说一说吗？" }
        party++
        if (!finished) {
            finished = true
            onFinished(if (asks == 0) 3 else when (misses) { 0 -> 3; 1 -> 2; else -> 1 })
            a.events.append("explain_done", mapOf("id" to e.id, "miss" to misses))
        }
        job = scope.launch {
            if (e.why.isNotBlank()) narrate(a.speaker, e.whyv, e.why)
            narrate(a.speaker, emptyList(), cap)
        }
    }

    fun go(from: Int) {
        stopAll()
        paused = false
        if (from >= e.steps.size) { finish(); return }
        phase = ExPhase.PLAY; ask = null
        job = scope.launch {
            for (i in from until e.steps.size) {
                val st = e.steps[i]
                k = i; cap = st.say; img = st.img; replay++
                coroutineScope {
                    val anim = launch { delay(st.ms + 150L) }
                    narrate(a.speaker, st.v, st.say)
                    anim.join()
                }
                st.ask?.let { playAsk(it) }
                delay(450)
            }
            finish()
        }
    }

    fun tap(i: Int) {
        val q = ask ?: return
        val d = answer ?: return
        if (revealed || i in wrong) return
        if (i == q.ai) { Sfx.play("ding"); d.complete(if (wrong.isEmpty()) 0 else 1); return }
        Sfx.play("buzz"); wrong += i
        if (wrong.size >= 2 || q.opts.size <= 2) d.complete(1)
        else { cap = q.hint.ifBlank { "再想想？" }; a.speaker.sayParts(q.hintv.pairs(cap)) }
    }

    LaunchedEffect(e.id) { a.events.append("explain", mapOf("id" to e.id)); go(0) }
    DisposableEffect(Unit) { onDispose { job?.cancel(); a.speaker.stop() } }

    Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(horizontal = 14.dp)) {
        TopBar("🎬 小墨讲题", onBack = { stopAll(); onBack() })
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(e.title, style = MaterialTheme.typography.headlineSmall, color = X.text)
                Text("${e.label} · " + (kp?.t ?: "数学三年级上册"), style = MaterialTheme.typography.bodyMedium, color = X.text2)
            }
            Text("📕 第 ${e.page} 页", Modifier.press { stopAll(); paused = true; onBook() }.background(Color.White, RoundedCornerShape(50))
                .border(1.5.dp, X.line, RoundedCornerShape(50)).padding(horizontal = 12.dp, vertical = 8.dp), color = X.ink, fontSize = 15.sp)
        }
        // 舞台：网页版讲题动画逐帧录下来的动图
        Box(Modifier.fillMaxWidth().padding(top = 10.dp).clip(RoundedCornerShape(18.dp)).background(STAGE)
            .border(1.dp, X.line, RoundedCornerShape(18.dp)).aspectRatio(16f / 9f)) {
            img?.let { AnimImage("${com.ailearn.xiaomo.content.Books.exDir}/${e.id}/$it", replay, Modifier.fillMaxSize()) }
            if (phase == ExPhase.END) Confetti(Modifier.fillMaxSize(), key = party)
        }
        // 旁白：点一下再听一遍
        Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.Top) {
            Xiaomo(size = 52.dp, mood = when (phase) { ExPhase.END -> Mood.CHEER; ExPhase.ASK -> Mood.THINK; else -> Mood.HAPPY }, speaking = speaking)
            Text(cap, Modifier.weight(1f).padding(start = 8.dp).background(Color.White, RoundedCornerShape(18.dp, 18.dp, 18.dp, 6.dp))
                .press {
                    val st = e.steps.getOrNull(k)
                    val q = ask
                    when {
                        phase == ExPhase.ASK && q != null && cap == q.q -> a.speaker.sayParts(q.qv.pairs(q.q))
                        phase == ExPhase.PLAY && st != null && cap == st.say -> a.speaker.sayParts(st.v.pairs(st.say))
                        else -> a.speaker.say(cap)
                    }
                }.padding(horizontal = 14.dp, vertical = 10.dp),
                fontFamily = Kai, fontSize = 20.sp, lineHeight = 29.sp, color = X.text)
        }
        // 猜一猜
        AnimatedVisibility(phase == ExPhase.ASK && ask != null) {
            val q = ask
            if (q != null) Column(Modifier.fillMaxWidth().padding(top = 10.dp).background(X.sunBg, RoundedCornerShape(20.dp)).padding(12.dp)) {
                Text("🤔 猜一猜，再往下讲", style = MaterialTheme.typography.titleMedium, color = X.notYet)
                FlowRow(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    q.opts.forEachIndexed { i, o ->
                        val right = revealed && i == q.ai
                        val bad = i in wrong
                        val bg = when { right -> X.mintBg; bad -> X.peach; else -> Color.White }
                        val bd = when { right -> X.mint; bad -> X.notYet; else -> X.ink.copy(alpha = .3f) }
                        Box(Modifier.heightIn(min = 56.dp).press(enabled = !revealed && !bad) { tap(i) }.background(bg, RoundedCornerShape(16.dp))
                            .border(2.dp, bd, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp, vertical = 8.dp), contentAlignment = Alignment.Center) {
                            if (o.img != null) AssetPic("${com.ailearn.xiaomo.content.Books.exDir}/${e.id}/${o.img}", Modifier.height(72.dp))
                            else Text(o.t, fontSize = 21.sp, fontWeight = FontWeight.SemiBold, color = X.text, textAlign = TextAlign.Center)
                        }
                    }
                }
            }
        }
        if (phase == ExPhase.END) {
            // 讲完了
            Column(Modifier.fillMaxWidth().padding(top = 12.dp).background(Color.White, RoundedCornerShape(22.dp)).padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("🎉 讲完啦！", style = MaterialTheme.typography.titleLarge, color = X.ink)
                if (e.why.isNotBlank()) Text("💡 ${e.why}", Modifier.press { a.speaker.sayParts(e.whyv.pairs(e.why)) },
                    style = MaterialTheme.typography.bodyLarge, color = X.text)
                if (fromQuiz) BigButton("回去接着做题 →", Modifier.fillMaxWidth(), color = X.mint) { stopAll(); onDone() }
                else {
                    if (onTry != null) BigButton("✍️ 你来试一试" + (skillName?.let { "：$it" } ?: ""), Modifier.fillMaxWidth(), color = X.coral) { stopAll(); onTry() }
                    SoftButton("🗣 说说你是怎么想的", Modifier.fillMaxWidth()) { stopAll(); self = true }
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        SoftButton("🔁 再看一遍", Modifier.weight(1f)) { go(0) }
                        BigButton("完成 ✓", Modifier.weight(1f), color = X.mint, height = 52.dp) { stopAll(); onDone() }
                    }
                }
                if (fromQuiz) SoftButton("🔁 再看一遍", Modifier.fillMaxWidth()) { go(0) }
            }
            Box(Modifier.size(20.dp))
        } else {
            // 控制条：上一步、暂停/继续、下一步、进度点
            Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                SoftButton("⏮ 上一步", Modifier.weight(1.2f), enabled = k > 0) { go(k - 1) }
                SoftButton(if (paused) "▶ 继续" else "⏸ 暂停", Modifier.weight(1f)) { if (paused) go(k) else { stopAll(); paused = true } }
                SoftButton("下一步 ⏭", Modifier.weight(1.2f)) { go(k + 1) }
            }
            Row(Modifier.fillMaxWidth().padding(vertical = 12.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                e.steps.indices.forEach { i ->
                    val c = when { i == k -> X.ink; i < k -> X.mint; else -> X.line }
                    Box(Modifier.press { go(i) }.padding(horizontal = 3.dp, vertical = 8.dp).width(if (i == k) 24.dp else 13.dp).height(13.dp)
                        .background(c, RoundedCornerShape(7.dp)))
                }
            }
            Text("一步讲完会自动往下讲。没看懂就点“⏮ 上一步”再看一遍，或者点右上角的小墨问一问。", style = MaterialTheme.typography.bodyMedium, color = X.text2,
                modifier = Modifier.padding(bottom = 16.dp))
        }
    }
}

/**
 * assets 里的 WebP 动图：放一遍，停在最后一帧。replay 变了就从头再放。
 * Android 9 以下没有 AnimatedImageDrawable，只显示静态图（荣耀 Magic6 是 Android 16）。
 */
@Composable
fun AnimImage(path: String, replay: Int, modifier: Modifier = Modifier) {
    val ctx = LocalContext.current
    var d by remember { mutableStateOf<Drawable?>(null) }
    LaunchedEffect(path, replay) {
        d = withContext(Dispatchers.IO) {
            runCatching {
                if (Build.VERSION.SDK_INT >= 28) ImageDecoder.decodeDrawable(ImageDecoder.createSource(ctx.assets, path))
                else BitmapDrawable(ctx.resources, ctx.assets.open(path).use { BitmapFactory.decodeStream(it) })
            }.getOrNull()
        }
    }
    DisposableEffect(Unit) { onDispose { if (Build.VERSION.SDK_INT >= 28) (d as? AnimatedImageDrawable)?.stop() } }
    AndroidView(factory = { c -> ImageView(c).apply { scaleType = ImageView.ScaleType.FIT_CENTER } }, modifier = modifier, update = { iv ->
        val dr = d
        if (iv.drawable !== dr) {
            if (Build.VERSION.SDK_INT >= 28) (iv.drawable as? AnimatedImageDrawable)?.stop()
            iv.setImageDrawable(dr)
            if (Build.VERSION.SDK_INT >= 28) (dr as? AnimatedImageDrawable)?.let { it.repeatCount = 0; it.start() }
        }
    })
}

/** assets 里的一张静态图（讲解里的图片选项）。 */
@Composable
private fun AssetPic(path: String, modifier: Modifier) {
    val ctx = LocalContext.current
    val bmp = remember(path) { runCatching { ctx.assets.open(path).use { BitmapFactory.decodeStream(it) } }.getOrNull() }
    if (bmp != null) Image(bmp.asImageBitmap(), null, modifier, contentScale = ContentScale.Fit)
}
