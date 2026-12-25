const HAPTICS_STORAGE_KEY = 'karticky_haptics';

export function isHapticsEnabled(): boolean {
  try {
    return localStorage.getItem(HAPTICS_STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setHapticsEnabledStorage(enabled: boolean): void {
  try {
    localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? '1' : '0');
  } catch {}
}

export function triggerHaptic(pattern: number | number[] = 12): void {
  if (!isHapticsEnabled()) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore on platforms without Vibration API (e.g. iOS Safari)
  }
}
