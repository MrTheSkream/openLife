package app.openlife

import android.annotation.SuppressLint
import android.content.Context
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalDate
import java.time.LocalTime

/** The few numbers of the day, kept on the phone for the widget. They come from the app, or from the server once an hour. */
object Glance {
    fun prefs(c: Context) = c.getSharedPreferences("openlife-glance", Context.MODE_PRIVATE)
    fun save(c: Context, o: JSONObject) { prefs(c).edit().putString("day", o.toString()).apply(); Widgets.refresh(c) }
    /** Yesterday's numbers are not shown as today's; before six in the morning the day may not have turned yet. */
    fun today(c: Context, date: LocalDate = LocalDate.now(), time: LocalTime = LocalTime.now()): JSONObject? {
        val o = try { JSONObject(prefs(c).getString("day", null) ?: return null) } catch (_: Exception) { return null }
        val d = o.optString("date")
        if (d == date.toString() || (time.hour < 6 && d == date.minusDays(1).toString())) return o
        // Targets, the goal for water and the weight are still true; what was eaten or done is not. The week turns on with the server.
        return JSONObject().apply { for (k in listOf("kcalTarget", "proteinTarget", "carbsTarget", "fatTarget", "stepsTarget", "energyUnit", "waterGoal", "imperial", "pounds", "weights", "weight", "weightChange", "weekGoal", "weekStart", "streak")) if (o.has(k)) put(k, o.get(k)) }.put("workout", "")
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
