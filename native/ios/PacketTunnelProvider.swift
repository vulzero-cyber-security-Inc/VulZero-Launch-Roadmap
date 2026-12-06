import NetworkExtension
import Foundation

/// VulZero iOS NEPacketTunnelProvider starter shell.
///
/// Consumer App Store builds run within iOS's 50 MB packet-tunnel memory limit (target <= 35 MB)
/// using the shared Rust static library via UniFFI for domain/volume telemetry and PQ tunneling.
/// Enterprise MDM deployments attach NEAppRule managed configs to unlock per-app attribution.
final class PacketTunnelProvider: NEPacketTunnelProvider {

    override func startTunnel(
        options: [String: NSObject]?,
        completionHandler: @escaping (Error?) -> Void
    ) {
        let settings = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: "198.51.100.10")
        let ipv4 = NEIPv4Settings(addresses: ["10.250.0.3"], subnetMasks: ["255.255.255.255"])
        ipv4.includedRoutes = [NEIPv4Route.default()]
        settings.ipv4Settings = ipv4
        settings.mtu = 1400

        setTunnelNetworkSettings(settings) { error in
            if let error = error {
                completionHandler(error)
                return
            }
            // Start Rust static lib packet loop reading from self.packetFlow
            // and enforcing signed X25519MLKEM768 policy anti-downgrade.
            completionHandler(nil)
        }
    }

    override func stopTunnel(
        with reason: NEProviderStopReason,
        completionHandler: @escaping () -> Void
    ) {
        // Flush hourly device-level rollups to App Group SQLCipher store before teardown.
        completionHandler()
    }
}
