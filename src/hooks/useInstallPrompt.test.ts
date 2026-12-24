import { afterEach, describe, expect, it, vi } from 'vitest';
import { isIosSafariNonStandalone } from './useInstallPrompt';

describe('isIosSafariNonStandalone', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns false in non-browser server/test environments', () => {
    expect(isIosSafariNonStandalone()).toBe(false);
  });

  it('detects Mobile Safari outside standalone mode and ignores standalone or CriOS', () => {
    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: false }),
    });
    vi.stubGlobal('navigator', {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      platform: 'iPhone',
      maxTouchPoints: 5,
      standalone: false,
    });
    expect(isIosSafariNonStandalone()).toBe(true);

    // Standalone PWA should return false
    vi.stubGlobal('navigator', {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      platform: 'iPhone',
      maxTouchPoints: 5,
      standalone: true,
    });
    expect(isIosSafariNonStandalone()).toBe(false);

    // Chrome on iOS (CriOS) should return false
    vi.stubGlobal('navigator', {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.0.0 Mobile/15E148 Safari/604.1',
      platform: 'iPhone',
      maxTouchPoints: 5,
      standalone: false,
    });
    expect(isIosSafariNonStandalone()).toBe(false);
  });
});
