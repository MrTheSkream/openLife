package app.openlife

import android.annotation.SuppressLint
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.NumberFormat
import java.time.LocalDate
import java.time.LocalTime
import java.util.Locale
import kotlin.math.roundToInt

/** The few numbers of the day, kept on the phone for the widget. They come from the app, or from the server once an hour. */
object Glance {
    fun prefs(c: Context) = c.getSharedPreferences("openlife-glance", Context.MODE_PRIVATE)
    fun save(c: Context, o: JSONObject) { prefs(c).edit().putString("day", o.toString()).apply(); GlanceWidget.refresh(c) }
    /** Yesterday's numbers are not shown as today's; before six in the morning the day may not have turned yet. */
    fun today(c: Context, date: LocalDate = LocalDate.now(), time: LocalTime = LocalTime.now()): JSONObject? {
        val o = try { JSONObject(prefs(c).getString("day", null) ?: return null) } catch (_: Exception) { return null }
        val d = o.optString("date")
        if (d == date.toString() || (time.hour < 6 && d == date.minusDays(1).toString())) return o
        return JSONObject().put("kcalTarget", o.optInt("kcalTarget")).put("proteinTarget", o.optInt("proteinTarget")).put("stepsTarget", o.optInt("stepsTarget")).put("energyUnit", o.optString("energyUnit")).put("workout", "")
    }
    /** From the hourly job: the numbers, and what a coach did since. Not on the main thread. */
    fun fetch(c: Context, server: String, token: String) {
        val conn = URL("$server/api/glance").openConnection() as HttpURLConnection
        try {
            conn.connectTimeout = 15000; conn.readTimeout = 20000; conn.instanceFollowRedirects = false; conn.setRequestProperty("Authorization", "Bearer $token")
            if (conn.responseCode != 200) return
            val o = JSONObject(conn.inputStream.use { it.readBytes().toString(Charsets.UTF_8) })
            save(c, o); tell(c, o)
        } finally { conn.disconnect() }
    }
    @SuppressLint("MissingPermission")
    fun tell(c: Context, o: JSONObject) {
        val l = o.optJSONArray("notices") ?: return; val p = prefs(c); val told = p.getString("told", "") ?: ""; val t = Texts.of(c); var last = told
        for (i in 0 until l.length()) {
            val n = l.getJSONObject(i); val id = n.optString("id"); if (id <= told) continue
            if (id > last) last = id
            val by = n.optString("by"); val what = n.optString("what")
            val text = when (n.optString("type")) { "assigned" -> t.getString(R.string.notice_assigned, by, what); "comment" -> t.getString(R.string.notice_comment, by, what); "reply" -> t.getString(R.string.notice_reply, by, what); "changed" -> t.getString(R.string.notice_changed, by, what); "joined" -> t.getString(R.string.notice_joined, by); else -> t.getString(R.string.notice_left, by) }
            if (!LiveNotification.allowed(c) || LiveStore.visible) continue
            LiveNotification.channels(c)
            NotificationManagerCompat.from(c).notify(id.hashCode(), NotificationCompat.Builder(c, LiveNotification.NEWS).setSmallIcon(R.drawable.ic_stat_workout).setContentTitle("openLife").setContentText(text).setStyle(NotificationCompat.BigTextStyle().bigText(text)).setAutoCancel(true).setContentIntent(LiveNotification.open(c, n.optString("url").ifEmpty { "/" })).build())
        }
        if (last != told) p.edit().putString("told", last).apply()
    }
}

/** Home screen: calories, protein, steps, and the workout of the day. */
class GlanceWidget : AppWidgetProvider() {
    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) { for (id in ids) m.updateAppWidget(id, views(c)) }
    companion object {
        fun refresh(c: Context) { val m = AppWidgetManager.getInstance(c) ?: return; val ids = m.getAppWidgetIds(ComponentName(c, GlanceWidget::class.java)); if (ids.isNotEmpty()) m.updateAppWidget(ids, views(c)) }
        fun views(c: Context): RemoteViews {
            val t = Texts.of(c); val o = Glance.today(c); val nf = NumberFormat.getIntegerInstance(t.resources.configuration.locales[0] ?: Locale.getDefault()); val v = RemoteViews(c.packageName, R.layout.widget_glance)
            fun open(id: Int, route: String) = v.setOnClickPendingIntent(id, PendingIntent.getActivity(c, route.hashCode() + 1, Intent(c, MainActivity::class.java).putExtra("route", route).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            open(R.id.widget, "/"); open(R.id.w_add, "/add"); open(R.id.w_workout, "/train")
            val kj = o?.optString("energyUnit") == "kJ"; fun e(n: Int) = nf.format(if (kj) (n * 4.184).roundToInt() else n)
            val kcal = o?.optInt("kcal") ?: 0; val goal = o?.optInt("kcalTarget") ?: 0; val left = goal - kcal
            v.setTextViewText(R.id.w_kcal, if (goal > 0) e(kotlin.math.abs(left)) else e(kcal))
            v.setTextViewText(R.id.w_kcal_label, (if (kj) "kJ " else "kcal ") + t.getString(if (goal <= 0) R.string.widget_eaten else if (left >= 0) R.string.widget_left else R.string.widget_over))
            v.setProgressBar(R.id.w_bar, maxOf(1, goal), minOf(maxOf(1, goal), kcal), false)
            fun part(id: Int, value: Int, target: Int, unit: String) = v.setTextViewText(id, nf.format(value) + (if (target > 0) " / ${nf.format(target)}" else "") + unit)
            part(R.id.w_protein, o?.optInt("protein") ?: 0, o?.optInt("proteinTarget") ?: 0, " g"); part(R.id.w_steps, o?.optInt("steps") ?: 0, o?.optInt("stepsTarget") ?: 0, "")
            v.setTextViewText(R.id.w_protein_label, t.getString(R.string.widget_protein)); v.setTextViewText(R.id.w_steps_label, t.getString(R.string.widget_steps))
            val w = o?.optString("workout") ?: ""
            v.setViewVisibility(R.id.w_workout, if (w.isEmpty()) View.GONE else View.VISIBLE)
            v.setTextViewText(R.id.w_workout, if (o?.optBoolean("workoutDone") == true) t.getString(R.string.widget_done, w) else w)
            return v
        }
    }
}
