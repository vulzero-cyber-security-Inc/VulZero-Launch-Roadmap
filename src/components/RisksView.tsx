import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { CRITICAL_DEPENDENCIES, RISKS, type RiskItem, type RiskTrend } from '../data/roadmapData';
import { RiskBubbleChart } from './RiskBubbleChart';

type TrendFilter = 'All' | RiskTrend;

const TREND_CONFIG: Record<
  RiskTrend,
  {
    label: string;
    textVar: string;
    icon: typeof ArrowUp;
  }
> = {
  increased: {
    label: 'Increased',
    textVar: 'var(--vz-trend-up-text, #b91c1c)',
    icon: ArrowUp,
  },
  decreased: {
    label: 'Decreased',
    textVar: 'var(--vz-trend-down-text, #047857)',
    icon: ArrowDown,
  },
  stable: {
    label: 'Stable',
    textVar: 'var(--vz-trend-stable-text, #475569)',
    icon: ArrowRight,
  },
};

function formatSignedDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '0';
}

export function RisksView() {
  const [ownerFilter, setOwnerFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | 'High' | 'Medium'>('All');
  const [trendFilter, setTrendFilter] = useState<TrendFilter>('All');
  const [selectedRiskId, setSelectedRiskId] = useState<string | null>(null);

  const owners = ['All', ...Array.from(new Set(RISKS.map((r) => r.owner)))];

  const trendCounts = useMemo(() => {
    const counts: Record<RiskTrend, number> = { increased: 0, decreased: 0, stable: 0 };
    RISKS.forEach((r) => {
      counts[r.trend] += 1;
    });
    return counts;
  }, []);

  const filteredRisks: RiskItem[] = useMemo(
    () =>
      RISKS.filter((r) => {
        const matchOwner = ownerFilter === 'All' || r.owner === ownerFilter;
        const matchSeverity = severityFilter === 'All' || r.severity === severityFilter;
        const matchTrend = trendFilter === 'All' || r.trend === trendFilter;
        return matchOwner && matchSeverity && matchTrend;
      }),
    [ownerFilter, severityFilter, trendFilter]
  );

  const matchedIds = useMemo(() => new Set(filteredRisks.map((r) => r.id)), [filteredRisks]);

  const hasActiveFilters =
    ownerFilter !== 'All' || severityFilter !== 'All' || trendFilter !== 'All' || selectedRiskId !== null;

  const clearAllFilters = () => {
    setOwnerFilter('All');
    setSeverityFilter('All');
    setTrendFilter('All');
    setSelectedRiskId(null);
  };

  return (
    <div className="space-y-8">
      {/* D3 Impact vs Probability Bubble Chart with Edge Audit Trend Badges */}
      <RiskBubbleChart
        allRisks={RISKS}
        matchedIds={matchedIds}
        selectedId={selectedRiskId}
        onSelectRisk={setSelectedRiskId}
      />

      {/* Risk Filters (Owner, Severity, Audit Trend) + Table */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Owner Segmented Filter */}
            <div
              role="group"
              aria-label="Filter risks by owner"
              className="flex items-center gap-1 p-1 rounded-[14px] bg-[var(--cb-well)] border border-[var(--cb-line)] overflow-x-auto max-w-full"
            >
              {owners.map((owner) => {
                const active = ownerFilter === owner;
                return (
                  <button
                    key={owner}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOwnerFilter(owner)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm'
                        : 'cb-muted hover:text-[var(--cb-text)]'
                    }`}
                  >
                    {owner}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="cb-btn cb-btn-ghost cb-btn-sm whitespace-nowrap shrink-0"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Audit Trend Segmented Filter */}
            <div
              role="group"
              aria-label="Filter risks by audit trend"
              className="flex items-center gap-1 p-1 rounded-[14px] bg-[var(--cb-well)] border border-[var(--cb-line)] overflow-x-auto max-w-full"
            >
              <button
                type="button"
                aria-pressed={trendFilter === 'All'}
                onClick={() => setTrendFilter('All')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  trendFilter === 'All'
                    ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm'
                    : 'cb-muted hover:text-[var(--cb-text)]'
                }`}
              >
                All Trends ({RISKS.length})
              </button>
              {(['increased', 'decreased', 'stable'] as const).map((t) => {
                const active = trendFilter === t;
                const Icon = TREND_CONFIG[t].icon;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTrendFilter(t)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm'
                        : 'cb-muted hover:text-[var(--cb-text)]'
                    }`}
                  >
                    <Icon
                      size={12}
                      strokeWidth={2.5}
                      aria-hidden="true"
                      style={{ color: active ? 'currentColor' : TREND_CONFIG[t].textVar }}
                    />
                    <span>
                      {TREND_CONFIG[t].label} ({trendCounts[t]})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Severity Segmented Filter */}
            <div
              role="group"
              aria-label="Filter risks by severity"
              className="flex items-center gap-1 p-1 rounded-[14px] bg-[var(--cb-well)] border border-[var(--cb-line)] self-start"
            >
              {(['All', 'High', 'Medium'] as const).map((sev) => {
                const active = severityFilter === sev;
                return (
                  <button
                    key={sev}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm'
                        : 'cb-muted hover:text-[var(--cb-text)]'
                    }`}
                  >
                    {sev === 'All' ? 'All Severities' : `${sev} Priority`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="cb-pane overflow-hidden">
          {filteredRisks.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-medium">
                No risks match the active filter combination.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="cb-btn cb-btn-ink cb-btn-sm"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="cb-scroll overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[880px]">
                <thead>
                  <tr className="border-b border-[var(--cb-line)] bg-[var(--cb-surface-2)] text-xs font-semibold cb-muted">
                    <th className="py-3 px-4 w-52">Risk</th>
                    <th className="py-3 px-4 w-32 text-right">Prob / Impact</th>
                    <th className="py-3 px-4 w-36 text-right">Audit Trend</th>
                    <th className="py-3 px-4 w-44">Impact</th>
                    <th className="py-3 px-4">Mitigation Plan</th>
                    <th className="py-3 px-4 w-32 text-right">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cb-line)] text-xs">
                  {filteredRisks.map((item) => {
                    const isSelected = selectedRiskId === item.id;
                    const exposure = Math.round((item.probability * item.impactScore) / 100);
                    const delta = item.impactScore - item.previousImpactScore;
                    const trendMeta = TREND_CONFIG[item.trend];
                    const TrendIcon = trendMeta.icon;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedRiskId(isSelected ? null : item.id)}
                        className={`cb-row cursor-pointer transition-colors ${
                          isSelected ? 'bg-[var(--cb-primary-soft)]/50' : ''
                        }`}
                      >
                        <td className="py-4 px-4 align-top">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-[11px] font-bold uppercase text-[var(--cb-primary-ink)]">
                              {item.id}
                            </span>
                            <p className="text-sm font-semibold">{item.risk}</p>
                          </div>
                          <p
                            className="mt-1 font-mono font-medium"
                            style={{
                              color:
                                item.severity === 'High'
                                  ? 'var(--cb-primary-ink)'
                                  : 'var(--cb-muted)',
                            }}
                          >
                            {item.severity} priority · Exp {exposure}
                          </p>
                        </td>
                        <td className="py-4 px-4 align-top text-right font-mono tabular-nums whitespace-nowrap">
                          <span className="font-semibold">{item.probability}%</span>
                          <span className="cb-faint mx-1">/</span>
                          <span className="font-semibold">{item.impactScore}</span>
                        </td>
                        <td className="py-4 px-4 align-top text-right font-mono tabular-nums whitespace-nowrap">
                          <div
                            className="inline-flex items-center justify-end gap-1 font-semibold"
                            style={{ color: trendMeta.textVar }}
                          >
                            <TrendIcon size={12} strokeWidth={2.5} aria-hidden="true" />
                            <span>{trendMeta.label}</span>
                            <span>({formatSignedDelta(delta)})</span>
                          </div>
                          <p className="cb-faint mt-1 text-[11px]">
                            {item.previousImpactScore} → {item.impactScore}
                          </p>
                        </td>
                        <td className="py-4 px-4 align-top cb-muted leading-relaxed">
                          {item.impact}
                        </td>
                        <td className="py-4 px-4 align-top cb-muted leading-relaxed">
                          {item.mitigation}
                        </td>
                        <td className="py-4 px-4 align-top text-right font-mono font-medium whitespace-nowrap">
                          {item.owner}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Critical-Path Dependencies */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Critical-Path External Dependencies</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CRITICAL_DEPENDENCIES.map((dep) => (
            <article key={dep.category} className="cb-pane p-6 space-y-4">
              <div className="pb-3 border-b border-[var(--cb-line)]">
                <p className="text-xs font-mono text-[var(--cb-primary-ink)]">{dep.timing}</p>
                <h3 className="text-base font-semibold mt-1">{dep.category}</h3>
              </div>

              <ul className="space-y-2.5 text-xs cb-muted leading-relaxed">
                {dep.items.map((line) => (
                  <li key={line}>· {line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Planning Assumption Note */}
      <section className="border-t border-[var(--cb-line)] pt-5 text-xs cb-faint leading-relaxed">
        Dates and KPIs are planning targets. Platform limits reflect Android 14–16 and iOS 18–19 public APIs and should be re-verified on each annual OS release.
      </section>
    </div>
  );
}
