import { Download, HardDrive, Upload } from 'lucide-react';
import type { PersistStatus } from '../db';
import { useI18n } from '../i18n';

interface BackupSettingsCardProps {
  persistStatus: PersistStatus;
  lastBackupAt: number | null;
  cardCount: number;
  onExportBackup: () => void;
  onImportBackup: () => void;
}

export function BackupSettingsCard({
  persistStatus,
  lastBackupAt,
  cardCount,
  onExportBackup,
  onImportBackup,
}: BackupSettingsCardProps) {
  const { lang, t } = useI18n();

  const formattedLastBackup = lastBackupAt
    ? new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'cs-CZ', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(lastBackupAt))
    : t.settings.lastBackupNever;

  const storageStatusText =
    persistStatus === 'granted'
      ? t.settings.storageGranted
      : persistStatus === 'denied'
        ? t.settings.storageDenied
        : t.settings.storageUnsupported;

  return (
    <section>
      <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {t.settings.dataSection}
      </h2>
      <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.08]">
          <button
            type="button"
            disabled={cardCount === 0}
            onClick={onExportBackup}
            className="flex min-h-13 w-full items-center gap-3 px-4 text-left text-[15px] font-medium text-[#007aff] transition active:bg-zinc-100 disabled:opacity-40 dark:text-[#0a84ff] dark:active:bg-white/5"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>{t.settings.exportBtn}</span>
          </button>

          <button
            type="button"
            onClick={onImportBackup}
            className="flex min-h-13 w-full items-center gap-3 px-4 text-left text-[15px] font-medium text-[#007aff] transition active:bg-zinc-100 dark:text-[#0a84ff] dark:active:bg-white/5"
          >
            <Upload className="h-4 w-4 shrink-0" />
            <span>{t.settings.importBtn}</span>
          </button>

          <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-[13px]">
            <span className="text-zinc-500 dark:text-zinc-400">{t.settings.lastBackup}</span>
            <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-200">
              {formattedLastBackup}
            </span>
          </div>

          <div className="flex items-start justify-between gap-4 px-4 py-3.5 text-[13px]">
            <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
              <HardDrive className="h-3.5 w-3.5 shrink-0" />
              {t.settings.storageStatus}
            </span>
            <span className="text-right font-medium text-zinc-900 dark:text-zinc-200">
              {storageStatusText}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
