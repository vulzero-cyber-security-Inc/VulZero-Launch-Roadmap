import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  Cpu,
  Download,
  FileText,
  RotateCcw,
  Shield,
  Smartphone,
  Terminal,
} from 'lucide-react';
import {
  BACK,
  Count,
  Delta,
  EXPO,
  Equaliser,
  Gauge,
  IN_OUT,
  InfoDot,
  Land,
  MiniBars,
  MiniRing,
  Segmented,
  Sheet,
  Sparkline,
  fillY,
  useSize,
} from '@/components/ui/corbel-sales-dashboard';
import {
  LAUNCH_MILESTONES,
  type LaunchMilestone,
  type SectionId,
} from '../data/roadmapData';
import { CommandHealthSummary } from './CommandHealthSummary';
import { exportRoadmapPdfReport } from '../lib/pdfReportExporter';

type FleetScope = 'all' | 'android' | 'ios';

const FLEET_SCOPES: { id: FleetScope; label: string }[] = [
  { id: 'all', label: 'All Fleet' },
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iOS' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CURRENT_MONTH_IDX = 9; // Oct (v1.0 Android GA anchor)

// Monthly active fleet in thousands (2027 ramp -> 2028 scale)
const FLEET_TRAJECTORY: Record<'android' | 'ios', Record<'2027' | '2028', number[]>> = {
  android: {
    '2027': [0.2, 0.4, 0.8, 1.2, 2.5, 4.8, 7.2, 9.6, 14.5, 26.4, 34.8, 41.2],
    '2028': [48.5, 56.2, 64.0, 71.8, 79.4, 88.2, 96.5, 108.4, 118.0, 129.5, 141.0, 156.0],
  },
  ios: {
    '2027': [0.0, 0.0, 0.1, 0.2, 0.4, 0.8, 1.4, 2.6, 4.2, 6.8, 11.4, 14.8],
    '2028': [18.2, 22.4, 26.1, 30.8, 35.4, 41.0, 47.6, 54.2, 60.8, 68.5, 75.2, 84.0],
  },
};

function getSeries(scope: FleetScope, year: '2027' | '2028'): number[] {
  if (scope !== 'all') return FLEET_TRAJECTORY[scope][year].slice();
  return FLEET_TRAJECTORY.android[year].map((v, i) => +(v + (FLEET_TRAJECTORY.ios[year][i] ?? 0)).toFixed(1));
}

function getAxisMax(scope: FleetScope, year: '2027' | '2028') {
  const top = Math.max(...getSeries(scope, year)) * 1.08;
  const step = [10, 15, 20, 25, 40, 50, 60, 75].find((s) => s * 4 >= top) ?? 75;
  return step * 4;
}

const KPI_DATA: Record<
  FleetScope,
  {
    devices: number;
    devicesD: number;
    handshakesHr: number;
    handshakesD: number;
    shadowPct: number;
    shadowD: number;
    blocked30d: number;
    blockedD: number;
    peaceScore: number;
    peaceD: number;
    note: [string, string];
    eq: number[];
  }
> = {
  all: {
    devices: 56040,
    devicesD: 0.194,
    handshakesHr: 184200,
    handshakesD: 0.148,
    shadowPct: 0.84,
    shadowD: 0.052,
    blocked30d: 4218,
    blockedD: -0.064,
    peaceScore: 88,
    peaceD: 4,
    note: [
      'Fleet posture ahead of Q4 target',
      'X25519 + ML-KEM-768 PSK rotation holds at 98.4% fleet coverage with <1 alert/user/wk.',
    ],
    eq: [0.46, 0.58, 0.52, 0.72, 0.64, 0.78, 0.62, 0.86, 0.74, 0.92],
  },
  android: {
    devices: 41220,
    devicesD: 0.228,
    handshakesHr: 138900,
    handshakesD: 0.162,
    shadowPct: 0.89,
    shadowD: 0.061,
    blocked30d: 3490,
    blockedD: -0.082,
    peaceScore: 92,
    peaceD: 5,
    note: [
      'Full 6-engine coverage active',
      'Per-UID VpnService attribution at 98.7% accuracy; APK GBDT scan averaging 210 ms.',
    ],
    eq: [0.54, 0.68, 0.62, 0.82, 0.74, 0.88, 0.76, 0.92, 0.84, 0.98],
  },
  ios: {
    devices: 14820,
    devicesD: 0.114,
    handshakesHr: 45300,
    handshakesD: 0.105,
    shadowPct: 0.72,
    shadowD: 0.034,
    blocked30d: 728,
    blockedD: -0.028,
    peaceScore: 81,
    peaceD: 2,
    note: [
      'iOS Lite inside 35 MB tunnel ceiling',
      'Device-level Shadow Mode and Voice Check Core ML live; per-app VPN unlocks via MDM.',
    ],
    eq: [0.34, 0.44, 0.4, 0.56, 0.5, 0.62, 0.48, 0.68, 0.6, 0.74],
  },
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYPARTS = ['12 AM – 6 AM', '6 AM – 12 PM', '12 PM – 6 PM', '6 PM – 12 AM'];
const DAYPART_SHORT = ['12–6a', '6a–12p', '12–6p', '6p–12a'];

const ANOMALY_HEAT: Record<'android' | 'ios', number[][]> = {
  android: [
    [142, 168, 155, 190, 210, 128, 118],
    [84, 92, 108, 96, 115, 76, 68],
    [112, 124, 138, 146, 152, 98, 92],
    [186, 204, 228, 215, 240, 164, 148],
  ],
  ios: [
    [28, 32, 30, 38, 42, 24, 22],
    [18, 22, 24, 20, 26, 16, 14],
    [26, 28, 34, 32, 38, 22, 20],
    [42, 46, 52, 48, 54, 34, 30],
  ],
};

function getAnomalyHeat(scope: FleetScope) {
  if (scope !== 'all') return ANOMALY_HEAT[scope];
  return ANOMALY_HEAT.android.map((row, r) =>
    row.map((val, c) => val + (ANOMALY_HEAT.ios[r]?.[c] ?? 0))
  );
}

function getDistribution(scope: FleetScope) {
  if (scope === 'android') {
    return {
      total: 41220,
      delta: 0.228,
      label: 'Android Tier Mix',
      parts: [
        { label: 'Free (Local VPN)', value: 31450 },
        { label: 'Pro PQ ($5/mo)', value: 6420 },
        { label: 'Enterprise MDM', value: 3350 },
      ],
    };
  }
  if (scope === 'ios') {
    return {
      total: 14820,
      delta: 0.114,
      label: 'iOS Tier Mix',
      parts: [
        { label: 'iOS Lite Free', value: 10210 },
        { label: 'Pro PQ ($5/mo)', value: 2890 },
        { label: 'MDM Per-App VPN', value: 1720 },
      ],
    };
  }
  return {
    total: 56040,
    delta: 0.194,
    label: 'Fleet Platform Split',
    parts: [
      { label: 'Android Consumer', value: 37870 },
      { label: 'iOS Lite Consumer', value: 13100 },
      { label: 'Enterprise Managed', value: 5070 },
    ],
  };
}

type IncidentStage = 'detected' | 'attested' | 'triaged' | 'signed' | 'resolved';
const STAGE_FLOW: IncidentStage[] = ['detected', 'attested', 'triaged', 'signed', 'resolved'];
const STAGE_LABEL: Record<IncidentStage, string> = {
  detected: 'Detected',
  attested: 'Attested',
  triaged: 'Triaged',
  signed: 'HSM Signed',
  resolved: 'Mitigated',
};
const STAGE_COLOR: Record<IncidentStage, string> = {
  detected: 'var(--cb-down)',
  attested: 'var(--cb-warn)',
  triaged: 'var(--cb-sea)',
  signed: 'var(--cb-primary)',
  resolved: 'var(--cb-up)',
};

interface FleetEvent {
  id: string;
  title: string;
  pkg: string;
  os: 'Android' | 'iOS' | 'Fleet';
  engine: string;
  severity: 'High' | 'Medium' | 'Advisory';
  stage: IncidentStage;
  ago: string;
  detail: string;
  metric: string;
}

const INITIAL_EVENTS: FleetEvent[] = [
  {
    id: 'VZ-2094',
    title: 'Undeclared nocturnal egress spike',
    pkg: 'com.flash.torch.free',
    os: 'Android',
    engine: 'Shadow Mode',
    severity: 'High',
    stage: 'triaged',
    ago: '14 min ago',
    detail: 'Robust z-score reached 5.8 against 14-day per-UID hour-of-week median + MAD baseline (92% night/background ratio across 7 new ASNs).',
    metric: 'z-score 5.8 · 18.4 MB up',
  },
  {
    id: 'VZ-2093',
    title: 'Sideloaded APK InMemoryDexClassLoader',
    pkg: 'com.fastpay.overlay.helper',
    os: 'Android',
    engine: 'Behavioral + GBDT',
    severity: 'High',
    stage: 'attested',
    ago: '38 min ago',
    detail: 'LiteRT static+behavioral classifier scored 94/100 due to AccessibilityService + SYSTEM_ALERT_WINDOW + packed native library.',
    metric: 'GBDT 94/100 · 198 ms',
  },
  {
    id: 'VZ-2092',
    title: 'Shadow fleet priors v19 awaiting 2nd reviewer',
    pkg: 'shadow-fleet-priors-v19.cbor',
    os: 'Fleet',
    engine: 'Hive Release Gate',
    severity: 'Medium',
    stage: 'triaged',
    ago: '2 h ago',
    detail: 'Passed frozen holdout (+0.03% FP delta) and backdoor trigger probe. Awaiting independent reviewer (reviewer != threat-analyst-2) before Cloud HSM signing.',
    metric: 'Holdout +0.03% FP',
  },
  {
    id: 'VZ-2091',
    title: 'Voice Check elevated synthetic likelihood',
    pkg: 'share-extension-audio-4s',
    os: 'iOS',
    engine: 'Voice Check Core ML',
    severity: 'Advisory',
    stage: 'resolved',
    ago: '4 h ago',
    detail: 'Distilled AASIST INT8 model flagged low pitch jitter and uniform spectral flatness across 4-second windows. Raw audio immediately discarded on device.',
    metric: 'Audio retained: 0 B',
  },
  {
    id: 'VZ-2090',
    title: 'Signed crypto policy v17 PQ rotation',
    pkg: 'policy-v17-x25519mlkem768',
    os: 'Fleet',
    engine: 'PQ Crypto Agility',
    severity: 'Medium',
    stage: 'signed',
    ago: '6 h ago',
    detail: 'Hybrid Ed25519 + ML-DSA-65 envelope validated by 96.4% of fleet; monotonic anti-downgrade check active against policy_version < 17.',
    metric: '120 s PSK · <1 ms CPU',
  },
];

const num = (n: number) => Math.round(n).toLocaleString('en-US');
const pct = (n: number) => `${Math.round(n * 100)}%`;

interface LiveBackendSnapshot {
  policyVersion: number;
  keyFingerprint: string;
  registeredApps: number;
}

interface VulZeroCommandViewProps {
  milestones: LaunchMilestone[];
  onCycleMilestoneStatus: (id: string) => void;
  onResetMilestones: () => void;
  onNavigate: (section: SectionId, quarterId?: string) => void;
  onToast: (text: string) => void;
}

function FleetTrajectoryChart({ scope }: { scope: FleetScope }) {
  const [year, setYear] = useState<'2027' | '2028'>('2028');
  const [pinned, setPinned] = useState(CURRENT_MONTH_IDX);
  const [shown, setShown] = useState(CURRENT_MONTH_IDX);
  const [capKey, setCapKey] = useState(0);
  const [entered, setEntered] = useState(false);
  const [plotRef, plot] = useSize<HTMLDivElement>();
  const colsRef = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), reduce ? 0 : 1200);
    return () => window.clearTimeout(t);
  }, [reduce]);

  const data = getSeries(scope, year);
  const prev = getSeries(scope, '2027');
  const max = getAxisMax(scope, year);
  const isForecast = (i: number) => year === '2028' && i >= 6; // Q3-Q4 2028 forecast
  const avg = data.reduce((a, b) => a + b, 0) / data.length;
  const peak = Math.max(...data);
  const v = data[shown] ?? 0;
  const estMrr = Math.round(v * (year === '2028' ? 415 : 190));
  const yoy = year === '2028' && (prev[shown] ?? 0) > 0.2 ? (v - (prev[shown] ?? 0)) / (prev[shown] ?? 1) : null;

  const H = plot.h || 236;
  const barTop = (H * fillY(v, max)) / 100;
  const tipY = Math.max(-8, barTop - 98);

  const nearest = (x: number) => {
    const box = colsRef.current?.getBoundingClientRect();
    if (!box || !box.width) return shown;
    return Math.max(0, Math.min(11, Math.floor(((x - box.left) / box.width) * 12)));
  };

  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const n =
      e.key === 'ArrowRight'
        ? i + 1
        : e.key === 'ArrowLeft'
          ? i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 11
              : -1;
    if (n < 0 || n > 11) return;
    e.preventDefault();
    setPinned(n);
    setShown(n);
    btns.current[n]?.focus();
  };

  const glide = entered ? { duration: 0.52, ease: EXPO } : { duration: 0.65, ease: EXPO, delay: 1.1 };

  return (
    <>
      <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          Fleet &amp; MRR Trajectory{' '}
          <InfoDot text="Monthly active protected devices (thousands) across the 2027 launch and 2028 Enterprise ramp." />
        </h2>
        <span className="cb-faint text-[12.5px] max-sm:order-3 max-sm:w-full">
          Peak {peak.toFixed(1)}k active devices in {year}
        </span>
        <div className="ml-auto">
          <Segmented<'2027' | '2028'>
            small
            label="Roadmap Year"
            items={[
              { id: '2027', label: '2027' },
              { id: '2028', label: '2028' },
            ]}
            value={year}
            onChange={setYear}
          />
        </div>
      </header>

      <div className="relative pb-7">
        <div ref={plotRef} className="relative h-[236px] max-sm:h-[206px]">
          <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="relative h-0 pl-11 max-sm:pl-[38px]">
                <motion.i
                  className="block origin-left border-t border-dashed border-[var(--cb-line-2)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.9, ease: EXPO, delay: 0.4 + i * 0.05 }}
                />
                <span className="cb-faint absolute left-0 -top-2 w-9 text-right text-[11px] max-sm:w-8">
                  <Count value={max * (1 - i / 4)} format={(n) => (n < 0.5 ? '0' : `${Math.round(n)}k`)} duration={0.8} />
                </span>
              </div>
            ))}
          </div>

          <motion.div
            className="pointer-events-none absolute left-11 right-0 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--cb-c4)] max-sm:left-[38px]"
            initial={{ opacity: 0, y: H }}
            animate={{ opacity: 1, y: H * (1 - avg / max) }}
            transition={{ duration: 0.9, ease: EXPO, delay: entered ? 0.12 : 1.0 }}
            aria-hidden="true"
          >
            <span className="absolute -top-[21px] right-0 rounded-md bg-[var(--cb-sea-soft)] px-[7px] py-px text-[11px] font-semibold text-[var(--cb-sea)]">
              avg {avg.toFixed(1)}k
            </span>
          </motion.div>

          <div
            ref={colsRef}
            role="group"
            aria-label={`Monthly fleet scale, ${year}. Use arrow keys to inspect each month.`}
            className="absolute inset-y-0 left-11 right-0 grid grid-cols-12 max-sm:left-[38px]"
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') {
                const i = nearest(e.clientX);
                if (i !== shown) setShown(i);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setShown(pinned);
            }}
            onClick={(e) => {
              const i = nearest(e.clientX);
              setPinned(i);
              setShown(i);
              setCapKey((k) => k + 1);
            }}
          >
            <motion.div
              className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center"
              style={{ width: 'calc(100% / 12)' }}
              initial={{ x: '0%', opacity: 0 }}
              animate={{ x: `${shown * 100}%`, opacity: 1 }}
              transition={{ x: glide, opacity: { duration: 0.3, delay: entered ? 0 : 1.1 } }}
              aria-hidden="true"
            >
              <span className="relative h-full w-[min(30px,66%)] overflow-hidden rounded-full">
                <motion.span
                  className={`cb-lens absolute inset-0 rounded-full ${isForecast(shown) ? 'is-fc' : ''}`}
                  initial={{ y: '100%' }}
                  animate={{ y: `${fillY(v, max)}%` }}
                  transition={entered ? { duration: 0.55, ease: EXPO } : { duration: 0.75, ease: EXPO, delay: 1.15 }}
                >
                  <motion.span
                    key={capKey}
                    className="absolute left-1/2 top-[7px] -ml-[5px] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,.3)]"
                    initial={{ scale: capKey ? 1.8 : 1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, ease: BACK }}
                  />
                </motion.span>
              </span>
            </motion.div>

            {MONTHS.map((m, i) => (
              <button
                key={m}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                tabIndex={i === pinned ? 0 : -1}
                aria-label={`${m} ${year}: ${(data[i] ?? 0).toFixed(1)}k active devices${isForecast(i) ? ' projected' : ''}`}
                onFocus={() => setShown(i)}
                onBlur={() => setShown(pinned)}
                onKeyDown={onKey(i)}
                className="group relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]"
              >
                <span className="relative h-full w-[min(30px,66%)] overflow-hidden rounded-full">
                  <motion.span
                    className={`absolute inset-0 rounded-full ${isForecast(i) ? 'cb-hatch-fc' : 'cb-hatch'}`}
                    initial={{ y: '100%' }}
                    animate={{ y: `${fillY(data[i] ?? 0, max)}%` }}
                    transition={{
                      duration: entered ? 0.7 : 0.95,
                      ease: EXPO,
                      delay: (entered ? 0.04 : 0.45) + i * 0.03,
                    }}
                  />
                </span>
                <motion.span
                  className={`absolute -bottom-[25px] text-[11px] transition-colors ${
                    i === shown ? 'font-semibold' : 'cb-faint'
                  }`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.4 + i * 0.025 }}
                >
                  {m}
                </motion.span>
              </button>
            ))}

            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[3]"
              style={{ width: 'calc(100% / 12)' }}
              initial={{ x: '0%', y: tipY, opacity: 0, scale: 0.9 }}
              animate={{ x: `${shown * 100}%`, y: tipY, opacity: 1, scale: 1 }}
              transition={{
                x: glide,
                y: glide,
                opacity: { duration: 0.35, delay: entered ? 0 : 1.3 },
                scale: { duration: 0.45, ease: BACK, delay: entered ? 0 : 1.3 },
              }}
              aria-hidden="true"
            >
              <motion.div
                className="cb-tip absolute left-1/2 top-0 min-w-[172px] rounded-xl px-3 py-2.5 text-xs"
                initial={false}
                animate={{ x: `-${10 + (shown / 11) * 80}%` }}
                transition={glide}
              >
                <p className="mb-[7px] flex items-center justify-between gap-2 font-semibold">
                  <span>
                    {MONTHS[shown]} {year}
                  </span>
                  {isForecast(shown) && (
                    <em className="rounded-[5px] bg-[rgba(142,195,234,.25)] px-1.5 py-px text-[11px] not-italic">
                      Target
                    </em>
                  )}
                </p>
                <dl className="m-0 grid gap-1">
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">Active fleet</dt>
                    <dd className="m-0 font-semibold">
                      <Count value={v * 1000} format={num} duration={0.5} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">Est. MRR</dt>
                    <dd className="m-0 font-semibold">
                      <Count value={estMrr} format={(n) => `$${Math.round(n).toLocaleString('en-US')}`} duration={0.5} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[18px]">
                    <dt className="opacity-70">vs 2027</dt>
                    <dd className={`m-0 font-semibold ${yoy === null ? '' : yoy >= 0 ? 'is-up' : 'is-down'}`}>
                      {yoy === null ? 'Baseline' : `+${Math.round(yoy * 100)}%`}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}

function AnomalyHeatmap({ scope }: { scope: FleetScope }) {
  const h = getAnomalyHeat(scope);
  const max = Math.max(...h.flat(), 1);
  const level = (v: number) => (v <= 0 ? 0 : Math.max(1, Math.ceil((v / max) * 4)));
  const [hot, setHot] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);

  const show = (r: number, c: number, el: HTMLElement) => {
    const card = cardRef.current?.getBoundingClientRect();
    const rc = el.getBoundingClientRect();
    if (!card) return;
    setHot({ r, c, x: rc.left - card.left + rc.width / 2, y: rc.top - card.top });
  };

  return (
    <div ref={cardRef} className="relative">
      <header className="mb-3.5 flex min-h-8 items-center gap-2.5">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          Shadow Mode Anomalies by Hour{' '}
          <InfoDot text="Detected egress spikes and undeclared SDK wakeups across dayparts (last 4 weeks)." />
        </h2>
        <div className="cb-faint ml-auto flex items-center gap-1 text-[11px]" aria-hidden="true">
          <span className="mx-[3px]">0</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <i
              key={l}
              className={`h-3.5 w-3.5 rounded ${l >= 3 ? 'max-sm:hidden' : ''}`}
              style={{ background: `var(--cb-heat-${l})` }}
            />
          ))}
          <span className="mx-[3px]">{max}+</span>
        </div>
      </header>
      <div
        className="grid grid-cols-[98px_repeat(7,minmax(0,1fr))] items-center gap-[7px] max-md:grid-cols-[50px_repeat(7,minmax(0,1fr))] max-md:gap-[5px]"
        role="img"
        aria-label="Shadow Mode anomaly density by weekday and daypart"
        onPointerLeave={() => setHot(null)}
      >
        <span />
        {DAYS.map((d) => (
          <span key={d} className="cb-faint text-center text-[11px]">
            {d}
          </span>
        ))}
        {h.map((row, r) => (
          <div key={r} className="contents">
            <span className="cb-faint whitespace-nowrap text-[11px]">
              <span className="max-md:hidden">{DAYPARTS[r]}</span>
              <span className="md:hidden">{DAYPART_SHORT[r]}</span>
            </span>
            {row.map((val, c) => {
              const dist = Math.hypot(r - 1.5, c - 3);
              return (
                <span key={c} className="h-8 max-md:h-[26px]" onPointerEnter={(e) => show(r, c, e.currentTarget)}>
                  <motion.i
                    key={`${scope}-${r}-${c}`}
                    className="block h-full rounded-[10px] max-md:rounded-[7px]"
                    style={{
                      background: `var(--cb-heat-${level(val)})`,
                      boxShadow:
                        hot && hot.r === r && hot.c === c
                          ? '0 0 0 2px var(--cb-surface), 0 0 0 3.5px var(--cb-primary)'
                          : undefined,
                      transition: 'background-color .35s, box-shadow .2s',
                    }}
                    initial={first.current ? { scale: 0.35, opacity: 0 } : { scale: 0.6, opacity: 0.45 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={
                      first.current
                        ? { duration: 0.65, ease: BACK, delay: 0.45 + (r * 7 + c) * 0.02 }
                        : { duration: 0.55, ease: BACK, delay: 0.08 + dist * 0.05 }
                    }
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <AnimatePresence>
        {hot && (
          <motion.div
            className="cb-tip pointer-events-none absolute left-0 top-0 z-[3] grid gap-px whitespace-nowrap rounded-[10px] px-[11px] py-[7px] text-xs"
            initial={{ opacity: 0, scale: 0.94, x: hot.x, y: hot.y - 52 }}
            animate={{ opacity: 1, scale: 1, x: hot.x, y: hot.y - 52 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{
              x: { duration: 0.3, ease: BACK },
              y: { duration: 0.3, ease: BACK },
              default: { duration: 0.22, ease: BACK },
            }}
            style={{ translateX: '-50%' }}
            aria-hidden="true"
          >
            <b className="font-semibold">{num(h[hot.r]?.[hot.c] ?? 0)} anomalies blocked</b>
            <span className="opacity-70">
              {DAYS[hot.c]}, {DAYPARTS[hot.r]}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const GAP = 1.4;
function PlatformDonut({ scope }: { scope: FleetScope }) {
  const v = getDistribution(scope);
  const [focus, setFocus] = useState(-1);
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);

  let acc = 0;
  const segs = v.parts.map((p) => {
    const s = { start: acc, len: (p.value / v.total) * 100 };
    acc += s.len;
    return s;
  });
  const big = v.parts.reduce((b, p, j) => (p.value > (v.parts[b]?.value ?? 0) ? j : b), 0);
  const k = focus < 0 ? big : focus;
  const p = v.parts[k];

  return (
    <>
      <header className="mb-3.5 flex min-h-8 items-center">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {v.label}{' '}
          <InfoDot text="Active device mix across Free local VPN, Pro PQ tunnel, and Enterprise MDM tiers." />
        </h2>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)_168px] items-center gap-[18px] max-sm:grid-cols-1">
        <div className="min-w-0">
          <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]">
            <Count value={v.total} format={num} duration={1.1} delay={first.current ? 0.6 : 0.1} />
          </p>
          <p className="cb-faint mt-1.5 flex items-center gap-1.5 text-[12.5px]">
            vs prior 30d <Delta v={v.delta} />
          </p>
          <ul className="m-0 mt-3.5 grid list-none gap-0.5 p-0">
            {v.parts.map((part, i) => (
              <li key={part.label}>
                <button
                  type="button"
                  aria-pressed={focus === i}
                  onPointerEnter={() => setFocus(i)}
                  onPointerLeave={() => setFocus(-1)}
                  onFocus={() => setFocus(i)}
                  onBlur={() => setFocus(-1)}
                  onClick={() => setFocus((f) => (f === i ? -1 : i))}
                  className={`-ml-2 flex w-full items-center gap-[9px] rounded-[9px] px-2 py-1.5 transition-[background-color,opacity] duration-200 hover:bg-[var(--cb-well)] ${
                    focus >= 0 && focus !== i ? 'opacity-40' : ''
                  }`}
                >
                  <i className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ background: `var(--cb-c${i + 1})` }} />
                  <span className="cb-muted flex-1 truncate text-left text-[12.5px]">{part.label}</span>
                  <b className="text-[12.5px] font-semibold">
                    <Count value={part.value} format={num} duration={1.0} delay={first.current ? 0.6 : 0.1} />
                  </b>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-square w-[168px] max-sm:row-start-1 max-sm:w-40 max-sm:justify-self-center">
          <svg viewBox="0 0 160 160" className="block h-full w-full overflow-visible" role="img" aria-label={v.label}>
            <circle cx="80" cy="80" r="62" fill="none" stroke="var(--cb-well)" strokeWidth={20} />
            {segs.map((s, i) => (
              <motion.circle
                key={i}
                cx="80"
                cy="80"
                r="62"
                fill="none"
                strokeWidth={20}
                stroke={`var(--cb-c${i + 1})`}
                className="cursor-pointer"
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: Math.max(0, s.len - GAP) / 100,
                  rotate: -90 + (s.start + GAP / 2) * 3.6,
                  opacity: focus < 0 || focus === i ? 1 : 0.32,
                  scale: focus === i ? 1.06 : 1,
                }}
                transition={{
                  pathLength: { duration: 0.95, ease: IN_OUT, delay: first.current ? 0.55 + i * 0.14 : 0.08 },
                  rotate: { duration: 0.95, ease: IN_OUT, delay: first.current ? 0.55 + i * 0.14 : 0.08 },
                  default: { duration: 0.4, ease: BACK },
                }}
                style={{ originX: '50%', originY: '50%' }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <b className="text-[26px] font-semibold leading-[1.1] tracking-[-0.03em]">
              <Count value={p ? (p.value / v.total) * 100 : 0} format={(n) => `${Math.round(n)}%`} duration={0.55} />
            </b>
            <small className="cb-faint max-w-[90px] truncate text-xs">{p?.label}</small>
          </div>
        </div>
      </div>
    </>
  );
}

export function VulZeroCommandView({
  milestones,
  onCycleMilestoneStatus,
  onResetMilestones,
  onNavigate,
  onToast,
}: VulZeroCommandViewProps) {
  const [scope, setScope] = useState<FleetScope>('all');
  const [exported, setExported] = useState(false);
  const [pdfExporting, setPdfExporting] = useState(false);
  const [pdfExported, setPdfExported] = useState(false);
  const [events, setEvents] = useState<FleetEvent[]>(INITIAL_EVENTS);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [backend, setBackend] = useState<LiveBackendSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.policyVersion === 'number') {
          setBackend({
            policyVersion: data.policyVersion,
            keyFingerprint: String(data.keyFingerprint ?? ''),
            registeredApps: Number(data.registeredApps ?? 0),
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const k = KPI_DATA[scope];
  const series = getSeries(scope, '2028');
  const last3 = [series[7] ?? 10, series[8] ?? 12, series[9] ?? 14];
  const sparkPts = series.slice(2, 10);

  const totalMilestones = milestones.length;
  const doneCount = milestones.filter((m) => m.status === 'Done').length;
  const inProgressCount = milestones.filter((m) => m.status === 'In Progress').length;
  const completionPct = totalMilestones > 0 ? Math.round((doneCount / totalMilestones) * 100) : 0;
  const isModified = milestones.some((m, idx) => m.status !== LAUNCH_MILESTONES[idx]?.status);

  const selectedEvent = events.find((e) => e.id === selectedEventId) ?? null;

  const advanceEventStage = (id: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== id) return ev;
        const idx = STAGE_FLOW.indexOf(ev.stage);
        const next = STAGE_FLOW[idx + 1];
        if (!next) return ev;
        onToast(`${ev.id} advanced to ${STAGE_LABEL[next]}`);
        return { ...ev, stage: next };
      })
    );
  };

  const handleExportCsv = () => {
    const rows: (string | number)[][] = [
      ['VulZero Fleet Command Snapshot', `Scope: ${scope}`],
      [],
      ['Metric', 'Value'],
      ['Protected Devices', k.devices],
      ['PQ Handshakes/hr', k.handshakesHr],
      ['Shadow Mode Coverage', pct(k.shadowPct)],
      ['Anomalies Contained (30d)', k.blocked30d],
      ['Fleet Peace Score', k.peaceScore],
      ['Active Signed Policy Version', backend ? `v${backend.policyVersion}` : 'v17'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `vulzero-fleet-${scope}.csv`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      /* preview sandbox */
    }
    setExported(true);
    window.setTimeout(() => setExported(false), 1600);
    onToast(`Exported vulzero-fleet-${scope}.csv`);
  };

  const handleExportPdf = async () => {
    if (pdfExporting) return;
    setPdfExporting(true);
    try {
      const { filename, pageCount } = await exportRoadmapPdfReport(milestones);
      setPdfExported(true);
      window.setTimeout(() => setPdfExported(false), 1800);
      onToast(`Downloaded ${filename} (${pageCount} pages)`);
    } catch {
      onToast('Could not generate PDF report');
    } finally {
      setPdfExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Control Strip: Fleet Scope + Live Backend Digest + Quick Actions */}
      <motion.div
        className="flex flex-wrap items-center justify-between gap-2.5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08 }}
      >
        <div className="max-sm:flex-1 max-sm:[&>div]:w-full">
          <Segmented<FleetScope>
            tabs
            label="Fleet platform scope"
            items={FLEET_SCOPES}
            value={scope}
            onChange={setScope}
          />
        </div>

        <p className="cb-faint flex items-center gap-1.5 text-[12.5px] max-xl:hidden">
          <Clock size={14} aria-hidden="true" />
          Policy v{backend?.policyVersion ?? 17} · {backend?.registeredApps ?? 4} Registry apps · X25519 + ML-KEM-768
        </p>

        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <button
            type="button"
            className="cb-btn max-sm:flex-1"
            onClick={() => onNavigate('workbench')}
          >
            <Terminal size={15} aria-hidden="true" />
            Core Workbench
          </button>
          <button
            type="button"
            className="cb-btn max-sm:flex-1"
            onClick={handleExportCsv}
          >
            <motion.span
              key={String(exported)}
              initial={{ scale: 0.72 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.45, ease: BACK }}
              className="inline-flex"
            >
              {exported ? <Check size={15} aria-hidden="true" /> : <Download size={15} aria-hidden="true" />}
            </motion.span>
            Export CSV
          </button>
          <button
            type="button"
            disabled={pdfExporting}
            className="cb-btn cb-btn-ink max-sm:flex-1"
            onClick={handleExportPdf}
          >
            <motion.span
              key={String(pdfExported)}
              initial={{ scale: 0.72 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.45, ease: BACK }}
              className="inline-flex"
            >
              {pdfExported ? <Check size={15} aria-hidden="true" /> : <FileText size={15} aria-hidden="true" />}
            </motion.span>
            {pdfExporting ? 'Generating…' : 'Export PDF'}
          </button>
        </div>
      </motion.div>

      {/* High-Level Project Health, Active Risks & Upcoming Priority Milestones Summary */}
      <CommandHealthSummary milestones={milestones} onNavigate={onNavigate} />

      {/* Milestone Completion Progress Strip (Synced live with Executive Overview) */}
      <Land i={0} className="cb-pane p-4 sm:p-5" label="Roadmap Milestone Progress">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h2 className="text-[14px] font-semibold">Launch Milestone Completion</h2>
            <span className="cb-faint font-mono text-xs tabular-nums">
              {doneCount}/{totalMilestones} Done · {inProgressCount} In Progress
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            {isModified && (
              <button type="button" onClick={onResetMilestones} className="cb-btn cb-btn-ghost cb-btn-sm">
                <RotateCcw size={13} aria-hidden="true" />
                Reset
              </button>
            )}
            <span className="font-mono text-xl font-bold tabular-nums">{completionPct}%</span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Completed milestones percentage"
          aria-valuenow={completionPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="cb-well mt-3 h-2 w-full overflow-hidden rounded-full"
        >
          <motion.div
            className="h-full rounded-full bg-[var(--cb-primary)]"
            initial={false}
            animate={{ width: `${completionPct}%` }}
            transition={{ duration: 0.65, ease: EXPO }}
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onCycleMilestoneStatus(m.id);
                onToast(`Updated "${m.milestone}" status`);
              }}
              title="Click to cycle status (Planned → In Progress → Done)"
              className="cb-row rounded-[14px] bg-[var(--cb-glass-2)] px-2.5 py-2 text-left shadow-[inset_0_0_0_1px_var(--cb-line)] transition-all"
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[10.5px]">
                <span className="cb-faint truncate">{m.date}</span>
                <span
                  className="font-semibold"
                  style={{
                    color:
                      m.status === 'Done'
                        ? 'var(--cb-up)'
                        : m.status === 'In Progress'
                          ? 'var(--cb-warn)'
                          : 'var(--cb-faint)',
                  }}
                >
                  {m.status === 'In Progress' ? 'Active' : m.status}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[12px] font-semibold">{m.milestone}</p>
            </button>
          ))}
        </div>
      </Land>

      {/* Main 12-Column Kinetic Bento Grid */}
      <div className="@container">
        <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
          {/* 4 Solid-Tone Kinetic KPI Tiles */}
          <section aria-label="Fleet key metrics" className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4">
            <motion.article
              className="cb-tile cb-sky grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: BACK, delay: 0.14 }}
              whileHover={{ y: -3, transition: { duration: 0.4, ease: BACK } }}
            >
              <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
                Protected Devices <InfoDot text="Active devices running VulZero Rust core across Android and iOS." />
              </h2>
              <div className="flex items-end justify-between gap-3">
                <div className="grid min-w-0 gap-2">
                  <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
                    <Count value={k.devices} format={num} duration={1.15} delay={0.25} />
                  </p>
                  <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
                    <Delta v={k.devicesD} />
                    <span className="max-sm:hidden">vs prior 30d</span>
                  </p>
                </div>
                <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
                  <MiniBars values={last3} delay={0.3} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('workbench')}
                className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                Open Core Workbench
              </button>
            </motion.article>

            <motion.article
              className="cb-tile cb-mint grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: BACK, delay: 0.2 }}
              whileHover={{ y: -3, transition: { duration: 0.4, ease: BACK } }}
            >
              <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
                PQ Handshakes / hr <InfoDot text="Rosenpass X25519 + ML-KEM-768 PSK rotations completed per hour." />
              </h2>
              <div className="flex items-end justify-between gap-3">
                <div className="grid min-w-0 gap-2">
                  <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
                    <Count value={k.handshakesHr} format={num} duration={1.15} delay={0.28} />
                  </p>
                  <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
                    <Delta v={k.handshakesD} />
                    <span className="max-sm:hidden">120 s rotation</span>
                  </p>
                </div>
                <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
                  <Sparkline key={scope} points={sparkPts} delay={0.3} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('architecture')}
                className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                Inspect PQ Architecture
              </button>
            </motion.article>

            <motion.article
              className="cb-tile cb-lemon grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: BACK, delay: 0.26 }}
              whileHover={{ y: -3, transition: { duration: 0.4, ease: BACK } }}
            >
              <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
                Shadow Mode Ready <InfoDot text="Share of fleet that completed 14-day baseline learning." />
              </h2>
              <div className="flex items-end justify-between gap-3">
                <div className="grid min-w-0 gap-2">
                  <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
                    <Count value={k.shadowPct * 100} format={(n) => `${Math.round(n)}%`} duration={1.15} delay={0.32} />
                  </p>
                  <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
                    <Delta v={k.shadowD} points />
                    <span className="max-sm:hidden">70% target</span>
                  </p>
                </div>
                <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
                  <MiniRing share={k.shadowPct} delay={0.32} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('engines')}
                className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                View 7 Engine Specs
              </button>
            </motion.article>

            <motion.article
              className="cb-tile cb-coral grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: BACK, delay: 0.32 }}
              whileHover={{ y: -3, transition: { duration: 0.4, ease: BACK } }}
            >
              <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
                Anomalies Contained <InfoDot text="High-confidence egress drifts and sideloaded threats mitigated in 30 days." />
              </h2>
              <div className="flex items-end justify-between gap-3">
                <div className="grid min-w-0 gap-2">
                  <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
                    <Count value={k.blocked30d} format={num} duration={1.15} delay={0.36} />
                  </p>
                  <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]">
                    <Delta v={k.blockedD} />
                    <span className="max-sm:hidden">false pos &lt;0.1%</span>
                  </p>
                </div>
                <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
                  <Equaliser values={k.eq} delay={0.36} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('platform')}
                className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                Explore Hive &amp; Registry
              </button>
            </motion.article>
          </section>

          {/* Radial Peace Score Gauge */}
          <Land
            i={1}
            className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:col-span-4 @[1100px]:flex"
            label="Fleet Peace Score"
          >
            <header className="mb-3.5 flex min-h-8 items-center @[700px]:col-span-2">
              <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                Fleet Peace Score{' '}
                <InfoDot text="Weighted posture: 0.35 network + 0.30 app trust + 0.20 identity + 0.15 quantum readiness." />
              </h2>
            </header>
            <Gauge score={k.peaceScore} scoreD={k.peaceD} unitLabel="of 100 posture" ariaTitle="Fleet Peace Score" />
            <div className="flex flex-col @[1100px]:contents">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={k.note[0]}
                  className="mt-4 grid gap-1"
                  aria-live="polite"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.45, ease: BACK }}
                >
                  <h3 className="text-sm font-semibold">{k.note[0]}</h3>
                  <p className="cb-muted text-[12.5px]">{k.note[1]}</p>
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                onClick={() => onNavigate('workbench')}
                className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                Test live Peace Score &amp; engines <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </Land>

          {/* 12-Month Travelling Lens Chart */}
          <Land i={2} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-8" label="Fleet & MRR Trajectory">
            <FleetTrajectoryChart scope={scope} />
          </Land>

          {/* Shadow Mode Anomaly Heatmap */}
          <Land i={3} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-7" label="Shadow Mode Anomaly Heatmap">
            <AnomalyHeatmap scope={scope} />
          </Land>

          {/* Platform & Tier Donut */}
          <Land i={4} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-5" label="Platform Distribution">
            <PlatformDonut scope={scope} />
          </Land>

          {/* Live Security Alert & Release Queue Table (Opens Floating Side Sheet) */}
          <Land i={5} className="cb-pane col-span-12 overflow-hidden" label="Security Alert and Release Queue">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] px-5 py-4">
              <div>
                <h2 className="text-[15px] font-semibold">Live Telemetry &amp; Release Gate Queue</h2>
                <p className="cb-faint text-[12.5px]">
                  Click any event to open the slide-over inspection sheet and advance its response stage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('criteria')}
                className="cb-btn cb-btn-sm"
              >
                View Acceptance Gates
              </button>
            </div>
            <div className="cb-scroll overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3.5 font-semibold">
                      Event ID
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold">
                      Signal &amp; Artifact
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-md:hidden">
                      Engine
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-lg:hidden">
                      Telemetry
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-3.5 pr-5 font-semibold">
                      Stage
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr
                      key={ev.id}
                      tabIndex={0}
                      onClick={() => setSelectedEventId(ev.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEventId(ev.id);
                        }
                      }}
                      className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0"
                    >
                      <td className="h-[54px] whitespace-nowrap py-2 pl-5 pr-3.5 font-mono text-xs font-semibold">
                        {ev.id}
                      </td>
                      <td className="px-3.5 py-2">
                        <span className="flex items-center gap-2.5">
                          <span className="cb-well grid h-8 w-8 flex-none place-items-center rounded-full">
                            {ev.os === 'Fleet' ? (
                              <Cpu size={14} aria-hidden="true" />
                            ) : (
                              <Smartphone size={14} aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0">
                            <b className="block truncate font-semibold">{ev.title}</b>
                            <small className="cb-faint block truncate font-mono text-[11.5px]">
                              {ev.pkg} · {ev.ago}
                            </small>
                          </span>
                        </span>
                      </td>
                      <td className="cb-muted whitespace-nowrap px-3.5 py-2 max-md:hidden">{ev.engine}</td>
                      <td className="cb-muted whitespace-nowrap px-3.5 py-2 font-mono text-xs max-lg:hidden">
                        {ev.metric}
                      </td>
                      <td className="whitespace-nowrap py-2 pl-3.5 pr-5">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ background: STAGE_COLOR[ev.stage] }}
                            aria-hidden="true"
                          />
                          {STAGE_LABEL[ev.stage]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Land>
        </div>
      </div>

      {/* Floating Side Sheet for Telemetry Event Inspection */}
      <Sheet
        open={!!selectedEvent}
        onClose={() => setSelectedEventId(null)}
        title={selectedEvent ? `${selectedEvent.id} · ${selectedEvent.engine}` : 'Event Details'}
        footer={
          selectedEvent &&
          (STAGE_FLOW[STAGE_FLOW.indexOf(selectedEvent.stage) + 1] ? (
            <button
              type="button"
              className="cb-btn cb-btn-ink"
              onClick={() => advanceEventStage(selectedEvent.id)}
            >
              Advance to {STAGE_LABEL[STAGE_FLOW[STAGE_FLOW.indexOf(selectedEvent.stage) + 1]!]}
            </button>
          ) : (
            <button type="button" className="cb-btn cb-btn-ink" onClick={() => setSelectedEventId(null)}>
              Done
            </button>
          ))
        }
      >
        {selectedEvent && (
          <>
            <div className="cb-faint flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--cb-text)]">
                <Shield size={14} aria-hidden="true" />
                {selectedEvent.os}
              </span>
              <span>{selectedEvent.ago}</span>
              <span className="font-mono">{selectedEvent.metric}</span>
            </div>

            <div>
              <h3 className="text-[16px] font-semibold">{selectedEvent.title}</h3>
              <p className="cb-faint mt-0.5 font-mono text-xs">{selectedEvent.pkg}</p>
            </div>

            {/* 5-Step Animated Response Stepper */}
            <ol
              className="relative m-0 grid list-none grid-cols-5 p-0"
              aria-label={`Stage: ${STAGE_LABEL[selectedEvent.stage]}`}
            >
              <span className="cb-well absolute left-[10%] right-[10%] top-[13px] h-[3px] rounded-full" aria-hidden="true">
                <motion.span
                  className="block h-full origin-left rounded-full bg-[var(--cb-primary)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: STAGE_FLOW.indexOf(selectedEvent.stage) / 4 }}
                  transition={{ duration: 0.7, ease: EXPO }}
                />
              </span>
              {STAGE_FLOW.map((s, i) => {
                const reach = STAGE_FLOW.indexOf(selectedEvent.stage);
                const done = i <= reach;
                return (
                  <li key={s} className="relative grid justify-items-center gap-1.5 text-center">
                    <motion.span
                      className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ${
                        done
                          ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                          : 'cb-faint bg-[var(--cb-surface)] shadow-[inset_0_0_0_1.5px_var(--cb-line-2)]'
                      }`}
                      initial={false}
                      animate={{ scale: i === reach ? [0.75, 1.1, 1] : 1 }}
                      transition={{ duration: 0.45, ease: BACK }}
                    >
                      {done ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : i + 1}
                    </motion.span>
                    <span className={`text-[10.5px] ${i === reach ? 'font-semibold' : 'cb-faint'}`}>
                      {STAGE_LABEL[s]}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="cb-well rounded-[16px] p-4">
              <p className="cb-faint text-xs font-semibold">Telemetry Analysis</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed">{selectedEvent.detail}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                onClick={() => {
                  setSelectedEventId(null);
                  onNavigate('workbench');
                }}
              >
                Reproduce in Core Workbench
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-ghost cb-btn-sm"
                onClick={() => {
                  setSelectedEventId(null);
                  onNavigate('platform');
                }}
              >
                Inspect Release Gate Spec
              </button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  );
}
