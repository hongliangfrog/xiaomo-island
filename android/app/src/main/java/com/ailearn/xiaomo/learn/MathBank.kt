package com.ailearn.xiaomo.learn

import org.json.JSONArray
import org.json.JSONObject

/** 题库里的一个单元（网页版 MU.units）。 */
data class BUnit(val n: Int, val title: String, val page: Int, val ico: String, val img: String)
/** 知识点卡片（网页版 KP）：说明、课本页、能练的本领。 */
data class BKp(val t: String, val d: String, val p: Int, val sk: List<String>, val lab: List<String> = emptyList())
data class BSkill(val id: String, val name: String, val unit: Int)
data class BCol(val top: String, val bot: String, val op: String, val res: String)

/**
 * 题库里的一道题（tools/android_mathbank.py 从网页的出题器导出的）。
 * t：c 选择题、b 填空（q 里的 ⟦⟧ 是空）、v 竖式（填结果）。a：答案（选择题只有一个）。分数写成 ⟨整数|分子|分母⟩。
 * eq：判对的规则（和网页一样：value 数值相等、frac 最简分数、ratio 最简整数比、set 不分先后、text 写法一样；空 = 数值相等或写法一样）。
 */
data class BProb(
    val t: Char, val q: String, val a: List<String>, val opts: List<String>, val keys: List<String>,
    val eq: String?, val mixed: Boolean?, val lowest: Boolean, val tip: String, val ex: String,
    val pic: String?, val qpic: String?, val col: BCol?,
    /** 选项是图时，每个选项的图（和 opts 一一对应，opts 是"图1""图2"……）。 */
    val optPics: List<String> = emptyList(),
)

/**
 * 别的书的数学（三年级下册、四年级……）：网页的本领题库。自带的三年级上册还是用 MathCurriculum（原生出题器和误区库）。
 * 掌握度记在 "<书代号>:<本领>" 下面，不和别的书混。
 */
object MathBank {
    var book: String? = null
        private set
    var units: List<BUnit> = emptyList(); private set
    var kps: Map<Int, List<BKp>> = emptyMap(); private set
    var skills: List<BSkill> = emptyList(); private set
    private var probs: Map<String, List<BProb>> = emptyMap()
    var offset = 5; private set
    var pages: List<Int> = emptyList(); private set
    var labs: Map<Int, List<String>> = emptyMap(); private set

    val active: Boolean get() = book != null

    fun clear() { book = null; units = emptyList(); kps = emptyMap(); skills = emptyList(); probs = emptyMap(); pages = emptyList(); labs = emptyMap() }

    private fun JSONArray?.strs(): List<String> = if (this == null) emptyList() else List(length()) { getString(it) }
    private fun JSONArray?.objs(): List<JSONObject> = if (this == null) emptyList() else List(length()) { getJSONObject(it) }

    fun load(id: String, json: String) {
        val o = JSONObject(json)
        book = id
        offset = o.optInt("offset", 5)
        units = o.getJSONArray("units").objs().map { BUnit(it.getInt("n"), it.optString("title"), it.optInt("page"), it.optString("ico"), it.optString("img")) }
        kps = o.optJSONObject("kps")?.let { k -> k.keys().asSequence().associate { key ->
            key.toInt() to k.getJSONArray(key).objs().map { BKp(it.optString("t"), it.optString("d"), it.optInt("p"), it.optJSONArray("sk").strs(), it.optJSONArray("lab").strs()) }
        } } ?: emptyMap()
        skills = o.getJSONArray("skills").objs().map { BSkill(it.getString("id"), it.optString("name"), it.optInt("unit")) }
        val pr = o.getJSONObject("probs")
        probs = pr.keys().asSequence().associateWith { sid -> pr.getJSONArray(sid).objs().map(::prob) }
        pages = o.optJSONArray("pages")?.let { a -> List(a.length()) { a.getInt(it) } } ?: emptyList()
        labs = o.optJSONObject("labs")?.let { l -> l.keys().asSequence().associate { k -> k.toInt() to l.getJSONArray(k).objs().map { it.optString("name") } } } ?: emptyMap()
    }

    private fun prob(o: JSONObject): BProb {
        val a = o.opt("a").let { if (it is JSONArray) it.strs() else listOf(it?.toString().orEmpty()) }
        return BProb(
            o.optString("t", "b").firstOrNull() ?: 'b', o.optString("q"), a, o.optJSONArray("opts").strs(), o.optJSONArray("keys").strs(),
            o.optString("eq").ifBlank { null }, if (o.has("mixed")) o.optBoolean("mixed") else null, o.optBoolean("lowest", true),
            o.optString("tip"), o.optString("ex"), o.optString("pic").ifBlank { null }, o.optString("qpic").ifBlank { null },
            o.optJSONObject("col")?.let { BCol(it.optString("top"), it.optString("bot"), it.optString("op"), it.optString("res")) },
            o.optJSONArray("optpic").strs(),
        )
    }

    fun unit(n: Int) = units.firstOrNull { it.n == n }
    fun skill(id: String) = skills.firstOrNull { it.id == id }
    fun skillKey(id: String) = "$book:$id"
    fun has(id: String) = probs[id].orEmpty().isNotEmpty()
    fun all(id: String): List<BProb> = probs[id].orEmpty()
    /** 这个单元的本领（按知识点的顺序，没挂到知识点上的放后面）。 */
    fun unitSkills(n: Int): List<BSkill> {
        val order = kps[n].orEmpty().flatMap { it.sk }.distinct()
        val own = skills.filter { it.unit == n && has(it.id) }
        return (order.mapNotNull { skill(it) }.filter { has(it.id) } + own).distinctBy { it.id }
    }
    /** 本领的一组题：随机挑，不重复。 */
    fun pick(id: String, n: Int): List<Pair<String, BProb>> = probs[id].orEmpty().shuffled().take(n).map { id to it }
    /** 几个本领混在一起出 n 道题（轮流取）。 */
    fun mix(ids: List<String>, n: Int): List<Pair<String, BProb>> {
        val pools = ids.filter(::has).associateWith { probs[it]!!.shuffled().toMutableList() }
        if (pools.isEmpty()) return emptyList()
        val keys = pools.keys.shuffled()
        return List(n) { i -> keys[i % keys.size] }.mapNotNull { k -> pools[k]?.removeFirstOrNull()?.let { k to it } }
    }
    /** 课本第 p 页在哪个单元（起始页 ≤ p 的最后一个单元）。 */
    fun unitPages(n: Int): List<Int> {
        val u = unit(n) ?: return emptyList()
        val next = units.filter { it.page > u.page }.minOfOrNull { it.page } ?: (pages.maxOrNull()?.plus(1) ?: (u.page + 1))
        return pages.filter { it >= u.page && it < next }.ifEmpty { listOf(u.page) }
    }
}

/** 判对（和网页 math.js 的 ansEq / ansAll 一样）。 */
object BankCheck {
    fun normA(v: String) = v.replace(Regex("\\s"), "").replace('∶', ':').replace('−', '-').replace('－', '-').replace('／', '/').replace('％', '%')

    private fun gcd(a0: Long, b0: Long): Long { var a = kotlin.math.abs(a0); var b = kotlin.math.abs(b0); while (b != 0L) { val t = a % b; a = b; b = t }; return a }

    /** 字符串 → 有理数（分子, 分母），已约分；不是数返回 null。 */
    fun ratV(s0: String): Pair<Long, Long>? {
        var s = normA(s0); var neg = 1L
        if (s.startsWith("-")) { neg = -1; s = s.drop(1) }
        var n: Long; var d: Long
        val mixed = Regex("^(\\d+)又(\\d+)/(\\d+)$").find(s)
        val frac = Regex("^(\\d+)/(\\d+)$").find(s)
        val dec = Regex("^(\\d*)(?:\\.(\\d+))?(%?)$").find(s)
        if (mixed != null) {
            d = mixed.groupValues[3].toLongOrNull() ?: return null
            n = (mixed.groupValues[1].toLongOrNull() ?: return null) * d + (mixed.groupValues[2].toLongOrNull() ?: return null)
        } else if (frac != null) {
            n = frac.groupValues[1].toLongOrNull() ?: return null; d = frac.groupValues[2].toLongOrNull() ?: return null
        } else if (dec != null && (dec.groupValues[1].isNotEmpty() || dec.groupValues[2].isNotEmpty())) {
            val f = dec.groupValues[2]
            if ((dec.groupValues[1] + f).length > 17) return null
            n = (dec.groupValues[1].ifEmpty { "0" } + f).toLong()
            d = 1L; repeat(f.length) { d *= 10 }; if (dec.groupValues[3].isNotEmpty()) d *= 100
        } else return null
        if (d == 0L) return null
        val g = gcd(n, d).takeIf { it != 0L } ?: 1L
        return (neg * n / g) to (d / g)
    }

    private fun ratEq(x: Pair<Long, Long>?, y: Pair<Long, Long>?) = x != null && y != null && x.first * y.second == y.first * x.second

    private fun fracLowest(s0: String, p: BProb): Boolean {
        val s = normA(s0).removePrefix("-")
        val v = ratV(s) ?: return false
        if (Regex("^\\d+$").matches(s)) return true
        Regex("^(\\d+)又(\\d+)/(\\d+)$").find(s)?.let { m ->
            val w = m.groupValues[1].toLong(); val a = m.groupValues[2].toLong(); val b = m.groupValues[3].toLong()
            return p.mixed != false && w > 0 && a > 0 && a < b && gcd(a, b) == 1L
        }
        Regex("^(\\d+)/(\\d+)$").find(s)?.let { m ->
            val a = m.groupValues[1].toLong(); val b = m.groupValues[2].toLong()
            return v.second != 1L && gcd(a, b) == 1L && !(p.mixed == true && a > b)
        }
        return false
    }

    private fun num(s: String) = normA(s).toDoubleOrNull()

    fun eq(v: String, a: String, p: BProb): Boolean = when (p.eq) {
        "text" -> normA(v) == normA(a)
        "value" -> ratEq(ratV(v), ratV(a)) || normA(v) == normA(a)
        "frac" -> ratEq(ratV(v), ratV(a)) && fracLowest(v, p)
        "ratio" -> {
            val r = Regex("^(\\d+(?:\\.\\d+)?):(\\d+(?:\\.\\d+)?)$")
            val m = r.find(normA(v)); val w = r.find(normA(a))
            if (m == null || w == null) false else {
                val m1 = m.groupValues[1].toDouble(); val m2 = m.groupValues[2].toDouble(); val w1 = w.groupValues[1].toDouble(); val w2 = w.groupValues[2].toDouble()
                if (m2 == 0.0 || w2 == 0.0 || kotlin.math.abs(m1 * w2 - w1 * m2) > 1e-9) false
                else !p.lowest || (Regex("^\\d+$").matches(m.groupValues[1]) && Regex("^\\d+$").matches(m.groupValues[2]) && gcd(m.groupValues[1].toLong(), m.groupValues[2].toLong()) == 1L)
            }
        }
        else -> (num(v) != null && num(v) == num(a)) || normA(v) == normA(a)
    }

    fun all(vals: List<String>, p: BProb): Boolean {
        if (vals.size != p.a.size) return false
        if (p.eq == "set") {
            val A = p.a.map(::normA).sorted(); val V = vals.map(::normA).sorted()
            return A.indices.all { i -> A[i] == V[i] || (num(A[i]) != null && num(A[i]) == num(V[i])) }
        }
        return vals.indices.all { eq(vals[it], p.a[it], p) }
    }

    /** 朗读用：⟨2|1|3⟩ → 二又三分之一，⟦⟧ → 几。 */
    fun speakable(s: String): String = s.replace(Regex("⟨([^|⟩]*)\\|([^|⟩]*)\\|([^⟩]*)⟩")) { m ->
        (if (m.groupValues[1].isNotEmpty()) m.groupValues[1] + "又" else "") + m.groupValues[3] + "分之" + m.groupValues[2]
    }.replace("⟦⟧", "几").replace("（ ）", "几")

    /** 显示成一行文字：⟨2|1|3⟩ → 2又1/3。 */
    fun plain(s: String): String = s.replace(Regex("⟨([^|⟩]*)\\|([^|⟩]*)\\|([^⟩]*)⟩")) { m ->
        (if (m.groupValues[1].isNotEmpty()) m.groupValues[1] + "又" else "") + m.groupValues[2] + "/" + m.groupValues[3]
    }
}
