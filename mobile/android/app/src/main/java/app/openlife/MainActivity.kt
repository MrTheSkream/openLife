package app.openlife

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(HealthPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
