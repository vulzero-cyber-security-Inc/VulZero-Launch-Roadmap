import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, ChevronDown, FileText, Minus, RotateCcw, Shield } from 'lucide-react';
import {
  ASSETS,
  LAUNCH_MILESTONES,
  MVP_IN_SCOPE,
  MVP_OUT_SCOPE,
  type LaunchMilestone,
  type MilestoneStatus,
  type SectionId,
} from '../data/roadmapData';
import { exportRoadmapPdfReport } from '../lib/pdfReportExporter';

interface OverviewViewProps {
  milestones: LaunchMilestone[];
  onCycleMilestoneStatus: (id: string) => void;
  onResetMilestones: () => void;
  onNavigate: (section: SectionId, quarterId?: string) => void;
  onToast?: (message: string) => void;
}

export function OverviewView({
  milestones,
  onCycleMilestoneStatus,
  onResetMilestones,
  onNavigate,
  onToast,
}: OverviewViewProps) {
  const reduceMotion = useReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [pdfExporting, setPdfExporting] = useState(false);
  const [pdfDone, setPdfDone] = useState(false);
  const [trackFilter, setTrackFilter] = useState<
    'All' | 'Consumer' | 'Platform' | 'Enterprise' | 'Compliance'
  >('All');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const handleExportPdf = async () => {
    if (pdfExporting) return;
    setPdfExporting(true);
    try {
      const { filename, pageCount } = await exportRoadmapPdfReport(milestones);
      setPdfDone(true);
      window.setTimeout(() => setPdfDone(false), 1800);
      onToast?.(`Downloaded ${filename} (${pageCount} pages)`);
    } catch {
      onToast?.('Could not generate PDF report');
    } finally {
      setPdfExporting(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const allExpanded = milestones.length > 0 && expandedIds.size === milestones.length;
  const toggleExpandAll = () => {
    setExpandedIds(allExpanded ? new Set() : new Set(milestones.map((m) => m.id)));
  };

  const totalMilestones = milestones.length;
  const doneCount = milestones.filter((m) => m.status === 'Done').length;
  const inProgressCount = milestones.filter((m) => m.status === 'In Progress').length;
  const plannedCount = milestones.filter((m) => m.status === 'Planned').length;
  const completionPct =
    totalMilestones > 0 ? Math.round((doneCount / totalMilestones) * 100) : 0;

  // GSAP refs for smooth progress growth + pulse + theme-primary color-morph on 'Done'
  const barTrackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const shimmerRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const prevDoneCountRef = useRef<number>(doneCount);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const hasMountedBarRef = useRef<boolean>(false);

  useEffect(() => {
    const fillEl = fillRef.current;
    const trackEl = barTrackRef.current;
    if (!fillEl || !trackEl) return;

    const transitionedToDone = doneCount > prevDoneCountRef.current;
    prevDoneCountRef.current = doneCount;

    if (!hasMountedBarRef.current) {
      hasMountedBarRef.current = true;
      gsap.set(fillEl, { width: `${completionPct}%` });
      if (glowRef.current) {
        gsap.set(glowRef.current, { width: `${completionPct}%`, opacity: 0 });
      }
      return;
    }

    activeTlRef.current?.kill();

    if (reduceMotion) {
      gsap.set(fillEl, { width: `${completionPct}%`, clearProps: 'backgroundColor,boxShadow,transform' });
      if (glowRef.current) gsap.set(glowRef.current, { width: `${completionPct}%`, opacity: 0 });
      return;
    }

    const styles = window.getComputedStyle(trackEl);
    const themePrimary = styles.getPropertyValue('--cb-primary').trim() || '#e07000';
    const themePrimaryLight = styles.getPropertyValue('--cb-primary-2').trim() || '#f59e0b';
    const themeUp = styles.getPropertyValue('--cb-up').trim() || '#0f766e';
    const themeText = styles.getPropertyValue('--cb-text').trim() || '#0c0d0f';

    const tl = gsap.timeline({
      defaults: { overwrite: 'auto' },
    });
    activeTlRef.current = tl;

    // Always smoothly grow or shrink bar width
    tl.to(
      fillEl,
      {
        width: `${completionPct}%`,
        duration: 0.72,
        ease: 'power3.out',
      },
      0
    );

    if (transitionedToDone) {
      // Soft color-morph transition using theme's primary palette + pulse surge
      tl.fromTo(
        fillEl,
        {
          backgroundColor: themeUp,
          scaleY: 1,
          boxShadow: `0 0 0px 0px ${themePrimaryLight}`,
        },
        {
          backgroundColor: themePrimaryLight,
          scaleY: 1.32,
          boxShadow: `0 0 20px 3px ${themePrimaryLight}`,
          duration: 0.3,
          ease: 'power2.out',
        },
        0
      ).to(
        fillEl,
        {
          backgroundColor: themePrimary,
          scaleY: 1,
          boxShadow: `0 0 0px 0px transparent`,
          duration: 0.62,
          ease: 'power2.inOut',
          clearProps: 'backgroundColor,boxShadow,transform',
        },
        0.3
      );

      // Soft outer halo bloom tinted in theme's primary color
      if (glowRef.current) {
        tl.fromTo(
          glowRef.current,
          {
            width: `${completionPct}%`,
            backgroundColor: themePrimaryLight,
            scaleY: 1,
            opacity: 0.65,
          },
          {
            scaleY: 1.75,
            opacity: 0,
            duration: 0.85,
            ease: 'power2.out',
            clearProps: 'backgroundColor,transform',
          },
          0.04
        );
      }

      // Luminous leading shimmer sweep across the growing bar
      if (shimmerRef.current) {
        tl.fromTo(
          shimmerRef.current,
          { xPercent: -120, opacity: 0.9 },
          { xPercent: 280, opacity: 0, duration: 0.82, ease: 'power2.out' },
          0.04
        );
      }

      // Synchronized percentage readout color-morph & subtle pop
      if (pctRef.current) {
        tl.to(
          pctRef.current,
          {
            scale: 1.16,
            color: themePrimary,
            duration: 0.24,
            ease: 'power2.out',
          },
          0
        ).to(
          pctRef.current,
          {
            scale: 1,
            color: themeText,
            duration: 0.52,
            ease: 'power2.inOut',
            clearProps: 'color,transform',
          },
          0.26
        );
      }
    } else if (glowRef.current) {
      gsap.set(glowRef.current, { width: `${completionPct}%`, opacity: 0 });
    }

    return () => {
      tl.kill();
    };
  }, [completionPct, doneCount, reduceMotion]);

  const isModified = milestones.some((m, idx) => m.status !== LAUNCH_MILESTONES[idx]?.status);

  const filteredMilestones =
    trackFilter === 'All'
      ? milestones
      : milestones.filter((m) => m.track === trackFilter);

  const statusTextClass = (status: MilestoneStatus) => {
    if (status === 'Done') return 'text-emerald-700 dark:text-emerald-400';
    if (status === 'In Progress') return 'text-amber-700 dark:text-amber-400';
    return 'text-slate-600 dark:text-slate-400';
  };

  return (
    <div className="space-y-10">
      {/* Top Milestone Completion Progress Bar with Framer Motion Growth & 'Done' Pulse */}
      <section
        aria-label="Roadmap milestone completion"
        className="cb-pane p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-sm font-semibold">
                Milestone Completion
              </h2>
              <span className="text-xs font-mono tabular-nums cb-faint">
                {doneCount} of {totalMilestones} Done
              </span>
            </div>
            <p className="text-xs cb-muted mt-1">
              <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {doneCount} Done
              </span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
                {inProgressCount} In Progress
              </span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="font-mono tabular-nums cb-muted">
                {plannedCount} Planned
              </span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>Click any card to view notes, or tap status to update</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={toggleExpandAll}
              className="cb-btn cb-btn-ghost cb-btn-sm whitespace-nowrap shrink-0"
            >
              <span>{allExpanded ? 'Collapse notes' : 'Expand all notes'}</span>
            </button>
            <button
              type="button"
              disabled={pdfExporting}
              onClick={handleExportPdf}
              className="cb-btn cb-btn-sm whitespace-nowrap shrink-0"
            >
              {pdfDone ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{pdfExporting ? 'Generating…' : 'Export PDF'}</span>
            </button>
            {isModified && (
              <button
                type="button"
                onClick={onResetMilestones}
                className="cb-btn cb-btn-sm whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
            <span
              ref={pctRef}
              className="ml-1 text-2xl font-bold font-mono tabular-nums origin-right inline-block"
            >
              {completionPct}%
            </span>
          </div>
        </div>

        {/* Visual Progress Bar Track with GSAP Smooth Growth, Pulse & Theme Primary Color-Morph */}
        <div className="relative py-1">
          <div
            ref={barTrackRef}
            role="progressbar"
            aria-label="Completed milestones percentage"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative h-3 w-full rounded-full bg-[var(--cb-well)] shadow-[inset_0_0_0_1px_var(--cb-line)] overflow-visible"
          >
            {/* Outer Theme-Primary Glow Halo */}
            <div
              ref={glowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full opacity-0 blur-[3px]"
            />

            {/* Main GSAP-Animated Bar Fill */}
            <div
              ref={fillRef}
              className="relative h-full rounded-full overflow-hidden bg-[var(--cb-primary)] origin-left"
              style={{ width: `${completionPct}%` }}
            >
              <span
                ref={shimmerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full opacity-0"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.72) 50%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Expandable Milestone Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 items-start">
          {milestones.map((m) => {
            const isExpanded = expandedIds.has(m.id);
            return (
              <article
                key={m.id}
                className={`rounded-[14px] border transition-colors ${
                  isExpanded
                    ? 'border-[var(--cb-primary)] bg-[var(--cb-glass-3)] shadow-sm'
                    : 'border-[var(--cb-line)] hover:border-[var(--cb-line-2)] bg-[var(--cb-surface-2)] hover:bg-[var(--cb-glass-2)]'
                }`}
              >
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono tabular-nums cb-faint truncate">
                      {m.date} · {m.track}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCycleMilestoneStatus(m.id);
                      }}
                      title={`Cycle status for ${m.milestone} (Planned → In Progress → Done)`}
                      className={`px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md border border-[var(--cb-line-2)] bg-[var(--cb-surface)] hover:bg-[var(--cb-well)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${statusTextClass(m.status)}`}
                    >
                      {m.status === 'In Progress' ? 'Active' : m.status}
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`milestone-notes-${m.id}`}
                    onClick={() => toggleExpand(m.id)}
                    className="mt-2 flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                  >
                    <span className="text-xs font-semibold leading-snug group-hover:text-[var(--cb-primary-ink)] transition-colors">
                      {m.milestone}
                    </span>
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      className={`mt-0.5 shrink-0 cb-faint transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-[var(--cb-primary-ink)]' : ''
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      id={`milestone-notes-${m.id}`}
                      initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[var(--cb-line)] px-3 pb-3 pt-2.5 space-y-2.5 text-xs">
                        <p className="cb-muted leading-relaxed">{m.notes}</p>
                        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] font-mono">
                          <span className="cb-faint">{m.quarterId}</span>
                          <button
                            type="button"
                            onClick={() => onNavigate('roadmap', m.quarterId)}
                            className="inline-flex items-center gap-1 font-semibold text-[var(--cb-primary-ink)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Quarter plan</span>
                            <ArrowRight size={11} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </section>

      {/* Hero Split — items-stretch for balanced 2-column height */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
              Launch Roadmap · Q1 2027 – Q4 2028
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              Android first, iOS lite, platform in 2028.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Full consumer product ships on Android in October 2027, followed by VPN and Peace Score on iOS in November 2027. Three of six security engines rely on OS access iOS does not grant to consumer apps, so iOS parity arrives via MDM in Enterprise. Hive-Mind federated learning and the App Innocence Registry wait for fleet scale in 2028.
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('roadmap', 'Q4 2027')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Inspect Q1 2027 – Q4 2028 Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('engines')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Platform Reality Matrix</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[240px]">
          {!heroImgFailed ? (
            <img
              src={ASSETS.architectureHero}
              alt="Isometric schematic of VulZero mobile hardware enclave connected through a post-quantum cryptographic tunnel to a secure gateway"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800">
              <Shield className="w-10 h-10 text-teal-700 dark:text-teal-400 mb-3" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                VulZero Edge-to-Cloud Architecture
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Rust + UniFFI · X25519 + ML-KEM-768
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5">
            <p className="text-xs font-mono text-slate-200 tabular-nums">
              Rust Core + UniFFI · X25519MLKEM768 · ≤35 MB iOS Tunnel
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Summary Strip below hero split */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Consumer v1.0 GA</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 font-mono tabular-nums">
            Oct / Nov 2027
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
            Android Oct (Free + Pro $5) · iOS lite Nov
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Year-End 2027 Scale</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 font-mono tabular-nums">
            50k Installs
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
            3% Free-to-Pro conversion · 4.5+ store rating
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Q4 2028 Revenue Target</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 font-mono tabular-nums">
            $100k MRR
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
            40% enterprise mix · SOC 2 Type II closes
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Headcount Plan</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 font-mono tabular-nums">
            5 → 9 → ~16
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
            5 Q1 2027 · 9 at launch · ~16 end of 2028
          </p>
        </div>
      </section>

      {/* Launch Dates Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Launch Dates & Milestones
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Click any milestone row to jump directly to its quarter deliverables and KPIs.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
            {(['All', 'Consumer', 'Platform', 'Enterprise', 'Compliance'] as const).map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setTrackFilter(track)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  trackFilter === track
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Milestone</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Focus</th>
                  <th className="py-3 px-4 text-right">Target Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredMilestones.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onNavigate('roadmap', item.quarterId)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <span
                        className={
                          item.major
                            ? 'font-semibold text-slate-900 dark:text-slate-50'
                            : 'font-medium text-slate-800 dark:text-slate-200'
                        }
                      >
                        {item.milestone}
                      </span>
                      {item.major && (
                        <span className="ml-2 text-xs font-medium text-teal-700 dark:text-teal-400">
                          · Major release
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {item.track}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCycleMilestoneStatus(item.id);
                        }}
                        title="Click to cycle status (Planned → In Progress → Done)"
                        className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${statusTextClass(item.status)}`}
                      >
                        {item.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400 max-w-md">
                      {item.note}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      <span
                        className={
                          item.major
                            ? 'font-semibold text-teal-700 dark:text-teal-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {item.date}
                      </span>
                      <span className="ml-2 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                        →
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* MVP Scope: In vs Out */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            MVP Scope Definition (v1.0)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Strict boundary separating October/November 2027 launch deliverables from OS-blocked or fleet-scale capabilities.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* In Scope */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-baseline justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                In Scope for v1.0
              </h3>
              <span className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {MVP_IN_SCOPE.length} capabilities
              </span>
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {MVP_IN_SCOPE.map((item) => (
                <li key={item.title} className="py-3.5 flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {item.target}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Out of Scope */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Deferred / Out of Scope for v1.0
                </h3>
                <span className="text-xs font-mono tabular-nums text-amber-700 dark:text-amber-400">
                  {MVP_OUT_SCOPE.length} deferred
                </span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {MVP_OUT_SCOPE.map((item) => (
                  <li key={item.title} className="py-3.5 flex items-start gap-3">
                    <Minus className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.title}
                        </p>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {item.target}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                External Positioning Fix
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Replace <span className="font-mono text-slate-800 dark:text-slate-200">"watches syscalls"</span> with{' '}
                <span className="font-mono text-teal-700 dark:text-teal-400">"watches what the OS lets us see"</span>. Syscall and in-memory telemetry are only achievable via root, OEM (Knox), or Android Enterprise managed fleets.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
