package com.vulzero.android.vpn

import android.content.Intent
import android.net.ConnectivityManager
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import java.net.InetSocketAddress

/**
 * VulZero Android VpnService starter shell.
 *
 * Free tier runs strictly locally: TUN fd -> Rust core inspects metadata (5-tuple, DNS, SNI, bytes)
 * -> traffic exits via protect()-ed sockets with no VulZero server in the path.
 * Pro tier routes through the Rosenpass-pattern WireGuard + ML-KEM-768 exit tunnel.
 */
class VulZeroVpnService : VpnService() {

    private var tunInterface: ParcelFileDescriptor? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        establishTunnel()
        return START_STICKY
    }

    private fun establishTunnel() {
        val builder = Builder()
            .setSession("VulZero Edge Guard")
            .addAddress("10.250.0.2", 32)
            .addRoute("0.0.0.0", 0)
            .setMtu(1420)

        tunInterface = builder.establish()
        // Hand tunInterface.fd off to the Rust core via UniFFI (metadata parser + flow table).
    }

    /**
     * Resolves connection owner UID on Android 10+ (API 29+) for per-app Shadow Mode baselines
     * and AI Agent Monitor egress attribution.
     */
    fun resolveConnectionUid(
        protocol: Int,
        local: InetSocketAddress,
        remote: InetSocketAddress
    ): Int {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return -1
        val cm = getSystemService(ConnectivityManager::class.java) ?: return -1
        return cm.getConnectionOwnerUid(protocol, local, remote)
    }

    override fun onDestroy() {
        tunInterface?.close()
        tunInterface = null
        super.onDestroy()
    }
}
