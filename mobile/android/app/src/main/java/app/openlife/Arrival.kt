package app.openlife

import android.Manifest
import android.annotation.SuppressLint
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.GoogleApiAvailability
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingEvent
import com.google.android.gms.location.GeofencingRequest
import com.google.android.gms.location.LocationServices
import org.json.JSONObject

/**
 * A word on arriving at the gym. Off until the person switches it on. The places are kept in this phone's private
 * files and are never handed to the page, so they cannot be synced or sent anywhere.
 */
object Arrival {
    private const val RADIUS = 150f
    private const val QUIET = 4 * 3600000L
    data class Place(val id: String, val name: String, val lat: Double, val lon: Double)
    private fun prefs(c: Context) = c.getSharedPreferences("openlife-places", Context.MODE_PRIVATE)
    fun on(c: Context) = prefs(c).getBoolean("on", false)
    fun possible(c: Context) = GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(c) == ConnectionResult.SUCCESS
    fun places(c: Context): List<Place> = try { JSONObject(prefs(c).getString("places", "{}")!!).let { o -> o.keys().asSequence().map { k -> o.getJSONObject(k).let { Place(k, it.optString("name"), it.getDouble("lat"), it.getDouble("lon")) } }.toList() } } catch (_: Exception) { emptyList() }
    private fun keep(c: Context, l: List<Place>) { val o = JSONObject(); l.forEach { o.put(it.id, JSONObject().put("name", it.name).put("lat", it.lat).put("lon", it.lon)) }; prefs(c).edit().putString("places", o.toString()).commit() }
    private fun has(c: Context, p: String) = ContextCompat.checkSelfPermission(c, p) == PackageManager.PERMISSION_GRANTED
    fun location(c: Context) = if (!has(c, Manifest.permission.ACCESS_FINE_LOCATION)) "no" else if (Build.VERSION.SDK_INT < 29 || has(c, Manifest.permission.ACCESS_BACKGROUND_LOCATION)) "always" else "open"

    fun save(c: Context, p: Place) { keep(c, places(c).filter { it.id != p.id } + p); register(c) }
    fun forget(c: Context, id: String) { keep(c, places(c).filter { it.id != id }); try { LocationServices.getGeofencingClient(c).removeGeofences(listOf(id)) } catch (_: Exception) { } }
    /** Switched off, nothing stays behind: neither the watch on the places nor the places. */
    fun set(c: Context, on: Boolean) {
        if (on) { prefs(c).edit().putBoolean("on", true).commit(); register(c) }
        else { try { LocationServices.getGeofencingClient(c).removeGeofences(intent(c)) } catch (_: Exception) { }; prefs(c).edit().clear().commit() }
    }
    // Google Play services fill in where we arrived, so this one intent has to stay open to changes.
    private fun intent(c: Context): PendingIntent = PendingIntent.getBroadcast(c, 78, Intent(c, ArrivalReceiver::class.java).setPackage(c.packageName), PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0))
    /** Android forgets geofences when it restarts, so this runs again after a restart and an update. */
    @SuppressLint("MissingPermission")
    fun register(c: Context) {
        val l = places(c); if (!on(c) || l.isEmpty() || location(c) == "no") return
        val fences = l.map { Geofence.Builder().setRequestId(it.id).setCircularRegion(it.lat, it.lon, RADIUS).setExpirationDuration(Geofence.NEVER_EXPIRE).setTransitionTypes(Geofence.GEOFENCE_TRANSITION_ENTER).setNotificationResponsiveness(60000).build() }
        try { LocationServices.getGeofencingClient(c).addGeofences(GeofencingRequest.Builder().setInitialTrigger(0).addGeofences(fences).build(), intent(c)) } catch (_: Exception) { }
    }
    @SuppressLint("MissingPermission")
    fun arrived(c: Context, id: String, now: Long = System.currentTimeMillis()): Boolean {
        val p = places(c).find { it.id == id } ?: return false; val s = prefs(c)
        if (!on(c) || now - s.getLong("last", 0) < QUIET || LiveStore.state(c) != null || !LiveNotification.allowed(c)) return false
        val day = Glance.today(c); if (day?.optBoolean("workoutDone") == true) return false
        s.edit().putLong("last", now).commit()
        val t = Texts.of(c); val w = day?.optString("workout") ?: ""; LiveNotification.channels(c)
        NotificationManagerCompat.from(c).notify(4203, NotificationCompat.Builder(c, LiveNotification.NEWS).setSmallIcon(R.drawable.ic_stat_workout).setContentTitle(t.getString(R.string.arrival_title, p.name)).setContentText(if (w.isEmpty()) t.getString(R.string.arrival_free) else t.getString(R.string.arrival_workout, w)).setAutoCancel(true).setTimeoutAfter(3 * 3600000L).setContentIntent(LiveNotification.open(c, "/train")).build())
        return true
    }
}
class ArrivalReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val e = GeofencingEvent.fromIntent(i) ?: return
        if (!e.hasError() && e.geofenceTransition == Geofence.GEOFENCE_TRANSITION_ENTER) e.triggeringGeofences?.firstOrNull { Arrival.arrived(c, it.requestId) }
    }
}
class BootReceiver : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) { if (i.action == Intent.ACTION_BOOT_COMPLETED || i.action == Intent.ACTION_MY_PACKAGE_REPLACED) { Arrival.register(c); GlanceWidget.refresh(c) } } }
