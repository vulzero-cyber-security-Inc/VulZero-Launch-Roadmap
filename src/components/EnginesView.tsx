import { useState } from 'react';
import { ENGINE_SPECS, PLATFORM_REALITY } from '../data/roadmapData';

export function EnginesView() {
  const [platformView, setPlatformView] = useState<'both' | 'android' | 'ios'>('both');
  const [selectedEngineId, setSelectedEngineId] = useState<string>(ENGINE_SPECS[0].id);

  // Peace Score interactive calculator grounded in exact roadmap weights
  const [scoreOs, setScoreOs] = useState<'android' | 'ios'>('android');
  const [networkScore, setNetworkScore] = useState(92);
  const [appTrustScore, setAppTrustScore] = useState(86);
  const [identityScore, setIdentityScore] = useState(80);
  const [quantumScore, setQuantumScore] = useState(95);

  const selectedEngine =
    ENGINE_SPECS.find((e) => e.id === selectedEngineId) ?? ENGINE_SPECS[0];

  // Android: 0.35 network + 0.30 app trust + 0.20 identity + 0.15 quantum
  // iOS consumer: app trust inputs unavailable -> remaining 0.70 renormalised to 1.00 (0.50 / 0.286 / 0.214)
  const weights =
    scoreOs === 'android'
      ? { network: 0.35, appTrust: 0.3, identity: 0.2, quantum: 0.15 }
      : { network: 0.5, appTrust: 0.0, identity: 0.286, quantum: 0.214 };

  const compositeScore = Math.round(
    networkScore * weights.network +
      appTrustScore * weights.appTrust +
      identityScore * weights.identity +
      quantumScore * weights.quantum
  );

  const supportColor = (status: 'Full' | 'Partial' | 'Blocked') => {
    if (status === 'Full') return 'text-emerald-700 dark:text-emerald-400';
    if (status === 'Partial') return 'text-amber-700 dark:text-amber-400';
    return 'text-rose-700 dark:text-rose-400';
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Platform Reality & Engine Specifications
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            OS capability boundaries across Android 14–16 and iOS 18–19 public APIs that dictate product sequencing.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
          {(
            [
              { id: 'both', label: 'Compare Both' },
              { id: 'android', label: 'Android Only' },
              { id: 'ios', label: 'iOS Only' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPlatformView(opt.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                platformView === opt.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform Reality Matrix */}
      <section className="space-y-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-44">Engine</th>
                  {platformView !== 'ios' && (
                    <th className="py-3 px-4">Android (unrooted, Play)</th>
                  )}
                  {platformView !== 'android' && (
                    <th className="py-3 px-4">iOS (App Store)</th>
                  )}
                  <th className="py-3 px-4 w-56">Sequencing Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {PLATFORM_REALITY.map((row) => (
                  <tr key={row.engine} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 align-top font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {row.engine}
                    </td>
                    {platformView !== 'ios' && (
                      <td className="py-3.5 px-4 align-top leading-relaxed">
                        <span className={`font-semibold ${supportColor(row.androidSupport)}`}>
                          {row.androidSupport}
                        </span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="text-slate-700 dark:text-slate-300">
                          {row.androidDetail}
                        </span>
                      </td>
                    )}
                    {platformView !== 'android' && (
                      <td className="py-3.5 px-4 align-top leading-relaxed">
                        <span className={`font-semibold ${supportColor(row.iosSupport)}`}>
                          {row.iosSupport}
                        </span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="text-slate-700 dark:text-slate-300">
                          {row.iosDetail}
                        </span>
                      </td>
                    )}
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {row.decision}
                      </p>
                      {row.enterpriseUnlock && (
                        <p className="text-teal-700 dark:text-teal-400 mt-1">
                          Enterprise: {row.enterpriseUnlock}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Deep Engine Specifications Dossier */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            Engine Technical Specifications
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select an engine to inspect exact OS APIs, model sizes, and on-device data retention boundaries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Selector Rail */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
            {ENGINE_SPECS.map((spec) => {
              const active = spec.id === selectedEngine.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => setSelectedEngineId(spec.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-teal-50/80 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span className="text-sm font-medium">{spec.name}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {spec.category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Engine Detail */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                {selectedEngine.name}
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {selectedEngine.keyApis.join(' · ')}
              </span>
            </div>

            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Android Implementation
                </h4>
                <p className="text-sm text-slate-800 dark:text-slate-200 mt-1.5 leading-relaxed">
                  {selectedEngine.android}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  iOS Implementation & Constraints
                </h4>
                <p className="text-sm text-slate-800 dark:text-slate-200 mt-1.5 leading-relaxed">
                  {selectedEngine.ios}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  Kept Strictly On Device
                </h4>
                <p className="text-sm text-slate-800 dark:text-slate-200 mt-1.5 leading-relaxed">
                  {selectedEngine.keptOnDevice}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Peace Score Formula Explorer */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Peace Score Weighting Model
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Test pillar inputs under Android full weights (0.35 / 0.30 / 0.20 / 0.15) vs iOS consumer renormalised weights. Breach checks run via 5-character hash-prefix k-anonymity.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setScoreOs('android')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scoreOs === 'android'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Android Weights
            </button>
            <button
              type="button"
              onClick={() => setScoreOs('ios')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scoreOs === 'ios'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              iOS Renormalised
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            {[
              {
                label: 'Network Hygiene',
                weight: weights.network,
                value: networkScore,
                setValue: setNetworkScore,
                disabled: false,
              },
              {
                label: 'App Trust (Behavioral + APK)',
                weight: weights.appTrust,
                value: appTrustScore,
                setValue: setAppTrustScore,
                disabled: scoreOs === 'ios',
              },
              {
                label: 'Identity (k-anonymity breach check)',
                weight: weights.identity,
                value: identityScore,
                setValue: setIdentityScore,
                disabled: false,
              },
              {
                label: 'Quantum Readiness (PQ tunnel + policy)',
                weight: weights.quantum,
                value: quantumScore,
                setValue: setQuantumScore,
                disabled: false,
              },
            ].map((pillar) => (
              <div
                key={pillar.label}
                className={`space-y-1.5 ${pillar.disabled ? 'opacity-45' : ''}`}
              >
                <div className="flex items-baseline justify-between text-xs">
                  <label className="font-medium text-slate-800 dark:text-slate-200">
                    {pillar.label}
                    {pillar.disabled && (
                      <span className="ml-2 font-normal text-slate-500">
                        (unavailable on consumer iOS)
                      </span>
                    )}
                  </label>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    weight {(pillar.weight * 100).toFixed(1)}% · value {pillar.value}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={pillar.value}
                  disabled={pillar.disabled}
                  onChange={(e) => pillar.setValue(Number(e.target.value))}
                  aria-label={pillar.label}
                  className="w-full accent-teal-700 dark:accent-teal-500 cursor-pointer disabled:cursor-not-allowed"
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-8">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Computed Peace Score ({scoreOs === 'android' ? 'Android' : 'iOS Lite'})
            </p>
            <p className="text-5xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-2">
              {compositeScore}
              <span className="text-lg font-normal text-slate-400"> / 100</span>
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              {compositeScore >= 85
                ? 'Strong posture: active PQ hybrid tunnel, clean baseline egress, and minimal exposed credentials.'
                : compositeScore >= 65
                  ? 'Moderate posture: review anomalous app permissions or enable PQ-hybrid VPN.'
                  : 'Elevated risk: inspect flagged behavioral verdicts and identity exposure alerts.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
