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
            RestingHeartRateRecord(time = at(day, 8, 0), zoneOffset = off(e), beatsPerMinute = 57, metadata = id("t-rhr")),
        ).forEach { try { c.insertRecords(listOf(it)) } catch (x: Exception) { throw AssertionError("${it::class.simpleName}: ${x.message}") } }
        val r = HealthReader(context)
        assertTrue(r.grantedTypes().containsAll(listOf("steps", "sleep", "heartRate", "weight")))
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
        assertEquals(3, r.heart(at(day, 12, 0), at(day, 12, 30)).length())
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
}
