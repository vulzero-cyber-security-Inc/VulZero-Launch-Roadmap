import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Database,
  Download,
  FileText,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BACK,
  type CorbelPalette,
  type CorbelTheme,
} from '@/components/ui/corbel-sales-dashboard';
import {
  extractMilestoneStatuses,
  fetchLiveBackendHealth,
  parseImportedSnapshot,
  type LiveApiHealth,
  type PersistedWorkspaceState,
} from '../lib/workspaceStorage';
import { LAUNCH_MILESTONES, type LaunchMilestone } from '../data/roadmapData';
import { exportRoadmapPdfReport } from '../lib/pdfReportExporter';

export interface PaletteOptionItem {
  id: CorbelPalette;
  label: string;
  swatches: string[];
}

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  theme: CorbelTheme;
  onSetTheme: (next: CorbelTheme) => void;
  palette: CorbelPalette;
  paletteOptions: PaletteOptionItem[];
  onSetPalette: (next: CorbelPalette) => void;
  apiBaseUrl: string;
  onSetApiBaseUrl: (next: string) => void;
  milestones: LaunchMilestone[];
  onImportWorkspace: (data: PersistedWorkspaceState) => void;
  onResetMilestones: () => void;
  onResetAppearance: () => void;
  onFactoryReset: () => void;
  onToast: (message: string) => void;
}

export function SettingsDrawer({
  open,
  onClose,
  theme,
  onSetTheme,
  palette,
  paletteOptions,
  onSetPalette,
  apiBaseUrl,
  onSetApiBaseUrl,
  milestones,
  onImportWorkspace,
  onResetMilestones,
  onResetAppearance,
  onFactoryReset,
  onToast,
}: SettingsDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draftApiUrl, setDraftApiUrl] = useState(apiBaseUrl);
  const [health, setHealth] = useState<LiveApiHealth | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [confirmFactoryReset, setConfirmFactoryReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  useEffect(() => {
    setDraftApiUrl(apiBaseUrl);
  }, [apiBaseUrl]);

  useEffect(() => {
    if (!open) {
      setConfirmFactoryReset(false);
      setImportError(null);
      return;
    }
    let active = true;
    setCheckingHealth(true);
    fetchLiveBackendHealth(apiBaseUrl).then((result) => {
      if (active) {
        setHealth(result);
        setCheckingHealth(false);
      }
    });
    return () => {
      active = false;
    };
  }, [open, apiBaseUrl]);

  const modifiedCount = milestones.filter(
    (m, idx) => m.status !== LAUNCH_MILESTONES[idx]?.status
  ).length;

  const handleCheckBackend = async () => {
    const normalized = draftApiUrl.trim().replace(/\/+$/, '');
    if (normalized !== apiBaseUrl) {
      onSetApiBaseUrl(normalized);
    }
    setCheckingHealth(true);
    const result = await fetchLiveBackendHealth(normalized);
    setHealth(result);
    setCheckingHealth(false);
    onToast(
      result.ok
        ? `Connected to live backend (${result.service ?? 'vulzero-core'})`
        : `Backend check failed (${result.error ?? 'unreachable'})`
    );
  };

  const handleExportSnapshot = () => {
    const payload: PersistedWorkspaceState = {
      version: 1,
      theme,
      palette,
      apiBaseUrl,
      milestoneStatuses: extractMilestoneStatuses(milestones),
      updatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vulzero-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onToast('Workspace snapshot exported as JSON');
  };

  const handleExportPdfReport = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const { filename, pageCount } = await exportRoadmapPdfReport(milestones);
      onToast(`Downloaded ${filename} (${pageCount} pages)`);
    } catch {
      onToast('Could not generate PDF report');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedSnapshot(content);
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      setImportError(null);
      onImportWorkspace(parsed.data);
      onToast('Imported real workspace data snapshot');
    };
    reader.readAsText(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="fixed inset-0 z-[54] bg-[rgba(8,10,14,0.42)] backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Workspace settings and data controls"
            data-vz-popover=""
            className="cb-float cb-scroll fixed inset-y-3 right-3 z-[55] flex w-[min(420px,calc(100vw-24px))] flex-col overflow-y-auto rounded-[24px] p-5 text-[var(--cb-text)] sm:p-6"
            initial={{ opacity: 0, x: 24, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ duration: 0.34, ease: BACK }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
              <div>
                <h2 className="text-base font-bold">Workspace Settings</h2>
                <p className="cb-muted mt-0.5 text-xs">
                  Appearance, live API data connection, snapshots, and resets
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="cb-muted grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-[var(--cb-well)]"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-6">
              {/* Appearance Section */}
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wide cb-faint">
                  Appearance
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={theme === 'light'}
                    onClick={() => onSetTheme('light')}
                    className={`flex items-center justify-center gap-2 rounded-[14px] px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                      theme === 'light'
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                        : 'bg-[var(--cb-well)] cb-muted hover:text-[var(--cb-text)]'
                    }`}
                  >
                    <Sun size={14} aria-hidden="true" />
                    <span>Light mode</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={theme === 'dark'}
                    onClick={() => onSetTheme('dark')}
                    className={`flex items-center justify-center gap-2 rounded-[14px] px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                      theme === 'dark'
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                        : 'bg-[var(--cb-well)] cb-muted hover:text-[var(--cb-text)]'
                    }`}
                  >
                    <Moon size={14} aria-hidden="true" />
                    <span>Dark mode</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {paletteOptions.map((opt) => {
                    const active = opt.id === palette;
                    const isBrand = opt.id === 'vulzero';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          onSetPalette(opt.id);
                          onToast(`Palette switched to ${opt.label}`);
                        }}
                        className={`flex items-center gap-2 rounded-[14px] p-2 text-xs font-semibold transition-all ${
                          isBrand ? 'col-span-2' : ''
                        } ${
                          active
                            ? 'bg-[var(--cb-glass-3)] shadow-[inset_0_0_0_1.5px_var(--cb-primary)]'
                            : 'bg-[var(--cb-well)] hover:bg-[var(--cb-glass-2)]'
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
                        <span className="truncate">{opt.label}</span>
                        {isBrand && !active && (
                          <span className="cb-faint ml-auto font-mono text-[10px] font-medium">
                            Brand
                          </span>
                        )}
                        {active && (
                          <Check
                            size={13}
                            className="ml-auto shrink-0 text-[var(--cb-primary-ink)]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Real Data Source & Snapshot Persistence */}
              <section className="space-y-3 border-t border-[var(--cb-line)] pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wide cb-faint">
                    Live Data &amp; Persistence
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums cb-faint">
                    {modifiedCount > 0 ? `${modifiedCount} local edits saved` : 'Synced to baseline'}
                  </span>
                </div>

                {/* Live Backend Endpoint Connector */}
                <div className="cb-well space-y-2.5 rounded-[16px] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Database size={13} className="text-[var(--cb-primary-ink)]" aria-hidden="true" />
                      Core API Endpoint
                    </span>
                    <span
                      className="font-mono text-[11px] font-semibold"
                      style={{
                        color: health?.ok
                          ? 'var(--vz-trend-down-text, #047857)'
                          : health
                            ? 'var(--vz-trend-up-text, #b91c1c)'
                            : 'var(--cb-faint)',
                      }}
                    >
                      {checkingHealth
                        ? 'Checking…'
                        : health?.ok
                          ? `Live · ${health.service}`
                          : health
                            ? `Offline · ${health.error}`
                            : 'Not verified'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={draftApiUrl}
                      onChange={(e) => setDraftApiUrl(e.target.value)}
                      placeholder="Same-origin (/api/*) or https://api.vulzero.io"
                      aria-label="Backend API base URL"
                      className="cb-input h-9 rounded-[11px] px-3 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleCheckBackend}
                      disabled={checkingHealth}
                      className="cb-btn cb-btn-sm shrink-0 rounded-[11px] px-3"
                    >
                      <RefreshCw
                        size={13}
                        className={checkingHealth ? 'animate-spin' : ''}
                        aria-hidden="true"
                      />
                      <span>Verify</span>
                    </button>
                  </div>

                  <p className="cb-faint text-[11px] leading-relaxed">
                    Leave blank to use the built-in Express Core Workbench API (<span className="font-mono">/api/*</span>), or enter your production API origin when connecting live fleet telemetry later.
                  </p>
                </div>

                {/* Branded Executive PDF Report Export */}
                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={handleExportPdfReport}
                  className="cb-btn cb-btn-ink cb-btn-sm w-full rounded-[12px]"
                >
                  <FileText size={13} aria-hidden="true" />
                  <span>{exportingPdf ? 'Generating PDF Report…' : 'Export Roadmap Status PDF'}</span>
                </button>

                {/* JSON Snapshot Export / Import */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleExportSnapshot}
                    className="cb-btn cb-btn-sm w-full rounded-[12px]"
                  >
                    <Download size={13} aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="cb-btn cb-btn-sm w-full rounded-[12px]"
                  >
                    <Upload size={13} aria-hidden="true" />
                    <span>Import JSON</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="hidden"
                    aria-label="Import workspace JSON snapshot"
                  />
                </div>

                {importError && (
                  <p
                    role="alert"
                    className="text-xs font-medium"
                    style={{ color: 'var(--vz-trend-up-text, #b91c1c)' }}
                  >
                    {importError}
                  </p>
                )}
              </section>

              {/* Reset Controls */}
              <section className="space-y-2.5 border-t border-[var(--cb-line)] pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wide cb-faint">
                  Reset Controls
                </h3>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={onResetMilestones}
                    className="flex w-full items-center justify-between gap-3 rounded-[14px] bg-[var(--cb-well)] px-3.5 py-2.5 text-left text-xs font-semibold transition-colors hover:bg-[var(--cb-glass-2)]"
                  >
                    <div>
                      <span className="block">Reset Milestone Progress</span>
                      <span className="cb-faint font-normal">
                        Restore all 8 launch milestones to Q1 2027 – Q4 2028 baseline
                      </span>
                    </div>
                    <RotateCcw size={14} className="cb-muted shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onResetAppearance}
                    className="flex w-full items-center justify-between gap-3 rounded-[14px] bg-[var(--cb-well)] px-3.5 py-2.5 text-left text-xs font-semibold transition-colors hover:bg-[var(--cb-glass-2)]"
                  >
                    <div>
                      <span className="block">Reset Appearance to VulZero Defaults</span>
                      <span className="cb-faint font-normal">
                        Switch back to VulZero brand palette and Light mode
                      </span>
                    </div>
                    <RotateCcw size={14} className="cb-muted shrink-0" aria-hidden="true" />
                  </button>

                  {!confirmFactoryReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmFactoryReset(true)}
                      className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-[var(--cb-line-2)] px-3.5 py-2.5 text-left text-xs font-semibold transition-colors hover:bg-[var(--cb-down-soft)]"
                      style={{ color: 'var(--vz-trend-up-text, #b91c1c)' }}
                    >
                      <div>
                        <span className="block">Factory Reset Workspace</span>
                        <span className="cb-faint font-normal">
                          Clear local storage, API URL, milestones, and notifications
                        </span>
                      </div>
                      <Trash2 size={14} className="shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <div className="rounded-[14px] border border-[var(--cb-line-2)] bg-[var(--cb-well)] p-3 space-y-2.5">
                      <p className="text-xs font-semibold">
                        Clear all saved workspace settings and milestone edits?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onFactoryReset();
                            setConfirmFactoryReset(false);
                          }}
                          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[10px] px-3 text-xs font-semibold text-white cursor-pointer"
                          style={{ background: 'var(--vz-trend-up-bg, #dc2626)' }}
                        >
                          <Trash2 size={12} aria-hidden="true" />
                          <span>Confirm Reset</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmFactoryReset(false)}
                          className="cb-btn cb-btn-ghost cb-btn-sm h-8 rounded-[10px] px-3"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
