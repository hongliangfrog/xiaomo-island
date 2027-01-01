package com.ailearn.xiaomo.agent

import com.ailearn.xiaomo.XiaomoApp
import com.ailearn.xiaomo.data.LlmConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/** 一段和小墨的对话。tag 区分自由聊天（chat）和讲给小墨听（teach），家长区按 tag 分开看。 */
class ChatSession(
    private val app: XiaomoApp,
    private val scope: CoroutineScope,
    private val tag: String,
    private val system: () -> String,
    /** 没连大模型时的固定回复（参数是孩子已经说了几句）；为空就提示家长去设置。 */
    private val offline: ((Int) -> String)? = null,
) {
    data class Line(val fromKid: Boolean, val text: String, val pending: Boolean = false)

    private val _lines = MutableStateFlow<List<Line>>(emptyList())
    val lines: StateFlow<List<Line>> = _lines.asStateFlow()
    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()
    private var job: Job? = null
    private var tipped = false

    /** 孩子说了几句（用于"讲给小墨听"的完成条件）。 */
    val kidTurns: Int get() = _lines.value.count { it.fromKid }

    fun opener(text: String) {
        if (_lines.value.isNotEmpty()) return
        _lines.value = listOf(Line(false, text))
        app.speaker.say(text)
    }

    private fun xiaomoSays(text: String) {
        _lines.value = _lines.value + Line(false, text)
        app.events.append("chat", mapOf("tag" to tag, "from" to "xiaomo", "text" to text))
        app.speaker.say(text)
    }

    fun cancel() {
        job?.cancel()
        _busy.value = false
        _lines.value = _lines.value.filterNot { it.pending && it.text.isBlank() }.map { it.copy(pending = false) }
    }

    fun send(raw: String, cfg: LlmConfig) {
        if (_busy.value || raw.isBlank()) return
        val chk = Safety.checkInput(raw)
        _lines.value = _lines.value + Line(true, chk.text)
        app.events.append("chat", mapOf("tag" to tag, "from" to "kid", "text" to chk.text, "redacted" to chk.redacted))
        if (chk.concern) {
            app.events.append("concern", mapOf("tag" to tag, "text" to chk.text))
            xiaomoSays(Safety.CONCERN_REPLY)
            return
        }
        if (!cfg.ready) {
            xiaomoSays(offline?.invoke(kidTurns) ?: "小墨的大脑还没连上。请爸爸妈妈在家长区填好 AI 设置，我就能和你聊天啦。")
            return
        }
        val msgs = toMessages(_lines.value)
        _busy.value = true
        _lines.value = _lines.value + Line(false, "", pending = true)
        job = scope.launch {
            val sb = StringBuilder()
            var error: String? = null
            app.llm.stream(cfg, system(), msgs).collect { ev ->
                when (ev) {
                    is LlmClient.Event.Delta -> { sb.append(ev.text); replaceLast(Line(false, sb.toString(), pending = true)) }
                    is LlmClient.Event.Error -> error = ev.message
                    is LlmClient.Event.Done -> Unit
                }
            }
            // 连不上大模型时，孩子听到的是一句温和的话（有备用的话就接着用备用的话），技术原因记下来给家长看
            if (error != null && sb.isBlank()) app.events.append("llm_error", mapOf("tag" to tag, "msg" to error))
            val final = when {
                error != null && sb.isBlank() -> (offline?.invoke(kidTurns)?.let { "$it " } ?: "") + "（小墨的大脑暂时连不上，请爸爸妈妈到家长区看一看。）"
                sb.isBlank() -> "嗯……小墨一时没想好，你能换个说法再问我一次吗？"
                else -> Safety.cleanOutput(sb.toString())
            }
            val withTip = if (chk.redacted && !tipped) { tipped = true; "$final ${Safety.PRIVACY_TIP}" } else final
            replaceLast(Line(false, withTip))
            _busy.value = false
            app.events.append("chat", mapOf("tag" to tag, "from" to "xiaomo", "text" to withTip, "error" to (error != null)))
            app.speaker.say(withTip)
        }
    }

    private fun replaceLast(l: Line) {
        val cur = _lines.value
        _lines.value = if (cur.isEmpty()) listOf(l) else cur.dropLast(1) + l
    }

    /** 转成接口要的格式：第一条必须是孩子说的；小墨的开场白并进第一条里；同一方连续的话合并。 */
    private fun toMessages(all: List<Line>): List<LlmClient.Msg> {
        val lines = all.filter { !it.pending && it.text.isNotBlank() }.takeLast(14)
        val out = mutableListOf<LlmClient.Msg>()
        var lead = ""
        for (l in lines) {
            val role = if (l.fromKid) "user" else "assistant"
            if (out.isEmpty() && role == "assistant") { lead += "（小墨刚才说：${l.text}）\n"; continue }
            val text = if (out.isEmpty()) lead + l.text else l.text
            if (out.isNotEmpty() && out.last().role == role) out[out.lastIndex] = LlmClient.Msg(role, out.last().text + "\n" + text)
            else out += LlmClient.Msg(role, text)
        }
        return out
    }
}
