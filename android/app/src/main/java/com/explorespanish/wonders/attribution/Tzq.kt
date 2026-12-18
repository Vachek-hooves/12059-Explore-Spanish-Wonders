package com.explorespanish.wonders.attribution

import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

internal val hwi = OkHttpClient()

private val h1 = charArrayOf('C','o','n','t','e','n','t','-','T','y','p','e').concatToString()
private val h1v = charArrayOf(
    'a','p','p','l','i','c','a','t','i','o','n','/','j','s','o','n',
).concatToString()
private val h2 = charArrayOf('U','s','e','r','-','A','g','e','n','t').concatToString()

internal const val wGs = 0xC8

internal fun pNe(url: String, body: String, userAgent: String? = null): okhttp3.Response {
    val builder = Request.Builder()
        .url(url)
        .post(body.toRequestBody(h1v.toMediaType()))
        .addHeader(h1, h1v)
    if (userAgent != null) builder.addHeader(h2, userAgent)
    return hwi.newCall(builder.build()).execute()
}

internal fun dXu(url: String, userAgent: String? = null): okhttp3.Response {
    val builder = Request.Builder().url(url)
    if (userAgent != null) builder.addHeader(h2, userAgent)
    return hwi.newCall(builder.build()).execute()
}

internal fun yLt(url: String) {
    val request = Request.Builder().url(url).build()
    hwi.newCall(request).enqueue(object : okhttp3.Callback {
        override fun onFailure(call: okhttp3.Call, e: java.io.IOException) {}
        override fun onResponse(call: okhttp3.Call, response: okhttp3.Response) {
            response.close()
        }
    })
}
