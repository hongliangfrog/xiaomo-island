package com.ailearn.xiaomo

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.ailearn.xiaomo.ui.AppRoot
import com.ailearn.xiaomo.ui.theme.XiaomoTheme
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { XiaomoTheme { AppRoot() } }

        // App 在前台时每 15 秒记一次使用时长，用于每天的时长上限
        val app = application as XiaomoApp
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.RESUMED) {
                while (isActive) {
                    delay(15_000)
                    app.settings.addUsage(15)
                }
            }
        }
    }

    override fun onPause() {
        super.onPause()
        (application as XiaomoApp).speaker.stop()
    }
}
