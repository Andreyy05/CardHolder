import { useCallback, useState } from 'react';
import { triggerHaptic } from '../lib/haptics';
import type { ViewMode } from '../types/card';

const VIEW_MODE_KEY = 'karticky_view_mode';

function readInitialViewMode(): ViewMode {
  try {
    return localStorage.getItem(VIEW_MODE_KEY) === 'stack' ? 'stack' : 'grid';
  } catch {
    return 'grid';
  }
}

export function useViewMode() {
  const [viewMode, setViewMode] = useState<ViewMode>(() => readInitialViewMode());

  const toggleViewMode = useCallback(() => {
    triggerHaptic(8);
    setViewMode((prev) => {
      const next: ViewMode = prev === 'grid' ? 'stack' : 'grid';
      try {
        localStorage.setItem(VIEW_MODE_KEY, next);
      } catch {}
      return next;
    });
  }, []);

  return { viewMode, toggleViewMode };
}
