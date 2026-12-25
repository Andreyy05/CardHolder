import { useCallback, useState } from 'react';
import { isHapticsEnabled, setHapticsEnabledStorage } from '../lib/haptics';

const AUTO_FULLSCREEN_KEY = 'karticky_auto_fullscreen';
const WAKE_LOCK_KEY = 'karticky_wake_lock';
const GRID_COLUMNS_KEY = 'karticky_grid_columns';

export type GridColumns = 1 | 2;

export interface AppPreferences {
  autoFullscreen: boolean;
  wakeLockEnabled: boolean;
  hapticsEnabled: boolean;
  gridColumns: GridColumns;
}

function readBool(key: string, defaultValue: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return raw === '1';
  } catch {
    return defaultValue;
  }
}

function writeBool(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? '1' : '0');
  } catch {}
}

function readGridColumns(): GridColumns {
  try {
    return localStorage.getItem(GRID_COLUMNS_KEY) === '1' ? 1 : 2;
  } catch {
    return 2;
  }
}

export function useAppPreferences() {
  const [autoFullscreen, setAutoFullscreenState] = useState(() =>
    readBool(AUTO_FULLSCREEN_KEY, false)
  );
  const [wakeLockEnabled, setWakeLockState] = useState(() =>
    readBool(WAKE_LOCK_KEY, true)
  );
  const [hapticsEnabled, setHapticsState] = useState(() => isHapticsEnabled());
  const [gridColumns, setGridColumnsState] = useState<GridColumns>(() =>
    readGridColumns()
  );

  const setAutoFullscreen = useCallback((next: boolean) => {
    writeBool(AUTO_FULLSCREEN_KEY, next);
    setAutoFullscreenState(next);
  }, []);

  const setWakeLockEnabled = useCallback((next: boolean) => {
    writeBool(WAKE_LOCK_KEY, next);
    setWakeLockState(next);
  }, []);

  const setHapticsEnabled = useCallback((next: boolean) => {
    setHapticsEnabledStorage(next);
    setHapticsState(next);
  }, []);

  const setGridColumns = useCallback((next: GridColumns) => {
    try {
      localStorage.setItem(GRID_COLUMNS_KEY, String(next));
    } catch {}
    setGridColumnsState(next);
  }, []);

  return {
    prefs: {
      autoFullscreen,
      wakeLockEnabled,
      hapticsEnabled,
      gridColumns,
    } satisfies AppPreferences,
    setAutoFullscreen,
    setWakeLockEnabled,
    setHapticsEnabled,
    setGridColumns,
  };
}
