package com.explorespanish.wonders

import android.app.Application
import com.onesignal.OneSignal
import com.explorespanish.wonders.attribution.ral

class WondersApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        OneSignal.initWithContext(this, ral)
    }
}
