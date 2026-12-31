package app.openlife

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.*
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.units.Mass
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import java.time.*

/** Runs on a real Health Connect. Permissions are granted by scripts/emulator.sh. */
@RunWith(AndroidJUnit4::class)
class HealthReaderTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext
    private val zone: ZoneId = ZoneId.systemDefault()
    private val day: LocalDate = LocalDate.now().minusDays(1)
    private fun at(d: LocalDate, h: Int, m: Int) = d.atTime(h, m).atZone(zone).toInstant()
    private fun off(t: Instant) = zone.rules.getOffset(t)

    @Test fun readsWhatOtherAppsWrote() = runBlocking {
        val c = HealthConnectClient.getOrCreate(context)
        val s = at(day.minusDays(1), 23, 21); val e = at(day, 7, 57)
        fun st(a: Long, b: Long, k: Int) = SleepSessionRecord.Stage(s.plusSeconds(a * 60), s.plusSeconds(b * 60), k)
        fun id(x: String) = Metadata.manualEntry(clientRecordId = x)
        listOf<Record>(
            SleepSessionRecord(startTime = s, startZoneOffset = off(s), endTime = e, endZoneOffset = off(e), metadata = id("t-sleep"), stages = listOf(
                st(0, 18, SleepSessionRecord.STAGE_TYPE_AWAKE), st(18, 122, SleepSessionRecord.STAGE_TYPE_DEEP), st(122, 251, SleepSessionRecord.STAGE_TYPE_REM), st(251, 487, SleepSessionRecord.STAGE_TYPE_LIGHT), st(487, 516, SleepSessionRecord.STAGE_TYPE_AWAKE))),
            StepsRecord(startTime = at(day, 12, 0), startZoneOffset = off(e), endTime = at(day, 13, 0), endZoneOffset = off(e), count = 7345, metadata = id("t-steps")),
            ActiveCaloriesBurnedRecord(startTime = at(day, 12, 0), startZoneOffset = off(e), endTime = at(day, 13, 0), endZoneOffset = off(e), energy = Energy.kilocalories(312.0), metadata = id("t-kcal")),
            HeartRateRecord(startTime = at(day, 12, 0), startZoneOffset = off(e), endTime = at(day, 12, 10), endZoneOffset = off(e), samples = listOf(58L, 120L, 152L).mapIndexed { i, b -> HeartRateRecord.Sample(at(day, 12, i * 3), b) }, metadata = id("t-hr")),
            BodyFatRecord(time = at(day, 7, 58), zoneOffset = off(e), percentage = androidx.health.connect.client.units.Percentage(21.34), metadata = id("t-fat")),
            RestingHeartRateRecord(time = at(day, 8, 0), zoneOffset = off(e), beatsPerMinute = 57, metadata = id("t-rhr")),
        ).forEach { try { c.insertRecords(listOf(it)) } catch (x: Exception) { throw AssertionError("${it::class.simpleName}: ${x.message}") } }
        val r = HealthReader(context)
        assertTrue(r.grantedTypes().containsAll(listOf("steps", "sleep", "heartRate", "weight", "bodyFat")))
        val out = r.collect(day, day)
        assertEquals(1, out.length())
        val d = out.getJSONObject(0)
        assertEquals(day.toString(), d.getString("date"))
        assertEquals(7345, d.getInt("steps"))
        assertEquals(312, d.getInt("activeKcal"))
        assertEquals(57, d.getInt("restingHr"))
        assertEquals(58, d.getJSONObject("heart").getInt("min")); assertEquals(152, d.getJSONObject("heart").getInt("max"))
        val n = d.getJSONArray("sleep").getJSONObject(0)
        assertEquals(469, n.getInt("asleepMin")); assertEquals(104, n.getJSONObject("stages").getInt("deep")); assertEquals(47, n.getJSONObject("stages").getInt("awake")); assertEquals(516, n.getInt("inBedMin"))
        // Written by this very app, so it does not come back; the same records seen as another app's do.
        assertFalse(d.has("fats"))
        val f = HealthReader(context, "somebody.else").collect(day, day).getJSONObject(0).getJSONArray("fats").getJSONObject(0)
        assertEquals(21.3, f.getDouble("pct"), 0.001); assertEquals(at(day, 7, 58).toString(), f.getString("time")); assertEquals(context.packageName, f.getString("source"))
        assertEquals(3, r.heart(at(day, 12, 0), at(day, 12, 30)).length())
    }

    /** Samsung Health keeps one record of steps from midnight to midnight: today's must be read whole, whatever the time. */
    @Test fun todayIsNotCutShort() = runBlocking {
        val c = HealthConnectClient.getOrCreate(context); val today = LocalDate.now(); val s = at(today, 0, 0); val e = at(today, 23, 59)
        c.insertRecords(listOf(StepsRecord(startTime = s, startZoneOffset = off(s), endTime = e, endZoneOffset = off(e), count = 7428, metadata = Metadata.manualEntry(clientRecordId = "t-today"))))
        val r = HealthReader(context); val d = r.collect(today, today).getJSONObject(0)
        assertEquals(7428, d.getInt("steps"))
    }

    /**
     * A watch's app with one record for the day, and a phone with one per walk: the day is the larger of the two, not their sum.
     * The other source needs another app: build this one under another id, and run only this test in it with `-e other 1` first.
     */
    @Test fun twoSourcesAreNotAddedUp() = runBlocking {
        val c = HealthConnectClient.getOrCreate(context); val d = LocalDate.now().minusDays(3)
        fun steps(a: Instant, b: Instant, n: Long, k: String) = StepsRecord(startTime = a, startZoneOffset = off(a), endTime = b, endZoneOffset = off(b), count = n, metadata = Metadata.manualEntry(clientRecordId = k))
        if (InstrumentationRegistry.getArguments().getString("other") != null) { c.insertRecords(listOf(steps(at(d, 0, 0), at(d, 23, 59), 7428, "t-watch"))); return@runBlocking }
        c.insertRecords((0..3).map { steps(at(d, 9 + 3 * it, 0), at(d, 9 + 3 * it, 20), 1175, "t-walk$it") })
        val f = androidx.health.connect.client.time.TimeRangeFilter.between(at(d, 0, 0), at(d.plusDays(1), 0, 0))
        val from = c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(StepsRecord::class, f)).records.map { it.metadata.dataOrigin.packageName }.toSet()
        val all = c.aggregate(androidx.health.connect.client.request.AggregateRequest(setOf(StepsRecord.COUNT_TOTAL), f))
        android.util.Log.i("openlife-test", "sources $from, together ${all[StepsRecord.COUNT_TOTAL]} from ${all.dataOrigins.map { it.packageName }}")
        assertEquals(if (from.size > 1) 7428 else 4700, HealthReader(context).collect(d, d).getJSONObject(0).getInt("steps"))
    }

    @Test fun writesOnceAndNeverReadsItselfBack() = runBlocking {
        val r = HealthReader(context); val t = at(day, 9, 0)
        val w = JSONArray().put(JSONObject().put("id", "a").put("version", 1).put("start", t.toString()).put("end", t.plusSeconds(3600).toString()).put("title", "Pull").put("notes", "x"))
        val k = JSONArray().put(JSONObject().put("id", "b").put("version", 1).put("time", t.toString()).put("kg", 90.6))
        assertEquals(2, r.write(w, k)); r.write(w, k)
        val c = HealthConnectClient.getOrCreate(context)
        val f = androidx.health.connect.client.time.TimeRangeFilter.between(t.minusSeconds(60), t.plusSeconds(4000))
        assertEquals(1, c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(ExerciseSessionRecord::class, f)).records.size)
        assertEquals(1, c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(WeightRecord::class, f)).records.size)
        val d = r.collect(day, day).optJSONObject(0)
        assertTrue(d == null || !d.has("weights")); assertTrue(d == null || !d.has("activities"))
    }

    @Test fun mealsAndWaterAreSentOnceFollowEditsAndDeletionsAndStayThere() = runBlocking {
        val r = HealthReader(context); val t = at(day, 12, 30); val c = HealthConnectClient.getOrCreate(context)
        val f = androidx.health.connect.client.time.TimeRangeFilter.between(t.minusSeconds(60), t.plusSeconds(600))
        assertTrue("grant WRITE_NUTRITION and WRITE_HYDRATION", r.granted().containsAll(listOf(HealthReader.WRITE_MEALS, HealthReader.WRITE_WATER)))
        fun meal(v: Long, kcal: Double) = JSONArray().put(JSONObject().put("id", "meal-t").put("version", v).put("start", t.toString()).put("end", t.plusSeconds(60).toString()).put("name", "Lentils").put("meal", "lunch").put("nutrients", JSONObject().put("energy", kcal).put("protein", 18).put("salt", 1).put("ironMg", 4.9).put("vitB12Ug", 0.5)))
        fun water(v: Long, ml: Int) = JSONArray().put(JSONObject().put("id", "water-t").put("version", v).put("start", t.toString()).put("end", t.plusSeconds(60).toString()).put("ml", ml))
        val none = emptyList<String>(); val v = System.currentTimeMillis(); val before = r.collect(day, day).toString()
        assertEquals(2, r.writeFood(meal(v, 230.0), water(v, 250), none, none)); r.writeFood(meal(v, 230.0), water(v, 250), none, none); r.writeFood(meal(v + 1, 300.0), water(v + 1, 330), none, none)
        // Reading back what an app wrote itself needs no permission to read, as long as it asks for nothing else.
        val own = setOf(androidx.health.connect.client.records.metadata.DataOrigin(context.packageName))
        fun mine(l: List<Record>, id: String) = l.filter { it.metadata.clientRecordId == id }
        val meals = mine(c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(NutritionRecord::class, f, own)).records, "ol-m-meal-t"); val drinks = mine(c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(HydrationRecord::class, f, own)).records, "ol-h-water-t")
        assertEquals(1, meals.size); assertEquals(1, drinks.size)
        val m = meals[0] as NutritionRecord; assertEquals(300.0, m.energy!!.inKilocalories, 0.01); assertEquals(0.4, m.sodium!!.inGrams, 0.001); assertEquals(4.9, m.iron!!.inMilligrams, 0.001); assertEquals(MealType.MEAL_TYPE_LUNCH, m.mealType); assertEquals("Lentils", m.name); assertNull(m.calcium)
        assertEquals(330.0, (drinks[0] as HydrationRecord).volume.inMilliliters, 0.01)
        assertEquals("nothing of ours comes back", before, r.collect(day, day).toString())
        r.writeFood(JSONArray(), JSONArray(), listOf("meal-t", "never-sent"), listOf("water-t"))
        assertTrue(mine(c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(NutritionRecord::class, f, own)).records, "ol-m-meal-t").isEmpty()); assertTrue(mine(c.readRecords(androidx.health.connect.client.request.ReadRecordsRequest(HydrationRecord::class, f, own)).records, "ol-h-water-t").isEmpty())
    }
}
