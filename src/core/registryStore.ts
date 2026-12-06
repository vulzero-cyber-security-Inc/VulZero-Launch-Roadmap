import crypto from 'node:crypto';

export interface RegistryEndpointDecl {
  domain: string;
  purpose: string;
}

export interface AppManifest {
  package: string;
  signing_cert_sha256: string;
  versions: string;
  endpoints: RegistryEndpointDecl[];
  sdks: string[];
  egress_p95_mb_day: number;
  background_network: boolean;
}

export interface RegistryAppRecord {
  id: string;
  package: string;
  signing_cert_sha256: string;
  domain: string;
  verified: boolean;
  createdAt: string;
  signingContinuityDays: number;
  incidentCount: number;
  observedDriftDomains: string[];
  lastDriftAt: string | null;
  manifest: AppManifest | null;
}

export interface TrustScoreResponse {
  appId: string;
  package: string;
  signing_cert_sha256: string;
  verified: boolean;
  score: number; // 0 - 1000
  components: {
    declaredVsObserved: number; // max 450
    signingContinuity: number; // max 250
    publisherAge: number; // max 150
    incidentHistory: number; // max 150
  };
  lastDriftAt: string | null;
  undeclaredDomains: string[];
}

export interface WebhookSubscription {
  id: string;
  url: string;
  events: string[];
  createdAt: string;
}

const apps = new Map<string, RegistryAppRecord>();
const webhooks: WebhookSubscription[] = [];

// Seed initial reference apps matching the VulZero Registry specification
const SEED_APPS: RegistryAppRecord[] = [
  {
    id: 'app_flashlight_01',
    package: 'com.example.flashlight',
    signing_cert_sha256: '9f2c8a4b1e7d0f3a6c5b4d8e2f1a9c0b7e6d5a4f3c2b1a0e9d8c7b6a5f4e3d2c',
    domain: 'example.com',
    verified: true,
    createdAt: '2026-06-15T00:00:00Z',
    signingContinuityDays: 365,
    incidentCount: 0,
    observedDriftDomains: [],
    lastDriftAt: null,
    manifest: {
      package: 'com.example.flashlight',
      signing_cert_sha256: '9f2c8a4b1e7d0f3a6c5b4d8e2f1a9c0b7e6d5a4f3c2b1a0e9d8c7b6a5f4e3d2c',
      versions: '>=3.2.0',
      endpoints: [{ domain: 'api.example.com', purpose: 'sync' }],
      sdks: ['firebase-analytics', 'admob'],
      egress_p95_mb_day: 4,
      background_network: false,
    },
  },
  {
    id: 'app_signal_02',
    package: 'org.thoughtcrime.securesms',
    signing_cert_sha256: '29f34e5f27f211b424bc5bf9d67162c0eafba2da35af35c16416fc446276ba26',
    domain: 'signal.org',
    verified: true,
    createdAt: '2024-01-10T00:00:00Z',
    signingContinuityDays: 980,
    incidentCount: 0,
    observedDriftDomains: [],
    lastDriftAt: null,
    manifest: {
      package: 'org.thoughtcrime.securesms',
      signing_cert_sha256: '29f34e5f27f211b424bc5bf9d67162c0eafba2da35af35c16416fc446276ba26',
      versions: '>=7.0.0',
      endpoints: [
        { domain: 'chat.signal.org', purpose: 'messaging' },
        { domain: 'cdn2.signal.org', purpose: 'attachments' },
      ],
      sdks: [],
      egress_p95_mb_day: 38,
      background_network: true,
    },
  },
  {
    id: 'app_pdfscan_03',
    package: 'com.quicktools.pdfscanner',
    signing_cert_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
    domain: 'quicktools-apps.example',
    verified: true,
    createdAt: '2026-09-01T00:00:00Z',
    signingContinuityDays: 95,
    incidentCount: 1,
    observedDriftDomains: ['telemetry-collect.undeclared-broker.example'],
    lastDriftAt: '2026-12-02T14:22:00Z',
    manifest: {
      package: 'com.quicktools.pdfscanner',
      signing_cert_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
      versions: '>=1.4.0',
      endpoints: [{ domain: 'ocr.quicktools-apps.example', purpose: 'document-ocr' }],
      sdks: ['crashlytics'],
      egress_p95_mb_day: 12,
      background_network: false,
    },
  },
];

SEED_APPS.forEach((rec) => apps.set(rec.id, rec));

export function listRegistryApps(): RegistryAppRecord[] {
  return Array.from(apps.values());
}

export function registerApp(input: {
  package: string;
  signing_cert_sha256: string;
  domain: string;
}): RegistryAppRecord {
  const id = `app_${crypto.randomBytes(5).toString('hex')}`;
  const record: RegistryAppRecord = {
    id,
    package: input.package.trim(),
    signing_cert_sha256: input.signing_cert_sha256.trim().toLowerCase(),
    domain: input.domain.trim().toLowerCase(),
    verified: false,
    createdAt: new Date().toISOString(),
    signingContinuityDays: 1,
    incidentCount: 0,
    observedDriftDomains: [],
    lastDriftAt: null,
    manifest: null,
  };
  apps.set(id, record);
  return record;
}

export function updateAppManifest(id: string, manifest: AppManifest): RegistryAppRecord | null {
  const existing = apps.get(id);
  if (!existing) return null;
  const updated: RegistryAppRecord = {
    ...existing,
    verified: manifest.signing_cert_sha256.toLowerCase() === existing.signing_cert_sha256,
    manifest,
  };
  apps.set(id, updated);
  return updated;
}

export function computeTrustScore(id: string): TrustScoreResponse | null {
  const rec = apps.get(id);
  if (!rec) return null;

  const declaredVsObserved = !rec.manifest
    ? 180
    : Math.max(0, 450 - rec.observedDriftDomains.length * 160);
  const signingContinuity = Math.min(250, Math.round((rec.signingContinuityDays / 365) * 250));
  const ageDays = Math.max(
    1,
    Math.round((Date.now() - Date.parse(rec.createdAt)) / (1000 * 60 * 60 * 24))
  );
  const publisherAge = Math.min(150, Math.round((ageDays / 365) * 150));
  const incidentHistory = Math.max(0, 150 - rec.incidentCount * 75);

  const score = Math.min(
    1000,
    declaredVsObserved + signingContinuity + publisherAge + incidentHistory
  );

  return {
    appId: rec.id,
    package: rec.package,
    signing_cert_sha256: rec.signing_cert_sha256,
    verified: rec.verified,
    score,
    components: {
      declaredVsObserved,
      signingContinuity,
      publisherAge,
      incidentHistory,
    },
    lastDriftAt: rec.lastDriftAt,
    undeclaredDomains: rec.observedDriftDomains,
  };
}

export function batchLookup(
  pairs: { package: string; signing_cert_sha256: string }[]
): Array<{
  package: string;
  signing_cert_sha256: string;
  found: boolean;
  appId?: string;
  trustScore?: number;
  verified?: boolean;
}> {
  const all = Array.from(apps.values());
  return pairs.map((pair) => {
    const match = all.find(
      (a) =>
        a.package === pair.package &&
        a.signing_cert_sha256.toLowerCase() === pair.signing_cert_sha256.toLowerCase()
    );
    if (!match) {
      return {
        package: pair.package,
        signing_cert_sha256: pair.signing_cert_sha256,
        found: false,
      };
    }
    const trust = computeTrustScore(match.id);
    return {
      package: pair.package,
      signing_cert_sha256: pair.signing_cert_sha256,
      found: true,
      appId: match.id,
      trustScore: trust?.score ?? 0,
      verified: match.verified,
    };
  });
}

export function listWebhooks(): WebhookSubscription[] {
  return [...webhooks];
}

export function registerWebhook(url: string, events: string[]): WebhookSubscription {
  const sub: WebhookSubscription = {
    id: `wh_${crypto.randomBytes(4).toString('hex')}`,
    url,
    events,
    createdAt: new Date().toISOString(),
  };
  webhooks.push(sub);
  return sub;
}
