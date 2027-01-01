package com.ailearn.xiaomo.agent

import com.ailearn.xiaomo.data.LlmConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.launch
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit

/**
 * Anthropic Messages 兼容接口的流式客户端（百炼按量付费、Token Plan 都是这个格式）。
 * POST {baseUrl}/v1/messages，stream=true，按 SSE 读 content_block_delta。
 */
class LlmClient {
    data class Msg(val role: String, val text: String)

    sealed interface Event {
        data class Delta(val text: String) : Event
        data class Done(val stopReason: String?) : Event
        data class Error(val message: String, val code: Int? = null) : Event
    }

    private val http = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(90, TimeUnit.SECONDS)
        .callTimeout(120, TimeUnit.SECONDS)
        .build()

    private fun requestBody(cfg: LlmConfig, system: String, messages: List<Msg>, maxTokens: Int, temperature: Double): String {
        val sys = JSONObject().put("type", "text").put("text", system)
            .put("cache_control", JSONObject().put("type", "ephemeral"))   // 系统提示每次都一样，命中缓存更省
        return JSONObject()
            .put("model", cfg.model)
            .put("max_tokens", maxTokens)
            .put("stream", true)
            .put("temperature", temperature)
            .put("thinking", JSONObject().put("type", "disabled"))       // qwen3.8-flash 默认开思考；对话要快，关掉
            .put("system", JSONArray().put(sys))
            .put("messages", JSONArray().apply {
                messages.forEach { put(JSONObject().put("role", it.role).put("content", it.text)) }
            })
            .toString()
    }

    fun stream(
        cfg: LlmConfig,
        system: String,
        messages: List<Msg>,
        maxTokens: Int = 320,
        temperature: Double = 0.7,
    ): Flow<Event> = callbackFlow {
        val key = cfg.apiKey.orEmpty()
        val req = Request.Builder()
            .url(cfg.baseUrl.trimEnd('/') + "/v1/messages")
            .header("x-api-key", key)
            .header("Authorization", "Bearer $key")
            .header("anthropic-version", "2023-06-01")
            .header("accept", "text/event-stream")
            .post(requestBody(cfg, system, messages, maxTokens, temperature).toRequestBody("application/json".toMediaType()))
            .build()
        val call = http.newCall(req)
        val job = launch(Dispatchers.IO) {
            try {
                call.execute().use { resp ->
                    if (!resp.isSuccessful) {
                        val detail = runCatching { resp.body?.string().orEmpty() }.getOrDefault("")
                        trySend(Event.Error(friendly(resp.code, detail), resp.code))
                        return@use
                    }
                    val src = resp.body?.source()
                    if (src == null) {
                        trySend(Event.Error("没有收到回复"))
                        return@use
                    }
                    var stop: String? = null
                    while (true) {
                        val line = src.readUtf8Line() ?: break
                        if (!line.startsWith("data:")) continue
                        val data = line.substring(5).trim()
                        if (data.isEmpty() || data == "[DONE]") continue
                        val j = runCatching { JSONObject(data) }.getOrNull() ?: continue
                        when (j.optString("type")) {
                            "content_block_delta" -> {
                                val d = j.optJSONObject("delta")
                                if (d != null && d.optString("type") == "text_delta") trySend(Event.Delta(d.optString("text")))
                            }
                            "message_delta" -> stop = j.optJSONObject("delta")?.optString("stop_reason")
                            "error" -> {
                                trySend(Event.Error(j.optJSONObject("error")?.optString("message") ?: "出错了"))
                                return@use
                            }
                        }
                    }
                    trySend(Event.Done(stop))
                }
            } catch (e: IOException) {
                if (!call.isCanceled()) trySend(Event.Error("连不上网络，小墨暂时没法思考。检查一下网络吧。"))
            } finally {
                channel.close()
            }
        }
        awaitClose {
            call.cancel()
            job.cancel()
        }
    }

    /**
     * 把接口的错误变成家长看得懂的话。错误内容可能是 JSON，也可能是事件流格式（id: / event:error / data:{...}），两种都认。
     * 百炼的错误码（code）比 HTTP 状态码说得更清楚，比如 Arrearage 是账户欠费。
     */
    private fun friendly(status: Int, detail: String): String {
        val json = (detail.lineSequence().firstOrNull { it.startsWith("data:") }?.substring(5) ?: detail).trim()
        val o = runCatching { JSONObject(json) }.getOrNull()
        val err = o?.optJSONObject("error")
        val code = (err?.optString("type") ?: "").ifBlank { o?.optString("code").orEmpty() }
        val msg = (err?.optString("message") ?: "").ifBlank { o?.optString("message").orEmpty() }.ifBlank { detail.take(120) }
        return when {
            code == "Arrearage" -> "阿里云账户欠费或余额不足，小墨暂时用不了大模型。请家长登录阿里云百炼控制台充值，再点“测试连接”。"
            code.contains("InvalidApiKey", true) || status == 401 -> "API Key 不对或已经失效（$status）。请家长检查 Key 是否复制完整。"
            code.contains("AccessDenied", true) || status == 403 -> "这个 Key 没有权限使用这个模型或接口（$status）。请家长检查接口地址、模型名称。$msg"
            code.contains("ModelNotFound", true) || status == 404 -> "找不到这个模型或接口（$status）。请家长检查模型名称和接口地址。"
            status == 429 || code.contains("Throttling", true) -> "小墨有点忙，或者额度用完了（$status）。等一会儿再试。"
            status in 500..599 -> "大模型服务那边出了点问题（$status），稍后再试。"
            else -> "出错了（$status${if (code.isNotBlank()) " $code" else ""}）：$msg"
        }
    }
}
