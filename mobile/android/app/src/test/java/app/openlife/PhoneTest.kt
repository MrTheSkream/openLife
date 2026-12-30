package app.openlife

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.FrameLayout
import android.widget.TextView
import androidx.test.core.app.ApplicationProvider
import org.json.JSONArray
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import app.openlife.live.*
import java.time.LocalDate
import java.time.LocalTime

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "en")
class PhoneTest {
    private val c: Context get() = ApplicationProvider.getApplicationContext()
    private val nm get() = c.getSystemService(NotificationManager::class.java)
    private fun step(k: String, rest: Int = 90) = Step(k, "Bench press", "8 × 60 kg", "1/3", rest, JSONObject().put("reps", 8).put("kg", 60))
    private fun state(vararg s: Step, end: Long = 0, id: String = "w1") = LiveState(id, "Push", System.currentTimeMillis() - 60000, 0, s.size, s.toList(), end, if (end > 0) 90 else 0)
    private fun shown() = shadowOf(nm).getNotification(LiveNotification.ID)
    private fun press(i: Int) { shadowOf(shown().actions[i].actionIntent).savedIntent.let { LiveReceiver().onReceive(c, it) } }
    @Before fun allow() { shadowOf(c as android.app.Application).grantPermissions("android.permission.POST_NOTIFICATIONS"); LiveStore.visible = false; LiveStore.onEvent = null }
    @After fun clean() { LiveStore.forget(c) }

    @Test fun showsTheSetOnTheLockScreen() {
        LiveStore.set(c, state(step("0:0:a"), step("0:1:a")))
        val n = shown(); assertNotNull(n); assertEquals(Notification.VISIBILITY_PUBLIC, n.visibility); assertTrue(n.flags and Notification.FLAG_ONGOING_EVENT != 0)
        assertEquals("Bench press", n.extras.getString("android.title")); assertEquals("1/3 · 8 × 60 kg", n.extras.getString("android.text")); assertEquals(listOf("Done"), n.actions.map { it.title.toString() })
        assertFalse(n.actions[0].isAuthenticationRequired)
    }
    @Test fun doneTicksTheSetStartsTheRestAndWaitsForTheApp() {
        LiveStore.set(c, state(step("0:0:a"), step("0:1:a"))); var told = 0; LiveStore.onEvent = { told++ }
        press(0)
        val s = LiveStore.state(c)!!; assertEquals("0:1:a", s.current!!.k); assertEquals(1, s.done); assertTrue(s.restEnd > System.currentTimeMillis() + 85000)
        val n = shown(); assertEquals(listOf("Done", "Skip", "+15 s"), n.actions.map { it.title.toString() }); assertEquals("Rest", n.extras.getString("android.title")); assertTrue(n.extras.getBoolean("android.chronometerCountDown")); assertEquals(s.restEnd, n.`when`)
        val e = LiveStore.events(c).single(); assertEquals("done", e.type); assertEquals("0:0:a", e.k); assertEquals(60, e.set!!.getInt("kg")); assertEquals(1, told)
        val alarm = shadowOf(c.getSystemService(AlarmManager::class.java)).nextScheduledAlarm!!; assertEquals(s.restEnd, alarm.triggerAtTime)
    }
    @Test fun aSecondTapOnAnOldButtonDoesNothing() {
        LiveStore.set(c, state(step("0:0:a"), step("0:1:a"))); val old = shadowOf(shown().actions[0].actionIntent).savedIntent.let { Intent(it) }
        LiveReceiver().onReceive(c, old); LiveReceiver().onReceive(c, old)
        assertEquals(1, LiveStore.events(c).size); assertEquals(1, LiveStore.state(c)!!.done)
    }
    @Test fun skipAndFifteenSecondsMore() {
        LiveStore.set(c, state(step("0:1:a"), end = System.currentTimeMillis() + 30000)); val end = LiveStore.state(c)!!.restEnd
        press(2); assertEquals(end + 15000, LiveStore.state(c)!!.restEnd); press(1); assertEquals(0, LiveStore.state(c)!!.restEnd); assertEquals(listOf("add", "skip"), LiveStore.events(c).map { it.type }); assertEquals(listOf("Done"), shown().actions.map { it.title.toString() })
    }
    @Test fun theEndOfTheRestRingsOnceAndOnlyForItsOwnRest() {
        val end = System.currentTimeMillis() + 30000; LiveStore.set(c, state(step("0:1:a"), end = end))
        LiveReceiver().onReceive(c, Intent(LiveReceiver.OVER).putExtra("end", end - 5)); assertNull(shadowOf(nm).getNotification(LiveNotification.REST_ID))
        LiveReceiver().onReceive(c, Intent(LiveReceiver.OVER).putExtra("end", end)); val n = shadowOf(nm).getNotification(LiveNotification.REST_ID); assertEquals("Rest is over", n.extras.getString("android.title")); assertEquals("Bench press, 8 × 60 kg", n.extras.getString("android.text"))
        LiveStore.visible = true; nm.cancel(LiveNotification.REST_ID); LiveStore.set(c, state(step("0:1:a"), end = end)); LiveReceiver().onReceive(c, Intent(LiveReceiver.OVER).putExtra("end", end)); assertNull(shadowOf(nm).getNotification(LiveNotification.REST_ID))
    }
    @Test fun theAppCannotUndoWhatItHasNotFiledYet() {
        val a = step("0:0:a"); val b = step("0:1:a"); LiveStore.set(c, state(a, b)); press(0); val end = LiveStore.state(c)!!.restEnd
        LiveStore.set(c, state(a, b)); assertEquals("0:1:a", LiveStore.state(c)!!.current!!.k); assertEquals(end, LiveStore.state(c)!!.restEnd)
        LiveStore.ack(c, LiveStore.events(c).map { it.id }.toSet()); assertTrue(LiveStore.events(c).isEmpty())
    }
    @Test fun aSetFromTheWatchCountsOnceEvenSentTwiceOrTickedOnBothSides() {
        LiveStore.set(c, state(step("0:0:a"), step("0:1:a"))); val e = LiveEvent.done(LiveStore.state(c)!!, step("0:0:a"), 1000, 142)
        LiveStore.act(c, e); LiveStore.act(c, e); LiveStore.act(c, e.copy(id = "other")); assertEquals(1, LiveStore.events(c).size); assertEquals(142, LiveStore.events(c)[0].hr)
        LiveStore.ack(c, setOf(e.id)); LiveStore.act(c, e); assertTrue(LiveStore.events(c).isEmpty())
        // After the end of the workout it is still handed to the app, which knows what to do with it.
        LiveStore.clear(c); LiveStore.act(c, e.copy(id = "late", k = "0:1:a")); assertEquals("late", LiveStore.events(c).single().id); assertNull(shown())
    }
    @Test fun refusedNotificationsStillKeepTheWorkout() { shadowOf(c as android.app.Application).denyPermissions("android.permission.POST_NOTIFICATIONS"); LiveStore.set(c, state(step("0:0:a"))); assertNull(shown()); assertNotNull(LiveStore.state(c)) }

    private fun widget(): View = GlanceWidget.views(c).apply(c, FrameLayout(c))
    private fun View.t(id: Int) = findViewById<TextView>(id).text.toString()
    private fun day(date: String = LocalDate.now().toString()) = JSONObject().put("date", date).put("kcal", 1240).put("kcalTarget", 2200).put("protein", 84).put("proteinTarget", 165).put("steps", 6120).put("stepsTarget", 8000).put("workout", "Push").put("workoutDone", false).put("energyUnit", "kcal")
    @Test fun theWidgetShowsTheDay() {
        Glance.save(c, day()); val v = widget(); assertEquals("960", v.t(R.id.w_kcal)); assertEquals("kcal left", v.t(R.id.w_kcal_label)); assertEquals("84 / 165 g", v.t(R.id.w_protein)); assertEquals("6,120 / 8,000", v.t(R.id.w_steps)); assertEquals("Push", v.t(R.id.w_workout))
        Glance.save(c, day().put("kcal", 2500).put("workoutDone", true).put("energyUnit", "kJ")); val w = widget(); assertEquals("1,255", w.t(R.id.w_kcal)); assertEquals("kJ over", w.t(R.id.w_kcal_label)); assertEquals("Push, done", w.t(R.id.w_workout))
        Texts.setLang(c, "fr"); assertEquals("kJ en trop", widget().t(R.id.w_kcal_label)); Texts.setLang(c, "en")
    }
    /** Draws the widget into build/shots, to look at. */
    private fun shot(name: String) { Glance.save(c, day()); val v = widget(); val d = c.resources.displayMetrics.density; val w = (250 * d).toInt(); val h = (160 * d).toInt(); v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY)); v.layout(0, 0, w, h); val b = android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888); v.draw(android.graphics.Canvas(b)); val f = java.io.File("build/shots/$name.png"); f.parentFile!!.mkdirs(); f.outputStream().use { b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) } }
    @org.robolectric.annotation.GraphicsMode(org.robolectric.annotation.GraphicsMode.Mode.NATIVE) @Config(sdk = [36], qualifiers = "en-xhdpi") @Test fun shotLight() = shot("widget")
    @org.robolectric.annotation.GraphicsMode(org.robolectric.annotation.GraphicsMode.Mode.NATIVE) @Config(sdk = [36], qualifiers = "fr-night-xhdpi") @Test fun shotDark() = shot("widget-dark")
    @Test fun yesterdayIsNotToday() {
        val d = LocalDate.of(2026, 12, 30); Glance.save(c, day("2026-12-29")); assertEquals(0, Glance.today(c, d, LocalTime.NOON)!!.optInt("kcal")); assertEquals(2200, Glance.today(c, d, LocalTime.NOON)!!.optInt("kcalTarget")); assertEquals(1240, Glance.today(c, d, LocalTime.of(1, 0))!!.optInt("kcal"))
    }
    @Test fun aCoachIsAnnouncedOnce() {
        val o = JSONObject().put("notices", JSONArray().put(JSONObject().put("id", "m1").put("type", "assigned").put("by", "Zoé").put("what", "Legs").put("url", "/routine/x"))); Glance.tell(c, o)
        assertEquals("Zoé sent you the workout Legs", shadowOf(nm).getNotification("m1".hashCode()).extras.getString("android.text")); nm.cancelAll(); Glance.tell(c, o); assertEquals(0, shadowOf(nm).size())
    }
    @Test fun arrivingAtTheGym() {
        val now = 1_000_000_000_000L; assertFalse(Arrival.arrived(c, "g1", now)); Arrival.set(c, true); Arrival.save(c, Arrival.Place("g1", "Gym", 48.85, 2.35)); Glance.save(c, day())
        assertTrue(Arrival.arrived(c, "g1", now)); assertEquals("Your workout: Push", shadowOf(nm).getNotification(4203).extras.getString("android.text")); assertFalse("said twice", Arrival.arrived(c, "g1", now + 3600000)); assertFalse(Arrival.arrived(c, "other", now + 9 * 3600000)); assertTrue(Arrival.arrived(c, "g1", now + 5 * 3600000))
        Glance.save(c, day().put("workoutDone", true)); assertFalse(Arrival.arrived(c, "g1", now + 20 * 3600000)); Arrival.set(c, false); assertTrue("switched off, the places are gone", Arrival.places(c).isEmpty())
    }
    @Test fun onlyRoutesOfTheAppAreOpened() { assertEquals("/routine/x1", PhonePlugin.clean("/routine/x1")); assertNull(PhonePlugin.clean("https://evil.test")); assertNull(PhonePlugin.clean("javascript:alert(1)")); assertNull(PhonePlugin.clean(null)) }
    @Test fun locationAndPlacesAreNeverHandedToThePage() { val src = java.io.File("src/main/java/app/openlife/PhonePlugin.kt").readText(); assertFalse(Regex("put\\([^)]*(latitude|longitude|\\.lat|\\.lon)").containsMatchIn(src)) }
}
