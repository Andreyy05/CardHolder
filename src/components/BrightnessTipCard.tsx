import { Sun } from 'lucide-react';
import { useI18n } from '../i18n';

interface BrightnessTipCardProps {
  wakeLocked: boolean;
}

export function BrightnessTipCard({ wakeLocked }: BrightnessTipCardProps) {
  const { t } = useI18n();

  return (
    <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-zinc-900 shadow-xs ring-1 ring-black/[0.05] dark:bg-[#1c1c1e] dark:text-zinc-100 dark:ring-white/[0.08]">
      <Sun className="h-5 w-5 shrink-0 text-amber-500" />
      <div className="min-w-0 flex-1 text-xs leading-snug">
        <p className="font-semibold">{t.detail.brightnessTip}</p>
        {wakeLocked && (
          <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
            {t.detail.wakeLockActive}
          </p>
        )}
      </div>
    </div>
  );
}
