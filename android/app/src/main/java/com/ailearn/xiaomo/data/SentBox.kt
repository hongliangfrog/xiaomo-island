package com.ailearn.xiaomo.data

import android.content.Context
import androidx.compose.runtime.mutableStateListOf
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/** 收藏的一句话：文字、出自第几课、什么时候收的。 */
data class Saved(val t: String, val n: Int, val at: Long)

/**
 * 词句宝盒（网页版 Store.d.box）：读课文时点字、"⭐ 收藏这句"收进来的句子。存在 filesDir/box.json，只在手机里。
 * items 是 Compose 的状态列表，页面直接读，收藏、移出后马上刷新。
 */
object SentBox {
    val items = mutableStateListOf<Saved>()
    private var file: File? = null

    @Synchronized
    fun init(ctx: Context) {
        if (file != null) return
        val f = File(ctx.applicationContext.filesDir, "box.json")
        file = f
        runCatching {
            val a = JSONArray(f.readText())
            for (i in 0 until a.length()) a.getJSONObject(i).let { items += Saved(it.getString("t"), it.optInt("n"), it.optLong("at")) }
        }
    }

    fun has(t: String) = items.any { it.t == t }

    /** 收进宝盒；已经有了返回 false。 */
    fun add(t: String, n: Int): Boolean {
        if (t.isBlank() || has(t)) return false
        items += Saved(t, n, System.currentTimeMillis())
        save()
        return true
    }

    fun remove(t: String) { items.removeAll { it.t == t }; save() }

    private fun save() {
        val f = file ?: return
        val a = JSONArray()
        items.forEach { a.put(JSONObject().put("t", it.t).put("n", it.n).put("at", it.at)) }
        runCatching { f.writeText(a.toString()) }
    }
}
