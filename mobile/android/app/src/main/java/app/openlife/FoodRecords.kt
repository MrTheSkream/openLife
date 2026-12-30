package app.openlife

import androidx.health.connect.client.records.HydrationRecord
import androidx.health.connect.client.records.MealType
import androidx.health.connect.client.records.NutritionRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.units.Mass
import androidx.health.connect.client.units.Volume
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId

/** Meals and drinks as Health Connect wants them. What openLife does not know stays unset, never zero. */
object FoodRecords {
    fun mealId(id: String) = "ol-m-$id"
    fun waterId(id: String) = "ol-h-$id"
    private fun type(s: String) = when (s) {
        "breakfast" -> MealType.MEAL_TYPE_BREAKFAST
        "lunch" -> MealType.MEAL_TYPE_LUNCH
        "dinner" -> MealType.MEAL_TYPE_DINNER
        "snack" -> MealType.MEAL_TYPE_SNACK
        else -> MealType.MEAL_TYPE_UNKNOWN
    }

    fun meal(o: JSONObject, zone: ZoneId = ZoneId.systemDefault()): NutritionRecord {
        val s = Instant.parse(o.getString("start")); val e = Instant.parse(o.getString("end")); val n = o.getJSONObject("nutrients")
        fun v(k: String): Double? = if (n.has(k) && !n.isNull(k)) n.getDouble(k).takeIf { it.isFinite() && it >= 0 } else null
        // Health Connect refuses more than 100 kg of anything, and 100 g of a mineral or vitamin.
        fun g(k: String) = v(k)?.let { Mass.grams(minOf(it, 100000.0)) }
        fun mg(k: String) = v(k)?.let { Mass.milligrams(minOf(it, 100000.0)) }
        fun ug(k: String) = v(k)?.let { Mass.micrograms(minOf(it, 100000000.0)) }
        return NutritionRecord(
            startTime = s, startZoneOffset = zone.rules.getOffset(s), endTime = e, endZoneOffset = zone.rules.getOffset(e),
            metadata = Metadata.manualEntry(clientRecordId = mealId(o.getString("id")), clientRecordVersion = o.getLong("version")),
            name = o.optString("name").ifEmpty { null }, mealType = type(o.optString("meal")),
            energy = v("energy")?.let { Energy.kilocalories(minOf(it, 100000.0)) },
            protein = g("protein"), totalCarbohydrate = g("carbs"), totalFat = g("fat"), dietaryFiber = g("fiber"), sugar = g("sugar"), saturatedFat = g("satFat"),
            // Labels give salt; Health Connect keeps the sodium in it.
            sodium = v("salt")?.let { Mass.grams(minOf(it / 2.5, 100.0)) },
            calcium = mg("calciumMg"), iron = mg("ironMg"), magnesium = mg("magnesiumMg"), potassium = mg("potassiumMg"), phosphorus = mg("phosphorusMg"), zinc = mg("zincMg"), copper = mg("copperMg"), manganese = mg("manganeseMg"),
            iodine = ug("iodineUg"), selenium = ug("seleniumUg"), caffeine = mg("caffeineMg"),
            vitaminA = ug("vitAUg"), vitaminC = mg("vitCMg"), vitaminD = ug("vitDUg"), vitaminE = mg("vitEMg"), vitaminK = ug("vitKUg"),
            thiamin = mg("vitB1Mg"), riboflavin = mg("vitB2Mg"), niacin = mg("vitB3Mg"), pantothenicAcid = mg("vitB5Mg"), vitaminB6 = mg("vitB6Mg"), folate = ug("vitB9Ug"), vitaminB12 = ug("vitB12Ug"))
    }

    fun water(o: JSONObject, zone: ZoneId = ZoneId.systemDefault()): HydrationRecord {
        val s = Instant.parse(o.getString("start")); val e = Instant.parse(o.getString("end"))
        return HydrationRecord(startTime = s, startZoneOffset = zone.rules.getOffset(s), endTime = e, endZoneOffset = zone.rules.getOffset(e), volume = Volume.milliliters(o.getDouble("ml")),
            metadata = Metadata.manualEntry(clientRecordId = waterId(o.getString("id")), clientRecordVersion = o.getLong("version")))
    }
}
