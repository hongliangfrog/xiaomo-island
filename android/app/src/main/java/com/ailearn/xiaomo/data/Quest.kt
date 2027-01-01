package com.ailearn.xiaomo.data

import android.content.Context
import androidx.compose.runtime.mutableStateOf
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.time.LocalDate

/** 一件装备（和网页版 web/shared/quest-items.js 一样的目录）。 */
data class Item(val id: String, val name: String, val tier: Int, val price: Int) {
    val slot: String get() = id.substringBefore('_')
}
data class Tier(val n: String, val c: Long, val need: Int)

object Gear {
    val SLOTS = listOf("hat" to "帽子", "outfit" to "衣服", "cape" to "披风", "hand" to "手持", "back" to "背饰", "shoes" to "鞋子",
        "pet" to "宠物", "base" to "底座", "aura" to "光环", "hair" to "发型")
    /**
     * 品阶：过了几关解锁。网页一关是 4～5 步（听读、找字、默写……），App 里每一步就是一关，所以门槛乘 4。
     */
    val TIERS = listOf(Tier("", 0, 0), Tier("普通", 0xFF9AA3AD, 0), Tier("精良", 0xFF2FA58A, 16), Tier("稀有", 0xFF3D8FD1, 48),
        Tier("史诗", 0xFF8E6BCF, 100), Tier("传说", 0xFFE5A21B, 180))
    val ITEMS = listOf(
        Item("hair_short", "短发", 1, 0), Item("hair_pony", "马尾辫", 1, 0), Item("hair_bun", "丸子头", 1, 0),
        Item("hat_cap", "红色鸭舌帽", 1, 80), Item("hat_explorer", "探险家草帽", 2, 200), Item("hat_grad", "学士帽", 3, 450), Item("hat_helmet", "骑士头盔", 4, 900),
        Item("hat_crown", "宝石王冠", 5, 1800), Item("hat_star", "星辰王冠", 5, 2600),
        Item("outfit_tee", "蓝色T恤", 1, 0), Item("outfit_overall", "背带裤", 1, 120), Item("outfit_explorer", "探险服", 2, 260), Item("outfit_armor", "银色铠甲", 3, 600),
        Item("outfit_robe", "星空魔法袍", 4, 1200), Item("outfit_gold", "黄金战甲", 5, 2400),
        Item("cape_red", "红披风", 2, 220), Item("cape_silk", "蓝丝绸披风", 3, 520), Item("cape_gold", "金色披风", 4, 1100), Item("cape_star", "银河披风", 5, 2200),
        Item("hand_pencil", "大铅笔", 1, 60), Item("hand_brush", "神笔", 2, 180), Item("hand_wand", "魔法棒", 3, 420), Item("hand_sword", "勇者之剑", 4, 950), Item("hand_staff", "星辰法杖", 5, 2000),
        Item("back_bag", "小书包", 1, 100), Item("back_rocket", "火箭背包", 3, 700), Item("back_angel", "天使翅膀", 4, 1400), Item("back_phoenix", "凤凰之翼", 5, 2800),
        Item("shoes_sneaker", "小白鞋", 1, 0), Item("shoes_boot", "探险靴", 2, 160), Item("shoes_gold", "黄金靴", 4, 800), Item("shoes_wing", "飞翼靴", 5, 1600),
        Item("pet_ink", "小墨", 1, 150), Item("pet_cat", "橘猫", 2, 300), Item("pet_panda", "熊猫宝宝", 3, 650), Item("pet_dragon", "小青龙", 4, 1300), Item("pet_phoenix", "小凤凰", 5, 3000),
        Item("base_grass", "草地", 1, 0), Item("base_stone", "石台", 2, 140), Item("base_cloud", "云朵", 3, 500), Item("base_crystal", "水晶台", 4, 1000), Item("base_gold", "黄金台座", 5, 2000),
        Item("aura_spark", "星光", 3, 600), Item("aura_rainbow", "彩虹光环", 4, 1500), Item("aura_gold", "金色光柱", 5, 3200),
    )
    val ITEM = ITEMS.associateBy { it.id }
    /** 宝箱按这个顺序送装备（传说级只能用金币买）。 */
    val GIFTS = listOf("hand_pencil", "hat_cap", "back_bag", "pet_ink", "base_stone", "outfit_overall", "shoes_boot", "hand_brush", "hat_explorer", "cape_red",
        "outfit_explorer", "pet_cat", "hat_grad", "hand_wand", "base_cloud", "cape_silk", "aura_spark", "outfit_armor", "pet_panda", "back_rocket",
        "hat_helmet", "hand_sword", "shoes_gold", "base_crystal", "cape_gold", "outfit_robe", "pet_dragon", "back_angel", "aura_rainbow")
    /** 叠图的前后顺序：底座在最下，背饰、披风在身体后面，宠物在最前。 */
    val LAYERS = listOf("base", "back", "cape", "body", "shoes", "outfit", "hair", "hat", "hand", "pet")
    /** 每过几关开一个宝箱（网页是每关一个；App 的关小，4 关一个）。 */
    const val CHEST_EVERY = 4
}

data class QuestState(
    val coins: Int = 0, val earned: Int = 0, val giftIdx: Int = 0, val cleared: Int = 0,
    val owned: Set<String> = setOf("hair_short", "hair_pony", "hair_bun", "outfit_tee", "shoes_sneaker", "base_grass"),
    val eq: Map<String, String> = mapOf("hair" to "hair_short", "outfit" to "outfit_tee", "shoes" to "shoes_sneaker", "base" to "base_grass"),
    val day: String = "", val reviewCoins: Int = 0, val log: List<Triple<Long, Int, String>> = emptyList(),
)

/** 一次奖励：金币、开宝箱送的装备（没有就是 null）。 */
data class Reward(val coins: Int, val gift: Item?, val why: String, val chest: Boolean)

/**
 * 闯关的金币和装备（网页版 web/shared/quest.js 的 Quest，三科共用一个人物）。存 filesDir/quest.json，只在手机里。
 * 赚金币：第一次过关 8 + 星星×4；补到更多星星每颗 +4；每过 4 关开一个宝箱，按顺序送一件装备（送完了改送 30 金币）；
 * 热身复习里答对一个到期的字词 +3，一天最多 60。
 */
class QuestRepository(ctx: Context) {
    private val file = File(ctx.filesDir, "quest.json")
    val state = mutableStateOf(load())
    /** 刚得到的奖励（AppRoot 盖一层宝箱动画），看完置空。 */
    val reward = mutableStateOf<Reward?>(null)

    fun tierOpen(t: Int) = state.value.cleared >= Gear.TIERS[t].need

    @Synchronized
    private fun update(fn: (QuestState) -> QuestState) {
        val n = fn(state.value)
        state.value = n
        runCatching { file.writeText(toJson(n).toString()) }
    }

    private fun addLog(s: QuestState, n: Int, why: String) = (listOf(Triple(System.currentTimeMillis(), n, why)) + s.log).take(60)

    /** 一关做完：oldStars 是以前得过的星星（0 = 第一次过关）。 */
    fun level(oldStars: Int, stars: Int, title: String) {
        if (stars <= oldStars) return
        var gift: Item? = null; var chest = false
        update { s ->
            var coins = if (oldStars == 0) 8 + stars * 4 else (stars - oldStars) * 4
            var gi = s.giftIdx; var owned = s.owned; var eq = s.eq
            val cleared = s.cleared + if (oldStars == 0) 1 else 0
            if (oldStars == 0 && cleared % Gear.CHEST_EVERY == 0) {
                chest = true
                while (gi < Gear.GIFTS.size && Gear.GIFTS[gi] in owned) gi++
                if (gi < Gear.GIFTS.size) {
                    val g = Gear.ITEM[Gear.GIFTS[gi++]]!!
                    gift = g; owned = owned + g.id
                    val cur = eq[g.slot]?.let { Gear.ITEM[it] }
                    if (cur == null || cur.tier <= g.tier) eq = eq + (g.slot to g.id)
                } else coins += 30
            }
            s.copy(coins = s.coins + coins, earned = s.earned + coins, giftIdx = gi, owned = owned, eq = eq, cleared = cleared,
                log = addLog(s, coins, if (oldStars == 0) "过关：$title" else "多拿星星：$title"))
        }
        val extra = if (chest && gift == null) 30 else 0
        val got = if (oldStars == 0) (8 + stars * 4 + extra) else ((stars - oldStars) * 4)
        reward.value = Reward(got, gift, title, chest)
    }

    /** 复习里答对一个到期的字词。 */
    fun review() = update { s ->
        val t = LocalDate.now().toString()
        val rc = if (s.day == t) s.reviewCoins else 0
        if (rc >= 60) s.copy(day = t, reviewCoins = rc) else s.copy(day = t, reviewCoins = rc + 3, coins = s.coins + 3, earned = s.earned + 3, log = addLog(s, 3, "复习答对"))
    }

    /** 买装备：返回 null 是买到了，否则是买不了的原因。 */
    fun buy(id: String): String? {
        val it = Gear.ITEM[id] ?: return "没有这件"
        val s = state.value
        if (id in s.owned) return null
        if (!tierOpen(it.tier)) return "再过 ${Gear.TIERS[it.tier].need - s.cleared} 关，就能解锁${Gear.TIERS[it.tier].n}装备"
        if (s.coins < it.price) return "金币还差 ${it.price - s.coins}，去闯关赚金币吧！"
        update { q -> q.copy(coins = q.coins - it.price, owned = q.owned + id, log = addLog(q, -it.price, "买了${it.name}")) }
        return null
    }

    /** 穿上 / 脱下（发型只能换，不能不要）。 */
    fun equip(id: String) {
        val it = Gear.ITEM[id] ?: return
        update { s ->
            if (id !in s.owned) s
            else if (s.eq[it.slot] == id && it.slot != "hair") s.copy(eq = s.eq - it.slot)
            else s.copy(eq = s.eq + (it.slot to id))
        }
    }

    fun clear() = update { QuestState() }

    private fun load(): QuestState = runCatching {
        val j = JSONObject(file.readText())
        fun strs(k: String) = j.optJSONArray(k)?.let { a -> List(a.length()) { a.getString(it) }.toSet() }
        QuestState(
            j.optInt("coins"), j.optInt("earned"), j.optInt("giftIdx"), j.optInt("cleared"),
            strs("owned") ?: QuestState().owned,
            j.optJSONObject("eq")?.let { o -> o.keys().asSequence().associateWith { o.getString(it) } } ?: QuestState().eq,
            j.optString("day"), j.optInt("rc"),
            j.optJSONArray("log")?.let { a -> List(a.length()) { a.getJSONArray(it).let { e -> Triple(e.getLong(0), e.getInt(1), e.getString(2)) } } } ?: emptyList(),
        )
    }.getOrElse { QuestState() }

    private fun toJson(s: QuestState) = JSONObject().put("coins", s.coins).put("earned", s.earned).put("giftIdx", s.giftIdx).put("cleared", s.cleared)
        .put("owned", JSONArray(s.owned.toList())).put("eq", JSONObject(s.eq as Map<*, *>)).put("day", s.day).put("rc", s.reviewCoins)
        .put("log", JSONArray(s.log.map { JSONArray(listOf(it.first, it.second, it.third)) }))
}
