package app.openlife

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import org.json.JSONArray
import org.json.JSONObject
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import kotlin.reflect.KClass

/**
 * Turns Health Connect records into one JSON object per local day.
 * A value that was not measured, or not allowed, is left out: it is never sent as zero.
 */
class HealthReader(context: Context) {
    private val client = HealthConnectClient.getOrCreate(context)
    private val zone: ZoneId = ZoneId.systemDefault()

    companion object {
        val TYPES: Map<String, KClass<out Record>> = linkedMapOf(
            "steps" to StepsRecord::class,
            "distance" to DistanceRecord::class,
            "activeCalories" to ActiveCaloriesBurnedRecord::class,
            "totalCalories" to TotalCaloriesBurnedRecord::class,
            "sleep" to SleepSessionRecord::class,
            "heartRate" to HeartRateRecord::class,
            "restingHeartRate" to RestingHeartRateRecord::class,
            "hrv" to HeartRateVariabilityRmssdRecord::class,
            "weight" to WeightRecord::class,
            "exercise" to ExerciseSessionRecord::class,
        )
        const val BACKGROUND = "android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND"
        const val HISTORY = "android.permission.health.READ_HEALTH_DATA_HISTORY"
        val READ_PERMISSIONS: Set<String> = TYPES.values.map { HealthPermission.getReadPermission(it) }.toSet()
    }

    suspend fun granted(): Set<String> = client.permissionController.getGrantedPermissions()

    suspend fun grantedTypes(): List<String> {
        val g = granted()
        return TYPES.filter { HealthPermission.getReadPermission(it.value) in g }.keys.toList()
    }

    private suspend fun <T : Record> readAll(type: KClass<T>, from: Instant, to: Instant): List<T> {
        val out = mutableListOf<T>()
        var token: String? = null
        do {
            val page = client.readRecords(
                ReadRecordsRequest(type, TimeRangeFilter.between(from, to), pageToken = token)
            )
            out += page.records
            token = page.pageToken
        } while (!token.isNullOrEmpty())
        return out
    }

    suspend fun collect(from: LocalDate, to: LocalDate): JSONArray {
        val types = grantedTypes().toSet()
        val now = Instant.now()
        val days = sortedMapOf<LocalDate, JSONObject>()
        fun day(d: LocalDate) = days.getOrPut(d) { JSONObject().put("date", d.toString()) }
        fun list(d: LocalDate, key: String): JSONArray {
            val o = day(d)
            return o.optJSONArray(key) ?: JSONArray().also { o.put(key, it) }
        }

        val metrics = buildSet {
            if ("steps" in types) add(StepsRecord.COUNT_TOTAL)
            if ("distance" in types) add(DistanceRecord.DISTANCE_TOTAL)
            if ("activeCalories" in types) add(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL)
            if ("totalCalories" in types) add(TotalCaloriesBurnedRecord.ENERGY_TOTAL)
            if ("heartRate" in types) {
                add(HeartRateRecord.BPM_MIN); add(HeartRateRecord.BPM_AVG); add(HeartRateRecord.BPM_MAX)
            }
            if ("restingHeartRate" in types) add(RestingHeartRateRecord.BPM_AVG)
        }
        if (metrics.isNotEmpty()) {
            var d = from
            while (!d.isAfter(to)) {
                val start = d.atStartOfDay(zone).toInstant()
                val end = minOf(d.plusDays(1).atStartOfDay(zone).toInstant(), now)
                if (end.isAfter(start)) {
                    // aggregate() removes double counting between a watch and a phone.
                    val r = client.aggregate(AggregateRequest(metrics, TimeRangeFilter.between(start, end)))
                    r[StepsRecord.COUNT_TOTAL]?.let { day(d).put("steps", it) }
                    r[DistanceRecord.DISTANCE_TOTAL]?.let { day(d).put("distanceM", Math.round(it.inMeters)) }
                    r[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { day(d).put("activeKcal", Math.round(it.inKilocalories)) }
                    r[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.let { day(d).put("totalKcal", Math.round(it.inKilocalories)) }
                    r[HeartRateRecord.BPM_AVG]?.let { avg ->
                        day(d).put("heart", JSONObject().put("avg", avg)
                            .put("min", r[HeartRateRecord.BPM_MIN]).put("max", r[HeartRateRecord.BPM_MAX]))
                    }
                    r[RestingHeartRateRecord.BPM_AVG]?.let { day(d).put("restingHr", it) }
                }
                d = d.plusDays(1)
            }
        }

        val start = from.atStartOfDay(zone).toInstant()
        val end = minOf(to.plusDays(1).atStartOfDay(zone).toInstant(), now)

        if ("sleep" in types) {
            // A night belongs to the day it ends on, so look back one more day for its start.
            for (s in readAll(SleepSessionRecord::class, start.minus(Duration.ofHours(24)), end)) {
                val wake = s.endTime.atZone(zone).toLocalDate()
                if (wake.isBefore(from) || wake.isAfter(to)) continue
                list(wake, "sleep").put(sleepJson(s))
            }
        }
        if ("hrv" in types) {
            readAll(HeartRateVariabilityRmssdRecord::class, start, end)
                .groupBy { it.time.atZone(zone).toLocalDate() }
                .forEach { (d, l) -> day(d).put("hrvMs", Math.round(l.map { it.heartRateVariabilityMillis }.average())) }
        }
        if ("weight" in types) {
            for (w in readAll(WeightRecord::class, start, end)) {
                list(w.time.atZone(zone).toLocalDate(), "weights").put(
                    JSONObject().put("id", w.metadata.id).put("time", w.time.toString())
                        .put("kg", Math.round(w.weight.inKilograms * 100) / 100.0)
                        .put("source", w.metadata.dataOrigin.packageName))
            }
        }
        if ("exercise" in types) {
            for (e in readAll(ExerciseSessionRecord::class, start, end)) {
                list(e.startTime.atZone(zone).toLocalDate(), "activities").put(
                    JSONObject().put("id", e.metadata.id).put("start", e.startTime.toString()).put("end", e.endTime.toString())
                        .put("type", e.exerciseType).put("title", e.title ?: "")
                        .put("source", e.metadata.dataOrigin.packageName))
            }
        }
        return JSONArray(days.values.toList())
    }

    private fun sleepJson(s: SleepSessionRecord): JSONObject {
        val min = mutableMapOf<String, Long>()
        for (st in s.stages) {
            val k = when (st.stage) {
                SleepSessionRecord.STAGE_TYPE_DEEP -> "deep"
                SleepSessionRecord.STAGE_TYPE_REM -> "rem"
                SleepSessionRecord.STAGE_TYPE_LIGHT -> "light"
                SleepSessionRecord.STAGE_TYPE_SLEEPING -> "asleep"
                SleepSessionRecord.STAGE_TYPE_AWAKE,
                SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED,
                SleepSessionRecord.STAGE_TYPE_OUT_OF_BED -> "awake"
                else -> "unknown"
            }
            min[k] = (min[k] ?: 0) + Duration.between(st.startTime, st.endTime).seconds
        }
        val o = JSONObject().put("id", s.metadata.id).put("start", s.startTime.toString()).put("end", s.endTime.toString())
            .put("inBedMin", Duration.between(s.startTime, s.endTime).toMinutes())
            .put("source", s.metadata.dataOrigin.packageName)
        if (min.isNotEmpty()) {
            val stages = JSONObject()
            min.forEach { (k, v) -> stages.put(k, Math.round(v / 60.0)) }
            o.put("stages", stages)
            val asleep = listOf("deep", "rem", "light", "asleep").sumOf { min[it] ?: 0L }
            if (asleep > 0) o.put("asleepMin", Math.round(asleep / 60.0))
        }
        return o
    }
}
