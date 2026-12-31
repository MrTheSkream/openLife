package app.openlife

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import app.openlife.live.*
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "en")
class StrapTest {
    private val c: Context get() = ApplicationProvider.getApplicationContext()
    private fun bytes(vararg b: Int) = ByteArray(b.size) { b[it].toByte() }
    @After fun clean() { Strap.forget(c); LiveStore.forget(c) }

    @Test fun readsWhatStrapsSend() {
        assertEquals(72, Strap.parse(bytes(0x00, 72)))
        assertEquals(200, Strap.parse(bytes(0x10, 200, 0x34, 0x03)))
        assertEquals(148, Strap.parse(bytes(0x01, 148, 0)))
        assertEquals(131, Strap.parse(bytes(0x06, 131)))
        // Not on the skin, cut short, or a number no heart makes.
        assertNull(Strap.parse(bytes(0x04, 80))); assertNull(Strap.parse(bytes(0x01, 148))); assertNull(Strap.parse(bytes(0x00))); assertNull(Strap.parse(bytes(0x00, 0)))
    }
    @Test fun aSetGetsItsHighestPulse() {
        val t = System.currentTimeMillis()
        Strap.beat(170, t - 60000); Strap.beat(128, t - 30000); Strap.beat(141, t - 5000); Strap.beat(133, t)
        assertEquals(141, Strap.peak(t)); assertEquals(133, Strap.now(t)); assertNull(Strap.now(t + 9000)); assertNull(Strap.peak(t + 120000))
        val s = LiveState("w", "Push", t, 0, 2, listOf(Step("0:0:a", "Bench", "", "1/2", 60, JSONObject()), Step("0:1:a", "Bench", "", "2/2", 60, JSONObject())), 0, 0)
        LiveStore.set(c, s); LiveStore.act(c, LiveEvent.done(s, s.steps[0], t)); LiveStore.act(c, LiveEvent.done(s, s.steps[1], t + 1, 155))
        assertEquals(listOf(141, 155), LiveStore.events(c).map { it.hr })
    }
    @Test fun oneStrapIsKeptAndForgotten() {
        assertNull(Strap.saved(c)); Strap.save(c, Strap.Found("AA:BB:CC:DD:EE:FF", "HR belt")); assertEquals("HR belt", Strap.saved(c)?.name)
        // Without the permission nothing starts, and nothing breaks.
        assertFalse(Strap.connect(c)); StrapService.follow(c, true); assertFalse(StrapService.running)
        Strap.forget(c); assertNull(Strap.saved(c))
    }
}
