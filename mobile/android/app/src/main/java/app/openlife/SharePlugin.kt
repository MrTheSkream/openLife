package app.openlife

import android.content.ClipData
import android.content.Intent
import android.util.Base64
import androidx.core.content.FileProvider
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File

/** Hands one picture to the phone's share sheet: a web view can neither share nor download files by itself. */
@CapacitorPlugin(name = "OpenLifeShare")
class SharePlugin : Plugin() {
    @PluginMethod
    fun share(call: PluginCall) {
        val name = call.getString("name")
        val data = call.getString("data")
        if (name == null || data == null) {
            call.reject("missing")
            return
        }
        try {
            val dir = File(context.cacheDir, "shared")
            dir.deleteRecursively()
            dir.mkdirs()
            val file = File(dir, File(name).name)
            file.writeBytes(Base64.decode(data, Base64.DEFAULT))
            val uri = FileProvider.getUriForFile(context, context.packageName + ".fileprovider", file)
            val send = Intent(Intent.ACTION_SEND)
            send.type = call.getString("type") ?: "image/jpeg"
            send.putExtra(Intent.EXTRA_STREAM, uri)
            send.clipData = ClipData.newRawUri(null, uri)
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            activity.startActivity(Intent.createChooser(send, null))
            call.resolve()
        } catch (e: Exception) {
            call.reject("share", e)
        }
    }
}
