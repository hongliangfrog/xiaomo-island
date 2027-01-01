package com.ailearn.xiaomo.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.content.KbSec
import com.ailearn.xiaomo.content.KbShot
import com.ailearn.xiaomo.data.AppSettings
import com.ailearn.xiaomo.data.LearnerState
import com.ailearn.xiaomo.learn.EnQuiz
import com.ailearn.xiaomo.learn.MathCurriculum
import com.ailearn.xiaomo.learn.Planner
import com.ailearn.xiaomo.learn.Q
import com.ailearn.xiaomo.learn.Review
import com.ailearn.xiaomo.learn.Stop
import com.ailearn.xiaomo.learn.StopKind
import com.ailearn.xiaomo.learn.YwQuiz
import com.ailearn.xiaomo.ui.games.AngleGame
import com.ailearn.xiaomo.ui.games.BoatGame
import com.ailearn.xiaomo.ui.games.CubeGame
import com.ailearn.xiaomo.ui.games.PizzaGame
import com.ailearn.xiaomo.ui.games.MixLab
import com.ailearn.xiaomo.ui.games.RulerLab
import com.ailearn.xiaomo.ui.games.AreaLab
import com.ailearn.xiaomo.ui.games.ComboLab
import com.ailearn.xiaomo.ui.games.NetLab
import com.ailearn.xiaomo.ui.games.BalanceLab
import com.ailearn.xiaomo.ui.games.FrogLab
import com.ailearn.xiaomo.ui.games.GameData
import com.ailearn.xiaomo.ui.games.LocalActRef
import com.ailearn.xiaomo.ui.games.MatchGame
import com.ailearn.xiaomo.ui.games.PopGame
import com.ailearn.xiaomo.ui.games.TrainGame
import com.ailearn.xiaomo.ui.screens.CardsScreen
import com.ailearn.xiaomo.ui.screens.CoachScreen
import com.ailearn.xiaomo.ui.screens.EmptyHint
import com.ailearn.xiaomo.ui.screens.EnChatScreen
import com.ailearn.xiaomo.ui.screens.EnSpeakScreen
import com.ailearn.xiaomo.ui.screens.ExplainScreen
import com.ailearn.xiaomo.ui.screens.GuessScreen
import com.ailearn.xiaomo.ui.screens.KbScreen
import com.ailearn.xiaomo.ui.screens.Oops
import com.ailearn.xiaomo.ui.screens.OopsAnyScreen
import com.ailearn.xiaomo.ui.screens.OopsScreen
import com.ailearn.xiaomo.ui.screens.OrderScreen
import com.ailearn.xiaomo.ui.screens.PoemScreen
import com.ailearn.xiaomo.ui.screens.PracticeScreen
import com.ailearn.xiaomo.ui.screens.QuizScreen
import com.ailearn.xiaomo.ui.screens.ReadScreen
import com.ailearn.xiaomo.ui.screens.SpellScreen
import com.ailearn.xiaomo.ui.screens.TalkScreen
import com.ailearn.xiaomo.ui.screens.Topics
import com.ailearn.xiaomo.ui.screens.WriteScreen
import kotlin.random.Random

/** 热身：到期的字词卡片 + 学过的数学知识点，混在一起（间隔复习 + 交错练习）。 */
fun warmItems(s: LearnerState, due: List<String>, rnd: Random = Random.Default): List<Q> {
    val cards = due.take(6).mapNotNull { Review.fromItem(it, rnd) }
    val practiced = MathCurriculum.skills.filter { (s.skills[it.id]?.n ?: 0) > 0 }.map { it.id }
    val math = if (practiced.isNotEmpty()) MathCurriculum.mixed(practiced, 2, rnd) else emptyList()
    val fill = if (cards.size + math.size >= 4) emptyList() else {
        val l = Books.ywUnit(s.unit("yw"))?.lessons?.firstOrNull() ?: Books.lessons.first()
        YwQuiz.know(l, rnd).take(3) + (Books.enUnit(s.unit("en")) ?: Books.english.first()).let { EnQuiz.words(it, rnd).take(2) }
    }
    return (cards + math + fill).shuffled(rnd)
}

/** 数学课本：这个单元的每一页（从单元第一页到下一个单元之前），只看图，不点读。知识点开始的那一页标出知识点名字。 */
private fun mathBook(n: Int): List<KbSec> {
    val u = MathCurriculum.unit(n) ?: return emptyList()
    val kps = Books.mathKps[n].orEmpty()
    return Books.mathPages[n].orEmpty().ifEmpty { listOf(u.page) }.map { p ->
        val kp = kps.filter { it.p == p }.joinToString("、") { it.t }
        KbSec("sx-$n-$p", "book", kp.ifBlank { u.title }, "课本第 $p 页" + if (kp.isNotBlank()) " · $kp" else "", null, listOf(KbShot(p, 0f, 1f, emptyList())))
    }
}

/** 按活动编号打开对应页面。编号格式见 learn/Planner.kt 的 Acts。小游戏和练习结束时按表现记 1～3 颗星。 */
@Composable
fun ActRoute(ref: String, s: AppSettings, done: () -> Unit, back: () -> Unit, open: (String) -> Unit, fromStop: String?) {
    val a = app()
    fun win(n: Int) { a.finish(ref, n); done() }
    CompositionLocalProvider(LocalActRef provides ref) { Route(ref, s, done, back, open, fromStop, ::win) }
}

@Composable
private fun Route(ref: String, s: AppSettings, done: () -> Unit, back: () -> Unit, open: (String) -> Unit, fromStop: String?, win: (Int) -> Unit) {
    val a = app()
    val st = a.learner.state.value
    val parts = ref.split(':')
    fun num(p: String) = p.drop(1).toIntOrNull() ?: -1
    when {
        ref == "rv:warm" -> QuizScreen("热身回想", remember { warmItems(st, a.learner.due()) }, null, done, back, "先回想，再往前走。想不起来没关系，想一想本身就在帮你记。")
        ref == "oops" -> OopsAnyScreen(remember { Oops.today(st) }, done, back)
        ref == "talk" -> TalkScreen(remember { Topics.today(st) }, s, done, back)
        // 语文岛顶栏的字宝库、词句宝盒（不算关卡，不记星星）
        ref == "yw:bank" -> com.ailearn.xiaomo.ui.yuwen.CharBank(back)
        ref == "yw:box" -> com.ailearn.xiaomo.ui.yuwen.SentBoxScreen(back)
        parts[0] == "yw" && parts[1].startsWith("L") -> {
            val l = Books.lesson(num(parts[1])) ?: return EmptyHint("找不到这一课", back)
            when (parts.getOrNull(2)) {
                "read" -> ReadScreen(l, done, back)
                "poem" -> PoemScreen(l, onFill = { open("yw:L${l.n}:fill") }, onDone = done, onBack = back)
                "fill" -> QuizScreen("古诗填一填", remember { YwQuiz.poemFill(l, Random.Default) }, null, back, back)
                // 边读边猜：有网页版的停顿点、选项和结局就用 PredictScreen，没有就用原来的自由猜
                "guess" -> com.ailearn.xiaomo.ui.yuwen.PREDICT[l.n]?.takeIf { com.ailearn.xiaomo.content.Shelf.isHome("yw") }?.let { cfg -> com.ailearn.xiaomo.ui.yuwen.PredictScreen(l, cfg, s, win, back) }
                    ?: GuessScreen(l, s, done, back)
                // 认一认：先翻翻卡（网页版 panelKnow），再选"听音找字"泡泡或小测；这两个是从翻翻卡里打开的，做完回到翻翻卡
                "know" -> com.ailearn.xiaomo.ui.yuwen.KnowCards(l, onBubble = { open("yw:L${l.n}:pop") }, onQuiz = { open("yw:L${l.n}:knowq") }, onDone = done, onBack = back)
                "knowq" -> QuizScreen("认一认：${l.title}", remember { YwQuiz.know(l, Random.Default) }, null, back, back, "看字选拼音，听音选字。")
                "pop" -> PopGame("听音找字：${l.title}", remember { GameData.ywPopLesson(l, Random.Default) }, balloon = false,
                    onFinish = { n -> a.finish(ref, n); back() }, onBack = back)
                "write" -> WriteScreen(l, done, back)
                "dict" -> com.ailearn.xiaomo.ui.yuwen.DictGame(l, win, back)
                "build" -> com.ailearn.xiaomo.ui.yuwen.WordBuild(l, win, back)
                "words" -> QuizScreen("词语：${l.title}", remember { YwQuiz.words(l, Random.Default) }, null, done, back)
                "train" -> TrainGame("古诗火车", "按诗的节奏，把车厢一节一节接起来", remember { GameData.poemTrain(l).shuffled() }, win, back)
                "order" -> OrderScreen(l.title, l.order.ifEmpty { l.poems.map { p -> p.lines.map { it.t } } }, done, back,
                    ask = remember(l) { Asks.lesson(l, Books.ywUnit(l.unit)) })
                "think" -> QuizScreen("想一想：${l.title}", remember { YwQuiz.understand(l, Random.Default) }, null, done, back, "想一想课文里写了什么。不确定就翻课本第 ${l.page} 页找一找。")
                "talk" -> TalkScreen(remember { Topics.lesson(l.n)!! }, s, done, back)
                // 专题互动 yw:L<课号>:sp<第几个>（ui/yuwen/Specials.kt）
                in Regex("sp\\d+") -> com.ailearn.xiaomo.ui.yuwen.SpecialRoute(l, parts[2].drop(2).toInt(), win, back)
                else -> EmptyHint(l.title, back)
            }
        }
        parts[0] == "yw" && parts[1].startsWith("U") -> {
            val u = Books.ywUnit(num(parts[1])) ?: return EmptyHint("找不到这一单元", back)
            val p2 = parts.getOrNull(2).orEmpty()
            when {
                p2 == "pop" -> PopGame("生字泡泡", remember { GameData.ywPop(u, Random.Default) }, balloon = false, onFinish = win, onBack = back)
                p2 == "match" -> MatchGame("生字翻翻乐", "翻开两张牌，字和它的拼音是一对", remember { GameData.ywMatch(u, Random.Default) }, win, back)
                p2 == "review" -> QuizScreen("单元字词复习", remember { YwQuiz.unitReview(u.lessons, Random.Default) }, null, done, back, "把这一单元的字词再过一遍。")
                p2 == "garden" -> QuizScreen("识字加油站", remember { YwQuiz.chars(u.garden, Random.Default, 10) }, null, done, back,
                    "语文园地里的“识字加油站”：这些字要会认。看字选拼音，听词语找字。")
                p2.startsWith("x") || p2.startsWith("k") -> {
                    val i = p2.drop(1).toIntOrNull() ?: -1
                    val x = u.extras.getOrNull(i) ?: return EmptyHint("找不到", back)
                    val kb = x.kb
                    if (p2.startsWith("k") || x.kind in setOf("语文园地", "习作例文", "梳理与交流")) {
                        if (kb != null) KbScreen(x.title, "yw", listOf(kb), done, back) else EmptyHint(x.title, back)
                    } else CoachScreen(x, ref, s, done, back, onBook = kb?.let { { open("yw:U${u.n}:k$i") } })
                }
                else -> EmptyHint("找不到", back)
            }
        }
        parts[0] == "sx" -> mathRoute(parts, st, done, back, fromStop, win, open)
        parts[0] == "en" -> {
            val u = Books.enUnit(num(parts[1])) ?: return EmptyHint("找不到这一单元", back)
            when (parts.getOrNull(2)) {
                "cards" -> CardsScreen(u, false, done, back)
                "letters" -> CardsScreen(u, true, done, back)
                "hear" -> QuizScreen("听一听：${u.title}", remember { EnQuiz.words(u, Random.Default) }, null, done, back, "Listen! 听到单词，选出对的图片。")
                "say" -> EnSpeakScreen(u, false, done, back)
                "dialog" -> EnSpeakScreen(u, true, done, back)
                "think" -> QuizScreen("句子什么意思", remember { EnQuiz.sentences(u, Random.Default) + EnQuiz.letters(u, Random.Default).take(2) }, null, done, back)
                "chat" -> EnChatScreen(u, s, done, back)
                "kb" -> KbScreen("点读：${u.label}", "en", u.secs.filter { sec -> sec.shots.any { it.items.isNotEmpty() } }, done, back)
                "story" -> KbScreen("故事时间", "en", u.stories, done, back)
                "song" -> KbScreen("唱一唱", "en", u.songSecs, done, back)
                "spell" -> SpellScreen(u, onQuiz = { open("en:U${u.n}:spellq") }, onDone = done, onBack = back)
                "spellq" -> QuizScreen("拼读：字母 ${u.spell?.v.orEmpty()}", remember { EnQuiz.spell(u, Random.Default) }, null, back, back, "听一听，这个字母在词里读哪个音？")
                "pop" -> PopGame("单词泡泡", remember { GameData.enPop(u, Random.Default) }, balloon = true, onFinish = win, onBack = back)
                "match" -> MatchGame("单词翻翻乐", "翻开两张牌，单词和图是一对", remember { GameData.enMatch(u, Random.Default) }, win, back)
                "train" -> TrainGame("句子火车", "把单词车厢按顺序挂好，火车就开走啦", remember { GameData.enTrain(u, Random.Default) }, win, back)
                "room" -> com.ailearn.xiaomo.ui.english.ToyRoom(u, win, back)
                "spellw" -> com.ailearn.xiaomo.ui.english.SpellWordGame(u, win, back)
                else -> EmptyHint(u.title, back)
            }
        }
        else -> EmptyHint("这个活动还没做好", back)
    }
}

@Composable
private fun mathRoute(parts: List<String>, st: LearnerState, done: () -> Unit, back: () -> Unit, fromStop: String?, win: (Int) -> Unit, open: (String) -> Unit) {
    val a = app()
    when {
        parts[1] == "sub" -> PracticeScreen(remember { Stop("sub", StopKind.PRACTICE, "复习：退位减法", "", Planner.subFrontier(st), null) }, done, back)
        parts[1] == "suboops" -> OopsScreen(remember { Stop("suboops", StopKind.OOPS, "小墨也会错", "", Planner.subFrontier(st), null) }, done, back)
        // 别的书的数学（题库）：sx:b:<本领>、sx:b:U<n>:book / mix / pop / match
        parts[1] == "b" -> {
            val bk = com.ailearn.xiaomo.learn.MathBank
            val p2 = parts.getOrNull(2).orEmpty()
            val n = if (p2.startsWith("U")) p2.drop(1).toIntOrNull() ?: -1 else -1
            val u = bk.unit(n)
            when {
                u != null && parts.getOrNull(3) == "book" -> KbScreen("看课本：${u.title}", "sx", remember(n) {
                    bk.unitPages(n).map { p -> KbSec("sx-b-$n-p$p", "book", u.title, "课本第 $p 页", null, listOf(KbShot(p, 0f, 1f, emptyList()))) }
                }, done, back, ask = remember(n) { Asks.unit(u.title, "数学${com.ailearn.xiaomo.content.Shelf.book("sx").title}「${u.title}」。这个单元的知识点（课本页码）：" +
                    bk.kps[n].orEmpty().joinToString("；") { "${it.t}（第 ${it.p} 页）：${it.d}" } + "。孩子在一页一页翻课本。",
                    listOf("这一页的例题在讲什么？", "给我出一道类似的题", "生活里哪里用得到？")) })
                u != null && parts.getOrNull(3) == "lab" -> com.ailearn.xiaomo.ui.games.BankLabs.Open(parts.getOrNull(4).orEmpty(), win, back)
                u != null && parts.getOrNull(3) == "mix" -> com.ailearn.xiaomo.ui.games.BankQuiz("单元混合练：${u.title}",
                    remember(n) { bk.mix(bk.unitSkills(n).map { it.id }, 8) }, win, back)
                u != null && parts.getOrNull(3) == "pop" -> PopGame("数学泡泡", remember(n) { com.ailearn.xiaomo.ui.games.BankGames.pop(n) }, balloon = true, onFinish = win, onBack = back)
                u != null && parts.getOrNull(3) == "match" -> MatchGame("配对翻翻乐", "翻开两张牌，算式和它的得数是一对",
                    remember(n) { com.ailearn.xiaomo.ui.games.BankGames.match(n) }, win, back)
                bk.skill(p2) != null -> com.ailearn.xiaomo.ui.games.BankQuiz(bk.skill(p2)!!.name, remember(p2) { bk.pick(p2, 5) }, win, back)
                else -> EmptyHint("找不到", back)
            }
        }
        // 小墨讲题：sx:x:<例题编号>（做题时点"看小墨讲题"是在练习页上直接盖一层，不走这里）
        parts[1] == "x" -> {
            val e = Books.explain(parts.getOrNull(2).orEmpty()) ?: return EmptyHint("找不到这个讲解", back)
            val bk = com.ailearn.xiaomo.learn.MathBank
            // 讲完"你来试一试"：自带那本接原生练习，别的书接题库练习
            val tryRef = if (bk.active) Books.bankKpOf(e)?.sk?.firstOrNull { bk.has(it) }?.let { "sx:b:$it" }
                else Books.kpOf(e)?.sk?.firstNotNullOfOrNull { MathCurriculum.skill(it) }?.let { "sx:${it.id}" }
            ExplainScreen(e, onFinished = { n -> a.finish("sx:x:${e.id}", n) }, onDone = done, onBack = back,
                onTry = tryRef?.let { r -> { open(r) } })
        }
        parts[1].startsWith("U") -> {
            val n = parts[1].drop(1).toIntOrNull() ?: 9
            val u = MathCurriculum.unit(n)
            val p2 = parts.getOrNull(2).orEmpty()
            // 复习单元的一个知识点：用到的几个本领混在一起练
            val kp = if (p2.startsWith("kp")) Books.mathKps[n]?.getOrNull(p2.drop(2).toIntOrNull() ?: -1) else null
            if (kp != null) {
                QuizScreen("综合练：${kp.t.substringAfter("：")}", remember { MathCurriculum.mixed(kp.sk, 6) }, null, done, back, kp.d)
                return
            }
            when (p2) {
                "review" -> {
                    val ids = if (n == MathCurriculum.REVIEW_UNIT) MathCurriculum.skills.map { it.id } else u?.skills?.map { it.id }.orEmpty().ifEmpty { MathCurriculum.skills.map { it.id } }
                    QuizScreen(if (n == 9) "交错复习" else "单元混合练", remember { MathCurriculum.mixed(ids, if (n == 9) 10 else 8) }, null, done, back, "不同的题混在一起，先想清楚这是哪一类题。")
                }
                "book" -> KbScreen("看课本：${u?.title.orEmpty()}", "sx", remember { mathBook(n) }, done, back,
                    ask = remember { Asks.unit(u?.title.orEmpty(), "数学三年级上册（人教版 2024）「${u?.title}」：${u?.intro}。这个单元的知识点（课本页码）：" +
                        Books.mathKps[n].orEmpty().joinToString("；") { "${it.t}（第 ${it.p} 页）：${it.d}" } + "。孩子在一页一页翻课本。",
                        listOf("这一页的例题在讲什么？", "给我出一道类似的题", "生活里哪里用得到？")) })
                "cube" -> CubeGame(onFinish = win, onBack = back)
                "boat" -> BoatGame(onFinish = win, onBack = back)
                "angle" -> AngleGame(onFinish = win, onBack = back)
                "pizza" -> PizzaGame(onFinish = win, onBack = back)
                "mix" -> MixLab(onFinish = win, onBack = back)
                "ruler" -> RulerLab(onFinish = win, onBack = back)
                "area" -> AreaLab(onFinish = win, onBack = back)
                "combo" -> ComboLab(onFinish = win, onBack = back)
                "net" -> NetLab(onFinish = win, onBack = back)
                "scale" -> BalanceLab(onFinish = win, onBack = back)
                "frog" -> FrogLab(onFinish = win, onBack = back)
                "pop" -> PopGame(if (n == 9) "数学泡泡大挑战" else "数学泡泡", remember { GameData.mathPop(n, Random.Default) }, balloon = true, onFinish = win, onBack = back)
                "match" -> MatchGame("配对翻翻乐", GameData.mathMatchTip(n), remember { GameData.mathMatch(n, Random.Default) }, win, back)
                else -> EmptyHint("找不到", back)
            }
        }
        else -> {
            val sk = MathCurriculum.skill(parts[1]) ?: return EmptyHint("找不到这个知识点", back)
            LaunchedEffect(sk.id) { if (fromStop == "sx") a.learner.setPlan("sx", sk.id) }
            val items = remember { MathCurriculum.quiz(sk, 5, Planner.focusBug(st, sk.id)) }
            QuizScreen(sk.name, items, null, done, back, sk.tip.ifBlank { MathCurriculum.unit(sk.unit)?.intro.orEmpty() })
        }
    }
}

/** 让 when 里能写 `in Regex("kp\\d+")`：整段匹配才算。 */
private operator fun Regex.contains(text: CharSequence?): Boolean = text != null && matches(text)
