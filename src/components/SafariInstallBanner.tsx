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
    <div className="rounded-[22px] bg-white p-4 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] dark:bg-[#1c1c1e] dark:ring-white/[0.08]">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#007aff]/12 text-[#007aff] dark:bg-[#0a84ff]/20 dark:text-[#0a84ff]">
          <Share className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-black dark:text-white">
            {t.safariBanner.title}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {t.safariBanner.body}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.safariBanner.dismiss}
          className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-zinc-500 transition hover:bg-black/[0.1] dark:bg-white/[0.1] dark:text-zinc-300"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
