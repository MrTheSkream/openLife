package app.openlife.wear

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import androidx.wear.ongoing.OngoingActivity
import androidx.wear.ongoing.Status

/** Keeps the workout alive with the wrist down: heart rate, the end of the rest, and the way back from the watch face. */
class WorkoutService : Service(), SensorEventListener {
    private val main = Handler(Looper.getMainLooper())
    private var wake: PowerManager.WakeLock? = null
    private var listening = false
    private var armed = 0L
    private var holding = false
    private val changed: () -> Unit = { main.post { follow() } }
    private val over = Runnable {
        val end = armed; armed = 0; val h = WatchStore.hold(this)
        if (h == null) { if (WatchStore.restOver(this, end)) buzz() }
        else if (end >= h.end) { buzz(); WatchStore.endHold(this, System.currentTimeMillis()) }
        else { getSystemService(VibratorManager::class.java).defaultVibrator.vibrate(VibrationEffect.createOneShot(150, VibrationEffect.DEFAULT_AMPLITUDE)); follow() }
    }

    override fun onBind(i: Intent?): IBinder? = null
    override fun onCreate() { super.onCreate(); WatchStore.watch(changed) }
    override fun onStartCommand(i: Intent?, flags: Int, id: Int): Int {
        val m = getSystemService(NotificationManager::class.java)
        m.createNotificationChannel(NotificationChannel("live", getString(R.string.live), NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, WorkoutActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val b = NotificationCompat.Builder(this, "live").setSmallIcon(R.drawable.ic_workout).setContentTitle(getString(R.string.live)).setOngoing(true).setCategory(NotificationCompat.CATEGORY_WORKOUT).setContentIntent(open)
        OngoingActivity.Builder(applicationContext, 1, b).setStaticIcon(R.drawable.ic_workout).setTouchIntent(open).setStatus(Status.forPart(Status.TextPart(getString(R.string.live)))).build().apply(applicationContext)
        try { ServiceCompat.startForeground(this, 1, b.build(), if (Build.VERSION.SDK_INT >= 34) ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH else 0) } catch (_: Exception) { stopSelf(); return START_NOT_STICKY }
        follow(); return START_STICKY
    }
    private fun follow() {
        val s = WatchStore.state(this); if (s == null) { stopSelf(); return }
        if (!listening && mayRead(this)) {
            val sm = getSystemService(SensorManager::class.java); val hr = sm.getDefaultSensor(Sensor.TYPE_HEART_RATE)
            listening = hr != null && sm.registerListener(this, hr, SensorManager.SENSOR_DELAY_NORMAL)
        }
        val now = System.currentTimeMillis(); val h = WatchStore.hold(this)
        // A hold has two moments: when it starts to count, and its end. Otherwise it is the end of the rest.
        val end = if (h != null) (if (now < h.from) h.from else h.end) else if (s.resting(now)) s.restEnd else 0
        if (end == armed) return
        // The phone's clock can be a second ahead: its word that the rest is over must not silence the buzz.
        if (end == 0L && armed > 0 && armed - now < 3000 && !holding) buzz()
        holding = h != null
        main.removeCallbacks(over); armed = end; wake?.let { if (it.isHeld) it.release() }; wake = null
        if (end > 0) {
            // Awake only for the length of one rest, or the buzz would come late.
            wake = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "openlife:rest").apply { acquire(maxOf(0, end - now) + 3000) }
            main.postDelayed(over, maxOf(0, end - now))
        }
    }
    private fun buzz() = getSystemService(VibratorManager::class.java).defaultVibrator.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 200, 120, 200, 120, 350), -1))
    override fun onSensorChanged(e: SensorEvent) { val v = e.values.firstOrNull() ?: return; if (v in 30f..240f && e.accuracy != SensorManager.SENSOR_STATUS_NO_CONTACT) Pulse.add(v.toInt()) }
    override fun onAccuracyChanged(s: Sensor?, a: Int) {}
    override fun onDestroy() { WatchStore.unwatch(changed); main.removeCallbacks(over); wake?.let { if (it.isHeld) it.release() }; getSystemService(SensorManager::class.java).unregisterListener(this); Pulse.clear(); super.onDestroy() }

    companion object {
        val HEART = if (Build.VERSION.SDK_INT >= 36) "android.permission.health.READ_HEART_RATE" else Manifest.permission.BODY_SENSORS
        fun hasSensor(c: Context) = c.getSystemService(SensorManager::class.java).getDefaultSensor(Sensor.TYPE_HEART_RATE) != null || c.packageManager.hasSystemFeature(PackageManager.FEATURE_SENSOR_HEART_RATE)
        fun mayRead(c: Context) = ContextCompat.checkSelfPermission(c, HEART) == PackageManager.PERMISSION_GRANTED
    }
}
/** The last pulse, and the highest since the set before: that is the one kept with a set. */
object Pulse {
    @Volatile var now = 0; private set
    @Volatile private var top = 0
    @Volatile private var at = 0L
    fun add(v: Int, t: Long = System.currentTimeMillis()) { now = v; at = t; if (v > top) top = v }
    fun current(t: Long = System.currentTimeMillis()) = if (t - at < 15000) now else 0
    fun take(): Int = top.also { top = 0 }
    fun clear() { now = 0; top = 0; at = 0 }
}
