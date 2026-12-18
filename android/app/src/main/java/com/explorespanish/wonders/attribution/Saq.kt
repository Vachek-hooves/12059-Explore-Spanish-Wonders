package com.explorespanish.wonders.attribution

import kotlin.random.Random

internal fun vFa(): String {
    val millis = System.currentTimeMillis()
    val rand = Random.nextInt(1_000_000, 10_000_000)
    return "$millis-$rand"
}
