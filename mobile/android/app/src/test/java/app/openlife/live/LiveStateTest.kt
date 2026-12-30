package app.openlife.live

import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class LiveStateTest {
    private fun step(k: String, rest: Int) = Step(k, "t", "s", "1/1", rest, JSONObject())
    private val s = LiveState("w", "Push", 0, 1, 4, listOf(step("a", 60), step("b", 0), step("c", 0)), 0, 0)
    @Test fun finishing() {
        val x = s.finish("a", 1000); assertEquals(listOf("b", "c"), x.steps.map { it.k }); assertEquals(61000, x.restEnd); assertEquals(2, x.done)
        assertEquals("a superset partner has no rest before it", 0, x.finish("b", 2000).restEnd); assertEquals("nor has the last set", 0, s.copy(steps = listOf(step("a", 60))).finish("a", 1000).restEnd); assertSame(s, s.finish("zz", 1))
    }
    @Test fun restCanGrowOrStop() { val x = s.finish("a", 1000); assertEquals(76000, x.add(15, 2000).restEnd); assertEquals("not once it is over", 61000, x.add(15, 70000).restEnd); assertEquals(0, x.skip().restEnd) }
    @Test fun anotherWorkoutIsLeftAlone() = assertSame(s, s.after(LiveEvent("e", "other", "done", 1, "a")))
    @Test fun roundTrip() { assertEquals(s.toJson().toString(), LiveState.parse(s.toJson().toString())!!.toJson().toString()); assertNull(LiveState.parse("{")); assertNull(LiveState.parse(null)); val e = LiveEvent("e", "w", "done", 5, "a", "t", JSONObject().put("kg", 60), hr = 120); assertEquals(e.toJson().toString(), LiveEvent.parse(e.toJson().toString())!!.toJson().toString()); assertEquals("1:05", countdown(64100)); assertEquals("0:00", countdown(-5)) }
}
