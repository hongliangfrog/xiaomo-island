package com.ailearn.xiaomo

import android.app.Application
import androidx.compose.runtime.mutableStateOf
import com.ailearn.xiaomo.agent.AskCtx
import com.ailearn.xiaomo.agent.LlmClient
import com.ailearn.xiaomo.agent.Listener
import com.ailearn.xiaomo.agent.Speaker
import com.ailearn.xiaomo.content.Books
import com.ailearn.xiaomo.data.EventLog
import com.ailearn.xiaomo.data.LearnerRepository
import com.ailearn.xiaomo.data.SettingsRepository
import com.ailearn.xiaomo.ui.games.Sfx
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/** 全局单例：设置、学情、学习事件记录、语音、大模型客户端。数据都只存在这台手机里。 */
class XiaomoApp : Application() {
    val appScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    val llm = LlmClient()

    lateinit var settings: SettingsRepository
        private set
    lateinit var learner: LearnerRepository
        private set
    lateinit var events: EventLog
        private set
    lateinit var speaker: Speaker
        private set
    lateinit var listener: Listener
        private set
    /** 闯关的金币和装备（三科共用一个人物）。 */
    lateinit var quest: com.ailearn.xiaomo.data.QuestRepository
        private set

    /** 当前页面交给"问小墨"的内容（没有就不显示右上角的小墨按钮）；askOpen 为真时弹出对话框。 */
    val ask = mutableStateOf<AskCtx?>(null)
    val askOpen = mutableStateOf(false)

    override fun onCreate() {
        super.onCreate()
        Books.init(this)
        settings = SettingsRepository(this)
        learner = LearnerRepository(this)
        quest = com.ailearn.xiaomo.data.QuestRepository(this)
        learner.onDueRight = { quest.review() }
        events = EventLog(this)
        speaker = Speaker(this)
        listener = Listener(this)
        Sfx.init(this)
        appScope.launch { settings.settings.collect { speaker.enabled = it.voiceOn; Sfx.enabled = it.voiceOn } }
    }

    /**
     * 一关做完：记星星（只留最好的），第一次过关、多拿了星星就发金币，每 4 关开一个宝箱。
     * 所有记星星的地方都走这里（练习、游戏、讲解、做完就有 1 颗星）。
     */
    fun finish(ref: String, n: Int) {
        val old = learner.state.value.star(ref)
        learner.saveStars(ref, n)
        val stars = n.coerceIn(1, 3)
        if (stars > old) quest.level(old, stars, com.ailearn.xiaomo.learn.Acts.find(ref)?.title ?: "")
    }

    /** 家长区"清空学习记录"。 */
    fun clearLearning() {
        learner.clear()
        events.clear()
    }
}
