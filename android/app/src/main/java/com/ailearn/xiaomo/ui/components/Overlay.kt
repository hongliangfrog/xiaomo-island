package com.ailearn.xiaomo.ui.components

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import com.ailearn.xiaomo.ui.theme.X

/**
 * 盖在当前页面上的一整页（比如做题时看讲解、讲解里看课本）。下面那一页的进度都还在；
 * 返回键只关掉这一层。点到这一层的空白处不会漏到下面去。
 */
@Composable
fun FullOverlay(onClose: () -> Unit, content: @Composable BoxScope.() -> Unit) {
    BackHandler(onBack = onClose)
    Box(Modifier.fillMaxSize().background(X.paper).pointerInput(Unit) { detectTapGestures { } }, content = content)
}
