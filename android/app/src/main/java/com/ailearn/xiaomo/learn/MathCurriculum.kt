package com.ailearn.xiaomo.learn

import com.ailearn.xiaomo.learn.math.Codes
import com.ailearn.xiaomo.learn.math.Combo
import com.ailearn.xiaomo.learn.math.Expr
import com.ailearn.xiaomo.learn.math.Frac
import com.ailearn.xiaomo.learn.math.Geo
import com.ailearn.xiaomo.learn.math.Length
import com.ailearn.xiaomo.learn.math.Mass
import com.ailearn.xiaomo.learn.math.Mul
import com.ailearn.xiaomo.learn.math.Views
import kotlin.random.Random

/** tip：开始练这个知识点时小墨说的话，为空就用单元的介绍。只说怎么想，不说规则答案。 */
data class MathSkill(val id: String, val name: String, val unit: Int, val gen: (Random) -> Q, val tip: String = "")
data class MathUnit(val n: Int, val label: String, val title: String, val page: Int, val icon: String, val intro: String, val skills: List<MathSkill>)

/** 人教版数学三年级上册（2024 审定）的单元、知识点和误区库。 */
object MathCurriculum {
    private fun s(id: String, name: String, unit: Int, gen: (Random) -> Q, tip: String = "") = MathSkill(id, name, unit, gen, tip)

    val units: List<MathUnit> = listOf(
        MathUnit(1, "一", "观察物体", 1, "🧊", "从不同方向看，看到的形状可能不一样。", listOf(
            s("v_dir", "从前面、左面、上面看", 1, Views::dir),
            s("v_solid", "看一个面猜立体图形", 1, Views::solid, "只看到一个面，能确定是哪个立体图形吗？想一想再选。"),
            s("v_net", "正方体的展开图", 1, Views::net, "在脑子里把它一面一面折起来，看能不能围成一个正方体。"))),
        MathUnit(2, "二", "混合运算", 6, "🧮", "先算什么、后算什么，是有道理的。", listOf(
            s("e_same", "同级运算从左往右", 2, Expr::same), s("e_two", "先乘除，后加减", 2, Expr::two),
            s("e_par", "有括号先算括号里", 2, Expr::paren), s("e_word", "列综合算式解决问题", 2, Expr::word))),
        MathUnit(3, "三", "毫米、分米和千米", 20, "📏", "量一量、估一估，建立长度的感觉。", listOf(
            s("l_mm", "用毫米量长度", 3, Length::ruler), s("l_conv", "长度单位换算", 3, Length::conv),
            s("l_unit", "选择合适的长度单位", 3, Length::unit), s("l_km", "认识千米", 3, Length::km))),
        MathUnit(4, "综合与实践", "曹冲称象的故事", 31, "🐘", "等量的等量相等；克、千克、吨。", listOf(
            s("w_unit", "选择合适的质量单位", 4, Mass::unit), s("w_conv", "质量单位换算", 4, Mass::conv), s("w_swap", "等量替换", 4, Mass::swap))),
        MathUnit(5, "四", "多位数乘一位数", 39, "✖️", "满几十就向前一位进几。", listOf(
            s("x_oral", "口算乘法", 5, Mul::oral), s("x_col", "笔算乘法（进位）", 5, Mul::col), s("x_zero", "因数中间或末尾有 0", 5, Mul::zero),
            s("x_est", "乘法估算", 5, Mul::est), s("x_word", "用乘法解决问题", 5, Mul::word))),
        MathUnit(6, "综合与实践", "数字编码", 57, "🔢", "数字不只表示多少，还能表示信息。", listOf(s("c_code", "读懂数字编码", 6, { r -> if (r.nextBoolean()) Codes.id(r) else Codes.school(r) }))),
        MathUnit(7, "五", "线和角", 61, "📐", "角的大小看张口，跟边的长短没关系。", listOf(
            s("g_line", "线段、射线、直线", 7, Geo::line), s("g_size", "比较角的大小", 7, Geo::size), s("g_kind", "锐角、直角、钝角", 7, Geo::kind), s("g_count", "数线段", 7, Geo::count))),
        MathUnit(8, "六", "分数的初步认识", 73, "🍕", "先平均分，才能用分数表示。", listOf(
            s("f_unit", "认识几分之一", 8, Frac::unit), s("f_part", "认识几分之几", 8, Frac::part), s("f_cmp", "分数比大小", 8, Frac::cmp),
            s("f_add", "同分母分数加减", 8, Frac::add), s("f_set", "求一个整体的几分之几", 8, Frac::set))),
        // 第七单元是复习单元：交错复习用全册的知识点；单元里新学的只有数学广角"搭配问题"
        MathUnit(9, "七", "复习与关联", 92, "🔗", "把学过的知识连起来，混在一起练。", listOf(
            s("m_combo", "搭配问题", 9, Combo::gen, "一件一件有序地配，就不会重复，也不会漏掉。"))),
    )

    /** 复习单元（第七单元）：交错复习、泡泡大挑战用全册的知识点。 */
    const val REVIEW_UNIT = 9

    val skills: List<MathSkill> = units.flatMap { it.skills }
    fun skill(id: String) = skills.firstOrNull { it.id == id }
    fun unit(n: Int) = units.firstOrNull { it.n == n }

    /** 某个知识点出 n 道题。怀疑某个误区时，多出几道能照出这个误区的题。 */
    fun quiz(sk: MathSkill, n: Int, focus: String? = null, rnd: Random = Random.Default): List<Q> {
        val out = mutableListOf<Q>()
        var tries = 0
        while (out.size < n && tries < 200) {
            tries++
            val q = sk.gen(rnd)
            if (out.any { (it.big ?: it.prompt) == (q.big ?: q.prompt) && it.visual == q.visual }) continue
            val reveals = when (val a = q.ans) { is Ans.Choice -> focus in a.bugs.values; is Ans.Num -> focus in a.bugs.values }
            if (focus != null && out.size % 2 == 1 && !reveals && tries < 120) continue
            out += q
        }
        return out
    }

    /** 交错练习：从多个知识点里各抽一两道，混在一起。 */
    fun mixed(ids: List<String>, n: Int, rnd: Random = Random.Default): List<Q> =
        ids.mapNotNull { skill(it) }.shuffled(rnd).let { ks -> List(n) { ks[it % ks.size].gen(rnd) } }

    private fun b(id: String, title: String, parent: String, key: String) = id to BugInfo(id, title, parent, key, "")
    val bugs: Map<String, BugInfo> = mapOf(
        b("v_mix", "把不同方向看到的形状弄混", "从前面、左面、上面看到的形状分不清。", "站到那个方向去看，离你最近的那一面是什么样子"),
        b("v_one", "以为看一个面就能确定立体图形", "看到一个面，就认定只有一种立体图形。", "一个面可能来自不同的立体图形，要说“可能是……也可能是……”"),
        b("n_tian", "以为有“田”字形的也能折成正方体", "展开图里有田字形时，折起来会重叠。", "展开图里不能出现田字形"),
        b("n_five", "以为一行 5 个也能折成正方体", "一行连着 5 个，第 5 个会和第 1 个重叠。", "一行最多连着 4 个"),
        b("n_same", "看不出两块会折到同一面", "两块在同一侧，会盖到同一个面上。", "折一折想一想，每一块会到哪个面"),
        b("e_r2l", "同级运算没有从左往右算", "只有加减或只有乘除时，挑了后面的先算。", "同级运算，从左往右依次计算"),
        b("e_l2r", "没有先算乘除", "两级运算时，按从左往右算，先算了加减。", "先乘除，后加减"),
        b("e_nopar", "没有先算括号里的", "有括号时没先算括号里，或列式时漏了括号。", "有括号先算括号里；第一步是加减时，列综合算式要加括号"),
        b("l_start", "量长度时没减去起点", "物体不是从 0 刻度量起时，直接读了终点的刻度。", "终点刻度 − 起点刻度 = 长度"),
        b("l_rate", "长度单位的进率记错", "把 1 米当成 10 厘米、1 千米当成 100 米这类错误。", "相邻长度单位：1 厘米 = 10 毫米，1 分米 = 10 厘米，1 米 = 10 分米，1 千米 = 1000 米"),
        b("l_dir", "单位换算方向反了", "小单位换大单位时用了乘法。", "大单位换小单位乘进率，小单位换大单位除以进率"),
        b("w_num", "按数字大小选质量单位", "看到数大就选克、数小就选千克，不看物体本身的轻重。", "先想这个东西到底重不重，再选单位"),
        b("w_rate", "质量单位的进率记错", "把 1 千克当成 100 克这类错误。", "1 千克 = 1000 克，1 吨 = 1000 千克"),
        b("w_add", "等量替换时用错了运算", "替换时把数量相加，而不是几个几。", "替换后是几个几，用乘法"),
        b("x_nocarry", "乘法竖式进位没加", "某一位乘得满十，却没把进位加到前一位。", "满几十就向前一位进几，乘完前一位要加上进位"),
        b("x_carryfirst", "先把进位加上再乘", "把进位先加到前一位的数上再去乘。", "先乘，再加进位"),
        b("x_zero", "因数中间有 0 时丢了进位", "0 乘任何数得 0，但忘了加上进上来的数。", "0 乘得 0，再加上后一位进上来的数"),
        b("x_endzero", "末尾的 0 漏写了", "因数末尾有 0，算完没在积的末尾添 0。", "先算 0 前面的数，再在末尾添上相同个数的 0"),
        b("x_split", "口算拆数后只乘了一部分", "把两位数拆开后，只用整十数去乘。", "拆开的两部分都要乘，再加起来"),
        b("x_add", "求几倍时用了加法", "“几倍”“几个几”的问题用了加法。", "求一个数的几倍是多少，用乘法"),
        b("c_pos", "数字编码的位置数错", "没有按规则对准每一位表示的意思。", "先弄清每几位表示什么，再一段一段地读"),
        b("g_ab", "以为射线 AB 和 BA 是同一条", "没有注意射线的端点和方向。", "射线名字的第一个字母是端点，方向不同就不是同一条"),
        b("g_inf", "以为射线、直线能量长度", "没理解“无限延伸”。", "只有线段有两个端点，能量长度"),
        b("g_arm", "以为边越长角越大", "比较角的大小时看边的长短。", "角的大小看两条边张开的程度，与边长无关"),
        b("g_order", "数线段时只数了相邻的", "数线段时漏掉了不相邻的点之间的线段。", "固定一个起点，和后面每个点都连一条，有序地数"),
        b("f_equal", "没有平均分也用分数表示", "分成的几份不一样大，也说是几分之一。", "必须平均分，每份一样大，才能用分数表示"),
        b("f_flip", "分子分母写反了", "把份数和取的份数位置弄反。", "分母是平均分成的份数，分子是取的份数"),
        b("f_rest", "数成了没涂色的部分", "表示涂色部分时，数了空白的份数。", "看清题目问的是哪一部分"),
        b("f_denom", "以为分母大分数就大", "比较 1/3 和 1/4 时，认为 1/4 大。", "分子都是 1 时，分母越大，每份越小"),
        b("f_num", "同分母比较时比反了", "分母相同时没有比较分子。", "分母相同，分子大的分数大"),
        b("f_adddenom", "分数相加时分母也加了", "同分母分数相加减时，把分母也相加减。", "分母不变，只把分子相加减"),
        b("f_one", "不会把 1 化成分数", "计算 1 减几分之几时不会转化。", "1 可以看成分子分母相同的分数，比如 5/5"),
        b("f_setmul", "求整体的几分之几时用了乘法", "求 12 个的 1/3，算成了 12 × 3。", "先平均分成几份（除法），再取几份"),
        b("f_setone", "只算了一份", "求几分之几时，只求出了 1 份是多少。", "1 份是多少，再乘取的份数"),
        b("m_add", "两样都要选时用了加法", "上装、下装各选一件的搭配，算成了上装数 + 下装数。", "每件上装都能配所有下装，用乘法：几个几"),
        b("m_mul", "只选一样时用了乘法", "飞机、高铁只坐一种，却算成了相乘。", "只选一样，把每类的选法加起来"),
        b("m_miss", "有序搭配时漏了一些", "组两位数时只换了个位，十位没有轮着换。", "先定十位，再定个位，每个数字都轮一遍"),
        b("m_rep", "组数时把同一张卡片用了两次", "把 11、22 这样重复数字的数也算进去。", "一张卡片只能用一次"),
    ) + Bug.entries.associate { it.id to BugInfo(it.id, it.title, it.parent, it.key, it.hint) }

    fun bug(id: String): BugInfo? = bugs[id]

    private val bugCache = HashMap<String, Set<String>>()
    /** 这个知识点的题能照出哪些误区（出 40 道样题统计）。 */
    fun bugsOf(skillId: String): Set<String> = bugCache.getOrPut(skillId) {
        val sk = skill(skillId) ?: return@getOrPut emptySet()
        val r = Random(7)
        (1..40).flatMap { when (val a = sk.gen(r).ans) { is Ans.Choice -> a.bugs.values; is Ans.Num -> a.bugs.values } }.toSet()
    }
}
