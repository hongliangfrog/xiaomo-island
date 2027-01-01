package com.ailearn.xiaomo.ui.hero

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ailearn.xiaomo.data.Gear
import com.ailearn.xiaomo.data.Item
import com.ailearn.xiaomo.data.Reward
import com.ailearn.xiaomo.ui.app
import com.ailearn.xiaomo.ui.components.BigButton
import com.ailearn.xiaomo.ui.components.Mood
import com.ailearn.xiaomo.ui.components.SoftButton
import com.ailearn.xiaomo.ui.components.TopBar
import com.ailearn.xiaomo.ui.components.XiaomoSays
import com.ailearn.xiaomo.ui.components.press
import com.ailearn.xiaomo.ui.games.AssetImage
import com.ailearn.xiaomo.ui.games.Confetti
import com.ailearn.xiaomo.ui.games.Sfx
import com.ailearn.xiaomo.ui.theme.X
import kotlinx.coroutines.delay
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

/** 人物部件的图（tools/android_avatar.py 渲染，810×900 透明底）；thumb 是裁掉透明边的小图（装备格子用）。 */
private object Parts {
    private val full = HashMap<String, ImageBitmap?>()
    private val thumb = HashMap<String, ImageBitmap?>()
    fun full(ctx: Context, id: String): ImageBitmap? = full.getOrPut(id) {
        runCatching { ctx.assets.open("img/avatar/$id.webp").use { BitmapFactory.decodeStream(it) }?.asImageBitmap() }.getOrNull()
    }
    fun thumb(ctx: Context, id: String): ImageBitmap? = thumb.getOrPut(id) {
        runCatching {
            val b = ctx.assets.open("img/avatar/$id.webp").use { BitmapFactory.decodeStream(it) } ?: return@runCatching null
            var l = b.width; var t = b.height; var r = 0; var bt = 0
            val px = IntArray(b.width * b.height); b.getPixels(px, 0, b.width, 0, 0, b.width, b.height)
            for (y in 0 until b.height step 2) for (x in 0 until b.width step 2) if ((px[y * b.width + x] ushr 24) > 24) {
                if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > bt) bt = y
            }
            if (r <= l || bt <= t) null else Bitmap.createBitmap(b, (l - 6).coerceAtLeast(0), (t - 6).coerceAtLeast(0),
                (r - l + 12).coerceAtMost(b.width - (l - 6).coerceAtLeast(0)), (bt - t + 12).coerceAtMost(b.height - (t - 6).coerceAtLeast(0))).asImageBitmap()
        }.getOrNull()
    }
}

private val AURA = mapOf("aura_spark" to listOf(0xFFFFF2B0, 0xFFFFFFFF), "aura_rainbow" to listOf(0xFFFF5A5A, 0xFFFFB53C, 0xFFFFE07A, 0xFF6FD08C, 0xFF4F9BD8, 0xFFB07CD8),
    "aura_gold" to listOf(0xFFFFD24C, 0xFFFFB53C, 0xFFFFF1C2))

/**
 * 闯关人物（网页版 avatarView）：按 Gear.LAYERS 的顺序把部件图叠起来。人物轻轻上下浮，宠物另外上下飘；
 * 穿了光环就在身边画一圈往上飘的光点（网页是 three.js 粒子）。
 */
@Composable
fun AvatarView(eq: Map<String, String>, modifier: Modifier = Modifier, still: Boolean = false) {
    val ctx = LocalContext.current
    val tr = rememberInfiniteTransition(label = "av")
    val t by tr.animateFloat(0f, 1000f, infiniteRepeatable(tween(1_000_000, easing = LinearEasing), RepeatMode.Restart), label = "t")
    val sec = if (still) 0f else t
    val aura = eq["aura"]?.let { AURA[it] }
    val dots = remember(eq["aura"]) { List(if (eq["aura"] == "aura_gold") 70 else 46) { Triple(Random.nextFloat() * 6.283f, 0.55f + Random.nextFloat() * 0.45f, Random.nextFloat()) } }
    Box(modifier.aspectRatio(0.9f)) {
        fun Modifier.layer() = this.fillMaxSize()
        val bob = sin(sec * 2f) * 4f
        if (aura != null) AuraCanvas(dots, aura, sec, front = false)
        for (l in Gear.LAYERS) {
            val id = if (l == "body") "body" else eq[l] ?: continue
            val img = Parts.full(ctx, id) ?: continue
            val dy = when (l) { "base" -> 0f; "pet" -> bob + sin(sec * 2.6f) * 7f; else -> bob }
            Image(img, null, Modifier.layer().offset(y = dy.dp), contentScale = ContentScale.Fit)
        }
        if (aura != null) AuraCanvas(dots, aura, sec, front = true)
    }
}

@Composable
private fun BoxScope.AuraCanvas(dots: List<Triple<Float, Float, Float>>, cols: List<Long>, sec: Float, front: Boolean) {
    Canvas(Modifier.matchParentSize()) {
        val cx = size.width / 2; val base = size.height * 0.78f; val hgt = size.height * 0.72f
        dots.forEachIndexed { i, (a0, r, ph) ->
            val a = a0 + sec * 0.5f
            val z = sin(a)
            if ((z > 0) != front) return@forEachIndexed
            val y = base - ((ph + sec * (0.08f + (i % 7) * 0.015f)) % 1f) * hgt
            val x = cx + cos(a) * r * size.width * 0.36f
            val c = Color(cols[i % cols.size])
            drawCircle(c.copy(alpha = 0.25f), 9f + 3 * z, Offset(x, y))
            drawCircle(c.copy(alpha = 0.9f), 4f + 1.5f * z, Offset(x, y))
        }
    }
}

/** 顶栏、首页用的小人像：圆框里只露出头和肩膀。 */
@Composable
fun AvatarFace(eq: Map<String, String>, size: androidx.compose.ui.unit.Dp) {
    Box(Modifier.size(size).clip(CircleShape).background(X.sunBg).border(2.dp, Color.White, CircleShape), contentAlignment = Alignment.TopCenter) {
        Box(Modifier.requiredSize(size * 2.1f, size * 2.33f).offset(y = -size * 0.22f)) { AvatarView(eq - "base" - "pet" - "aura", Modifier.fillMaxSize(), still = true) }
    }
}

/** 金币数（点了去"我的人物"）。 */
@Composable
fun CoinChip(onClick: () -> Unit) {
    val a = app()
    val q = a.quest.state.value
    Row(Modifier.press(onClick = onClick).background(Color.White, RoundedCornerShape(50)).padding(start = 4.dp, end = 12.dp, top = 4.dp, bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        AvatarFace(q.eq, 36.dp)
        Text("🪙 ${q.coins}", style = MaterialTheme.typography.titleMedium, color = X.text, fontWeight = FontWeight.Bold)
    }
}

private fun tierColor(t: Int) = Color(Gear.TIERS[t].c)

/**
 * 我的人物（网页版 viewHero）：大大的人物、金币、过了几关、下一个品阶还差几关；按部位看装备，有的点一下穿上 / 脱下，
 * 没有的显示价钱（品阶没解锁显示还差几关），点了问一句"买吗"。最下面是金币流水。
 */
@Composable
fun HeroScreen(onBack: () -> Unit) {
    val a = app()
    val ctx = LocalContext.current
    val q = a.quest.state.value
    var slot by remember { mutableStateOf("hat") }
    var ask by remember { mutableStateOf<Item?>(null) }
    var msg by remember { mutableStateOf<String?>(null) }
    var fx by remember { mutableIntStateOf(0) }
    val next = (2..5).firstOrNull { !a.quest.tierOpen(it) }
    Box(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().background(X.paper).safeDrawingPadding().padding(horizontal = 14.dp)) {
            TopBar("我的人物", onBack = onBack) { Text("🪙 ${q.coins}", style = MaterialTheme.typography.titleLarge, color = X.text, fontWeight = FontWeight.Bold) }
            LazyVerticalGrid(GridCells.Fixed(3), Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Box(Modifier.fillMaxWidth().background(androidx.compose.ui.graphics.Brush.verticalGradient(listOf(Color(0xFFFFF3DD), Color(0xFFEFE6D6))), RoundedCornerShape(26.dp))
                        .padding(horizontal = 40.dp, vertical = 6.dp), contentAlignment = Alignment.Center) {
                        Canvas(Modifier.fillMaxWidth(0.62f).height(26.dp).align(Alignment.BottomCenter).offset(y = (-14).dp)) {
                            drawOval(Color(0x22000000), Offset.Zero, Size(size.width, size.height))
                        }
                        AvatarView(q.eq, Modifier.fillMaxWidth())
                        Confetti(Modifier.matchParentSize(), key = fx, count = if (fx > 0) 80 else 0)
                    }
                }
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Column(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(22.dp)).padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("🪙 ${q.coins}", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = X.text)
                            Text("　三科一共过了 ${q.cleared} 关", style = MaterialTheme.typography.bodyLarge, color = X.text2)
                        }
                        Text(next?.let { "再过 ${Gear.TIERS[it].need - q.cleared} 关，解锁【${Gear.TIERS[it].n}】装备" } ?: "所有品阶都解锁啦！", color = next?.let { tierColor(it) } ?: X.sun,
                            style = MaterialTheme.typography.titleSmall)
                        Text("金币怎么来：第一次过关 8～20 个，每过 4 关开一个宝箱送装备；热身复习每答对一个字词 +3（每天最多 60）。", fontSize = 13.sp, color = X.text2)
                    }
                }
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Gear.SLOTS.forEach { (k, n) ->
                            Text(n, Modifier.press { slot = k }.background(if (k == slot) X.mint else Color.White, RoundedCornerShape(50)).padding(14.dp, 8.dp),
                                color = if (k == slot) Color.White else X.text, style = MaterialTheme.typography.titleSmall)
                        }
                    }
                }
                items(Gear.ITEMS.filter { it.slot == slot }, key = { it.id }) { it0 ->
                    val owned = it0.id in q.owned; val on = q.eq[it0.slot] == it0.id; val open = a.quest.tierOpen(it0.tier)
                    Column(Modifier.press {
                        if (owned) { a.quest.equip(it0.id); Sfx.play("click", 0.5f) }
                        else if (!open) { msg = "再过 ${Gear.TIERS[it0.tier].need - q.cleared} 关，就能解锁${Gear.TIERS[it0.tier].n}装备" }
                        else { ask = it0 }
                    }.background(if (on) X.mintBg else Color.White, RoundedCornerShape(18.dp)).border(2.dp, if (on) X.mint else tierColor(it0.tier).copy(alpha = .45f), RoundedCornerShape(18.dp))
                        .padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(Gear.TIERS[it0.tier].n, Modifier.align(Alignment.Start).background(tierColor(it0.tier), RoundedCornerShape(50)).padding(8.dp, 1.dp),
                            fontSize = 11.sp, color = Color.White)
                        Box(Modifier.size(70.dp).alpha(if (owned || open) 1f else 0.4f), contentAlignment = Alignment.Center) {
                            Parts.thumb(ctx, it0.id)?.let { Image(it, it0.name, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) }
                                ?: Text("✨", fontSize = 34.sp)
                        }
                        Text(it0.name, fontSize = 14.sp, color = X.text, maxLines = 1)
                        Text(when { on -> "穿着 ✓"; owned -> "点一下穿上"; !open -> "🔒 ${Gear.TIERS[it0.tier].need} 关解锁"; else -> "🪙 ${it0.price}" },
                            fontSize = 12.sp, color = when { on -> X.mint; owned -> X.text2; !open -> X.text2; q.coins >= it0.price -> X.notYet; else -> X.text2 })
                    }
                }
                if (q.log.isNotEmpty()) item(span = { GridItemSpan(maxLineSpan) }) {
                    Column(Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 24.dp).background(Color.White, RoundedCornerShape(20.dp)).padding(14.dp)) {
                        Text("金币记录", style = MaterialTheme.typography.titleMedium, color = X.text)
                        q.log.take(12).forEach { (tm, n, why) ->
                            Row(Modifier.fillMaxWidth().padding(top = 4.dp)) {
                                Text(java.text.SimpleDateFormat("M/d HH:mm", java.util.Locale.CHINA).format(java.util.Date(tm)), fontSize = 13.sp, color = X.text2, modifier = Modifier.padding(end = 10.dp))
                                Text(why, fontSize = 14.sp, color = X.text, modifier = Modifier.weight(1f), maxLines = 1)
                                Text(if (n > 0) "+$n" else "$n", fontSize = 14.sp, color = if (n > 0) X.mint else X.coral, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
        ask?.let { it0 ->
            Box(Modifier.fillMaxSize().background(Color(0x66231E3A)).pointerInput(Unit) { detectTapGestures { ask = null } }, contentAlignment = Alignment.Center) {
                Column(Modifier.padding(30.dp).background(X.paper, RoundedCornerShape(28.dp)).pointerInput(Unit) { detectTapGestures { } }.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Parts.thumb(ctx, it0.id)?.let { Image(it, null, Modifier.size(110.dp), contentScale = ContentScale.Fit) }
                    Text("买下「${it0.name}」？", style = MaterialTheme.typography.titleLarge, color = X.text)
                    Text("要花 🪙 ${it0.price}，你有 🪙 ${q.coins}", color = X.text2)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        SoftButton("再想想", Modifier.weight(1f)) { ask = null }
                        BigButton("买！", Modifier.weight(1f), color = X.mint, height = 54.dp, enabled = q.coins >= it0.price) {
                            val why = a.quest.buy(it0.id)
                            if (why == null) { a.quest.equip(it0.id); Sfx.play("star"); fx++ } else msg = why
                            ask = null
                        }
                    }
                }
            }
        }
        msg?.let { m ->
            LaunchedEffect(m) { delay(2200); msg = null }
            Text(m, Modifier.align(Alignment.BottomCenter).padding(24.dp).background(X.inkDeep, RoundedCornerShape(20.dp)).padding(16.dp, 12.dp), color = Color.White, fontSize = 16.sp)
        }
    }
}

/**
 * 过关的奖励（网页版 chestShow + 飞金币）：只有金币时顶上弹一条，两秒后消失；开宝箱时盖一层，点宝箱打开，蹦出装备。
 */
@Composable
fun RewardLayer(onHero: () -> Unit) {
    val a = app()
    val r = a.quest.reward.value ?: return
    if (!r.chest) {
        LaunchedEffect(r) { Sfx.play("ding", 0.5f); delay(2200); if (a.quest.reward.value === r) a.quest.reward.value = null }
        Box(Modifier.fillMaxSize().statusBarsPadding(), contentAlignment = Alignment.TopCenter) {
            val sc = remember(r) { Animatable(0.4f) }
            LaunchedEffect(r) { sc.animateTo(1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow)) }
            Row(Modifier.padding(top = 10.dp).scale(sc.value).background(Color.White, RoundedCornerShape(50)).border(2.dp, X.sun, RoundedCornerShape(50))
                .padding(horizontal = 18.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("🪙 +${r.coins}", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = X.notYet)
                Text("  ${r.why}", fontSize = 15.sp, color = X.text2, maxLines = 1)
            }
        }
        return
    }
    ChestLayer(r, onHero)
}

@Composable
private fun ChestLayer(r: Reward, onHero: () -> Unit) {
    val a = app()
    val ctx = LocalContext.current
    var opened by remember(r) { mutableStateOf(false) }
    val shake = remember(r) { Animatable(0f) }
    val pop = remember(r) { Animatable(0f) }
    LaunchedEffect(r) { Sfx.play("whoosh", 0.5f); repeat(3) { shake.animateTo(8f, tween(70)); shake.animateTo(-8f, tween(70)) }; shake.animateTo(0f, tween(60)) }
    LaunchedEffect(opened) { if (opened) { Sfx.play("win"); pop.animateTo(1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessLow)) } }
    fun close() { a.quest.reward.value = null }
    Box(Modifier.fillMaxSize().background(Color(0xAA231E3A)).pointerInput(r) { detectTapGestures { if (opened) close() else opened = true } }, contentAlignment = Alignment.Center) {
        if (opened) Confetti(Modifier.fillMaxSize(), key = r, count = 120)
        Column(Modifier.padding(26.dp).background(X.paper, RoundedCornerShape(32.dp)).padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(if (opened) "宝箱打开啦！" else "过了 ${Gear.CHEST_EVERY} 关，得到一个宝箱！", style = MaterialTheme.typography.headlineSmall, color = X.ink, textAlign = TextAlign.Center)
            Box(Modifier.size(170.dp).rotate(shake.value).press { opened = true }, contentAlignment = Alignment.Center) {
                if (!AssetImage(if (opened) "img/props/chest_open.webp" else "img/props/chest.webp", Modifier.fillMaxSize())) Text("🎁", fontSize = 90.sp)
                val g = r.gift
                if (opened && g != null) Box(Modifier.size(110.dp).offset(y = (-60 * pop.value).dp).scale(0.3f + 0.9f * pop.value), contentAlignment = Alignment.Center) {
                    Parts.thumb(ctx, g.id)?.let { Image(it, g.name, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) }
                }
            }
            if (opened) {
                r.gift?.let { g ->
                    Text(Gear.TIERS[g.tier].n, Modifier.background(tierColor(g.tier), RoundedCornerShape(50)).padding(12.dp, 3.dp), color = Color.White, fontSize = 13.sp)
                    Text("得到「${g.name}」，已经穿上了！", style = MaterialTheme.typography.titleLarge, color = X.text, textAlign = TextAlign.Center)
                }
                Text("🪙 +${r.coins}", fontSize = 26.sp, fontWeight = FontWeight.Bold, color = X.notYet)
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    SoftButton("收下", Modifier.weight(1f)) { close() }
                    BigButton("看看我的人物", Modifier.weight(1.4f), color = X.mint, height = 54.dp) { close(); onHero() }
                }
            } else XiaomoSays("点一下宝箱，打开看看！", mood = Mood.WOW, size = 52.dp)
        }
    }
}
