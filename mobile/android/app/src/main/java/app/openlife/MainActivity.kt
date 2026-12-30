package app.openlife

import android.content.Intent
import android.os.Bundle
import android.os.SystemClock
import android.webkit.WebView
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.getcapacitor.BridgeActivity
import com.getcapacitor.WebViewListener

class MainActivity : BridgeActivity() {
    val lock = AppLock(this) { bridge?.webView }
    override fun onCreate(savedInstanceState: Bundle?) {
        // The logo stays until the page is there, for five seconds at most: no white screen in between.
        val from = SystemClock.uptimeMillis(); var loaded = false
        installSplashScreen().setKeepOnScreenCondition { !loaded && SystemClock.uptimeMillis() - from < 5000 }
        bridgeBuilder.addWebViewListener(object : WebViewListener() { override fun onPageLoaded(webView: WebView) { webView.postVisualStateCallback(0, object : WebView.VisualStateCallback() { override fun onComplete(id: Long) { loaded = true } }) } })
        registerPlugin(HealthPlugin::class.java)
        registerPlugin(SharePlugin::class.java)
        registerPlugin(PhonePlugin::class.java)
        registerPlugin(VoicePlugin::class.java)
        AppLock.guard(this)
        PhonePlugin.route = PhonePlugin.clean(intent?.getStringExtra("route"))
        super.onCreate(savedInstanceState)
    }
    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); PhonePlugin.clean(intent.getStringExtra("route"))?.let { r -> (bridge?.getPlugin("OpenLifePhone")?.instance as? PhonePlugin)?.arrive(r) } }
    override fun onResume() { super.onResume(); lock.onResume() }
    override fun onStop() { super.onStop(); lock.onStop() }
}
