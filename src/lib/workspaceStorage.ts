import type { CorbelPalette, CorbelTheme } from '@/components/ui/corbel-sales-dashboard';
import {
  LAUNCH_MILESTONES,
  type LaunchMilestone,
  type MilestoneStatus,
} from '../data/roadmapData';

const STORAGE_KEY = 'vulzero.workspace.v1';

const VALID_PALETTES: readonly CorbelPalette[] = ['vulzero', 'ocean', 'mono', 'sage', 'pastel'];
const VALID_THEMES: readonly CorbelTheme[] = ['light', 'dark'];
const VALID_STATUSES: readonly MilestoneStatus[] = ['Done', 'In Progress', 'Planned'];

export interface PersistedWorkspaceState {
  version: 1;
  theme: CorbelTheme;
  palette: CorbelPalette;
  apiBaseUrl: string;
  milestoneStatuses: Record<string, MilestoneStatus>;
  updatedAt: string;
}

export interface LiveApiHealth {
  ok: boolean;
  service?: string;
  status?: string;
  checkedAt: string;
  endpoint: string;
  error?: string;
}

export function getDefaultWorkspaceState(): PersistedWorkspaceState {
  const milestoneStatuses: Record<string, MilestoneStatus> = {};
  LAUNCH_MILESTONES.forEach((m) => {
    milestoneStatuses[m.id] = m.status;
  });
  return {
    version: 1,
    theme: 'light',
    palette: 'vulzero',
    apiBaseUrl: '',
    milestoneStatuses,
    updatedAt: new Date().toISOString(),
  };
}

export function hydrateMilestones(
  statuses?: Record<string, MilestoneStatus>
): LaunchMilestone[] {
  if (!statuses) return LAUNCH_MILESTONES.map((m) => ({ ...m }));
  return LAUNCH_MILESTONES.map((m) => {
    const saved = statuses[m.id];
    const valid = saved && VALID_STATUSES.includes(saved);
    return {
      ...m,
      status: valid ? saved : m.status,
    };
  });
}

export function extractMilestoneStatuses(
  milestones: LaunchMilestone[]
): Record<string, MilestoneStatus> {
  const map: Record<string, MilestoneStatus> = {};
  milestones.forEach((m) => {
    map[m.id] = m.status;
  });
  return map;
}

export function loadWorkspaceState(): PersistedWorkspaceState {
  const fallback = getDefaultWorkspaceState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
    const theme = VALID_THEMES.includes(parsed.theme as CorbelTheme)
      ? (parsed.theme as CorbelTheme)
      : fallback.theme;
    const palette = VALID_PALETTES.includes(parsed.palette as CorbelPalette)
      ? (parsed.palette as CorbelPalette)
      : fallback.palette;
    const apiBaseUrl =
      typeof parsed.apiBaseUrl === 'string' ? parsed.apiBaseUrl.trim().replace(/\/+$/, '') : '';
    const mergedStatuses = { ...fallback.milestoneStatuses };
    if (parsed.milestoneStatuses && typeof parsed.milestoneStatuses === 'object') {
      Object.entries(parsed.milestoneStatuses).forEach(([id, status]) => {
        if (id in mergedStatuses && VALID_STATUSES.includes(status as MilestoneStatus)) {
          mergedStatuses[id] = status as MilestoneStatus;
        }
      });
    }
    return {
      version: 1,
      theme,
      palette,
      apiBaseUrl,
      milestoneStatuses: mergedStatuses,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

export function saveWorkspaceState(state: Omit<PersistedWorkspaceState, 'version' | 'updatedAt'>): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedWorkspaceState = {
      version: 1,
      theme: state.theme,
      palette: state.palette,
      apiBaseUrl: state.apiBaseUrl.trim().replace(/\/+$/, ''),
      milestoneStatuses: state.milestoneStatuses,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode failures gracefully
  }
}

export function clearWorkspaceStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function parseImportedSnapshot(rawJson: string): {
  ok: true;
  data: PersistedWorkspaceState;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<PersistedWorkspaceState>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Snapshot must be a valid JSON object.' };
    }
    const base = getDefaultWorkspaceState();
    const theme = VALID_THEMES.includes(parsed.theme as CorbelTheme)
      ? (parsed.theme as CorbelTheme)
      : base.theme;
    const palette = VALID_PALETTES.includes(parsed.palette as CorbelPalette)
      ? (parsed.palette as CorbelPalette)
      : base.palette;
    const apiBaseUrl =
      typeof parsed.apiBaseUrl === 'string' ? parsed.apiBaseUrl.trim().replace(/\/+$/, '') : '';
    const milestoneStatuses = { ...base.milestoneStatuses };
    let matchedMilestones = 0;

    if (parsed.milestoneStatuses && typeof parsed.milestoneStatuses === 'object') {
      Object.entries(parsed.milestoneStatuses).forEach(([id, status]) => {
        if (id in milestoneStatuses && VALID_STATUSES.includes(status as MilestoneStatus)) {
          milestoneStatuses[id] = status as MilestoneStatus;
          matchedMilestones += 1;
        }
      });
    } else if (Array.isArray((parsed as { milestones?: unknown[] }).milestones)) {
      const arr = (parsed as { milestones: Array<{ id?: string; status?: string }> }).milestones;
      arr.forEach((entry) => {
        if (
          entry &&
          typeof entry.id === 'string' &&
          entry.id in milestoneStatuses &&
          VALID_STATUSES.includes(entry.status as MilestoneStatus)
        ) {
          milestoneStatuses[entry.id] = entry.status as MilestoneStatus;
          matchedMilestones += 1;
        }
      });
    }

    if (matchedMilestones === 0 && !parsed.theme && !parsed.palette && !parsed.apiBaseUrl) {
      return {
        ok: false,
        error: 'No recognized VulZero milestone statuses or settings found in JSON.',
      };
    }

    return {
      ok: true,
      data: {
        version: 1,
        theme,
        palette,
        apiBaseUrl,
        milestoneStatuses,
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Check syntax and try again.' };
  }
}

export async function fetchLiveBackendHealth(apiBaseUrl: string): Promise<LiveApiHealth> {
  const cleanBase = apiBaseUrl.trim().replace(/\/+$/, '');
  const endpoint = `${cleanBase}/api/health`;
  const checkedAt = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  try {
    const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      return {
        ok: false,
        checkedAt,
        endpoint,
        error: `HTTP ${res.status}`,
      };
    }
    const body = (await res.json()) as { status?: string; service?: string };
    return {
      ok: true,
      service: body.service ?? 'vulzero-core',
      status: body.status ?? 'ok',
      checkedAt,
      endpoint,
    };
  } catch (err) {
    return {
      ok: false,
      checkedAt,
      endpoint,
      error: err instanceof Error ? err.message : 'Network unreachable',
    };
  }
}
