package com.explorespanish.wonders.attribution

import android.content.Context
import com.google.android.gms.ads.identifier.AdvertisingIdClient
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

internal suspend fun kRo(context: Context): String? = withContext(Dispatchers.IO) {
    try {
        AdvertisingIdClient.getAdvertisingIdInfo(context).id
    } catch (e: Exception) {
        null
    }
}
