package app.openlife.wear

import android.app.Activity
import android.os.Bundle
import android.view.Gravity
import android.widget.ScrollView
import android.widget.TextView
import androidx.core.content.ContextCompat

/** Why the watch app reads the heart rate, for whoever asks from the watch settings. */
class RationaleActivity : Activity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b); val w = resources.displayMetrics.widthPixels
        setContentView(ScrollView(this).apply { addView(TextView(context).apply { setText(R.string.why); textSize = 15f; gravity = Gravity.CENTER; setTextColor(ContextCompat.getColor(context, R.color.ink)); setPadding((w * 0.12).toInt(), (w * 0.2).toInt(), (w * 0.12).toInt(), (w * 0.25).toInt()) }) })
    }
}
