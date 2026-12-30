package app.openlife.wear

import android.content.Context
import android.net.Uri
import com.google.android.gms.wearable.DataEvent
import com.google.android.gms.wearable.DataEventBuffer
import com.google.android.gms.wearable.DataMapItem
import com.google.android.gms.wearable.MessageEvent
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import com.google.android.gms.wearable.WearableListenerService
import org.json.JSONArray
import org.json.JSONObject
import app.openlife.live.LiveEvent
import app.openlife.live.LiveState
import app.openlife.live.Paths

/** How events leave the watch. Replaced in the tests. */
interface Link { fun send(e: LiveEvent) }

/**
 * The workout on the watch. A set ticked here is written down before anything else, and stays in the outbox until the
 * phone says it has it: a phone left in the changing room, a restart or a flat battery lose nothing.
 */
object WatchStore {
    /** Seconds to get into place before a hold counts. */
    const val READY = 5
    var link: ((Context) -> Link) = { c -> PhoneLink(c.applicationContext) }
    private val watching = java.util.concurrent.CopyOnWriteArraySet<() -> Unit>()
    fun watch(f: () -> Unit) { watching.add(f) }
    fun unwatch(f: () -> Unit) { watching.remove(f) }
    private fun prefs(c: Context) = c.getSharedPreferences("openlife-watch", Context.MODE_PRIVATE)
    fun state(c: Context): LiveState? = LiveState.parse(prefs(c).getString("state", null))
    fun outbox(c: Context): List<LiveEvent> = LiveEvent.list(prefs(c).getString("outbox", null))
    /** A hold being timed here: `from` is when it really starts, after a few seconds to get into place. */
    data class Hold(val k: String, val from: Long, val sec: Int) { val end get() = from + sec * 1000L }
    fun hold(c: Context): Hold? = try { prefs(c).getString("hold", null)?.let { JSONObject(it) }?.let { Hold(it.getString("k"), it.getLong("from"), it.getInt("sec")) } } catch (_: Exception) { null }
    @Synchronized fun startHold(c: Context, now: Long) { val step = state(c)?.current ?: return; if (step.hold <= 0) return; prefs(c).edit().putString("hold", JSONObject().put("k", step.k).put("from", now + READY * 1000).put("sec", step.hold).toString()).commit(); watching.forEach { it() } }
    /** Ends the hold: the seconds held are filed with the set. Let go before it started, nothing is. */
    @Synchronized fun endHold(c: Context, now: Long): Boolean {
        val h = hold(c) ?: return false; prefs(c).edit().remove("hold").commit()
        val sec = ((minOf(now, h.end) - h.from + 500) / 1000).toInt()
        if (sec < 1) { watching.forEach { it() }; return false }
        act(c) { s -> s.current?.takeIf { it.k == h.k }?.let { LiveEvent.done(s, it, now, Pulse.take(), sec) } }; return true
    }
    private fun write(c: Context, s: LiveState?, out: List<LiveEvent>) {
        // Ticked or removed on the phone meanwhile: there is nothing left to time.
        val gone = hold(c)?.let { it.k != s?.current?.k } == true
        prefs(c).edit().apply { if (gone) remove("hold") }.apply { if (s == null) remove("state") else putString("state", s.toJson().toString()) }.putString("outbox", JSONArray(out.map { it.toJson() }).toString()).commit()
        watching.forEach { it() }
    }
    /** What the phone sent, with what it does not know yet laid over it. */
    @Synchronized fun receive(c: Context, incoming: LiveState?) {
        val out = outbox(c); val was = state(c)
        var s = incoming
        val waiting = out.filter { it.type == "done" && it.workout == incoming?.id }
        for (e in waiting) s = s?.finish(e.k ?: "", e.at)
        if (waiting.isNotEmpty() && was != null && was.id == s?.id) s = s?.copy(restEnd = was.restEnd, restTotal = was.restTotal)
        write(c, s, out)
    }
    @Synchronized fun act(c: Context, make: (LiveState) -> LiveEvent?) {
        val s = state(c) ?: return; val e = make(s) ?: return
        write(c, s.after(e), outbox(c) + e)
        link(c).send(e)
    }
    @Synchronized fun arrived(c: Context, id: String) { val out = outbox(c); if (out.any { it.id == id }) write(c, state(c), out.filter { it.id != id }) }
    @Synchronized fun restOver(c: Context, end: Long): Boolean { val s = state(c) ?: return false; if (s.restEnd != end || end == 0L) return false; write(c, s.skip(), outbox(c)); return true }
    /** Again, everything that has not arrived. The phone counts an event once, however often it comes. */
    fun resend(c: Context) { val l = link(c); outbox(c).forEach { l.send(it) } }
}

/** Each event is an item on the link between the two devices, which keeps it until they meet again. The time makes a second send a new one. */
class PhoneLink(private val c: Context) : Link {
    override fun send(e: LiveEvent) { try { Wearable.getDataClient(c).putDataItem(PutDataMapRequest.create(Paths.OUT + e.id).apply { dataMap.putString("event", e.toJson().toString()); dataMap.putLong("sent", System.currentTimeMillis()) }.asPutDataRequest().setUrgent()) } catch (_: Exception) { } }
    companion object {
        /** On opening: what the phone last said, in case the watch slept through it. */
        fun catchUp(c: Context) {
            try {
                Wearable.getDataClient(c).getDataItems(Uri.Builder().scheme("wear").path(Paths.LIVE).build()).addOnSuccessListener { l ->
                    WatchStore.receive(c, l.firstOrNull()?.let { LiveState.parse(DataMapItem.fromDataItem(it).dataMap.getString("state")) }); l.release()
                }
            } catch (_: Exception) { }
        }
    }
}

class PhoneListener : WearableListenerService() {
    override fun onDataChanged(events: DataEventBuffer) {
        for (e in events) {
            val path = e.dataItem.uri.path ?: continue; val gone = e.type == DataEvent.TYPE_DELETED
            if (path == Paths.LIVE) WatchStore.receive(this, if (gone) null else LiveState.parse(DataMapItem.fromDataItem(e.dataItem).dataMap.getString("state")))
            // The phone takes an event off the link once it is filed.
            else if (path.startsWith(Paths.OUT) && gone) WatchStore.arrived(this, path.removePrefix(Paths.OUT))
        }
    }
    override fun onMessageReceived(m: MessageEvent) {
        if (m.path != Paths.ACK) return; val id = String(m.data)
        WatchStore.arrived(this, id)
        try { Wearable.getDataClient(this).deleteDataItems(Uri.Builder().scheme("wear").path(Paths.OUT + id).build()) } catch (_: Exception) { }
    }
}
