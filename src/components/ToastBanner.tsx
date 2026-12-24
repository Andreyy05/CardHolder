interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="ios-glass fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-semibold text-black ring-1 ring-black/8 dark:text-white dark:ring-white/16"
      style={{ top: 'max(1rem, env(safe-area-inset-top, 0px))' }}
    >
      {message}
    </div>
  );
}
