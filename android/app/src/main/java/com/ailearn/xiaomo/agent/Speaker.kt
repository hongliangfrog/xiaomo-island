package com.ailearn.xiaomo.agent

import android.content.Context
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Locale

/**
 * 声音：课本里录好的音频（assets/audio/<科目>/<key>.mp3）优先，没有就用系统朗读。
 * speaking 驱动小墨的嘴巴动画。手机没有中文或英文语音包时，对应的 ready 一直是 false。
 */
class Speaker(private val ctx: Context) {
    private val _speaking = MutableStateFlow(false)
    val speaking: StateFlow<Boolean> = _speaking.asStateFlow()
    private val _ready = MutableStateFlow(false)
    val ready: StateFlow<Boolean> = _ready.asStateFlow()
    var enReady = false
        private set
    var enabled = true

    private var tts: TextToSpeech? = null
    private var player: MediaPlayer? = null
    private val main = Handler(Looper.getMainLooper())
    private var ticker: Runnable? = null
    /** 读完以后要做的事（按朗读编号）。被打断的朗读不会回调，所以打断时一起清掉。 */
    private val after = java.util.concurrent.ConcurrentHashMap<String, Runnable>()

    init {
        tts = TextToSpeech(ctx.applicationContext) { status ->
            val t = tts ?: return@TextToSpeech
            if (status != TextToSpeech.SUCCESS) return@TextToSpeech
            enReady = t.isLanguageAvailable(Locale.US) >= TextToSpeech.LANG_AVAILABLE
            val r = t.setLanguage(Locale.SIMPLIFIED_CHINESE)
            if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) return@TextToSpeech
            t.setSpeechRate(0.95f)
            t.setPitch(1.12f)
            t.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(id: String?) { _speaking.value = true }
                override fun onDone(id: String?) { _speaking.value = false; id?.let { after.remove(it) }?.let { main.post(it) } }
                @Deprecated("Deprecated in Java")
                override fun onError(id: String?) { _speaking.value = false; id?.let { after.remove(it) }?.let { main.post(it) } }
            })
            _ready.value = true
        }
    }

    /**
     * 朗读文字。en=true 用英文语音，语速放慢一点。
     * onDone：读完再做的事（比如接着放正确读音）；读不了（关了声音、没有语音包）就马上做。
     */
    fun say(text: String, en: Boolean = false, flush: Boolean = true, keepSeq: Boolean = false, onDone: (() -> Unit)? = null) {
        val t = tts
        val clean = text.replace(Regex("[*#`_>|~]"), "").replace(Regex("[\\x{1F000}-\\x{1FAFF}\\x{2600}-\\x{27BF}]"), "").trim()
        if (!keepSeq) seq++
        if (!enabled || t == null || (!_ready.value && !(en && enReady)) || clean.isEmpty()) { onDone?.invoke(); return }
        stopPlayer()
        if (flush) after.clear()
        t.setLanguage(if (en) Locale.US else Locale.SIMPLIFIED_CHINESE)
        t.setSpeechRate(if (en) 0.8f else 0.95f)
        val id = "x" + System.nanoTime()
        if (onDone != null) after[id] = Runnable(onDone)
        t.speak(clean, if (flush) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD, null, id)
    }

    /** 旁白序号：stop() 或开始新的一串旁白时加一，旧的那一串就不再往下读。 */
    private var seq = 0

    /**
     * 一句一句读旁白：每句有预录的声音（assets/audio/<sub>/<key>.mp3）就放声音，没有就用系统朗读这句；全部读完再 onDone。
     * 中途调用 stop() 或别的 sayParts，这一串就停下，不再回调。
     */
    fun sayParts(parts: List<Pair<String, String?>>, sub: String = "xm", onDone: (() -> Unit)? = null) {
        val gen = ++seq
        fun step(i: Int) {
            if (gen != seq) return
            if (i >= parts.size) { onDone?.invoke(); return }
            val (t, k) = parts[i]
            if (!play(k, sub, onDone = { step(i + 1) }, keepSeq = true)) say(t, flush = true, keepSeq = true) { step(i + 1) }
        }
        step(0)
    }

    /**
     * 播放录好的音频。onPos 每 60 毫秒报一次播放位置（用来逐词高亮，报的是音频里的时间，变速后也对得上）。
     * speed：语速（0.8 慢、1 正常、1.2 快）。找不到文件返回 false。
     */
    fun play(key: String?, sub: String = "yw", onPos: ((Int) -> Unit)? = null, onDone: (() -> Unit)? = null,
             speed: Float = 1f, keepSeq: Boolean = false): Boolean {
        if (key == null || !enabled) return false
        val fd = com.ailearn.xiaomo.content.Shelf.roots().firstNotNullOfOrNull { r -> runCatching { ctx.assets.openFd("${r}audio/$sub/$key.mp3") }.getOrNull() } ?: return false
        if (!keepSeq) seq++
        after.clear()
        tts?.stop()
        stopPlayer()
        val mp = MediaPlayer()
        return runCatching {
            mp.setDataSource(fd.fileDescriptor, fd.startOffset, fd.length)
            fd.close()
            mp.setOnCompletionListener { stopPlayer(); onDone?.invoke() }
            mp.prepare()
            mp.start()
            if (speed != 1f) runCatching { mp.playbackParams = mp.playbackParams.setSpeed(speed) }
            player = mp
            _speaking.value = true
            if (onPos != null) {
                val r = object : Runnable {
                    override fun run() {
                        val p = player ?: return
                        runCatching { onPos(p.currentPosition) }
                        main.postDelayed(this, 60)
                    }
                }
                ticker = r
                main.post(r)
            }
            true
        }.getOrElse { mp.release(); false }
    }

    /**
     * 只放录音里的一段（fromMs～toMs，toMs ≤ 0 表示放到结尾）：课文朗读里正好读到某一句的那一段。
     * 找不到文件返回 false。
     */
    fun playSpan(key: String?, fromMs: Int, toMs: Int, sub: String = "yw", onDone: (() -> Unit)? = null): Boolean {
        if (key == null || !enabled) return false
        val fd = com.ailearn.xiaomo.content.Shelf.roots().firstNotNullOfOrNull { r -> runCatching { ctx.assets.openFd("${r}audio/$sub/$key.mp3") }.getOrNull() } ?: return false
        seq++
        after.clear()
        tts?.stop()
        stopPlayer()
        val mp = MediaPlayer()
        return runCatching {
            mp.setDataSource(fd.fileDescriptor, fd.startOffset, fd.length)
            fd.close()
            mp.setOnCompletionListener { stopPlayer(); onDone?.invoke() }
            mp.prepare()
            if (fromMs > 0) mp.seekTo(fromMs)
            mp.start()
            player = mp
            _speaking.value = true
            if (toMs > 0) {
                val r = object : Runnable {
                    override fun run() {
                        val p = player ?: return
                        if (p !== mp) return
                        if ((runCatching { p.currentPosition }.getOrDefault(0)) >= toMs) { stopPlayer(); onDone?.invoke(); return }
                        main.postDelayed(this, 40)
                    }
                }
                ticker = r
                main.post(r)
            }
            true
        }.getOrElse { mp.release(); false }
    }

    /** 有录音就放录音，没有就朗读文字。 */
    fun speak(text: String, key: String? = null, sub: String = "yw", en: Boolean = false) {
        if (!play(key, sub)) say(text, en)
    }

    private fun stopPlayer() {
        ticker?.let { main.removeCallbacks(it) }
        ticker = null
        player?.run { runCatching { stop() }; release() }
        player = null
        _speaking.value = false
    }

    fun stop() {
        seq++
        after.clear()
        tts?.stop()
        stopPlayer()
    }
}
