import { useState } from 'react';
import { QUARTERS, type QuarterPlan } from '../data/roadmapData';

interface RoadmapViewProps {
  selectedQuarterId: string;
  onSelectQuarter: (quarterId: string) => void;
}

export function RoadmapView({ selectedQuarterId, onSelectQuarter }: RoadmapViewProps) {
  const [viewMode, setViewMode] = useState<'focus' | 'all' | 'tracks'>('focus');
  const [yearFilter, setYearFilter] = useState<'All' | '2027' | '2028'>('All');

  const visibleQuarters =
    yearFilter === 'All' ? QUARTERS : QUARTERS.filter((q) => q.year === yearFilter);

  const activeQuarter: QuarterPlan =
    QUARTERS.find((q) => q.id === selectedQuarterId) ?? QUARTERS[0];

  return (
    <div className="space-y-8">
      {/* Header + Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Quarter-by-Quarter Execution Plan
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Eight quarters from Q1 2027 incorporation through Q4 2028 SOC 2 Type II and $100k MRR.
          </p>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="cb-noscroll flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
            {(['All', '2027', '2028'] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-xs ${
                  yearFilter === yr
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {yr === 'All' ? '2027–2028' : yr}
              </button>
            ))}
          </div>

          <div className="cb-noscroll flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
            {(
              [
                { id: 'focus', label: 'Quarter Inspector' },
                { id: 'all', label: 'All Quarters' },
                { id: 'tracks', label: 'Parallel Tracks' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-xs ${
                  viewMode === mode.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quarter Strip Selector (always visible in focus mode) */}
      {viewMode === 'focus' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {QUARTERS.map((q) => {
              const isSelected = q.id === activeQuarter.id;
              const isDimmed = yearFilter !== 'All' && q.year !== yearFilter;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectQuarter(q.id)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-900 dark:text-slate-100'
                  } ${isDimmed ? 'opacity-45' : ''}`}
                >
                  <p
                    className={`text-xs font-mono tabular-nums font-semibold ${
                      isSelected ? 'text-teal-100' : 'text-teal-700 dark:text-teal-400'
                    }`}
                  >
                    {q.id}
                  </p>
                  <p className="text-xs font-medium mt-1 truncate">{q.phase}</p>
                </button>
              );
            })}
          </div>

          {/* Active Quarter Detail Surface */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400">
                  {activeQuarter.id}
                  {activeQuarter.milestoneTag ? ` · Target ${activeQuarter.milestoneTag}` : ''}
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                  {activeQuarter.phase}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={QUARTERS.findIndex((q) => q.id === activeQuarter.id) === 0}
                  onClick={() => {
                    const idx = QUARTERS.findIndex((q) => q.id === activeQuarter.id);
                    if (idx > 0) onSelectQuarter(QUARTERS[idx - 1].id);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Previous Quarter
                </button>
                <button
                  type="button"
                  disabled={
                    QUARTERS.findIndex((q) => q.id === activeQuarter.id) === QUARTERS.length - 1
                  }
                  onClick={() => {
                    const idx = QUARTERS.findIndex((q) => q.id === activeQuarter.id);
                    if (idx < QUARTERS.length - 1) onSelectQuarter(QUARTERS[idx + 1].id);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next Quarter
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Key Deliverables
                </h3>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {activeQuarter.deliverables.map((d, idx) => (
                    <li key={d} className="py-3 flex items-baseline gap-3 text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="leading-relaxed">{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Exit KPIs
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                    {activeQuarter.kpis.map((kpi) => (
                      <div key={kpi.metric} className="py-3 flex items-baseline justify-between gap-4">
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          {kpi.metric}
                        </span>
                        <span className="text-sm font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400 shrink-0">
                          {kpi.target}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Stream Breakdown
                  </h3>
                  <dl className="space-y-2.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 dark:text-slate-400 shrink-0">Android</dt>
                      <dd className="text-slate-800 dark:text-slate-200 text-right">
                        {activeQuarter.tracks.android}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 dark:text-slate-400 shrink-0">iOS</dt>
                      <dd className="text-slate-800 dark:text-slate-200 text-right">
                        {activeQuarter.tracks.ios}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 dark:text-slate-400 shrink-0">Platform / ML</dt>
                      <dd className="text-slate-800 dark:text-slate-200 text-right">
                        {activeQuarter.tracks.platform}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 dark:text-slate-400 shrink-0">Enterprise / Legal</dt>
                      <dd className="text-slate-800 dark:text-slate-200 text-right">
                        {activeQuarter.tracks.enterprise}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* All Quarters Grid Mode */}
      {viewMode === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleQuarters.map((q) => (
            <article
              key={q.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-400">
                      {q.id}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
                      {q.phase}
                    </h3>
                  </div>
                  {q.milestoneTag && (
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {q.milestoneTag}
                    </span>
                  )}
                </div>

                <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {q.deliverables.map((item) => (
                    <li key={item} className="leading-relaxed">
                      · {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {q.kpis.map((kpi) => (
                  <span key={kpi.metric} className="text-slate-600 dark:text-slate-400">
                    {kpi.metric}:{' '}
                    <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {kpi.target}
                    </strong>
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Parallel Tracks Matrix Mode */}
      {viewMode === 'tracks' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-32">Quarter</th>
                  <th className="py-3 px-4">Android</th>
                  <th className="py-3 px-4">iOS</th>
                  <th className="py-3 px-4">Platform, ML & Crypto</th>
                  <th className="py-3 px-4">Enterprise & Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {visibleQuarters.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => {
                      onSelectQuarter(q.id);
                      setViewMode('focus');
                    }}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                        {q.id}
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5">{q.phase}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top text-slate-800 dark:text-slate-200 leading-relaxed">
                      {q.tracks.android}
                    </td>
                    <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-300 leading-relaxed">
                      {q.tracks.ios}
                    </td>
                    <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-300 leading-relaxed">
                      {q.tracks.platform}
                    </td>
                    <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-300 leading-relaxed">
                      {q.tracks.enterprise}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
