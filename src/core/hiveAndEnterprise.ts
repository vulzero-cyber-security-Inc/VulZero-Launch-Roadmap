import crypto from 'node:crypto';

export interface DpReportRequest {
  deviceKeyHash: string;
  attested: boolean;
  epsilon: number;
  rawMetricValue: number;
  metricName: string;
}

export interface DpReportResult {
  accepted: boolean;
  reason?: string;
  ohttpRelayStrippedIp: true;
  privatizedValue?: number;
  noiseAdded?: number;
  dailyEpsilonUsed: number;
  dailyEpsilonLimit: 4;
  reportsUsedToday: number;
  dailyReportLimit: 24;
}

export interface FlRoundRequest {
  totalClients: number;
  byzantinePct: number; // 0 - 30
  clipNorm: number; // L2 norm clip
  trimBeta: number; // e.g. 0.10 (10%)
}

export interface FlRoundResult {
  attestedClients: number;
  byzantineClients: number;
  trueWeightTarget: number;
  naiveMeanWeight: number;
  trimmedMeanWeight: number;
  naiveAccuracyDropPts: number;
  trimmedAccuracyDropPts: number;
  meetsEnterpriseGate: boolean;
}

export interface ReleaseCandidate {
  id: string;
  bundleName: string;
  version: number;
  author: string;
  reviewer: string | null;
  holdoutFpDeltaPct: number;
  backdoorProbePassed: boolean;
  hsmSigned: boolean;
  stage: 'Holdout Eval' | '2-Person Review' | '1% Canary' | '10% Rollout' | '50% Rollout' | '100% Fleet';
}

const deviceBudgets = new Map<string, { epsilonUsed: number; reports: number }>();

const releaseCandidates: ReleaseCandidate[] = [
  {
    id: 'rel_apk_v24',
    bundleName: 'apk-classifier-gbdt-2027q4.litert',
    version: 24,
    author: 'ml-eng-1',
    reviewer: 'threat-analyst-1',
    holdoutFpDeltaPct: 0.04,
    backdoorProbePassed: true,
    hsmSigned: true,
    stage: '10% Rollout',
  },
  {
    id: 'rel_rules_v19',
    bundleName: 'shadow-fleet-priors-v19.cbor',
    version: 19,
    author: 'threat-analyst-2',
    reviewer: null,
    holdoutFpDeltaPct: 0.03,
    backdoorProbePassed: true,
    hsmSigned: false,
    stage: '2-Person Review',
  },
];

function sampleLaplace(scale: number): number {
  const u = Math.random() - 0.5;
  return -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u) + 1e-12);
}

export function submitDpSketch(req: DpReportRequest): DpReportResult {
  const current = deviceBudgets.get(req.deviceKeyHash) ?? { epsilonUsed: 0, reports: 0 };

  if (!req.attested) {
    return {
      accepted: false,
      reason: 'Play Integrity / App Attest token required on 100% of Hive reports.',
      ohttpRelayStrippedIp: true,
      dailyEpsilonUsed: Number(current.epsilonUsed.toFixed(2)),
      dailyEpsilonLimit: 4,
      reportsUsedToday: current.reports,
      dailyReportLimit: 24,
    };
  }

  if (req.epsilon <= 0 || req.epsilon > 1) {
    return {
      accepted: false,
      reason: 'Local DP budget per report must satisfy 0 < ε ≤ 1.0.',
      ohttpRelayStrippedIp: true,
      dailyEpsilonUsed: Number(current.epsilonUsed.toFixed(2)),
      dailyEpsilonLimit: 4,
      reportsUsedToday: current.reports,
      dailyReportLimit: 24,
    };
  }

  if (current.epsilonUsed + req.epsilon > 4.0001) {
    return {
      accepted: false,
      reason: 'Daily device privacy budget exhausted (≤ 4.0 ε/device/day).',
      ohttpRelayStrippedIp: true,
      dailyEpsilonUsed: Number(current.epsilonUsed.toFixed(2)),
      dailyEpsilonLimit: 4,
      reportsUsedToday: current.reports,
      dailyReportLimit: 24,
    };
  }

  if (current.reports >= 24) {
    return {
      accepted: false,
      reason: 'Daily device rate limit reached (24 reports/day/device key).',
      ohttpRelayStrippedIp: true,
      dailyEpsilonUsed: Number(current.epsilonUsed.toFixed(2)),
      dailyEpsilonLimit: 4,
      reportsUsedToday: current.reports,
      dailyReportLimit: 24,
    };
  }

  const sensitivity = 1.0;
  const noise = sampleLaplace(sensitivity / req.epsilon);
  const privatizedValue = Number(Math.max(0, req.rawMetricValue + noise).toFixed(2));

  const next = {
    epsilonUsed: current.epsilonUsed + req.epsilon,
    reports: current.reports + 1,
  };
  deviceBudgets.set(req.deviceKeyHash, next);

  return {
    accepted: true,
    ohttpRelayStrippedIp: true,
    privatizedValue,
    noiseAdded: Number(noise.toFixed(3)),
    dailyEpsilonUsed: Number(next.epsilonUsed.toFixed(2)),
    dailyEpsilonLimit: 4,
    reportsUsedToday: next.reports,
    dailyReportLimit: 24,
  };
}

export function runFederatedRound(req: FlRoundRequest): FlRoundResult {
  const total = Math.max(1000, Math.min(10000, Math.round(req.totalClients)));
  const byzantineCount = Math.round(total * (req.byzantinePct / 100));
  const honestCount = total - byzantineCount;
  const trueTarget = 1.0;

  const updates: number[] = [];
  for (let i = 0; i < honestCount; i++) {
    // Honest updates cluster tightly around 1.0 with slight device heterogeneity
    const jitter = (Math.random() - 0.5) * 0.16;
    updates.push(trueTarget + jitter);
  }
  for (let i = 0; i < byzantineCount; i++) {
    // Byzantine clients inject extreme poisoned gradients before clipping
    updates.push(18.0 + Math.random() * 6.0);
  }

  const naiveMean = updates.reduce((s, v) => s + v, 0) / updates.length;

  // Apply L2 norm clipping + coordinate-wise trimmed mean (β)
  const clipped = updates.map((u) => Math.max(-req.clipNorm, Math.min(req.clipNorm, u)));
  clipped.sort((a, b) => a - b);
  const trimCount = Math.floor(clipped.length * req.trimBeta);
  const trimmedSlice = clipped.slice(trimCount, clipped.length - trimCount);
  const trimmedMean = trimmedSlice.reduce((s, v) => s + v, 0) / Math.max(1, trimmedSlice.length);

  const naiveAccuracyDropPts = Number((Math.abs(naiveMean - trueTarget) * 14).toFixed(2));
  const trimmedAccuracyDropPts = Number((Math.abs(trimmedMean - trueTarget) * 14).toFixed(2));

  return {
    attestedClients: total,
    byzantineClients: byzantineCount,
    trueWeightTarget: trueTarget,
    naiveMeanWeight: Number(naiveMean.toFixed(3)),
    trimmedMeanWeight: Number(trimmedMean.toFixed(3)),
    naiveAccuracyDropPts,
    trimmedAccuracyDropPts,
    meetsEnterpriseGate: trimmedAccuracyDropPts <= 1.0,
  };
}

export function listReleaseCandidates(): ReleaseCandidate[] {
  return releaseCandidates;
}

export function approveAndAdvanceRelease(
  id: string,
  reviewer: string
): { ok: boolean; error?: string; candidate?: ReleaseCandidate } {
  const target = releaseCandidates.find((r) => r.id === id);
  if (!target) return { ok: false, error: 'Release candidate not found.' };

  if (target.holdoutFpDeltaPct > 0.1) {
    return { ok: false, error: 'Blocked: holdout false-positive increase exceeds 0.1% limit.' };
  }
  if (!target.backdoorProbePassed) {
    return { ok: false, error: 'Blocked: backdoor trigger-probe diff failed.' };
  }

  const cleanReviewer = reviewer.trim();
  if (target.stage === '2-Person Review') {
    if (!cleanReviewer || cleanReviewer === target.author) {
      return {
        ok: false,
        error: `Two-person review violation: reviewer must be distinct from author (${target.author}).`,
      };
    }
    target.reviewer = cleanReviewer;
    target.hsmSigned = true;
    target.stage = '1% Canary';
    return { ok: true, candidate: target };
  }

  const order: ReleaseCandidate['stage'][] = [
    'Holdout Eval',
    '2-Person Review',
    '1% Canary',
    '10% Rollout',
    '50% Rollout',
    '100% Fleet',
  ];
  const idx = order.indexOf(target.stage);
  if (idx >= 0 && idx < order.length - 1) {
    target.stage = order[idx + 1];
  }
  return { ok: true, candidate: target };
}

export function buildSiemExport(alert: {
  deviceId: string;
  os: 'Android' | 'iOS';
  packageName: string;
  severity: number;
  summary: string;
}) {
  const ts = new Date().toISOString();
  const eventId = `vz_${crypto.randomBytes(4).toString('hex')}`;
  const safeSummary = alert.summary.replace(/[|\r\n]/g, ' ');
  const cef = `CEF:0|VulZero|MobileEdge|1.0|${eventId}|${safeSummary}|${alert.severity}|dstApp=${alert.packageName} dvcOs=${alert.os} deviceExternalId=${alert.deviceId} rt=${Date.now()}`;

  const splunkHec = {
    time: Math.floor(Date.now() / 1000),
    host: alert.deviceId,
    source: 'vulzero:fleet',
    sourcetype: 'vulzero:alert',
    event: {
      event_id: eventId,
      os: alert.os,
      package: alert.packageName,
      severity: alert.severity,
      summary: safeSummary,
      timestamp: ts,
    },
  };

  const sentinelRecord = {
    TimeGenerated: ts,
    Vendor: 'VulZero',
    Product: 'VulZero Enterprise',
    EventId: eventId,
    DeviceId: alert.deviceId,
    DeviceOS: alert.os,
    TargetPackage: alert.packageName,
    Severity: alert.severity,
    Description: safeSummary,
  };

  return { cef, splunkHec, sentinelRecord };
}

export function generateMdmProfiles(orgDomain: string, managedPackages: string[]) {
  const safeDomain = orgDomain.replace(/[^a-zA-Z0-9.-]/g, '') || 'corp.example.com';
  const pkgs = managedPackages.slice(0, 10);

  const iosMobileConfig = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadDisplayName</key>
  <string>VulZero Enterprise Per-App VPN (${safeDomain})</string>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadType</key>
      <string>com.apple.vpn.managed.applayer</string>
      <key>VPNType</key>
      <string>VPN</string>
      <key>VPNSubType</key>
      <string>com.vulzero.ios.tunnel</string>
      <key>VendorConfig</key>
      <dict>
        <key>TenantDomain</key>
        <string>${safeDomain}</string>
        <key>PQSuite</key>
        <string>X25519MLKEM768</string>
      </dict>
      <key>OnDemandMatchAppEnabled</key>
      <true/>
    </dict>
  </array>
</dict>
</plist>`;

  const androidEnterpriseConfig = {
    managedProperty: [
      { key: 'tenant_domain', valueString: safeDomain },
      { key: 'always_on_vpn', valueBool: true },
      { key: 'pq_handshake_required', valueBool: true },
      { key: 'siem_export_enabled', valueBool: true },
      { key: 'knox_telemetry_enabled', valueBool: true },
      { key: 'allowlisted_packages', valueStringArray: pkgs },
    ],
  };

  return { iosMobileConfig, androidEnterpriseConfig };
}
