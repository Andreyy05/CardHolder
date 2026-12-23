import { Share, X } from 'lucide-react';
import { useI18n } from '../i18n';

interface SafariInstallBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export function SafariInstallBanner({ visible, onDismiss }: SafariInstallBannerProps) {
  const { t } = useI18n();

  if (!visible) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
          <Share className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t.safariBanner.title}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.safariBanner.body}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.safariBanner.dismiss}
          className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
