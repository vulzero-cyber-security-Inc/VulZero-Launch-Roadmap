import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  ARCH_NODES,
  PQ_HANDSHAKE_STEPS,
  SIGNED_CRYPTO_POLICY,
  TECH_STACK,
} from '../data/roadmapData';

export function ArchitectureView() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('rust-core');
  const [tunnelMode, setTunnelMode] = useState<'free' | 'pro'>('pro');
  const [copiedPolicy, setCopiedPolicy] = useState(false);

  const selectedNode = ARCH_NODES.find((n) => n.id === selectedNodeId) ?? ARCH_NODES[0];
  const deviceNodes = ARCH_NODES.filter((n) => n.zone === 'device');
  const cloudNodes = ARCH_NODES.filter((n) => n.zone === 'cloud');

  const handleCopyPolicy = () => {
    navigator.clipboard?.writeText(SIGNED_CRYPTO_POLICY).catch(() => {});
    setCopiedPolicy(true);
    window.setTimeout(() => setCopiedPolicy(false), 1800);
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Technical Architecture & PQ Cryptography
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          One Rust core (packet parsing, flow table, feature extraction, crypto, rule VM, Peace Score) bound to thin Kotlin and Swift shells via UniFFI. One audited crypto path that stays within iOS&apos;s 50 MB packet-tunnel memory cap.
        </p>
      </div>

      {/* Interactive Edge <-> Cloud Topology */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Edge-to-Cloud Topology
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Select any on-device or cloud subsystem to inspect its responsibilities and transport links.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setTunnelMode('free')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tunnelMode === 'free'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Free Local VPN Path
            </button>
            <button
              type="button"
              onClick={() => setTunnelMode('pro')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tunnelMode === 'pro'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Pro PQ Tunnel Path
            </button>
          </div>
        </div>

        {/* Free vs Pro Path Summary Strip */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {tunnelMode === 'free' ? (
            <p>
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                Free tier runs locally:{' '}
              </strong>
              <span className="font-mono">VpnService tun → Rust core inspects metadata → traffic exits via protect()-ed sockets</span>{' '}
              with no VulZero server in the data path. Zero bandwidth cost and a stronger blind-inspection posture.
            </p>
          ) : (
            <p>
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                Pro tier adds the PQ tunnel:{' '}
              </strong>
              <span className="font-mono">WireGuard + ML-KEM-768 PSK (120 s rotation) → 6 RAM-only exit regions (boringtun)</span>.
              Exit nodes see destination IPs by network necessity, mitigated by RAM-only diskless hosts and independent no-logs audits.
            </p>
          )}
        </div>

        {/* Interactive Node Matrix + Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* On Device Column */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                On Device
              </p>
              {deviceNodes.map((node) => {
                const active = node.id === selectedNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50/80 dark:bg-teal-950/40 border-teal-600 dark:border-teal-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {node.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {node.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Cloud Column */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                Cloud Infrastructure
              </p>
              {cloudNodes.map((node) => {
                const active = node.id === selectedNode.id;
                const dimmed = tunnelMode === 'free' && node.id === 'exit-nodes';
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50/80 dark:bg-teal-950/40 border-teal-600 dark:border-teal-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    } ${dimmed ? 'opacity-50' : ''}`}
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {node.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {node.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inspector Pane */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                {selectedNode.zone === 'device' ? 'On-Device Layer' : 'Cloud Service'} ·{' '}
                {selectedNode.linkLabel}
              </p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mt-1">
                {selectedNode.title}
              </h3>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {selectedNode.role}
            </p>

            <ul className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              {selectedNode.specs.map((s) => (
                <li key={s} className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  · {s}
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400 space-y-1">
              <p>Transport links:</p>
              <p>1. WireGuard + ML-KEM PSK (Pro tunnel)</p>
              <p>2. OHTTP relay (DP reports & FL updates)</p>
              <p>3. CDN (hybrid-signed rules & crypto policy)</p>
            </div>
          </div>
        </div>
      </section>

      {/* PQ Crypto + Agility */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Handshake Steps */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Post-Quantum Handshake (Rosenpass Pattern)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              No custom cryptographic protocol. Overhead ≈ 2.3 KB/handshake (1,184 B pk + 1,088 B ct), &lt;1 ms CPU on mid-range handsets.
            </p>
          </div>

          <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {PQ_HANDSHAKE_STEPS.map((item) => (
              <li key={item.step} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <span className="font-mono text-xs font-semibold tabular-nums text-teal-700 dark:text-teal-400 pt-0.5 shrink-0">
                  {item.step}.
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.metric}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Signed Crypto Policy Viewer */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Signed Crypto Policy
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                CBOR payload · Ed25519 + ML-DSA-65 (FIPS 204)
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPolicy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedPolicy ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
            <code>{SIGNED_CRYPTO_POLICY}</code>
          </pre>

          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            <li>· Compiled algorithm registry; policy only selects and orders suites (no downloadable code per App Store 2.5.2).</li>
            <li>· Suite bound into handshake transcript; lower <code className="font-mono text-slate-800 dark:text-slate-200">policy_version</code> is rejected (anti-downgrade).</li>
            <li>· Signed in Cloud HSM; both Ed25519 and ML-DSA-65 signatures must verify on device.</li>
          </ul>
        </div>
      </section>

      {/* Technology Stack Table */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          Production Technology Stack
        </h2>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-44">Layer</th>
                  <th className="py-3 px-4">Selected Technologies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {TECH_STACK.map((row) => (
                  <tr key={row.layer} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.layer}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {row.choice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
