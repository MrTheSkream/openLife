package app.openlife

import android.Manifest
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback

/** Turns speech into text with Android's own recogniser, on the phone itself when it can. Only text reaches the page; no sound is kept. */
@CapacitorPlugin(name = "OpenLifeVoice", permissions = [Permission(alias = "microphone", strings = [Manifest.permission.RECORD_AUDIO])])
class VoicePlugin : Plugin() {
    private var ears: SpeechRecognizer? = null

    @PluginMethod fun status(call: PluginCall) = call.resolve(JSObject().put("available", local(context) || SpeechRecognizer.isRecognitionAvailable(context)).put("onDevice", local(context)))

    @PluginMethod fun start(call: PluginCall) { if (getPermissionState("microphone") == PermissionState.GRANTED) begin(call) else requestPermissionForAlias("microphone", call, "allowed") }
    @PermissionCallback private fun allowed(call: PluginCall) { if (getPermissionState("microphone") == PermissionState.GRANTED) begin(call) else call.reject("refused", "refused") }

    /** `online` is only true once the person has read that the voice may leave the phone. */
    private fun begin(call: PluginCall) = activity.runOnUiThread {
        val online = call.getBoolean("online") == true; val lang = call.getString("lang") ?: "en-US"
        if (!online && !local(context)) { call.reject("online", "online"); return@runOnUiThread }
        if (online && !SpeechRecognizer.isRecognitionAvailable(context)) { call.reject("language", "language"); return@runOnUiThread }
        close()
        try {
            val r = if (!online && Build.VERSION.SDK_INT >= 31) SpeechRecognizer.createOnDeviceSpeechRecognizer(context) else SpeechRecognizer.createSpeechRecognizer(context)
            ears = r; r.setRecognitionListener(Listener(online)); r.startListening(intent(lang)); call.resolve()
        } catch (e: Exception) { close(); call.reject("failed", "failed") }
    }
    @PluginMethod fun stop(call: PluginCall) { activity.runOnUiThread { ears?.stopListening() }; call.resolve() }
    @PluginMethod fun cancel(call: PluginCall) { activity.runOnUiThread { close() }; call.resolve() }
    override fun handleOnPause() { if (ears != null) { close(); ended("silence") } }
    override fun handleOnDestroy() { close() }
    private fun close() { ears?.let { try { it.cancel(); it.destroy() } catch (_: Exception) { } }; ears = null }
    private fun ended(code: String?) = notifyListeners("ended", JSObject().apply { code?.let { put("code", it) } })

    private inner class Listener(val online: Boolean) : RecognitionListener {
        private fun say(b: Bundle?, last: Boolean) { best(b)?.let { notifyListeners("said", JSObject().put("text", it).put("final", last)) } }
        override fun onPartialResults(b: Bundle?) = say(b, false)
        override fun onResults(b: Bundle?) { say(b, true); close(); ended(null) }
        override fun onError(error: Int) { close(); ended(code(error, online)) }
        override fun onReadyForSpeech(p: Bundle?) {}
        override fun onBeginningOfSpeech() {}
        override fun onRmsChanged(v: Float) {}
        override fun onBufferReceived(b: ByteArray?) {}
        override fun onEndOfSpeech() {}
        override fun onEvent(t: Int, b: Bundle?) {}
    }

    companion object {
        fun local(c: Context) = Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(c)
        fun best(b: Bundle?): String? = b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull { !it.isNullOrBlank() }?.trim()
        fun intent(lang: String): Intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
            .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2500L).putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 2500L)
        /** In words the page can explain. "online": this language is not on the phone, but its speech service may know it. */
        fun code(error: Int, online: Boolean): String = when (error) {
            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "silence"
            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "refused"
            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "network"
            SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED, SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE -> if (online) "language" else "online"
            else -> "failed"
        }
    }
}
