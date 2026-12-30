package app.openlife

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalDate
import java.time.ZoneId
import java.util.concurrent.TimeUnit

/** Sends the days read from Health Connect to the person's own server. */
object HealthSync {
    private const val WORK = "openlife-health"
    class Refused(val code: Int) : IOException("HTTP $code")

    fun prefs(c: Context) = c.getSharedPreferences("openlife-sync", Context.MODE_PRIVATE)

    suspend fun push(server: String, token: String, days: JSONArray) = withContext(Dispatchers.IO) {
        val conn = URL("$server/api/health/ingest").openConnection() as HttpURLConnection
        try {
            conn.requestMethod = "POST"
            conn.connectTimeout = 15000
            conn.readTimeout = 30000
            // Never carry the token to another address.
            conn.instanceFollowRedirects = false
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            conn.setRequestProperty("Authorization", "Bearer $token")
            val body = JSONObject().put("days", days).put("timeZone", ZoneId.systemDefault().id)
            conn.outputStream.use { it.write(body.toString().toByteArray()) }
            if (conn.responseCode !in 200..299) throw Refused(conn.responseCode)
        } finally { conn.disconnect() }
    }

    fun schedule(c: Context) {
        val req = PeriodicWorkRequestBuilder<HealthWorker>(1, TimeUnit.HOURS)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).setRequiresBatteryNotLow(true).build())
            .build()
        WorkManager.getInstance(c).enqueueUniquePeriodicWork(WORK, ExistingPeriodicWorkPolicy.UPDATE, req)
    }

    fun cancel(c: Context) { WorkManager.getInstance(c).cancelUniqueWork(WORK) }
}

class HealthWorker(c: Context, p: WorkerParameters) : CoroutineWorker(c, p) {
    override suspend fun doWork(): Result {
        val prefs = HealthSync.prefs(applicationContext)
        val server = prefs.getString("server", null) ?: return Result.success()
        val token = prefs.getString("token", null) ?: return Result.success()
        withContext(Dispatchers.IO) { try { Glance.fetch(applicationContext, server, token) } catch (_: Exception) { } }
        return try {
            val reader = HealthReader(applicationContext)
            if (HealthReader.BACKGROUND !in reader.granted()) return Result.success()
            val today = LocalDate.now()
            HealthSync.push(server, token, reader.collect(today.minusDays(3), today))
            prefs.edit().putLong("lastSync", System.currentTimeMillis()).remove("lastError").apply()
            Result.success()
        } catch (e: HealthSync.Refused) {
            prefs.edit().putString("lastError", "HTTP ${e.code}").apply()
            if (e.code == 401 || e.code == 403) Result.failure() else Result.retry()
        } catch (e: Exception) {
            prefs.edit().putString("lastError", e.javaClass.simpleName).apply()
            if (runAttemptCount < 3) Result.retry() else Result.success()
        }
    }
}
