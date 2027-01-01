package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.runtime.Composable
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.screens.EmptyHint

/**
 * 每一课的专题互动（和网页版 SPECIAL[课号].play 一样）。闯关路线上一个专题一关：编号 yw:L<课号>:sp<第几个>。
 * 边读边猜（第 8、9、10 课）走 yw:L<课号>:guess（PredictScreen），古诗（第 4、20 课）走原来的读古诗、背古诗。
 */
data class YwSpecial(val ico: String, val name: String, val desc: String, val kind: String, val cfg: Any? = null)

object YwSpecials {
    /** 这一课的专题互动。自带的三年级上册用下面这张表；别的书用导出的 specials.json（BookSpecials）。 */
    fun of(n: Int): List<YwSpecial> = if (!com.ailearn.xiaomo.content.Shelf.isHome("yw")) BookSpecials.of(n) else home(n)

    private fun home(n: Int): List<YwSpecial> = when (n) {
        6 -> listOf(YwSpecial("🎨", "秋雨的颜料盒", "帮秋雨把颜色分给银杏树、枫树……", "paint"))
        7 -> listOf(YwSpecial("👂", "听听，秋的声音", "黄叶、蟋蟀、大雁、秋风在说什么？", "sound", SOUND_QIU))
        11 -> listOf(YwSpecial("🏺", "靠宝葫芦还是靠自己", "这些事靠宝葫芦好，还是靠自己好？", "sort", SORT_BAOHULU))
        12 -> listOf(YwSpecial("🐄", "红头的旅行路线", "红头在牛肚子里是怎么走的？", "cow"))
        14 -> listOf(YwSpecial("🐦", "观察小翠鸟", "作者看到了翠鸟的样子，还看到了它的动作", "sort", SORT_CUINIAO))
        15 -> listOf(YwSpecial("🌼", "会变色的草地", "拖动太阳，看看蒲公英一天里的变化", "dandelion"))
        16 -> listOf(YwSpecial("🔑", "找一找关键句", "这一段话是围绕哪句话写的？", "key", KEYS[16]),
            YwSpecial("🗺️", "西沙寻宝图", "海水、海底、海里、海岛上各有什么宝贝？", "sort", SORT_XISHA))
        17 -> listOf(YwSpecial("🔑", "找一找关键句", "庭院、公园、街道，每一段都围绕一句话来写", "key", KEYS[17]))
        18 -> listOf(YwSpecial("🍁", "小兴安岭的四季", "这些景色属于哪个季节？", "sort", SORT_SIJI))
        19 -> listOf(YwSpecial("🔑", "找一找关键句", "贸易、美食、旅游，每一段都围绕一句话来写", "key", KEYS[19]),
            YwSpecial("🌃", "香港的名片", "贸易港、美食天堂，还是旅游胜地？", "sort", SORT_HK))
        21 -> listOf(YwSpecial("🎼", "大自然音乐会", "风、水、动物都是音乐家，听听它们演奏", "sound", SOUND_NATURE),
            YwSpecial("🧺", "谁是音乐家", "把声音送回它的主人：风、水、动物", "sort", SORT_MUSICIAN))
        23 -> listOf(YwSpecial("🏺", "文言小翻译官", "读出停顿，把古文和白话连起来", "sima"))
        24 -> listOf(YwSpecial("🧪", "童第周的两次“争气”", "这些事发生在中学，还是在国外留学的时候？", "sort", SORT_ZHENGQI))
        else -> emptyList()
    }
}

/** 打开第 n 课的第 i 个专题互动。 */
@Suppress("UNCHECKED_CAST")
@Composable
fun SpecialRoute(l: Lesson, i: Int, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val sp = YwSpecials.of(l.n).getOrNull(i) ?: return EmptyHint(l.title, onBack)
    when (sp.kind) {
        "sort" -> SortGame(l, sp.cfg as SortCfg, onFinish, onBack)
        "key" -> KeyGame(l, sp.cfg as Map<Int, Int>, onFinish, onBack)
        "sound" -> SoundGame(l, sp.cfg as SoundCfg, onFinish, onBack)
        "paint" -> PaintGame(l, onFinish, onBack)
        "cow" -> CowGame(l, onFinish, onBack)
        "dandelion" -> DandelionGame(l, onFinish, onBack)
        "sima" -> SimaGame(l, onFinish, onBack, sp.cfg as? ClassicCfg)
        "order" -> (sp.cfg as OrderCfg).let { c -> com.ailearn.xiaomo.ui.screens.OrderScreen(c.title, listOf(c.items), { onFinish(3) }, onBack) }
        "choice" -> (sp.cfg as ChoiceCfg).let { c -> com.ailearn.xiaomo.ui.screens.QuizScreen(c.title, androidx.compose.runtime.remember {
            c.qs.map { (q, o) -> val sh = o.shuffled(); com.ailearn.xiaomo.learn.Q(q, com.ailearn.xiaomo.learn.Ans.Choice(sh, sh.indexOf(o[0])), say = q) } }, null, { onFinish(1) }, onBack) }
        "flowers" -> FlowerClockGame(l, onFinish, onBack)
        "soap" -> SoapGame(l, onFinish, onBack)
        "firecloud" -> FireCloudGame(l, onFinish, onBack)
        else -> EmptyHint(sp.name, onBack)
    }
}
