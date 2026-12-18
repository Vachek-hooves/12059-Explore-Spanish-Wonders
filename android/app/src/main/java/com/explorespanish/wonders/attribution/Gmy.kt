package com.explorespanish.wonders.attribution

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.MediaStore
import android.widget.Toast
import androidx.core.content.FileProvider
import java.io.File

val WEB_SCHEMES = listOf("http", "https", "about", "blob", "data")

private fun notInstalled(context: Context) {
    Toast.makeText(context, "The requested app is not installed.", Toast.LENGTH_SHORT).show()
}

fun openExternally(context: Context, url: String) {
    try {
        context.startActivity(
            Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        )
    } catch (e: Exception) {
        notInstalled(context)
    }
}

fun openIntentUrl(context: Context, url: String, loadFallback: (String) -> Unit) {
    val hashIndex = url.indexOf("#Intent;")
    val head = url.substring("intent://".length, if (hashIndex >= 0) hashIndex else url.length)
    val frag = if (hashIndex >= 0) url.substring(hashIndex + "#Intent;".length) else ""

    val params = HashMap<String, String>()
    frag.split(";").forEach { kv ->
        val eq = kv.indexOf("=")
        if (eq > 0) params[kv.substring(0, eq)] = kv.substring(eq + 1)
    }

    val targetScheme = params["scheme"]
    val pkg = params["package"]
    val fallback = params["S.browser_fallback_url"]?.let { Uri.decode(it) }

    if (targetScheme != null) {
        try {
            context.startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse("$targetScheme://$head"))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            )
            return
        } catch (e: Exception) {
        }
    }
    try {
        context.startActivity(
            Intent.parseUri(url, Intent.URI_INTENT_SCHEME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        )
        return
    } catch (e: Exception) {
    }
    if (fallback != null) {
        loadFallback(fallback)
        return
    }
    if (pkg != null) {
        try {
            context.startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$pkg"))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            )
            return
        } catch (e: Exception) {
        }
    }
    notInstalled(context)
}

fun shouldOverride(
    context: Context,
    reqUrl: String,
    currentUrl: String,
    loadInMain: (String) -> Unit,
): Boolean {
    if (reqUrl.contains("pay.google")) {
        if (currentUrl.isNotEmpty()) openExternally(context, currentUrl)
        return true
    }
    val scheme = reqUrl.substringBefore(":").lowercase()
    if (WEB_SCHEMES.contains(scheme)) return false
    if (scheme == "intent") openIntentUrl(context, reqUrl, loadInMain) else openExternally(context, reqUrl)
    return true
}

fun buildCameraIntent(context: Context): Pair<Intent?, Uri?> {
    return try {
        val imagesDir = File(context.cacheDir, "images").apply { mkdirs() }
        val file = File(imagesDir, "cap_${System.currentTimeMillis()}.jpg")
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
            putExtra(MediaStore.EXTRA_OUTPUT, uri)
            addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
        }
        if (intent.resolveActivity(context.packageManager) != null) intent to uri else null to null
    } catch (e: Exception) {
        null to null
    }
}
