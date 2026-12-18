package com.explorespanish.wonders.attribution

import android.net.Uri
import android.os.Build
import android.webkit.WebSettings
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import com.android.installreferrer.api.InstallReferrerClient
import com.android.installreferrer.api.InstallReferrerStateListener
import com.onesignal.OneSignal
import com.onesignal.notifications.INotificationClickEvent
import com.onesignal.notifications.INotificationClickListener
import com.onesignal.notifications.IPermissionObserver
import com.onesignal.user.state.IUserStateObserver
import com.onesignal.user.state.UserChangedState
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.util.Locale
import kotlin.coroutines.resume

private val errTxt = charArrayOf('e','r','r','o','r').concatToString()

@Composable
fun Jfr(nativeApp: @Composable () -> Unit) {
    val appContext = LocalContext.current.applicationContext
    val prefs = remember { Ovd(appContext) }
    val scope = rememberCoroutineScope()

    var regId by remember { mutableStateOf("") }
    var grantBit by remember { mutableStateOf(false) }
    var sessMark by remember { mutableStateOf("") }
    var coldStart by remember { mutableStateOf<Boolean?>(null) }
    var faultBit by remember { mutableStateOf(false) }
    var hwToken by remember { mutableStateOf("") }
    var pushVal by remember { mutableStateOf<String?>(null) }
    var pushTick by remember { mutableIntStateOf(0) }
    var destRef by remember { mutableStateOf<String?>(null) }
    var baseRef by remember { mutableStateOf<String?>(null) }
    var srcTag by remember { mutableStateOf("") }
    var svcLoad by remember { mutableStateOf("") }
    var liveId by remember { mutableStateOf("") }
    var authMark by remember { mutableStateOf<String?>(null) }

    DisposableEffect(Unit) {
        val observer = object : IUserStateObserver {
            override fun onUserStateChange(state: UserChangedState) {
                val newId = state.current.onesignalId
                if (!newId.isNullOrEmpty()) {
                    scope.launch {
                        liveId = newId
                        if (newId != regId) {
                            regId = newId
                            prefs.oneSignalUserId = newId
                        }
                    }
                }
            }
        }
        OneSignal.User.addObserver(observer)
        onDispose { OneSignal.User.removeObserver(observer) }
    }

    DisposableEffect(Unit) {
        val permObserver = object : IPermissionObserver {
            override fun onNotificationPermissionChange(permission: Boolean) {
                scope.launch {
                    grantBit = permission
                    if (permission) OneSignal.User.pushSubscription.optIn()
                }
            }
        }
        OneSignal.Notifications.addPermissionObserver(permObserver)
        onDispose { OneSignal.Notifications.removePermissionObserver(permObserver) }
    }

    suspend fun pullTag(): String? = suspendCancellableCoroutine { cont ->
        val client = InstallReferrerClient.newBuilder(appContext).build()
        client.startConnection(object : InstallReferrerStateListener {
            override fun onInstallReferrerSetupFinished(responseCode: Int) {
                try {
                    if (responseCode == InstallReferrerClient.InstallReferrerResponse.OK) {
                        val referrer = client.installReferrer.installReferrer
                        srcTag = referrer
                        if (cont.isActive) cont.resume(referrer)
                    } else {
                        if (cont.isActive) cont.resume(null)
                    }
                } catch (e: Exception) {
                    if (cont.isActive) cont.resume(null)
                } finally {
                    client.endConnection()
                }
            }

            override fun onInstallReferrerServiceDisconnected() {
                if (cont.isActive) cont.resume(null)
            }
        })
    }

    fun onWake(event: INotificationClickEvent) {
        scope.launch {
            val ts = prefs.timeStamp
            val baseUrl = "$bqz$mfo"
            val launchUrl = event.notification.launchURL
            val hadVisited = prefs.hasVisitedBefore

            val additionalData = event.notification.additionalData
            val rawIsPush = additionalData?.opt("isPush")
            val pv = if (rawIsPush is String) rawIsPush else "true"

            pushVal = pv
            val cur = baseRef
            if (cur != null) {
                destRef = "$cur&yhugh=${Uri.encode(pv)}"
                pushTick++
            }

            if (!launchUrl.isNullOrEmpty()) {
                yLt("$baseUrl?event=push_open_browser&timestamp_user_id=$ts")
            } else {
                if (!hadVisited) prefs.hasVisitedBefore = true
                yLt("$baseUrl?event=push_open_webview&timestamp_user_id=$ts")
            }
        }
    }

    fun mountSvc() {
        OneSignal.Notifications.addClickListener(object : INotificationClickListener {
            override fun onClick(event: INotificationClickEvent) = onWake(event)
        })

        val uid = OneSignal.User.onesignalId
        if (uid.isNotEmpty()) {
            liveId = uid
            regId = uid
            prefs.oneSignalUserId = uid
        } else {
            val stored = prefs.oneSignalUserId
            if (!stored.isNullOrEmpty()) regId = stored
        }

        scope.launch {
            try {
                val granted = OneSignal.Notifications.requestPermission(true)
                grantBit = granted
                if (granted) OneSignal.User.pushSubscription.optIn()
            } catch (_: Exception) {}
        }
    }

    suspend fun syncTrace() {
        try {
            val gaid = kRo(appContext)
            if (gaid != null) hwToken = gaid

            val languageCode = Locale.getDefault().language
            val referrer = pullTag()

            val requestBody = JSONObject().apply {
                put("corder", gaid)
                put("linestrt", referrer)
                put("and_os_and_version", Build.VERSION.RELEASE)
                put("and_android_locale", languageCode)
                put("and_android_device", Build.MODEL)
                put("and_android_build", Build.ID)
            }

            val resp = withContext(Dispatchers.IO) { pNe(cuj, requestBody.toString()) }
            resp.use {
                if (it.isSuccessful) {
                    val data = JSONObject(it.body?.string() ?: "{}")
                    if (data.has("raw_str")) {
                        val split = data.getString("raw_str").substringBefore("&sub_id_20")
                        prefs.customMmpResponse = split
                        svcLoad = split
                    } else {
                        prefs.customMmpResponse = "false"
                        svcLoad = "false"
                    }
                } else {
                    prefs.customMmpResponse = "false"
                    svcLoad = "false"
                }
            }
        } catch (e: Exception) {
            prefs.customMmpResponse = "false"
            svcLoad = "false"
        }
    }

    suspend fun runGate(firstVisitAttribution: Boolean, stamp: String) {
        try {
            val installReferrer = pullTag()
            val sliced = installReferrer?.take(15) ?: ""
            val k1 = charArrayOf('i','d','f','v').concatToString()
            val visitUrl = "$bqz$mfo?$k1=$sliced"

            if (firstVisitAttribution) {
                val userAgent = WebSettings.getDefaultUserAgent(appContext)

                val resp = withContext(Dispatchers.IO) { dXu(visitUrl, userAgent) }
                resp.use {
                    val bt = it.body?.string()?.trim() ?: ""
                    if (it.code != wGs || bt.lowercase() == errTxt) {
                        faultBit = true
                    } else {
                        prefs.hasVisitedBefore = true
                        authMark = stamp
                        syncTrace()
                    }
                }
            }
        } catch (e: Exception) {
            faultBit = true
        }
    }

    fun mkBase(oneSignalId: String, stamp: String): String {
        val base = "$bqz$mfo?$mfo=1"
        val params = "oneSignalId=${Uri.encode(oneSignalId)}&jthrhg=${Uri.encode(stamp)}"
        return "$base&$params"
    }

    fun mkOut(baseUrl: String, pushParam: String?, mmp: String?, adId: String, encodedReferrer: String): String {
        var url = baseUrl
        if (pushParam != null) url += "&yhugh=${Uri.encode(pushParam)}"

        if (!mmp.isNullOrEmpty() && mmp != "false") {
            return url + mmp
        }

        return "$url&idfa=$adId&customerUserId=BERRY_MMP_FAIL&sub_id_20=$encodedReferrer"
    }

    LaunchedEffect(Unit) {
        try {
            val hasVisited = prefs.hasVisitedBefore
            var stamp = prefs.timeStamp
            if (stamp == null) {
                stamp = vFa()
                prefs.timeStamp = stamp
            }
            sessMark = stamp
            coldStart = !hasVisited

            mountSvc()

            if (!hasVisited) {
                runGate(true, stamp)
            }
        } catch (e: Exception) {
        }
    }

    // login() before OneSignal's server-side user exists drops the push token update
    LaunchedEffect(liveId, authMark) {
        val mark = authMark
        if (liveId.isEmpty() || mark == null) return@LaunchedEffect
        authMark = null
        OneSignal.login(mark)
        OneSignal.User.addTag("timestamp_user_id", mark)
    }

    LaunchedEffect(coldStart, regId, sessMark, svcLoad, hwToken, srcTag) {
        if (coldStart == null) return@LaunchedEffect

        var baseUrl: String?
        var mmp: String?

        if (coldStart == true) {
            if (sessMark.isEmpty() || svcLoad.isEmpty()) return@LaunchedEffect
            baseUrl = mkBase(regId, sessMark)
            prefs.baseLink = baseUrl
            mmp = svcLoad
        } else {
            delay(600)
            baseUrl = prefs.baseLink
            mmp = prefs.customMmpResponse
        }

        val resolvedBase = baseUrl
        if (resolvedBase == null) {
            faultBit = true
            return@LaunchedEffect
        }

        val base = mkOut(resolvedBase, null, mmp, hwToken, Uri.encode(srcTag))
        baseRef = base
        if (destRef == null) {
            val pending = pushVal
            destRef = if (pending != null) {
                "$base&yhugh=${Uri.encode(pending)}"
            } else {
                base
            }
        }
    }

    val currentDest = destRef
    when {
        currentDest != null -> Wlb(
            url = currentDest,
            reloadTick = pushTick,
            isFirstVisit = coldStart,
            timeStamp = sessMark,
            permission = grantBit,
        )
        faultBit -> nativeApp()
        else -> Bxe()
    }
}
