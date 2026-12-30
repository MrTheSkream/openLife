package app.openlife.wear

import android.Manifest
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Paint
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.TextUtils
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.wear.ambient.AmbientLifecycleObserver
import app.openlife.live.LiveEvent
import app.openlife.live.countdown

/** One screen: the current set and a large button. During a rest, the time left goes round the edge. */
class WorkoutActivity : ComponentActivity() {
    private val main = Handler(Looper.getMainLooper())
    private var ambient = false
    private lateinit var ring: Ring; lateinit var title: TextView; lateinit var set: TextView; lateinit var big: TextView; lateinit var pulse: TextView
    lateinit var done: Button; lateinit var skip: Button; lateinit var add: Button; private lateinit var rest: LinearLayout
    private val changed: () -> Unit = { main.post { draw(); begin() } }
    private val tick = object : Runnable { override fun run() { draw(); if (!ambient) main.postDelayed(this, 500) } }
    private val ask = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { begin() }
    /** Part of the watch's own system: missing on a phone or in a test, where the screen simply never dims. */
    private fun dim() {
        if (!packageManager.hasSystemFeature(android.content.pm.PackageManager.FEATURE_WATCH)) return
        try {
            lifecycle.addObserver(AmbientLifecycleObserver(this, object : AmbientLifecycleObserver.AmbientLifecycleCallback {
                override fun onEnterAmbient(details: AmbientLifecycleObserver.AmbientDetails) { ambient = true; draw() }
                override fun onUpdateAmbient() = draw()
                override fun onExitAmbient() { ambient = false; main.removeCallbacks(tick); main.post(tick) }
            }))
        } catch (_: LinkageError) { }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b); val dp = resources.displayMetrics.density
        fun text(size: Float, color: Int, bold: Boolean = false, lines: Int = 1) = TextView(this).apply { textSize = size; setTextColor(ContextCompat.getColor(this@WorkoutActivity, color)); gravity = Gravity.CENTER; maxLines = lines; ellipsize = TextUtils.TruncateAt.END; if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD) }
        fun button(label: Int, main: Boolean) = Button(this).apply { text = getString(label); isAllCaps = false; textSize = 16f; setTextColor(ContextCompat.getColor(this@WorkoutActivity, if (main) R.color.on_act else R.color.ink)); setBackgroundResource(if (main) R.drawable.button_main else R.drawable.button); stateListAnimator = null; minWidth = 0; minimumWidth = 0; setPadding(0, 0, 0, 0) }
        ring = Ring(this); title = text(15f, R.color.ink, true, 2); set = text(18f, R.color.ink, true); big = text(30f, R.color.ink, true).apply { includeFontPadding = false }; pulse = text(13f, R.color.heart)
        done = button(R.string.done, true); skip = button(R.string.skip, false); add = button(R.string.add, false)
        rest = LinearLayout(this).apply { gravity = Gravity.CENTER; addView(skip, LinearLayout.LayoutParams(0, (48 * dp).toInt(), 1f)); addView(View(context), LinearLayout.LayoutParams((6 * dp).toInt(), 1)); addView(add, LinearLayout.LayoutParams(0, (48 * dp).toInt(), 1f)) }
        // On a round screen the corners are not there: everything stays inside.
        val round = resources.configuration.isScreenRound; val w = resources.displayMetrics.widthPixels; val side = (w * if (round) 0.15 else 0.06).toInt(); val top = (w * if (round) 0.07 else 0.05).toInt()
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER; setPadding(side, top, side, top)
            addView(pulse, MATCH_PARENT, WRAP_CONTENT); addView(title, MATCH_PARENT, WRAP_CONTENT); addView(big, MATCH_PARENT, WRAP_CONTENT); addView(set, MATCH_PARENT, WRAP_CONTENT)
            addView(rest, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = (4 * dp).toInt(); marginStart = (8 * dp).toInt(); marginEnd = marginStart }); addView(done, LinearLayout.LayoutParams(MATCH_PARENT, (52 * dp).toInt()).apply { topMargin = (6 * dp).toInt() }) }
        setContentView(FrameLayout(this).apply { addView(ring, MATCH_PARENT, MATCH_PARENT); addView(col, MATCH_PARENT, MATCH_PARENT) })
        done.setOnClickListener { press(it) { s -> s.current?.let { step -> LiveEvent.done(s, step, System.currentTimeMillis(), Pulse.take()) } } }
        skip.setOnClickListener { press(it) { s -> LiveEvent.of(s, "skip", System.currentTimeMillis()) } }
        add.setOnClickListener { press(it) { s -> LiveEvent.of(s, "add", System.currentTimeMillis(), 15) } }
        dim()
    }
    private fun press(v: View, f: (app.openlife.live.LiveState) -> LiveEvent?) { v.performHapticFeedback(HapticFeedbackConstants.CONFIRM); WatchStore.act(this, f) }
    override fun onStart() { super.onStart(); WatchStore.watch(changed); PhoneLink.catchUp(this); WatchStore.resend(this); main.post(tick); begin() }
    override fun onStop() { super.onStop(); WatchStore.unwatch(changed); main.removeCallbacks(tick) }

    private var asked = false
    /** Permissions are asked when there is a workout to use them for, once. */
    private fun begin() {
        if (WatchStore.state(this) == null) return
        val want = listOfNotNull(WorkoutService.HEART, if (Build.VERSION.SDK_INT >= 33) Manifest.permission.POST_NOTIFICATIONS else null).filter { ContextCompat.checkSelfPermission(this, it) != android.content.pm.PackageManager.PERMISSION_GRANTED }
        if (want.isNotEmpty() && !asked) { asked = true; ask.launch(want.toTypedArray()); return }
        try { ContextCompat.startForegroundService(this, Intent(this, WorkoutService::class.java)) } catch (_: Exception) { }
    }
    fun draw() {
        val s = WatchStore.state(this); val now = System.currentTimeMillis(); val step = s?.current; val resting = s?.resting(now) == true; val hr = Pulse.current(now)
        pulse.text = if (hr > 0) "♥ $hr" else ""; pulse.visibility = if (hr > 0) View.VISIBLE else View.GONE
        title.text = if (s == null) getString(R.string.none) else step?.title ?: getString(R.string.all_done)
        val line = listOfNotNull(step?.n, step?.sub).filter { it.isNotEmpty() }.joinToString(" · ")
        set.text = if (s == null) "" else if (step == null) getString(R.string.finish) else line; set.textSize = if (step == null || resting || line.length > 14) 14f else 18f; set.maxLines = if (step == null) 3 else 1
        big.visibility = if (resting) View.VISIBLE else View.GONE; if (resting) big.text = countdown(s!!.restEnd - now)
        rest.visibility = if (resting && !ambient) View.VISIBLE else View.GONE
        // No room for both on a round screen: skip the rest first, then the button is back.
        done.visibility = if (step != null && !resting && !ambient) View.VISIBLE else View.GONE
        title.maxLines = if (resting) 1 else 2
        ring.part = if (resting && s!!.restTotal > 0) ((s.restEnd - now) / (s.restTotal * 1000f)).coerceIn(0f, 1f) else 0f; ring.ambient = ambient; ring.invalidate()
    }
}
class Ring(c: android.content.Context) : View(c) {
    var part = 0f; var ambient = false
    private val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND }
    override fun onDraw(g: Canvas) {
        if (part <= 0f) return
        val w = width * 0.028f; p.strokeWidth = if (ambient) 2f else w; p.color = ContextCompat.getColor(context, R.color.act)
        g.drawArc(w, w, width - w, height - w, -90f, 360f * part, false, p)
    }
}
