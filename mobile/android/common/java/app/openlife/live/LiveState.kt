package app.openlife.live

import org.json.JSONArray
import org.json.JSONObject

// The running workout as the phone and the watch both know it. The app sends the sets left in order, so either of
// them can go on alone, and says later what was done. The same file is compiled into both apps.

data class Step(val k: String, val title: String, val sub: String, val n: String, val rest: Int, val set: JSONObject) {
    /** Seconds to hold, or 0 when it is not a timed set. */
    val hold get() = if (set.has("distanceM") || set.has("reps")) 0 else set.optInt("sec")
    fun toJson(): JSONObject = JSONObject().put("k", k).put("title", title).put("sub", sub).put("n", n).put("rest", rest).put("set", set)
    companion object { fun of(o: JSONObject) = Step(o.getString("k"), o.optString("title"), o.optString("sub"), o.optString("n"), o.optInt("rest"), o.optJSONObject("set") ?: JSONObject()) }
}

data class LiveState(val id: String, val name: String, val start: Long, val done: Int, val total: Int, val steps: List<Step>, val restEnd: Long, val restTotal: Int, /** Since when it is paused, 0 when it runs. */ val paused: Long = 0, val locker: String = "") {
    val current get() = steps.firstOrNull()
    fun resting(now: Long) = restEnd > now
    /** One set ticked: the next one comes up, after its rest. A set that is not there any more changes nothing. */
    fun finish(k: String, at: Long): LiveState {
        val s = steps.find { it.k == k } ?: return this
        // A set ticked while paused: the pause is over, and is no part of the length.
        if (paused != 0L) return copy(paused = 0, start = start + maxOf(0, at - paused)).finish(k, at)
        val left = steps.filter { it.k != k }
        val rest = if (left.isEmpty()) 0 else s.rest
        return copy(steps = left, done = done + 1, restEnd = if (rest > 0) at + rest * 1000L else 0, restTotal = rest)
    }
    fun skip() = copy(restEnd = 0, restTotal = 0)
    fun add(sec: Int, now: Long) = if (!resting(now)) this else copy(restEnd = maxOf(now + 1000, restEnd + sec * 1000L), restTotal = maxOf(5, restTotal + sec))
    fun after(e: LiveEvent) = if (e.workout != id) this else when (e.type) { "done" -> finish(e.k ?: "", e.at); "skip" -> skip(); "add" -> add(e.sec, e.at); else -> this }
    fun toJson(): JSONObject = JSONObject().put("id", id).put("name", name).put("start", start).put("done", done).put("total", total).put("restEnd", restEnd).put("restTotal", restTotal).put("paused", paused).put("locker", locker).put("steps", JSONArray(steps.map { it.toJson() }))
    companion object {
        fun parse(s: String?): LiveState? = try {
            if (s.isNullOrEmpty()) null else JSONObject(s).let { o ->
                val l = o.getJSONArray("steps")
                LiveState(o.getString("id"), o.optString("name"), o.optLong("start"), o.optInt("done"), o.optInt("total"), (0 until l.length()).map { Step.of(l.getJSONObject(it)) }, o.optLong("restEnd"), o.optInt("restTotal"), o.optLong("paused"), o.optString("locker"))
            }
        } catch (_: Exception) { null }
    }
}

/** Something done outside the app. Its id is made where it happens, so it can travel twice and count once. */
data class LiveEvent(val id: String, val workout: String, val type: String, val at: Long, val k: String? = null, val title: String? = null, val set: JSONObject? = null, val sec: Int = 0, val hr: Int = 0) {
    fun toJson(): JSONObject = JSONObject().put("id", id).put("workout", workout).put("type", type).put("at", at).apply {
        k?.let { put("k", it) }; title?.let { put("title", it) }; set?.let { put("set", it) }; if (sec != 0) put("sec", sec); if (hr > 0) put("hr", hr)
    }
    companion object {
        fun of(o: JSONObject) = LiveEvent(o.getString("id"), o.getString("workout"), o.getString("type"), o.getLong("at"), o.optString("k").ifEmpty { null }, o.optString("title").ifEmpty { null }, o.optJSONObject("set"), o.optInt("sec"), o.optInt("hr"))
        fun parse(s: String?): LiveEvent? = try { if (s.isNullOrEmpty()) null else of(JSONObject(s)) } catch (_: Exception) { null }
        fun list(s: String?): List<LiveEvent> = try { JSONArray(s ?: "[]").let { a -> (0 until a.length()).map { of(a.getJSONObject(it)) } } } catch (_: Exception) { emptyList() }
        /** `sec`: how long a hold really lasted, when it was timed there. */
        fun done(state: LiveState, step: Step, at: Long, hr: Int = 0, sec: Int = 0) = LiveEvent(java.util.UUID.randomUUID().toString(), state.id, "done", at, step.k, step.title, step.set, sec, hr)
        fun of(state: LiveState, type: String, at: Long, sec: Int = 0) = LiveEvent(java.util.UUID.randomUUID().toString(), state.id, type, at, sec = sec)
    }
}
/** Where things travel between the phone and the watch. */
object Paths { const val LIVE = "/live"; const val OUT = "/out/"; const val ACK = "/ack"; const val WATCH = "openlife_watch"; const val PHONE = "openlife_phone"; const val OPEN = "openlife://live" }
fun countdown(ms: Long): String { val s = maxOf(0, (ms + 999) / 1000); return "${s / 60}:${(s % 60).toString().padStart(2, '0')}" }
