import { useCallback, useEffect, useState } from 'react';

const DISMISSED_KEY = 'karticky_safari_install_dismissed';

interface SafariNavigator extends Navigator {
  standalone?: boolean;
}

export function isIosSafariNonStandalone(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const nav = navigator as SafariNavigator;
  const ua = nav.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  if (!isIos) return false;

  const isStandalone =
    nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  if (isStandalone) return false;

  // Exclude Chrome/Firefox/Edge on iOS where Safari share->Add to Home Screen differs slightly
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return !isOtherIosBrowser;
}

export function useInstallPrompt() {
  const [showSafariBanner, setShowSafariBanner] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(DISMISSED_KEY) === '1';
      if (!dismissed && isIosSafariNonStandalone()) {
        setShowSafariBanner(true);
      }
    } catch {
      if (isIosSafariNonStandalone()) setShowSafariBanner(true);
    }
  }, []);

  const dismissSafariBanner = useCallback(() => {
    setShowSafariBanner(false);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {}
  }, []);

  return { showSafariBanner, dismissSafariBanner };
}
