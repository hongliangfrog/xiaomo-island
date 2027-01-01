package com.ailearn.xiaomo.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer

/** 点错时左右抖一下（网页版的 shake）。n 每加一就抖一次，0 不抖。 */
@Composable
fun Modifier.shakeOn(n: Int): Modifier {
    val x = remember { Animatable(0f) }
    LaunchedEffect(n) {
        if (n > 0) for (v in listOf(16f, -13f, 10f, -7f, 4f, 0f)) x.animateTo(v, tween(45))
    }
    return this.graphicsLayer { translationX = x.value }
}
