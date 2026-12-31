package app.openlife

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import app.openlife.live.LiveEvent
import app.openlife.live.LiveState

/** The workout in the notifications: the current set, the rest that counts down, and buttons that work on the lock screen. */
object LiveNotification {
    const val ID = 4201
    const val REST_ID = 4202
    private const val LIVE = "live"
    private const val REST = "rest"
    fun allowed(c: Context) = NotificationManagerCompat.from(c).areNotificationsEnabled() && (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

    fun channels(c: Context) {
        val t = Texts.of(c); val m = c.getSystemService(NotificationManager::class.java)
        m.createNotificationChannel(NotificationChannel(LIVE, t.getString(R.string.channel_live), NotificationManager.IMPORTANCE_DEFAULT).apply { setSound(null, null); enableVibration(false); lockscreenVisibility = Notification.VISIBILITY_PUBLIC; setShowBadge(false) })
        m.createNotificationChannel(NotificationChannel(REST, t.getString(R.string.channel_rest), NotificationManager.IMPORTANCE_HIGH).apply { enableVibration(true); vibrationPattern = longArrayOf(0, 220, 110, 220, 110, 320); lockscreenVisibility = Notification.VISIBILITY_PUBLIC; setShowBadge(false) })
        m.createNotificationChannel(NotificationChannel(NEWS, t.getString(R.string.channel_news), NotificationManager.IMPORTANCE_DEFAULT))
    }
    const val NEWS = "news"

    fun open(c: Context, route: String): PendingIntent = PendingIntent.getActivity(c, route.hashCode(), Intent(c, MainActivity::class.java).putExtra("route", route).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    private fun press(c: Context, action: String, k: String? = null): PendingIntent = PendingIntent.getBroadcast(c, action.hashCode(), Intent(c, LiveReceiver::class.java).setAction(action).putExtra("k", k), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    fun build(c: Context, s: LiveState, now: Long = System.currentTimeMillis()): Notification {
        val t = Texts.of(c); val step = s.current; val rest = s.resting(now) && s.paused == 0L
        val b = NotificationCompat.Builder(c, LIVE).setSmallIcon(R.drawable.ic_stat_workout).setOngoing(true).setSilent(true).setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_WORKOUT).setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setColor(0xFF1F3FD6.toInt()).setContentIntent(open(c, "/session"))
            .setProgress(maxOf(1, s.total), s.done, false).setShowWhen(s.paused == 0L).setUsesChronometer(s.paused == 0L).setRequestPromotedOngoing(true).setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
        if (step == null) return b.setContentTitle(t.getString(R.string.live_all_done)).setContentText(t.getString(R.string.live_finish, s.name)).setWhen(s.start).build()
        val place = if (s.locker.isEmpty()) "" else " · " + t.getString(R.string.live_locker, s.locker)
        if (s.paused != 0L) return b.setContentTitle(t.getString(R.string.live_paused)).setContentText(s.name).setSubText(t.getString(R.string.live_sets, s.done, s.total) + place).build()
        val set = listOf(step.n, step.sub).filter { it.isNotEmpty() }.joinToString(" · ")
        if (rest) b.setContentTitle(t.getString(R.string.live_rest)).setContentText(t.getString(R.string.live_next, step.title, set)).setWhen(s.restEnd).setChronometerCountDown(true)
        else b.setContentTitle(step.title).setContentText(set).setWhen(s.start).setShortCriticalText(step.n)
        b.setSubText(t.getString(R.string.live_sets, s.done, s.total) + place)
        b.addAction(0, t.getString(R.string.live_done), press(c, LiveReceiver.DONE, step.k))
        if (rest) { b.addAction(0, t.getString(R.string.live_skip), press(c, LiveReceiver.SKIP)); b.addAction(0, t.getString(R.string.live_add), press(c, LiveReceiver.ADD)) }
        return b.build()
    }

    @SuppressLint("MissingPermission")
    fun show(c: Context, s: LiveState?) {
        val m = NotificationManagerCompat.from(c)
        if (s == null) { m.cancel(ID); m.cancel(REST_ID); alarm(c, 0); return }
        alarm(c, s.restEnd)
        if (!allowed(c)) return
        channels(c)
        if (s.resting(System.currentTimeMillis())) m.cancel(REST_ID)
        m.notify(ID, build(c, s))
    }
    @SuppressLint("MissingPermission")
    fun restIsOver(c: Context) {
        if (!allowed(c) || LiveStore.visible) return
        val t = Texts.of(c); val s = LiveStore.state(c); channels(c)
        val step = s?.current
        NotificationManagerCompat.from(c).notify(REST_ID, NotificationCompat.Builder(c, REST).setSmallIcon(R.drawable.ic_stat_workout).setContentTitle(t.getString(R.string.live_rest_over)).setContentText(step?.let { "${it.title}, ${it.sub}" } ?: "")
            .setCategory(NotificationCompat.CATEGORY_ALARM).setPriority(NotificationCompat.PRIORITY_HIGH).setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setAutoCancel(true).setTimeoutAfter(20000).setContentIntent(open(c, "/session")).setColor(Color.rgb(31, 63, 214)).build())
    }
    /** The end of the rest rings even with the screen off and the app closed. */
    private fun alarm(c: Context, end: Long) {
        val m = c.getSystemService(AlarmManager::class.java)
        val pi = PendingIntent.getBroadcast(c, 77, Intent(c, LiveReceiver::class.java).setAction(LiveReceiver.OVER).putExtra("end", end), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        if (end <= System.currentTimeMillis()) { m.cancel(pi); return }
        try { m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi) } catch (_: SecurityException) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi) }
    }
}

/** The buttons of the notification, and the end of the rest. */
class LiveReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val now = System.currentTimeMillis()
        if (i.action == OVER) { if (LiveStore.restOver(c, i.getLongExtra("end", 0))) LiveNotification.restIsOver(c); return }
        val s = LiveStore.state(c) ?: return
        when (i.action) {
            DONE -> { val step = s.steps.find { it.k == i.getStringExtra("k") } ?: return; LiveStore.act(c, LiveEvent.done(s, step, now)) }
            SKIP -> LiveStore.act(c, LiveEvent.of(s, "skip", now))
            ADD -> LiveStore.act(c, LiveEvent.of(s, "add", now, 15))
        }
    }
    companion object { const val DONE = "openlife.live.DONE"; const val SKIP = "openlife.live.SKIP"; const val ADD = "openlife.live.ADD"; const val OVER = "openlife.live.OVER" }
}
