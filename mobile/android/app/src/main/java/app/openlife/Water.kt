package app.openlife

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.time.LocalDate
import java.util.UUID
import java.util.concurrent.TimeUnit

/**
 * Glasses added from the home screen, without opening the app. Each has its id from the start, so the phone and the
 * app can both send it and it counts once. Without a server it waits for the app.
 */
object Water {
    /** Set while the app's page is alive: it files the glass at once. */
    @Volatile var onChange: (() -> Unit)? = null
    private fun prefs(c: Context) = c.getSharedPreferences("openlife-water", Context.MODE_PRIVATE)
    private fun read(c: Context, k: String) = try { JSONArray(prefs(c).getString(k, "[]")) } catch (_: Exception) { JSONArray() }
    private fun list(a: JSONArray) = (0 until a.length()).map { a.getJSONObject(it) }
    @Synchronized fun queue(c: Context): JSONArray = read(c, "queue")
    private fun store(c: Context, queue: List<JSONObject>, mine: List<JSONObject>) { prefs(c).edit().putString("queue", JSONArray(queue).toString()).putString("mine", JSONArray(mine.takeLast(40)).toString()).commit() }
    /** The day as the app counts it: it can turn a few hours after midnight. */
    private fun day(c: Context) = Glance.today(c)?.optString("date")?.ifEmpty { null } ?: LocalDate.now().toString()

    /** What the widget adds to the total the app gave. */
    @Synchronized fun extra(c: Context): Int { val d = day(c); return list(queue(c)).filter { it.optString("date") == d }.sumOf { if (it.optBoolean("gone")) -it.optInt("ml") else it.optInt("ml") } }
    @Synchronized fun add(c: Context, ml: Int) {
        val id = "wd" + UUID.randomUUID().toString().replace("-", "").take(20)
        val o = JSONObject().put("id", id).put("key", id).put("ml", ml).put("date", day(c)).put("time", Instant.now().toString())
        store(c, list(queue(c)) + o, list(read(c, "mine")) + o); send(c); onChange?.invoke()
    }
    fun canUndo(c: Context): Boolean { val d = day(c); return list(read(c, "mine")).any { it.optString("date") == d } }
    /** Takes back the last glass added here today; those typed in the app are left alone. */
    @Synchronized fun undo(c: Context) {
        val d = day(c); val mine = list(read(c, "mine")); val last = mine.lastOrNull { it.optString("date") == d } ?: return; val q = list(queue(c)); val id = last.getString("id")
        // Still waiting: it may be on its way this very second, so its removal is sent too, and takes nothing off the total.
        val waiting = q.any { it.getString("id") == id }
        val gone = JSONObject(last.toString()).put("gone", true).put("key", id + "x").apply { if (waiting) put("ml", 0) }
        store(c, q.filter { it.getString("id") != id } + gone, mine.filter { it.getString("id") != id }); send(c); onChange?.invoke()
    }
    /** Filed for good: the total shown keeps them until the app or the server gives a new one. */
    @Synchronized fun filed(c: Context, keys: Set<String>) {
        val q = list(queue(c)); val done = q.filter { it.getString("key") in keys }; if (done.isEmpty()) return
        val p = Glance.prefs(c); try { val o = JSONObject(p.getString("day", null) ?: "{}"); val plus = done.filter { it.optString("date") == o.optString("date") }.sumOf { if (it.optBoolean("gone")) -it.optInt("ml") else it.optInt("ml") }; if (plus != 0) p.edit().putString("day", o.put("waterMl", maxOf(0, o.optInt("waterMl") + plus)).toString()).commit() } catch (_: Exception) { }
        store(c, q.filter { it.getString("key") !in keys }, list(read(c, "mine")))
    }
    fun forget(c: Context) { try { WorkManager.getInstance(c).cancelUniqueWork(WORK) } catch (_: IllegalStateException) { }; prefs(c).edit().clear().commit() }

    private const val WORK = "openlife-water"
    /** A few seconds later, so that three taps make one message. */
    private fun send(c: Context) {
        if (HealthSync.prefs(c).getString("token", null) == null) return
        try { WorkManager.getInstance(c).enqueueUniqueWork(WORK, ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<WaterWorker>().setInitialDelay(4, TimeUnit.SECONDS).setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()).build()) } catch (_: IllegalStateException) { }
    }
    fun changes(l: List<JSONObject>, now: Long) = JSONArray(l.mapIndexed { i, x -> JSONObject().put("kind", "water").put("id", x.getString("id")).put("updatedAt", now + i).apply { if (x.optBoolean("gone")) put("deleted", true) else put("data", JSONObject().put("date", x.getString("date")).put("ml", x.getInt("ml")).put("time", x.getString("time"))) } })
    fun post(server: String, token: String, l: List<JSONObject>) {
        val conn = URL("$server/api/sync").openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "POST"; conn.connectTimeout = 15000; conn.readTimeout = 20000; conn.instanceFollowRedirects = false; conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json"); conn.setRequestProperty("Authorization", "Bearer $token")
            // Nothing is asked back: the app keeps its own place in the exchange.
            conn.outputStream.use { it.write(JSONObject().put("since", 9007199254740991L).put("changes", changes(l, System.currentTimeMillis())).toString().toByteArray()) }
            if (conn.responseCode !in 200..299) throw HealthSync.Refused(conn.responseCode)
        } finally { conn.disconnect() }
    }
    internal fun pending(c: Context) = list(queue(c))
}
class WaterWorker(c: Context, p: WorkerParameters) : CoroutineWorker(c, p) {
    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        val c = applicationContext; val s = HealthSync.prefs(c); val server = s.getString("server", null); val token = s.getString("token", null); val l = Water.pending(c)
        if (server == null || token == null || l.isEmpty()) return@withContext Result.success()
        try {
            Water.post(server, token, l)
            Water.filed(c, l.map { it.getString("key") }.toSet())
            try { Glance.fetch(c, server, token) } catch (_: Exception) { Widgets.refresh(c) }
            Result.success()
        } catch (e: HealthSync.Refused) { if (e.code == 401 || e.code == 403) Result.failure() else Result.retry() }
        catch (_: java.io.IOException) { if (runAttemptCount < 5) Result.retry() else Result.failure() }
    }
}
