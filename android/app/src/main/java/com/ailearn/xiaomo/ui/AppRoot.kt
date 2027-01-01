package com.ailearn.xiaomo.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ailearn.xiaomo.XiaomoApp
import com.ailearn.xiaomo.ui.components.AskSheet
import com.ailearn.xiaomo.ui.screens.ChatScreen
import com.ailearn.xiaomo.ui.screens.GateScreen
import com.ailearn.xiaomo.ui.screens.HomeScreen
import com.ailearn.xiaomo.ui.screens.ParentScreen
import com.ailearn.xiaomo.ui.screens.RestScreen
import com.ailearn.xiaomo.ui.screens.SubjectScreen
import com.ailearn.xiaomo.ui.screens.WelcomeScreen
import com.ailearn.xiaomo.ui.theme.X

sealed interface Screen {
    data object Welcome : Screen
    data object Home : Screen
    data class Subject(val subj: String) : Screen
    /** 打开一个活动。stop 不为空表示是从今天的旅程进来的，做完要点亮那一站。 */
    data class Act(val ref: String, val stop: String? = null) : Screen
    data object Chat : Screen
    data class Gate(val then: Screen) : Screen
    data object Parent : Screen
    data object Rest : Screen
    /** 我的人物：金币、装备。 */
    data object Hero : Screen
}

/** 当前 App 单例。 */
@Composable
fun app(): XiaomoApp = LocalContext.current.applicationContext as XiaomoApp

@Composable
fun AppRoot() {
    val a = app()
    val settings by a.settings.settings.collectAsStateWithLifecycle(initialValue = null)
    val s = settings
    if (s == null) { Box(Modifier.fillMaxSize().background(X.paper)); return }

    val stack = remember { mutableStateListOf<Screen>(if (s.child.nickname.isBlank()) Screen.Welcome else Screen.Home) }
    fun go(x: Screen) = stack.add(x)
    fun back() { if (stack.size > 1) stack.removeAt(stack.lastIndex) }
    fun home() { stack.clear(); stack.add(Screen.Home) }

    // 问小墨：页面换了（上下文变成空）就关掉对话框
    val askCtx = a.ask.value
    LaunchedEffect(askCtx == null) { if (askCtx == null) a.askOpen.value = false }
    if (a.askOpen.value && askCtx != null) AskSheet(askCtx, s, onClose = { a.askOpen.value = false })

    val top = stack.last()
    // 时间到了：正在做的那个活动可以做完（最多再多 5 分钟），回到首页、科目岛或聊天时再休息
    val inAct = top is Screen.Act && s.usedMinutesToday < s.dailyMinutes + 5
    val shown = if (s.timeUp && !inAct && top !is Screen.Parent && top !is Screen.Gate) Screen.Rest else top
    BackHandler(enabled = stack.size > 1 && shown !is Screen.Rest) { a.speaker.stop(); back() }

    AnimatedContent(
        targetState = shown,
        transitionSpec = { (slideInHorizontally(tween(300)) { it / 6 } + fadeIn(tween(300))) togetherWith fadeOut(tween(160)) },
        modifier = Modifier.fillMaxSize().background(X.paper),
        label = "screen",
    ) { scr ->
        when (scr) {
            Screen.Welcome -> WelcomeScreen(onDone = ::home, onParent = { go(Screen.Gate(Screen.Parent)) })
            Screen.Home -> HomeScreen(s, onStop = {
                if (it.id == "yw" || it.id == "en") a.learner.setPlan(it.id, it.ref)   // 数学站在 mathRoute 里锁定知识点
                go(Screen.Act(it.ref, it.id))
            }, onChat = { go(Screen.Chat) },
                onParent = { go(Screen.Gate(Screen.Parent)) }, onSubject = { go(Screen.Subject(it)) }, onHero = { go(Screen.Hero) })
            is Screen.Subject -> SubjectScreen(scr.subj, onAct = { go(Screen.Act(it.ref)) }, onBack = ::back)
            is Screen.Act -> ActRoute(scr.ref, s,
                done = {
                    a.finish(scr.ref, 1)   // 做完就有 1 颗星；练习和游戏会按表现记更多（只留最好的）
                    scr.stop?.let { a.learner.markStop(it) }
                    if (scr.stop != null) home() else back()
                },
                back = ::back, open = { go(Screen.Act(it, scr.stop)) }, fromStop = scr.stop)
            Screen.Chat -> ChatScreen(s, onBack = ::back)
            is Screen.Gate -> GateScreen(onPass = { back(); go(scr.then) }, onBack = ::back)
            Screen.Parent -> ParentScreen(s, onBack = ::back)
            Screen.Rest -> RestScreen(onParent = { go(Screen.Gate(Screen.Parent)) })
            Screen.Hero -> com.ailearn.xiaomo.ui.hero.HeroScreen(onBack = ::back)
        }
    }
    // 过关奖励：金币条、开宝箱（盖在所有页面上面）
    com.ailearn.xiaomo.ui.hero.RewardLayer(onHero = { if (stack.lastOrNull() != Screen.Hero) go(Screen.Hero) })
}
