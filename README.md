<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/assets/aistudio/vulzero-logo-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="public/assets/aistudio/vulzero-logo-light.png" />
    <img alt="VulZero" src="public/assets/aistudio/vulzero-logo-light.png" width="240" />
  </picture>
</p>

<h1 align="center">VulZero Launch Roadmap &amp; Core Workbench</h1>

<p align="center">
  <strong>Full-stack launch roadmap, executive health telemetry, post-quantum architecture specification, and live 6-engine security workbench for VulZero (Q1 2027 – Q4 2028 · Android 14–16 &amp; iOS 18–19).</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-0C0D0F?style=flat-square&logo=react&logoColor=F59E0B" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-0C0D0F?style=flat-square&logo=typescript&logoColor=F59E0B" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-0C0D0F?style=flat-square&logo=vite&logoColor=F59E0B" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0C0D0F?style=flat-square&logo=tailwindcss&logoColor=F59E0B" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Express-Backend-0C0D0F?style=flat-square&logo=express&logoColor=F59E0B" alt="Express Backend" />
  <img src="https://img.shields.io/badge/D3.js-Risk_Matrix-0C0D0F?style=flat-square&logo=d3dotjs&logoColor=F59E0B" alt="D3.js" />
  <img src="https://img.shields.io/badge/GSAP-Animations-0C0D0F?style=flat-square&logo=greensock&logoColor=F59E0B" alt="GSAP" />
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=flat-square" alt="MIT License" />
</p>

---

## Overview

**VulZero Launch Roadmap & Core Workbench** is a production-grade full-stack operational command center and interactive engineering specification built for planning, tracking, and demonstrating the **VulZero** mobile security platform across its eight-quarter launch horizon (**Q1 2027 – Q4 2028**).

It combines an executive roadmap & risk-governance dashboard with a **live Express backend** running six core cryptographic, anomaly-detection, federated-learning, and registry engines—plus scaffolded **Rust (`UniFFI`)**, **Android (`VpnService`)**, and **iOS (`NEPacketTunnelProvider`)** native edge starter packages.

---

## Key Features

### 1. Fleet Command & Executive Project Health Summary
- **Aggregate Project Health Card**: Dynamically computes a live `0–100` project health score (`Healthy`, `On Track`, or `Watch`) from milestone execution velocity, mean risk exposure index, and net audit impact delta.
- **Total Active Risks Card**: Tracks total active risks, High vs. Medium severity split, audit trend counts (`Increased`, `Decreased`, `Stable`), and average exposure with one-click navigation to the D3 Risk Map.
- **Upcoming High-Priority Milestones**: Surfaces the next 3 major gates and in-progress deliverables with direct jump-to-quarter navigation.
- **Fleet Telemetry Bento**: Platform scope filtering (`All Fleet`, `Android`, `iOS`), interactive fleet trajectory chart, anomaly heatmap, Peace Score gauge, live release queue drawer, CSV snapshot export, and executive PDF report export.

### 2. Executive Overview & GSAP Color-Morph Progress Tracking
- **GSAP Timeline Progress Bar**: Smoothly grows on milestone updates and triggers a soft theme-primary color-morph transition, pulse halo, shimmer sweep, and numeric scale-pop whenever a milestone transitions to `Done` (fully honoring `prefers-reduced-motion`).
- **Expandable Milestone Notes**: Every launch milestone includes detailed engineering and operational delivery notes that expand smoothly inline, with an `"Expand all notes"` toggle and independent status cycling (`Planned → In Progress → Done`).
- **MVP v1.0 Scope & Launch Gates**: Clear separation of in-scope v1.0 deliverables vs. intentionally deferred post-v1.0 items.

### 3. D3 Risk Bubble Matrix & Audit Delta Analysis
- **Impact vs. Probability D3 Visualization**: Responsive D3 bubble chart mapped across four risk exposure quadrants with VulZero obsidian/silver/amber brand styling.
- **Audit Trend Badges**: Directional SVG arrow badges (`↑ Increased`, `↓ Decreased`, `→ Stable`) anchored directly on each risk bubble edge.
- **Interactive Hover & Focus Tooltips**: Hover-intent tooltips displaying previous vs. current impact score, signed point & percentage audit deltas, impact summaries, inline mitigation toggles, and register pinning.
- **Multi-Dimensional Filtering**: Live filtering by Owner, Audit Trend, and Severity synced between the D3 bubble chart and the full risk register table.

### 4. Branded Downloadable PDF Executive Reports
- Generates a multi-page **VulZero Roadmap Status Report** (`vulzero-roadmap-status-YYYY-MM-DD.pdf`) directly in the browser via `jsPDF` + `jspdf-autotable`.
- Includes the obsidian/amber branded header, **Project Health Summary**, **Upcoming High-Priority Milestones & full milestone schedule with notes**, a **vector 2D Risk Matrix scatter chart**, the **Risk & Audit Delta table**, and **Critical-Path Dependencies**.
- Accessible from **Fleet Command**, **Executive Overview**, and the **Settings Drawer**.

### 5. Core Workbench (6 Live Express Engines)
Interactive full-stack playground backed by real Express routes in `server.ts`:
1. **Crypto & PQ Handshake**: Ed25519 signed policy verification, live policy re-signing, and hybrid `X25519 + ML-KEM-768` Rosenpass handshake benchmarking.
2. **Shadow Mode Scorer**: Robust Median Absolute Deviation (MAD) behavioral anomaly scoring against baseline telemetry profiles.
3. **Behavioral APK & AI Agent Monitor**: Static/behavioral mobile package scoring and active AI-agent permission auditing.
4. **Voice Check & Peace Score**: Deepfake audio likelihood evaluation and k-anonymous Fleet Peace Score computation.
5. **Hive-Mind DP/FL & Enterprise**: Differential Privacy telemetry ingestion, Federated Learning multi-Krum round simulation, release canary gates, SIEM export, and MDM profile generation.
6. **Registry API v1**: Live app registration, manifest signing, trust lookups, batch lookup endpoint, and webhook subscriptions.

### 6. Responsive Navigation, Brand Theming & Workspace Persistence
- **Fully Responsive Navigation**: Kinetic sliding pill navigation stays visible and accessible across phones, tablets, laptops, and wide desktops, paired with a floating workspace dock and `⌘K` global search indexing milestones, notes, risks, quarters, and specs.
- **VulZero Brand Palette + Dual Theme**: Default obsidian charcoal (`#0C0D0F`), brushed silver (`#F4F6F8`), and luminous amber (`#F59E0B`) palette with circular View Transitions between Light and Dark modes, plus four additional curated palettes.
- **Settings & Reset Drawer**: Live `/api/health` endpoint verifier (supports custom backend origins), versioned `localStorage` persistence, JSON snapshot export/import, and granular reset controls (Milestone Reset, Appearance Reset, and Factory Reset).

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["React 19 + Vite 8 SPA"]
    CMD["Fleet Command & Health Summary"]
    OV["Executive Overview (GSAP)"]
    RISK["D3 Risk Bubble Matrix"]
    WB["Core Workbench UI"]
    PDF["jsPDF Executive Report Exporter"]
    STORE["Workspace Persistence (localStorage / JSON)"]
  end

  subgraph Server["Express Full-Stack Server (server.ts :3000)"]
    POL["Crypto Policy (Ed25519) & PQ Handshake"]
    SHAD["Shadow Mode MAD Engine"]
    BEH["Behavioral & Agent Monitor"]
    VOX["Voice Check & Peace Score"]
    HIVE["Hive DP/FL & Enterprise SIEM/MDM"]
    REG["Registry API v1"]
  end

  subgraph Native["Native Edge Starter Packages"]
    RUST["native/rust-core (Rust + UniFFI)"]
    AND["native/android (Kotlin VpnService)"]
    IOS["native/ios (Swift NEPacketTunnelProvider)"]
  end

  WB <-->|/api/* REST| Server
  CMD <-->|/api/health| Server
  CMD --> PDF
  OV --> PDF
  Client <--> STORE
  Server -.->|Serves starter files| Native
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4 |
| **Visualizations & Motion** | D3.js v7, GSAP 3, Motion (`motion/react`), Lucide Icons |
| **Reporting & Export** | `jspdf`, `jspdf-autotable`, CSV & JSON snapshot utilities |
| **Backend** | Node.js, Express 4, `tsx`, `dotenv` |
| **Edge Starters** | Rust (`UniFFI`), Kotlin (`Android VpnService`), Swift (`NEPacketTunnelProvider`) |

---

## Project Structure

```text
.
├── components/ui/
│   └── corbel-sales-dashboard.tsx   # Kinetic primitives (PillTabs, Segmented, Gauge, Odometer, Sheet)
├── native/
│   ├── android/                     # Android VpnService Kotlin starter package
│   ├── ios/                         # iOS NEPacketTunnelProvider Swift starter package
│   └── rust-core/                   # Shared Rust + UniFFI edge core starter
├── public/assets/aistudio/
│   ├── vulzero-logo-light.png       # Transparent VulZero logo (light surfaces)
│   └── vulzero-logo-dark.png        # Transparent VulZero logo (dark surfaces)
├── src/
│   ├── components/
│   │   ├── CommandHealthSummary.tsx # Aggregate health, active risks & upcoming priority milestones
│   │   ├── VulZeroCommandView.tsx   # Fleet Command dashboard & bento telemetry
│   │   ├── OverviewView.tsx         # GSAP color-morph progress bar & expandable milestone notes
│   │   ├── RiskBubbleChart.tsx      # D3 Impact vs. Probability bubble chart with audit trend arrows
│   │   ├── RisksView.tsx            # Risk register, multi-filter controls & critical dependencies
│   │   ├── WorkbenchView.tsx        # 6-engine live full-stack workbench UI
│   │   ├── RoadmapView.tsx          # Q1 2027 – Q4 2028 quarterly inspector & parallel tracks
│   │   ├── EnginesView.tsx          # OS constraints, 7 engine specs & Peace Score formula
│   │   ├── ArchitectureView.tsx     # Edge-cloud topology & PQ handshake architecture
│   │   ├── PlatformView.tsx         # Hive-Mind DP/FL pipeline & Registry API spec
│   │   ├── CriteriaView.tsx         # Quantitative release gates & device lab benchmarks
│   │   ├── BusinessView.tsx         # Monetization tiers & team headcount ramp
│   │   └── SettingsDrawer.tsx       # Theme/palette, API verifier, PDF/JSON export & resets
│   ├── data/
│   │   └── roadmapData.ts           # Typed roadmap, milestones, notes, risks & dependencies
│   ├── lib/
│   │   ├── projectHealth.ts         # Shared aggregate project health & priority milestone math
│   │   ├── pdfReportExporter.ts     # Branded jsPDF multi-page executive status report generator
│   │   └── workspaceStorage.ts      # localStorage persistence, JSON snapshot validation & health probe
│   ├── App.tsx                      # Responsive shell, floating dock, ⌘K search & routing
│   └── index.css                    # Tailwind v4 setup & VulZero design tokens (light/dark)
├── server.ts                        # Express backend + Vite middleware (port 3000)
├── .env.example                     # Environment variable template
├── CONTRIBUTING.md                  # Contribution guidelines
├── LICENSE                          # MIT License
└── package.json
```

---

## Quick Start

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x` (or `bun`)

### 1. Clone & Install

```bash
git clone https://github.com/<your-org>/vulzero-launch-roadmap.git
cd vulzero-launch-roadmap
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in values if integrating external services:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | Optional | Server port (defaults to `3000`). |
| `APP_URL` | Optional | Public origin URL when deployed behind a proxy or cloud host. |
| `GEMINI_API_KEY` | Optional | Only required if extending the server with Gemini API features. |

> The full application, all 6 Express workbench engines, D3 visualizations, and PDF report exports run locally out of the box with zero external API keys required.

### 3. Run Development Server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser. Express serves both the Vite frontend and all `/api/*` endpoints from port `3000`.

### 4. Type-Check, Build & Production Run

```bash
# TypeScript static verification
npm run lint

# Build production client bundle to dist/
npm run build

# Start production Express server serving dist/ + /api/*
npm start
```

---

## Live Core Workbench API Reference

All endpoints are served from `server.ts` under `/api`:

| Subsystem | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **System** | `GET /api/health` | Service status, active policy version, key fingerprint & registered app count |
| **Crypto Policy** | `GET /api/policy/active` | Fetch current Ed25519-signed policy bundle |
| | `POST /api/policy/sign` | Sign and publish a new policy version |
| | `POST /api/policy/verify` | Cryptographically verify a signed policy payload |
| | `POST /api/handshake/benchmark` | Run hybrid `X25519 + ML-KEM-768` handshake latency benchmark |
| **Shadow Mode** | `GET /api/shadow/baselines` | Retrieve baseline fleet telemetry distributions |
| | `POST /api/shadow/evaluate` | Compute MAD anomaly score for a telemetry sample |
| **Behavioral & Agents** | `POST /api/behavioral/scan` | Score mobile APK behavioral risk indicators |
| | `GET /api/agents` | Inspect monitored on-device AI agent permissions |
| **Voice & Peace** | `POST /api/voice/analyze` | Evaluate shared audio sample for synthetic voice likelihood |
| | `POST /api/peace/compute` | Calculate weighted Fleet Peace Score |
| **Hive-Mind & Enterprise** | `POST /api/hive/dp-report` | Submit differentially private telemetry report |
| | `POST /api/hive/fl-round` | Execute federated learning multi-Krum aggregation round |
| | `GET /api/hive/releases` | List staged fleet release cohorts |
| | `POST /api/hive/releases/:id/advance` | Advance a release through canary rollout gates |
| | `POST /api/enterprise/siem-export` | Generate SIEM event payload (Splunk / Sentinel / Elastic) |
| | `GET /api/enterprise/mdm-profile` | Generate managed device MDM configuration profile |
| **Registry API v1** | `GET /api/v1/apps` · `POST /api/v1/apps` | List or register verified apps in the VulZero Registry |
| | `PUT /api/v1/apps/:id/manifest` | Update and sign an app manifest |
| | `GET /api/v1/apps/:id/trust` | Query app trust score and attestation state |
| | `POST /api/v1/lookups:batch` | High-throughput batch app reputation lookup |
| | `GET /api/v1/webhooks` · `POST /api/v1/webhooks` | Manage Registry trust-change webhooks |
| **Native Starters** | `GET /api/native/file/:key` | Inspect scaffolded Rust, Android, and iOS edge source files |

---

## Exporting Reports & Backups

- **Roadmap Status PDF**: Click **Export PDF** in **Fleet Command**, **Executive Overview**, or **Settings** to download a branded multi-page PDF containing the Project Health Summary, High-Priority Milestones & Notes, Vector Risk Matrix Scatter Plot, Audit Delta Table, and Critical-Path Dependencies.
- **Fleet CSV**: Click **Export CSV** in **Fleet Command** for a scoped fleet KPI snapshot (`All`, `Android`, or `iOS`).
- **Workspace JSON**: Use **Settings → Export JSON / Import JSON** to back up or restore milestone progress, appearance preferences, and custom backend endpoints.

---

## Contributing

Contributions, issue reports, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR.

---

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.
