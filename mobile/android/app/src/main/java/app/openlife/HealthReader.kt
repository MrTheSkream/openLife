package app.openlife

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.BodyFatRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.HydrationRecord
import androidx.health.connect.client.records.NutritionRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.health.connect.client.units.Mass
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
class HealthReader(context: Context, /** Records of this app are its own writings and never come back. */ private val self: String = context.packageName) {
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
            "bodyFat" to BodyFatRecord::class,
            "exercise" to ExerciseSessionRecord::class,
        )
        const val BACKGROUND = "android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND"
        const val HISTORY = "android.permission.health.READ_HEALTH_DATA_HISTORY"
        val WRITE_PERMISSIONS = setOf(HealthPermission.getWritePermission(ExerciseSessionRecord::class), HealthPermission.getWritePermission(WeightRecord::class))
        val WRITE_MEALS = HealthPermission.getWritePermission(NutritionRecord::class)
        val WRITE_WATER = HealthPermission.getWritePermission(HydrationRecord::class)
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
            if ("heartRate" in types) {
                add(HeartRateRecord.BPM_MIN); add(HeartRateRecord.BPM_AVG); add(HeartRateRecord.BPM_MAX)
            }
            if ("restingHeartRate" in types) add(RestingHeartRateRecord.BPM_AVG)
        }
        val counted = metrics.intersect(setOf(StepsRecord.COUNT_TOTAL, DistanceRecord.DISTANCE_TOTAL, ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL))
        if (metrics.isNotEmpty() || "totalCalories" in types) {
            var d = from
            while (!d.isAfter(to)) {
                val start = d.atStartOfDay(zone).toInstant()
                // Until midnight, even today: some apps keep one record for the whole day, and stopping now would only take a share of it.
                val end = d.plusDays(1).atStartOfDay(zone).toInstant()
                if (now.isAfter(start) && metrics.isNotEmpty()) {
                    val range = TimeRangeFilter.between(start, end)
                    val r = client.aggregate(AggregateRequest(metrics, range))
                    // The phone counts steps by itself as soon as an app may read them, beside the watch's app. Their
                    // records do not line up, so together they count the same walk twice: keep the source that saw the most.
                    val each = if (r.dataOrigins.size > 1 && counted.isNotEmpty()) r.dataOrigins.map { client.aggregate(AggregateRequest(counted, range, setOf(it))) } else emptyList()
                    (each.mapNotNull { it[StepsRecord.COUNT_TOTAL] }.maxOrNull() ?: r[StepsRecord.COUNT_TOTAL])?.let { day(d).put("steps", it) }
                    (each.mapNotNull { it[DistanceRecord.DISTANCE_TOTAL]?.inMeters }.maxOrNull() ?: r[DistanceRecord.DISTANCE_TOTAL]?.inMeters)?.let { day(d).put("distanceM", Math.round(it)) }
                    (each.mapNotNull { it[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories }.maxOrNull() ?: r[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories)?.let { day(d).put("activeKcal", Math.round(it)) }
                    r[HeartRateRecord.BPM_AVG]?.let { avg ->
                        day(d).put("heart", JSONObject().put("avg", avg)
                            .put("min", r[HeartRateRecord.BPM_MIN]).put("max", r[HeartRateRecord.BPM_MAX]))
                    }
                    r[RestingHeartRateRecord.BPM_AVG]?.let { day(d).put("restingHr", it) }
                }
                // The total holds an estimate of what the body burns at rest: this one stops now.
                if (now.isAfter(start) && "totalCalories" in types)
                    client.aggregate(AggregateRequest(setOf(TotalCaloriesBurnedRecord.ENERGY_TOTAL), TimeRangeFilter.between(start, minOf(end, now))))[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.let { day(d).put("totalKcal", Math.round(it.inKilocalories)) }
                d = d.plusDays(1)
            }
            // Totals only count apps on Health Connect's priority list. When a day has records but no
            // total, use the single source that measured the most, so two devices are never added up.
            if ("steps" in types) fill(from, to, now, days, "steps", StepsRecord::class, { it.startTime }) { it.count.toDouble() }
            if ("distance" in types) fill(from, to, now, days, "distanceM", DistanceRecord::class, { it.startTime }) { it.distance.inMeters }
            if ("activeCalories" in types) fill(from, to, now, days, "activeKcal", ActiveCaloriesBurnedRecord::class, { it.startTime }) { it.energy.inKilocalories }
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
                // Our own weigh-ins must not come back as new ones.
                if (w.metadata.dataOrigin.packageName == self) continue
                list(w.time.atZone(zone).toLocalDate(), "weights").put(
                    JSONObject().put("id", w.metadata.id).put("time", w.time.toString())
                        .put("kg", Math.round(w.weight.inKilograms * 100) / 100.0)
                        .put("source", w.metadata.dataOrigin.packageName))
            }
        }
        if ("bodyFat" in types) {
            for (f in readAll(BodyFatRecord::class, start, end)) {
                if (f.metadata.dataOrigin.packageName == self) continue
                list(f.time.atZone(zone).toLocalDate(), "fats").put(
                    JSONObject().put("id", f.metadata.id).put("time", f.time.toString())
                        .put("pct", Math.round(f.percentage.value * 10) / 10.0)
                        .put("source", f.metadata.dataOrigin.packageName))
            }
        }
        if ("exercise" in types) {
            for (e in readAll(ExerciseSessionRecord::class, start, end)) {
                if (e.metadata.dataOrigin.packageName == self) continue
                list(e.startTime.atZone(zone).toLocalDate(), "activities").put(
                    measured(e, types).put("id", e.metadata.id).put("start", e.startTime.toString()).put("end", e.endTime.toString())
                        .put("type", e.exerciseType).put("title", e.title ?: "")
                        .put("source", e.metadata.dataOrigin.packageName))
            }
        }
        // Total calories come with a resting estimate even on days nobody recorded: those say nothing.
        return JSONArray(days.values.filter { d -> d.keys().asSequence().any { it != "date" && it != "totalKcal" } })
    }

    /** What the app that recorded an outing also measured during it: distance, calories and pulse. */
    private suspend fun measured(e: ExerciseSessionRecord, types: Collection<String>): JSONObject {
        val o = JSONObject(); val origin = setOf(e.metadata.dataOrigin)
        if ("distance" in types) during(e, DistanceRecord::class, { it.startTime to it.endTime }) { it.distance.inMeters }?.let { o.put("distanceM", Math.round(it)) }
        val burned = (if ("activeCalories" in types) during(e, ActiveCaloriesBurnedRecord::class, { it.startTime to it.endTime }) { it.energy.inKilocalories } else null)
            ?: if ("totalCalories" in types) during(e, TotalCaloriesBurnedRecord::class, { it.startTime to it.endTime }) { it.energy.inKilocalories } else null
        burned?.let { o.put("kcal", Math.round(it)) }
        if ("heartRate" in types && e.endTime.isAfter(e.startTime)) {
            val r = client.aggregate(AggregateRequest(setOf(HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MAX), TimeRangeFilter.between(e.startTime, e.endTime), origin))
            r[HeartRateRecord.BPM_AVG]?.takeIf { it in 15..260 }?.let { o.put("hrAvg", it) }
            r[HeartRateRecord.BPM_MAX]?.takeIf { it in 15..260 }?.let { o.put("hrMax", it) }
        }
        return o
    }

    /**
     * Sum of one kind of record within an outing, from the app that recorded it. A block for the whole day says nothing
     * about one hour, and hours covered twice (the whole outing, then minute by minute) count once.
     */
    private suspend fun <T : Record> during(e: ExerciseSessionRecord, type: KClass<T>, span: (T) -> Pair<Instant, Instant>, value: (T) -> Double): Double? {
        val a = e.startTime.minusSeconds(60); val b = e.endTime.plusSeconds(60)
        var last = Instant.MIN; var sum = 0.0; var covered = 0L
        readAll(type, a, b).filter { it.metadata.dataOrigin == e.metadata.dataOrigin }.map { span(it) to it }
            .filter { (s, _) -> !s.first.isBefore(a) && !s.second.isAfter(b) }
            .sortedWith(compareBy<Pair<Pair<Instant, Instant>, T>> { it.first.first }.thenByDescending { it.first.second })
            .forEach { (s, r) -> if (!s.first.isBefore(last)) { sum += value(r); covered += Duration.between(s.first, s.second).seconds; last = s.second } }
        return sum.takeIf { it >= 1 && covered >= Duration.between(e.startTime, e.endTime).seconds * 0.5 }
    }

    private suspend fun <T : Record> fill(from: LocalDate, to: LocalDate, now: Instant, days: MutableMap<LocalDate, JSONObject>, key: String, type: KClass<T>, time: (T) -> Instant, value: (T) -> Double) {
        var d = from
        while (!d.isAfter(to)) {
            val start = d.atStartOfDay(zone).toInstant()
            val end = minOf(d.plusDays(1).atStartOfDay(zone).toInstant(), now)
            if (end.isAfter(start) && days[d]?.has(key) != true) {
                val best = readAll(type, start, end).filter { !time(it).isBefore(start) }.groupBy { it.metadata.dataOrigin.packageName }.values.maxOfOrNull { l -> l.sumOf(value) }
                val date = d.toString()
                if (best != null && best > 0) days.getOrPut(d) { JSONObject().put("date", date) }.put(key, Math.round(best))
            }
            d = d.plusDays(1)
        }
    }

    /** Heart rate samples of a workout, at most one every five seconds: [[epoch ms, bpm], …]. */
    suspend fun heart(from: Instant, to: Instant): JSONArray {
        val out = JSONArray()
        var last = 0L
        readAll(HeartRateRecord::class, from, to).flatMap { it.samples }.filter { it.time in from..to }.sortedBy { it.time }.forEach {
            val t = it.time.toEpochMilli()
            if (t - last >= 5000) { out.put(JSONArray().put(t).put(it.beatsPerMinute)); last = t }
        }
        return out
    }

    /**
     * Active calories a watch counted for a workout. Only records that lie within it: a block for the whole day says
     * nothing about one hour. Two apps passing on the same workout are never added up.
     */
    suspend fun burned(from: Instant, to: Instant): Long? {
        val a = from.minusSeconds(300); val b = to.plusSeconds(300); val long = Duration.between(from, to).seconds
        return readAll(ActiveCaloriesBurnedRecord::class, a, b).filter { !it.startTime.isBefore(a) && !it.endTime.isAfter(b) }.groupBy { it.metadata.dataOrigin.packageName }.values
            // Records that cover too little of it would read far too low.
            .filter { l -> l.sumOf { Duration.between(it.startTime, it.endTime).seconds } >= long * 0.6 }.maxOfOrNull { l -> l.sumOf { it.energy.inKilocalories } }?.takeIf { it >= 1 }?.let { Math.round(it) }
    }

    /** Writes finished workouts and typed weigh-ins. The same id written again replaces, so nothing doubles. */
    suspend fun write(workouts: JSONArray, weights: JSONArray): Int {
        val g = granted()
        val records = mutableListOf<Record>()
        fun offset(t: Instant) = zone.rules.getOffset(t)
        if (HealthPermission.getWritePermission(ExerciseSessionRecord::class) in g) for (i in 0 until workouts.length()) {
            val w = workouts.getJSONObject(i)
            val s = Instant.parse(w.getString("start"))
            val e = Instant.parse(w.getString("end"))
            if (!e.isAfter(s)) continue
            records += ExerciseSessionRecord(
                startTime = s, startZoneOffset = offset(s), endTime = e, endZoneOffset = offset(e),
                metadata = Metadata.manualEntry(clientRecordId = "ol-w-" + w.getString("id"), clientRecordVersion = w.getLong("version")),
                exerciseType = if (w.optBoolean("cardio")) ExerciseSessionRecord.EXERCISE_TYPE_OTHER_WORKOUT else ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING,
                title = w.getString("title"), notes = w.optString("notes"))
        }
        if (HealthPermission.getWritePermission(WeightRecord::class) in g) for (i in 0 until weights.length()) {
            val w = weights.getJSONObject(i)
            val t = Instant.parse(w.getString("time"))
            records += WeightRecord(time = t, zoneOffset = offset(t), weight = Mass.kilograms(w.getDouble("kg")),
                metadata = Metadata.manualEntry(clientRecordId = "ol-k-" + w.getString("id"), clientRecordVersion = w.getLong("version")))
        }
        records.chunked(200).forEach { client.insertRecords(it) }
        return records.size
    }

    /** Meals and drinks, and those deleted since. They are only ever written: openLife never reads food from Health Connect. */
    suspend fun writeFood(meals: JSONArray, waters: JSONArray, goneMeals: List<String>, goneWaters: List<String>): Int {
        val g = granted()
        val records = mutableListOf<Record>()
        if (WRITE_MEALS in g) for (i in 0 until meals.length()) records += FoodRecords.meal(meals.getJSONObject(i), zone)
        if (WRITE_WATER in g) for (i in 0 until waters.length()) records += FoodRecords.water(waters.getJSONObject(i), zone)
        records.chunked(200).forEach { client.insertRecords(it) }
        if (WRITE_MEALS in g) goneMeals.chunked(200).forEach { l -> client.deleteRecords(NutritionRecord::class, emptyList(), l.map(FoodRecords::mealId)) }
        if (WRITE_WATER in g) goneWaters.chunked(200).forEach { l -> client.deleteRecords(HydrationRecord::class, emptyList(), l.map(FoodRecords::waterId)) }
        return records.size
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
