import { afterEach, describe, expect, it, vi } from 'vitest';
import { triggerHaptic } from './haptics';

describe('triggerHaptic', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('safely no-ops when navigator.vibrate is unavailable', () => {
    vi.stubGlobal('navigator', {});
    expect(() => triggerHaptic()).not.toThrow();
  });

  it('invokes navigator.vibrate when supported and enabled', () => {
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });

    triggerHaptic(18);
    expect(vibrate).toHaveBeenCalledWith(18);

    triggerHaptic([10, 20]);
    expect(vibrate).toHaveBeenCalledWith([10, 20]);
  });

  it('skips vibration when disabled in localStorage', () => {
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => (key === 'karticky_haptics' ? '0' : null),
    });

    triggerHaptic(15);
    expect(vibrate).not.toHaveBeenCalled();
  });
});
