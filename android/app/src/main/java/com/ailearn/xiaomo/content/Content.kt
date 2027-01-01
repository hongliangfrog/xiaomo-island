package com.ailearn.xiaomo.content

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class Hz(val c: String, val py: String, val w: String, val a: String?)
data class Ci(val w: String, val py: String, val a: String?)
/** 一段课文。r：这一段里生字的位置（读课文时标出来）。 */
data class Para(val t: String, val py: List<String>, val a: String?, val r: List<Int> = emptyList())
data class PLine(val t: String, val py: List<String>)
data class Poem(val title: String, val author: String, val lines: List<PLine>, val notes: List<String>, val meaning: List<String>, val a: String?)
data class ChoiceQ(val q: String, val opts: List<String>)   // opts[0] 是正确答案

/** 课本页上的一个点读框。bb：[左, 上, 右, 下]，是占整页宽高的比例。 */
data class KbItem(val t: String, val bb: List<Float>, val a: String?, val zh: String = "", val who: String? = null, val o: Int = -1, val head: Boolean = false)
/** 一页（或一页里的一块）。top、bottom 是这一块在整页里的上下位置。 */
data class KbShot(val p: Int, val top: Float, val bottom: Float, val items: List<KbItem>)
/** 点读的一段：英语课本的一个板块，或语文园地、口语交际的一页。orig：原声录音（歌曲、故事）。 */
data class KbSec(val id: String, val kind: String, val name: String, val zh: String, val orig: String?, val shots: List<KbShot>)

data class Lesson(
    val unit: Int, val n: Int, val title: String, val page: Int, val kind: String, val isNew: Boolean,
    val paras: List<Para>, val story: List<String>, val guess: List<String>, val poems: List<Poem>,
    val shizi: List<Hz>, val xiezi: List<Hz>, val ciyu: List<Ci>, val cloze: List<Pair<String, String>>,
    val order: List<List<String>>, val talk: List<String>, val quiz: List<ChoiceQ>, val imgs: List<String>,
    val classic: List<Pair<String, String>>, val titleAudio: String?,
    /** 思想精髓（一两句话）和讨论题（问小墨时的快捷提问）。 */
    val essence: String = "", val deep: List<String> = emptyList(),
    val tpy: List<String> = emptyList(), val verse: Boolean = false, val tip: String = "", val tipA: String? = null,
    val notes: List<String> = emptyList(), val guessAt: List<Int> = emptyList(),
    /** 这一课在课本上的页码（"看原书"）。 */
    val pages: List<Int> = emptyList(),
) {
    val skim: Boolean get() = kind == "skim"
    private val full: String get() = if (story.isNotEmpty()) story.joinToString("") else
        poems.joinToString("；") { p -> p.title + "：" + p.lines.joinToString("") { it.t } }.ifBlank { paras.joinToString("") { it.t } }
    /** 讲给小墨听时给大模型看的课文内容。 */
    val gist: String get() = full.take(900)
    /** 问小墨时给的课文内容，长一点，回答才有根据。 */
    val gistLong: String get() = full.take(1800)
}

data class Extra(val unit: Int, val kind: String, val title: String, val page: Int, val goal: String, val steps: List<String>, val pages: List<KbShot> = emptyList()) {
    val kb: KbSec? get() = if (pages.isEmpty()) null else KbSec("yw-$unit-$title", kind, title, goal, null, pages)
}
data class YwUnit(
    val n: Int, val theme: String, val page: Int, val goals: List<String>, val lessons: List<Lesson>, val extras: List<Extra>,
    val poem: List<String> = emptyList(), val img: String? = null, val a: String? = null,
    /** 语文园地"识字加油站"里要认的字。 */
    val garden: List<Hz> = emptyList(),
)

/** 数学知识点卡片：说明、课本页、App 里对应的练习（MathCurriculum 的本领编号）、网页版的实验室名字。 */
data class MathKp(val t: String, val d: String, val p: Int, val sk: List<String>, val lab: List<String>)

/** 一句旁白：文字和预录的小墨声音（assets/audio/xm），没有声音就用系统朗读这句文字。 */
data class VPart(val t: String, val a: String?)
data class ExOpt(val t: String, val img: String?)
/** 讲到一半停下来"猜一猜"。ai 是正确选项的下标；after 是答完后接着放的动画。 */
data class ExAsk(
    val q: String, val qv: List<VPart>, val opts: List<ExOpt>, val ai: Int,
    val ok: String, val okv: List<VPart>, val no: String, val nov: List<VPart>, val hint: String, val hintv: List<VPart>,
    val after: String?, val afterMs: Int,
)
/** 讲解的一步：旁白 + 一张动图（assets/ex/<编号>/<img>，播一遍停在最后一帧）。 */
data class ExStep(val say: String, val v: List<VPart>, val img: String, val ms: Int, val ask: ExAsk?)
/** 小墨讲题：网页版的课本例题动画讲解（tools/android_explain.py 逐帧录下来的）。unit 是 App 的数学单元（1～9）。 */
data class Explain(
    val id: String, val unit: Int, val page: Int, val n: Int, val title: String, val q: String,
    val why: String, val whyv: List<VPart>, val self: String, val steps: List<ExStep>,
) {
    /** 课本上的叫法："例 2"；没编号的新知识叫"新知"。 */
    val label: String get() = if (n > 0) "例 $n" else "新知"
}

data class EnWord(val w: String, val zh: String, val e: String, val a: String?)
data class EnLine(val who: String, val en: String, val zh: String, val a: String?)
data class EnDialog(val id: String, val name: String, val zh: String, val lines: List<EnLine>) {
    /** 说话的角色（旁白不算），按出场顺序。 */
    val roles: List<String> get() = lines.map { it.who }.filter { it != "narr" }.distinct()
}
data class EnEx(val w: String, val a: String?, val e: String)
data class Letter(val l: String, val a: String?, val ex: List<EnEx>) {
    val w: String get() = ex.firstOrNull()?.w.orEmpty()
    val e: String get() = ex.firstOrNull()?.e.orEmpty()
}
data class SpellGroup(val ipa: String, val words: List<String>)
data class Spell(val v: String, val note: String, val words: List<EnEx>, val long: SpellGroup?, val short: SpellGroup?)
data class EnUnit(
    val n: Int, val label: String, val title: String, val page: Int, val ico: String,
    val words: List<EnWord>, val sents: List<EnLine>, val dialogs: List<EnDialog>, val letters: List<Letter>,
    val spell: Spell?, val secs: List<KbSec>, val songs: List<String>,
    /** 单词表的官方录音（assets/audio/wy）。 */
    val wordsOrig: String? = null,
) {
    /** 短对话（两三个人一问一答），用来跟小墨说英语、出题。 */
    val dialog: List<EnLine> get() = dialogs.filter { it.lines.size in 2..12 }.flatMap { it.lines }.ifEmpty { dialogs.firstOrNull()?.lines.orEmpty() }
    val stories: List<KbSec> get() = secs.filter { it.kind == "story" && it.orig != null }
    val songSecs: List<KbSec> get() = secs.filter { it.id in songs }
}
data class Role(val n: String, val e: String, val c: Long)

data class Stroke(val path: String, val median: List<Pair<Float, Float>>)

private fun JSONArray?.objs(): List<JSONObject> = if (this == null) emptyList() else List(length()) { getJSONObject(it) }
private fun JSONArray?.strs(): List<String> = if (this == null) emptyList() else List(length()) { getString(it) }
private fun JSONArray?.ints(): List<Int> = if (this == null) emptyList() else List(length()) { getInt(it) }
private fun JSONArray?.floats(): List<Float> = if (this == null) emptyList() else List(length()) { getDouble(it).toFloat() }
private fun JSONObject.s(k: String): String = optString(k, "")
private fun JSONObject.sn(k: String): String? = optString(k, "").ifBlank { null }

/** 课本内容（assets/content 目录下的 json），App 启动时读入，常驻内存。 */
object Books {
    lateinit var yuwen: List<YwUnit>
        private set
    lateinit var english: List<EnUnit>
        private set
    var cast: Map<String, Role> = emptyMap()
        private set
    /** 数学：每个单元（App 的 1～9）的知识点卡片和课本页码。 */
    var mathKps: Map<Int, List<MathKp>> = emptyMap()
        private set
    var mathPages: Map<Int, List<Int>> = emptyMap()
        private set
    /** 小墨讲题（按课本页码排好）。explain.json 还没生成时是空的，App 照常能用。只有自带的三年级上册有。 */
    var explains: List<Explain> = emptyList()
        private set
    /** 朗读时间点、笔顺：这一本书的在前，自带那本的在后（别的书用到的字可能只在自带那本里有）。 */
    private var marks: List<JSONObject>? = null
    private var hz: List<JSONObject>? = null
    private lateinit var app: Context

    private val EX_EMOJI = mapOf(
        "ant" to "🐜", "apple" to "🍎", "book" to "📖", "bag" to "🎒", "crayon" to "🖍️", "cat" to "🐱", "dog" to "🐶", "duck" to "🦆",
        "egg" to "🥚", "elephant" to "🐘", "face" to "🙂", "foot" to "🦶", "green" to "🟩", "gift" to "🎁", "hand" to "✋", "hi" to "👋",
        "ice" to "🧊", "ice cream" to "🍦", "jeep" to "🚙", "jump" to "🤸", "kite" to "🪁", "Kate" to "👧", "leg" to "🦵", "long" to "📏",
        "milk" to "🥛", "mum" to "👩", "nose" to "👃", "noodles" to "🍜", "orange" to "🍊", "on" to "🔛", "pig" to "🐷", "pen" to "🖊️",
        "quiet" to "🤫", "queen" to "👸", "red" to "🔴", "rice" to "🍚", "Sarah" to "👧", "six" to "6️⃣", "ten" to "🔟", "tiger" to "🐯",
        "under" to "⬇️", "umbrella" to "☂️", "vet" to "🩺", "vest" to "🦺", "water" to "💧", "wet" to "💦", "box" to "📦", "fox" to "🦊",
        "yellow" to "🟡", "yo-yo" to "🪀", "zoo" to "🦓", "Zip" to "🤐", "make" to "🛠️", "cake" to "🎂", "name" to "🏷️", "black" to "⚫",
        "he" to "👦", "Chinese" to "🇨🇳", "email" to "📧", "five" to "5️⃣", "write" to "✍️", "nine" to "9️⃣", "ship" to "🚢", "pink" to "🩷",
        "home" to "🏠", "no" to "🙅", "hot" to "🔥", "music" to "🎵", "cute" to "🥰", "student" to "🧑‍🎓", "sun" to "☀️", "run" to "🏃",
    )

    fun init(ctx: Context) {
        app = ctx.applicationContext
        Shelf.init(app)
        loadYw(); loadEn(); loadSx()
    }

    /** 换书以后重新读这一科。 */
    fun reload(subj: String) = when (subj) { "yw" -> loadYw(); "en" -> loadEn(); else -> loadSx() }

    private fun loadYw() {
        yuwen = JSONObject(read("${Shelf.base("yw")}/yuwen.json")).getJSONArray("units").objs().map(::unit)
        marks = null; hz = null
    }

    private fun loadSx() {
        if (!Shelf.isHome("sx")) {
            com.ailearn.xiaomo.learn.MathBank.load(Shelf.of("sx"), read("${Shelf.base("sx")}/mathbank.json"))
            mathKps = emptyMap(); mathPages = emptyMap()
            exDir = "books/${Shelf.of("sx")}/ex"
            explains = runCatching { loadExplains("${Shelf.base("sx")}/explain.json") }.getOrDefault(emptyList())
            return
        }
        com.ailearn.xiaomo.learn.MathBank.clear()
        exDir = "ex"
        explains = runCatching { loadExplains("content/explain.json") }.getOrDefault(emptyList())
        val sx = JSONObject(read("content/math.json")).getJSONArray("units").objs()
        mathKps = sx.associate { u -> u.getInt("n") to u.optJSONArray("kps").objs().map {
            MathKp(it.s("t"), it.s("d"), it.optInt("p"), it.optJSONArray("sk").strs(), it.optJSONArray("lab").strs())
        } }
        mathPages = sx.associate { u -> u.getInt("n") to u.optJSONArray("pages").ints() }
    }

    private fun loadEn() {
        val en = JSONObject(read("${Shelf.base("en")}/english.json"))
        english = en.getJSONArray("units").objs().map(::enUnit)
        cast = en.optJSONObject("cast")?.let { o -> o.keys().asSequence().associateWith { k ->
            o.getJSONObject(k).let { r -> Role(r.s("n"), r.s("e"), runCatching { android.graphics.Color.parseColor(r.s("c")).toLong() and 0xFFFFFFFFL }.getOrDefault(0xFF888888)) }
        } } ?: emptyMap()
    }

    private fun read(p: String) = app.assets.open(p).bufferedReader(Charsets.UTF_8).use { it.readText() }

    private fun vparts(a: JSONArray?): List<VPart> = if (a == null) emptyList() else List(a.length()) { i ->
        a.getJSONArray(i).let { p -> VPart(p.getString(0), if (p.length() > 1 && !p.isNull(1)) p.getString(1) else null) }
    }

    /** 讲解动图的目录：自带那本在 assets/ex，别的书在 assets/books/<代号>/ex。 */
    var exDir = "ex"
        private set

    /** 题库书的讲解属于哪个知识点：同一单元里页码不超过它的最后一个知识点。 */
    fun bankKpOf(e: Explain): com.ailearn.xiaomo.learn.BKp? =
        com.ailearn.xiaomo.learn.MathBank.kps[e.unit].orEmpty().let { ks -> ks.lastOrNull { it.p <= e.page } ?: ks.firstOrNull() }

    private fun loadExplains(path: String): List<Explain> = JSONObject(read(path)).getJSONArray("ex").objs().map { e ->
        Explain(
            e.s("id"), e.optInt("unit"), e.optInt("page"), e.optInt("n"), e.s("title"), e.s("q"), e.s("why"), vparts(e.optJSONArray("whyv")), e.s("self"),
            e.optJSONArray("steps").objs().map { st ->
                ExStep(st.s("say"), vparts(st.optJSONArray("v")), st.s("img"), st.optInt("ms"), st.optJSONObject("ask")?.let { q ->
                    ExAsk(q.s("q"), vparts(q.optJSONArray("qv")), q.optJSONArray("opts").objs().map { ExOpt(it.s("t"), it.sn("img")) }, q.optInt("ai"),
                        q.s("ok"), vparts(q.optJSONArray("okv")), q.s("no"), vparts(q.optJSONArray("nov")), q.s("hint"), vparts(q.optJSONArray("hintv")),
                        q.sn("after"), q.optInt("afterMs"))
                })
            },
        )
    }

    fun explain(id: String): Explain? = explains.firstOrNull { it.id == id }
    fun explainsOf(unit: Int): List<Explain> = explains.filter { it.unit == unit }

    /** 这道讲解对应的知识点（同一单元里页码不超过它的最后一个知识点）。 */
    fun kpOf(e: Explain): MathKp? = mathKps[e.unit].orEmpty().lastOrNull { it.p <= e.page } ?: mathKps[e.unit]?.firstOrNull()

    /** 讲这个练习（MathCurriculum 的本领编号）的讲解，按课本顺序。 */
    fun explainsForSkill(skill: String): List<Explain> = explains.filter { e -> kpOf(e)?.sk?.contains(skill) == true }

    val lessons: List<Lesson> get() = yuwen.flatMap { it.lessons }
    fun lesson(n: Int): Lesson? = lessons.firstOrNull { it.n == n }
    fun ywUnit(n: Int): YwUnit? = yuwen.firstOrNull { it.n == n }
    fun enUnit(n: Int): EnUnit? = english.firstOrNull { it.n == n }
    fun role(k: String?): Role = cast[k] ?: Role(k ?: "", "🙂", 0xFF888888)

    /** 朗读的逐词时间点：[开始毫秒, 文字起点, 文字终点]。 */
    fun marksOf(key: String): List<IntArray> {
        val ms = marks ?: listOfNotNull(if (Shelf.isHome("yw")) null else runCatching { JSONObject(read("${Shelf.base("yw")}/marks.json")) }.getOrNull(),
            JSONObject(read("content/marks.json"))).also { marks = it }
        val arr = ms.firstNotNullOfOrNull { it.optJSONArray(key) }?.optJSONArray(1) ?: return emptyList()
        return List(arr.length()) { i -> arr.getJSONArray(i).let { intArrayOf(it.getInt(0), it.getInt(1), it.getInt(2)) } }
    }

    fun strokes(c: String): List<Stroke>? {
        val hs = hz ?: listOfNotNull(if (Shelf.isHome("yw")) null else runCatching { JSONObject(read("${Shelf.base("yw")}/hz.json")) }.getOrNull(),
            JSONObject(read("content/hz.json"))).also { hz = it }
        val o = hs.firstNotNullOfOrNull { it.optJSONObject(c) } ?: return null
        val s = o.getJSONArray("s").strs()
        val m = o.getJSONArray("m")
        return s.mapIndexed { i, p ->
            val pts = m.getJSONArray(i)
            Stroke(p, List(pts.length()) { j -> pts.getJSONArray(j).let { it.getDouble(0).toFloat() to it.getDouble(1).toFloat() } })
        }
    }

    private fun hzs(a: JSONArray?) = a.objs().map { Hz(it.s("c"), it.s("py"), it.s("w"), it.sn("a")) }

    private fun kbItems(a: JSONArray?) = a.objs().map {
        KbItem(it.s("t"), it.optJSONArray("bb").floats(), it.sn("a"), it.s("zh"), it.sn("who"), it.optInt("o", -1), it.optBoolean("head"))
    }
    private fun kbShots(a: JSONArray?) = a.objs().map { KbShot(it.optInt("p"), it.optDouble("top", 0.0).toFloat(), it.optDouble("bottom", 1.0).toFloat(), kbItems(it.optJSONArray("items"))) }

    private fun lesson(u: Int, o: JSONObject) = Lesson(
        unit = u, n = o.getInt("n"), title = o.s("title"), page = o.optInt("page"), kind = o.s("kind"), isNew = o.optBoolean("new"),
        paras = o.optJSONArray("paras").objs().map { Para(it.s("t"), it.optJSONArray("py").strs(), it.sn("a"), it.optJSONArray("r").ints()) },
        story = o.optJSONArray("story").strs(), guess = o.optJSONArray("guess").strs(),
        poems = o.optJSONArray("poems").objs().map { p ->
            Poem(p.s("title"), p.s("author"), p.optJSONArray("lines").objs().map { PLine(it.s("t"), it.optJSONArray("py").strs()) },
                p.optJSONArray("notes").strs(), p.optJSONArray("meaning").strs(), p.sn("a"))
        },
        shizi = hzs(o.optJSONArray("shizi")), xiezi = hzs(o.optJSONArray("xiezi")),
        ciyu = o.optJSONArray("ciyu").objs().map { Ci(it.s("w"), it.s("py"), it.sn("a")) },
        cloze = o.optJSONArray("cloze").objs().map { it.s("s") to it.s("w") },
        order = o.optJSONArray("order").objs().map { it.optJSONArray("items").strs() },
        talk = o.optJSONArray("talk").strs(),
        quiz = o.optJSONArray("quiz").objs().map { ChoiceQ(it.s("q"), it.optJSONArray("opts").strs()) },
        imgs = o.optJSONArray("imgs").strs(),
        classic = o.optJSONArray("classic")?.let { a -> List(a.length()) { a.getJSONArray(it).getString(0) to a.getJSONArray(it).getString(1) } } ?: emptyList(),
        titleAudio = o.sn("titleAudio"),
        essence = o.s("essence"), deep = o.optJSONArray("deep").strs(),
        tpy = o.optJSONArray("tpy").strs(), verse = o.optBoolean("verse"), tip = o.s("tip"), tipA = o.sn("tipA"),
        notes = o.optJSONArray("notes").strs(), guessAt = o.optJSONArray("guessAt").ints(),
        pages = o.optJSONArray("pages").ints(),
    )

    private fun unit(o: JSONObject): YwUnit {
        val n = o.getInt("n")
        return YwUnit(n, o.s("theme"), o.optInt("page"), o.optJSONArray("goals").strs(),
            o.getJSONArray("lessons").objs().map { lesson(n, it) },
            o.optJSONArray("extras").objs().map { Extra(n, it.s("kind"), it.s("title"), it.optInt("page"), it.s("goal"), it.optJSONArray("steps").strs(),
                it.optJSONArray("pages").objs().map { p -> KbShot(p.optInt("p"), 0f, 1f, kbItems(p.optJSONArray("items"))) }) },
            o.optJSONArray("poem").strs(), o.sn("img"), o.sn("a"), hzs(o.optJSONArray("garden")))
    }

    private fun enLines(a: JSONArray?) = a.objs().map { EnLine(it.s("who"), it.s("en"), it.s("zh"), it.sn("a")) }
    private fun ex(a: JSONArray?) = a.objs().map { EnEx(it.s("w"), it.sn("a"), EX_EMOJI[it.s("w")] ?: "🔤") }
    private fun group(o: JSONObject?) = o?.let { SpellGroup(it.s("ipa"), it.optJSONArray("words").strs()) }
    private fun enUnit(o: JSONObject) = EnUnit(
        o.getInt("n"), o.s("label"), o.s("title"), o.optInt("page"), o.s("ico"),
        o.optJSONArray("words").objs().map { EnWord(it.s("w"), it.s("zh"), it.s("e"), it.sn("a")) },
        enLines(o.optJSONArray("sents")),
        o.optJSONArray("dialogs").objs().map { EnDialog(it.s("id"), it.s("name"), it.s("zh"), enLines(it.optJSONArray("lines"))) },
        o.optJSONArray("letters").objs().map { Letter(it.s("l"), it.sn("a"), ex(it.optJSONArray("ex"))) },
        o.optJSONObject("spell")?.let { Spell(it.s("v"), it.s("note"), ex(it.optJSONArray("words")), group(it.optJSONObject("long")), group(it.optJSONObject("short"))) },
        o.optJSONArray("secs").objs().map { KbSec(it.s("id"), it.s("kind"), it.s("name"), it.s("zh"), it.sn("orig"), kbShots(it.optJSONArray("shots"))) },
        o.optJSONArray("songs").strs(),
        o.sn("wordsOrig"),
    )
}
