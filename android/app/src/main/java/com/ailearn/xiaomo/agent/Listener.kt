package com.ailearn.xiaomo.agent

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.speech.RecognitionListener
import android.speech.RecognitionService
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer

/**
 * 系统语音识别（要在主线程调用）。手机里没有识别服务时 available=false，界面改用打字和快捷回复。
 * 只把识别出的文字交给 App，录音本身不保存。
 *
 * 国内手机上，系统默认的识别服务常常是要连国外服务器的那个，用不了。
 * 所以默认的服务报网络、服务器、语言不支持这类错误时，换手机里的下一个识别服务（比如手机厂商自带的）再试，
 * 试成功的那个记下来，下次直接用。
 */
class Listener(private val ctx: Context) {
    val available: Boolean get() = SpeechRecognizer.isRecognitionAvailable(ctx)
    private var sr: SpeechRecognizer? = null
    private val main = Handler(Looper.getMainLooper())
    private var good = 0
    private var token = 0   // 每次开始或停止都加一；旧的识别器晚到的回调直接丢掉

    /** null 表示系统默认的服务；后面是手机里其他的识别服务，谷歌的排最后。 */
    private val services: List<ComponentName?> by lazy {
        val def = runCatching { Settings.Secure.getString(ctx.contentResolver, "voice_recognition_service") }.getOrNull()
            ?.let { ComponentName.unflattenFromString(it) }
        val found = runCatching {
            ctx.packageManager.queryIntentServices(Intent(RecognitionService.SERVICE_INTERFACE), 0)
                .map { ComponentName(it.serviceInfo.packageName, it.serviceInfo.name) }
        }.getOrDefault(emptyList())
        listOf<ComponentName?>(null) + found.filter { it != def }.sortedBy { if (it.packageName.startsWith("com.google")) 1 else 0 }
    }

    // 1 网络超时 2 网络 4 服务器 5 客户端 10 请求太多 11 服务断开 12 语言不支持 13 语言包没下载
    private val switchable = setOf(1, 2, 4, 5, 10, 11, 12, 13)

    fun start(onPartial: (String) -> Unit, onFinal: (String) -> Unit, onError: (String) -> Unit, lang: String = "zh-CN") =
        startAt(good.coerceIn(0, services.lastIndex), lang, onPartial, onFinal, onError)

    private fun startAt(i: Int, lang: String, onPartial: (String) -> Unit, onFinal: (String) -> Unit, onError: (String) -> Unit) {
        stop()
        val my = token
        fun next(): Boolean {
            if (i + 1 >= services.size) return false
            main.post { if (my == token) startAt(i + 1, lang, onPartial, onFinal, onError) }
            return true
        }
        val comp = services.getOrNull(i)
        val r = runCatching {
            if (comp == null) SpeechRecognizer.createSpeechRecognizer(ctx) else SpeechRecognizer.createSpeechRecognizer(ctx, comp)
        }.getOrNull()
        if (r == null) { if (!next()) onError("这台手机没有语音识别服务，可以打字告诉小墨。"); return }
        sr = r
        r.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {}
            override fun onBeginningOfSpeech() { if (my == token) good = i }
            override fun onRmsChanged(rmsdB: Float) {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
            override fun onPartialResults(b: Bundle?) { if (my != token) return; good = i; first(b)?.let(onPartial) }
            override fun onResults(b: Bundle?) {
                if (my != token) return
                good = i
                val t = first(b)
                if (t.isNullOrBlank()) onError("没听清，再说一遍好吗？") else onFinal(t)
            }
            override fun onError(code: Int) {
                if (my != token) return
                if (code in switchable && next()) return
                onError(
                    when (code) {
                        SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "没听清，再说一遍好吗？"
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "需要打开麦克风权限，小墨才能听见你。"
                        SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "语音识别要联网，网络好像不太好。"
                        else -> "语音识别出了点问题（$code），可以打字告诉小墨。"
                    }
                )
            }
        })
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
        runCatching { r.startListening(intent) }.onFailure { if (!next()) onError("语音识别启动不了，可以打字告诉小墨。") }
    }

    private fun first(b: Bundle?): String? = b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()

    fun stop() {
        token++
        main.removeCallbacksAndMessages(null)
        sr?.run { runCatching { cancel() }; destroy() }
        sr = null
    }
}
