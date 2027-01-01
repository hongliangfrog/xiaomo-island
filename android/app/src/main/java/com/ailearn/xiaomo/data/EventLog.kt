package com.ailearn.xiaomo.data

import android.content.Context
import org.json.JSONObject
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/**
 * 学习事件流水，每行一条 JSON。这是以后学情模型的原始证据，只存在手机里。
 * 例：{"t":…, "type":"answer", "item":"sub0_305_128", "given":187, "correct":false, "bug":"sub_zero10"}
 */
class EventLog(ctx: Context) {
    private val file = File(ctx.filesDir, "events.jsonl")
    private val lock = Any()

    fun append(type: String, fields: Map<String, Any?> = emptyMap()) {
        val j = JSONObject().put("t", System.currentTimeMillis()).put("type", type)
        fields.forEach { (k, v) -> j.put(k, v ?: JSONObject.NULL) }
        synchronized(lock) { file.appendText(j.toString() + "\n") }
    }

    /** 最近 n 条，新的在前。 */
    fun recent(n: Int = 200): List<JSONObject> = synchronized(lock) {
        if (!file.exists()) return@synchronized emptyList()
        file.readLines().takeLast(n).mapNotNull { runCatching { JSONObject(it) }.getOrNull() }.reversed()
    }

    fun today(): List<JSONObject> {
        val d = LocalDate.now()
        return recent(500).filter {
            Instant.ofEpochMilli(it.optLong("t")).atZone(ZoneId.systemDefault()).toLocalDate() == d
        }
    }

    fun clear() {
        synchronized(lock) { file.delete() }
    }
}
