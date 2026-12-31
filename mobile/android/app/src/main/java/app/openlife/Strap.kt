package app.openlife

import android.Manifest
import android.annotation.SuppressLint
import android.app.Service
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothGattDescriptor
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ParcelUuid
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import java.util.UUID

/**
 * A heart-rate strap over Bluetooth, with the profile every strap speaks (Heart Rate, 0x180D). Watches that can
 * broadcast their pulse look the same. The strap chosen stays on this phone, and nothing runs outside a workout.
 */
object Strap {
    private val HEART: UUID = UUID.fromString("0000180d-0000-1000-8000-00805f9b34fb")
    private val PULSE: UUID = UUID.fromString("00002a37-0000-1000-8000-00805f9b34fb")
    private val NOTIFY: UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")
    data class Found(val address: String, val name: String)
    data class Beat(val at: Long, val bpm: Int)

    /** Told on the main thread: the pulse, or a change of state. */
    @Volatile var onChange: (() -> Unit)? = null
    @Volatile var linked = false; private set
    private val beats = ArrayDeque<Beat>()
    /** One every five seconds, for the curve of the workout. It outlives the link: the workout is filed just after it ends. */
    private val line = ArrayDeque<Beat>()
    private val main = Handler(Looper.getMainLooper())
    private var gatt: BluetoothGatt? = null
    private var scan: ScanCallback? = null

    private fun prefs(c: Context) = c.getSharedPreferences("openlife-strap", Context.MODE_PRIVATE)
    fun saved(c: Context): Found? = prefs(c).getString("address", null)?.let { Found(it, prefs(c).getString("name", null) ?: it) }
    fun save(c: Context, f: Found) { prefs(c).edit().putString("address", f.address).putString("name", f.name).apply() }
    fun forget(c: Context) { disconnect(); synchronized(this) { line.clear() }; prefs(c).edit().clear().apply() }

    fun permissions(): List<String> = if (Build.VERSION.SDK_INT >= 31) listOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT) else listOf(Manifest.permission.ACCESS_FINE_LOCATION)
    fun allowed(c: Context) = permissions().all { ContextCompat.checkSelfPermission(c, it) == PackageManager.PERMISSION_GRANTED }
    private fun adapter(c: Context) = c.getSystemService(BluetoothManager::class.java)?.adapter
    fun possible(c: Context) = c.packageManager.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE) && adapter(c) != null
    fun on(c: Context) = adapter(c)?.isEnabled == true

    /** One value of the Heart Rate characteristic. Null when the strap says it does not touch the skin. */
    fun parse(v: ByteArray): Int? {
        if (v.size < 2) return null
        val flags = v[0].toInt()
        if (flags and 0x04 != 0 && flags and 0x02 == 0) return null
        val bpm = if (flags and 0x01 == 0) v[1].toInt() and 0xff else if (v.size < 3) return null else (v[1].toInt() and 0xff) or ((v[2].toInt() and 0xff) shl 8)
        return bpm.takeIf { it in 25..250 }
    }
    @Synchronized fun beat(bpm: Int, at: Long) { beats.addLast(Beat(at, bpm)); while (beats.size > 1 && beats.first().at < at - 900000) beats.removeFirst(); if (at - (line.lastOrNull()?.at ?: 0) >= 5000) line.addLast(Beat(at, bpm)); while (line.size > 6000) line.removeFirst() }
    @Synchronized fun line(from: Long, to: Long) = org.json.JSONArray(line.filter { it.at in from..to }.map { org.json.JSONArray().put(it.at).put(it.bpm) })
    /** The pulse now, or null when the last one is too old to mean anything. */
    @Synchronized fun now(at: Long = System.currentTimeMillis()): Int? = beats.lastOrNull()?.takeIf { at - it.at < 8000 }?.bpm
    /** The highest pulse of a set that has just ended: it peaks in the last reps and the seconds after. */
    @Synchronized fun peak(at: Long): Int? = beats.filter { it.at > at - 45000 && it.at <= at + 15000 }.maxOfOrNull { it.bpm }
    @Synchronized private fun clearBeats() = beats.clear()
    private fun tell() = main.post { onChange?.invoke() }

    /** Looks around for 15 seconds. Answers each strap once. */
    @SuppressLint("MissingPermission")
    fun search(c: Context, found: (Found) -> Unit, over: () -> Unit): Boolean {
        stopSearch(c)
        val s = adapter(c)?.bluetoothLeScanner ?: return false
        if (!allowed(c)) return false
        val seen = mutableSetOf<String>()
        val cb = object : ScanCallback() {
            override fun onScanResult(type: Int, r: ScanResult) { val f = Found(r.device.address, r.scanRecord?.deviceName ?: r.device.name ?: r.device.address); main.post { if (seen.add(f.address)) found(f) } }
            override fun onScanFailed(code: Int) { main.post { if (scan === this) { scan = null; over() } } }
        }
        scan = cb
        s.startScan(listOf(ScanFilter.Builder().setServiceUuid(ParcelUuid(HEART)).build()), ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), cb)
        main.postDelayed({ if (scan === cb) { stopSearch(c); over() } }, 15000)
        return true
    }
    @SuppressLint("MissingPermission")
    fun stopSearch(c: Context) { val cb = scan ?: return; scan = null; if (allowed(c)) try { adapter(c)?.bluetoothLeScanner?.stopScan(cb) } catch (_: IllegalStateException) { } }

    /** Links to the strap chosen, and links again by itself when it comes back in reach. */
    @SuppressLint("MissingPermission")
    @Synchronized fun connect(c: Context): Boolean {
        if (gatt != null) return true
        val s = saved(c) ?: return false
        if (!allowed(c) || !on(c)) return false
        val d = try { adapter(c)!!.getRemoteDevice(s.address) } catch (_: IllegalArgumentException) { return false }
        gatt = d.connectGatt(c.applicationContext, false, callback, BluetoothDevice.TRANSPORT_LE)
        return gatt != null
    }
    @SuppressLint("MissingPermission")
    @Synchronized fun disconnect() { val g = gatt; gatt = null; linked = false; clearBeats(); try { g?.disconnect(); g?.close() } catch (_: SecurityException) { }; tell() }

    @SuppressLint("MissingPermission")
    private val callback = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(g: BluetoothGatt, status: Int, state: Int) {
            if (g !== gatt) { g.close(); return }
            if (state == BluetoothProfile.STATE_CONNECTED) g.discoverServices()
            // Out of reach, or taken off: the same link waits for it, for as long as the workout lasts.
            else if (state == BluetoothProfile.STATE_DISCONNECTED) { linked = false; tell(); main.postDelayed({ synchronized(Strap) { if (g === gatt) try { g.connect() } catch (_: SecurityException) { } } }, 1500) }
        }
        override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
            val ch = g.getService(HEART)?.getCharacteristic(PULSE) ?: return
            g.setCharacteristicNotification(ch, true)
            val d = ch.getDescriptor(NOTIFY) ?: return
            if (Build.VERSION.SDK_INT >= 33) g.writeDescriptor(d, BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE)
            else @Suppress("DEPRECATION") { d.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE; g.writeDescriptor(d) }
        }
        override fun onDescriptorWrite(g: BluetoothGatt, d: BluetoothGattDescriptor, status: Int) { linked = status == BluetoothGatt.GATT_SUCCESS; tell() }
        private fun got(v: ByteArray) { linked = true; parse(v)?.let { beat(it, System.currentTimeMillis()) }; tell() }
        override fun onCharacteristicChanged(g: BluetoothGatt, ch: BluetoothGattCharacteristic, value: ByteArray) { if (ch.uuid == PULSE) got(value) }
        @Deprecated("Before Android 13") override fun onCharacteristicChanged(g: BluetoothGatt, ch: BluetoothGattCharacteristic) { if (Build.VERSION.SDK_INT < 33 && ch.uuid == PULSE) @Suppress("DEPRECATION") got(ch.value ?: return) }
    }
}

/** Keeps the strap linked while a workout runs and the phone is locked. It shows the notification of the workout, never one more. */
class StrapService : Service() {
    override fun onBind(i: Intent?): IBinder? = null
    override fun onStartCommand(i: Intent?, flags: Int, id: Int): Int {
        val s = LiveStore.state(this)
        LiveNotification.channels(this)
        try { ServiceCompat.startForeground(this, LiveNotification.ID, LiveNotification.build(this, s ?: app.openlife.live.LiveState("", getString(R.string.app_name), System.currentTimeMillis(), 0, 0, emptyList(), 0, 0)), if (Build.VERSION.SDK_INT >= 29) ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE else 0) }
        catch (_: RuntimeException) { stopSelf(); return START_NOT_STICKY }
        if (s == null || !Strap.connect(this)) { ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE); stopSelf(); return START_NOT_STICKY }
        running = true
        return START_NOT_STICKY
    }
    override fun onDestroy() { running = false; Strap.disconnect(); ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE) }

    companion object {
        @Volatile var running = false; private set
        /** Started from the open app only: Android refuses it from the background, and the link then holds by itself. */
        fun follow(c: Context, workout: Boolean) {
            if (!workout) { if (running) c.stopService(Intent(c, StrapService::class.java)); return }
            if (running || !LiveStore.visible || Strap.saved(c) == null || !Strap.allowed(c) || !Strap.on(c)) return
            try { ContextCompat.startForegroundService(c, Intent(c, StrapService::class.java)) } catch (_: RuntimeException) { }
        }
    }
}
