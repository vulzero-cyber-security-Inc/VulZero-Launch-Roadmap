import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  HIVE_STAGES,
  REGISTRY_ENDPOINTS,
  REGISTRY_MANIFEST_JSON,
  RELEASE_GATE_STEPS,
} from '../data/roadmapData';

export function PlatformView() {
  const [activeStageId, setActiveStageId] = useState<'stage1' | 'stage2'>('stage1');
  const [copiedManifest, setCopiedManifest] = useState(false);

  const activeStage = HIVE_STAGES.find((s) => s.id === activeStageId) ?? HIVE_STAGES[0];

  const handleCopyManifest = () => {
    navigator.clipboard?.writeText(REGISTRY_MANIFEST_JSON).catch(() => {});
    setCopiedManifest(true);
    window.setTimeout(() => setCopiedManifest(false), 1800);
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Hive-Mind Pipeline & App Innocence Registry
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Two-stage fleet intelligence transitioning from differentially private sketches in Q3 2027 to Byzantine-resilient federated learning in Q1 2028, paired with an open publisher verification registry.
        </p>
      </div>

      {/* Hive-Mind Pipeline */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Hive-Mind Learning Stages
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Federated learning waits for ~50k active devices; v1 uses opt-in DP aggregates with OHTTP and hardware attestation.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setActiveStageId('stage1')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeStageId === 'stage1'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Stage 1 · DP Aggregates (Q3 2027)
            </button>
            <button
              type="button"
              onClick={() => setActiveStageId('stage2')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeStageId === 'stage2'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Stage 2 · Federated Learning (Q1 2028)
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
              {activeStage.timing}
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mt-1">
              {activeStage.name}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-3xl">
              {activeStage.summary}
            </p>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800">
            {activeStage.parameters.map((param) => (
              <div
                key={param.label}
                className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <dt className="sm:col-span-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {param.label}
                </dt>
                <dd className="sm:col-span-8 text-sm text-slate-900 dark:text-slate-100 font-mono text-xs sm:text-[13px]">
                  {param.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 5-Step Release Gate */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            Mandatory Rule & Model Release Gate
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Every detection rule and ML checkpoint must clear all five gates before reaching the fleet. Zero unreviewed rules ship.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          {RELEASE_GATE_STEPS.map((gate) => (
            <div key={gate.step} className="p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                  Gate {gate.step}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-2">
                  {gate.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {gate.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* App Innocence Registry API */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            App Innocence Registry API
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Verification combines <code className="font-mono text-xs text-slate-800 dark:text-slate-200">/.well-known/vulzero-app.json</code> on the publisher&apos;s domain with the Android signing-certificate SHA-256 or Apple Team ID. Fleet telemetry confirms the installed signer matches before trusting a manifest.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Manifest Example */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Publisher Manifest Schema
                </h3>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  /.well-known/vulzero-app.json
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyManifest}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedManifest ? (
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
              <code>{REGISTRY_MANIFEST_JSON}</code>
            </pre>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Auth & Tiering:
                </strong>{' '}
                OAuth 2.0 client credentials for automated tools; signed sessions for the developer portal. Free tier includes 10k lookups/day.
              </p>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Trust Score (0–1000):
                </strong>{' '}
                Computed from declared-vs-observed behavior match, signing certificate continuity, publisher age, and incident history.
              </p>
            </div>
          </div>

          {/* API Endpoints Table */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4">Endpoint</th>
                    <th className="py-3 px-4">Purpose</th>
                    <th className="py-3 px-4">Auth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {REGISTRY_ENDPOINTS.map((ep) => (
                    <tr key={ep.path} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 align-top font-mono whitespace-nowrap">
                        <span className="font-semibold text-teal-700 dark:text-teal-400">
                          {ep.method}
                        </span>{' '}
                        <span className="text-slate-900 dark:text-slate-100">{ep.path}</span>
                      </td>
                      <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-300 leading-relaxed">
                        {ep.purpose}
                      </td>
                      <td className="py-3.5 px-4 align-top text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {ep.auth}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
