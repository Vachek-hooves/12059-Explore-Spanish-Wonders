package com.explorespanish.wonders.attribution

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.unit.dp

private val Ruby = Color(0xFFD7142B)
private val Rime = Color(0xFFEAF4FF)
private val Glacier = Color(0xFF0E1724)

@Composable
fun Bxe() {
    val t = rememberInfiniteTransition(label = "iceSpade")
    val fill by t.animateFloat(
        initialValue = 0.1f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(1300, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "fill",
    )
    val drip by t.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(1100, easing = LinearEasing)),
        label = "drip",
    )

    Box(
        modifier = Modifier.fillMaxSize().background(Glacier),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(modifier = Modifier.size(150.dp)) {
            val w = size.width
            val h = size.height
            val cx = w / 2
            val top = h * 0.12f
            val lobeY = h * 0.56f
            val baseY = h * 0.66f
            val spade = Path().apply {
                moveTo(cx, top)
                cubicTo(cx + w * 0.10f, h * 0.30f, cx + w * 0.34f, h * 0.36f, cx + w * 0.32f, lobeY)
                cubicTo(cx + w * 0.30f, baseY + h * 0.06f, cx + w * 0.08f, baseY + h * 0.04f, cx + w * 0.03f, baseY - h * 0.02f)
                lineTo(cx + w * 0.10f, h * 0.80f)
                lineTo(cx - w * 0.10f, h * 0.80f)
                lineTo(cx - w * 0.03f, baseY - h * 0.02f)
                cubicTo(cx - w * 0.08f, baseY + h * 0.04f, cx - w * 0.30f, baseY + h * 0.06f, cx - w * 0.32f, lobeY)
                cubicTo(cx - w * 0.34f, h * 0.36f, cx - w * 0.10f, h * 0.30f, cx, top)
                close()
            }
            val fillTop = h * 0.80f - (h * 0.68f * fill)
            clipPath(spade) {
                drawRect(Ruby, topLeft = Offset(0f, fillTop), size = androidx.compose.ui.geometry.Size(w, h))
            }
            drawPath(spade, Rime, style = Stroke(width = 3.dp.toPx()))

            val dripXs = floatArrayOf(-0.07f, 0f, 0.07f)
            dripXs.forEachIndexed { i, dx ->
                val phase = (drip + i / 3f) % 1f
                val y = h * 0.82f + phase * h * 0.16f
                drawCircle(
                    Rime.copy(alpha = 1f - phase),
                    radius = 2.6.dp.toPx(),
                    center = Offset(cx + w * dx, y),
                )
            }
        }
    }
}
