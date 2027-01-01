package com.ailearn.xiaomo.ui.yuwen

import com.ailearn.xiaomo.content.Shelf
import org.json.JSONArray
import org.json.JSONObject

/** 排一排（网页版 orderGame）：几件事按顺序排好。 */
data class OrderCfg(val title: String, val items: List<String>)
/** 文言小翻译官（网页版 classicGame）：古文和白话配对，pause 是带"/"的停顿。 */
data class ClassicCfg(val pairs: List<Pair<String, String>>, val pause: String)
/** 选一选（网页版 choiceRun）：每题 opts[0] 是对的。 */
data class ChoiceCfg(val title: String, val qs: List<Pair<String, List<String>>>)

/**
 * 别的书的语文专题互动（tools/android_books.py 从网页 SPECIAL[课号].play 里截下来的参数，books/<代号>/content/specials.json）。
 * 分类、排序、文言配对用 App 里现成的玩法；网页上专门画的几个（花钟、吹泡泡、海底听音器、火烧云）在 BookGames.kt 里按课名对上。
 */
object BookSpecials {
    private var cache: Pair<String, Map<Int, List<YwSpecial>>>? = null

    fun of(n: Int): List<YwSpecial> {
        val id = Shelf.of("yw")
        val c = cache?.takeIf { it.first == id } ?: (id to load()).also { cache = it }
        return c.second[n].orEmpty()
    }

    private fun JSONArray?.objs(): List<JSONObject> = if (this == null) emptyList() else List(length()) { getJSONObject(it) }
    private fun JSONArray?.strs(): List<String> = if (this == null) emptyList() else List(length()) { opt(it)?.toString().orEmpty() }

    private fun load(): Map<Int, List<YwSpecial>> {
        val ctx = Shelf.app ?: return emptyMap()
        val o = runCatching { JSONObject(ctx.assets.open("${Shelf.base("yw")}/specials.json").bufferedReader().use { it.readText() }) }.getOrNull() ?: return emptyMap()
        return o.keys().asSequence().associate { k ->
            k.toInt() to o.getJSONArray(k).objs().mapNotNull { sp -> convert(k.toInt(), sp) }
        }
    }

    private fun convert(n: Int, sp: JSONObject): YwSpecial? {
        val ico = sp.optString("ico", "✨"); val name = sp.optString("name"); val desc = sp.optString("desc")
        val c = sp.optJSONObject("cfg") ?: JSONObject()
        return when (sp.optString("kind")) {
            "sort" -> YwSpecial(ico, name, desc, "sort", SortCfg(
                c.optString("title", "$ico $name"), c.optString("sub", "先点一张卡片，再点它属于的那一组。"),
                c.optJSONArray("cats").objs().map { SortCat(it.optString("k"), it.optString("name"), it.optString("ico"), it.optString("color", "#3442A8"), it.optString("bg").ifBlank { null }) },
                c.optJSONArray("items").objs().map { SortItem(it.optString("t"), it.optString("k"), it.optString("ph").ifBlank { it.optString("t") }) },
                intro = c.optString("intro"), say = c.optBoolean("say"), after = c.optString("after")))
            "order" -> c.optJSONArray("items").strs().takeIf { it.size >= 2 }?.let { YwSpecial(ico, name, desc, "order", OrderCfg(c.optString("title", "$ico $name"), it)) }
            "classic" -> c.optJSONArray("pairs")?.let { a ->
                val pairs = List(a.length()) { i -> a.getJSONArray(i).let { it.getString(0) to it.getString(1) } }
                if (pairs.isEmpty()) null else YwSpecial(ico, name, desc, "sima", ClassicCfg(pairs, c.optString("pause")))
            }
            "choice" -> c.optJSONArray("qs").objs().mapNotNull { q ->
                val opts = q.optJSONArray("opts").strs(); if (opts.size < 2) return@mapNotNull null
                val ans = q.opt("a")?.let { a -> if (a is Number) opts.getOrNull(a.toInt()) else a.toString() } ?: opts[0]
                q.optString("q") to (listOf(ans) + (opts - ans))
            }.takeIf { it.isNotEmpty() }?.let { YwSpecial(ico, name, desc, "choice", ChoiceCfg(c.optString("title", name), it)) }
            // 听声音（网页版 soundBoard）：声音在 assets/audio/nat/<kind>.mp3（tools/android_nature.py 合成）
            "sound" -> c.optJSONArray("sounds").objs().map {
                SoundItem(it.optString("ico"), it.optString("name"), it.optString("word"), it.optString("kind"), it.optString("color", "#9CC9F0"),
                    it.optString("phrase"), it.optString("line"))
            }.takeIf { it.isNotEmpty() }?.let {
                YwSpecial(ico, name, desc, "sound", SoundCfg(c.optString("title", "$ico $name"), c.optString("sub"), c.optString("ask", "name"),
                    c.optString("askText", "听一听，这是什么声音？"), it))
            }
            else -> BookGames.kindOf(name)?.let { YwSpecial(ico, name, desc, it) }
        }
    }
}
