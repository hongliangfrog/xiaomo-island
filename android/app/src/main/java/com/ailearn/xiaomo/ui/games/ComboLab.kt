package com.ailearn.xiaomo.ui.games

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.agent.Asks
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.ProvideAsk
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.theme.Kai
import com.ailearn.xiaomo.ui.theme.X

/* 搭配：帽子和衣服（七 复习与关联 · 数学广角）：给小墨换装，一种一种地配，表格里记下来；找全了就看出 几 × 几。 */

private val HATS = listOf("🧢" to "鸭舌帽", "👒" to "草帽", "🎓" to "学士帽")
private val CLOTHES = listOf("👕" to "T恤", "👔" to "衬衫", "🧥" to "外套")
/** 两关：2 顶帽子 × 3 件衣服，3 × 3。 */
private val LEVELS = listOf(2 to 3, 3 to 3)

@Composable
fun ComboLab(onFinish: (Int) -> Unit, onBack: () -> Unit) {
    val a = app()
    var game by remember { mutableIntStateOf(0) }
    var lv by remember(game) { mutableIntStateOf(0) }
    val (nh, nc) = LEVELS[lv.coerceAtMost(LEVELS.lastIndex)]
    var hat by remember(game, lv) { mutableStateOf<Int?>(null) }
    var cloth by remember(game, lv) { mutableStateOf<Int?>(null) }
    val found = remember(game, lv) { mutableStateListOf<Pair<Int, Int>>() }
    var dup by remember(game) { mutableIntStateOf(0) }
    var say by remember(game, lv) { mutableStateOf("给小墨换装：先点一顶帽子，再点一件衣服。一共有几种穿法？一种一种地配，别重复，也别漏掉。") }
    val all = found.size == nh * nc
    val finished = lv >= LEVELS.size
    val stars = when { dup == 0 -> 3; dup <= 2 -> 2; else -> 1 }
    ProvideAsk(remember(lv) {
        Asks.unit("搭配：帽子和衣服", "孩子在给小墨换装，学有序地搭配：$nh 顶帽子、$nc 件衣服，每顶帽子都能配 $nc 件衣服，一共 $nh × $nc = ${nh * nc} 种。先固定一顶帽子配完所有衣服，再换下一顶，就不重复、不遗漏。",
            listOf("怎样才能不重复、不漏掉？", "为什么用乘法？", "如果再多一条裤子呢？"))
    })
    LaunchedEffect(game, lv) { if (!finished) a.speaker.say(say) }
    fun tryWear(h: Int?, c: Int?) {
        if (h == null || c == null) return
        val p = h to c
        if (p in found) { dup++; Sfx.play("buzz", .5f); say = "${HATS[h].second} + ${CLOTHES[c].second}，这一种已经穿过了！换一种。"; a.speaker.say(say); return }
        found += p; Sfx.play("ding", .6f)
        say = if (found.size == nh * nc) "一共 ${nh * nc} 种！每顶帽子都能配 $nc 件衣服，$nh 顶帽子就是 $nh × $nc = ${nh * nc} 种。按顺序配，就不重复、不遗漏。"
            else "第 ${found.size} 种：${HATS[h].second} + ${CLOTHES[c].second}。" + if (found.size == 1) "先别换帽子，把这顶帽子能配的衣服都试一遍。" else ""
        a.speaker.say(say)
        if (found.size == nh * nc) Sfx.play("win", .6f)
    }
    GameShell("🎩 搭配：帽子和衣服", skyBg(Color(0xFFFFF6EA), Color(0xFFEDE6FF)), onBack = { a.speaker.stop(); onBack() },
        hud = { Text("${found.size}/${nh * nc}", style = MaterialTheme.typography.bodyMedium, color = X.text2) }) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            XiaomoSays(say, mood = if (all) Mood.CHEER else Mood.HAPPY, size = 52.dp, onTapXiaomo = { a.speaker.say(say) })
            // 穿好的小墨
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                Column(Modifier.background(Color.White, RoundedCornerShape(28.dp)).padding(horizontal = 28.dp, vertical = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(hat?.let { HATS[it].first } ?: "　", fontSize = 44.sp)
                    Text("🙂", fontSize = 50.sp)
                    Text(cloth?.let { CLOTHES[it].first } ?: "　", fontSize = 54.sp)
                }
            }
            Pick("帽子", HATS.take(nh), hat) { hat = it; tryWear(it, cloth) }
            Pick("衣服", CLOTHES.take(nc), cloth) { cloth = it; tryWear(hat, it) }
            // 记录表：每顶帽子一行，每件衣服一列，配过的打勾
            Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(20.dp)).border(2.dp, X.line, RoundedCornerShape(20.dp)).padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("我的记录", style = MaterialTheme.typography.titleMedium, color = X.ink)
                for (i in 0 until nh) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(HATS[i].first + " →", fontSize = 26.sp)
                    for (j in 0 until nc) {
                        val ok = (i to j) in found
                        Box(Modifier.size(54.dp).background(if (ok) X.mintBg else Color(0xFFF7F2EA), RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
                            Text(if (ok) CLOTHES[j].first else "?", fontSize = if (ok) 28.sp else 20.sp, color = X.text2, textAlign = TextAlign.Center)
                        }
                    }
                }
                if (all) Text("$nh × $nc = ${nh * nc}（种）", fontFamily = Kai, fontSize = 24.sp, color = X.ink, modifier = Modifier.padding(top = 4.dp))
            }
            if (all) BigButton(if (lv + 1 < LEVELS.size) "再多一顶帽子 →" else "完成 ✓", Modifier.fillMaxWidth(), color = X.mint) { a.speaker.stop(); lv++ }
            Box(Modifier.height(16.dp))
        }
        if (finished) GameResult(stars, "搭配高手！", "有序地搭配：先固定一顶帽子，把衣服一件一件配完，再换下一顶。几顶帽子 × 几件衣服 = 一共几种。", onAgain = { game++ }, onDone = { onFinish(stars) })
    }
}

@Composable
private fun Pick(label: String, items: List<Pair<String, String>>, sel: Int?, onPick: (Int) -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(label, Modifier.padding(end = 4.dp), fontFamily = Kai, fontSize = 18.sp, color = X.text2)
        items.forEachIndexed { i, (e, n) ->
            Column(Modifier.weight(1f).press { Sfx.play("click", .5f); onPick(i) }.background(if (sel == i) X.sunBg else Color.White, RoundedCornerShape(18.dp))
                .border(2.dp, if (sel == i) X.sun else X.line, RoundedCornerShape(18.dp)).padding(vertical = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(e, fontSize = 34.sp); Text(n, fontSize = 14.sp, color = X.text)
            }
        }
        repeat(3 - items.size) { Box(Modifier.weight(1f)) }
    }
}
