package com.wenbox.app

import android.app.Activity
import android.app.DownloadManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.net.http.SslError
import android.os.Bundle
import android.os.Environment
import android.webkit.CookieManager
import android.webkit.SslErrorHandler
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var showingError = false

    companion object {
        private const val FILE_CHOOSER_REQUEST = 7101
        private const val HOME_URL = "https://wenbox.devs.surf/?source=android-apk"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(7, 21, 47)
        window.navigationBarColor = android.graphics.Color.rgb(7, 21, 47)

        webView = WebView(this)
        webView.setBackgroundColor(android.graphics.Color.rgb(7, 21, 47))
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = true
            builtInZoomControls = false
            displayZoomControls = false
            loadsImagesAutomatically = true
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                showingError = false
            }

            override fun onPageFinished(view: WebView, url: String) {
                showingError = false
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                if (request.isForMainFrame && !showingError) {
                    showLoadError("网页加载失败", "错误代码：${error.errorCode}\n${error.description}")
                }
            }

            override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, response: android.webkit.WebResourceResponse) {
                if (request.isForMainFrame && response.statusCode >= 500 && !showingError) {
                    showLoadError("网站服务器暂时无法响应", "HTTP ${response.statusCode}：${response.reasonPhrase}")
                }
            }

            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
                // Never bypass certificate validation. A failed subresource (for example /favicon.ico)
                // must not replace an otherwise successfully loaded main document with an error page.
                handler.cancel()
                val failedPath = Uri.parse(error.url).path.orEmpty()
                val isHomeDocument = failedPath.isEmpty() || failedPath == "/" || failedPath == "/index.html"
                if (isHomeDocument && !showingError) {
                    showLoadError("安全连接失败", "WenBox 主页面的 HTTPS 证书验证未通过。应用没有绕过证书检查。\n\n${error}")
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                return handleExternalUrl(request.url)
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                return try {
                    startActivityForResult(params.createIntent(), FILE_CHOOSER_REQUEST)
                    true
                } catch (_: ActivityNotFoundException) {
                    fileCallback = null
                    callback.onReceiveValue(null)
                    Toast.makeText(this@MainActivity, "未找到可用的文件选择器", Toast.LENGTH_SHORT).show()
                    true
                }
            }
        }

        webView.setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            try {
                val request = DownloadManager.Request(Uri.parse(url))
                val cookies = CookieManager.getInstance().getCookie(url)
                if (!cookies.isNullOrEmpty()) request.addRequestHeader("Cookie", cookies)
                if (!userAgent.isNullOrEmpty()) request.addRequestHeader("User-Agent", userAgent)
                request.setMimeType(mimeType)
                request.setTitle(URLUtil.guessFileName(url, contentDisposition, mimeType))
                request.setDescription("正在下载 WenBox 文件")
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                request.setDestinationInExternalPublicDir(
                    Environment.DIRECTORY_DOWNLOADS,
                    URLUtil.guessFileName(url, contentDisposition, mimeType)
                )
                (getSystemService(DOWNLOAD_SERVICE) as DownloadManager).enqueue(request)
                Toast.makeText(this, "已开始下载", Toast.LENGTH_SHORT).show()
            } catch (_: Exception) {
                Toast.makeText(this, "下载失败，请重试", Toast.LENGTH_SHORT).show()
            }
        }

        if (savedInstanceState == null) loadHome()
        else {
            val restored = webView.restoreState(savedInstanceState)
            if (restored == null) loadHome()
        }
    }

    private fun loadHome() {
        showingError = false
        webView.loadUrl(HOME_URL)
    }

    private fun showLoadError(title: String, detail: String) {
        showingError = true
        val safeTitle = title.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        val safeDetail = detail.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        val page = """
            <!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
            <style>
            *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px;
            background:radial-gradient(ellipse at 20% 10%,#17476b 0,transparent 48%),linear-gradient(145deg,#07152f,#101d3c 65%,#201b48);
            color:#f4f8ff;font-family:system-ui,sans-serif}.panel{width:min(100%,440px);padding:28px;border:1px solid #ffffff30;
            border-radius:26px;background:#ffffff12;backdrop-filter:blur(22px);box-shadow:0 20px 60px #0005}
            h2{margin:0 0 12px;font-size:22px}p{color:#c4d3e9;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}
            button{margin-top:16px;width:100%;padding:14px;border:1px solid #a4ffe0aa;border-radius:16px;
            background:linear-gradient(120deg,#8fffd533,#74bfff22);color:white;font-size:16px;font-weight:600}
            </style></head><body><main class="panel"><h2>$safeTitle</h2><p>$safeDetail</p>
            <p>请检查手机网络，或先在浏览器中打开 WenBox 确认网站可访问。</p>
            <button onclick="location.href='$HOME_URL'">重新加载</button></main></body></html>
        """.trimIndent()
        webView.loadDataWithBaseURL("https://wenbox.devs.surf/", page, "text/html", "UTF-8", null)
    }

    private fun handleExternalUrl(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return true
        if (scheme == "https" || scheme == "http") {
            if (uri.host?.equals("wenbox.devs.surf", ignoreCase = true) == true) return false
            return try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
                true
            } catch (_: ActivityNotFoundException) {
                true
            }
        }
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: Exception) {
            Toast.makeText(this, "设备上没有可打开此链接的应用", Toast.LENGTH_SHORT).show()
            true
        }
    }

    @Deprecated("Deprecated in Android API")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == FILE_CHOOSER_REQUEST) {
            val callback = fileCallback
            fileCallback = null
            callback?.onReceiveValue(
                if (resultCode == RESULT_OK) WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                else null
            )
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    @Deprecated("Deprecated in Android API")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) webView.goBack()
        else super.onBackPressed()
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
