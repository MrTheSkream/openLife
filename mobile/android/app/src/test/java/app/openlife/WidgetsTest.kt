package app.openlife

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import android.widget.FrameLayout
import android.widget.RemoteViews
import android.widget.TextView
import androidx.test.core.app.ApplicationProvider
import app.openlife.live.*
import org.json.JSONArray
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.LocalDate

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "en")
class WidgetsTest {
    private val c: Context get() = ApplicationProvider.getApplicationContext()
    private fun RemoteViews.on(): View = apply(c, FrameLayout(c))
    private fun View.t(id: Int) = findViewById<TextView>(id).text.toString()
    private fun View.shown(id: Int) = findViewById<View>(id).visibility == View.VISIBLE
    private fun day() = JSONObject().put("date", LocalDate.now().toString()).put("kcal", 1240).put("kcalTarget", 2200).put("protein", 84).put("proteinTarget", 165).put("carbs", 140).put("carbsTarget", 230).put("fat", 41).put("fatTarget", 65).put("steps", 6120).put("stepsTarget", 8000).put("energyUnit", "kcal")
        .put("workout", "Push").put("workoutDone", false).put("workoutId", "r1").put("waterMl", 1250).put("waterGoal", 2300).put("week", "drdrprr").put("weekStart", 1).put("weekDone", 2).put("weekGoal", 3).put("streak", 5).put("weight", 90.4).put("weightChange", -1.2).put("weights", JSONArray(listOf(91.6, 91.5, 91.4, 91.5, 91.2, 91.0, 91.1, 90.8, 90.6, 90.7, 90.4)))
    private fun step(k: String) = Step(k, "Bench press", "8 × 60 kg", "2/4", 90, JSONObject().put("reps", 8).put("kg", 60))
    private fun tap(action: String, n: Int = 0, k: String? = null) = WidgetReceiver().onReceive(c, Intent(action).putExtra("n", n).putExtra("k", k))
    @Before fun ready() { Glance.save(c, day()) }
    @After fun clean() { LiveStore.forget(c); Water.forget(c); Texts.setLang(c, "en") }

    @Test fun waterIsAddedWithoutTheApp() {
        assertEquals("1.25 L", Widgets.waterOf(c, true).on().t(R.id.wa_now)); assertFalse(Widgets.waterOf(c, true).on().shown(R.id.wa_undo))
        tap(WidgetReceiver.WATER, 250); tap(WidgetReceiver.WATER, 500); var v = Widgets.waterOf(c, true).on(); assertEquals("2.0 L", v.t(R.id.wa_now)); assertEquals("300 ml to go", v.t(R.id.wa_left)); assertTrue(v.shown(R.id.wa_undo))
        // Taken back before it left: its removal goes too, and nothing is counted twice.
        tap(WidgetReceiver.WATER_BACK); assertEquals("1.5 L", Widgets.waterOf(c, true).on().t(R.id.wa_now)); val q = Water.queue(c); assertEquals(2, q.length()); assertTrue(q.getJSONObject(1).getBoolean("gone"))
        // Once filed the total stays, and undoing takes it off again.
        val key = q.getJSONObject(0).getString("key"); Water.filed(c, setOf(key, q.getJSONObject(1).getString("key"))); assertEquals(0, Water.queue(c).length()); assertEquals(1500, Widgets.drunk(c, Glance.today(c)))
        tap(WidgetReceiver.WATER_BACK); assertEquals(1250, Widgets.drunk(c, Glance.today(c))); tap(WidgetReceiver.WATER_BACK); assertEquals("nothing of the app is taken back", 1250, Widgets.drunk(c, Glance.today(c)))
        tap(WidgetReceiver.WATER, 99999); assertEquals(1250, Widgets.drunk(c, Glance.today(c)))
        val sent = Water.changes(listOf(JSONObject().put("id", "a").put("ml", 250).put("date", "2026-12-31").put("time", "t"), JSONObject().put("id", "b").put("gone", true)), 1000); assertEquals("""[{"kind":"water","id":"a","updatedAt":1000,"data":{"date":"2026-12-31","ml":250,"time":"t"}},{"kind":"water","id":"b","updatedAt":1001,"deleted":true}]""", sent.toString())
    }
    @Test fun ounces() { Glance.save(c, day().put("imperial", true)); val v = Widgets.waterOf(c, true).on(); assertEquals("42 fl oz", v.t(R.id.wa_now)); assertEquals("+8 fl oz", v.t(R.id.wa_add)) }
    @Test fun theWorkoutOfTheDayThenItsSets() {
        var v = Widgets.workoutViews(c).on(); assertEquals("Push", v.t(R.id.wk_title)); assertEquals("Start", v.t(R.id.wk_go)); assertEquals("2 of 3 this week", v.t(R.id.wk_sub))
        val now = System.currentTimeMillis(); LiveStore.set(c, LiveState("w", "Push", now, 1, 3, listOf(step("0:1:a"), step("0:2:a")), 0, 0, locker = "42"))
        v = Widgets.workoutViews(c).on(); assertEquals("Bench press", v.t(R.id.wk_title)); assertEquals("Done", v.t(R.id.wk_go)); assertEquals("1 of 3 sets · Locker 42", v.t(R.id.wk_top)); assertFalse(v.shown(R.id.wk_clock))
        tap(WidgetReceiver.DONE, 0, "0:1:a"); v = Widgets.workoutViews(c).on(); assertTrue(v.shown(R.id.wk_clock)); assertTrue(v.shown(R.id.wk_skip)); assertEquals("Rest · Locker 42", v.t(R.id.wk_top)); assertEquals(listOf("done"), LiveStore.events(c).map { it.type })
        tap(WidgetReceiver.SKIP); assertFalse(Widgets.workoutViews(c).on().shown(R.id.wk_clock)); tap(WidgetReceiver.DONE, 0, "0:2:a"); assertEquals("All sets done", Widgets.workoutViews(c).on().t(R.id.wk_title))
        LiveStore.clear(c); Glance.save(c, day().put("workoutDone", true)); v = Widgets.workoutViews(c).on(); assertEquals("Push, done", v.t(R.id.wk_title)); assertFalse(v.shown(R.id.wk_buttons))
        Glance.save(c, day().put("workout", "").put("workoutId", "")); assertEquals("Rest day", Widgets.workoutViews(c).on().t(R.id.wk_title))
    }
    @Test fun aPauseStopsTheClockAndATickEndsIt() {
        val t = System.currentTimeMillis(); val s = LiveState("w", "Push", t - 600000, 0, 2, listOf(step("0:0:a"), step("0:1:a")), 0, 0, paused = t - 60000); LiveStore.set(c, s); assertEquals("Paused", Widgets.workoutViews(c).on().t(R.id.wk_title)); assertEquals("Resume", Widgets.workoutViews(c).on().t(R.id.wk_go))
        assertEquals("Paused", LiveNotification.build(c, s).extras.getString("android.title")); val on = s.finish("0:0:a", t); assertEquals(0L, on.paused); assertEquals(t - 540000, on.start); assertEquals(s.toJson().toString(), LiveState.parse(s.toJson().toString())!!.toJson().toString())
    }
    @Test fun weekAndWeight() {
        var v = Widgets.weekOf(c, true).on(); assertEquals("M", v.t(R.id.we_l0)); assertEquals("S", v.t(R.id.we_l6)); assertEquals("5 weeks in a row", v.t(R.id.we_streak)); Glance.save(c, day().put("weekStart", 0)); assertEquals("S", Widgets.weekOf(c, true).on().t(R.id.we_l0)); assertEquals("M", Widgets.weekOf(c, true).on().t(R.id.we_l1))
        v = Widgets.weight(c).on(); assertEquals("90.4 kg", v.t(R.id.wt_now)); assertEquals("−1.2 kg in 30 days", v.t(R.id.wt_change)); Texts.setLang(c, "fr"); assertEquals("−1,2 kg en 30 jours", Widgets.weight(c).on().t(R.id.wt_change))
        Glance.save(c, JSONObject().put("date", LocalDate.now().toString())); assertEquals("–", Widgets.weight(c).on().t(R.id.wt_now)); Widgets.refresh(c)
    }

    /** Draws every widget into build/shots, to look at. */
    private fun shot(name: String, v: RemoteViews, w: Int, h: Int) { val x = v.on(); val d = c.resources.displayMetrics.density; val pw = (w * d).toInt(); val ph = (h * d).toInt(); x.measure(View.MeasureSpec.makeMeasureSpec(pw, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(ph, View.MeasureSpec.EXACTLY)); x.layout(0, 0, pw, ph); val b = Bitmap.createBitmap(pw, ph, Bitmap.Config.ARGB_8888); x.draw(Canvas(b)); java.io.File("build/shots/$name.png").apply { parentFile!!.mkdirs() }.outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) } }
    private fun all(tag: String) {
        shot("day-s$tag", Widgets.dayOf(c, 0), 170, 75); shot("day-m$tag", Widgets.dayOf(c, 1), 250, 165); shot("day-l$tag", Widgets.dayOf(c, 2), 250, 270); tap(WidgetReceiver.WATER, 250); shot("water$tag", Widgets.waterOf(c, true), 250, 140); shot("water-s$tag", Widgets.waterOf(c, false), 170, 75)
        shot("workout-plan$tag", Widgets.workoutViews(c), 250, 145); val t = System.currentTimeMillis(); LiveStore.set(c, LiveState("w", "Push", t, 1, 12, listOf(step("0:1:a"), step("0:2:a")), t + 74000, 90, locker = "42")); shot("workout-rest$tag", Widgets.workoutViews(c), 250, 145)
        shot("week$tag", Widgets.weekOf(c, true), 330, 105); shot("weight$tag", Widgets.weight(c), 250, 150); shot("quick$tag", Widgets.quick(c), 330, 85)
    }
    @GraphicsMode(GraphicsMode.Mode.NATIVE) @Config(sdk = [36], qualifiers = "fr-xhdpi") @Test fun shotsLight() { Texts.setLang(c, "fr"); all("") }
    @GraphicsMode(GraphicsMode.Mode.NATIVE) @Config(sdk = [36], qualifiers = "fr-night-xhdpi") @Test fun shotsDark() { Texts.setLang(c, "fr"); all("-dark") }
}
