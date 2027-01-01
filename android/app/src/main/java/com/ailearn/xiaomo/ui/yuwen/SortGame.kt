package com.ailearn.xiaomo.ui.yuwen

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.content.Lesson
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.GameResult
import com.ailearn.xiaomo.ui.games.GameShell
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.games.skyBg
import com.ailearn.xiaomo.ui.games.starsByMiss
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** 一组：k 是编号，color/bg 是网页颜色（#RRGGBB）。 */
data class SortCat(val k: String, val name: String, val ico: String, val color: String, val bg: String? = null)
/** t 是卡片上的字，ph 是课文里的原句（读的时候用）。 */
data class SortItem(val t: String, val k: String, val ph: String = t)

/**
 * 分一分（网页版 sortGame）：先点一张卡片，再点它属于的那一组。
 * say=true：点卡片、放对时，读课文里的这句话（课文朗读的那一段）。after：做完以后的"想一想"。
 */
data class SortCfg(
    val title: String, val sub: String, val cats: List<SortCat>, val items: List<SortItem>,
    val intro: String = "", val say: Boolean = false, val after: String = "", val afterIco: String = "🤔",
)

/** 做完以后：一句总结 + 想一想 + 领星星。 */
@Composable
fun DoneBlock(msg: String, think: String, thinkIco: String, onSay: (String) -> Unit, onResult: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(top = 10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Narr("🎉 $msg", color = X.mintBg) { onSay(msg) }
        if (think.isNotBlank()) ThinkCard(thinkIco, think) { onSay(think) }
        BigButton("完成，领星星 ★", Modifier.fillMaxWidth(), color = X.mint, onClick = onResult)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SortGame(l: Lesson, cfg: SortCfg, onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    val scope = rememberCoroutineScope()
    var game by remember { mutableIntStateOf(0) }
    val pool = remember(game) { mutableStateListOf<SortItem>().apply { addAll(cfg.items.shuffled()) } }
    val placed = remember(game) { mutableStateListOf<SortItem>() }
    var sel by remember(game) { mutableStateOf<SortItem?>(null) }
    var miss by remember(game) { mutableIntStateOf(0) }
    var shakeK by remember(game) { mutableStateOf<String?>(null) }
    val shake = remember { Animatable(0f) }
    var msg by remember(game) { mutableStateOf(cfg.sub) }
    var result by remember(game) { mutableStateOf(false) }
    val finished = pool.isEmpty()
    ProvideAsk(remember(finished) {
        Asks.unit(cfg.title, "三年级语文《${l.title}》的分类游戏「${cfg.title}」：${cfg.sub}。分组：" + cfg.cats.joinToString("、") { it.name } +
            "。卡片：" + cfg.items.joinToString("；") { it.t } + (if (finished) "。孩子已经全部分好了。" else "。孩子还在分，不要直接告诉他哪张放哪组，引导他回到课文里找。"),
            listOf("这张卡片该放哪儿？给我一点提示", "为什么这样分？", "课文里是怎么写的？"))
    })

    fun tapItem(it: SortItem) {
        sel = it; Sfx.play("click", 0.5f)
        if (cfg.say) sayPhrase(a.speaker, l, it.ph)
    }
    fun tapCat(c: SortCat) {
        val it = sel ?: run { msg = "先点上面的一张卡片，再点它属于的那一组。"; Sfx.play("click", 0.3f); return }
        if (it.k == c.k) {
            Sfx.play("ding", 0.6f)
            pool.remove(it); placed += it; sel = null
            msg = if (pool.isEmpty()) "全部分好啦！" else "对！还剩 ${pool.size} 张。"
            if (cfg.say) sayPhrase(a.speaker, l, it.ph)
        } else {
            miss++; Sfx.play("buzz", 0.4f)
            msg = "「${it.t}」不放在「${c.name}」。回到课文里找一找，再想想？"
            shakeK = c.k
            scope.launch { shake.snapTo(0f); for (x in listOf(10f, -8f, 6f, -4f, 0f)) shake.animateTo(x, tween(55)) }
        }
    }

    GameShell(cfg.title, skyBg(Color(0xFFFFF4DC), Color(0xFFFFFBF2)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${placed.size}/${cfg.items.size}", style = MaterialTheme.typography.titleMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (cfg.intro.isNotBlank()) XiaomoSays(cfg.intro, mood = Mood.THINK, size = 56.dp, onTapXiaomo = { a.speaker.say(cfg.intro) })
            Text(msg, style = MaterialTheme.typography.titleMedium, color = if (finished) X.mint else X.text2)
            if (!finished) FlowRow(Modifier.fillMaxWidth().heightIn(min = 56.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                pool.forEach { it -> OptChip(it.t, if (sel == it) 2 else 0) { tapItem(it) } }
            }
            // 分组：两列
            cfg.cats.chunked(2).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { c -> CatBox(c, placed.filter { it.k == c.k }, Modifier.weight(1f).offset { IntOffset(if (shakeK == c.k) shake.value.roundToInt() else 0, 0) }) { tapCat(c) } }
                    if (row.size == 1) Box(Modifier.weight(1f))
                }
            }
            if (finished) DoneBlock("全部分对了！" + if (miss == 0) "一次都没错，真厉害。" else "错了 $miss 次，也都改过来了。",
                cfg.after, cfg.afterIco, onSay = { a.speaker.say(it) }) { result = true }
            Box(Modifier.heightIn(min = 20.dp))
        }
        if (result) GameResult(starsByMiss(miss, cfg.items.size), "分得真清楚！", "一共 ${cfg.items.size} 张卡片，错了 $miss 次",
            onAgain = { game++ }, onDone = { onFinish(starsByMiss(miss, cfg.items.size)) })
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun CatBox(c: SortCat, items: List<SortItem>, modifier: Modifier, onTap: () -> Unit) {
    val col = hex(c.color)
    Column(modifier.heightIn(min = 120.dp).press(onClick = onTap).background(Color.White, RoundedCornerShape(20.dp))
        .border(3.dp, col.copy(alpha = .7f), RoundedCornerShape(20.dp)).padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("${c.ico} ${c.name}", fontFamily = Kai, fontSize = 20.sp, color = X.text)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            items.forEach { Text(it.t, Modifier.background(hex(c.bg ?: c.color).copy(alpha = if (c.bg != null) 1f else .22f), RoundedCornerShape(12.dp))
                .padding(horizontal = 10.dp, vertical = 5.dp), fontFamily = Kai, fontSize = 16.sp, color = X.text) }
        }
    }
}
