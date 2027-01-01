package com.ailearn.xiaomo.data

import android.content.Context
import com.ailearn.xiaomo.learn.Ans
import com.ailearn.xiaomo.learn.Bkt
import com.ailearn.xiaomo.learn.Bug
import com.ailearn.xiaomo.learn.Diagnosis
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.SubItem
import com.ailearn.xiaomo.learn.Subtraction
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.time.LocalDate

data class SkillState(val pL: Double = Bkt.default.l0, val n: Int = 0, val ok: Int = 0, val last: Long = 0)

/** 某个误区的证据：hits = 答案对上这个误区的次数；against = 能暴露它的题却答对了的次数。 */
data class BugState(val hits: Int = 0, val against: Int = 0, val examples: List<String> = emptyList(), val last: Long = 0) {
    val suspected: Boolean get() = hits >= 1 && hits > against
    val confirmed: Boolean get() = hits >= 2 && hits >= 2 * against
    val resolved: Boolean get() = hits >= 1 && against >= hits + 3
}

/** 记忆卡片（字、词、单词）：莱特纳盒子 0..6，盒子越大下次复习隔得越久。 */
data class ItemState(val b: Int = 0, val due: Long = 0, val ok: Int = 0, val bad: Int = 0, val last: Long = 0)

data class DayStats(val answered: Int = 0, val correct: Int = 0, val sureWrong: Int = 0, val unsureRight: Int = 0)

data class LearnerState(
    val skills: Map<String, SkillState> = emptyMap(),
    val bugs: Map<String, BugState> = emptyMap(),
    val items: Map<String, ItemState> = emptyMap(),
    val done: Set<String> = emptySet(),          // 做完过的活动（长期），如 yw:5:write
    val cur: Map<String, Int> = emptyMap(),      // 每科学校正在学的单元 yw/sx/en
    val day: String = "",
    val doneStops: Set<String> = emptySet(),     // 今天旅程里完成的站
    val stats: DayStats = DayStats(),
    val greeting: String = "",
    val plan: Map<String, String> = emptyMap(),  // 今天锁定的计划（进了攻关就不再变）
    val stars: Map<String, Int> = emptyMap(),    // 闯关：每一关得过的最多星星（1～3）
) {
    val totalStars: Int get() = stars.values.sum()
    fun pL(id: String): Double = skills[id]?.pL ?: Bkt.default.l0

    /** 掌握：掌握概率到 95%，而且独立做对过至少 3 题。 */
    fun mastered(id: String): Boolean = pL(id) >= Bkt.MASTERED && (skills[id]?.ok ?: 0) >= 3
    /** 学校正在学的单元（每本书各记各的）。 */
    fun unit(subj: String): Int = cur[com.ailearn.xiaomo.content.Shelf.key("$subj:")] ?: cur[subj].takeIf { com.ailearn.xiaomo.content.Shelf.isHome(subj) }
        ?: if (subj == "en" && com.ailearn.xiaomo.content.Shelf.isHome("en")) 0 else 1
    /** 做没做过、得了几颗星：按现在用的那本书记（编号见 Shelf.key）。 */
    fun isDone(key: String) = com.ailearn.xiaomo.content.Shelf.key(key) in done
    fun star(ref: String): Int = stars[com.ailearn.xiaomo.content.Shelf.key(ref)] ?: 0
    val planSkill: String get() = plan["sx"].orEmpty()

    fun forToday(): LearnerState {
        val t = LocalDate.now().toString()
        return if (day == t) this else copy(day = t, doneStops = emptySet(), stats = DayStats(), greeting = "", plan = emptyMap())
    }
}

object Srs {
    private val INT = intArrayOf(0, 1, 2, 4, 8, 16, 32)   // 盒子对应的间隔天数
    fun next(s: ItemState?, ok: Boolean, now: Long): ItemState {
        val cur = s ?: ItemState()
        val b = if (ok) minOf(6, cur.b + 1) else 0   // 错了放回 0 号盒，下次热身马上再见
        return ItemState(b, now + INT[b] * 86_400_000L - 3_600_000L, cur.ok + if (ok) 1 else 0, cur.bad + if (ok) 0 else 1, now)
    }
}

/** 学情模型，存成 filesDir/learner.json，只在手机里。 */
class LearnerRepository(ctx: Context) {
    private val file = File(ctx.filesDir, "learner.json")
    private val _state = MutableStateFlow(load().forToday())
    val state: StateFlow<LearnerState> = _state.asStateFlow()

    @Synchronized
    private fun update(fn: (LearnerState) -> LearnerState) {
        val next = fn(_state.value.forToday())
        _state.value = next
        runCatching { file.writeText(toJson(next).toString()) }
    }

    /**
     * 记一次作答（任何科目）。sure：孩子自己说的“确定 / 不太确定”，没问过就是 null（选择题、写字）。
     * hinted：用过教具或看过提示；firstTry：这道题第一次作答。
     * 掌握度只用独立作答；误区证据只看第一次作答；记忆卡片按对错调整盒子。
     */
    /** 复习时答对一个到期的字词卡片（闯关发金币用）。 */
    var onDueRight: (() -> Unit)? = null

    fun recordQ(q: Q, given: String, correct: Boolean, sure: Boolean?, hinted: Boolean, firstTry: Boolean, bugIn: String?) {
        val wasDue = q.item?.let { _state.value.items[it] }?.let { it.due <= System.currentTimeMillis() } == true
        recordQ0(q, given, correct, sure, hinted, firstTry, bugIn)
        if (wasDue && correct && firstTry && !hinted) onDueRight?.invoke()
    }

    private fun recordQ0(q: Q, given: String, correct: Boolean, sure: Boolean?, hinted: Boolean, firstTry: Boolean, bugIn: String?) = update { s ->
        val bug = bugIn.takeIf { !correct }
        val now = System.currentTimeMillis()
        var skills = s.skills
        q.skill?.let { id ->
            val sk = skills[id] ?: SkillState()
            // 选择题能蒙对：3 个选项蒙对的机会是 1/3，不能当作和填数一样强的证据
            val p = when (val a = q.ans) { is Ans.Choice -> Bkt.default.copy(guess = 1.0 / a.opts.size.coerceAtLeast(2)); is Ans.Num -> Bkt.default }
            // 看过提示后的重试不算证据，也不算一次新的练习机会
            val pL = if (firstTry) Bkt.update(sk.pL, correct, hinted, p) else sk.pL
            skills = skills + (id to sk.copy(pL = pL, n = sk.n + if (firstTry) 1 else 0,
                ok = sk.ok + if (correct && !hinted && firstTry) 1 else 0, last = now))
        }
        val bugs = s.bugs.toMutableMap()
        if (firstTry) {
            val canReveal = when (val a = q.ans) { is Ans.Choice -> a.bugs.values.toSet(); is Ans.Num -> a.bugs.values.toSet() }
            for (id in canReveal) {
                val b = bugs[id] ?: BugState()
                bugs[id] = when {
                    id == bug -> b.copy(hits = b.hits + 1, examples = (listOf(exampleOf(q, given)) + b.examples).distinct().take(4), last = now)
                    correct && !hinted -> b.copy(against = b.against + 1)
                    else -> b
                }
            }
        }
        val items = q.item?.let { s.items + (it to Srs.next(s.items[it], correct && firstTry, now)) } ?: s.items
        val st = s.stats
        s.copy(skills = skills, bugs = bugs, items = items, stats = if (!firstTry) st else st.copy(
            answered = st.answered + 1, correct = st.correct + if (correct && !hinted) 1 else 0,
            sureWrong = st.sureWrong + if (sure == true && !correct) 1 else 0, unsureRight = st.unsureRight + if (sure == false && correct) 1 else 0,
        ))
    }

    /** 给家长看的一条证据。图形选择题的选项叫“图1”这类名字，家长看不懂，换成说明。 */
    private fun exampleOf(q: Q, given: String): String {
        val pic = (q.ans as? Ans.Choice)?.vis?.isNotEmpty() == true
        return (q.big ?: q.prompt).take(24) + " → " + if (pic) "选了错的图" else given
    }

    /** 第一次学到的字词：放进 0 号盒，下次热身就能复习到。 */
    fun touch(ids: Collection<String>) = update { s ->
        val add = ids.filter { it !in s.items }.associateWith { ItemState(due = System.currentTimeMillis() + 6 * 3_600_000L) }
        if (add.isEmpty()) s else s.copy(items = s.items + add)
    }

    fun due(now: Long = System.currentTimeMillis()): List<String> =
        _state.value.items.filter { it.value.due <= now }.entries.sortedBy { it.value.due }.map { it.key }

    fun markDone(key0: String) { val key = com.ailearn.xiaomo.content.Shelf.key(key0); update { it.copy(done = it.done + key) } }
    /** 记下这一关的星星，只保留最好的一次。 */
    fun saveStars(ref0: String, n: Int) = com.ailearn.xiaomo.content.Shelf.key(ref0).let { ref -> update { s ->
        if ((s.stars[ref] ?: 0) >= n) s.copy(done = s.done + ref) else s.copy(stars = s.stars + (ref to n.coerceIn(1, 3)), done = s.done + ref) }
    }
    fun markStop(id: String) = update { it.copy(doneStops = it.doneStops + id) }
    fun setCur(subj: String, n: Int) = update { s ->
        val k = if (com.ailearn.xiaomo.content.Shelf.isHome(subj)) subj else com.ailearn.xiaomo.content.Shelf.key("$subj:")
        s.copy(cur = s.cur + (k to n))
    }
    /** 换了书：今天这一科锁定的活动作废，重新排。 */
    fun clearPlan(subj: String) = update { it.copy(plan = it.plan - subj) }
    fun setPlan(subj: String, ref: String) = update { if (subj in it.plan) it else it.copy(plan = it.plan + (subj to ref)) }
    fun ensurePlan(skillId: String) = setPlan("sx", skillId)
    fun setGreeting(text: String) = update { it.copy(greeting = text) }
    fun clear() = update { LearnerState(cur = it.cur).forToday() }   // 星星也一起清掉

    /** 找错、验算这类活动：只更新某个知识点的掌握度。 */
    fun recordSkill(skillId: String, correct: Boolean) = update { s ->
        val sk = s.skills[skillId] ?: SkillState()
        s.copy(skills = s.skills + (skillId to sk.copy(pL = Bkt.update(sk.pL, correct), n = sk.n + 1, ok = sk.ok + if (correct) 1 else 0, last = System.currentTimeMillis())))
    }

    /** 退位减法复习（二年级内容）：误区按减法错误规则精确判断。 */
    fun recordAnswer(item: SubItem, given: Int, sure: Boolean, hinted: Boolean, firstTry: Boolean): Diagnosis {
        val d = Subtraction.diagnose(item, given)
        val now = System.currentTimeMillis()
        update { s ->
            val sk = s.skills[item.skill.id] ?: SkillState()
            val skills = s.skills + (item.skill.id to sk.copy(
                pL = if (firstTry) Bkt.update(sk.pL, d.correct, hinted) else sk.pL, n = sk.n + if (firstTry) 1 else 0,
                ok = sk.ok + if (d.correct && !hinted && firstTry) 1 else 0, last = now,
            ))
            val bugs = s.bugs.toMutableMap()
            for (bug in Bug.entries) {
                if (!Subtraction.reveals(item, bug) || !firstTry) continue
                val b = bugs[bug.id] ?: BugState()
                bugs[bug.id] = when {
                    bug in d.bugs -> b.copy(hits = b.hits + 1, examples = (listOf("${item.text} = $given") + b.examples).distinct().take(4), last = now)
                    d.correct && !hinted -> b.copy(against = b.against + 1)
                    else -> b
                }
            }
            val st = s.stats
            s.copy(skills = skills, bugs = bugs, stats = if (!firstTry) st else st.copy(
                answered = st.answered + 1, correct = st.correct + if (d.correct && !hinted) 1 else 0,
                sureWrong = st.sureWrong + if (sure && !d.correct) 1 else 0, unsureRight = st.unsureRight + if (!sure && d.correct) 1 else 0,
            ))
        }
        return d
    }

    private fun load(): LearnerState = runCatching { fromJson(JSONObject(file.readText())) }.getOrElse { LearnerState() }

    private fun toJson(s: LearnerState): JSONObject = JSONObject()
        .put("skills", JSONObject().apply { s.skills.forEach { (k, v) -> put(k, JSONArray(listOf(v.pL, v.n, v.ok, v.last))) } })
        .put("bugs", JSONObject().apply { s.bugs.forEach { (k, v) -> put(k, JSONObject().put("h", v.hits).put("a", v.against).put("t", v.last).put("ex", JSONArray(v.examples))) } })
        .put("items", JSONObject().apply { s.items.forEach { (k, v) -> put(k, JSONArray(listOf(v.b, v.due, v.ok, v.bad, v.last))) } })
        .put("done", JSONArray(s.done.toList())).put("cur", JSONObject(s.cur as Map<*, *>))
        .put("day", s.day).put("stops", JSONArray(s.doneStops.toList())).put("greeting", s.greeting).put("plan", JSONObject(s.plan as Map<*, *>))
        .put("stats", JSONArray(listOf(s.stats.answered, s.stats.correct, s.stats.sureWrong, s.stats.unsureRight)))
        .put("stars", JSONObject(s.stars as Map<*, *>))

    private fun fromJson(j: JSONObject): LearnerState {
        fun <T> obj(k: String, f: (JSONObject, String) -> T): Map<String, T> =
            j.optJSONObject(k)?.let { o -> o.keys().asSequence().associateWith { f(o, it) } } ?: emptyMap()
        fun strs(k: String) = j.optJSONArray(k)?.let { a -> List(a.length()) { a.getString(it) }.toSet() } ?: emptySet()
        val st = j.optJSONArray("stats")
        return LearnerState(
            skills = obj("skills") { o, k -> o.getJSONArray(k).let { SkillState(it.getDouble(0), it.getInt(1), it.getInt(2), it.getLong(3)) } },
            bugs = obj("bugs") { o, k -> o.getJSONObject(k).let { b -> BugState(b.optInt("h"), b.optInt("a"),
                b.optJSONArray("ex")?.let { a -> List(a.length()) { a.getString(it) } } ?: emptyList(), b.optLong("t")) } },
            items = obj("items") { o, k -> o.getJSONArray(k).let { ItemState(it.getInt(0), it.getLong(1), it.getInt(2), it.getInt(3), it.getLong(4)) } },
            done = strs("done"), cur = obj("cur") { o, k -> o.getInt(k) }, day = j.optString("day"), doneStops = strs("stops"),
            greeting = j.optString("greeting"), plan = obj("plan") { o, k -> o.getString(k) },
            stats = if (st == null) DayStats() else DayStats(st.getInt(0), st.getInt(1), st.getInt(2), st.getInt(3)),
            stars = obj("stars") { o, k -> o.getInt(k) },
        )
    }
}

/** 给大模型看的学情摘要：短、具体，不含身份信息。 */
fun LearnerState.summaryForAgent(): String {
    val lines = mutableListOf<String>()
    MathCurriculum.skills.forEach { sk ->
        val st = skills[sk.id] ?: return@forEach
        lines += "数学「${sk.name}」：掌握度 ${(st.pL * 100).toInt()}%，做过 ${st.n} 题"
    }
    bugs.forEach { (id, b) ->
        val info = MathCurriculum.bug(id) ?: return@forEach
        if (b.suspected && !b.resolved) lines += "可能的误区「${info.title}」：${info.parent}"
    }
    val hard = items.filter { it.value.bad >= 2 }.keys.take(8).map { it.substringAfterLast(':') }
    if (hard.isNotEmpty()) lines += "容易忘的字词：${hard.joinToString("、")}"
    if (stats.answered > 0) lines += "今天做了 ${stats.answered} 题，一次做对 ${stats.correct} 题"
    return if (lines.isEmpty()) "还没有学习记录。" else lines.take(14).joinToString("\n")
}
