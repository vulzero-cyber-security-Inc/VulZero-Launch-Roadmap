import { useEffect, useState } from 'react';
import { Check, Copy, Play, Upload } from 'lucide-react';
import type {
  ApkBehavioralInput,
  BehavioralScanResult,
  MonitoredAgentRecord,
} from '../core/behavioralEngine';
import type {
  PeaceScoreResponse,
  VoiceCheckResult,
  VoiceFeatureInput,
} from '../core/voiceAndPeace';
import type {
  DpReportResult,
  FlRoundResult,
  ReleaseCandidate,
} from '../core/hiveAndEnterprise';

/* ============================================================================
 * PANEL A: BEHAVIORAL MALWARE SCANNER & AI AGENT MONITOR
 * ========================================================================== */
export function BehavioralAgentsPanel() {
  const [scanInput, setScanInput] = useState<ApkBehavioralInput>({
    packageName: 'com.flash.optimizer.pro',
    installSource: 'sideloaded',
    accessibilityService: true,
    notificationListener: true,
    deviceAdmin: false,
    overlayPermission: true,
    dexClassLoader: true,
    inMemoryDexClassLoader: false,
    packedNativeLibs: false,
    reflectionApiCount: 28,
    dangerousPermissions: 9,
  });
  const [scanResult, setScanResult] = useState<BehavioralScanResult | null>(null);
  const [agents, setAgents] = useState<MonitoredAgentRecord[]>([]);
  const [iosChecklist, setIosChecklist] = useState<
    { id: string; item: string; reason: string }[]
  >([]);
  const [checkedIos, setCheckedIos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/agents')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setAgents(d.agents ?? []);
          setIosChecklist(d.iosChecklist ?? []);
        }
      })
      .catch(() => {});
  }, []);

  const runScan = async (override?: ApkBehavioralInput) => {
    const payload = override ?? scanInput;
    if (override) setScanInput(override);
    const res = await fetch('/api/behavioral/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setScanResult(await res.json());
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Android Behavioral &amp; APK Classifier
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Evaluates PackageManager, AppOps, overlay/accessibility flags, and DEX static loader signals.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block text-slate-700 dark:text-slate-300 font-medium">
              Package Name
              <input
                type="text"
                value={scanInput.packageName}
                onChange={(e) => setScanInput((p) => ({ ...p, packageName: e.target.value }))}
                className="mt-1 w-full px-3 py-1.5 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="block text-slate-700 dark:text-slate-300 font-medium">
              Install Source (getInstallSourceInfo)
              <select
                value={scanInput.installSource}
                onChange={(e) =>
                  setScanInput((p) => ({
                    ...p,
                    installSource: e.target.value as ApkBehavioralInput['installSource'],
                  }))
                }
                className="mt-1 w-full px-3 py-1.5 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="play_store">Google Play Store</option>
                <option value="oem_store">OEM Store</option>
                <option value="sideloaded">Sideloaded APK</option>
                <option value="unknown">Unknown / Missing Installer</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {(
                [
                  ['accessibilityService', 'Accessibility Service'],
                  ['notificationListener', 'Notification Listener'],
                  ['overlayPermission', 'Overlay Permission'],
                  ['deviceAdmin', 'Device Admin'],
                  ['dexClassLoader', 'DexClassLoader'],
                  ['inMemoryDexClassLoader', 'InMemoryDexClassLoader'],
                  ['packedNativeLibs', 'Packed Native .so'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={scanInput[key]}
                    onChange={(e) =>
                      setScanInput((p) => ({ ...p, [key]: e.target.checked }))
                    }
                    className="accent-teal-700 dark:accent-teal-500"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="block text-slate-600 dark:text-slate-400">
                Reflection Call Sites
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={scanInput.reflectionApiCount}
                  onChange={(e) =>
                    setScanInput((p) => ({ ...p, reflectionApiCount: Number(e.target.value) }))
                  }
                  className="mt-1 w-full px-2.5 py-1.5 font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block text-slate-600 dark:text-slate-400">
                Dangerous Permissions
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={scanInput.dangerousPermissions}
                  onChange={(e) =>
                    setScanInput((p) => ({ ...p, dangerousPermissions: Number(e.target.value) }))
                  }
                  className="mt-1 w-full px-2.5 py-1.5 font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => runScan()}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors cursor-pointer"
              >
                Run APK Scan
              </button>
              <button
                type="button"
                onClick={() =>
                  runScan({
                    packageName: 'org.thoughtcrime.securesms',
                    installSource: 'play_store',
                    accessibilityService: false,
                    notificationListener: false,
                    deviceAdmin: false,
                    overlayPermission: false,
                    dexClassLoader: false,
                    inMemoryDexClassLoader: false,
                    packedNativeLibs: false,
                    reflectionApiCount: 3,
                    dangerousPermissions: 3,
                  })
                }
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Load Clean Play App
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Classifier Verdict &amp; Feature Attribution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {scanResult?.model ?? 'LiteRT Static+Behavioral GBDT (<2 MB, <300 ms/APK target)'}
              </p>
            </div>
            {scanResult && (
              <span
                className={`text-sm font-mono font-semibold tabular-nums ${
                  scanResult.verdict === 'High Risk'
                    ? 'text-rose-700 dark:text-rose-400'
                    : scanResult.verdict === 'Suspicious'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {scanResult.verdict} · {scanResult.riskScore}/100 ({scanResult.inferenceTimeMs} ms)
              </span>
            )}
          </div>

          {scanResult ? (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {scanResult.signals.map((sig) => (
                <li key={sig.signal} className="py-2.5 flex items-baseline justify-between gap-4">
                  <div>
                    <p
                      className={`font-medium ${
                        sig.triggered
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {sig.signal}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {sig.detail}
                    </p>
                  </div>
                  <span
                    className={`font-mono font-semibold tabular-nums shrink-0 ${
                      sig.weight > 0
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    +{sig.weight}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click &ldquo;Run APK Scan&rdquo; to evaluate Android PackageManager, AppOps, and DEX static features.
            </p>
          )}
        </div>
      </div>

      {/* AI Agent Monitor (Android Inventory + iOS Guided Checklist) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              AI Agent Monitor — Android Inventory &amp; Egress vs Fleet Norm
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Agent</th>
                  <th className="py-2.5 px-4">Privileges / Diffs</th>
                  <th className="py-2.5 px-4 text-right">Egress / Norm</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {agents.map((a) => (
                  <tr key={a.packageName}>
                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{a.name}</p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {a.packageName}
                      </p>
                    </td>
                    <td className="py-3 px-4 align-top text-slate-600 dark:text-slate-300 space-y-1">
                      <p className="font-mono text-[11px]">
                        Accessibility: {a.accessibilityEnabled ? 'YES' : 'no'} · Notif:{' '}
                        {a.notificationListener ? 'YES' : 'no'}
                      </p>
                      {a.recentPermissionDiffs.map((diff) => (
                        <p key={diff} className="font-mono text-[11px] text-amber-700 dark:text-amber-400">
                          {diff}
                        </p>
                      ))}
                    </td>
                    <td className="py-3 px-4 align-top text-right font-mono tabular-nums whitespace-nowrap text-slate-800 dark:text-slate-200">
                      {a.dailyEgressMb} MB / {a.fleetNormMb} MB
                    </td>
                    <td
                      className={`py-3 px-4 align-top text-right font-mono font-semibold whitespace-nowrap ${
                        a.status === 'Review Required'
                          ? 'text-rose-700 dark:text-rose-400'
                          : a.status === 'Elevated'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {a.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              iOS Guided Agent Checklist
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Consumer iOS disallows app enumeration; users step through guided OS checks.
            </p>
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {iosChecklist.map((c) => {
              const done = !!checkedIos[c.id];
              return (
                <li key={c.id} className="py-2.5 flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => setCheckedIos((p) => ({ ...p, [c.id]: !p[c.id] }))}
                    className="mt-0.5 accent-teal-700 dark:accent-teal-500 cursor-pointer"
                  />
                  <div>
                    <p
                      className={`font-medium ${
                        done ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {c.item}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">{c.reason}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * PANEL B: VOICE CHECK (REAL AUDIO FEATURE EXTRACTION) & PEACE SCORE K-ANON
 * ========================================================================== */
export function VoicePeacePanel() {
  const [voiceResult, setVoiceResult] = useState<VoiceCheckResult | null>(null);
  const [audioStatus, setAudioStatus] = useState<string>('');

  // Peace Score k-anonymity state
  const [os, setOs] = useState<'android' | 'ios'>('android');
  const [network, setNetwork] = useState(92);
  const [appTrust, setAppTrust] = useState(88);
  const [quantum, setQuantum] = useState(96);
  const [identifierInput, setIdentifierInput] = useState('password');
  const [peaceResult, setPeaceResult] = useState<PeaceScoreResponse | null>(null);

  const runVoiceAnalysis = async (features: VoiceFeatureInput, label: string) => {
    setAudioStatus(label);
    const res = await fetch('/api/voice/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features),
    });
    if (res.ok) {
      setVoiceResult(await res.json());
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const arrayBuf = await file.arrayBuffer();
      const AudioCtx = window.AudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const channel = decoded.getChannelData(0);
      const len = Math.min(channel.length, decoded.sampleRate * 12);

      let sumSq = 0;
      let zcr = 0;
      let silentSamples = 0;
      for (let i = 1; i < len; i++) {
        const s = channel[i];
        sumSq += s * s;
        if ((s >= 0 && channel[i - 1] < 0) || (s < 0 && channel[i - 1] >= 0)) zcr++;
        if (Math.abs(s) < 0.01) silentSamples++;
      }
      const rmsEnergy = Math.sqrt(sumSq / Math.max(1, len));
      const zeroCrossingRate = zcr / Math.max(1, len);
      const silenceRatio = silentSamples / Math.max(1, len);

      // Compute block-level energy variation as a proxy for pitch/prosody variance
      const blockSize = Math.max(256, Math.floor(decoded.sampleRate * 0.1));
      const blockEnergies: number[] = [];
      for (let i = 0; i + blockSize <= len; i += blockSize) {
        let b = 0;
        for (let j = 0; j < blockSize; j++) b += Math.abs(channel[i + j]);
        blockEnergies.push(b / blockSize);
      }
      const meanB =
        blockEnergies.reduce((acc, v) => acc + v, 0) / Math.max(1, blockEnergies.length);
      const varB =
        blockEnergies.reduce((acc, v) => acc + (v - meanB) ** 2, 0) /
        Math.max(1, blockEnergies.length);
      const pitchVariance = Math.min(1, Math.sqrt(varB) / Math.max(0.01, meanB));
      const spectralFlatness = Math.min(1, Math.max(0.05, zeroCrossingRate * 1.9));

      await ctx.close();
      await runVoiceAnalysis(
        {
          durationSec: Number(decoded.duration.toFixed(1)),
          sampleRateHz: decoded.sampleRate,
          rmsEnergy: Number(rmsEnergy.toFixed(4)),
          zeroCrossingRate: Number(zeroCrossingRate.toFixed(4)),
          spectralFlatness: Number(spectralFlatness.toFixed(4)),
          pitchVariance: Number(pitchVariance.toFixed(4)),
          silenceRatio: Number(silenceRatio.toFixed(4)),
        },
        `Analyzed "${file.name}" on device (raw audio discarded immediately).`
      );
    } catch {
      setAudioStatus('Unable to decode audio file in browser; try a standard WAV/MP3/M4A clip.');
    }
  };

  const runPeaceKAnon = async () => {
    // Hash identifier strictly on client via Web Crypto SHA-1 and transmit ONLY 5-char prefix
    let prefix5: string | undefined;
    if (identifierInput.trim().length > 0 && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(identifierInput.trim());
      const digest = await window.crypto.subtle.digest('SHA-1', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
      prefix5 = hex.slice(0, 5);
    }

    const res = await fetch('/api/peace/compute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        os,
        network,
        appTrust,
        quantum,
        hashPrefix5: prefix5,
      }),
    });
    if (res.ok) {
      setPeaceResult(await res.json());
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Voice Check */}
      <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Voice Check — Shared Audio Anti-Spoofing
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Extracts acoustic features from an uploaded voice note in the browser and sends only feature stats (never raw audio). Outputs an advisory likelihood band.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Analyze Audio File</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              runVoiceAnalysis(
                {
                  durationSec: 8,
                  sampleRateHz: 16000,
                  rmsEnergy: 0.14,
                  zeroCrossingRate: 0.08,
                  spectralFlatness: 0.19,
                  pitchVariance: 0.44,
                  silenceRatio: 0.18,
                },
                'Evaluated natural human speech feature profile.'
              )
            }
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Test Human Voice Preset
          </button>
          <button
            type="button"
            onClick={() =>
              runVoiceAnalysis(
                {
                  durationSec: 12,
                  sampleRateHz: 16000,
                  rmsEnergy: 0.19,
                  zeroCrossingRate: 0.27,
                  spectralFlatness: 0.56,
                  pitchVariance: 0.11,
                  silenceRatio: 0.02,
                },
                'Evaluated synthetic TTS vocoder feature profile.'
              )
            }
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-rose-700 dark:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Test Synthetic TTS Preset
          </button>
        </div>

        {audioStatus && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{audioStatus}</p>
        )}

        {voiceResult && (
          <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p
                className={`text-sm font-semibold ${
                  voiceResult.likelihoodBand.startsWith('Elevated')
                    ? 'text-rose-700 dark:text-rose-400'
                    : voiceResult.likelihoodBand.startsWith('Uncertain')
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {voiceResult.likelihoodBand}
              </p>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {voiceResult.windowsAnalyzed} × 4 s windows · audio retained: false
              </span>
            </div>

            <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {voiceResult.indicators.map((ind) => (
                <div key={ind.metric} className="py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600 dark:text-slate-400">{ind.metric}</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100 text-right">
                    {ind.value} · <span className="text-slate-500">{ind.assessment}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {voiceResult.advisoryNote}
            </p>
          </div>
        )}
      </div>

      {/* Peace Score + k-Anonymity */}
      <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Peace Score + 5-Char k-Anonymity Breach Check
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Hashes credential locally with Web Crypto SHA-1 and sends only the first 5 hex chars to the server.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-2">
            {(['android', 'ios'] as const).map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => setOs(plat)}
                className={`px-3 py-1.5 font-medium rounded-md border cursor-pointer ${
                  os === plat
                    ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {plat === 'android' ? 'Android Full Weights' : 'iOS Renormalised'}
              </button>
            ))}
          </div>

          <label className="block text-slate-700 dark:text-slate-300 font-medium">
            Test Credential / Email (try &ldquo;password&rdquo; for prefix 5BAA6 hit vs any unique string)
            <input
              type="text"
              value={identifierInput}
              onChange={(e) => setIdentifierInput(e.target.value)}
              className="mt-1 w-full px-3 py-1.5 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className="text-slate-600 dark:text-slate-400">
              Network
              <input
                type="number"
                min={0}
                max={100}
                value={network}
                onChange={(e) => setNetwork(Number(e.target.value))}
                className="mt-1 w-full px-2 py-1.5 font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className={`text-slate-600 dark:text-slate-400 ${os === 'ios' ? 'opacity-45' : ''}`}>
              App Trust
              <input
                type="number"
                min={0}
                max={100}
                disabled={os === 'ios'}
                value={appTrust}
                onChange={(e) => setAppTrust(Number(e.target.value))}
                className="mt-1 w-full px-2 py-1.5 font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="text-slate-600 dark:text-slate-400">
              Quantum
              <input
                type="number"
                min={0}
                max={100}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
                className="mt-1 w-full px-2 py-1.5 font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={runPeaceKAnon}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
          >
            Compute Peace Score via k-Anonymity
          </button>
        </div>

        {peaceResult && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-baseline justify-between">
              <span className="text-slate-500 dark:text-slate-400">
                Composite Peace Score ({peaceResult.os.toUpperCase()})
              </span>
              <span className="text-3xl font-bold font-mono tabular-nums text-teal-700 dark:text-teal-400">
                {peaceResult.compositeScore} / 100
              </span>
            </div>
            <p className="font-mono text-slate-700 dark:text-slate-300">
              Prefix transmitted: <strong>{peaceResult.kAnonymityCheck.prefixSent ?? 'none'}</strong> ·
              Matched breach suffixes: {peaceResult.kAnonymityCheck.matchedSuffixCount} · Identity pillar:{' '}
              {peaceResult.identityScore}/100
            </p>
            <p className="text-slate-500 dark:text-slate-400">{peaceResult.kAnonymityCheck.note}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * PANEL C: HIVE-MIND FL, RELEASE GATE, ENTERPRISE SIEM/MDM & NATIVE STARTERS
 * ========================================================================== */
export function HiveEnterpriseNativePanel() {
  // DP + FL state
  const [dpEpsilon, setDpEpsilon] = useState(0.8);
  const [dpAttested, setDpAttested] = useState(true);
  const [dpResult, setDpResult] = useState<DpReportResult | null>(null);

  const [byzantinePct, setByzantinePct] = useState(10);
  const [flResult, setFlResult] = useState<FlRoundResult | null>(null);

  // Release Gate state
  const [releases, setReleases] = useState<ReleaseCandidate[]>([]);
  const [reviewerName, setReviewerName] = useState('threat-lead-3');
  const [releaseMsg, setReleaseMsg] = useState('');

  // Enterprise SIEM + MDM state
  const [siemFormat, setSiemFormat] = useState<'cef' | 'splunk' | 'sentinel'>('cef');
  const [siemData, setSiemData] = useState<{
    cef: string;
    splunkHec: unknown;
    sentinelRecord: unknown;
  } | null>(null);
  const [mdmDomain, setMdmDomain] = useState('acme-corp.example');
  const [mdmData, setMdmData] = useState<{
    iosMobileConfig: string;
    androidEnterpriseConfig: unknown;
  } | null>(null);

  // Native starter viewer state
  const [nativeKey, setNativeKey] = useState<'rust' | 'cargo' | 'android' | 'ios'>('rust');
  const [nativeCode, setNativeCode] = useState<{ path: string; content: string } | null>(null);
  const [copiedNative, setCopiedNative] = useState(false);

  const fetchReleases = async () => {
    const res = await fetch('/api/hive/releases');
    if (res.ok) {
      const d = await res.json();
      setReleases(d.releases ?? []);
    }
  };

  useEffect(() => {
    fetchReleases();
  }, []);

  useEffect(() => {
    fetch(`/api/native/file/${nativeKey}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setNativeCode(d);
      })
      .catch(() => {});
  }, [nativeKey]);

  const submitDp = async () => {
    const res = await fetch('/api/hive/dp-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceKeyHash: 'dev_demo_pixel9_01',
        attested: dpAttested,
        epsilon: dpEpsilon,
        rawMetricValue: 4.2,
        metricName: 'egress_p95_mb_day',
      }),
    });
    if (res.ok) setDpResult(await res.json());
  };

  const runFl = async () => {
    const res = await fetch('/api/hive/fl-round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        totalClients: 1200,
        byzantinePct,
        clipNorm: 2.0,
        trimBeta: 0.1,
      }),
    });
    if (res.ok) setFlResult(await res.json());
  };

  const advanceRelease = async (id: string) => {
    setReleaseMsg('');
    const res = await fetch(`/api/hive/releases/${encodeURIComponent(id)}/advance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewer: reviewerName }),
    });
    const d = await res.json();
    if (!res.ok) {
      setReleaseMsg(d.error ?? 'Blocked by release gate.');
    } else {
      setReleaseMsg(`Advanced ${d.candidate.bundleName} to ${d.candidate.stage}.`);
      fetchReleases();
    }
  };

  const generateSiem = async () => {
    const res = await fetch('/api/enterprise/siem-export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: 'pixel9-ent-0482',
        os: 'Android',
        packageName: 'ai.openagent.automator',
        severity: 8,
        summary: 'Undeclared night egress spike exceeded 5.0 robust z-score',
      }),
    });
    if (res.ok) setSiemData(await res.json());
  };

  const generateMdm = async () => {
    const res = await fetch(
      `/api/enterprise/mdm-profile?domain=${encodeURIComponent(mdmDomain)}`
    );
    if (res.ok) setMdmData(await res.json());
  };

  const copyNative = () => {
    if (!nativeCode) return;
    navigator.clipboard?.writeText(nativeCode.content).catch(() => {});
    setCopiedNative(true);
    window.setTimeout(() => setCopiedNative(false), 1600);
  };

  return (
    <div className="space-y-8">
      {/* Row 1: Hive-Mind DP Sketcher & Byzantine FL Round */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Hive Stage 1 — Local DP Sketch + OHTTP Gate
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Enforces ε ≤ 1/report, ≤ 4 ε/device/day, 24 reports/day cap, and hardware attestation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <span>Report ε</span>
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={1.5}
                value={dpEpsilon}
                onChange={(e) => setDpEpsilon(Number(e.target.value))}
                className="w-20 px-2 py-1 font-mono tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </label>
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={dpAttested}
                onChange={(e) => setDpAttested(e.target.checked)}
                className="accent-teal-700 dark:accent-teal-500"
              />
              <span>Play Integrity / App Attest Token</span>
            </label>
            <button
              type="button"
              onClick={submitDp}
              className="px-3.5 py-1.5 font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 rounded-lg cursor-pointer"
            >
              Send DP Sketch
            </button>
          </div>

          {dpResult && (
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs space-y-1 font-mono">
              <p
                className={
                  dpResult.accepted
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-rose-700 dark:text-rose-400 font-semibold'
                }
              >
                {dpResult.accepted
                  ? `ACCEPTED via OHTTP · Privatized: ${dpResult.privatizedValue} (Laplace noise ${dpResult.noiseAdded})`
                  : `REJECTED · ${dpResult.reason}`}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Daily budget used: {dpResult.dailyEpsilonUsed} / {dpResult.dailyEpsilonLimit} ε ·
                Reports: {dpResult.reportsUsedToday} / {dpResult.dailyReportLimit}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Hive Stage 2 — Byzantine-Resilient FL Round (1,200 Clients)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Compares naive averaging vs L2 norm clipping + coordinate-wise trimmed mean (β=10%) under Byzantine poisoning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <span>Byzantine clients: {byzantinePct}%</span>
              <input
                type="range"
                min={0}
                max={25}
                value={byzantinePct}
                onChange={(e) => setByzantinePct(Number(e.target.value))}
                className="accent-teal-700 dark:accent-teal-500 cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={runFl}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Simulate FL Round</span>
            </button>
          </div>

          {flResult && (
            <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums pt-1">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <p className="font-sans text-slate-500">Naive Mean Accuracy Drop</p>
                <p className="text-lg font-bold text-rose-700 dark:text-rose-400 mt-0.5">
                  -{flResult.naiveAccuracyDropPts} pts
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <p className="font-sans text-slate-500">Trimmed Mean (β=10%) Drop</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  -{flResult.trimmedAccuracyDropPts} pts{' '}
                  <span className="text-xs font-normal">
                    ({flResult.meetsEnterpriseGate ? 'PASS ≤1 pt' : 'FAIL'})
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Two-Person Release Gate */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              5-Step Model &amp; Rule Release Gate (reviewer ≠ author)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try setting reviewer equal to the bundle author to test server-side 2-person enforcement.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
            <span>Reviewer ID:</span>
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        {releaseMsg && (
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">{releaseMsg}</p>
        )}

        <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
          {releases.map((rel) => (
            <div
              key={rel.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {rel.bundleName} (v{rel.version})
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Author: <span className="font-mono">{rel.author}</span> · Reviewer:{' '}
                  <span className="font-mono">{rel.reviewer ?? 'pending'}</span> · Holdout FP Δ:{' '}
                  <span className="font-mono">+{rel.holdoutFpDeltaPct}%</span> · Stage:{' '}
                  <strong className="text-teal-700 dark:text-teal-400">{rel.stage}</strong>
                </p>
              </div>
              <button
                type="button"
                disabled={rel.stage === '100% Fleet'}
                onClick={() => advanceRelease(rel.id)}
                className="px-3 py-1.5 font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {rel.stage === '2-Person Review' ? 'Sign & Promote to 1% Canary' : 'Promote Stage'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Enterprise SIEM & MDM Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Enterprise SIEM Exporter (CEF / Splunk / Sentinel)
            </h2>
            <button
              type="button"
              onClick={generateSiem}
              className="px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 rounded-lg cursor-pointer"
            >
              Generate SIEM Payloads
            </button>
          </div>
          {siemData && (
            <div className="space-y-3">
              <div className="flex gap-1.5 text-xs">
                {(['cef', 'splunk', 'sentinel'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setSiemFormat(fmt)}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      siemFormat === fmt
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {fmt === 'cef' ? 'Syslog / CEF' : fmt === 'splunk' ? 'Splunk HEC' : 'Sentinel'}
                  </button>
                ))}
              </div>
              <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>
                  {siemFormat === 'cef'
                    ? siemData.cef
                    : JSON.stringify(
                        siemFormat === 'splunk' ? siemData.splunkHec : siemData.sentinelRecord,
                        null,
                        2
                      )}
                </code>
              </pre>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Enterprise MDM Profile Generator
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={mdmDomain}
                onChange={(e) => setMdmDomain(e.target.value)}
                aria-label="Organization domain"
                className="w-40 px-2.5 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={generateMdm}
                className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg cursor-pointer"
              >
                Build Configs
              </button>
            </div>
          </div>
          {mdmData && (
            <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-56 leading-relaxed">
              <code>{mdmData.iosMobileConfig}</code>
            </pre>
          )}
        </div>
      </div>

      {/* Row 4: Native Edge Starter Source Viewer */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Native Edge Starter Codebases (Ready for Rust / Android Studio / Xcode)
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {nativeCode?.path ?? 'native/rust-core/src/lib.rs'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['rust', 'Rust Core (lib.rs)'],
                ['cargo', 'Cargo.toml'],
                ['android', 'Android VpnService.kt'],
                ['ios', 'iOS PacketTunnel.swift'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setNativeKey(k)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  nativeKey === k
                    ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={copyNative}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {copiedNative ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedNative ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
          <code>{nativeCode?.content ?? 'Loading native starter source...'}</code>
        </pre>
      </div>
    </div>
  );
}
