package app.openlife

import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.health.connect.client.records.MealType
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.time.ZoneId
import java.time.ZoneOffset

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "en")
class FoodAndVoiceTest {
    private fun entry(n: JSONObject, meal: String = "dinner") = JSONObject().put("id", "e1").put("version", 7).put("start", "2026-07-01T18:00:00Z").put("end", "2026-07-01T18:01:00Z").put("name", "Soup").put("meal", meal).put("nutrients", n)
    private val paris = ZoneId.of("Europe/Paris")

    @Test fun aMealKeepsItsValuesAndLeavesOutWhatIsUnknown() {
        val m = FoodRecords.meal(entry(JSONObject().put("energy", 210).put("protein", 9.5).put("carbs", 30).put("fat", 4).put("fiber", 6).put("salt", 2.5).put("ironMg", 3).put("vitDUg", 1.5).put("vitB9Ug", 80).put("omega3", 1).put("alcohol", 0)), paris)
        assertEquals("ol-m-e1", m.metadata.clientRecordId); assertEquals(7L, m.metadata.clientRecordVersion); assertEquals(MealType.MEAL_TYPE_DINNER, m.mealType); assertEquals("Soup", m.name); assertEquals(ZoneOffset.ofHours(2), m.startZoneOffset)
        assertEquals(210.0, m.energy!!.inKilocalories, 0.001); assertEquals(9.5, m.protein!!.inGrams, 0.001); assertEquals(30.0, m.totalCarbohydrate!!.inGrams, 0.001); assertEquals(6.0, m.dietaryFiber!!.inGrams, 0.001); assertEquals(1.0, m.sodium!!.inGrams, 0.001); assertEquals(3.0, m.iron!!.inMilligrams, 0.001); assertEquals(1.5, m.vitaminD!!.inMicrograms, 0.001); assertEquals(80.0, m.folate!!.inMicrograms, 0.001)
        assertNull(m.calcium); assertNull(m.sugar); assertNull(m.vitaminC)
    }
    @Test fun oddValuesNeverStopTheOthers() { val m = FoodRecords.meal(entry(JSONObject().put("energy", 1e9).put("ironMg", 1e9).put("protein", -1), "brunch"), paris); assertEquals(MealType.MEAL_TYPE_UNKNOWN, m.mealType); assertNull(m.protein); assertNotNull(m.iron) }
    @Test fun aDrink() { val w = FoodRecords.water(entry(JSONObject()).put("ml", 330), paris); assertEquals(330.0, w.volume.inMilliliters, 0.001); assertEquals("ol-h-e1", w.metadata.clientRecordId) }
    @Test fun writingFoodIsNeverPartOfTheFirstRequest() { assertFalse((HealthReader.READ_PERMISSIONS + HealthReader.WRITE_PERMISSIONS).any { it.contains("NUTRITION") || it.contains("HYDRATION") }); assertEquals("android.permission.health.WRITE_NUTRITION", HealthReader.WRITE_MEALS); assertEquals("android.permission.health.WRITE_HYDRATION", HealthReader.WRITE_WATER) }
    @Test fun speechAnswersAndTroublesAreSaidInWords() {
        assertEquals("two eggs", VoicePlugin.best(Bundle().apply { putStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION, arrayListOf("", " two eggs ")) })); assertNull(VoicePlugin.best(null)); assertNull(VoicePlugin.best(Bundle()))
        assertEquals("silence", VoicePlugin.code(SpeechRecognizer.ERROR_NO_MATCH, false)); assertEquals("refused", VoicePlugin.code(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS, true)); assertEquals("network", VoicePlugin.code(SpeechRecognizer.ERROR_NETWORK, true))
        assertEquals("online", VoicePlugin.code(SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE, false)); assertEquals("language", VoicePlugin.code(SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE, true)); assertEquals("failed", VoicePlugin.code(99, true))
        val i = VoicePlugin.intent("fr-FR"); assertEquals("fr-FR", i.getStringExtra(RecognizerIntent.EXTRA_LANGUAGE)); assertTrue(i.getBooleanExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false))
    }
}
