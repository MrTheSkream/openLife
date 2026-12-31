package app.openlife

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.os.Build
import android.os.SystemClock
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews
import app.openlife.live.LiveEvent
import org.json.JSONObject
import java.text.NumberFormat
import java.time.DayOfWeek
import java.time.format.TextStyle
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToInt

/** The home screen: six widgets drawn from the numbers of the day and from the running workout. */
object Widgets {
    private val KINDS: Map<String, Pair<Class<*>, (Context) -> RemoteViews>> = mapOf(
        "day" to (GlanceWidget::class.java to ::day), "workout" to (WorkoutWidget::class.java to ::workoutViews), "water" to (WaterWidget::class.java to ::water),
        "week" to (WeekWidget::class.java to ::week), "weight" to (WeightWidget::class.java to ::weight), "quick" to (QuickWidget::class.java to ::quick))
    private fun draw(c: Context, k: String) {
        val m = AppWidgetManager.getInstance(c) ?: return; val (cls, views) = KINDS[k] ?: return; val ids = m.getAppWidgetIds(ComponentName(c, cls))
        if (ids.isNotEmpty()) m.updateAppWidget(ids, views(c))
    }
    fun refresh(c: Context) = KINDS.keys.forEach { draw(c, it) }
    fun workout(c: Context) = draw(c, "workout")
    /** Asks the launcher to place one. False where the launcher cannot. */
    fun pin(c: Context, k: String): Boolean { val m = AppWidgetManager.getInstance(c) ?: return false; val cls = KINDS[k]?.first ?: return false; return m.isRequestPinAppWidgetSupported && m.requestPinAppWidget(ComponentName(c, cls), null, null) }

    private fun nf(t: Context, digits: Int = 0) = NumberFormat.getNumberInstance(t.resources.configuration.locales[0] ?: Locale.getDefault()).apply { maximumFractionDigits = digits; minimumFractionDigits = digits }
    private fun open(c: Context, v: RemoteViews, id: Int, route: String) = v.setOnClickPendingIntent(id, PendingIntent.getActivity(c, route.hashCode() + 1, Intent(c, MainActivity::class.java).putExtra("route", route).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
    private fun press(c: Context, v: RemoteViews, id: Int, action: String, n: Int = 0, k: String? = null) = v.setOnClickPendingIntent(id, PendingIntent.getBroadcast(c, action.hashCode() + n, Intent(c, WidgetReceiver::class.java).setAction(action).putExtra("n", n).putExtra("k", k), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
    private fun views(c: Context, layout: Int) = RemoteViews(c.packageName, layout)
    private fun liquid(t: Context, ml: Int, ounces: Boolean) = if (ounces) nf(t).format(ml / 29.5735) + " fl oz" else if (ml >= 1000) nf(t, if (ml % 100 == 0) 1 else 2).format(ml / 1000.0) + " L" else nf(t).format(ml) + " ml"
    private fun mass(t: Context, kg: Double, pounds: Boolean) = nf(t, 1).format(if (pounds) kg / 0.45359237 else kg) + if (pounds) " lb" else " kg"

    /** Calories, protein, steps and the workout. With more room, the other macros, the water and the weight. */
    fun day(c: Context): RemoteViews {
        if (Build.VERSION.SDK_INT < 31) return dayOf(c, 1)
        return RemoteViews(mapOf(SizeF(110f, 50f) to dayOf(c, 0), SizeF(160f, 110f) to dayOf(c, 1), SizeF(180f, 215f) to dayOf(c, 2)))
    }
    fun dayOf(c: Context, size: Int): RemoteViews {
        val t = Texts.of(c); val o = Glance.today(c); val f = nf(t); val v = views(c, R.layout.widget_glance)
        open(c, v, R.id.widget, "/"); open(c, v, R.id.w_add, "/add"); open(c, v, R.id.w_workout, "/train")
        val kj = o?.optString("energyUnit") == "kJ"; fun e(n: Int) = f.format(if (kj) (n * 4.184).roundToInt() else n)
        val kcal = o?.optInt("kcal") ?: 0; val goal = o?.optInt("kcalTarget") ?: 0; val left = goal - kcal
        v.setTextViewText(R.id.w_kcal, if (goal > 0) e(abs(left)) else e(kcal))
        v.setTextViewText(R.id.w_kcal_label, (if (kj) "kJ " else "kcal ") + t.getString(if (goal <= 0) R.string.widget_eaten else if (left >= 0) R.string.widget_left else R.string.widget_over))
        v.setProgressBar(R.id.w_bar, maxOf(1, goal), minOf(maxOf(1, goal), kcal), false)
        fun part(id: Int, label: Int, name: Int, key: String, unit: String) { val target = o?.optInt("${key}Target") ?: 0; v.setTextViewText(id, f.format(o?.optInt(key) ?: 0) + (if (target > 0) " / ${f.format(target)}" else "") + unit); v.setTextViewText(label, t.getString(name)) }
        part(R.id.w_protein, R.id.w_protein_label, R.string.widget_protein, "protein", " g"); part(R.id.w_steps, R.id.w_steps_label, R.string.widget_steps, "steps", "")
        part(R.id.w_carbs, R.id.w_carbs_label, R.string.widget_carbs, "carbs", " g"); part(R.id.w_fat, R.id.w_fat_label, R.string.widget_fat, "fat", " g")
        val oz = o?.optBoolean("imperial") == true; v.setTextViewText(R.id.w_water, liquid(t, drunk(c, o), oz)); v.setTextViewText(R.id.w_water_label, t.getString(R.string.widget_water))
        val kg = o?.optDouble("weight") ?: Double.NaN; v.setTextViewText(R.id.w_weight, if (kg.isNaN()) "–" else mass(t, kg, o!!.optBoolean("pounds"))); v.setTextViewText(R.id.w_weight_label, t.getString(R.string.widget_weight))
        v.setContentDescription(R.id.w_add, t.getString(R.string.widget_add))
        val w = o?.optString("workout") ?: ""
        fun show(id: Int, on: Boolean) = v.setViewVisibility(id, if (on) View.VISIBLE else View.GONE)
        show(R.id.w_bar, size > 0); show(R.id.w_parts, size > 0); show(R.id.w_more, size > 1); show(R.id.w_more2, size > 1); show(R.id.w_workout, size > 0 && w.isNotEmpty())
        v.setTextViewText(R.id.w_workout, if (o?.optBoolean("workoutDone") == true) t.getString(R.string.widget_done, w) else w)
        return v
    }

    fun drunk(c: Context, o: JSONObject?) = maxOf(0, (o?.optInt("waterMl") ?: 0) + Water.extra(c))
    fun water(c: Context): RemoteViews {
        if (Build.VERSION.SDK_INT < 31) return waterOf(c, true)
        return RemoteViews(mapOf(SizeF(110f, 50f) to waterOf(c, false), SizeF(150f, 110f) to waterOf(c, true)))
    }
    fun waterOf(c: Context, buttons: Boolean): RemoteViews {
        val t = Texts.of(c); val o = Glance.today(c); val v = views(c, R.layout.widget_water); val oz = o?.optBoolean("imperial") == true; val now = drunk(c, o); val goal = o?.optInt("waterGoal") ?: 0
        open(c, v, R.id.widget, "/")
        v.setTextViewText(R.id.wa_now, liquid(t, now, oz)); v.setTextViewText(R.id.wa_left, if (goal <= 0) t.getString(R.string.widget_water) else if (now >= goal) t.getString(R.string.widget_water_ok) else if (!buttons) "/ " + liquid(t, goal, oz) else t.getString(R.string.widget_water_left, liquid(t, goal - now, oz)))
        v.setProgressBar(R.id.wa_ring, maxOf(1, goal), minOf(maxOf(1, goal), now), false)
        // A glass and a small bottle: 250 and 500 ml, or 8 and 16 fl oz.
        val a = if (oz) 237 else 250; v.setTextViewText(R.id.wa_add, if (oz) "+8 fl oz" else "+250 ml"); v.setTextViewText(R.id.wa_add2, if (oz) "+16" else "+500")
        press(c, v, R.id.wa_add, WidgetReceiver.WATER, a); press(c, v, R.id.wa_add2, WidgetReceiver.WATER, a * 2); press(c, v, R.id.wa_undo, WidgetReceiver.WATER_BACK)
        v.setContentDescription(R.id.wa_undo, t.getString(R.string.widget_water_undo)); v.setViewVisibility(R.id.wa_undo, if (Water.canUndo(c)) View.VISIBLE else View.GONE); v.setViewVisibility(R.id.wa_buttons, if (buttons) View.VISIBLE else View.GONE)
        // Without the buttons, the ring itself adds a glass.
        if (!buttons) press(c, v, R.id.wa_ring, WidgetReceiver.WATER, a)
        return v
    }

    /** The running set and its rest, or the workout of the day. */
    fun workoutViews(c: Context): RemoteViews {
        val t = Texts.of(c); val v = views(c, R.layout.widget_workout); val s = LiveStore.state(c); val now = System.currentTimeMillis()
        fun show(id: Int, on: Boolean) = v.setViewVisibility(id, if (on) View.VISIBLE else View.GONE)
        fun say(top: String, title: String, sub: String) { v.setTextViewText(R.id.wk_top, top); v.setTextViewText(R.id.wk_title, title); v.setTextViewText(R.id.wk_sub, sub); show(R.id.wk_sub, sub.isNotEmpty()) }
        v.setTextViewText(R.id.wk_skip, t.getString(R.string.live_skip)); v.setTextViewText(R.id.wk_more, t.getString(R.string.live_add))
        if (s != null) {
            open(c, v, R.id.widget, "/session"); val step = s.current; val rest = s.paused == 0L && s.resting(now) && step != null; val place = if (s.locker.isEmpty()) "" else " · " + t.getString(R.string.live_locker, s.locker)
            show(R.id.wk_done, false); show(R.id.wk_skip, rest); show(R.id.wk_more, rest); show(R.id.wk_clock, rest)
            if (rest) v.setChronometerCountDown(R.id.wk_clock, true)
            v.setChronometer(R.id.wk_clock, SystemClock.elapsedRealtime() + if (rest) s.restEnd - now else 0, null, rest)
            val count = t.getString(R.string.live_sets, s.done, s.total) + place
            if (step == null) say(count, t.getString(R.string.widget_finish), s.name) else if (s.paused != 0L) say(count, t.getString(R.string.widget_paused), s.name) else say(if (rest) t.getString(R.string.live_rest) + place else count, step.title, listOf(step.n, step.sub).filter { it.isNotEmpty() }.joinToString(" · "))
            if (step == null || s.paused != 0L) { v.setTextViewText(R.id.wk_go, t.getString(if (step == null) R.string.widget_open else R.string.widget_resume)); open(c, v, R.id.wk_go, "/session") }
            else { v.setTextViewText(R.id.wk_go, t.getString(R.string.live_done)); press(c, v, R.id.wk_go, WidgetReceiver.DONE, 0, step.k); press(c, v, R.id.wk_skip, WidgetReceiver.SKIP); press(c, v, R.id.wk_more, WidgetReceiver.ADD) }
            show(R.id.wk_buttons, true); return v
        }
        val o = Glance.today(c); val name = o?.optString("workout") ?: ""; val done = o?.optBoolean("workoutDone") == true; val id = o?.optString("workoutId") ?: ""
        open(c, v, R.id.widget, "/train"); show(R.id.wk_clock, false); v.setChronometer(R.id.wk_clock, 0, null, false); show(R.id.wk_skip, false); show(R.id.wk_more, false); show(R.id.wk_done, done); show(R.id.wk_buttons, !done)
        val goal = o?.optInt("weekGoal") ?: 0; val week = if (goal > 0 && o?.has("weekDone") == true) t.getString(R.string.widget_week_count, o.optInt("weekDone"), goal) else ""
        if (done) say(t.getString(R.string.widget_today), t.getString(R.string.widget_done, name), week) else if (name.isEmpty()) say(t.getString(R.string.widget_today), t.getString(R.string.widget_rest), week) else say(t.getString(R.string.widget_today), name, week)
        v.setTextViewText(R.id.wk_go, t.getString(if (name.isEmpty()) R.string.widget_free else R.string.widget_start)); open(c, v, R.id.wk_go, if (id.matches(Regex("[\\w-]{1,80}"))) "/start/$id" else "/start")
        return v
    }

    private val LETTERS = intArrayOf(R.id.we_l0, R.id.we_l1, R.id.we_l2, R.id.we_l3, R.id.we_l4, R.id.we_l5, R.id.we_l6); private val DAYS = intArrayOf(R.id.we_d0, R.id.we_d1, R.id.we_d2, R.id.we_d3, R.id.we_d4, R.id.we_d5, R.id.we_d6)
    fun week(c: Context): RemoteViews {
        if (Build.VERSION.SDK_INT < 31) return weekOf(c, true)
        return RemoteViews(mapOf(SizeF(200f, 50f) to weekOf(c, false), SizeF(200f, 95f) to weekOf(c, true)))
    }
    fun weekOf(c: Context, foot: Boolean): RemoteViews {
        val t = Texts.of(c); val o = Glance.today(c); val v = views(c, R.layout.widget_week); open(c, v, R.id.widget, "/calendar")
        val w = (o?.optString("week") ?: "").padEnd(7, 'r'); val first = o?.optInt("weekStart", 1) ?: 1; val l = t.resources.configuration.locales[0] ?: Locale.getDefault()
        for (i in 0..6) {
            v.setTextViewText(LETTERS[i], DayOfWeek.of((first + i + 6) % 7 + 1).getDisplayName(TextStyle.NARROW, l).uppercase(l))
            v.setInt(DAYS[i], "setBackgroundResource", when (w[i]) { 'd' -> R.drawable.widget_day_done; 'p' -> R.drawable.widget_day_plan; else -> R.drawable.widget_day_rest })
        }
        val goal = o?.optInt("weekGoal") ?: 0; val streak = o?.optInt("streak") ?: 0
        v.setTextViewText(R.id.we_count, if (goal > 0) t.getString(R.string.widget_week_count, o?.optInt("weekDone") ?: 0, goal) else ""); v.setTextViewText(R.id.we_streak, if (streak > 1) t.getString(R.string.widget_streak, streak) else "")
        v.setViewVisibility(R.id.we_foot, if (foot) View.VISIBLE else View.GONE); return v
    }

    fun weight(c: Context): RemoteViews {
        val t = Texts.of(c); val o = Glance.today(c); val v = views(c, R.layout.widget_weight); open(c, v, R.id.widget, "/weight"); open(c, v, R.id.wt_add, "/weight?add=1"); v.setContentDescription(R.id.wt_add, t.getString(R.string.widget_weigh))
        val a = o?.optJSONArray("weights"); val l = if (a == null) emptyList() else (0 until a.length()).map { a.optDouble(it) }.filter { !it.isNaN() }; val lb = o?.optBoolean("pounds") == true; val kg = o?.optDouble("weight") ?: Double.NaN; val by = o?.optDouble("weightChange") ?: Double.NaN
        v.setTextViewText(R.id.wt_now, if (kg.isNaN()) "–" else mass(t, kg, lb))
        v.setTextViewText(R.id.wt_change, if (kg.isNaN()) t.getString(R.string.widget_no_weight) else if (by.isNaN()) t.getString(R.string.widget_weight) else t.getString(R.string.widget_weight_change, (if (by > 0) "+" else if (by < 0) "−" else "") + mass(t, abs(by), lb)))
        if (l.size > 1) v.setImageViewBitmap(R.id.wt_line, curve(l)); v.setViewVisibility(R.id.wt_line, if (l.size > 1) View.VISIBLE else View.INVISIBLE); return v
    }
    /** Only the shape is drawn: the layout gives it the colour of the theme, light or dark. */
    fun curve(l: List<Double>, w: Int = 480, h: Int = 150): Bitmap {
        val b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val g = Canvas(b); val lo = l.min(); val hi = l.max(); val span = maxOf(0.6, hi - lo); val pad = 10f
        fun x(i: Int) = pad + i * (w - 2 * pad) / (l.size - 1)
        fun y(v: Double) = (h - pad - (v - lo + (span - (hi - lo)) / 2) / span * (h - 2 * pad)).toFloat()
        val p = Path().apply { l.forEachIndexed { i, v -> if (i == 0) moveTo(x(i), y(v)) else lineTo(x(i), y(v)) } }
        val fill = Path(p).apply { lineTo(x(l.size - 1), h.toFloat()); lineTo(x(0), h.toFloat()); close() }
        g.drawPath(fill, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.argb(46, 255, 255, 255) })
        g.drawPath(p, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE; style = Paint.Style.STROKE; strokeWidth = 7f; strokeJoin = Paint.Join.ROUND; strokeCap = Paint.Cap.ROUND })
        g.drawCircle(x(l.size - 1), y(l.last()), 9f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }); return b
    }
    fun quick(c: Context): RemoteViews { val v = views(c, R.layout.widget_quick); open(c, v, R.id.q_scan, "/add?open=scan"); open(c, v, R.id.q_say, "/add?open=say"); open(c, v, R.id.q_weigh, "/weight?add=1"); open(c, v, R.id.q_train, "/start")
        val t = Texts.of(c); for ((id, s) in listOf(R.id.q_scan_t to R.string.quick_scan, R.id.q_say_t to R.string.quick_say, R.id.q_weigh_t to R.string.quick_weigh, R.id.q_train_t to R.string.quick_train)) v.setTextViewText(id, t.getString(s)); return v }
}

class GlanceWidget : AppWidgetProvider() { override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) = m.updateAppWidget(ids, Widgets.day(c)) }
class WorkoutWidget : AppWidgetProvider() { override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) = m.updateAppWidget(ids, Widgets.workoutViews(c)) }
class WaterWidget : AppWidgetProvider() { override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) = m.updateAppWidget(ids, Widgets.water(c)) }
class WeekWidget : AppWidgetProvider() { override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) = m.updateAppWidget(ids, Widgets.week(c)) }
class WeightWidget : AppWidgetProvider() { override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) = m.updateAppWidget(ids, Widgets.weight(c)) }
class QuickWidget : AppWidgetProvider() { override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) = m.updateAppWidget(ids, Widgets.quick(c)) }

/** The buttons that act without opening the app. */
class WidgetReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val now = System.currentTimeMillis()
        when (i.action) {
            WATER -> { val ml = i.getIntExtra("n", 0); if (ml in 1..2000) Water.add(c, ml); Widgets.refresh(c) }
            WATER_BACK -> { Water.undo(c); Widgets.refresh(c) }
            else -> {
                val s = LiveStore.state(c) ?: return Widgets.workout(c)
                when (i.action) {
                    DONE -> { val step = s.steps.find { it.k == i.getStringExtra("k") } ?: return; LiveStore.act(c, LiveEvent.done(s, step, now)) }
                    SKIP -> LiveStore.act(c, LiveEvent.of(s, "skip", now)); ADD -> LiveStore.act(c, LiveEvent.of(s, "add", now, 15))
                }
            }
        }
    }
    companion object { const val WATER = "openlife.widget.WATER"; const val WATER_BACK = "openlife.widget.WATER_BACK"; const val DONE = "openlife.widget.DONE"; const val SKIP = "openlife.widget.SKIP"; const val ADD = "openlife.widget.ADD" }
}
