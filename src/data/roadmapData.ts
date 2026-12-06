import architectureHeroImg from '../assets/images/vulzero_architecture_hero_1796464231264.jpg';

export type SectionId =
  | 'command'
  | 'overview'
  | 'workbench'
  | 'roadmap'
  | 'engines'
  | 'architecture'
  | 'platform'
  | 'criteria'
  | 'business'
  | 'risks';

export interface NavItem {
  id: SectionId;
  label: string;
  shortLabel: string;
  summary: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'command',
    label: 'Fleet Command',
    shortLabel: 'Command',
    summary: 'Kinetic fleet telemetry, Peace Score gauge, anomaly heatmap, and live release queue',
  },
  {
    id: 'overview',
    label: 'Executive Overview',
    shortLabel: 'Overview',
    summary: 'Bottom line, launch dates, and MVP v1.0 scope',
  },
  {
    id: 'workbench',
    label: 'Core Workbench',
    shortLabel: 'Workbench',
    summary: 'Live signed crypto policy, Shadow Mode scorer, and Registry API v1',
  },
  {
    id: 'roadmap',
    label: 'Quarterly Roadmap',
    shortLabel: 'Roadmap',
    summary: 'Q1 2027 – Q4 2028 deliverables, tracks, and KPIs',
  },
  {
    id: 'engines',
    label: 'Platform & Engines',
    shortLabel: 'Engines',
    summary: 'OS constraints, 7 engine specs, and Peace Score formula',
  },
  {
    id: 'architecture',
    label: 'Architecture & Crypto',
    shortLabel: 'Architecture',
    summary: 'Rust/UniFFI edge-cloud topology, PQ handshake, and stack',
  },
  {
    id: 'platform',
    label: 'Hive-Mind & Registry',
    shortLabel: 'Hive & API',
    summary: 'DP/FL training pipeline, release gate, and Registry API',
  },
  {
    id: 'criteria',
    label: 'Acceptance Criteria',
    shortLabel: 'Criteria',
    summary: 'Device lab and quantitative release gates',
  },
  {
    id: 'business',
    label: 'Monetization & Team',
    shortLabel: 'Business',
    summary: 'Tier rollout, conversion gates, and headcount ramp',
  },
  {
    id: 'risks',
    label: 'Risks & Dependencies',
    shortLabel: 'Risks',
    summary: 'Risk register, owners, and critical-path dependencies',
  },
];

export const ASSETS = {
  logo: '/assets/aistudio/vulzero_13521640.jpg',
  logoLight: '/assets/aistudio/vulzero-logo-light.png',
  logoDark: '/assets/aistudio/vulzero-logo-dark.png',
  architectureHero: architectureHeroImg,
};

export type MilestoneStatus = 'Done' | 'In Progress' | 'Planned';

export interface LaunchMilestone {
  id: string;
  milestone: string;
  date: string;
  quarterId: string;
  major: boolean;
  track: 'Consumer' | 'Platform' | 'Enterprise' | 'Compliance';
  status: MilestoneStatus;
  note: string;
  notes: string;
}

export const LAUNCH_MILESTONES: LaunchMilestone[] = [
  {
    id: 'm1',
    milestone: 'Closed alpha (Android, ~200 users)',
    date: 'May 2027',
    quarterId: 'Q2 2027',
    major: false,
    track: 'Consumer',
    status: 'In Progress',
    note: 'Security-community cohort validating Behavioral Engine v1 and Shadow Mode',
    notes:
      'Focuses on 14-day Shadow Mode baseline convergence across Galaxy A15, Pixel 8a, and Redmi Note 13 devices. Gate requires ≤3%/day battery overhead with the Rust VPN + ML-KEM-768 handshake active and zero crash-loop regressions on Android 14–16.',
  },
  {
    id: 'm2',
    milestone: 'Public beta (Play open testing + iOS TestFlight)',
    date: 'Sep 2027',
    quarterId: 'Q3 2027',
    major: false,
    track: 'Consumer',
    status: 'Planned',
    note: 'Voice Check, Hive v0 opt-in DP aggregates, and paywall price testing',
    notes:
      'Opens Play Open Testing and iOS TestFlight (capped under the 50 MB NetworkExtension memory ceiling). Validates Voice Check shared-audio triage, OHTTP relay privacy guarantees, and two-person human sign-off on Hive rule updates.',
  },
  {
    id: 'm3',
    milestone: 'v1.0 Android, Free + Pro $5',
    date: 'Oct 2027',
    quarterId: 'Q4 2027',
    major: true,
    track: 'Consumer',
    status: 'Planned',
    note: 'Full consumer suite on Google Play with local Free VPN and PQ-hybrid Pro tunnel',
    notes:
      'General availability on Google Play with Play VPN declaration and antivirus exemption finalized. Ships Free local tunnel + Pro $5/mo hybrid X25519+ML-KEM-768 tunnel, targeting 50k installs by year-end with ≤1 alert/user/week.',
  },
  {
    id: 'm4',
    milestone: 'v1.0 iOS lite',
    date: 'Nov 2027',
    quarterId: 'Q4 2027',
    major: true,
    track: 'Consumer',
    status: 'Planned',
    note: 'VPN, device-level Shadow Mode, Peace Score, Voice Check, and guided Agent checklist',
    notes:
      'Ships under the Apple organization account with an iOS-specific capability disclosure—omitting OS-blocked syscall and live-call hooks. Keeps Rust static core ≤35 MB RSS inside NetworkExtension while maintaining unified Peace Score UX.',
  },
  {
    id: 'm5',
    milestone: 'Family $10 + federated learning v1',
    date: 'Feb 2028',
    quarterId: 'Q1 2028',
    major: false,
    track: 'Platform',
    status: 'Planned',
    note: '5-device shared score tier and Flower FL with trimmed-mean / Krum defense',
    notes:
      'Unlocks 5-device household Peace Score sharing at $10/mo and turns on Flower federated learning rounds once fleet scale exceeds 10k active devices. Enforces Play Integrity / App Attest tokens, L2 norm clipping, multi-Krum aggregation, and 1% canary rollouts.',
  },
  {
    id: 'm6',
    milestone: 'Enterprise beta (MDM, SIEM)',
    date: 'Q2 2028',
    quarterId: 'Q2 2028',
    major: false,
    track: 'Enterprise',
    status: 'Planned',
    note: 'Android Enterprise + iOS MDM managed config unlocking iOS per-app VPN',
    notes:
      'Validates zero-touch deployment profiles across Microsoft Intune, Jamf, and Workspace ONE, bringing per-app VPN visibility to managed iOS fleets. Delivers verified Splunk HEC, Microsoft Sentinel, and Elastic SIEM event exporters.',
  },
  {
    id: 'm7',
    milestone: 'Enterprise GA + Registry API v1',
    date: 'Aug 2028',
    quarterId: 'Q3 2028',
    major: true,
    track: 'Enterprise',
    status: 'Planned',
    note: '$15–25/device annual contracts, public App Innocence Registry API, SOC 2 Type I',
    notes:
      'Opens general availability for $15–25/device enterprise seats alongside the public App Innocence Registry REST & webhook API seeded with 500 verified top apps. Closes SOC 2 Type I attestation ahead of enterprise procurement cycles.',
  },
  {
    id: 'm8',
    milestone: 'SOC 2 Type II, Registry trust scores',
    date: 'Q4 2028',
    quarterId: 'Q4 2028',
    major: false,
    track: 'Compliance',
    status: 'Planned',
    note: 'Fleet-wide crypto rotation drill (ML-DSA) and full Registry trust scoring',
    notes:
      'Completes the SOC 2 Type II observation window, runs a live fleet-wide post-quantum ML-DSA signing key rotation drill with zero downtime, and ties automated App Innocence Registry trust scores directly into enterprise allowlists.',
  },
];

export interface MvpScopeItem {
  title: string;
  detail: string;
  target: string;
}

export const MVP_IN_SCOPE: MvpScopeItem[] = [
  {
    title: 'Shadow Mode (14 days) + fleet priors',
    detail: 'Establishes per-app baselines while fleet priors supply day-1 known-bad alerts.',
    target: 'Android + iOS',
  },
  {
    title: 'PQ-hybrid VPN (X25519 + ML-KEM-768)',
    detail: 'Per-app egress accounting on Android; domain and volume telemetry on iOS.',
    target: 'Android + iOS',
  },
  {
    title: 'Behavioral Engine v1',
    detail: 'Permissions, AppOps, accessibility/overlay abuse, install source, and APK static/ML scoring.',
    target: 'Android',
  },
  {
    title: 'AI Agent Monitor v1',
    detail: 'Curated assistant inventory, roles, permissions, and per-UID egress vs fleet norm.',
    target: 'Android',
  },
  {
    title: 'Peace Score, all four pillars',
    detail: 'Weighted posture index spanning network, app trust, identity, and quantum readiness.',
    target: 'Android + iOS',
  },
  {
    title: 'Voice Check',
    detail: 'On-device anti-spoof analysis of shared voice notes and call recordings.',
    target: 'Android + iOS',
  },
  {
    title: 'Signed crypto policy',
    detail: 'CBOR hybrid-signed policy selecting and ordering compiled-in algorithms with anti-downgrade.',
    target: 'Rust Core',
  },
];

export const MVP_OUT_SCOPE: MvpScopeItem[] = [
  {
    title: 'Real-time call shield',
    detail: 'Call audio is blocked since Android 10 and unavailable via CallKit; requires OEM, carrier, or default-dialer path.',
    target: 'Pilot Q3 2028',
  },
  {
    title: 'True federated learning',
    detail: 'Requires ~50k active devices for meaningful rounds; v1 ships opt-in differentially private aggregates.',
    target: 'Feb 2028 (Q1)',
  },
  {
    title: 'Public App Innocence Registry',
    detail: 'Seeded internally with top 500 apps at v1.0 before opening developer portal and public API.',
    target: 'Beta Q2 / GA Q3 2028',
  },
  {
    title: 'Syscall / in-memory monitoring',
    detail: 'Unavailable on unrooted consumer devices; deferred to Knox and Android Enterprise managed fleets.',
    target: 'Enterprise 2028',
  },
  {
    title: 'Downloadable crypto code',
    detail: 'Prohibited under App Store guideline 2.5.2; policy swaps are config-only and new primitives ship via app updates.',
    target: 'Policy Constraint',
  },
];

export interface QuarterPlan {
  id: string;
  year: '2027' | '2028';
  phase: string;
  milestoneTag?: string;
  deliverables: string[];
  kpis: { metric: string; target: string }[];
  tracks: {
    android: string;
    ios: string;
    platform: string;
    enterprise: string;
  };
}

export const QUARTERS: QuarterPlan[] = [
  {
    id: 'Q1 2027',
    year: '2027',
    phase: 'Foundation',
    deliverables: [
      'Incorporate; Apple organization account; Play dev account; privacy counsel',
      'Android VPN prototype with hybrid PQ handshake',
      'Per-UID egress accounting + Shadow Mode baseline store',
      'Signed crypto policy format + key ceremony',
      'Threat model and on-device data inventory',
    ],
    kpis: [
      { metric: 'Tunnel throughput loss', target: '<5%' },
      { metric: 'Daily battery impact', target: '<3%/day' },
      { metric: 'Founding team hired', target: '5 hires' },
    ],
    tracks: {
      android: 'VPN prototype + per-UID egress + Shadow store',
      ios: 'Apple organization account + threat model',
      platform: 'Signed crypto policy format + key ceremony',
      enterprise: 'Privacy counsel + DPIA groundwork',
    },
  },
  {
    id: 'Q2 2027',
    year: '2027',
    phase: 'Closed alpha',
    milestoneTag: 'May 2027',
    deliverables: [
      '200 Android users (security community heavy)',
      'Behavioral Engine v1, Agent Monitor inventory, Peace Score v0',
      'Voice deepfake eval set; iOS NetworkExtension prototype',
    ],
    kpis: [
      { metric: 'Crash-free sessions', target: '99.5%' },
      { metric: 'Post-shadow alert rate', target: '<1 alert/user/wk' },
      { metric: 'D14 retention', target: '60%' },
    ],
    tracks: {
      android: '200-user closed alpha; Behavioral v1 + Agent Monitor',
      ios: 'NetworkExtension prototype (50 MB cap tuning)',
      platform: 'Voice deepfake eval set + Peace Score v0',
      enterprise: 'Play VPN declaration filed early',
    },
  },
  {
    id: 'Q3 2027',
    year: '2027',
    phase: 'Public beta',
    milestoneTag: 'Sep 2027',
    deliverables: [
      'Play open testing and iOS TestFlight (VPN + Peace Score)',
      'Voice Check; Hive v0 (opt-in DP aggregates + human review gate)',
      'Paywall A/B test at $3 / $5 / $7; external pen test + crypto review booked',
    ],
    kpis: [
      { metric: 'Total beta installs', target: '10k installs' },
      { metric: 'Shadow Mode completion', target: '70%' },
      { metric: 'D30 retention', target: '35%' },
      { metric: 'Voice Check EER', target: '<8%' },
    ],
    tracks: {
      android: 'Play open testing + Voice Check (LiteRT)',
      ios: 'TestFlight VPN + Peace Score + Core ML Voice Check',
      platform: 'Hive v0 DP aggregates + OHTTP + 2-person gate',
      enterprise: 'External pen test + crypto review booked',
    },
  },
  {
    id: 'Q4 2027',
    year: '2027',
    phase: 'v1.0 launch',
    milestoneTag: 'Oct & Nov 2027',
    deliverables: [
      'Android v1.0 launch (Oct), iOS lite launch (Nov); Free + Pro $5/mo',
      'Public bug bounty launched; Registry seeded with top 500 apps',
      'Start enterprise design-partner and OEM/carrier talks',
    ],
    kpis: [
      { metric: 'Installs by Dec 31', target: '50k installs' },
      { metric: 'Free to Pro conversion', target: '3%' },
      { metric: 'App store rating', target: '4.5+' },
    ],
    tracks: {
      android: 'v1.0 GA on Google Play (Oct)',
      ios: 'v1.0 iOS lite GA on App Store (Nov)',
      platform: 'Public bug bounty + Registry seeded (500 apps)',
      enterprise: 'Design-partner, MDM, and OEM outreach',
    },
  },
  {
    id: 'Q1 2028',
    year: '2028',
    phase: 'Family + learning',
    milestoneTag: 'Feb 2028',
    deliverables: [
      'Family plan $10/mo (5 devices, shared dashboard & score)',
      'Federated Learning v1: trimmed-mean / multi-Krum, attested devices only',
      'Behavioral model v2; onboard 3–5 enterprise design partners',
    ],
    kpis: [
      { metric: 'Monthly active users', target: '100k MAU' },
      { metric: 'Paid mix on Family', target: '25% of paid' },
      { metric: 'Unreviewed rules shipped', target: '0' },
    ],
    tracks: {
      android: 'Behavioral model v2 + Family shared score',
      ios: 'Family 5-device support + updatable Core ML',
      platform: 'Flower FL v1 (trimmed-mean / Krum)',
      enterprise: '3–5 enterprise design partners active',
    },
  },
  {
    id: 'Q2 2028',
    year: '2028',
    phase: 'Enterprise beta',
    milestoneTag: 'Q2 2028',
    deliverables: [
      'Android Enterprise + iOS MDM managed config (unlocks iOS per-app VPN)',
      'SIEM export: Splunk, Microsoft Sentinel, Elastic, syslog/CEF; fleet dashboard',
      'App Innocence Registry developer portal private beta',
    ],
    kpis: [
      { metric: 'Managed devices in beta', target: '500+ devices' },
      { metric: 'Registry beta developers', target: '50 devs' },
    ],
    tracks: {
      android: 'Android Enterprise managed config + fleet telemetry',
      ios: 'iOS MDM NEAppRule unlocks per-app VPN attribution',
      platform: 'Registry developer portal private beta',
      enterprise: 'SIEM connectors (Splunk, Sentinel, Elastic, CEF)',
    },
  },
  {
    id: 'Q3 2028',
    year: '2028',
    phase: 'Enterprise GA + platform',
    milestoneTag: 'Aug 2028',
    deliverables: [
      'Enterprise GA at $15–25/device/mo, annual contracts',
      'Registry public API v1 (rate-limited free tier: 10k lookups/day)',
      'Live call shield pilot with one OEM, carrier, or dialer partner',
      'SOC 2 Type I certification issued; SecAgg+ added to FL pipeline',
    ],
    kpis: [
      { metric: 'Monthly recurring revenue', target: '$50k MRR' },
      { metric: 'Enterprise customers', target: '10 logos' },
      { metric: 'Self-registered apps', target: '500 apps' },
    ],
    tracks: {
      android: 'Live call shield pilot (OEM/carrier/dialer)',
      ios: 'Enterprise GA via Intune, Jamf, Workspace ONE',
      platform: 'Registry public API v1 + SecAgg+ in FL',
      enterprise: 'Enterprise GA ($15–25/device) + SOC 2 Type I',
    },
  },
  {
    id: 'Q4 2028',
    year: '2028',
    phase: 'Trust platform',
    milestoneTag: 'Q4 2028',
    deliverables: [
      'Registry trust scores (0–1000) launched; SOC 2 Type II audit window closes',
      'Fleet-wide crypto rotation drill; ML-DSA-65 enforced on policy + rule bundles',
    ],
    kpis: [
      { metric: 'Monthly recurring revenue', target: '$100k MRR' },
      { metric: 'Enterprise revenue share', target: '40% of revenue' },
      { metric: 'Crypto rotation reach', target: '95% in 72h' },
    ],
    tracks: {
      android: 'ML-DSA policy + rule bundle rotation drill',
      ios: 'ML-DSA rotation + managed fleet parity',
      platform: 'Registry trust scores (0–1000) live',
      enterprise: 'SOC 2 Type II window closes; 40% rev mix',
    },
  },
];

export interface PlatformRealityRow {
  engine: string;
  androidSupport: 'Full' | 'Partial' | 'Blocked';
  androidDetail: string;
  iosSupport: 'Full' | 'Partial' | 'Blocked';
  iosDetail: string;
  decision: string;
  enterpriseUnlock?: string;
}

export const PLATFORM_REALITY: PlatformRealityRow[] = [
  {
    engine: 'Shadow Mode',
    androidSupport: 'Full',
    androidDetail: 'Yes, per-app baselines per hour-of-week',
    iosSupport: 'Partial',
    iosDetail: 'Partial, device-level baselines only',
    decision: 'Ship on both',
  },
  {
    engine: 'VPN egress watch',
    androidSupport: 'Full',
    androidDetail: 'Yes, per-app via VpnService + connection-owner UID',
    iosSupport: 'Partial',
    iosDetail: 'Partial, no app attribution unless per-app VPN via MDM',
    decision: 'Both; iOS per-app in Enterprise',
    enterpriseUnlock: 'MDM NEAppRule unlocks iOS per-app attribution (≥95%)',
  },
  {
    engine: 'Behavioral malware',
    androidSupport: 'Partial',
    androidDetail: 'Permissions, AppOps, accessibility/overlay abuse, install source, APK static/ML. No syscalls or memory.',
    iosSupport: 'Blocked',
    iosDetail: 'No, cannot list or inspect other installed apps',
    decision: 'Android only (consumer)',
    enterpriseUnlock: 'Syscall/in-memory telemetry via Knox or Android Enterprise',
  },
  {
    engine: 'Deepfake voice, live call',
    androidSupport: 'Blocked',
    androidDetail: 'No, live call audio blocked since Android 10',
    iosSupport: 'Blocked',
    iosDetail: 'No, CallKit exposes no call audio stream',
    decision: 'Defer live call; ship Voice Check on shared audio',
    enterpriseUnlock: 'OEM, carrier, or default-dialer pilot in Q3 2028',
  },
  {
    engine: 'AI Agent Monitor',
    androidSupport: 'Full',
    androidDetail: 'Yes: curated inventory, roles, permissions, egress vs fleet norm',
    iosSupport: 'Blocked',
    iosDetail: 'No, app enumeration not allowed on App Store',
    decision: 'Android full; iOS guided checklist',
  },
  {
    engine: 'Peace Score',
    androidSupport: 'Full',
    androidDetail: 'Yes, all four pillars active',
    iosSupport: 'Full',
    iosDetail: 'Yes, fewer inputs with renormalised pillar weights',
    decision: 'Ship on both',
  },
];

export interface EngineSpec {
  id: string;
  name: string;
  category: 'Telemetry' | 'Network' | 'Detection' | 'Scoring';
  android: string;
  ios: string;
  keptOnDevice: string;
  keyApis: string[];
}

export const ENGINE_SPECS: EngineSpec[] = [
  {
    id: 'shadow-mode',
    name: 'Shadow Mode',
    category: 'Telemetry',
    android:
      'Hourly per-UID feature vectors (bytes up/down, distinct domains, ASN entropy, night/background ratio, wakeups). Baseline per app per hour-of-week using median + MAD; robust z-score followed by a compact isolation forest. Hive fleet priors cover the first 14 days.',
    ios: 'Device-level baselines only due to lack of consumer app attribution.',
    keptOnDevice: '30 days of rolling feature vectors in SQLCipher; encryption key stored in Keystore / Keychain.',
    keyApis: ['SQLCipher', 'Android Keystore', 'iOS Keychain', 'Median + MAD', 'Isolation Forest'],
  },
  {
    id: 'vpn-layer',
    name: 'VPN Layer',
    category: 'Network',
    android:
      'VpnService tun fd routed into Rust core. Connection owner resolved via ConnectivityManager.getConnectionOwnerUid() (API 29+) and cross-checked with NetworkStatsManager. Metadata only: 5-tuple, DNS, SNI, byte counts. Always-on VPN supported.',
    ios:
      'NEPacketTunnelProvider inside 50 MB memory cap backed by Rust static library. No source app attribution on consumer builds; per-app VPN (NEAppRule) enabled via Enterprise MDM.',
    keptOnDevice: 'In-memory flow table plus hourly per-UID rollups.',
    keyApis: ['VpnService', 'getConnectionOwnerUid()', 'NetworkStatsManager', 'NEPacketTunnelProvider', 'NEAppRule'],
  },
  {
    id: 'behavioral',
    name: 'Behavioral Engine',
    category: 'Detection',
    android:
      'PackageManager + QUERY_ALL_PACKAGES (antivirus exemption): permission grants, getInstallSourceInfo(), signer certs; accessibility services, notification listeners, device admins, overlay ops; base.apk from sourceDir inspected for DEX API features, reflection, DexClassLoader / InMemoryDexClassLoader, native libs, and packers; UsageStatsManager.',
    ios: 'Not possible for third-party apps; jailbreak indicators and configuration-profile inspection only.',
    keptOnDevice: 'Per-app security verdict and extracted static/behavioral feature vectors.',
    keyApis: ['PackageManager', 'QUERY_ALL_PACKAGES', 'getInstallSourceInfo()', 'DexClassLoader', 'UsageStatsManager'],
  },
  {
    id: 'apk-classifier',
    name: 'APK Classifier',
    category: 'Detection',
    android:
      'GBDT trained over ~2,000 static features compiled to LiteRT (<2 MB footprint, <300 ms per APK). Automatically rescans on PACKAGE_ADDED and PACKAGE_REPLACED broadcasts. Trained on AndroZoo + VirusTotal labels + synthetic LLM-mutated malware families.',
    ios: 'Not applicable (App Store binaries cannot be inspected by peer apps).',
    keptOnDevice: 'Quantised LiteRT model artifact and local per-package risk scores.',
    keyApis: ['GBDT (~2k features)', 'LiteRT (<2 MB)', 'PACKAGE_ADDED', 'PACKAGE_REPLACED', 'AndroZoo'],
  },
  {
    id: 'ai-agent-monitor',
    name: 'AI Agent Monitor',
    category: 'Detection',
    android:
      'Curated assistant and autonomous agent catalog; tracks sensitive permission grants, accessibility and notification-listener bindings, default assistant where readable, and per-UID egress anomalies against Hive fleet norms.',
    ios: 'Guided user security checklist (no cross-app enumeration permitted).',
    keptOnDevice: 'Local agent inventory and chronological permission diffs.',
    keyApis: ['Agent Catalog', 'Accessibility Monitor', 'NotificationListener', 'Fleet Norm Diff'],
  },
  {
    id: 'voice-check',
    name: 'Voice Check',
    category: 'Detection',
    android:
      'Processes shared voice notes or recordings resampled to 16 kHz mono in 4 s windows; distilled AASIST-style anti-spoofing classifier over SSL audio features, INT8 ~12 MB running on LiteRT. Outputs calibrated likelihood band rather than binary verdict.',
    ios: 'Identical distilled anti-spoof model compiled for Core ML, invoked through the iOS Share Extension.',
    keptOnDevice: 'Nothing retained; raw audio buffer is discarded immediately after inference.',
    keyApis: ['16 kHz Mono / 4 s', 'AASIST-style SSL', 'INT8 ~12 MB', 'LiteRT / Core ML', 'Share Extension'],
  },
  {
    id: 'peace-score',
    name: 'Peace Score',
    category: 'Scoring',
    android:
      'Composite posture index: 0.35 network + 0.30 app trust + 0.20 identity + 0.15 quantum readiness. Credential breach lookups use k-anonymity (5-character hash prefix only).',
    ios: 'Same composite framework with pillar weights renormalised for unavailable app-inspection inputs.',
    keptOnDevice: 'Historical Peace Score timeline stored locally.',
    keyApis: ['0.35 Network', '0.30 App Trust', '0.20 Identity', '0.15 Quantum', '5-char k-anonymity'],
  },
];

export interface ArchNode {
  id: string;
  zone: 'device' | 'cloud';
  title: string;
  subtitle: string;
  role: string;
  specs: string[];
  linkLabel: string;
}

export const ARCH_NODES: ArchNode[] = [
  {
    id: 'ui-shell',
    zone: 'device',
    title: 'Kotlin / Swift UI & Peace Score',
    subtitle: 'Thin native shells (Compose / SwiftUI)',
    role: 'Renders Peace Score, Shadow Mode progress, Voice Check share sheet, and Agent Monitor diffs while delegating all packet, crypto, and rule logic across UniFFI.',
    specs: [
      'Android: Kotlin, Jetpack Compose, WorkManager, Room + SQLCipher',
      'iOS: Swift, SwiftUI, NetworkExtension, App Groups',
      'Free tier VPN exits locally via protect()-ed sockets with zero VulZero server in path',
    ],
    linkLabel: 'UniFFI boundary to Rust core',
  },
  {
    id: 'rust-core',
    zone: 'device',
    title: 'Rust Core (Edge Engine)',
    subtitle: 'Packet parser, flow table, crypto, rule VM',
    role: 'Single audited codebase handling tun parsing, flow accounting, feature extraction, post-quantum crypto agility, rule VM execution, and Peace Score math.',
    specs: [
      'Compiled once for Android JNI and iOS static lib via UniFFI',
      'Engineered to stay well inside iOS 50 MB NEPacketTunnelProvider memory ceiling (≤35 MB target)',
      'Rejects lower policy_version numbers to enforce anti-downgrade',
    ],
    linkLabel: 'WireGuard + ML-KEM PSK (Pro) / Local protect() (Free)',
  },
  {
    id: 'on-device-ml',
    zone: 'device',
    title: 'LiteRT / Core ML Models',
    subtitle: 'On-device inference & FL training',
    role: 'Runs APK GBDT classifier (<2 MB, <300 ms), Shadow Mode isolation forest, and distilled AASIST Voice Check (~12 MB INT8) entirely on device.',
    specs: [
      'Trained centrally in PyTorch / XGBoost; deployed as signed artifacts',
      'Stage 2 FL: LiteRT on-device training (Android) and updatable Core ML (iOS)',
      'Raw audio and payload bytes never leave the handset',
    ],
    linkLabel: 'OHTTP relay for DP sketches & FL updates',
  },
  {
    id: 'sqlcipher',
    zone: 'device',
    title: 'SQLCipher Feature Store',
    subtitle: '30-day encrypted rolling store',
    role: 'Persists hourly per-UID feature vectors, baselines, permission diffs, and Peace Score history locally under hardware-backed keys.',
    specs: [
      'Encryption key held strictly in Android Keystore or iOS Keychain',
      '30-day retention window for Shadow Mode baselines and drift scoring',
      'Zero raw packet payloads or audio persisted to disk',
    ],
    linkLabel: 'CDN signed rule & crypto policy bundles',
  },
  {
    id: 'exit-nodes',
    zone: 'cloud',
    title: 'PQ Exit Nodes (6 Regions)',
    subtitle: 'RAM-only, no logs, boringtun + rustls',
    role: 'Terminates Pro WireGuard + ML-KEM-768 hybrid tunnels across 6 global regions with diskless RAM-only operation and independent no-logs audits.',
    specs: [
      'boringtun data plane (ChaCha20-Poly1305) + rustls TLS 1.3 X25519MLKEM768 control plane',
      'WireGuard PSK rotated every 120 s using HKDF-SHA-256(ML-KEM-768, X25519)',
      'Exit nodes see destination IPs by network necessity, mitigated by RAM-only + audits',
    ],
    linkLabel: 'WireGuard + ML-KEM PSK (Pro tier)',
  },
  {
    id: 'go-ingest',
    zone: 'cloud',
    title: 'Go Ingest & Registry API',
    subtitle: 'chi / connect-go behind Cloudflare',
    role: 'Receives attested OHTTP differentially private reports, serves App Innocence Registry lookups (p95 ≤120 ms @ 500 rps), and manages enterprise SIEM/MDM webhooks.',
    specs: [
      'Verifies Play Integrity / App Attest tokens on 100% of Hive reports',
      'Third-party Oblivious HTTP (OHTTP) relay strips client IP before ingest',
      'Rate-limited Registry free tier (10k lookups/day) + OAuth 2.0 client credentials',
    ],
    linkLabel: 'Third-party OHTTP relay',
  },
  {
    id: 'data-pipeline',
    zone: 'cloud',
    title: 'Redpanda → ClickHouse & Postgres',
    subtitle: 'Streaming fleet analytics & transactional state',
    role: 'Streams anonymised per-app feature sketches into ClickHouse for fleet priors and drift detection while Postgres backs Registry manifests, billing, and enterprise tenants.',
    specs: [
      'Redpanda event backbone for low-latency SIEM export (≤60 s alert latency)',
      'ClickHouse computes per-app fleet egress norms and day-1 Shadow Mode priors',
      'Postgres stores Registry manifests, signing cert hashes, and audit history',
    ],
    linkLabel: 'Internal event stream',
  },
  {
    id: 'fl-hsm',
    zone: 'cloud',
    title: 'Flower FL, Eval & HSM Signer',
    subtitle: '2-person review + hybrid Ed25519/ML-DSA-65',
    role: 'Orchestrates Byzantine-resilient federated learning rounds, holdout evaluation, backdoor trigger probes, two-person human sign-off, and Cloud HSM artifact signing.',
    specs: [
      'Python, Flower FL server, and MLflow experiment & holdout tracking',
      'Cloud HSM signs every crypto policy, model, and rule bundle with Ed25519 + ML-DSA-65',
      'Distributes signed bundles via CDN in 1% → 10% → 50% → 100% progressive rollout',
    ],
    linkLabel: 'CDN signed bundles (monotonic version)',
  },
];

export const PQ_HANDSHAKE_STEPS = [
  {
    step: '01',
    title: 'Hybrid TLS 1.3 Control Channel',
    detail: 'Negotiates X25519MLKEM768 hybrid key exchange over rustls; suite identifier is bound directly into the handshake transcript.',
    metric: 'rustls · TLS 1.3',
  },
  {
    step: '02',
    title: 'ML-KEM-768 Encapsulation + HKDF',
    detail: 'ML-KEM-768 (FIPS 203) shared secret is combined with the WireGuard X25519 output through HKDF-SHA-256 (Rosenpass pattern, no custom crypto protocol).',
    metric: '1,184 B pk + 1,088 B ct',
  },
  {
    step: '03',
    title: '120-Second WireGuard PSK Rotation',
    detail: 'Derived key is injected as the WireGuard pre-shared key and re-keyed every 120 seconds. Breaking confidentiality requires breaking both X25519 and ML-KEM-768.',
    metric: '120 s rotation · <1 ms CPU',
  },
  {
    step: '04',
    title: 'Authenticated Data Plane',
    detail: 'High-throughput packet encryption runs ChaCha20-Poly1305 inside boringtun with ~2.3 KB total handshake overhead.',
    metric: '~2.3 KB/handshake · ChaCha20-Poly1305',
  },
];

export const SIGNED_CRYPTO_POLICY = `{
  "policy_version": 17,
  "kem":  ["X25519MLKEM768", "X25519"],
  "sig":  ["Ed25519+ML-DSA-65"],
  "aead": ["ChaCha20-Poly1305", "AES-256-GCM"],
  "min_app_build": 4120,
  "rollout": { "cohort_pct": 5, "kill_after_h": 24 },
  "not_after": "2027-12-31T00:00:00Z"
}`;

export const TECH_STACK = [
  { layer: 'Edge core', choice: 'Rust + UniFFI' },
  { layer: 'Android', choice: 'Kotlin, Compose, WorkManager, Room + SQLCipher' },
  { layer: 'iOS', choice: 'Swift, SwiftUI, NetworkExtension, App Groups' },
  { layer: 'On-device ML', choice: 'LiteRT, Core ML; trained in PyTorch / XGBoost' },
  { layer: 'Tunnel', choice: 'boringtun + rustls control plane, RAM-only, 6 regions' },
  { layer: 'APIs / ingest', choice: 'Go (chi / connect-go), Cloudflare, third-party OHTTP relay' },
  { layer: 'Data', choice: 'Redpanda → ClickHouse; Postgres' },
  { layer: 'ML platform', choice: 'Python, Flower, MLflow' },
  { layer: 'Signing', choice: 'Cloud HSM, Ed25519 + ML-DSA-65, two-person release' },
  { layer: 'Infra', choice: 'Managed K8s, Terraform, GitHub Actions, Sentry' },
];

export const HIVE_STAGES = [
  {
    id: 'stage1',
    name: 'Stage 1 — DP Aggregates',
    timing: 'Q3 2027 (Public Beta & v1.0)',
    summary: 'Opt-in privacy-preserving per-app feature sketches that build fleet priors before device count reaches FL scale (~50k active devices).',
    parameters: [
      { label: 'Data payload', value: 'Per-app feature sketches only (no raw flows or payloads)' },
      { label: 'Privacy budget', value: 'Local DP ε ≤ 1 / report, ≤ 4 / device / day' },
      { label: 'Network anonymity', value: 'Third-party Oblivious HTTP (OHTTP) relay hides device IP' },
      { label: 'Device attestation', value: 'Play Integrity / App Attest token required on every report' },
      { label: 'Rate ceiling', value: '24 reports / day / device key' },
    ],
  },
  {
    id: 'stage2',
    name: 'Stage 2 — Federated Learning',
    timing: 'Q1 2028 (FL v1) · Q3 2028 (SecAgg+)',
    summary: 'Byzantine-resilient decentralized training across attested fleet devices on idle charging windows.',
    parameters: [
      { label: 'Orchestration & runtime', value: 'Flower server; LiteRT on-device training (Android), updatable Core ML (iOS)' },
      { label: 'Execution window', value: 'Charger + Wi-Fi + idle only' },
      { label: 'Round quorum', value: '≥1,000 attested clients per round' },
      { label: 'Poisoning defense', value: 'L2 norm clipping + coordinate-wise trimmed mean (β=10%) or multi-Krum' },
      { label: 'Cryptographic aggregation', value: 'SecAgg+ added in Q3 2028 (≤1 pt accuracy drop under 10% Byzantine clients)' },
    ],
  },
];

export const RELEASE_GATE_STEPS = [
  {
    step: '01',
    title: 'Frozen Holdout & Known-Good Eval',
    detail: 'Offline evaluation against frozen holdout corpus and 200-app known-good set; automatically blocks release on false-positive increase >0.1%.',
  },
  {
    step: '02',
    title: 'Backdoor Trigger-Probe Diff',
    detail: 'Compares model activation deltas against the previous production checkpoint to catch poisoning or backdoor trigger drift.',
  },
  {
    step: '03',
    title: 'Two-Person Human Review',
    detail: 'Mandatory sign-off by a separate threat intel reviewer (reviewer ≠ author). Zero unreviewed rules ever ship to devices.',
  },
  {
    step: '04',
    title: 'HSM Hybrid Sign & 1% Canary',
    detail: 'Signed in Cloud HSM with Ed25519 + ML-DSA-65 and pushed to a 1% canary cohort; auto-rollback triggers if alert rate exceeds 2× baseline within 6 h.',
  },
  {
    step: '05',
    title: 'Progressive 72-Hour Fleet Rollout',
    detail: 'Staged promotion from 10% → 50% → 100% over 72 hours. Every client verifies both hybrid signatures and monotonic version increment.',
  },
];

export const REGISTRY_MANIFEST_JSON = `{
  "package": "com.example.flashlight",
  "signing_cert_sha256": "9f2c…",
  "versions": ">=3.2.0",
  "endpoints": [{"domain":"api.example.com","purpose":"sync"}],
  "sdks": ["firebase-analytics", "admob"],
  "egress_p95_mb_day": 4,
  "background_network": false
}`;

export const REGISTRY_ENDPOINTS = [
  {
    method: 'POST',
    path: '/v1/apps',
    purpose: 'Register an application package and initiate domain + signing-cert verification.',
    auth: 'Signed portal session / OAuth 2.0',
  },
  {
    method: 'PUT',
    path: '/v1/apps/{id}/manifest',
    purpose: 'Declare expected network endpoints, SDKs, p95 daily egress, and background behavior per version range.',
    auth: 'Verified publisher OAuth 2.0',
  },
  {
    method: 'GET',
    path: '/v1/apps/{id}/trust',
    purpose: 'Return 0–1000 trust score, component breakdown (declared-vs-observed match, signing continuity, age, incidents), and last drift timestamp.',
    auth: 'API key (10k free/day) or OAuth 2.0',
  },
  {
    method: 'POST',
    path: '/v1/lookups:batch',
    purpose: 'High-throughput batch verification for up to 500 package + signing-cert pairs per request.',
    auth: 'OAuth 2.0 client credentials',
  },
  {
    method: 'POST',
    path: '/v1/webhooks',
    purpose: 'Subscribe to real-time drift alerts when observed fleet egress diverges from a declared manifest.',
    auth: 'OAuth 2.0 client credentials',
  },
];

export const DEVICE_LAB = [
  { name: 'Pixel 6a', os: 'Android', tier: 'Mid-range baseline' },
  { name: 'Galaxy A15', os: 'Android', tier: 'Budget battery & CPU' },
  { name: 'Redmi Note 13', os: 'Android', tier: 'Aggressive OEM power mgmt' },
  { name: 'Pixel 9', os: 'Android', tier: 'Flagship / latest API' },
  { name: 'iPhone 12', os: 'iOS', tier: '50 MB tunnel memory floor' },
  { name: 'iPhone 15', os: 'iOS', tier: 'Current Core ML / NE benchmark' },
];

export interface AcceptanceGate {
  id: string;
  milestone: string;
  date: string;
  items: { id: string; criterion: string; metric: string; method: string }[];
}

export const ACCEPTANCE_GATES: AcceptanceGate[] = [
  {
    id: 'alpha',
    milestone: 'Closed Alpha',
    date: 'May 2027',
    items: [
      { id: 'a1', criterion: 'Battery drain with VPN enabled', metric: '≤3%/day', method: '24 h Batterystats' },
      { id: 'a2', criterion: 'Tunnel throughput & latency on 100 Mbps link', metric: '≥90% baseline · +≤15 ms', method: 'Lab benchmark' },
      { id: 'a3', criterion: 'Android per-UID byte attribution accuracy', metric: '≥98% of bytes', method: 'Traffic harness' },
      { id: 'a4', criterion: '150-app background APK static/ML scan duration', metric: '≤60 s', method: 'Background WorkManager' },
      { id: 'a5', criterion: 'Zero raw flows, packet payloads, or audio in app traffic', metric: '0 leaks', method: 'mitmproxy audit' },
    ],
  },
  {
    id: 'beta',
    milestone: 'Public Beta',
    date: 'Sep 2027',
    items: [
      { id: 'b1', criterion: 'APK classifier detection performance on held-out 2027 corpus', metric: 'TPR ≥95% @ FPR ≤0.5%', method: 'Holdout eval' },
      { id: 'b2', criterion: 'False-positive alert budget on 200-app known-good corpus', metric: '≤1 alert/user/week', method: 'Shadow Mode soak' },
      { id: 'b3', criterion: 'iOS NetworkExtension packet-tunnel peak memory footprint', metric: '≤35 MB (50 MB OS cap)', method: 'Xcode Instruments' },
      { id: 'b4', criterion: 'Voice Check anti-spoofing Equal Error Rate', metric: 'EER ≤8%', method: 'ASVspoof 5 + in-house TTS' },
      { id: 'b5', criterion: 'OHTTP relay + Play Integrity / App Attest coverage on Hive', metric: '100% of reports', method: 'Ingest verification' },
    ],
  },
  {
    id: 'v1',
    milestone: 'v1.0 Launch',
    date: 'Oct 2027',
    items: [
      { id: 'v1_1', criterion: 'External penetration test remediation status', metric: '0 open high/critical', method: 'External pen test' },
      { id: 'v1_2', criterion: 'Independent cryptographic & Rosenpass handshake review', metric: 'Signed off', method: 'External crypto audit' },
      { id: 'v1_3', criterion: 'Production stability across consumer device lab', metric: 'Crash-free ≥99.5% · ANR ≤0.3%', method: 'Sentry telemetry' },
      { id: 'v1_4', criterion: 'Signed crypto policy distribution & anti-downgrade verification', metric: '95% fleet in 72 h · downgrade rejected', method: 'Canary + fault inject' },
      { id: 'v1_5', criterion: 'App store compliance approvals completed', metric: 'Play VPN + Apple VPN passed', method: 'Store review' },
    ],
  },
  {
    id: 'enterprise',
    milestone: 'Enterprise GA',
    date: 'Aug 2028',
    items: [
      { id: 'e1', criterion: 'Federated learning robustness under 10% Byzantine clients', metric: 'Within 1 pt accuracy', method: 'Adversarial FL sim' },
      { id: 'e2', criterion: 'SIEM export connectors (CEF/syslog, Splunk HEC, Sentinel)', metric: '≤60 s alert latency', method: 'End-to-end SIEM test' },
      { id: 'e3', criterion: 'MDM managed deployment on Intune, Jamf, Workspace ONE', metric: 'iOS per-app attribution ≥95%', method: 'MDM lab verification' },
      { id: 'e4', criterion: 'App Innocence Registry public API latency and availability', metric: 'p95 ≤120 ms @ 500 rps · 99.9%', method: 'Load test + SLA' },
      { id: 'e5', criterion: 'Enterprise security compliance audit', metric: 'SOC 2 Type I issued', method: 'Independent auditor' },
    ],
  },
];

export interface PricingTier {
  tier: string;
  audience: string;
  price: string;
  liveDate: string;
  unlocks: string[];
  gate: string;
  highlight?: boolean;
}

export const MONETIZATION_TIERS: PricingTier[] = [
  {
    tier: 'Free',
    audience: 'Individual Android & iOS baseline protection',
    price: '$0',
    liveDate: 'Oct 2027',
    unlocks: ['Local VPN metadata inspection', '14-day Shadow Mode', 'Peace Score', 'Basic alerts'],
    gate: 'No launch gate (zero exit bandwidth cost)',
  },
  {
    tier: 'Pro',
    audience: 'Privacy-conscious consumers & power users',
    price: '$5 / mo',
    liveDate: 'Oct 2027',
    unlocks: ['AI Agent Monitor', 'Voice Check anti-spoofing', 'Detailed behavioral inspection', 'PQ-hybrid VPN everywhere (6 regions)'],
    gate: 'Beta paywall A/B conversion ≥2.5%',
    highlight: true,
  },
  {
    tier: 'Family',
    audience: 'Households up to 5 devices (ARPU & retention lever)',
    price: '$10 / mo',
    liveDate: 'Feb 2028',
    unlocks: ['Up to 5 protected devices', 'Shared Peace Score dashboard', 'Cross-device family alerts', 'All Pro capabilities included'],
    gate: 'Pro D60 retention ≥40% (must not slip past Q1 2028)',
  },
  {
    tier: 'Enterprise',
    audience: 'Managed fleets & security operations teams',
    price: '$15–25 / device / mo',
    liveDate: 'Aug 2028',
    unlocks: ['Intune / Jamf / Workspace ONE MDM', 'SIEM export (Splunk, Sentinel, Elastic, CEF)', 'Fleet dashboard & iOS per-app VPN', 'Knox & Android Enterprise telemetry'],
    gate: '3 enterprise design partners convert to annual contracts',
  },
];

export interface TeamWave {
  when: string;
  hires: string[];
  why: string;
  addedCount: number;
  cumulativeHeadcount: number;
}

export const TEAM_WAVES: TeamWave[] = [
  {
    when: 'Q1 2027',
    hires: ['CEO', 'Android systems eng', 'Network / crypto eng', 'On-device ML eng', 'Backend eng'],
    why: 'Build Rust core, PQ tunnel prototype, Shadow Mode store, and initial behavioral pipeline.',
    addedCount: 5,
    cumulativeHeadcount: 5,
  },
  {
    when: 'Q2 2027',
    hires: ['iOS eng', 'Product designer'],
    why: 'Ship iOS NetworkExtension beta within 50 MB cap and design Peace Score / Shadow UX.',
    addedCount: 2,
    cumulativeHeadcount: 7,
  },
  {
    when: 'Q3 2027',
    hires: ['Threat intel analyst', 'Growth marketer', '2nd Android eng'],
    why: 'Staff two-person Hive rule review gate, accelerate Android stability, and run public beta launch.',
    addedCount: 3,
    cumulativeHeadcount: 10,
  },
  {
    when: 'Q4 2027',
    hires: ['Support lead', 'Audio ML eng'],
    why: 'Absorb v1.0 consumer launch volume (~50k installs) and drive Voice Check v2 accuracy.',
    addedCount: 2,
    cumulativeHeadcount: 12,
  },
  {
    when: 'Q1–Q2 2028',
    hires: ['FL eng', 'Enterprise AE', 'Sales eng', 'Compliance lead'],
    why: 'Deliver Flower FL v1, close enterprise design partners, and lead SOC 2 Type I/II audits.',
    addedCount: 4,
    cumulativeHeadcount: 16,
  },
  {
    when: 'Q3–Q4 2028',
    hires: ['DevRel (Registry)', '2nd backend eng', 'Customer success'],
    why: 'Drive developer adoption of App Innocence Registry API and protect enterprise logo retention.',
    addedCount: 3,
    cumulativeHeadcount: 19,
  },
];

export type RiskTrend = 'increased' | 'decreased' | 'stable';

export interface RiskItem {
  id: string;
  risk: string;
  impact: string;
  mitigation: string;
  owner: 'CEO' | 'Product' | 'ML' | 'ML + Threat intel' | 'Audio ML' | 'Network' | 'DevRel';
  severity: 'High' | 'Medium';
  probability: number;
  impactScore: number;
  previousImpactScore: number;
  trend: RiskTrend;
  auditDeltaNote: string;
}

export const RISKS: RiskItem[] = [
  {
    id: 'r1',
    risk: 'VPN app store rejection',
    impact: 'Launch slips 4–8 weeks',
    mitigation: 'Early submissions; Apple organization account; no-logs disclosure; Play VPN declaration filed in Q2 2027.',
    owner: 'CEO',
    severity: 'High',
    probability: 68,
    impactScore: 92,
    previousImpactScore: 86,
    trend: 'increased',
    auditDeltaNote: 'Tighter Play VPN declaration review raised schedule impact since last audit.',
  },
  {
    id: 'r2',
    risk: 'Claims iOS cannot back',
    impact: 'Negative store reviews and App Store rejection',
    mitigation: 'Maintain separate iOS feature list; never claim syscall or live call monitoring on iOS.',
    owner: 'Product',
    severity: 'High',
    probability: 38,
    impactScore: 86,
    previousImpactScore: 92,
    trend: 'decreased',
    auditDeltaNote: 'Separated iOS capability matrix approved by legal and store-review counsel.',
  },
  {
    id: 'r3',
    risk: 'False positives post-shadow',
    impact: 'Week-3 consumer uninstall spikes',
    mitigation: 'Hive fleet priors from day 1, strict ≤1 alert/user/week budget, and Registry allowlist.',
    owner: 'ML',
    severity: 'High',
    probability: 74,
    impactScore: 78,
    previousImpactScore: 85,
    trend: 'decreased',
    auditDeltaNote: 'Shadow fleet priors cut holdout false-positive rate by 42% in last audit.',
  },
  {
    id: 'r4',
    risk: 'Federated learning poisoning',
    impact: 'Corrupted detection model pushed to fleet',
    mitigation: 'Hardware attestation, L2 norm clipping, coordinate-wise trimmed mean / multi-Krum, 1% canary cohort, and 2-person human gate.',
    owner: 'ML + Threat intel',
    severity: 'High',
    probability: 28,
    impactScore: 95,
    previousImpactScore: 95,
    trend: 'stable',
    auditDeltaNote: 'Unchanged; attestation and multi-Krum safeguards remain gating for FL v1.',
  },
  {
    id: 'r5',
    risk: 'Deepfake accuracy drift',
    impact: 'Missed voice scams or false alarms',
    mitigation: 'Quarterly retraining on emerging TTS generators; display calibrated likelihood band rather than binary verdict; advisory positioning.',
    owner: 'Audio ML',
    severity: 'Medium',
    probability: 62,
    impactScore: 54,
    previousImpactScore: 46,
    trend: 'increased',
    auditDeltaNote: 'Emerging zero-shot neural voice clones increased drift exposure since last audit.',
  },
  {
    id: 'r6',
    risk: 'No call-audio partner secured',
    impact: 'Live call shield stays deferred',
    mitigation: 'Position Voice Check on shared audio as the core shipped product; pursue default-dialer role and VoIP SDK partnerships in parallel.',
    owner: 'CEO',
    severity: 'Medium',
    probability: 78,
    impactScore: 44,
    previousImpactScore: 44,
    trend: 'stable',
    auditDeltaNote: 'Unchanged; shared-audio Voice Check keeps v1.0 decoupled from dialer deals.',
  },
  {
    id: 'r7',
    risk: 'VPN + PQ battery overhead',
    impact: 'Users disable always-on protection',
    mitigation: 'Enforce ≤3%/day per-release battery budget; run ML-KEM only on handshake; benchmark every build on Galaxy A15 and Redmi Note 13.',
    owner: 'Network',
    severity: 'High',
    probability: 54,
    impactScore: 80,
    previousImpactScore: 89,
    trend: 'decreased',
    auditDeltaNote: 'Handshake-only ML-KEM tuning lowered Galaxy A15 drain from 4.1% to 2.6%/day.',
  },
  {
    id: 'r8',
    risk: 'Registry cold start',
    impact: 'Stalled ecosystem network effect',
    mitigation: 'Seed top 500 apps internally at v1.0, offer a free verified publisher badge, and tie Registry scores into enterprise allowlists.',
    owner: 'DevRel',
    severity: 'Medium',
    probability: 48,
    impactScore: 58,
    previousImpactScore: 52,
    trend: 'increased',
    auditDeltaNote: 'Early publisher sign-ups trailed Q4 target; 500-app internal seed prioritized.',
  },
];

export const CRITICAL_DEPENDENCIES = [
  {
    category: 'Store & Legal',
    timing: 'Before May 2027 Alpha',
    items: [
      'Apple organization developer account (VPN apps cannot ship from individual accounts)',
      'Google Play VPN declaration and QUERY_ALL_PACKAGES antivirus exemption justification',
      'Published privacy policy, Data Protection Impact Assessment (DPIA), and RAM-only no-logs statement',
    ],
  },
  {
    category: 'Device Trust',
    timing: 'Day One of Hive Telemetry',
    items: [
      'Play Integrity (Android) and App Attest (iOS) attestation tokens enforced on 100% of Hive contributions',
      'Third-party Oblivious HTTP (OHTTP) relay operational before public beta (Sep 2027)',
    ],
  },
  {
    category: 'OEM, MDM & SIEM Partners',
    timing: 'Outreach Starts Q4 2027',
    items: [
      'One OEM, carrier, or default-dialer partner for Q3 2028 live call shield pilot',
      'MDM validation across Microsoft Intune, Jamf, and VMware Workspace ONE',
      'SIEM integration certification for Splunk HEC, Microsoft Sentinel, and Elastic',
    ],
  },
];
