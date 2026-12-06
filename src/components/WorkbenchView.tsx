import { useEffect, useState } from 'react';
import { Check, Play, ShieldAlert, ShieldCheck } from 'lucide-react';
import type {
  CryptoPolicyPayload,
  HandshakeBenchmarkResult,
  PolicyVerificationResult,
  SignedCryptoPolicyEnvelope,
} from '../core/cryptoPolicy';
import type {
  AppBaselineProfile,
  HourlyUidVector,
  ShadowEvaluationResult,
} from '../core/shadowMode';
import type { RegistryAppRecord, TrustScoreResponse } from '../core/registryStore';
import {
  BehavioralAgentsPanel,
  HiveEnterpriseNativePanel,
  VoicePeacePanel,
} from './WorkbenchExtendedPanels';

type WorkbenchTab = 'crypto' | 'shadow' | 'behavioral' | 'voice' | 'hive' | 'registry';

export function WorkbenchView() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('crypto');

  // --- Crypto Policy & Handshake State ---
  const [publicKeyInfo, setPublicKeyInfo] = useState<{
    keyFingerprint: string;
    algorithm: string;
    compiledAlgorithms: { kem: string[]; sig: string[]; aead: string[] };
  } | null>(null);
  const [activePolicy, setActivePolicy] = useState<SignedCryptoPolicyEnvelope | null>(null);
  const [installedVersion, setInstalledVersion] = useState(17);
  const [deviceBuild, setDeviceBuild] = useState(4150);
  const [verifyResult, setVerifyResult] = useState<PolicyVerificationResult | null>(null);
  const [verifyLabel, setVerifyLabel] = useState<string>('');
  const [policyError, setPolicyError] = useState<string>('');
  const [handshake, setHandshake] = useState<HandshakeBenchmarkResult | null>(null);
  const [loadingCrypto, setLoadingCrypto] = useState(false);

  // --- Shadow Mode State ---
  const [baselines, setBaselines] = useState<AppBaselineProfile[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<string>('com.example.flashlight');
  const [vector, setVector] = useState<HourlyUidVector>({
    bytesUpKb: 14,
    bytesDownKb: 30,
    distinctDomains: 2,
    asnEntropy: 0.44,
    nightBackgroundRatio: 0.02,
    wakeups: 1,
  });
  const [shadowResult, setShadowResult] = useState<ShadowEvaluationResult | null>(null);
  const [shadowError, setShadowError] = useState<string>('');

  // --- Registry API State ---
  const [registryApps, setRegistryApps] = useState<RegistryAppRecord[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>('app_flashlight_01');
  const [trustScore, setTrustScore] = useState<TrustScoreResponse | null>(null);
  const [newPkg, setNewPkg] = useState('com.acme.notes');
  const [newDomain, setNewDomain] = useState('acme-notes.example');
  const [newCert, setNewCert] = useState(
    '4b825dc642cb6eb9a060e54bf8d69288fbee49041234567890abcdef12345678'
  );
  const [registryFeedback, setRegistryFeedback] = useState<string>('');
  const [batchOutput, setBatchOutput] = useState<string>('');

  const loadCryptoState = async () => {
    try {
      const res = await fetch('/api/policy/active');
      if (!res.ok) throw new Error('Failed to load active crypto policy');
      const data = await res.json();
      setPublicKeyInfo(data.publicKey);
      setActivePolicy(data.activePolicy);
    } catch (err) {
      setPolicyError(err instanceof Error ? err.message : 'Unable to reach policy server.');
    }
  };

  const loadShadowBaselines = async () => {
    try {
      const res = await fetch('/api/shadow/baselines');
      if (!res.ok) throw new Error('Failed to load Shadow Mode baselines');
      const data = await res.json();
      setBaselines(data.baselines ?? []);
    } catch (err) {
      setShadowError(err instanceof Error ? err.message : 'Unable to reach Shadow Mode service.');
    }
  };

  const loadRegistryApps = async () => {
    try {
      const res = await fetch('/api/v1/apps');
      if (!res.ok) throw new Error('Failed to load Registry apps');
      const data = await res.json();
      setRegistryApps(data.apps ?? []);
    } catch (err) {
      setRegistryFeedback(err instanceof Error ? err.message : 'Unable to reach Registry API.');
    }
  };

  useEffect(() => {
    loadCryptoState();
    loadShadowBaselines();
    loadRegistryApps();
  }, []);

  useEffect(() => {
    if (!selectedAppId) return;
    fetch(`/api/v1/apps/${encodeURIComponent(selectedAppId)}/trust`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setTrustScore(data);
      })
      .catch(() => {});
  }, [selectedAppId, registryApps.length]);

  const handleIssueNextVersion = async () => {
    if (!activePolicy) return;
    setPolicyError('');
    setLoadingCrypto(true);
    try {
      const nextPayload: CryptoPolicyPayload = {
        ...activePolicy.payload,
        policy_version: activePolicy.payload.policy_version + 1,
        rollout: {
          cohort_pct: activePolicy.payload.rollout.cohort_pct === 5 ? 10 : 5,
          kill_after_h: 24,
        },
      };
      const res = await fetch('/api/policy/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextPayload),
      });
      const data = await res.json();
      if (!res.ok) {
        setPolicyError(data.error ?? 'Failed to sign policy.');
      } else {
        setActivePolicy(data);
        setVerifyResult(null);
      }
    } finally {
      setLoadingCrypto(false);
    }
  };

  const handleRunVerifyTest = async (mode: 'valid' | 'downgrade' | 'tamper') => {
    if (!activePolicy) return;
    setPolicyError('');
    const payloadCopy: CryptoPolicyPayload = JSON.parse(JSON.stringify(activePolicy.payload));
    let testInstalled = installedVersion;
    let label = `Valid Policy v${payloadCopy.policy_version}`;

    if (mode === 'downgrade') {
      testInstalled = payloadCopy.policy_version + 1;
      label = `Anti-Downgrade Test (device already on v${testInstalled})`;
    } else if (mode === 'tamper') {
      payloadCopy.kem = ['X25519'];
      label = 'Tampered Payload Test (removed ML-KEM-768 without re-signing)';
    }

    const res = await fetch('/api/policy/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        payload: payloadCopy,
        signatureBase64: activePolicy.signatureBase64,
        installedVersion: testInstalled,
        deviceAppBuild: deviceBuild,
      }),
    });
    const data: PolicyVerificationResult = await res.json();
    setVerifyLabel(label);
    setVerifyResult(data);
  };

  const handleRunHandshake = async () => {
    setLoadingCrypto(true);
    try {
      const res = await fetch('/api/handshake/benchmark', { method: 'POST' });
      const data: HandshakeBenchmarkResult = await res.json();
      setHandshake(data);
    } finally {
      setLoadingCrypto(false);
    }
  };

  const handleSelectShadowPkg = (pkg: string) => {
    setSelectedPkg(pkg);
    const found = baselines.find((b) => b.packageName === pkg);
    if (found && found.samples[0]) {
      setVector({ ...found.samples[0] });
    }
    setShadowResult(null);
  };

  const handleEvaluateShadow = async (overrideVector?: HourlyUidVector) => {
    setShadowError('');
    const payloadVec = overrideVector ?? vector;
    if (overrideVector) setVector(overrideVector);
    const res = await fetch('/api/shadow/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packageName: selectedPkg, vector: payloadVec }),
    });
    const data = await res.json();
    if (!res.ok) {
      setShadowError(data.error ?? 'Evaluation failed.');
    } else {
      setShadowResult(data);
    }
  };

  const handleRegisterApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistryFeedback('');
    const res = await fetch('/api/v1/apps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        package: newPkg,
        signing_cert_sha256: newCert,
        domain: newDomain,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRegistryFeedback(data.error ?? 'Registration failed.');
      return;
    }
    const created: RegistryAppRecord = data.app;
    // Automatically attach a starter declared manifest so the full flow works smoothly
    await fetch(`/api/v1/apps/${encodeURIComponent(created.id)}/manifest`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        package: created.package,
        signing_cert_sha256: created.signing_cert_sha256,
        versions: '>=1.0.0',
        endpoints: [{ domain: `api.${created.domain}`, purpose: 'sync' }],
        sdks: [],
        egress_p95_mb_day: 2,
        background_network: false,
      }),
    });
    await loadRegistryApps();
    setSelectedAppId(created.id);
    setRegistryFeedback(
      `Registered ${created.package} (${created.id}) and attached starter manifest for ${data.verificationChallenge}.`
    );
  };

  const handleRunBatchLookup = async () => {
    const pairs = [
      ...registryApps.slice(0, 3).map((a) => ({
        package: a.package,
        signing_cert_sha256: a.signing_cert_sha256,
      })),
      {
        package: 'com.unregistered.sideapp',
        signing_cert_sha256: '0000000000000000000000000000000000000000000000000000000000000000',
      },
    ];
    const res = await fetch('/api/v1/lookups:batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairs }),
    });
    const data = await res.json();
    setBatchOutput(JSON.stringify(data, null, 2));
  };

  return (
    <div className="space-y-8">
      {/* Header + Subsystem Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
            Running on Node.js + Express · Q1 2027 Foundation Prototype
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            VulZero Core Workbench — Full Stack
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Every runnable subsystem from the Q1 2027 – Q4 2028 roadmap running live on Express, plus ready-to-compile Rust, Kotlin, and Swift edge starter packages.
          </p>
        </div>

        <div className="cb-noscroll flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          {(
            [
              { id: 'crypto', label: 'Crypto & PQ' },
              { id: 'shadow', label: 'Shadow Mode' },
              { id: 'behavioral', label: 'Behavioral & Agents' },
              { id: 'voice', label: 'Voice & Peace' },
              { id: 'hive', label: 'Hive & Enterprise' },
              { id: 'registry', label: 'Registry API' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-xs ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scope Transparency Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-6 gap-y-1.5">
        <span>
          <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
            All 6 live backend engines running:
          </strong>{' '}
          Ed25519 Policy &amp; PQ Handshake · Shadow Mode MAD · Behavioral APK &amp; Agent Monitor · Voice Check &amp; k-Anon Peace Score · Hive DP/FL &amp; SIEM/MDM · Registry API v1
        </span>
        <span>
          <strong className="font-semibold text-slate-800 dark:text-slate-200">
            Native starter code scaffolded:
          </strong>{' '}
          Rust + UniFFI · Android VpnService · iOS NEPacketTunnelProvider (viewable under Hive &amp; Enterprise)
        </span>
      </div>

      {/* TAB 1: CRYPTO POLICY & ROSENPASS HANDSHAKE */}
      {activeTab === 'crypto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Signed Policy */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Signed Crypto Policy &amp; Key Ceremony
                </h2>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  Key fingerprint: {publicKeyInfo?.keyFingerprint ?? 'loading...'} ·{' '}
                  {publicKeyInfo?.algorithm ?? 'Ed25519'}
                </p>
              </div>
              <button
                type="button"
                disabled={loadingCrypto || !activePolicy}
                onClick={handleIssueNextVersion}
                className="px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                Sign Next Version (v{(activePolicy?.payload.policy_version ?? 17) + 1})
              </button>
            </div>

            {policyError && (
              <p className="text-xs text-rose-700 dark:text-rose-400 font-medium">{policyError}</p>
            )}

            {activePolicy && (
              <div className="space-y-4">
                <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{JSON.stringify(activePolicy.payload, null, 2)}</code>
                </pre>

                <div className="text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1 break-all">
                  <p>
                    <span className="text-slate-500">Signature (Ed25519 base64):</span>{' '}
                    <span className="text-slate-900 dark:text-slate-200">
                      {activePolicy.signatureBase64}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-500">Signed at:</span> {activePolicy.signedAt}
                  </p>
                </div>

                {/* Device Verifier Controls */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Run Client-Side Policy Verification Gate
                    </p>
                    <div className="flex items-center gap-4 text-xs font-mono">
                      <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <span>Installed v</span>
                        <input
                          type="number"
                          value={installedVersion}
                          onChange={(e) => setInstalledVersion(Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <span>Build</span>
                        <input
                          type="number"
                          value={deviceBuild}
                          onChange={(e) => setDeviceBuild(Number(e.target.value))}
                          className="w-20 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleRunVerifyTest('valid')}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Verify Active Policy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunVerifyTest('downgrade')}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-amber-800 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Simulate Downgrade Attack
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunVerifyTest('tamper')}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-rose-700 dark:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Simulate Tampered KEM
                    </button>
                  </div>

                  {verifyResult && (
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        {verifyResult.valid ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        )}
                        <span
                          className={
                            verifyResult.valid
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }
                        >
                          {verifyResult.valid ? 'ACCEPTED' : 'REJECTED'} · {verifyLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                        <span>Signature: {verifyResult.checks.signatureValid ? 'PASS' : 'FAIL'}</span>
                        <span>Compiled: {verifyResult.checks.algorithmsCompiled ? 'PASS' : 'FAIL'}</span>
                        <span>Anti-downgrade: {verifyResult.checks.antiDowngradePassed ? 'PASS' : 'FAIL'}</span>
                        <span>Not expired: {verifyResult.checks.notExpired ? 'PASS' : 'FAIL'}</span>
                        <span>Min build: {verifyResult.checks.minBuildSatisfied ? 'PASS' : 'FAIL'}</span>
                      </div>
                      {verifyResult.reasons.length > 0 && (
                        <ul className="text-xs text-rose-700 dark:text-rose-400 space-y-1 pt-1">
                          {verifyResult.reasons.map((r) => (
                            <li key={r}>· {r}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Rosenpass Handshake Benchmark */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Hybrid PQ Handshake Benchmark
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Executes live X25519 ECDH + HKDF-SHA-256 PSK derivation + ChaCha20-Poly1305 packet round-trip on the Node server.
              </p>
            </div>

            <button
              type="button"
              disabled={loadingCrypto}
              onClick={handleRunHandshake}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              <span>Run Live Handshake &amp; AEAD Probe</span>
            </button>

            {handshake ? (
              <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Measured CPU Time</dt>
                  <dd className="font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                    {handshake.cpuTimeMs} ms
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Derived WG PSK Fingerprint</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {handshake.derivedPskFingerprint}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Handshake Overhead</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {handshake.totalHandshakeOverheadBytes.toLocaleString()} B (1,184 pk + 1,088 ct + 32 X25519)
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">ChaCha20-Poly1305 Probe</dt>
                  <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {handshake.aeadRoundTripVerified ? 'Verified' : 'Failed'}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">PSK Rotation Cadence</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    Every {handshake.pskRotationIntervalSec} s
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Click &ldquo;Run Live Handshake &amp; AEAD Probe&rdquo; to generate ephemeral X25519 keys, bind the active policy version into HKDF-SHA-256, and verify ChaCha20-Poly1305 packet encryption.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SHADOW MODE BASELINE ENGINE */}
      {activeTab === 'shadow' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Hourly Per-UID Telemetry Vector
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Evaluate an observed app telemetry window against its Median + MAD baseline.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Android Package (UID)
                <select
                  value={selectedPkg}
                  onChange={(e) => handleSelectShadowPkg(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {baselines.map((b) => (
                    <option key={b.packageName} value={b.packageName}>
                      {b.packageName} (UID {b.uid} · {b.baselineSource})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {(
                  [
                    ['bytesUpKb', 'Egress Up (KB/hr)', 1],
                    ['bytesDownKb', 'Ingress Down (KB/hr)', 1],
                    ['distinctDomains', 'Distinct Domains', 1],
                    ['asnEntropy', 'ASN Entropy (bits)', 0.1],
                    ['nightBackgroundRatio', 'Night Ratio (0–1)', 0.05],
                    ['wakeups', 'Wakeups / hr', 1],
                  ] as const
                ).map(([field, label, step]) => (
                  <label key={field} className="block text-slate-600 dark:text-slate-400">
                    <span>{label}</span>
                    <input
                      type="number"
                      step={step}
                      min={0}
                      max={field === 'nightBackgroundRatio' ? 1 : undefined}
                      value={vector[field]}
                      onChange={(e) =>
                        setVector((prev) => ({ ...prev, [field]: Number(e.target.value) }))
                      }
                      className="mt-1 w-full px-2.5 py-1.5 font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleEvaluateShadow()}
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors cursor-pointer"
                >
                  Score Telemetry Vector
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleEvaluateShadow({
                      bytesUpKb: 1850,
                      bytesDownKb: 95,
                      distinctDomains: 18,
                      asnEntropy: 3.6,
                      nightBackgroundRatio: 0.85,
                      wakeups: 24,
                    })
                  }
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-rose-700 dark:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Inject Night Exfiltration Spike
                </button>
              </div>
              {shadowError && (
                <p className="text-xs text-rose-700 dark:text-rose-400">{shadowError}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Robust Z-Score &amp; Anomaly Verdict
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Formula: |0.6745 × (observed − median) / MAD| · Alert threshold ≥ 5.0 or ≥ 2 anomalous features
                </p>
              </div>
              {shadowResult && (
                <span
                  className={`text-sm font-mono font-semibold ${
                    shadowResult.verdict === 'Alert Triggered'
                      ? 'text-rose-700 dark:text-rose-400'
                      : shadowResult.verdict === 'Watchlist'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {shadowResult.verdict} · Score {shadowResult.anomalyScore}/100
                </span>
              )}
            </div>

            {shadowResult ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-3">Feature</th>
                      <th className="py-2.5 px-3 text-right">Observed</th>
                      <th className="py-2.5 px-3 text-right">Median</th>
                      <th className="py-2.5 px-3 text-right">MAD</th>
                      <th className="py-2.5 pl-3 text-right">Robust Z</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                    {shadowResult.features.map((f) => (
                      <tr key={f.feature}>
                        <td className="py-2.5 pr-3 font-sans text-slate-800 dark:text-slate-200">
                          {f.label}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-900 dark:text-slate-100">
                          {f.observed}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-500 dark:text-slate-400">
                          {f.median}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-500 dark:text-slate-400">
                          {f.mad}
                        </td>
                        <td
                          className={`py-2.5 pl-3 text-right font-semibold ${
                            f.anomalous
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {f.robustZ}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;Score Telemetry Vector&rdquo; or &ldquo;Inject Night Exfiltration Spike&rdquo; to evaluate against the server&apos;s Shadow Mode baseline store.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LIVE APP INNOCENCE REGISTRY API V1 */}
      {activeTab === 'registry' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* App List & Trust Score */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Registered Apps &amp; Live Trust Score (GET /api/v1/apps/:id/trust)
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {registryApps.length} registered
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {registryApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedAppId(app.id)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                      selectedAppId === app.id
                        ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {app.package}
                  </button>
                ))}
              </div>

              {trustScore && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-50">
                        {trustScore.package}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {trustScore.verified ? 'Verified signer' : 'Pending verification'} · Cert{' '}
                        {trustScore.signing_cert_sha256.slice(0, 12)}…
                      </p>
                    </div>
                    <p className="text-3xl font-bold font-mono tabular-nums text-teal-700 dark:text-teal-400">
                      {trustScore.score}
                      <span className="text-sm font-normal text-slate-400"> / 1000</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-slate-500 font-sans">Behavior Match</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {trustScore.components.declaredVsObserved} / 450
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-slate-500 font-sans">Signing Continuity</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {trustScore.components.signingContinuity} / 250
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-slate-500 font-sans">Publisher Age</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {trustScore.components.publisherAge} / 150
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-slate-500 font-sans">Incident History</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {trustScore.components.incidentHistory} / 150
                      </p>
                    </div>
                  </div>

                  {trustScore.undeclaredDomains.length > 0 && (
                    <p className="text-xs text-rose-700 dark:text-rose-400">
                      Undeclared drift observed: {trustScore.undeclaredDomains.join(', ')} (last drift{' '}
                      {trustScore.lastDriftAt})
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Batch Lookup Tester */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    Batch Lookup Probe (POST /api/v1/lookups:batch)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Supports up to 500 package + signing_cert_sha256 pairs per call.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunBatchLookup}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Run Batch Lookup
                </button>
              </div>
              {batchOutput && (
                <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-60 leading-relaxed">
                  <code>{batchOutput}</code>
                </pre>
              )}
            </div>
          </div>

          {/* Register New App Form */}
          <form
            onSubmit={handleRegisterApp}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Register Publisher App (POST /api/v1/apps)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Registers a package + 64-hex signing cert SHA-256 and attaches a starter manifest.
              </p>
            </div>

            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Android Package Name
              <input
                type="text"
                required
                value={newPkg}
                onChange={(e) => setNewPkg(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Publisher Domain (for /.well-known/vulzero-app.json)
              <input
                type="text"
                required
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Signing Certificate SHA-256 (64 hex chars)
              <input
                type="text"
                required
                value={newCert}
                onChange={(e) => setNewCert(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Register App &amp; Publish Manifest</span>
            </button>

            {registryFeedback && (
              <p className="text-xs text-teal-700 dark:text-teal-400 leading-relaxed">
                {registryFeedback}
              </p>
            )}
          </form>
        </div>
      )}
      {/* TAB 3: BEHAVIORAL & AGENT MONITOR */}
      {activeTab === 'behavioral' && <BehavioralAgentsPanel />}

      {/* TAB 4: VOICE CHECK & PEACE SCORE K-ANON */}
      {activeTab === 'voice' && <VoicePeacePanel />}

      {/* TAB 5: HIVE-MIND FL, RELEASE GATE, ENTERPRISE SIEM/MDM & NATIVE STARTERS */}
      {activeTab === 'hive' && <HiveEnterpriseNativePanel />}
    </div>
  );
}
