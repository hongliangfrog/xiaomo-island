package com.ailearn.xiaomo.ui.english

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ailearn.xiaomo.agent.Speaker
import com.ailearn.xiaomo.content.KbItem
import com.ailearn.xiaomo.content.KbSec
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

/**
 * 点读课本的几种玩法（和网页版 english-book.js 一样）：
 * 🗣 一句一句跟读（读一句，留出时间跟着说）、🎯 听音点一点（只放声音，点出是哪一句）、🙈 遮住文字（看图回忆）、
 * 对话还有 🎬 看动画（气泡一个一个冒出来）和 🎯 听音找气泡（气泡都遮住，听一句找一句）；中文意思可以关掉。
 * KbScreen 只要：顶上放 BookToolbar，画框时问 deco()，点框时先问 onTap()。
 */
class BookTools(private val sp: Speaker, private val scope: CoroutineScope, private val en: Boolean) {
    /** 字幕显示中文意思。 */
    var zh by mutableStateOf(true)
    /** 打开了"遮住文字"的段落。 */
    val covered = mutableStateListOf<Int>()
    /** 看动画、听音找气泡时暂时遮住的气泡。 */
    val hidden = mutableStateListOf<KbItem>()
    /** 正在玩的段落和玩法（echo / tap / watch），没在玩是 -1 / ""。 */
    var sec by mutableIntStateOf(-1)
    var mode by mutableStateOf("")
    /** 听音点一点：要找的那一句、点错的、点错两次后提示的。 */
    var target by mutableStateOf<KbItem?>(null)
    var bad by mutableStateOf<KbItem?>(null)
    var hint by mutableStateOf<KbItem?>(null)
    /** 字幕上的提示（盖过正在读的那一句）。 */
    var msg by mutableStateOf<String?>(null)
    private var job: Job? = null
    private var answer: CompletableDeferred<Unit>? = null
    private var misses = 0

    fun stop() {
        job?.cancel(); job = null; answer = null
        sec = -1; mode = ""; target = null; bad = null; hint = null; msg = null; hidden.clear()
        sp.stop()
    }

    /** 读一句（录音或系统朗读），读完返回用了多少毫秒。 */
    private suspend fun speak(it: KbItem): Long {
        val t0 = System.currentTimeMillis()
        suspendCancellableCoroutine { c ->
            c.invokeOnCancellation { sp.stop() }
            val done = { if (c.isActive) c.resume(Unit) }
            if (!sp.play(it.a, if (en) "en" else "yw", onDone = done)) sp.say(it.t, en = en, onDone = done)
        }
        return System.currentTimeMillis() - t0
    }

    private fun start(si: Int, m: String, body: suspend () -> Unit) {
        stop()
        sec = si; mode = m
        job = scope.launch { body(); if (mode == m && sec == si) { sec = -1; mode = ""; target = null; hint = null } }
    }

    /** 🗣 一句一句跟读：读一句，停下来让孩子跟着说（停的时间是这句读了多久的 1.3 倍）。 */
    fun echo(si: Int, items: List<KbItem>, show: (KbItem?) -> Unit) = start(si, "echo") {
        for (it in items) {
            msg = null
            val ms = speak(it.also(show))
            msg = "🗣 跟着说一遍"
            delay(maxOf(1200L, (ms * 1.3).toLong() + 700))
            msg = null
            delay(250)
        }
        show(null); msg = "👏 跟读完成！"
    }

    /** 🎬 看动画：对话的气泡先都遮住，按顺序一个一个冒出来、读出来。 */
    fun watch(si: Int, lines: List<KbItem>, show: (KbItem?) -> Unit) = start(si, "watch") {
        hidden.addAll(lines)
        for (it in lines) {
            delay(450)
            hidden.remove(it); Sfx.play("pop", 0.3f)
            speak(it.also(show))
            delay(300)
        }
        show(null); msg = "🎬 看完啦！也可以试试“跟读”或“听音找气泡”。"
    }

    /**
     * 🎯 听音点一点 / 听音找气泡：只放声音（字幕不显示），孩子点出是哪一句。点错两次，就把那一句框出来提示。
     * hide=true（对话）时气泡先都遮住，找到一个亮一个。
     */
    fun tapGame(si: Int, pool: List<KbItem>, hide: Boolean, show: (KbItem?) -> Unit) = start(si, "tap") {
        if (hide) hidden.addAll(pool)
        val qs = pool.shuffled().take(6)
        var good = 0
        for ((k, q) in qs.withIndex()) {
            target = q; hint = null; misses = 0
            show(null); msg = "👂 听一听，点出你听到的那一句！（${k + 1} / ${qs.size}）"
            delay(300)
            speak(q)
            val d = CompletableDeferred<Unit>(); answer = d; d.await(); answer = null
            hidden.remove(q); Sfx.play("ding", 0.6f)
            if (misses == 0) good++
            msg = null; target = null; hint = null
            speak(q.also(show))
            delay(250)
        }
        show(null)
        msg = "🎉 一次就点对 $good / ${qs.size}" + if (good * 10 >= qs.size * 8) "，太棒了！" else "，再练一次会更好！"
        if (good * 10 >= qs.size * 8) Sfx.play("win", 0.6f)
    }

    /** 再听一遍要找的那一句。 */
    fun replay() { target?.let { t -> scope.launch { speak(t) } } }

    /** 点到一个框：正在玩"听音点一点"就判对错并返回 true（KbScreen 不再自己读）。 */
    fun onTap(si: Int, it: KbItem): Boolean {
        if (mode != "tap" || sec != si) return false
        val q = target ?: return true
        if (it == q || it.t == q.t) { answer?.complete(Unit); return true }
        if (it.a == null || it.head) return true
        misses++; Sfx.play("buzz", 0.4f)
        bad = it
        scope.launch { delay(450); if (bad == it) bad = null }
        if (misses >= 2) hint = q
        return true
    }

    /** 这个框怎么画：0 普通，1 遮住，2 刚点错，3 提示。cur 是正在读的（遮住的也露出来）。 */
    fun deco(si: Int, it: KbItem, cur: KbItem?): Int = when {
        bad == it -> 2
        hint == it -> 3
        it in hidden -> 1
        si in covered && !it.head && it.a != null && it != cur -> 1
        else -> 0
    }

    /** 能拿来"听音点一点"的句子：有声音、不是说明文字、不重复、不止一个字母。 */
    fun pool(sec: KbSec): List<KbItem> {
        val seen = HashSet<String>()
        return sec.shots.flatMap { it.items }.filter { it.a != null && !it.head && it.t.length > 1 && it.bb.size == 4 && seen.add(it.t) }
    }

    /** 对话的台词（按说话顺序）。 */
    fun lines(sec: KbSec): List<KbItem> = sec.shots.flatMap { it.items }.filter { it.o >= 0 && it.a != null && it.bb.size == 4 }.sortedBy { it.o }
}

@Composable
fun rememberBookTools(en: Boolean): BookTools {
    val a = app()
    val scope = rememberCoroutineScope()
    return remember { BookTools(a.speaker, scope, en) }
}

/**
 * 每一段上面的工具条（横着可以滑）：对话有 看动画 / 跟读 / 听音找气泡；别的有 跟读 / 听音点一点 / 遮住文字；都有 中文 开关。
 * before：开始玩之前先停掉页面自己的连读、原声。
 */
@Composable
fun BookToolbar(t: BookTools, si: Int, sec: KbSec, reads: List<KbItem>, before: () -> Unit, show: (KbItem?) -> Unit, lead: @Composable () -> Unit) {
    val lines = remember(sec) { t.lines(sec) }
    val pool = remember(sec) { t.pool(sec) }
    val busy = t.sec == si && t.mode.isNotEmpty()
    Row(Modifier.padding(top = 6.dp).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        lead()
        if (busy) {
            if (t.mode == "tap") SoftButton("🔊 再听一遍", color = X.coral) { t.replay() }
            SoftButton("⏹ 停") { t.stop() }
        } else {
            if (lines.size >= 2) SoftButton("🎬 看动画") { before(); t.watch(si, lines, show) }
            if (reads.size > 1) SoftButton("🗣 跟读") { before(); t.echo(si, if (lines.size >= 2) lines else reads, show) }
            val tp = if (lines.size >= 3) lines else pool
            if (tp.size >= 3) SoftButton(if (lines.size >= 3) "🎯 听音找气泡" else "🎯 听音点一点") { before(); t.tapGame(si, tp, hide = lines.size >= 3, show = show) }
            if (lines.size < 2 && pool.isNotEmpty()) SoftButton(if (si in t.covered) "🙉 露出文字" else "🙈 遮住文字") {
                if (si in t.covered) t.covered.remove(si) else t.covered.add(si)
            }
        }
        SoftButton(if (t.zh) "中文：开" else "中文：关") { t.zh = !t.zh }
    }
}
