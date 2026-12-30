package app.openlife

import android.app.Notification
import android.app.NotificationManager
import android.widget.FrameLayout
import android.widget.TextView
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import app.openlife.live.LiveState
import app.openlife.live.Step
import java.time.LocalDate

/** On a real Android: the notification is really posted, its buttons really pressed, its alarm really rings. scripts/emulator.sh runs it. */
@RunWith(AndroidJUnit4::class)
class PhoneOnDeviceTest {
    private val c = InstrumentationRegistry.getInstrumentation().targetContext
    private val nm = c.getSystemService(NotificationManager::class.java)
    private fun step(k: String, rest: Int) = Step(k, "Bench press", "8 × 60 kg", "1/3", rest, JSONObject().put("reps", 8))
    private fun shown(id: Int) = nm.activeNotifications.firstOrNull { it.id == id }?.notification
    private fun wait(what: String, ms: Long = 5000, f: () -> Boolean) { val end = System.currentTimeMillis() + ms; while (System.currentTimeMillis() < end) { if (f()) return; Thread.sleep(100) }; fail("timed out: $what") }
    @Before fun ready() { assertTrue("notifications must be allowed (adb install -g)", LiveNotification.allowed(c)); Texts.setLang(c, "en"); LiveStore.visible = false }
    @After fun clean() { LiveStore.forget(c); nm.cancelAll() }

    @Test fun tickRestAlarmAndEnd() {
        LiveStore.set(c, LiveState("w", "Push", System.currentTimeMillis(), 0, 3, listOf(step("0:0:a", 4), step("0:1:a", 60), step("0:2:a", 0)), 0, 0))
        wait("notification") { shown(LiveNotification.ID) != null }
        assertEquals(Notification.VISIBILITY_PUBLIC, shown(LiveNotification.ID)!!.visibility)
        shown(LiveNotification.ID)!!.actions[0].actionIntent.send()
        wait("set ticked") { LiveStore.state(c)?.current?.k == "0:1:a" }; wait("buttons of a rest") { shown(LiveNotification.ID)?.actions?.size == 3 }
        wait("the rest rings", 15000) { shown(LiveNotification.REST_ID) != null }; assertEquals(0, LiveStore.state(c)!!.restEnd); assertEquals(1, LiveStore.events(c).size)
        shown(LiveNotification.ID)!!.actions[0].actionIntent.send(); wait("next rest") { (LiveStore.state(c)?.restEnd ?: 0) > 0 && shown(LiveNotification.ID)?.actions?.size == 3 }
        val end = LiveStore.state(c)!!.restEnd; shown(LiveNotification.ID)!!.actions[2].actionIntent.send(); wait("+15 s") { LiveStore.state(c)!!.restEnd == end + 15000 }
        shown(LiveNotification.ID)!!.actions[1].actionIntent.send(); wait("skip") { LiveStore.state(c)!!.restEnd == 0L }
        LiveStore.clear(c); wait("gone") { shown(LiveNotification.ID) == null }
    }
    @Test fun widgetIsDrawn() {
        Glance.save(c, JSONObject().put("date", LocalDate.now().toString()).put("kcal", 1240).put("kcalTarget", 2200).put("protein", 84).put("proteinTarget", 165).put("steps", 6120).put("stepsTarget", 8000).put("workout", "Push"))
        InstrumentationRegistry.getInstrumentation().runOnMainSync { val v = GlanceWidget.views(c).apply(c, FrameLayout(c)); assertEquals("960", v.findViewById<TextView>(R.id.w_kcal).text.toString()); assertEquals("Push", v.findViewById<TextView>(R.id.w_workout).text.toString()) }
    }
    @Test fun arrivalSpeaksOnlyWhenSwitchedOn() {
        assertFalse(Arrival.arrived(c, "g")); Arrival.set(c, true); Arrival.save(c, Arrival.Place("g", "Gym", 48.85, 2.35)); assertTrue(Arrival.arrived(c, "g")); wait("notification") { shown(4203) != null }
        Arrival.set(c, false); assertTrue(Arrival.places(c).isEmpty())
    }
}
