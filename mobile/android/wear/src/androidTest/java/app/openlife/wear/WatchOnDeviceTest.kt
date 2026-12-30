package app.openlife.wear

import android.content.Context
import android.view.View
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import app.openlife.live.*

/** On a real watch or its emulator: the screen, the rest that ends by itself, and the outbox without a phone. scripts/weartest.sh runs it. */
@RunWith(AndroidJUnit4::class)
class WatchOnDeviceTest {
    private val c: Context = InstrumentationRegistry.getInstrumentation().targetContext
    private fun step(k: String, rest: Int) = Step(k, "Bench press", "8 × 60 kg", "1/3", rest, JSONObject().put("reps", 8))
    private fun wait(what: String, ms: Long = 5000, f: () -> Boolean) { val end = System.currentTimeMillis() + ms; while (System.currentTimeMillis() < end) { if (f()) return; Thread.sleep(100) }; fail("timed out: $what") }
    @Before @After fun clean() { c.getSharedPreferences("openlife-watch", Context.MODE_PRIVATE).edit().clear().commit() }

    @Test fun aSetARestAndTheOutbox() {
        ActivityScenario.launch(WorkoutActivity::class.java).use { s ->
            // On opening, the watch asks the phone what is going on. Here there is none, and that answer clears the workout: let it come first.
            val live = LiveState("w", "Push", 0, 0, 2, listOf(step("0:0:a", 4), step("0:1:a", 0)), 0, 0); Thread.sleep(3000)
            // -e look 60 leaves the workout on the screen that long, to try it by hand.
            repeat(InstrumentationRegistry.getArguments().getString("look")?.toInt() ?: 0) { if (WatchStore.state(c) == null) WatchStore.receive(c, live); Thread.sleep(1000) }
            WatchStore.receive(c, live)
            s.onActivity { a -> a.draw(); assertEquals("Bench press", a.title.text.toString()); val r = android.graphics.Rect(); assertTrue(a.done.getGlobalVisibleRect(r)); assertTrue("large enough to hit", r.height() >= 48 * a.resources.displayMetrics.density - 1); a.done.performClick(); a.draw(); assertEquals(View.VISIBLE, a.big.visibility) }
            wait("the rest ends", 10000) { WatchStore.state(c)?.restEnd == 0L }
        }
        val e = WatchStore.outbox(c).single(); assertEquals("0:0:a", e.k); WatchStore.arrived(c, e.id); assertTrue(WatchStore.outbox(c).isEmpty())
    }
}
