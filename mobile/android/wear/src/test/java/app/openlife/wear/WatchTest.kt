package app.openlife.wear

import android.content.Context
import android.view.View
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import app.openlife.live.*

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "en-w192dp-h192dp-round-watch-hdpi")
class WatchTest {
    private val c: Context get() = ApplicationProvider.getApplicationContext()
    private val sent = mutableListOf<LiveEvent>()
    private fun step(k: String, rest: Int = 90) = Step(k, "Bench press", "8 × 60 kg", "1/3", rest, JSONObject().put("reps", 8))
    private fun state(vararg s: Step) = LiveState("w1", "Push", 0, 0, s.size, s.toList(), 0, 0)
    @Before fun link() { WatchStore.link = { object : Link { override fun send(e: LiveEvent) { sent += e } } } }
    @After fun clean() { c.getSharedPreferences("openlife-watch", Context.MODE_PRIVATE).edit().clear().commit(); Pulse.clear() }
    private fun tick() = WatchStore.act(c) { s -> s.current?.let { LiveEvent.done(s, it, System.currentTimeMillis(), Pulse.take()) } }

    @Test fun aSetTickedOutOfReachStaysUntilThePhoneHasIt() {
        WatchStore.receive(c, state(step("a"), step("b"), step("c"))); Pulse.add(120); Pulse.add(151); Pulse.add(133); tick(); tick()
        assertEquals(listOf("a", "b"), WatchStore.outbox(c).map { it.k }); assertEquals(151, sent[0].hr); assertEquals("the pulse starts again with each set", 0, sent[1].hr)
        // The phone does not know yet: what it sends must not bring the sets back.
        WatchStore.receive(c, state(step("a"), step("b"), step("c"))); assertEquals("c", WatchStore.state(c)!!.current!!.k)
        sent.clear(); WatchStore.resend(c); assertEquals(2, sent.size); WatchStore.arrived(c, sent[0].id); WatchStore.arrived(c, sent[0].id); assertEquals(listOf("b"), WatchStore.outbox(c).map { it.k })
        // The workout ends on the phone meanwhile: the set still waits its turn.
        WatchStore.receive(c, null); assertNull(WatchStore.state(c)); assertEquals(1, WatchStore.outbox(c).size); sent.clear(); WatchStore.resend(c); assertEquals("b", sent.single().k)
    }
    @Test fun aHoldIsTimedHere() {
        val plank = Step("p", "Plank", "60 s", "1/3", 60, JSONObject().put("type", "work").put("sec", 60)); assertEquals(60, plank.hold); assertEquals(0, step("a").hold)
        WatchStore.receive(c, state(plank, step("b"))); WatchStore.startHold(c, 1000); assertEquals(WatchStore.Hold("p", 6000, 60), WatchStore.hold(c))
        // Let go while getting ready: nothing is filed, and it can start again.
        assertFalse(WatchStore.endHold(c, 4000)); assertNull(WatchStore.hold(c)); assertTrue(sent.isEmpty()); WatchStore.startHold(c, 1000)
        assertTrue(WatchStore.endHold(c, 48000)); assertEquals(42, sent.single().sec); assertEquals("b", WatchStore.state(c)!!.current!!.k); assertFalse(WatchStore.endHold(c, 49000))
        // Held to the end, even when the watch wakes up late: the time asked for, no more.
        WatchStore.receive(c, null); WatchStore.receive(c, state(plank, step("b")).copy(id = "w2")); WatchStore.startHold(c, 0); WatchStore.endHold(c, 90000); assertEquals(60, sent.last().sec)
        // Ticked on the phone meanwhile: the clock stops.
        WatchStore.receive(c, state(plank, step("b")).copy(id = "w3")); WatchStore.startHold(c, 0); WatchStore.receive(c, state(step("b")).copy(id = "w3")); assertNull(WatchStore.hold(c))
    }
    @Test fun theRestEndsOnce() { WatchStore.receive(c, state(step("a"), step("b"))); tick(); val end = WatchStore.state(c)!!.restEnd; assertTrue(end > 0); assertFalse(WatchStore.restOver(c, end - 1)); assertTrue(WatchStore.restOver(c, end)); assertFalse(WatchStore.restOver(c, end)); assertFalse(WatchStore.restOver(c, 0)) }
    @Test fun theScreen() {
        val a = Robolectric.buildActivity(WorkoutActivity::class.java).setup().get(); a.draw(); assertEquals("Start a workout on your phone", a.title.text.toString()); assertEquals(View.GONE, a.done.visibility)
        WatchStore.receive(c, state(step("a"), step("b"))); a.draw(); assertEquals("Bench press", a.title.text.toString()); assertEquals("1/3 · 8 × 60 kg", a.set.text.toString()); assertEquals(View.GONE, a.big.visibility)
        a.done.performClick(); a.draw(); assertEquals(View.VISIBLE, a.big.visibility); assertTrue(a.big.text.toString().matches(Regex("1:(30|29)"))); a.add.performClick(); a.draw(); assertTrue(a.big.text.toString().matches(Regex("1:4[45]"))); a.skip.performClick(); a.draw(); assertEquals(View.GONE, a.big.visibility)
        a.done.performClick(); a.draw(); assertEquals("All sets done", a.title.text.toString()); assertEquals(listOf("done", "add", "skip", "done"), sent.map { it.type })
    }
    /** Draws the screens into build/shots, to look at. */
    @org.robolectric.annotation.GraphicsMode(org.robolectric.annotation.GraphicsMode.Mode.NATIVE)
    @Test fun shots() {
        fun shot(name: String, a: WorkoutActivity) { a.draw(); val v = a.window.decorView; val w = a.resources.displayMetrics.widthPixels; v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY)); v.layout(0, 0, w, w); val b = android.graphics.Bitmap.createBitmap(w, w, android.graphics.Bitmap.Config.ARGB_8888); v.draw(android.graphics.Canvas(b)); val f = java.io.File("build/shots/$name.png"); f.parentFile!!.mkdirs(); f.outputStream().use { b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) } 
            for (x in listOf(a.done, a.skip, a.add)) if (x.isShown) { val r = android.graphics.Rect(); x.getHitRect(r); assertTrue("$name: ${x.text} is large enough", r.height() >= 48 * a.resources.displayMetrics.density - 1); assertTrue("$name: ${x.text} is on the screen", IntArray(2).also { l -> x.getLocationInWindow(l) }[1] + r.height() <= w) } }
        val a = Robolectric.buildActivity(WorkoutActivity::class.java).setup().get(); shot("none", a)
        WatchStore.receive(c, state(step("a").copy(title = "Développé couché aux haltères"), step("b").copy(title = "Élévations latérales"), step("c")).copy(done = 5, total = 16)); shot("set", a); assertEquals("Then Élévations latérales", a.next.text.toString()); org.robolectric.Shadows.shadowOf(c.packageManager).setSystemFeature(android.content.pm.PackageManager.FEATURE_SENSOR_HEART_RATE, true); shot("barred", a); Pulse.add(132); shot("pulse", a); a.done.performClick(); shot("rest", a); a.skip.performClick(); a.done.performClick(); a.skip.performClick(); a.done.performClick(); shot("end", a)
        val plank = Step("p", "Gainage planche", "60 s", "1/3", 60, JSONObject().put("sec", 60)); WatchStore.receive(c, state(plank, step("b")).copy(id = "w9", done = 2, total = 9)); shot("hold-start", a); assertEquals("Start", a.done.text.toString())
        a.done.performClick(); shot("hold-ready", a); assertEquals("Get ready", a.title.text.toString()); WatchStore.endHold(c, 0); WatchStore.startHold(c, System.currentTimeMillis() - 22000); shot("hold", a); assertTrue(a.big.text.toString().startsWith("0:4"))
    }
    @Test fun aHeartThatMayNotBeReadSaysSo() {
        val app = org.robolectric.Shadows.shadowOf(c as android.app.Application); org.robolectric.Shadows.shadowOf(c.packageManager).setSystemFeature(android.content.pm.PackageManager.FEATURE_SENSOR_HEART_RATE, true)
        app.denyPermissions(WorkoutService.HEART); WatchStore.receive(c, state(step("a"), step("b")))
        val a = Robolectric.buildActivity(WorkoutActivity::class.java).setup().get(); a.draw(); assertEquals("Allow ♥\uFE0E", a.pulse.text.toString()); assertTrue(a.pulse.isClickable); a.pulse.performClick()
        app.grantPermissions(WorkoutService.HEART); a.draw(); assertEquals("♥\uFE0E –", a.pulse.text.toString()); assertFalse(a.pulse.isClickable); Pulse.add(92); a.draw(); assertEquals("♥\uFE0E 92", a.pulse.text.toString())
    }
    @Test fun theHeartIsShownWhileItIsFresh() { Pulse.add(120, 1000); assertEquals(120, Pulse.current(5000)); assertEquals(0, Pulse.current(60000)) }
}
