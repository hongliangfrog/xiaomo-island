package com.ailearn.xiaomo.data

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import java.security.KeyStore
import java.time.LocalDate
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "settings")

data class ChildProfile(
    val nickname: String = "",
    val interests: List<String> = emptyList(),
)

data class LlmConfig(val baseUrl: String, val model: String, val apiKey: String?) {
    val ready: Boolean get() = !apiKey.isNullOrBlank() && baseUrl.isNotBlank() && model.isNotBlank()
    val keyTail: String get() = apiKey?.takeLast(4).orEmpty()
}

data class AppSettings(
    val child: ChildProfile,
    val llm: LlmConfig,
    val dailyMinutes: Int,
    val voiceOn: Boolean,
    val usedSecondsToday: Int,
) {
    val usedMinutesToday: Int get() = usedSecondsToday / 60
    val timeUp: Boolean get() = usedMinutesToday >= dailyMinutes
}

class SettingsRepository(private val ctx: Context) {
    companion object {
        /**
         * 阿里云百炼按量付费（华北2 北京）的 Anthropic 兼容地址，家长用的是按量付费的 Key。
         * （Token Plan 个人版只允许在编程工具里交互使用，不能放在 App 里。）
         */
        const val DEFAULT_BASE_URL = "https://dashscope.aliyuncs.com/apps/anthropic"
        const val DEFAULT_MODEL = "qwen3.8-flash"
        val INTEREST_OPTIONS = listOf("恐龙", "太空", "动物", "海洋", "足球", "画画", "音乐", "机器人", "汽车", "美食", "植物", "魔法")
    }

    private object K {
        val nick = stringPreferencesKey("nickname")
        val interests = stringPreferencesKey("interests")
        val baseUrl = stringPreferencesKey("llm_base_url")
        val model = stringPreferencesKey("llm_model")
        val keyEnc = stringPreferencesKey("llm_key_enc")
        val dailyMin = intPreferencesKey("daily_minutes")
        val voice = booleanPreferencesKey("voice_on")
        val usedDate = stringPreferencesKey("used_date")
        val usedSec = intPreferencesKey("used_sec")
    }

    val settings: Flow<AppSettings> = ctx.dataStore.data.map { p ->
        val today = LocalDate.now().toString()
        AppSettings(
            child = ChildProfile(
                nickname = p[K.nick].orEmpty(),
                interests = p[K.interests].orEmpty().split(',').filter { it.isNotBlank() },
            ),
            llm = LlmConfig(
                baseUrl = p[K.baseUrl] ?: DEFAULT_BASE_URL,
                model = p[K.model] ?: DEFAULT_MODEL,
                apiKey = p[K.keyEnc]?.let { KeyVault.decrypt(it) },
            ),
            dailyMinutes = p[K.dailyMin] ?: 40,
            voiceOn = p[K.voice] ?: true,
            usedSecondsToday = if (p[K.usedDate] == today) p[K.usedSec] ?: 0 else 0,
        )
    }.flowOn(Dispatchers.Default)

    suspend fun saveChild(c: ChildProfile) {
        ctx.dataStore.edit {
            it[K.nick] = c.nickname.trim()
            it[K.interests] = c.interests.joinToString(",")
        }
    }

    /** newKey 为空表示不改已保存的 Key。 */
    suspend fun saveLlm(baseUrl: String, model: String, newKey: String?) {
        val enc = newKey?.trim()?.takeIf { it.isNotEmpty() }?.let { KeyVault.encrypt(it) }
        ctx.dataStore.edit {
            it[K.baseUrl] = baseUrl.trim().trimEnd('/')
            it[K.model] = model.trim()
            if (enc != null) it[K.keyEnc] = enc
        }
    }

    suspend fun clearKey() {
        ctx.dataStore.edit { it.remove(K.keyEnc) }
    }

    suspend fun saveLimits(dailyMinutes: Int, voiceOn: Boolean) {
        ctx.dataStore.edit {
            it[K.dailyMin] = dailyMinutes
            it[K.voice] = voiceOn
        }
    }

    suspend fun addUsage(seconds: Int) {
        ctx.dataStore.edit {
            val today = LocalDate.now().toString()
            val cur = if (it[K.usedDate] == today) it[K.usedSec] ?: 0 else 0
            it[K.usedDate] = today
            it[K.usedSec] = maxOf(0, cur + seconds)   // 家长"再给 10 分钟"时传负数
        }
    }

    suspend fun resetUsageToday() {
        ctx.dataStore.edit { it[K.usedSec] = 0 }
    }

    suspend fun clearAll() {
        ctx.dataStore.edit { it.clear() }
    }
}

/** API Key 用安卓 Keystore 里的 AES 密钥加密后保存。安装包里没有任何 Key。 */
object KeyVault {
    private const val ALIAS = "xiaomo_llm_key_v1"
    private const val TRANSFORM = "AES/GCM/NoPadding"

    private fun secretKey(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey(ALIAS, null) as? SecretKey)?.let { return it }
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        gen.init(
            KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build()
        )
        return gen.generateKey()
    }

    fun encrypt(plain: String): String {
        val c = Cipher.getInstance(TRANSFORM)
        c.init(Cipher.ENCRYPT_MODE, secretKey())
        return Base64.encodeToString(c.iv + c.doFinal(plain.toByteArray(Charsets.UTF_8)), Base64.NO_WRAP)
    }

    fun decrypt(enc: String): String? = runCatching {
        val all = Base64.decode(enc, Base64.NO_WRAP)
        val c = Cipher.getInstance(TRANSFORM)
        c.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(128, all, 0, 12))
        String(c.doFinal(all, 12, all.size - 12), Charsets.UTF_8)
    }.getOrNull()
}
