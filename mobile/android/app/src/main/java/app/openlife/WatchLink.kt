package app.openlife

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.wear.remote.interactions.RemoteActivityHelper
import com.google.android.gms.tasks.Tasks
import com.google.android.gms.wearable.CapabilityClient
import com.google.android.gms.wearable.DataEvent
import com.google.android.gms.wearable.DataEventBuffer
import com.google.android.gms.wearable.DataMapItem
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import com.google.android.gms.wearable.WearableListenerService
import app.openlife.live.LiveEvent
import app.openlife.live.LiveState
import app.openlife.live.Paths
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Between the phone and a Wear OS watch, over their own link. A phone without Google Play services simply has no watch. */
object WatchLink {
    private val bg = Executors.newSingleThreadExecutor()
    private fun quietly(f: () -> Unit) { try { bg.execute { try { f() } catch (_: Exception) { } } } catch (_: Exception) { } }
    private val live: Uri = Uri.Builder().scheme("wear").path(Paths.LIVE).build()

    fun push(c: Context, s: LiveState?) = quietly {
        val d = Wearable.getDataClient(c.applicationContext)
        if (s == null) Tasks.await(d.deleteDataItems(live), 10, TimeUnit.SECONDS)
        else Tasks.await(d.putDataItem(PutDataMapRequest.create(Paths.LIVE).apply { dataMap.putString("state", s.toJson().toString()) }.asPutDataRequest().setUrgent()), 10, TimeUnit.SECONDS)
    }
    private fun nodes(c: Context) = Tasks.await(Wearable.getCapabilityClient(c.applicationContext).getCapability(Paths.WATCH, CapabilityClient.FILTER_REACHABLE), 4, TimeUnit.SECONDS).nodes
    /** Brings the workout up on the watch when it starts here. */
    fun open(c: Context) = quietly {
        val helper = RemoteActivityHelper(c.applicationContext, bg)
        for (n in nodes(c)) helper.startRemoteActivity(Intent(Intent.ACTION_VIEW).addCategory(Intent.CATEGORY_BROWSABLE).setData(Uri.parse(Paths.OPEN)), n.id)
    }
    data class Status(val paired: Boolean, val app: Boolean, val name: String?)
    /** Not on the main thread. */
    fun status(c: Context): Status = try {
        val all = Tasks.await(Wearable.getNodeClient(c.applicationContext).connectedNodes, 4, TimeUnit.SECONDS)
        val with = nodes(c)
        Status(all.isNotEmpty(), with.isNotEmpty(), (with.firstOrNull() ?: all.firstOrNull())?.displayName)
    } catch (_: Exception) { Status(false, false, null) }
}

/** Sets ticked on the watch. Each one is filed first, then confirmed and taken off the link: only then does the watch forget it. */
class WatchListener : WearableListenerService() {
    override fun onDataChanged(events: DataEventBuffer) {
        for (e in events) {
            val path = e.dataItem.uri.path ?: continue
            if (e.type != DataEvent.TYPE_CHANGED || !path.startsWith(Paths.OUT)) continue
            LiveEvent.parse(DataMapItem.fromDataItem(e.dataItem).dataMap.getString("event"))?.let { LiveStore.act(this, it) }
            try { Tasks.await(Wearable.getMessageClient(this).sendMessage(e.dataItem.uri.host ?: "", Paths.ACK, path.removePrefix(Paths.OUT).toByteArray()), 10, TimeUnit.SECONDS) } catch (_: Exception) { }
            try { Tasks.await(Wearable.getDataClient(this).deleteDataItems(e.dataItem.uri), 10, TimeUnit.SECONDS) } catch (_: Exception) { }
        }
    }
}
