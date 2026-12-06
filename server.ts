import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  getActiveSignedPolicy,
  getPublicKeyInfo,
  issueSignedPolicy,
  runHybridHandshakeBenchmark,
  verifyPolicyEnvelope,
  type CryptoPolicyPayload,
} from './src/core/cryptoPolicy.ts';
import {
  evaluateShadowVector,
  listAppBaselines,
  type HourlyUidVector,
} from './src/core/shadowMode.ts';
import {
  batchLookup,
  computeTrustScore,
  listRegistryApps,
  listWebhooks,
  registerApp,
  registerWebhook,
  updateAppManifest,
  type AppManifest,
} from './src/core/registryStore.ts';
import {
  CURATED_AGENTS,
  IOS_AGENT_GUIDED_CHECKLIST,
  scanApkBehavioral,
  type ApkBehavioralInput,
} from './src/core/behavioralEngine.ts';
import {
  analyzeVoiceFeatures,
  computePeaceScore,
  type VoiceFeatureInput,
} from './src/core/voiceAndPeace.ts';
import {
  approveAndAdvanceRelease,
  buildSiemExport,
  generateMdmProfiles,
  listReleaseCandidates,
  runFederatedRound,
  submitDpSketch,
} from './src/core/hiveAndEnterprise.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PACKAGE_RE = /^[a-zA-Z0-9._-]{3,128}$/;
const SHA256_RE = /^[a-fA-F0-9]{64}$/;
const DOMAIN_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9-]{1,63})+$/;

function isSafeHttpsWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^0\./.test(host) ||
      /^\d+\.\d+\.\d+\.\d+$/.test(host)
    ) {
      return false;
    }
    return DOMAIN_RE.test(host);
  } catch {
    return false;
  }
}

function isFiniteNonNeg(v: unknown, max = 1_000_000): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // --- Health ---
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'vulzero-core-prototype',
      policyVersion: getActiveSignedPolicy().payload.policy_version,
      keyFingerprint: getPublicKeyInfo().keyFingerprint,
      registeredApps: listRegistryApps().length,
    });
  });

  // --- Signed Crypto Policy & Rosenpass Handshake ---
  app.get('/api/policy/active', (_req: Request, res: Response) => {
    res.json({
      publicKey: getPublicKeyInfo(),
      activePolicy: getActiveSignedPolicy(),
    });
  });

  app.post('/api/policy/sign', (req: Request, res: Response) => {
    const body = req.body as Partial<CryptoPolicyPayload> | null;
    if (
      !body ||
      typeof body !== 'object' ||
      typeof body.policy_version !== 'number' ||
      !Array.isArray(body.kem) ||
      !Array.isArray(body.sig) ||
      !Array.isArray(body.aead) ||
      typeof body.min_app_build !== 'number' ||
      !body.rollout ||
      typeof body.rollout.cohort_pct !== 'number' ||
      typeof body.rollout.kill_after_h !== 'number' ||
      typeof body.not_after !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid crypto policy payload structure.' });
      return;
    }

    const result = issueSignedPolicy({
      policy_version: body.policy_version,
      kem: body.kem.map(String),
      sig: body.sig.map(String),
      aead: body.aead.map(String),
      min_app_build: body.min_app_build,
      rollout: {
        cohort_pct: Math.min(100, Math.max(1, Math.round(body.rollout.cohort_pct))),
        kill_after_h: Math.min(168, Math.max(1, Math.round(body.rollout.kill_after_h))),
      },
      not_after: body.not_after,
    });

    if (!result.ok) {
      res.status(422).json({ error: result.error });
      return;
    }

    res.status(201).json(result.envelope);
  });

  app.post('/api/policy/verify', (req: Request, res: Response) => {
    const { payload, signatureBase64, installedVersion, deviceAppBuild } = req.body ?? {};
    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof signatureBase64 !== 'string' ||
      typeof installedVersion !== 'number' ||
      typeof deviceAppBuild !== 'number'
    ) {
      res.status(400).json({
        error: 'Required fields: payload, signatureBase64, installedVersion, deviceAppBuild.',
      });
      return;
    }

    const verification = verifyPolicyEnvelope({
      payload: payload as CryptoPolicyPayload,
      signatureBase64,
      installedVersion,
      deviceAppBuild,
    });
    res.json(verification);
  });

  app.post('/api/handshake/benchmark', (_req: Request, res: Response) => {
    res.json(runHybridHandshakeBenchmark());
  });

  // --- Shadow Mode Baseline Engine ---
  app.get('/api/shadow/baselines', (_req: Request, res: Response) => {
    res.json({ baselines: listAppBaselines() });
  });

  app.post('/api/shadow/evaluate', (req: Request, res: Response) => {
    const { packageName, vector } = req.body ?? {};
    if (typeof packageName !== 'string' || !PACKAGE_RE.test(packageName) || !vector) {
      res.status(400).json({ error: 'Invalid packageName or hourly feature vector.' });
      return;
    }

    const v = vector as Partial<HourlyUidVector>;
    if (
      !isFiniteNonNeg(v.bytesUpKb, 500_000) ||
      !isFiniteNonNeg(v.bytesDownKb, 500_000) ||
      !isFiniteNonNeg(v.distinctDomains, 10_000) ||
      !isFiniteNonNeg(v.asnEntropy, 16) ||
      !isFiniteNonNeg(v.nightBackgroundRatio, 1) ||
      !isFiniteNonNeg(v.wakeups, 5_000)
    ) {
      res.status(400).json({ error: 'All vector telemetry metrics must be valid non-negative numbers.' });
      return;
    }

    const result = evaluateShadowVector(packageName, {
      bytesUpKb: v.bytesUpKb,
      bytesDownKb: v.bytesDownKb,
      distinctDomains: v.distinctDomains,
      asnEntropy: v.asnEntropy,
      nightBackgroundRatio: v.nightBackgroundRatio,
      wakeups: v.wakeups,
    });

    if (!result) {
      res.status(404).json({ error: `No Shadow Mode baseline found for ${packageName}.` });
      return;
    }

    res.json(result);
  });

  // --- App Innocence Registry API v1 ---
  app.get('/api/v1/apps', (_req: Request, res: Response) => {
    res.json({ apps: listRegistryApps() });
  });

  app.post('/api/v1/apps', (req: Request, res: Response) => {
    const { package: pkg, signing_cert_sha256: cert, domain } = req.body ?? {};
    if (
      typeof pkg !== 'string' ||
      !PACKAGE_RE.test(pkg) ||
      typeof cert !== 'string' ||
      !SHA256_RE.test(cert) ||
      typeof domain !== 'string' ||
      !DOMAIN_RE.test(domain)
    ) {
      res.status(400).json({
        error:
          'Provide valid package name, 64-character hex signing_cert_sha256, and publisher domain.',
      });
      return;
    }

    const created = registerApp({
      package: pkg,
      signing_cert_sha256: cert,
      domain,
    });
    res.status(201).json({
      app: created,
      verificationChallenge: `https://${created.domain}/.well-known/vulzero-app.json`,
    });
  });

  app.put('/api/v1/apps/:id/manifest', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const body = req.body as Partial<AppManifest> | null;
    if (
      !body ||
      typeof body.package !== 'string' ||
      !PACKAGE_RE.test(body.package) ||
      typeof body.signing_cert_sha256 !== 'string' ||
      !SHA256_RE.test(body.signing_cert_sha256) ||
      typeof body.versions !== 'string' ||
      !Array.isArray(body.endpoints) ||
      !Array.isArray(body.sdks) ||
      !isFiniteNonNeg(body.egress_p95_mb_day, 100_000) ||
      typeof body.background_network !== 'boolean'
    ) {
      res.status(400).json({ error: 'Invalid App Innocence manifest payload.' });
      return;
    }

    const sanitizedEndpoints = body.endpoints
      .slice(0, 50)
      .filter(
        (ep) =>
          ep &&
          typeof ep.domain === 'string' &&
          DOMAIN_RE.test(ep.domain) &&
          typeof ep.purpose === 'string'
      )
      .map((ep) => ({ domain: ep.domain.trim(), purpose: ep.purpose.trim().slice(0, 64) }));

    const updated = updateAppManifest(id, {
      package: body.package,
      signing_cert_sha256: body.signing_cert_sha256.toLowerCase(),
      versions: body.versions.slice(0, 32),
      endpoints: sanitizedEndpoints,
      sdks: body.sdks.slice(0, 50).map((s) => String(s).slice(0, 64)),
      egress_p95_mb_day: body.egress_p95_mb_day,
      background_network: body.background_network,
    });

    if (!updated) {
      res.status(404).json({ error: 'Registered app not found.' });
      return;
    }

    res.json({ app: updated });
  });

  app.get('/api/v1/apps/:id/trust', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const trust = computeTrustScore(id);
    if (!trust) {
      res.status(404).json({ error: 'Registered app not found.' });
      return;
    }
    res.json(trust);
  });

  app.post('/api/v1/lookups:batch', (req: Request, res: Response) => {
    const { pairs } = req.body ?? {};
    if (!Array.isArray(pairs) || pairs.length === 0 || pairs.length > 500) {
      res.status(400).json({ error: 'pairs must be an array of 1 to 500 package+cert objects.' });
      return;
    }

    const validPairs = pairs.every(
      (p) =>
        p &&
        typeof p.package === 'string' &&
        PACKAGE_RE.test(p.package) &&
        typeof p.signing_cert_sha256 === 'string' &&
        SHA256_RE.test(p.signing_cert_sha256)
    );
    if (!validPairs) {
      res.status(400).json({ error: 'Every lookup item requires a valid package and 64-hex signing_cert_sha256.' });
      return;
    }

    res.json({
      count: pairs.length,
      results: batchLookup(pairs),
    });
  });

  app.get('/api/v1/webhooks', (_req: Request, res: Response) => {
    res.json({ webhooks: listWebhooks() });
  });

  app.post('/api/v1/webhooks', (req: Request, res: Response) => {
    const { url, events } = req.body ?? {};
    if (typeof url !== 'string' || !isSafeHttpsWebhookUrl(url)) {
      res.status(400).json({
        error: 'Webhook url must be a valid public HTTPS URL (loopback and private addresses are blocked).',
      });
      return;
    }
    const safeEvents = Array.isArray(events) && events.length > 0
      ? events.slice(0, 10).map((e) => String(e).slice(0, 48))
      : ['drift.undeclared_egress'];

    res.status(201).json({ webhook: registerWebhook(url, safeEvents) });
  });

  // --- Behavioral Malware Engine & AI Agent Monitor ---
  app.post('/api/behavioral/scan', (req: Request, res: Response) => {
    const b = req.body as Partial<ApkBehavioralInput> | null;
    const validSources = new Set(['play_store', 'oem_store', 'sideloaded', 'unknown']);
    if (
      !b ||
      typeof b.packageName !== 'string' ||
      !PACKAGE_RE.test(b.packageName) ||
      typeof b.installSource !== 'string' ||
      !validSources.has(b.installSource) ||
      !isFiniteNonNeg(b.reflectionApiCount, 10_000) ||
      !isFiniteNonNeg(b.dangerousPermissions, 100)
    ) {
      res.status(400).json({ error: 'Invalid APK behavioral scan input.' });
      return;
    }

    res.json(
      scanApkBehavioral({
        packageName: b.packageName,
        installSource: b.installSource as ApkBehavioralInput['installSource'],
        accessibilityService: Boolean(b.accessibilityService),
        notificationListener: Boolean(b.notificationListener),
        deviceAdmin: Boolean(b.deviceAdmin),
        overlayPermission: Boolean(b.overlayPermission),
        dexClassLoader: Boolean(b.dexClassLoader),
        inMemoryDexClassLoader: Boolean(b.inMemoryDexClassLoader),
        packedNativeLibs: Boolean(b.packedNativeLibs),
        reflectionApiCount: b.reflectionApiCount,
        dangerousPermissions: b.dangerousPermissions,
      })
    );
  });

  app.get('/api/agents', (_req: Request, res: Response) => {
    res.json({
      agents: CURATED_AGENTS,
      iosChecklist: IOS_AGENT_GUIDED_CHECKLIST,
    });
  });

  // --- Voice Check & Peace Score k-Anonymity ---
  app.post('/api/voice/analyze', (req: Request, res: Response) => {
    const v = req.body as Partial<VoiceFeatureInput> | null;
    if (
      !v ||
      !isFiniteNonNeg(v.durationSec, 3600) ||
      !isFiniteNonNeg(v.sampleRateHz, 192000) ||
      !isFiniteNonNeg(v.rmsEnergy, 10) ||
      !isFiniteNonNeg(v.zeroCrossingRate, 1) ||
      !isFiniteNonNeg(v.spectralFlatness, 1) ||
      !isFiniteNonNeg(v.pitchVariance, 1) ||
      !isFiniteNonNeg(v.silenceRatio, 1)
    ) {
      res.status(400).json({ error: 'Invalid acoustic feature vector.' });
      return;
    }
    res.json(
      analyzeVoiceFeatures({
        durationSec: v.durationSec,
        sampleRateHz: v.sampleRateHz,
        rmsEnergy: v.rmsEnergy,
        zeroCrossingRate: v.zeroCrossingRate,
        spectralFlatness: v.spectralFlatness,
        pitchVariance: v.pitchVariance,
        silenceRatio: v.silenceRatio,
      })
    );
  });

  app.post('/api/peace/compute', (req: Request, res: Response) => {
    const { os, network, appTrust, quantum, hashPrefix5 } = req.body ?? {};
    if (
      (os !== 'android' && os !== 'ios') ||
      !isFiniteNonNeg(network, 100) ||
      !isFiniteNonNeg(appTrust, 100) ||
      !isFiniteNonNeg(quantum, 100)
    ) {
      res.status(400).json({ error: 'Invalid Peace Score parameters.' });
      return;
    }
    const cleanPrefix =
      typeof hashPrefix5 === 'string' && /^[a-fA-F0-9]{5}$/.test(hashPrefix5)
        ? hashPrefix5.toUpperCase()
        : undefined;
    res.json(computePeaceScore({ os, network, appTrust, quantum, hashPrefix5: cleanPrefix }));
  });

  // --- Hive-Mind DP, Federated Learning & 5-Step Release Gate ---
  app.post('/api/hive/dp-report', (req: Request, res: Response) => {
    const { deviceKeyHash, attested, epsilon, rawMetricValue, metricName } = req.body ?? {};
    if (
      typeof deviceKeyHash !== 'string' ||
      deviceKeyHash.length < 4 ||
      deviceKeyHash.length > 64 ||
      typeof epsilon !== 'number' ||
      !Number.isFinite(epsilon) ||
      !isFiniteNonNeg(rawMetricValue, 1_000_000)
    ) {
      res.status(400).json({ error: 'Invalid DP report payload.' });
      return;
    }
    res.json(
      submitDpSketch({
        deviceKeyHash,
        attested: Boolean(attested),
        epsilon,
        rawMetricValue,
        metricName: typeof metricName === 'string' ? metricName.slice(0, 64) : 'metric',
      })
    );
  });

  app.post('/api/hive/fl-round', (req: Request, res: Response) => {
    const { totalClients, byzantinePct, clipNorm, trimBeta } = req.body ?? {};
    if (
      !isFiniteNonNeg(totalClients, 50_000) ||
      !isFiniteNonNeg(byzantinePct, 40) ||
      !isFiniteNonNeg(clipNorm, 50) ||
      !isFiniteNonNeg(trimBeta, 0.4)
    ) {
      res.status(400).json({ error: 'Invalid FL round configuration.' });
      return;
    }
    res.json(runFederatedRound({ totalClients, byzantinePct, clipNorm, trimBeta }));
  });

  app.get('/api/hive/releases', (_req: Request, res: Response) => {
    res.json({ releases: listReleaseCandidates() });
  });

  app.post('/api/hive/releases/:id/advance', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const reviewer = typeof req.body?.reviewer === 'string' ? req.body.reviewer.slice(0, 64) : '';
    const outcome = approveAndAdvanceRelease(id, reviewer);
    if (!outcome.ok) {
      res.status(422).json({ error: outcome.error });
      return;
    }
    res.json({ candidate: outcome.candidate });
  });

  // --- Enterprise SIEM Export & MDM Profile Generator ---
  app.post('/api/enterprise/siem-export', (req: Request, res: Response) => {
    const { deviceId, os, packageName, severity, summary } = req.body ?? {};
    if (
      typeof deviceId !== 'string' ||
      (os !== 'Android' && os !== 'iOS') ||
      typeof packageName !== 'string' ||
      !PACKAGE_RE.test(packageName) ||
      !isFiniteNonNeg(severity, 10) ||
      typeof summary !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid SIEM alert payload.' });
      return;
    }
    res.json(
      buildSiemExport({
        deviceId: deviceId.slice(0, 64),
        os,
        packageName,
        severity: Math.round(severity),
        summary: summary.slice(0, 240),
      })
    );
  });

  app.get('/api/enterprise/mdm-profile', (req: Request, res: Response) => {
    const domain = typeof req.query.domain === 'string' ? req.query.domain : 'corp.example.com';
    const allowlist = listRegistryApps()
      .filter((a) => a.verified)
      .map((a) => a.package);
    res.json(generateMdmProfiles(domain, allowlist));
  });

  // --- Static Allowlisted Native Starter Source Reader (zero path-traversal surface) ---
  const NATIVE_ALLOWLIST: Record<string, string> = {
    cargo: 'native/rust-core/Cargo.toml',
    rust: 'native/rust-core/src/lib.rs',
    android: 'native/android/VulZeroVpnService.kt',
    ios: 'native/ios/PacketTunnelProvider.swift',
  };

  app.get('/api/native/file/:key', (req: Request, res: Response) => {
    const key = String(req.params.key ?? '');
    const relPath = NATIVE_ALLOWLIST[key];
    if (!relPath) {
      res.status(404).json({ error: 'Unknown native starter file key.' });
      return;
    }
    const baseDir = path.resolve(__dirname, 'native');
    const resolved = path.resolve(__dirname, relPath);
    if (!resolved.startsWith(baseDir + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Native starter file unavailable.' });
      return;
    }
    res.json({ path: relPath, content: fs.readFileSync(resolved, 'utf8') });
  });

  // --- Frontend Serving (Vite dev middleware in dev, dist/ in production) ---
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VulZero Core Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VulZero server:', err);
  process.exit(1);
});
