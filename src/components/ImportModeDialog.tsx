import { interpolate, useI18n } from '../i18n';

interface ImportModeDialogProps {
  count: number | null;
  onSelectMode: (mode: 'merge' | 'replace') => void;
  onCancel: () => void;
}

export function ImportModeDialog({
  count,
  onSelectMode,
  onCancel,
}: ImportModeDialogProps) {
  const { t } = useI18n();

  if (count === null) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-mode-title"
        className="w-full max-w-sm rounded-[28px] bg-white p-6 shadow-2xl ring-1 ring-black/8 dark:bg-[#1c1c1e] dark:ring-white/12"
      >
        <h2 id="import-mode-title" className="text-lg font-semibold">
          {t.backup.importModeTitle}
        </h2>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          {interpolate(t.backup.importModeBody, { count })}
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onSelectMode('merge')}
            className="min-h-12 w-full rounded-full bg-[#007aff] px-4 text-sm font-semibold text-white transition hover:bg-[#006be0] dark:bg-[#0a84ff]"
          >
            {t.backup.importMerge}
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('replace')}
            className="min-h-12 w-full rounded-full bg-red-500/12 px-4 text-sm font-semibold text-[#ff3b30] transition hover:bg-red-500/20 dark:text-[#ff453a]"
          >
            {t.backup.importReplace}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 w-full rounded-full px-4 text-sm font-semibold text-zinc-500 transition hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/10"
          >
            {t.detail.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
