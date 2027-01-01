package com.ailearn.xiaomo.ui.english

import android.content.Context
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.os.Build
import androidx.compose.runtime.mutableStateMapOf
import com.ailearn.xiaomo.agent.Speaker
import com.ailearn.xiaomo.content.EnLine
import kotlinx.coroutines.suspendCancellableCoroutine
import java.io.File
import kotlin.coroutines.resume

/**
 * 录音配音（网页版角色扮演的"🎙 录音配音""▶ 听我的配音"）：轮到孩子的那几句录下来，
 * 演完以后连起来放：别的角色放课本录音，孩子的角色放他自己的声音，像一部小电影。
 * 录音只存在 App 的缓存目录里（cacheDir/dub），离开页面就删掉，不上传。
 */
class Dubber(private val ctx: Context) {
    private val dir = File(ctx.cacheDir, "dub").apply { mkdirs() }
    private var rec: MediaRecorder? = null
    private var cur = -1
    /** 第几句 → 录音文件。 */
    val files = mutableStateMapOf<Int, File>()
    val recording: Boolean get() = rec != null

    fun start(k: Int): Boolean {
        stop()
        val f = File(dir, "line_$k.m4a")
        val r = if (Build.VERSION.SDK_INT >= 31) MediaRecorder(ctx) else @Suppress("DEPRECATION") MediaRecorder()
        return runCatching {
            r.setAudioSource(MediaRecorder.AudioSource.MIC)
            r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            r.setAudioSamplingRate(44100)
            r.setAudioEncodingBitRate(64000)
            r.setOutputFile(f.absolutePath)
            r.prepare(); r.start()
            rec = r; cur = k
            true
        }.getOrElse { r.release(); false }
    }

    /** 停止录音；录到了（不是一按就停）才记下来。 */
    fun stop() {
        val r = rec ?: return
        rec = null
        val ok = runCatching { r.stop(); true }.getOrDefault(false)
        r.release()
        val f = File(dir, "line_$cur.m4a")
        if (ok && f.length() > 1500) files[cur] = f else f.delete()
        cur = -1
    }

    fun clear() { stop(); files.clear(); dir.listFiles()?.forEach { it.delete() } }

    /** 放一个录音，放完才返回。 */
    private suspend fun playFile(f: File) = suspendCancellableCoroutine { c ->
        val mp = MediaPlayer()
        c.invokeOnCancellation { runCatching { mp.stop() }; mp.release() }
        runCatching {
            mp.setDataSource(f.absolutePath)
            mp.setOnCompletionListener { mp.release(); if (c.isActive) c.resume(Unit) }
            mp.prepare(); mp.start()
        }.onFailure { mp.release(); if (c.isActive) c.resume(Unit) }
    }

    /** 连起来放：onLine(第几句) 用来高亮正在说的那一句。 */
    suspend fun playMovie(lines: List<EnLine>, me: String?, sp: Speaker, onLine: (Int) -> Unit) {
        for ((k, l) in lines.withIndex()) {
            onLine(k)
            val f = files[k]
            if (l.who == me && f != null) playFile(f)
            else suspendCancellableCoroutine { c ->
                c.invokeOnCancellation { sp.stop() }
                val done = { if (c.isActive) c.resume(Unit) }
                if (!sp.play(l.a, "en", onDone = done)) sp.say(l.en, en = true, onDone = done)
            }
            kotlinx.coroutines.delay(250)
        }
        onLine(-1)
    }
}
