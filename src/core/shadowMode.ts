export interface HourlyUidVector {
  bytesUpKb: number;
  bytesDownKb: number;
  distinctDomains: number;
  asnEntropy: number;
  nightBackgroundRatio: number; // 0 to 1
  wakeups: number;
}

export interface AppBaselineProfile {
  uid: number;
  packageName: string;
  displayName: string;
  baselineSource: 'Device 14-day Shadow' | 'Hive Fleet Priors (Day 1–14)';
  samples: HourlyUidVector[];
}

export interface FeatureScore {
  feature: keyof HourlyUidVector;
  label: string;
  observed: number;
  median: number;
  mad: number;
  robustZ: number;
  anomalous: boolean;
}

export interface ShadowEvaluationResult {
  uid: number;
  packageName: string;
  baselineSource: string;
  maxRobustZ: number;
  anomalyScore: number; // 0 to 100
  verdict: 'Nominal' | 'Watchlist' | 'Alert Triggered';
  withinAlertBudget: boolean;
  features: FeatureScore[];
}

const FEATURE_LABELS: Record<keyof HourlyUidVector, string> = {
  bytesUpKb: 'Egress Up (KB/hr)',
  bytesDownKb: 'Ingress Down (KB/hr)',
  distinctDomains: 'Distinct Domains',
  asnEntropy: 'ASN Entropy (bits)',
  nightBackgroundRatio: 'Night / Background Ratio',
  wakeups: 'Radio Wakeups / hr',
};

const APP_BASELINES: AppBaselineProfile[] = [
  {
    uid: 10214,
    packageName: 'com.example.flashlight',
    displayName: 'Flashlight Utility',
    baselineSource: 'Device 14-day Shadow',
    samples: [
      { bytesUpKb: 12, bytesDownKb: 28, distinctDomains: 2, asnEntropy: 0.4, nightBackgroundRatio: 0.02, wakeups: 1 },
      { bytesUpKb: 14, bytesDownKb: 31, distinctDomains: 2, asnEntropy: 0.45, nightBackgroundRatio: 0.03, wakeups: 1 },
      { bytesUpKb: 11, bytesDownKb: 25, distinctDomains: 1, asnEntropy: 0.35, nightBackgroundRatio: 0.01, wakeups: 0 },
      { bytesUpKb: 15, bytesDownKb: 35, distinctDomains: 2, asnEntropy: 0.5, nightBackgroundRatio: 0.04, wakeups: 2 },
      { bytesUpKb: 13, bytesDownKb: 29, distinctDomains: 2, asnEntropy: 0.42, nightBackgroundRatio: 0.02, wakeups: 1 },
    ],
  },
  {
    uid: 10188,
    packageName: 'org.thoughtcrime.securesms',
    displayName: 'Encrypted Messenger',
    baselineSource: 'Device 14-day Shadow',
    samples: [
      { bytesUpKb: 420, bytesDownKb: 1250, distinctDomains: 4, asnEntropy: 1.1, nightBackgroundRatio: 0.14, wakeups: 9 },
      { bytesUpKb: 510, bytesDownKb: 1480, distinctDomains: 5, asnEntropy: 1.2, nightBackgroundRatio: 0.18, wakeups: 11 },
      { bytesUpKb: 390, bytesDownKb: 1100, distinctDomains: 4, asnEntropy: 1.05, nightBackgroundRatio: 0.12, wakeups: 8 },
      { bytesUpKb: 460, bytesDownKb: 1320, distinctDomains: 5, asnEntropy: 1.15, nightBackgroundRatio: 0.16, wakeups: 10 },
      { bytesUpKb: 480, bytesDownKb: 1410, distinctDomains: 4, asnEntropy: 1.18, nightBackgroundRatio: 0.15, wakeups: 9 },
    ],
  },
  {
    uid: 10309,
    packageName: 'ai.assistant.companion',
    displayName: 'AI Assistant Agent',
    baselineSource: 'Hive Fleet Priors (Day 1–14)',
    samples: [
      { bytesUpKb: 180, bytesDownKb: 540, distinctDomains: 6, asnEntropy: 1.6, nightBackgroundRatio: 0.08, wakeups: 5 },
      { bytesUpKb: 210, bytesDownKb: 620, distinctDomains: 7, asnEntropy: 1.75, nightBackgroundRatio: 0.1, wakeups: 6 },
      { bytesUpKb: 165, bytesDownKb: 490, distinctDomains: 5, asnEntropy: 1.5, nightBackgroundRatio: 0.07, wakeups: 4 },
      { bytesUpKb: 195, bytesDownKb: 580, distinctDomains: 6, asnEntropy: 1.65, nightBackgroundRatio: 0.09, wakeups: 5 },
      { bytesUpKb: 205, bytesDownKb: 600, distinctDomains: 6, asnEntropy: 1.7, nightBackgroundRatio: 0.08, wakeups: 6 },
    ],
  },
];

function computeMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function computeMad(values: number[], median: number): number {
  const absDevs = values.map((v) => Math.abs(v - median));
  return computeMedian(absDevs);
}

export function listAppBaselines(): AppBaselineProfile[] {
  return APP_BASELINES;
}

export function evaluateShadowVector(
  packageName: string,
  observed: HourlyUidVector
): ShadowEvaluationResult | null {
  const profile = APP_BASELINES.find((p) => p.packageName === packageName);
  if (!profile) return null;

  const keys = Object.keys(FEATURE_LABELS) as (keyof HourlyUidVector)[];

  const features: FeatureScore[] = keys.map((key) => {
    const series = profile.samples.map((s) => s[key]);
    const median = computeMedian(series);
    const mad = computeMad(series, median);
    // Standard robust z-score floor prevents division by zero on constant features
    const scale = Math.max(mad, key === 'nightBackgroundRatio' ? 0.02 : 0.5);
    const robustZ = Math.abs((0.6745 * (observed[key] - median)) / scale);
    return {
      feature: key,
      label: FEATURE_LABELS[key],
      observed: Number(observed[key].toFixed(2)),
      median: Number(median.toFixed(2)),
      mad: Number(mad.toFixed(2)),
      robustZ: Number(robustZ.toFixed(2)),
      anomalous: robustZ >= 3.5,
    };
  });

  const maxRobustZ = Math.max(...features.map((f) => f.robustZ));
  const avgRobustZ = features.reduce((sum, f) => sum + f.robustZ, 0) / features.length;
  const anomalyScore = Math.min(100, Math.round(maxRobustZ * 10 + avgRobustZ * 6));

  let verdict: ShadowEvaluationResult['verdict'] = 'Nominal';
  if (maxRobustZ >= 5.0 || features.filter((f) => f.anomalous).length >= 2) {
    verdict = 'Alert Triggered';
  } else if (maxRobustZ >= 3.0) {
    verdict = 'Watchlist';
  }

  return {
    uid: profile.uid,
    packageName: profile.packageName,
    baselineSource: profile.baselineSource,
    maxRobustZ: Number(maxRobustZ.toFixed(2)),
    anomalyScore,
    verdict,
    withinAlertBudget: verdict !== 'Alert Triggered',
    features,
  };
}
