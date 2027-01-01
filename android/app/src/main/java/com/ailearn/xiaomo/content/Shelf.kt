package com.ailearn.xiaomo.content

import android.content.Context
import androidx.compose.runtime.mutableIntStateOf
import org.json.JSONObject

/**
 * 书架：每一科现在用哪一本书（和网页版一样，一本书一个页面、一份记录）。
 * 三年级上册（2024 新版）是 App 自带的那一本（assets/content、assets/audio…），代号 3s；
 * 别的书由 tools/android_books.py、tools/android_mathbank.py 导出到 assets/books/<代号>/，书目在 assets/books/index.json。
 * 学习记录：3s 的活动编号照旧（yw:L5:write）；别的书在前面加书的代号（3x|yw:L5:write），星星、做没做过各记各的。
 * 字词卡片（yw:c:字、en:w:word）不分书：同一个字在哪本书里学过都算。
 */
object Shelf {
    const val HOME = "3s"

    /** 一本书：代号、名字（三年级下册）、每一科的版本（没有这一科就没有这个键）。 */
    data class Book(val id: String, val title: String, val eds: Map<String, String>) {
        fun has(subj: String) = subj in eds
    }

    var books: List<Book> = listOf(Book(HOME, "三年级上册", mapOf("yw" to "统编版 2024", "sx" to "人教版 2024", "en" to "外研社 2024")))
        private set
    private val cur = mutableMapOf("yw" to HOME, "sx" to HOME, "en" to HOME)
    /** 换了书就加一：页面用它当 key，重新读这一科的内容。 */
    val version = mutableIntStateOf(0)
    private var prefs: android.content.SharedPreferences? = null
    /** 读资源用的 Application。 */
    var app: Context? = null
        private set

    fun init(ctx: Context) {
        val app = ctx.applicationContext
        this.app = app
        runCatching {
            val a = JSONObject(app.assets.open("books/index.json").bufferedReader().use { it.readText() }).getJSONArray("books")
            val extra = List(a.length()) { i ->
                val o = a.getJSONObject(i)
                val eds = o.getJSONObject("eds").let { e -> e.keys().asSequence().associateWith { e.getString(it) } }
                Book(o.getString("id"), o.getString("title"), eds)
            }
            books = books.take(1) + extra.filter { it.id != HOME }
        }
        prefs = app.getSharedPreferences("shelf", Context.MODE_PRIVATE)
        for (s in cur.keys.toList()) {
            val id = prefs?.getString(s, HOME) ?: HOME
            cur[s] = if (books.any { it.id == id && it.has(s) }) id else HOME
        }
    }

    fun of(subj: String): String = cur[subj] ?: HOME
    fun isHome(subj: String) = of(subj) == HOME
    fun book(subj: String): Book = books.firstOrNull { it.id == of(subj) } ?: books.first()
    fun booksFor(subj: String) = books.filter { it.has(subj) }

    /** 这一科的内容目录：assets/content 或 assets/books/<代号>/content。 */
    fun base(subj: String) = if (isHome(subj)) "content" else "books/${of(subj)}/content"

    /** 课本页图的目录（pages/yw、books/3x/pages/yw……）。sub 是 yw、en、sx。 */
    fun pageDir(sub: String) = if (isHome(sub)) "pages/$sub" else "books/${of(sub)}/pages/$sub"

    /** 找资源时依次看的根目录：自带的那本书在前，再看现在用的几本书（音频、插图文件名不会重）。 */
    fun roots(): List<String> = (listOf("") + cur.values.filter { it != HOME }.distinct().map { "books/$it/" })

    private val found = HashMap<String, String?>()
    /** 在几个根目录里找这个资源，返回找到的路径（找不到是 null）。结果记下来，不重复打开。 */
    fun find(ctx: Context, rel: String): String? = found.getOrPut(rel) {
        roots().map { it + rel }.firstOrNull { p -> runCatching { ctx.assets.open(p).close(); true }.getOrDefault(false) }
    }.also { if (it == null) found.remove(rel) }

    /** 学习记录里的编号：3s 不变，别的书加上书的代号。 */
    fun key(ref: String): String {
        val s = ref.substringBefore(':')
        val b = cur[s] ?: return ref
        return if (b == HOME) ref else "$b|$ref"
    }

    /** 换书。换完调用 Books.reload，页面靠 version 刷新。 */
    fun set(subj: String, id: String) {
        if (cur[subj] == id) return
        cur[subj] = id
        prefs?.edit()?.putString(subj, id)?.apply()
        Books.reload(subj)
        version.intValue++
    }
}
