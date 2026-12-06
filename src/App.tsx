/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  Cpu,
  LayoutGrid,
  Moon,
  MoreHorizontal,
  Palette,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import {
  BACK,
  EXPO,
  Odometer,
  PillTabs,
  RiseTitle,
  type CorbelPalette,
  type CorbelTheme,
  type PillItem,
} from '@/components/ui/corbel-sales-dashboard';
import {
  ACCEPTANCE_GATES,
  ARCH_NODES,
  ASSETS,
  ENGINE_SPECS,
  LAUNCH_MILESTONES,
  MONETIZATION_TIERS,
  NAV_ITEMS,
  QUARTERS,
  REGISTRY_ENDPOINTS,
  RISKS,
  TECH_STACK,
  type LaunchMilestone,
  type MilestoneStatus,
  type SectionId,
} from './data/roadmapData';
import { VulZeroCommandView } from './components/VulZeroCommandView';
import { OverviewView } from './components/OverviewView';
import { RoadmapView } from './components/RoadmapView';
import { EnginesView } from './components/EnginesView';
import { ArchitectureView } from './components/ArchitectureView';
import { PlatformView } from './components/PlatformView';
import { CriteriaView } from './components/CriteriaView';
import { BusinessView } from './components/BusinessView';
import { RisksView } from './components/RisksView';
import { WorkbenchView } from './components/WorkbenchView';
import { SettingsDrawer } from './components/SettingsDrawer';
import {
  clearWorkspaceStorage,
  extractMilestoneStatuses,
  getDefaultWorkspaceState,
  hydrateMilestones,
  loadWorkspaceState,
  saveWorkspaceState,
  type PersistedWorkspaceState,
} from './lib/workspaceStorage';

interface SearchEntry {
  id: string;
  title: string;
  snippet: string;
  section: SectionId;
  sectionLabel: string;
  quarterId?: string;
}

const PRIMARY_TABS: SectionId[] = ['command', 'workbench', 'overview', 'roadmap', 'engines'];
const MORE_SECTIONS: SectionId[] = ['architecture', 'platform', 'criteria', 'business', 'risks'];

const PALETTE_OPTIONS: { id: CorbelPalette; label: string; swatches: string[] }[] = [
  { id: 'vulzero', label: 'VulZero', swatches: ['#0c0d0f', '#f59e0b', '#e2e8f0', '#ea580c'] },
  { id: 'ocean', label: 'Ocean', swatches: ['#173f5f', '#9fcbef', '#9fdce0', '#8fc6d6'] },
  { id: 'mono', label: 'Mono', swatches: ['#121212', '#ffffff', '#e2e2de', '#a6a6a1'] },
  { id: 'sage', label: 'Sage', swatches: ['#234a3a', '#bfe0c4', '#ece2a8', '#e9c9a7'] },
  { id: 'pastel', label: 'Pastel', swatches: ['#a9d2f1', '#a7e1ca', '#f1e08f', '#f6b4a3'] },
];

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Signed Crypto Policy v17 active',
    detail: 'X25519 + ML-KEM-768 hybrid handshake verified across 96.4% of fleet.',
    ago: '12 min ago',
    target: 'workbench' as SectionId,
  },
  {
    id: 'n2',
    title: 'Hive release candidate awaiting 2nd reviewer',
    detail: 'shadow-fleet-priors-v19.cbor passed holdout eval (+0.03% FP delta).',
    ago: '2 h ago',
    target: 'workbench' as SectionId,
  },
  {
    id: 'n3',
    title: 'iOS NetworkExtension memory check',
    detail: 'Rust static core holding at 31.4 MB peak inside the 50 MB iOS tunnel cap.',
    ago: '5 h ago',
    target: 'criteria' as SectionId,
  },
];

export default function App() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const initialWorkspace = useMemo(() => loadWorkspaceState(), []);

  const [activeSection, setActiveSection] = useState<SectionId>('command');
  const [selectedQuarterId, setSelectedQuarterId] = useState<string>('Q1 2027');
  const [theme, setTheme] = useState<CorbelTheme>(initialWorkspace.theme);
  const [palette, setPalette] = useState<CorbelPalette>(initialWorkspace.palette);
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(initialWorkspace.apiBaseUrl);
  const [logoFailed, setLogoFailed] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [milestones, setMilestones] = useState<LaunchMilestone[]>(() =>
    hydrateMilestones(initialWorkspace.milestoneStatuses)
  );

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [unreadIds, setUnreadIds] = useState<Set<string>>(() => new Set(['n1', 'n2']));
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [liveFleet, setLiveFleet] = useState(56040);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 2800);
  }, []);

  // Persist workspace settings and milestone state locally
  useEffect(() => {
    saveWorkspaceState({
      theme,
      palette,
      apiBaseUrl,
      milestoneStatuses: extractMilestoneStatuses(milestones),
    });
  }, [theme, palette, apiBaseUrl, milestones]);

  const cycleMilestoneStatus = (id: string) => {
    const nextMap: Record<MilestoneStatus, MilestoneStatus> = {
      Planned: 'In Progress',
      'In Progress': 'Done',
      Done: 'Planned',
    };
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: nextMap[m.status] } : m))
    );
  };

  const resetMilestones = () => {
    setMilestones(LAUNCH_MILESTONES.map((m) => ({ ...m })));
    toast('Milestones reset to Q1 2027 – Q4 2028 baseline');
  };

  const resetAppearance = () => {
    setPalette('vulzero');
    setTheme('light');
    toast('Appearance reset to VulZero defaults');
  };

  const importWorkspace = (data: PersistedWorkspaceState) => {
    setTheme(data.theme);
    setPalette(data.palette);
    setApiBaseUrl(data.apiBaseUrl);
    setMilestones(hydrateMilestones(data.milestoneStatuses));
  };

  const factoryResetWorkspace = () => {
    clearWorkspaceStorage();
    const defaults = getDefaultWorkspaceState();
    setTheme(defaults.theme);
    setPalette(defaults.palette);
    setApiBaseUrl(defaults.apiBaseUrl);
    setMilestones(hydrateMilestones(defaults.milestoneStatuses));
    setUnreadIds(new Set(['n1', 'n2']));
    setSearchQuery('');
    toast('All workspace settings and milestones reset');
  };

  // Sync Tailwind dark class with Corbel theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Subtle live protected fleet odometer drift
  useEffect(() => {
    let seed = 419;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const timer = window.setInterval(() => {
      setLiveFleet((n) => Math.max(54200, Math.min(58900, n + Math.round((rand() - 0.45) * 34))));
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  // Keyboard shortcuts (Cmd/Ctrl+K search, Esc closes popovers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setMoreMenuOpen(false);
        setMobileSheetOpen(false);
        setPaletteOpen(false);
        setBellOpen(false);
        setSettingsOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close dock/header popovers on outside click
  useEffect(() => {
    if (!moreMenuOpen && !paletteOpen && !bellOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-vz-popover]')) {
        setMoreMenuOpen(false);
        setPaletteOpen(false);
        setBellOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [moreMenuOpen, paletteOpen, bellOpen]);

  const toggleTheme = (btn: HTMLElement | null) => {
    const next: CorbelTheme = theme === 'dark' ? 'light' : 'dark';
    const flip = () => {
      if (rootRef.current) rootRef.current.dataset.theme = next;
      setTheme(next);
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition || reduce || !btn) {
      flip();
      return;
    }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc
      .startViewTransition(flip)
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          {
            duration: 580,
            easing: 'cubic-bezier(.65,0,.35,1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});
  };

  const searchIndex = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];
    LAUNCH_MILESTONES.forEach((m) =>
      entries.push({
        id: `milestone-${m.id}`,
        title: `${m.milestone} (${m.date})`,
        snippet: `${m.note} · ${m.notes}`,
        section: 'overview',
        sectionLabel: 'Executive Overview',
        quarterId: m.quarterId,
      })
    );
    QUARTERS.forEach((q) =>
      entries.push({
        id: `quarter-${q.id}`,
        title: `${q.id} — ${q.phase}`,
        snippet: [...q.deliverables, ...q.kpis.map((k) => `${k.metric}: ${k.target}`)].join(' · '),
        section: 'roadmap',
        sectionLabel: 'Quarterly Roadmap',
        quarterId: q.id,
      })
    );
    ENGINE_SPECS.forEach((e) =>
      entries.push({
        id: `engine-${e.id}`,
        title: e.name,
        snippet: `${e.android} ${e.ios} ${e.keyApis.join(' ')}`,
        section: 'engines',
        sectionLabel: 'Platform & Engines',
      })
    );
    ARCH_NODES.forEach((n) =>
      entries.push({
        id: `arch-${n.id}`,
        title: n.title,
        snippet: `${n.subtitle} — ${n.role}`,
        section: 'architecture',
        sectionLabel: 'Architecture & Crypto',
      })
    );
    TECH_STACK.forEach((t) =>
      entries.push({
        id: `stack-${t.layer}`,
        title: `Stack: ${t.layer}`,
        snippet: t.choice,
        section: 'architecture',
        sectionLabel: 'Architecture & Crypto',
      })
    );
    REGISTRY_ENDPOINTS.forEach((ep) =>
      entries.push({
        id: `api-${ep.path}`,
        title: `${ep.method} ${ep.path}`,
        snippet: ep.purpose,
        section: 'platform',
        sectionLabel: 'Hive-Mind & Registry',
      })
    );
    ACCEPTANCE_GATES.forEach((gate) =>
      gate.items.forEach((item) =>
        entries.push({
          id: `crit-${item.id}`,
          title: `${gate.milestone}: ${item.criterion}`,
          snippet: `${item.metric} (${item.method})`,
          section: 'criteria',
          sectionLabel: 'Acceptance Criteria',
        })
      )
    );
    MONETIZATION_TIERS.forEach((tier) =>
      entries.push({
        id: `tier-${tier.tier}`,
        title: `${tier.tier} — ${tier.price}`,
        snippet: `${tier.unlocks.join(', ')} · Gate: ${tier.gate}`,
        section: 'business',
        sectionLabel: 'Monetization & Team',
      })
    );
    RISKS.forEach((r) =>
      entries.push({
        id: `risk-${r.id}`,
        title: `Risk: ${r.risk} (${r.owner})`,
        snippet: `${r.impact} — ${r.mitigation}`,
        section: 'risks',
        sectionLabel: 'Risks & Dependencies',
      })
    );
    return entries;
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return searchIndex
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.snippet.toLowerCase().includes(q) ||
          entry.sectionLabel.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery, searchIndex]);

  const navigateTo = useCallback((section: SectionId, quarterId?: string) => {
    setActiveSection(section);
    if (quarterId) setSelectedQuarterId(quarterId);
    setMoreMenuOpen(false);
    setMobileSheetOpen(false);
    setSearchFocused(false);
    setBellOpen(false);
    setPaletteOpen(false);
    setSettingsOpen(false);
    setSearchQuery('');
    mainContentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentNavIndex = NAV_ITEMS.findIndex((i) => i.id === activeSection);
  const currentNavItem = NAV_ITEMS[currentNavIndex] ?? NAV_ITEMS[0];
  const prevNavItem = currentNavIndex > 0 ? NAV_ITEMS[currentNavIndex - 1] : null;
  const nextNavItem = currentNavIndex < NAV_ITEMS.length - 1 ? NAV_ITEMS[currentNavIndex + 1] : null;

  const isMoreActive = MORE_SECTIONS.includes(activeSection);
  const topTabValue: SectionId | 'more' = isMoreActive ? 'more' : activeSection;

  const topTabItems: PillItem<SectionId | 'more'>[] = [
    ...PRIMARY_TABS.map((id) => {
      const nav = NAV_ITEMS.find((n) => n.id === id)!;
      return {
        id,
        label: nav.shortLabel,
        count: id === 'workbench' ? 6 : undefined,
      };
    }),
    {
      id: 'more',
      label: isMoreActive ? currentNavItem.shortLabel : 'Specs',
      current: isMoreActive,
      trail: (
        <ChevronDown
          size={14}
          strokeWidth={2.4}
          aria-hidden="true"
          className={`-ml-0.5 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`}
        />
      ),
      attrs: {
        'aria-expanded': moreMenuOpen,
        'aria-controls': moreMenuOpen ? 'vz-more-menu' : undefined,
      },
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate flex min-h-screen w-full min-w-0 flex-col overflow-x-clip"
      >
        {/* Ambient drifting color mesh backdrop */}
        <div className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>

        <div className="relative mx-auto flex w-full max-w-[100rem] flex-1 flex-col">
          {/* Signature Floating Dock (Left Vertical Pill on Desktop, Floating Bottom Bar on Mobile) */}
          <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:inset-x-auto lg:bottom-0 lg:left-5 lg:top-0 lg:items-center">
            <motion.nav
              aria-label="Workspace tools"
              data-vz-popover=""
              className="relative flex gap-1 rounded-full bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_40px_-18px_rgba(10,20,30,.5)] lg:flex-col lg:p-2 [.cb[data-theme=dark]_&]:shadow-[inset_0_0_0_1px_var(--cb-line),0_20px_40px_-18px_rgba(0,0,0,.65)] [.cb[data-theme=dark]_&]:backdrop-blur-[18px]"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: EXPO, delay: 0.08 }}
            >
              <button
                type="button"
                onClick={() => navigateTo('command')}
                aria-current={activeSection === 'command' ? 'page' : undefined}
                aria-label="Fleet Command"
                className="cb-dock-btn"
              >
                <LayoutGrid size={18} aria-hidden="true" />
                <span className="cb-tipr">Fleet Command</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('workbench')}
                aria-current={activeSection === 'workbench' ? 'page' : undefined}
                aria-label="Core Workbench (6 live engines)"
                className="cb-dock-btn"
              >
                <Terminal size={18} aria-hidden="true" />
                <span className="cb-tipr">Core Workbench</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('architecture')}
                aria-current={activeSection === 'architecture' ? 'page' : undefined}
                aria-label="Architecture & Crypto"
                className="cb-dock-btn max-lg:hidden"
              >
                <Cpu size={18} aria-hidden="true" />
                <span className="cb-tipr">Architecture &amp; PQ</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('platform')}
                aria-current={activeSection === 'platform' ? 'page' : undefined}
                aria-label="Hive-Mind & Registry"
                className="cb-dock-btn max-lg:hidden"
              >
                <SlidersHorizontal size={18} aria-hidden="true" />
                <span className="cb-tipr">Hive &amp; Registry</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  setPaletteOpen(false);
                  setMobileSheetOpen((o) => !o);
                }}
                aria-expanded={mobileSheetOpen}
                aria-label="All sections"
                className="cb-dock-btn lg:hidden"
              >
                <MoreHorizontal size={18} aria-hidden="true" />
              </button>

              <span
                className="mx-1 my-2.5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-auto"
                aria-hidden="true"
              />

              {/* Palette Switcher Button */}
              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  setSettingsOpen(false);
                  setMoreMenuOpen(false);
                  setPaletteOpen((o) => !o);
                }}
                aria-expanded={paletteOpen}
                aria-label="Switch color palette"
                className="cb-dock-btn"
              >
                <Palette size={18} aria-hidden="true" />
                <span className="cb-tipr">Palette ({palette})</span>
              </button>

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={() => {
                  setPaletteOpen(false);
                  setSettingsOpen(false);
                  setMoreMenuOpen(false);
                  setBellOpen((o) => !o);
                }}
                aria-expanded={bellOpen}
                aria-label="Fleet notifications"
                className="cb-dock-btn"
              >
                <Bell size={18} aria-hidden="true" />
                {unreadIds.size > 0 && (
                  <span
                    className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[var(--cb-down)] shadow-[0_0_0_2px_var(--cb-dock)]"
                    aria-hidden="true"
                  />
                )}
                <span className="cb-tipr">Notifications</span>
              </button>

              {/* Theme Toggle with Circular View Transition */}
              <button
                type="button"
                onClick={(e) => toggleTheme(e.currentTarget)}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="cb-dock-btn"
              >
                <motion.span
                  key={theme}
                  className="inline-flex"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: BACK }}
                >
                  {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
                </motion.span>
                <span className="cb-tipr">{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
              </button>

              {/* Workspace Settings & Reset Drawer Button */}
              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  setPaletteOpen(false);
                  setMobileSheetOpen(false);
                  setSettingsOpen((o) => !o);
                }}
                aria-expanded={settingsOpen}
                aria-label="Workspace settings and reset controls"
                className="cb-dock-btn"
              >
                <Settings size={18} aria-hidden="true" />
                <span className="cb-tipr">Settings &amp; Reset</span>
              </button>

              {/* Palette Picker Popover */}
              <AnimatePresence>
                {paletteOpen && (
                  <div className="absolute bottom-[calc(100%+12px)] left-1/2 w-[264px] -translate-x-1/2 lg:bottom-auto lg:left-[calc(100%+14px)] lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2">
                    <motion.div
                      role="dialog"
                      aria-label="Color palette"
                      className="cb-float rounded-[22px] p-3 text-[var(--cb-text)]"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 4, transition: { duration: 0.14 } }}
                      transition={{ duration: 0.3, ease: BACK }}
                    >
                      <p className="mb-2.5 px-1 text-xs font-bold">Surface Palette</p>
                      <div className="grid grid-cols-2 gap-2">
                        {PALETTE_OPTIONS.map((opt) => {
                          const active = opt.id === palette;
                          const isBrand = opt.id === 'vulzero';
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setPalette(opt.id);
                                toast(`Palette switched to ${opt.label}`);
                              }}
                              className={`flex items-center gap-2 rounded-[14px] p-2 text-xs font-semibold transition-all ${
                                isBrand ? 'col-span-2' : ''
                              } ${
                                active
                                  ? 'bg-[var(--cb-glass-3)] shadow-[inset_0_0_0_1.5px_var(--cb-primary)]'
                                  : 'bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line-2)] hover:bg-[var(--cb-glass-3)]'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="grid h-6 w-6 flex-none grid-cols-2 overflow-hidden rounded-[8px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"
                              >
                                {opt.swatches.map((hex) => (
                                  <i key={hex} style={{ background: hex }} />
                                ))}
                              </span>
                              <span>{opt.label}</span>
                              {isBrand && (
                                <span className="cb-faint ml-auto font-mono text-[10px] font-medium">
                                  Brand
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Notifications Popover */}
              <AnimatePresence>
                {bellOpen && (
                  <div className="absolute bottom-[calc(100%+12px)] left-1/2 w-[min(350px,calc(100vw-24px))] -translate-x-1/2 lg:bottom-auto lg:left-[calc(100%+14px)] lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2">
                    <motion.div
                      role="dialog"
                      aria-label="Fleet notifications"
                      className="cb-float overflow-hidden rounded-[22px] text-[var(--cb-text)]"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 4, transition: { duration: 0.14 } }}
                      transition={{ duration: 0.3, ease: BACK }}
                    >
                      <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3">
                        <b className="text-sm font-bold">Fleet Signals</b>
                        <button
                          type="button"
                          onClick={() => setUnreadIds(new Set())}
                          className="text-xs font-semibold text-[var(--cb-primary-ink)] hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <ul className="m-0 list-none p-0">
                        {NOTIFICATIONS.map((n) => {
                          const isUnread = unreadIds.has(n.id);
                          return (
                            <li key={n.id} className="border-b border-[var(--cb-line)] last:border-b-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setUnreadIds((prev) => {
                                    const next = new Set(prev);
                                    next.delete(n.id);
                                    return next;
                                  });
                                  navigateTo(n.target);
                                }}
                                className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--cb-well)] ${
                                  isUnread ? 'bg-[color-mix(in_srgb,var(--cb-primary-soft)_48%,transparent)]' : ''
                                }`}
                              >
                                <span className="cb-well grid h-8 w-8 flex-none place-items-center rounded-full text-[var(--cb-primary)]">
                                  <Shield size={14} aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <b className="block text-[13px] font-semibold">{n.title}</b>
                                  <p className="cb-muted mt-0.5 text-xs">{n.detail}</p>
                                  <small className="cb-faint mt-0.5 block text-[11px]">{n.ago}</small>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.nav>
          </div>

          {/* Floating Glass Top Bar with Official VulZero Logo + Sliding Ink Pill Tabs + Live Search */}
          <motion.header
            className="relative z-30 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2.5 px-3.5 pb-3 pt-3.5 sm:px-6 lg:pl-[96px] lg:pr-7 xl:grid-cols-[auto_1fr_auto] xl:gap-5 xl:pb-5 xl:pt-[20px]"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EXPO }}
          >
            {/* Brand Lockup — True Transparent Background Logo */}
            <button
              type="button"
              onClick={() => navigateTo('command')}
              aria-label="VulZero Fleet Command"
              className="inline-flex min-w-0 items-center gap-2 rounded-[12px] py-1 text-left transition-opacity hover:opacity-90"
            >
              {!logoFailed ? (
                <img
                  src={theme === 'dark' ? ASSETS.logoDark : ASSETS.logoLight}
                  alt="VulZero"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-7 w-auto max-w-[132px] shrink-0 object-contain object-left select-none sm:h-8 sm:max-w-[154px] xl:h-9 xl:max-w-[164px]"
                />
              ) : (
                <span className="flex items-center gap-2">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-[11px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)] sm:h-9 sm:w-9 sm:rounded-[12px]">
                    <Shield size={17} />
                  </span>
                  <span className="text-[16px] font-bold tracking-[-0.02em] sm:text-[17px]">VulZero</span>
                </span>
              )}
            </button>

            {/* Kinetic Ink Pill Tabs — Always Visible & Responsive Across Mobile, Tablet, Laptop & Desktop */}
            <div className="order-3 col-span-2 flex w-full min-w-0 justify-start sm:justify-center xl:order-none xl:col-span-1 xl:w-auto xl:justify-self-center">
              <div data-vz-popover="" className="relative inline-flex max-w-full min-w-0">
                <PillTabs<SectionId | 'more'>
                  variant="ink"
                  label="Primary sections"
                  value={topTabValue}
                  onSelect={(v) => {
                    if (v === 'more') {
                      setMoreMenuOpen((o) => !o);
                      return;
                    }
                    navigateTo(v);
                  }}
                  items={topTabItems}
                />

                <AnimatePresence>
                  {moreMenuOpen && (
                    <motion.div
                      id="vz-more-menu"
                      className="cb-float absolute right-0 top-[calc(100%+10px)] z-50 w-[min(264px,calc(100vw-24px))] rounded-[20px] p-1.5"
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.14 } }}
                      transition={{ duration: 0.28, ease: BACK }}
                      style={{ transformOrigin: 'top right' }}
                    >
                      <ul className="m-0 grid list-none gap-0.5 p-0">
                        {MORE_SECTIONS.map((id) => {
                          const nav = NAV_ITEMS.find((n) => n.id === id)!;
                          const active = activeSection === id;
                          return (
                            <li key={id}>
                              <button
                                type="button"
                                aria-current={active ? 'page' : undefined}
                                onClick={() => navigateTo(id)}
                                className={`flex w-full flex-col rounded-[14px] px-3 py-2 text-left transition-colors ${
                                  active
                                    ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                                    : 'hover:bg-[var(--cb-well)]'
                                }`}
                              >
                                <span className="text-[13px] font-semibold sm:text-[13.5px]">{nav.label}</span>
                                <span
                                  className={`truncate text-[11px] sm:text-[11.5px] ${
                                    active ? 'opacity-75' : 'cb-faint'
                                  }`}
                                >
                                  {nav.summary}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Live ⌘K Search */}
            <div className="relative justify-self-end">
              <div className="relative flex items-center">
                <Search
                  size={15}
                  className="cb-faint pointer-events-none absolute left-3"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search... (⌘K)"
                  aria-label="Search VulZero roadmap and engines"
                  className="cb-input h-[36px] w-[min(176px,48vw)] rounded-full pl-8 pr-3 text-xs sm:h-[38px] sm:w-52 sm:pl-9 sm:text-[13px] md:w-60 xl:w-64"
                />
              </div>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="cb-float absolute right-0 z-50 mt-2 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-[20px]">
                  {searchResults.length === 0 ? (
                    <div className="cb-muted p-4 text-xs">
                      No matching specifications or milestones found for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <ul className="cb-scroll max-h-80 divide-y divide-[var(--cb-line)] overflow-y-auto">
                      {searchResults.map((res) => (
                        <li key={res.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              navigateTo(res.section, res.quarterId);
                            }}
                            className="cb-row w-full px-4 py-3 text-left"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="truncate text-xs font-semibold">{res.title}</p>
                              <span className="shrink-0 font-mono text-[11px] text-[var(--cb-primary-ink)]">
                                {res.sectionLabel}
                              </span>
                            </div>
                            <p className="cb-muted mt-0.5 line-clamp-2 text-xs">{res.snippet}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </motion.header>

          {/* Main Workspace Canvas */}
          <main
            ref={mainContentRef}
            className="min-w-0 flex-1 px-4 pb-[112px] sm:px-6 lg:pb-12 lg:pl-[100px] lg:pr-7"
          >
            {/* Kinetic Page Title Header + Live Fleet Odometer */}
            <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-3">
              <div>
                <RiseTitle key={activeSection} text={currentNavItem.label} />
                <p className="cb-muted mt-1 text-[13px]">{currentNavItem.summary}</p>
              </div>

              <div
                className="inline-flex h-[34px] items-center gap-2 rounded-full bg-[var(--cb-mint)] pl-3.5 pr-3.5 text-[13px] font-semibold text-[#0c0d0f] [.cb[data-palette=vulzero][data-theme=dark]_&]:bg-[var(--cb-glass-2)] [.cb[data-palette=vulzero][data-theme=dark]_&]:text-[var(--cb-text)] [.cb[data-palette=vulzero][data-theme=dark]_&]:shadow-[inset_0_0_0_1px_var(--cb-line-2)] [.cb[data-palette=vulzero]:not([data-theme=dark])_&]:bg-[#0c0d0f] [.cb[data-palette=vulzero]:not([data-theme=dark])_&]:text-[#f4f6f8] [.cb[data-palette=mono][data-theme=dark]_&]:bg-[var(--cb-glass-2)] [.cb[data-palette=mono][data-theme=dark]_&]:text-[var(--cb-text)] [.cb[data-palette=mono]:not([data-theme=dark])_&]:shadow-[inset_0_0_0_1px_var(--cb-line)]"
                title="Projected active fleet protected by VulZero Rust core"
              >
                <Shield size={14} className="[.cb[data-palette=vulzero]_&]:text-[#f59e0b]" aria-hidden="true" />
                <Odometer value={liveFleet} />
                <span className="font-medium max-sm:hidden">protected</span>
              </div>
            </div>

            {/* Active Section Content with Smooth Motion Transition */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.16 } }}
                transition={{ duration: 0.36, ease: EXPO }}
              >
                {activeSection === 'command' && (
                  <VulZeroCommandView
                    milestones={milestones}
                    onCycleMilestoneStatus={cycleMilestoneStatus}
                    onResetMilestones={resetMilestones}
                    onNavigate={navigateTo}
                    onToast={toast}
                  />
                )}
                {activeSection === 'overview' && (
                  <OverviewView
                    milestones={milestones}
                    onCycleMilestoneStatus={cycleMilestoneStatus}
                    onResetMilestones={resetMilestones}
                    onNavigate={navigateTo}
                    onToast={toast}
                  />
                )}
                {activeSection === 'workbench' && <WorkbenchView />}
                {activeSection === 'roadmap' && (
                  <RoadmapView
                    selectedQuarterId={selectedQuarterId}
                    onSelectQuarter={setSelectedQuarterId}
                  />
                )}
                {activeSection === 'engines' && <EnginesView />}
                {activeSection === 'architecture' && <ArchitectureView />}
                {activeSection === 'platform' && <PlatformView />}
                {activeSection === 'criteria' && <CriteriaView />}
                {activeSection === 'business' && <BusinessView />}
                {activeSection === 'risks' && <RisksView />}
              </motion.div>
            </AnimatePresence>

            {/* Sequential Section Pager Footer */}
            <footer className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--cb-line)] pt-6 sm:flex-row sm:items-center">
              <p className="cb-faint text-xs">
                VulZero Launch Roadmap &amp; Core Workbench · Q1 2027 – Q4 2028 · Android 14–16 &amp; iOS 18–19
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {prevNavItem && (
                  <button
                    type="button"
                    onClick={() => navigateTo(prevNavItem.id)}
                    className="cb-btn cb-btn-sm"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>{prevNavItem.shortLabel}</span>
                  </button>
                )}
                {nextNavItem && (
                  <button
                    type="button"
                    onClick={() => navigateTo(nextNavItem.id)}
                    className="cb-btn cb-btn-ink cb-btn-sm"
                  >
                    <span>Next: {nextNavItem.shortLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </footer>
          </main>
        </div>

        {/* Mobile All-Sections Floating Sheet */}
        <AnimatePresence>
          {mobileSheetOpen && (
            <>
              <motion.button
                type="button"
                aria-label="Close sections menu"
                onClick={() => setMobileSheetOpen(false)}
                className="fixed inset-0 z-[44] bg-[rgba(10,16,20,.32)] backdrop-blur-[3px] lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="All VulZero sections"
                className="cb-float cb-scroll fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+68px)] z-[45] mx-auto max-h-[calc(100dvh-110px)] max-w-[380px] overflow-y-auto rounded-[24px] p-2.5 text-[var(--cb-text)] lg:hidden"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.15 } }}
                transition={{ duration: 0.32, ease: BACK }}
              >
                <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1">
                  <b className="text-[15px] font-bold">Sections</b>
                  <button
                    type="button"
                    onClick={() => setMobileSheetOpen(false)}
                    aria-label="Close"
                    className="cb-muted grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--cb-well)]"
                  >
                    <X size={17} />
                  </button>
                </div>
                <ul className="m-0 grid list-none gap-0.5 p-0">
                  {NAV_ITEMS.map((item) => {
                    const active = item.id === activeSection;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => navigateTo(item.id)}
                          className={`flex w-full items-center justify-between rounded-[14px] px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                            active
                              ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                              : 'hover:bg-[var(--cb-well)]'
                          }`}
                        >
                          <span>{item.label}</span>
                          {item.id === 'workbench' && (
                            <span className="rounded-full bg-white/20 px-2 py-0.5 font-mono text-[11px]">
                              6 live
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Workspace Settings & Reset Drawer */}
        <SettingsDrawer
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          theme={theme}
          onSetTheme={setTheme}
          palette={palette}
          paletteOptions={PALETTE_OPTIONS}
          onSetPalette={setPalette}
          apiBaseUrl={apiBaseUrl}
          onSetApiBaseUrl={setApiBaseUrl}
          milestones={milestones}
          onImportWorkspace={importWorkspace}
          onResetMilestones={resetMilestones}
          onResetAppearance={resetAppearance}
          onFactoryReset={factoryResetWorkspace}
          onToast={toast}
        />

        {/* Kinetic Floating Toast Notifications */}
        <div
          className="pointer-events-none fixed inset-x-3 bottom-[88px] z-[90] grid justify-items-center gap-2 lg:bottom-5"
          role="status"
          aria-live="polite"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                layout
                className="pointer-events-auto flex max-w-[min(420px,calc(100vw-32px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2 pl-2.5 pr-4 text-[13px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.18 } }}
                transition={{ duration: 0.4, ease: BACK }}
              >
                <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[var(--cb-mint)] text-[#14202a]">
                  <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span>{t.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
