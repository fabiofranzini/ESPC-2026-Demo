import * as React from 'react';

/** Identifiers for the dashboard panels the user can show or hide. */
export const PANEL_IDS = [
  'agenda',
  'tasks',
  'mail',
  'news',
  'quickActions',
  'planMyDay'
] as const;

export type PanelId = (typeof PANEL_IDS)[number];

/**
 * User-adjustable settings for the My Day dashboard.
 *
 * In this demo these are **intentionally** persisted to `sessionStorage` so the
 * values survive re-renders and reloads within the current browser session but
 * are deliberately forgotten when the session ends — no server-side storage is
 * involved.
 */
export interface IMyDaySettings {
  /** When `true`, temperatures are shown primarily in Fahrenheit. */
  useFahrenheit: boolean;
  /** Preferred city (illustrative — not applied to the mock weather). */
  city: string;
  /** Preferred country (illustrative — not applied to the mock weather). */
  country: string;
  /** Panels currently shown in the full-screen dashboard. */
  visiblePanels: PanelId[];
}

export const DEFAULT_SETTINGS: IMyDaySettings = {
  useFahrenheit: false,
  city: 'Redmond',
  country: 'United States',
  visiblePanels: [...PANEL_IDS]
};

const STORAGE_KEY = 'myDay.settings';

const getSessionStorage = (): Storage | undefined => {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : undefined;
  } catch {
    // Access to sessionStorage can throw in sandboxed/embedded hosts.
    return undefined;
  }
};

/** Keeps only known panel ids, preserving canonical order. */
const sanitizePanels = (panels: unknown): PanelId[] => {
  if (!Array.isArray(panels)) {
    return [...DEFAULT_SETTINGS.visiblePanels];
  }
  return PANEL_IDS.filter((id) => panels.indexOf(id) !== -1);
};

/** Reads the settings from session storage, falling back to defaults. */
export const loadSettings = (key = STORAGE_KEY): IMyDaySettings => {
  const storage = getSessionStorage();
  if (!storage) {
    return { ...DEFAULT_SETTINGS };
  }

  try {
    const raw = storage.getItem(key);
    if (!raw) {
      return { ...DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(raw) as Partial<IMyDaySettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      visiblePanels: sanitizePanels(parsed.visiblePanels)
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

/** Persists the settings to session storage (best-effort). */
export const saveSettings = (settings: IMyDaySettings, key = STORAGE_KEY): void => {
  const storage = getSessionStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(key, JSON.stringify(settings));
  } catch {
    // Ignore quota / access errors — settings are non-critical in the demo.
  }
};

/**
 * Session-backed settings hook. Initializes from `sessionStorage`, and writes
 * every change back so it is shared across the fullscreen view for the current
 * session only.
 */
export const useMyDaySettings = (key = STORAGE_KEY): [
  IMyDaySettings,
  (patch: Partial<IMyDaySettings>) => void
] => {
  const [settings, setSettings] = React.useState(() => loadSettings(key));

  const updateSettings = React.useCallback((patch: Partial<IMyDaySettings>): void => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next, key);
      return next;
    });
  }, [key]);

  return [settings, updateSettings];
};
