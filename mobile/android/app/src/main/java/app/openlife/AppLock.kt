package app.openlife

import android.content.Context
import android.os.SystemClock
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import android.widget.FrameLayout
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_WEAK
import androidx.biometric.BiometricManager.Authenticators.DEVICE_CREDENTIAL
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity

/** Asks for the fingerprint, the face or the phone's own code before showing anything. The phone checks it, so no network is needed. */
class AppLock(private val a: FragmentActivity, private val page: () -> View?) {
    private var cover: View? = null
    private var asking = false
    private var leftAt = 0L
    private var open = false

    fun onResume() {
        guard(a)
        if (!isOn(a) || (open && leftAt > 0 && SystemClock.elapsedRealtime() - leftAt < GRACE)) return show(false)
        open = false; show(true); if (!asking) ask()
    }
    fun onStop() { leftAt = SystemClock.elapsedRealtime() }
    val covered get() = cover != null

    private fun show(locked: Boolean) {
        // The page keeps running behind, so sets ticked on the watch are still filed, but nothing of it can be seen or read aloud.
        page()?.visibility = if (locked) View.INVISIBLE else View.VISIBLE
        if (!locked) { cover?.let { (it.parent as? ViewGroup)?.removeView(it) }; cover = null; return }
        if (cover != null) return
        val dp = a.resources.displayMetrics.density
        cover = FrameLayout(a).apply {
            setBackgroundColor(ContextCompat.getColor(a, R.color.widget_bg)); isClickable = true
            addView(Button(a).apply { text = Texts.of(a).getString(R.string.lock_open); setOnClickListener { ask() } }, FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, (56 * dp).toInt(), Gravity.CENTER))
        }
        a.addContentView(cover, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
    }
    private fun ask() { asking = true; prompt(a) { ok -> asking = false; if (ok) { open = true; leftAt = 0; show(false) } } }

    companion object {
        private const val GRACE = 60000L
        private const val WAYS = BIOMETRIC_WEAK or DEVICE_CREDENTIAL
        private fun prefs(c: Context) = c.getSharedPreferences("openlife-lock", Context.MODE_PRIVATE)
        fun isOn(c: Context) = prefs(c).getBoolean("on", false)
        fun set(c: Context, on: Boolean) { prefs(c).edit().putBoolean("on", on).commit() }
        fun possible(c: Context) = BiometricManager.from(c).canAuthenticate(WAYS) == BiometricManager.BIOMETRIC_SUCCESS
        /** No picture of the page in the list of recent apps while the lock is on. */
        fun guard(a: FragmentActivity) { if (isOn(a)) a.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE) else a.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE) }
        fun prompt(a: FragmentActivity, done: (Boolean) -> Unit) = BiometricPrompt(a, ContextCompat.getMainExecutor(a), object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(r: BiometricPrompt.AuthenticationResult) = done(true)
            override fun onAuthenticationError(code: Int, msg: CharSequence) = done(false)
        }).authenticate(BiometricPrompt.PromptInfo.Builder().setTitle(Texts.of(a).getString(R.string.lock_title)).setAllowedAuthenticators(WAYS).setConfirmationRequired(false).build())
    }
}
