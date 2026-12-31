package app.openlife

import android.Manifest
import android.annotation.SuppressLint
import android.os.Build
import androidx.fragment.app.FragmentActivity
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import com.google.android.gms.location.CurrentLocationRequest
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import org.json.JSONArray
import org.json.JSONObject
import app.openlife.live.LiveState
import java.util.concurrent.Executors

/** What the page can ask of the phone, beside Health Connect. */
@CapacitorPlugin(name = "OpenLifePhone", permissions = [
    Permission(alias = "location", strings = [Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION]),
    Permission(alias = "always", strings = [Manifest.permission.ACCESS_BACKGROUND_LOCATION]),
    Permission(alias = "strap", strings = [Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT]),
    Permission(alias = "notifications", strings = [Manifest.permission.POST_NOTIFICATIONS]),
])
class PhonePlugin : Plugin() {
    private val bg = Executors.newSingleThreadExecutor()
    override fun load() { LiveStore.onEvent = { notifyListeners("live", JSObject()) }; LiveNotification.channels(context); Water.onChange = { notifyListeners("water", JSObject()) }; Strap.onChange = { notifyListeners("pulse", pulse()) } }
    override fun handleOnDestroy() { LiveStore.onEvent = null; Strap.onChange = null; Water.onChange = null; bg.shutdown() }
    override fun handleOnResume() { LiveStore.visible = true; if (Water.queue(context).length() > 0) notifyListeners("water", JSObject()) }
    override fun handleOnPause() { LiveStore.visible = false }

    private fun answer(call: PluginCall) = bg.execute {
        val w = WatchLink.status(context)
        call.resolve(JSObject().put("notifications", LiveNotification.allowed(context)).put("lock", JSObject().put("on", AppLock.isOn(context)).put("possible", AppLock.possible(context)))
            .put("watch", JSObject().put("paired", w.paired).put("app", w.app).apply { w.name?.let { put("name", it) } })
            // Which places are known, never where they are.
            .put("arrival", JSObject().put("on", Arrival.on(context)).put("location", Arrival.location(context)).put("possible", Arrival.possible(context)).put("places", JSArray(Arrival.places(context).map { it.id }))))
    }
    @PluginMethod fun status(call: PluginCall) = answer(call)
    @PluginMethod fun language(call: PluginCall) { Texts.setLang(context, call.getString("lang") ?: ""); LiveNotification.channels(context); Widgets.refresh(context); call.resolve() }

    @PluginMethod fun askNotifications(call: PluginCall) { if (Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED) answer(call) else requestPermissionForAlias("notifications", call, "asked") }
    @PermissionCallback private fun asked(call: PluginCall) { LiveStore.state(context)?.let { LiveNotification.show(context, it) }; answer(call) }

    @PluginMethod fun live(call: PluginCall) { val s = LiveState.parse(call.getString("state")) ?: return call.reject("state", "state"); LiveStore.set(context, s); StrapService.follow(context, true); call.resolve(JSObject().put("shown", LiveNotification.allowed(context))) }
    @PluginMethod fun liveClear(call: PluginCall) { StrapService.follow(context, false); LiveStore.clear(context); call.resolve() }
    @PluginMethod fun events(call: PluginCall) = call.resolve(JSObject().put("events", JSONArray(LiveStore.events(context).map { it.toJson() })))
    @PluginMethod fun ack(call: PluginCall) { val a = call.getArray("ids") ?: JSArray(); LiveStore.ack(context, (0 until a.length()).map { a.getString(it) }.toSet()); call.resolve() }
    @PluginMethod fun glance(call: PluginCall) { Glance.save(context, JSONObject(call.data.toString())); call.resolve() }

    /** Glasses added from the home screen that the app has not filed yet. */
    @PluginMethod fun waterTaken(call: PluginCall) = call.resolve(JSObject().put("list", Water.queue(context)))
    @PluginMethod fun waterFiled(call: PluginCall) { val a = call.getArray("keys") ?: JSArray(); Water.filed(context, (0 until a.length()).map { a.getString(it) }.toSet()); call.resolve() }
    @PluginMethod fun pinWidget(call: PluginCall) = call.resolve(JSObject().put("asked", Widgets.pin(context, call.getString("kind") ?: "")))

    /** Both ways need the person: otherwise anybody holding the open phone could take the lock off. */
    @PluginMethod fun setLock(call: PluginCall) {
        val on = call.getBoolean("on") ?: false; val a = activity as FragmentActivity
        if (!AppLock.possible(context)) { if (!on) AppLock.set(context, false); return answer(call) }
        a.runOnUiThread { AppLock.prompt(a) { ok -> if (ok) { AppLock.set(context, on); AppLock.guard(a) }; answer(call) } }
    }

    @PluginMethod fun setArrival(call: PluginCall) {
        if (call.getBoolean("on") != true) { Arrival.set(context, false); return answer(call) }
        if (Arrival.location(context) == "no") requestPermissionForAlias("location", call, "located") else background(call)
    }
    @PermissionCallback private fun located(call: PluginCall) { if (Arrival.location(context) == "no") call.reject("permission", "permission") else background(call) }
    /** Asked by itself and last: Android opens its own page for "Allow all the time". */
    private fun background(call: PluginCall) { Arrival.set(context, true); if (Arrival.location(context) == "always") answer(call) else requestPermissionForAlias("always", call, "allowed") }
    @PermissionCallback private fun allowed(call: PluginCall) { Arrival.register(context); answer(call) }

    @SuppressLint("MissingPermission")
    @PluginMethod fun place(call: PluginCall) {
        val id = call.getString("id"); if (id.isNullOrEmpty() || Arrival.location(context) == "no" || !Arrival.on(context)) return call.reject("permission", "permission")
        LocationServices.getFusedLocationProviderClient(context).getCurrentLocation(CurrentLocationRequest.Builder().setPriority(Priority.PRIORITY_HIGH_ACCURACY).setDurationMillis(20000).setMaxUpdateAgeMillis(30000).build(), null)
            .addOnSuccessListener { l -> if (l == null || l.accuracy > 200) call.reject("position", "position") else { Arrival.save(context, Arrival.Place(id, (call.getString("name") ?: "").take(80), l.latitude, l.longitude)); answer(call) } }
            .addOnFailureListener { call.reject("position", "position") }
    }
    @PluginMethod fun forget(call: PluginCall) { Arrival.forget(context, call.getString("id") ?: ""); answer(call) }

    // The heart-rate strap. Its permissions are only asked when the person looks for one.
    private fun pulse() = JSObject().put("linked", Strap.linked).apply { Strap.now()?.let { put("bpm", it) } }
    private fun strapOf() = JSObject().put("possible", Strap.possible(context)).put("on", Strap.on(context)).put("allowed", Strap.allowed(context)).put("linked", Strap.linked).apply { Strap.saved(context)?.let { put("name", it.name) }; Strap.now()?.let { put("bpm", it) } }
    @PluginMethod fun strap(call: PluginCall) = call.resolve(strapOf())
    private fun strapAlias() = if (Build.VERSION.SDK_INT >= 31) "strap" else "location"
    @PluginMethod fun strapSearch(call: PluginCall) { if (Strap.allowed(context)) look(call) else requestPermissionForAlias(strapAlias(), call, "strapAsked") }
    @PermissionCallback private fun strapAsked(call: PluginCall) { if (Strap.allowed(context)) look(call) else call.reject("permission", "permission") }
    private fun look(call: PluginCall) {
        if (!Strap.on(context)) return call.reject("off", "off")
        if (Strap.search(context, { notifyListeners("strapFound", JSObject().put("address", it.address).put("name", it.name)) }, { notifyListeners("strapOver", JSObject()) })) call.resolve(strapOf()) else call.reject("off", "off")
    }
    @PluginMethod fun strapPick(call: PluginCall) { val a = call.getString("address") ?: return call.reject("address", "address"); Strap.stopSearch(context); Strap.disconnect(); Strap.save(context, Strap.Found(a, (call.getString("name") ?: a).take(60))); Strap.connect(context); if (LiveStore.state(context) != null) StrapService.follow(context, true); call.resolve(strapOf()) }
    /** The page that shows the pulse links the strap for as long as it is open. A workout keeps its own link. */
    @PluginMethod fun strapLink(call: PluginCall) { if (call.getBoolean("on") == true) Strap.connect(context) else { Strap.stopSearch(context); if (!StrapService.running) Strap.disconnect() }; call.resolve(strapOf()) }
    @PluginMethod fun strapForget(call: PluginCall) { StrapService.follow(context, false); Strap.forget(context); LiveStore.state(context)?.let { LiveNotification.show(context, it) }; call.resolve(strapOf()) }
    @PluginMethod fun strapPeak(call: PluginCall) = call.resolve(JSObject().apply { Strap.peak(call.getLong("at") ?: System.currentTimeMillis())?.let { put("bpm", it) } })

    @PluginMethod fun strapLine(call: PluginCall) = call.resolve(JSObject().put("samples", Strap.line(call.getLong("from") ?: 0, call.getLong("to") ?: Long.MAX_VALUE)))

    @PluginMethod fun takeRoute(call: PluginCall) { val r = route; route = null; call.resolve(JSObject().apply { r?.let { put("route", it) } }) }
    fun arrive(r: String) { route = r; notifyListeners("route", JSObject()) }
    /** Signing out leaves nothing of this person on the phone. */
    @PluginMethod fun forgetAll(call: PluginCall) { StrapService.follow(context, false); Strap.forget(context); LiveStore.forget(context); Arrival.set(context, false); AppLock.set(context, false); Glance.prefs(context).edit().clear().commit(); Glance.prefs(context).edit().clear().commit(); Water.forget(context); Widgets.refresh(context); activity.runOnUiThread { AppLock.guard(activity as FragmentActivity) }; call.resolve() }

    companion object { @Volatile var route: String? = null; fun clean(r: String?) = r?.takeIf { Regex("/[\\w/?=&.-]{0,200}").matches(it) } }
}
