package app.openlife

import android.content.Context
import org.json.JSONArray
import app.openlife.live.LiveEvent
import app.openlife.live.LiveState

/**
 * The running workout on the phone. The notification, the watch and the app all go through here. What is ticked
 * outside the app waits in the list of events until the app has filed it, even if the app was closed meanwhile.
 */
object LiveStore {
    /** Set while the app's page is alive. */
    @Volatile var onEvent: (() -> Unit)? = null
    /** The page is on screen: it makes its own sound at the end of a rest. */
    @Volatile var visible = false
    private fun prefs(c: Context) = c.getSharedPreferences("openlife-live", Context.MODE_PRIVATE)
    fun state(c: Context): LiveState? = LiveState.parse(prefs(c).getString("state", null))
    fun events(c: Context): List<LiveEvent> = LiveEvent.list(prefs(c).getString("events", null))

    private fun keep(c: Context, s: LiveState?) { prefs(c).edit().apply { if (s == null) remove("state") else putString("state", s.toJson().toString()) }.commit(); show(c, s) }
    private fun show(c: Context, s: LiveState?) { LiveNotification.show(c, s); WatchLink.push(c, s); Widgets.workout(c) }

    /** From the app. Sets ticked here that it has not filed yet stay ticked. */
    @Synchronized fun set(c: Context, incoming: LiveState) {
        val waiting = events(c).filter { it.workout == incoming.id && it.type == "done" }
        val was = state(c)
        var s = incoming
        for (e in waiting) s = s.finish(e.k ?: "", e.at)
        if (waiting.isNotEmpty() && was?.id == incoming.id) s = s.copy(restEnd = was.restEnd, restTotal = was.restTotal)
        if (s != was) { keep(c, s); if (was?.id != s.id) WatchLink.open(c) }
    }
    @Synchronized fun clear(c: Context) { if (prefs(c).contains("state")) keep(c, null) else { LiveNotification.show(c, null); Widgets.workout(c) } }

    /** From the notification or the watch. The same event twice, or a set already ticked, changes nothing. */
    @Synchronized fun act(c: Context, given: LiveEvent) {
        // Ticked on the lock screen: the strap knows the pulse of that set. A watch sends its own.
        val e = if (given.type == "done" && given.hr == 0) given.copy(hr = Strap.peak(given.at) ?: 0) else given
        val p = prefs(c)
        val seen = (p.getString("seen", "") ?: "").split(',').filter { it.isNotEmpty() }
        if (e.id in seen) return
        val s = state(c)
        // A set ticked on both sides: the first one counts. After the end of the workout the app decides.
        val known = s == null || s.id != e.workout || e.type != "done" || s.steps.any { it.k == e.k }
        val l = if (known) events(c) + e else events(c)
        p.edit().putString("events", JSONArray(l.map { it.toJson() }).toString()).putString("seen", (seen + e.id).takeLast(200).joinToString(",")).commit()
        if (s != null && s.id == e.workout && known) keep(c, s.after(e))
        if (known) onEvent?.invoke()
    }
    @Synchronized fun ack(c: Context, ids: Set<String>) { prefs(c).edit().putString("events", JSONArray(events(c).filter { it.id !in ids }.map { it.toJson() }).toString()).commit() }
    /** The alarm of one rest. An alarm of a rest that was changed or skipped says nothing. */
    @Synchronized fun restOver(c: Context, end: Long): Boolean { val s = state(c) ?: return false; if (s.restEnd != end) return false; keep(c, s.skip()); return true }
    fun forget(c: Context) { clear(c); prefs(c).edit().clear().commit() }
}
