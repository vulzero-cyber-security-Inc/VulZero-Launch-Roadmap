import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { ACCEPTANCE_GATES, DEVICE_LAB } from '../data/roadmapData';

export function CriteriaView() {
  const [selectedGateId, setSelectedGateId] = useState<string>('all');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetAll = () => setCheckedIds({});

  const totalItems = ACCEPTANCE_GATES.reduce((sum, g) => sum + g.items.length, 0);
  const completedCount = Object.values(checkedIds).filter(Boolean).length;

  const visibleGates =
    selectedGateId === 'all'
      ? ACCEPTANCE_GATES
      : ACCEPTANCE_GATES.filter((g) => g.id === selectedGateId);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Technical Acceptance Criteria
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Quantitative release exit gates across Closed Alpha, Public Beta, v1.0 Launch, and Enterprise GA. Mark items verified as lab benchmarks pass.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Verified: <strong className="text-slate-900 dark:text-slate-100">{completedCount}</strong> / {totalItems}
          </span>
          <button
            type="button"
            onClick={resetAll}
            disabled={completedCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sign-Offs</span>
          </button>
        </div>
      </div>

      {/* Reference Device Lab */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Reference Device Lab (6 Handsets)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            4 Android · 2 iOS · Benchmarked every release
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {DEVICE_LAB.map((device) => (
            <div key={device.name} className="p-4">
              <p className="text-xs font-mono text-teal-700 dark:text-teal-400">{device.os}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {device.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                {device.tier}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Gate Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto w-fit max-w-full">
        <button
          type="button"
          onClick={() => setSelectedGateId('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedGateId === 'all'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          All Gates ({totalItems})
        </button>
        {ACCEPTANCE_GATES.map((gate) => (
          <button
            key={gate.id}
            type="button"
            onClick={() => setSelectedGateId(gate.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedGateId === gate.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {gate.milestone} · {gate.date}
          </button>
        ))}
      </div>

      {/* Interactive Gate Tables */}
      <div className="space-y-6">
        {visibleGates.map((gate) => {
          const gateDone = gate.items.filter((i) => checkedIds[i.id]).length;
          return (
            <section
              key={gate.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-2 bg-slate-50/60 dark:bg-slate-900/60">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {gate.milestone}
                  </h3>
                  <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Target {gate.date}
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {gateDone} / {gate.items.length} verified
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-4 w-12">Check</th>
                      <th className="py-2.5 px-4">Acceptance Criterion</th>
                      <th className="py-2.5 px-4">Threshold / Target</th>
                      <th className="py-2.5 px-4 text-right">Verification Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {gate.items.map((item) => {
                      const isChecked = !!checkedIds[item.id];
                      return (
                        <tr
                          key={item.id}
                          onClick={() => toggleItem(item.id)}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={isChecked}
                              aria-label={`Mark ${item.criterion} as verified`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleItem(item.id);
                              }}
                              className={`w-5 h-5 rounded border flex items-center justify-center transition-colors cursor-pointer ${
                                isChecked
                                  ? 'bg-teal-700 border-teal-700 text-white dark:bg-teal-600 dark:border-teal-600'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5" />}
                            </button>
                          </td>
                          <td
                            className={`py-3.5 px-4 ${
                              isChecked
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {item.criterion}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold tabular-nums text-teal-700 dark:text-teal-400 whitespace-nowrap">
                            {item.metric}
                          </td>
                          <td className="py-3.5 px-4 text-right text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {item.method}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
