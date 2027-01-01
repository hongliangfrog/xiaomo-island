package com.ailearn.xiaomo.learn

enum class Subject(val zh: String) { MATH("数学"), CHINESE("语文"), ENGLISH("英语") }

/** 知识点。prereq 是前置知识点，组成一张先修关系图。 */
data class Skill(
    val id: String,
    val name: String,
    val short: String,
    val subject: Subject,
    val prereq: List<String>,
    val desc: String,
)

object Skills {
    val SUB0 = Skill("sub0", "三位数减法（不退位）", "不退位", Subject.MATH, emptyList(), "每一位都够减，直接减")
    val SUB1 = Skill("sub1", "退位减法（借一次）", "借一次", Subject.MATH, listOf("sub0"), "个位不够减，从十位借 1 当 10")
    val SUB2 = Skill("sub2", "连续退位减法", "连续借", Subject.MATH, listOf("sub1"), "个位、十位都不够减，要借两次")
    val SUBZ = Skill("subz", "中间有 0 的退位减法", "中间有 0", Subject.MATH, listOf("sub2"), "十位是 0 借不出，要先从百位借")
    val CHECK = Skill("check", "用加法验算", "验算", Subject.MATH, listOf("sub1"), "差 + 减数 = 被减数，就算对了")

    /** 减法这条线，从易到难。 */
    val chain = listOf(SUB0, SUB1, SUB2, SUBZ)
    val all = chain + CHECK

    fun byId(id: String): Skill? = all.firstOrNull { it.id == id }
}

/** 贝叶斯知识追踪（Corbett & Anderson 1994）：每答一题，更新"已经掌握"的概率。 */
object Bkt {
    data class Params(val l0: Double = 0.2, val learn: Double = 0.15, val guess: Double = 0.1, val slip: Double = 0.1)

    const val MASTERED = 0.95
    val default = Params()

    /** hinted=true：用了提示（比如方块）才答对，不当作"会了"的证据，只算练了一次。 */
    fun update(pL: Double, correct: Boolean, hinted: Boolean = false, p: Params = default): Double {
        val post = when {
            hinted -> pL
            correct -> pL * (1 - p.slip) / (pL * (1 - p.slip) + (1 - pL) * p.guess)
            else -> pL * p.slip / (pL * p.slip + (1 - pL) * (1 - p.guess))
        }
        return (post + (1 - post) * p.learn).coerceIn(0.001, 0.999)
    }
}
