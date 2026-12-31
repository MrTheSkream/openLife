package app.openlife

import android.content.Intent
import android.net.Uri
import androidx.activity.result.ActivityResultLauncher
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate

@CapacitorPlugin(name = "OpenLifeHealth")
class HealthPlugin : Plugin() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private lateinit var launcher: ActivityResultLauncher<Set<String>>
    private var waiting: PluginCall? = null

    override fun load() {
        launcher = activity.registerForActivityResult(PermissionController.createRequestPermissionResultContract()) {
            val call = waiting
            waiting = null
            if (call != null) run(call) { call.resolve(statusOf()) }
        }
    }

    override fun handleOnDestroy() { scope.cancel() }

    private fun run(call: PluginCall, block: suspend () -> Unit) {
        scope.launch {
            try { block() } catch (e: HealthSync.Refused) { call.reject("server", e.code.toString()) }
            catch (e: SecurityException) { call.reject("permission", "permission") }
            catch (e: Exception) { call.reject(e.message ?: e.javaClass.simpleName, e.javaClass.simpleName) }
        }
    }

    private suspend fun statusOf(): JSObject {
        val o = JSObject()
        val sdk = HealthConnectClient.getSdkStatus(context)
        o.put("available", sdk == HealthConnectClient.SDK_AVAILABLE)
        o.put("needsUpdate", sdk == HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
        val prefs = HealthSync.prefs(context)
        if (prefs.contains("lastSync")) o.put("lastSync", prefs.getLong("lastSync", 0))
        prefs.getString("lastError", null)?.let { o.put("lastError", it) }
        o.put("connected", prefs.contains("token"))
        if (sdk == HealthConnectClient.SDK_AVAILABLE) {
            val r = HealthReader(context)
            val g = r.granted()
            o.put("types", JSArray(r.grantedTypes()))
            o.put("allTypes", JSArray(HealthReader.TYPES.keys.toList()))
            o.put("background", HealthReader.BACKGROUND in g)
            o.put("history", HealthReader.HISTORY in g)
            o.put("write", HealthReader.WRITE_PERMISSIONS.any { it in g })
            o.put("food", JSObject().put("meals", HealthReader.WRITE_MEALS in g).put("water", HealthReader.WRITE_WATER in g))
        }
        return o
    }

    @PluginMethod fun status(call: PluginCall) = run(call) { call.resolve(statusOf()) }

    @PluginMethod fun request(call: PluginCall) = ask(call, HealthReader.READ_PERMISSIONS + HealthReader.WRITE_PERMISSIONS + HealthReader.BACKGROUND + HealthReader.HISTORY)
    /** Asked by themselves, and only when the person turns the switch on. */
    @PluginMethod fun askFood(call: PluginCall) = ask(call, setOf(HealthReader.WRITE_MEALS, HealthReader.WRITE_WATER))
    private fun ask(call: PluginCall, permissions: Set<String>) {
        if (HealthConnectClient.getSdkStatus(context) != HealthConnectClient.SDK_AVAILABLE) return call.reject("unavailable", "unavailable")
        if (waiting != null) return call.reject("busy", "busy")
        waiting = call
        activity.runOnUiThread { launcher.launch(permissions) }
    }

    @PluginMethod fun read(call: PluginCall) = run(call) {
        val to = call.getString("to")?.let(LocalDate::parse) ?: LocalDate.now()
        val from = call.getString("from")?.let(LocalDate::parse) ?: to.minusDays(3)
        val days = HealthReader(context).collect(from, to)
        call.resolve(JSObject().put("days", days))
    }

    @PluginMethod fun heart(call: PluginCall) = run(call) {
        val r = HealthReader(context)
        val from = Instant.parse(call.getString("from")!!)
        val to = Instant.parse(call.getString("to")!!)
        val g = r.grantedTypes()
        call.resolve(JSObject().put("samples", if ("heartRate" in g) r.heart(from, to) else org.json.JSONArray()).apply { if ("activeCalories" in g) r.burned(from, to)?.let { put("kcal", it) } })
    }

    @PluginMethod fun write(call: PluginCall) = run(call) {
        val n = HealthReader(context).write(call.getArray("workouts") ?: JSArray(), call.getArray("weights") ?: JSArray())
        call.resolve(JSObject().put("written", n))
    }

    @PluginMethod fun writeFood(call: PluginCall) = run(call) {
        fun ids(k: String) = (call.getArray(k) ?: JSArray()).let { a -> (0 until a.length()).map { a.getString(it) } }
        val n = HealthReader(context).writeFood(call.getArray("meals") ?: JSArray(), call.getArray("waters") ?: JSArray(), ids("goneMeals"), ids("goneWaters"))
        call.resolve(JSObject().put("written", n))
    }

    /** Keeps the address and the device token so the hourly background job can send new days. */
    @PluginMethod fun connect(call: PluginCall) {
        val server = call.getString("server")?.trimEnd('/')
        val token = call.getString("token")
        if (server == null || token == null || !server.startsWith("https://")) return call.reject("bad-server", "bad-server")
        HealthSync.prefs(context).edit().putString("server", server).putString("token", token).remove("lastError").apply()
        HealthSync.schedule(context)
        call.resolve()
    }

    @PluginMethod fun disconnect(call: PluginCall) {
        HealthSync.cancel(context)
        HealthSync.prefs(context).edit().clear().apply()
        call.resolve()
    }

    @PluginMethod fun openSettings(call: PluginCall) {
        val i = if (HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE)
            Intent(HealthConnectClient.ACTION_HEALTH_CONNECT_SETTINGS)
        else Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.apps.healthdata"))
        try { activity.startActivity(i); call.resolve() } catch (e: Exception) { call.reject("no-app", "no-app") }
    }
}
