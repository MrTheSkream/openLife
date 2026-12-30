package app.openlife

import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/** The language chosen in the app, which can differ from the phone's. */
object Texts {
    private fun prefs(c: Context) = c.getSharedPreferences("openlife-look", Context.MODE_PRIVATE)
    fun setLang(c: Context, lang: String) { if (Regex("[a-z]{2}").matches(lang)) prefs(c).edit().putString("lang", lang).apply() }
    fun of(c: Context): Context {
        val l = prefs(c).getString("lang", null) ?: return c
        return c.createConfigurationContext(Configuration(c.resources.configuration).apply { setLocale(Locale.forLanguageTag(l)) })
    }
}
