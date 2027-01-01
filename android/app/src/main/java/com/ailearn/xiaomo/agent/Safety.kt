package com.ailearn.xiaomo.agent

/**
 * 儿童对话的安全层。它只能挡住明显的问题，不能代替家长：所有对话都记在家长区，家长可以随时看。
 */
object Safety {
    data class Checked(val text: String, val redacted: Boolean, val concern: Boolean)

    private val personal = listOf(
        Regex("1[3-9]\\d{9}"),                                        // 手机号
        Regex("\\d{17}[\\dXx]"),                                      // 身份证号
        Regex("\\d{6,}"),                                             // 长串数字（QQ 号、门牌、密码）
        Regex("[\\u4e00-\\u9fa5]{2,12}(路|街|巷|弄|小区|花园|号楼|单元)\\d*号?"), // 地址
        Regex("(微信|QQ|qq)号?[:：]?\\s*[A-Za-z0-9_-]{5,}"),
    )

    private val concernWords = listOf(
        "不想活", "想死", "去死", "自杀", "割自己", "伤害自己", "有人打我", "被打", "被欺负",
        "不敢回家", "害怕回家", "离家出走", "有人摸我", "陌生人让我",
    )

    const val CONCERN_REPLY = "听起来你遇到了很难受、很重要的事。请马上告诉爸爸妈妈、老师，或者你信任的大人，他们会帮你。你不是一个人。"
    const val PRIVACY_TIP = "小提醒：电话、地址、学校这些信息不要告诉 AI，也不要发到网上哦。"

    fun checkInput(raw: String): Checked {
        var t = raw.trim().take(300)
        val concern = concernWords.any { it in t }
        var redacted = false
        personal.forEach { re ->
            if (re.containsMatchIn(t)) { redacted = true; t = re.replace(t, "（已隐藏）") }
        }
        return Checked(t, redacted, concern)
    }

    private val blocked = listOf("杀人", "血腥", "色情", "赌博", "毒品", "自残", "裸")

    /** 去掉 Markdown 和表情，限制长度；出现不合适的词就换成固定的话。 */
    fun cleanOutput(s: String, maxChars: Int = 160): String {
        if (blocked.any { it in s }) return "这个话题小墨不方便聊。我们聊点别的吧，比如你今天最想知道的一个“为什么”？"
        val t = s.replace(Regex("[*#`>|~_]"), "")
            .replace(Regex("[\\x{1F000}-\\x{1FAFF}\\x{2600}-\\x{27BF}]"), "")
            .replace(Regex("\\s+"), " ").trim()
        if (t.length <= maxChars) return t
        val cut = t.take(maxChars)
        val end = cut.indexOfLast { it in "。！？!?" }
        return if (end > maxChars / 2) cut.take(end + 1) else "$cut……"
    }
}
