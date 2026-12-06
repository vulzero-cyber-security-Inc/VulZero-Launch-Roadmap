import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Minus,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { type LaunchMilestone, type SectionId } from '../data/roadmapData';
import { computeProjectHealthMetrics } from '../lib/projectHealth';
import { EXPO } from '../../components/ui/corbel-sales-dashboard';

interface CommandHealthSummaryProps {
  milestones: LaunchMilestone[];
  onNavigate: (section: SectionId, quarterId?: string) => void;
}

export function CommandHealthSummary({
  milestones,
  onNavigate,
}: CommandHealthSummaryProps) {
  const metrics = useMemo(() => computeProjectHealthMetrics(milestones), [milestones]);

  const statusColor =
    metrics.healthStatus === 'Healthy'
      ? 'var(--cb-up)'
      : metrics.healthStatus === 'On Track'
        ? 'var(--cb-primary)'
        : 'var(--cb-down)';

  return (
    <section
      aria-label="Project health, active risks, and upcoming priority milestones"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {/* 1. Aggregate Project Health */}
      <motion.article
        className="cb-pane flex flex-col justify-between gap-4 p-4 sm:p-5"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EXPO, delay: 0.04 }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="cb-faint flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em]">
              <Activity size={13} aria-hidden="true" style={{ color: statusColor }} />
              Aggregate Project Health
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-[32px]">
                {metrics.healthScore}
              </span>
              <span className="cb-faint font-mono text-xs tabular-nums">/ 100</span>
              <span
                className="ml-1 inline-flex items-center gap-1 text-xs font-semibold"
                style={{ color: statusColor }}
              >
                {metrics.healthStatus === 'Healthy' ? (
                  <CheckCircle2 size={13} aria-hidden="true" />
                ) : metrics.healthStatus === 'Watch' ? (
                  <AlertTriangle size={13} aria-hidden="true" />
                ) : null}
                {metrics.healthStatus}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="cb-btn cb-btn-ghost cb-btn-sm shrink-0"
          >
            Overview
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div
            role="progressbar"
            aria-label="Aggregate project health score"
            aria-valuenow={metrics.healthScore}
            aria-valuemin={0}
            aria-valuemax={100}
            className="cb-well h-2 w-full overflow-hidden rounded-full"
          >
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: statusColor }}
              initial={false}
              animate={{ width: `${metrics.healthScore}%` }}
              transition={{ duration: 0.65, ease: EXPO }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-[var(--cb-line)] pt-2.5 text-xs">
            <div className="min-w-0">
              <span className="cb-faint block text-[11px]">Execution Velocity</span>
              <span className="mt-0.5 block font-mono font-semibold tabular-nums">
                {metrics.weightedProgress}%{' '}
                <span className="cb-faint font-sans font-normal">
                  ({metrics.doneCount}/{metrics.totalMilestones} done)
                </span>
              </span>
            </div>
            <div className="min-w-0">
              <span className="cb-faint block text-[11px]">Net Audit Delta</span>
              <span
                className="mt-0.5 block font-mono font-semibold tabular-nums"
                style={{
                  color:
                    metrics.netImpactDelta < 0
                      ? 'var(--cb-up)'
                      : metrics.netImpactDelta > 0
                        ? 'var(--cb-down)'
                        : 'var(--cb-muted)',
                }}
              >
                {metrics.netImpactDelta > 0 ? `+${metrics.netImpactDelta}` : metrics.netImpactDelta}{' '}
                pts{' '}
                <span className="cb-faint font-sans font-normal">impact</span>
              </span>
            </div>
          </div>
        </div>
      </motion.article>

      {/* 2. Total Active Risks */}
      <motion.article
        className="cb-pane flex flex-col justify-between gap-4 p-4 sm:p-5"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EXPO, delay: 0.09 }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="cb-faint flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em]">
              <ShieldAlert size={13} aria-hidden="true" style={{ color: 'var(--cb-primary)' }} />
              Total Active Risks
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="font-mono text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-[32px]">
                {metrics.totalRisks}
              </span>
              <span className="cb-muted text-xs font-medium tabular-nums">
                <strong className="font-semibold text-[var(--cb-down)]">
                  {metrics.highRiskCount} High
                </strong>{' '}
                · {metrics.mediumRiskCount} Medium
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('risks')}
            className="cb-btn cb-btn-ghost cb-btn-sm shrink-0"
          >
            Risk Map
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-[var(--cb-down)]">
              <TrendingUp size={13} aria-hidden="true" />
              {metrics.increasedCount} Increased
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-[var(--cb-up)]">
              <TrendingDown size={13} aria-hidden="true" />
              {metrics.decreasedCount} Decreased
            </span>
            <span className="cb-muted inline-flex items-center gap-1 font-mono font-semibold tabular-nums">
              <Minus size={13} aria-hidden="true" />
              {metrics.stableCount} Stable
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2.5 text-xs">
            <span className="cb-faint">Mean Risk Exposure Index</span>
            <span className="font-mono font-semibold tabular-nums">
              {metrics.avgExposure} <span className="cb-faint font-normal">/ 100</span>
            </span>
          </div>
        </div>
      </motion.article>

      {/* 3. Upcoming High-Priority Milestones */}
      <motion.article
        className="cb-pane flex flex-col justify-between gap-3 p-4 sm:p-5 md:col-span-2 xl:col-span-1"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EXPO, delay: 0.14 }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="cb-faint flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em]">
              <CalendarClock size={13} aria-hidden="true" style={{ color: 'var(--cb-primary)' }} />
              Upcoming High-Priority Milestones
            </p>
            <p className="cb-muted mt-1 text-xs tabular-nums">
              {metrics.remainingCount > 0
                ? `${metrics.remainingMajorCount} major gate${metrics.remainingMajorCount === 1 ? '' : 's'} remaining · ${metrics.inProgressCount} active`
                : 'All 8 roadmap milestones delivered'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="cb-btn cb-btn-ghost cb-btn-sm shrink-0"
          >
            Roadmap
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        {metrics.upcomingPriority.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-[14px] bg-[var(--cb-glass-2)] px-3.5 py-3 text-xs shadow-[inset_0_0_0_1px_var(--cb-line)]">
            <CheckCircle2 size={16} className="shrink-0 text-[var(--cb-up)]" aria-hidden="true" />
            <span className="font-medium">
              All planned launch gates are marked Done — ready for production release.
            </span>
          </div>
        ) : (
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {metrics.upcomingPriority.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap', m.quarterId)}
                  className="cb-row flex w-full items-center justify-between gap-2.5 rounded-[12px] bg-[var(--cb-glass-2)] px-3 py-2 text-left shadow-[inset_0_0_0_1px_var(--cb-line)] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">{m.milestone}</p>
                    <p className="cb-faint mt-0.5 truncate font-mono text-[11px] tabular-nums">
                      {m.date} · {m.track}
                      {m.major ? ' · Major Gate' : ''}
                    </p>
                  </div>
                  <span
                    className="shrink-0 font-mono text-[11px] font-semibold"
                    style={{
                      color:
                        m.status === 'In Progress'
                          ? 'var(--cb-warn)'
                          : 'var(--cb-faint)',
                    }}
                  >
                    {m.status === 'In Progress' ? 'Active' : 'Planned'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </motion.article>
    </section>
  );
}
