package com.explorespanish.wonders.attribution

import android.Manifest
import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Environment
import android.os.Message
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember

import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.core.content.ContextCompat

private fun fetchEvent(eventName: String, stamp: String?) {
    yLt("$bqz$mfo?event=$eventName&timestamp_user_id=$stamp")
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun Wlb(
    url: String,
    reloadTick: Int = 0,
    isFirstVisit: Boolean?,
    timeStamp: String,
    permission: Boolean,
) {
    val context = androidx.compose.ui.platform.LocalContext.current

    val webRef = remember { mutableStateOf<WebView?>(null) }
    val curUrl = remember { mutableStateOf("") }
    val canBack = remember { mutableStateOf(false) }
    val fileCb = remember { mutableStateOf<ValueCallback<Array<Uri>>?>(null) }
    val camUri = remember { mutableStateOf<Uri?>(null) }

    val popupWebView = remember { mutableStateOf<WebView?>(null) }
    fun closePopup() {
        popupWebView.value?.destroy()
        popupWebView.value = null
    }

    val fileChooserLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val cb = fileCb.value
        fileCb.value = null
        if (cb != null) {
            val uris: Array<Uri>? = when {
                result.resultCode != android.app.Activity.RESULT_OK -> null
                result.data == null && camUri.value != null -> arrayOf(camUri.value!!)
                else -> WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
            }
            cb.onReceiveValue(uris)
        }
    }

    val pendingWebPermission = remember { mutableStateOf<PermissionRequest?>(null) }
    val webPermLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) { results ->
        val req = pendingWebPermission.value
        pendingWebPermission.value = null
        if (req != null) {
            val allowed = req.resources.filter { res ->
                when (res) {
                    PermissionRequest.RESOURCE_VIDEO_CAPTURE -> results[Manifest.permission.CAMERA] == true
                    PermissionRequest.RESOURCE_AUDIO_CAPTURE -> results[Manifest.permission.RECORD_AUDIO] == true
                    else -> true
                }
            }
            if (allowed.isNotEmpty()) req.grant(allowed.toTypedArray()) else req.deny()
        }
    }
    val camCapturePermLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { }

    LaunchedEffect(isFirstVisit, permission) {
        if (isFirstVisit == true && permission) fetchEvent("push_subscribe", timeStamp)
    }

    LaunchedEffect(isFirstVisit) {
        if (isFirstVisit == true) {
            val prefs = Ovd(context)
            fetchEvent("uniq_visit", prefs.timeStamp ?: timeStamp)
        }
    }

    LaunchedEffect(Unit) {
        fetchEvent("webview_open", timeStamp)
    }

    BackHandler(enabled = canBack.value) { webRef.value?.goBack() }

    LaunchedEffect(reloadTick, url) {
        if (reloadTick > 0) {
            webRef.value?.loadUrl(url)
        }
    }

    AndroidView(
        modifier = Modifier
            .fillMaxSize()
            .windowInsetsPadding(WindowInsets.systemBars)
            .background(Color.Black),
        factory = { ctx ->
            WebView(ctx).apply {
                webRef.value = this
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT,
                )
                setBackgroundColor(android.graphics.Color.BLACK)

                with(settings) {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    mediaPlaybackRequiresUserGesture = false
                    allowFileAccess = true
                    javaScriptCanOpenWindowsAutomatically = true
                    setSupportMultipleWindows(true)
                    mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                    loadWithOverviewMode = true
                    useWideViewPort = true
                    databaseEnabled = true
                }

                CookieManager.getInstance().apply {
                    setAcceptCookie(true)
                    setAcceptThirdPartyCookies(webRef.value!!, true)
                }

                setDownloadListener { dlUrl, userAgent, contentDisposition, mimeType, _ ->
                    try {
                        val fileName = URLUtil.guessFileName(dlUrl, contentDisposition, mimeType)
                        val request = DownloadManager.Request(Uri.parse(dlUrl)).apply {
                            setMimeType(mimeType)
                            addRequestHeader("User-Agent", userAgent)
                            setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                            setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                        }
                        val dm = context.getSystemService(android.content.Context.DOWNLOAD_SERVICE) as DownloadManager
                        dm.enqueue(request)
                        Toast.makeText(context, "Downloading $fileName…", Toast.LENGTH_LONG).show()
                    } catch (e: Exception) {
                        Toast.makeText(context, "Could not download file", Toast.LENGTH_LONG).show()
                    }
                }

                webViewClient = object : WebViewClient() {
                    override fun onPageStarted(view: WebView?, u: String?, favicon: Bitmap?) {
                        if (!u.isNullOrEmpty()) curUrl.value = u
                    }

                    override fun onPageFinished(view: WebView, u: String?) {
                        view.evaluateJavascript(
                            "document.querySelectorAll('a[target=\"_blank\"],form[target=\"_blank\"]')" +
                                ".forEach(function(e){e.removeAttribute('target');});",
                            null,
                        )
                    }

                    override fun doUpdateVisitedHistory(view: WebView?, u: String?, isReload: Boolean) {
                        if (!u.isNullOrEmpty()) curUrl.value = u
                        canBack.value = view?.canGoBack() == true
                    }

                    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                        val reqUrl = request.url?.toString() ?: return false
                        return shouldOverride(context, reqUrl, curUrl.value) { t -> view.loadUrl(t) }
                    }
                }

                webChromeClient = object : WebChromeClient() {
                    override fun onCreateWindow(
                        view: WebView,
                        isDialog: Boolean,
                        isUserGesture: Boolean,
                        resultMsg: Message,
                    ): Boolean {
                        closePopup()
                        val popup = WebView(context).apply {
                            layoutParams = ViewGroup.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT,
                            )
                            with(settings) {
                                javaScriptEnabled = true
                                domStorageEnabled = true
                                mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                                loadWithOverviewMode = true
                                useWideViewPort = true
                            }
                            webViewClient = object : WebViewClient() {
                                override fun shouldOverrideUrlLoading(
                                    v: WebView,
                                    req: WebResourceRequest,
                                ): Boolean {
                                    val reqUrl = req.url?.toString() ?: return false
                                    val handled = shouldOverride(context, reqUrl, curUrl.value) { t -> v.loadUrl(t) }
                                    if (handled) closePopup()
                                    return handled
                                }
                            }
                        }
                        popupWebView.value = popup
                        (resultMsg.obj as WebView.WebViewTransport).webView = popup
                        resultMsg.sendToTarget()
                        return true
                    }

                    override fun onPermissionRequest(request: PermissionRequest) {
                        val androidPerms = request.resources.mapNotNull { res ->
                            when (res) {
                                PermissionRequest.RESOURCE_VIDEO_CAPTURE -> Manifest.permission.CAMERA
                                PermissionRequest.RESOURCE_AUDIO_CAPTURE -> Manifest.permission.RECORD_AUDIO
                                else -> null
                            }
                        }.distinct()
                        if (androidPerms.isEmpty()) {
                            request.grant(request.resources)
                            return
                        }
                        pendingWebPermission.value = request
                        webPermLauncher.launch(androidPerms.toTypedArray())
                    }

                    override fun onShowFileChooser(
                        webView: WebView,
                        callback: ValueCallback<Array<Uri>>,
                        params: FileChooserParams,
                    ): Boolean {
                        fileCb.value?.onReceiveValue(null)
                        fileCb.value = callback

                        val contentIntent = params.createIntent()
                        val hasCamPerm = ContextCompat.checkSelfPermission(
                            context,
                            Manifest.permission.CAMERA,
                        ) == PackageManager.PERMISSION_GRANTED
                        val (camIntent, camOut) = if (hasCamPerm) buildCameraIntent(context) else null to null
                        if (!hasCamPerm) camCapturePermLauncher.launch(Manifest.permission.CAMERA)
                        camUri.value = camOut

                        val chooser = android.content.Intent(android.content.Intent.ACTION_CHOOSER).apply {
                            putExtra(android.content.Intent.EXTRA_INTENT, contentIntent)
                            putExtra(android.content.Intent.EXTRA_TITLE, "Select")
                            if (camIntent != null) {
                                putExtra(
                                    android.content.Intent.EXTRA_INITIAL_INTENTS,
                                    arrayOf(camIntent),
                                )
                            }
                        }

                        return try {
                            fileChooserLauncher.launch(chooser)
                            true
                        } catch (e: Exception) {
                            fileCb.value = null
                            false
                        }
                    }
                }

                loadUrl(url)
            }
        },
    )

    popupWebView.value?.let { popup ->
        Dialog(
            onDismissRequest = { closePopup() },
            properties = DialogProperties(usePlatformDefaultWidth = false),
        ) {
            Box(modifier = Modifier.fillMaxSize().background(Color.Black)) {
                AndroidView(modifier = Modifier.fillMaxSize(), factory = { popup })
                Text(
                    text = "✕ Close",
                    color = Color.White,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(16.dp)
                        .clickable { closePopup() },
                )
            }
        }
    }
}
