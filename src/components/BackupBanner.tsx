import { Download, ShieldAlert, Upload } from 'lucide-react';
import type { BackupReminderState } from '../lib/backup';
import { interpolate, useI18n } from '../i18n';

interface BackupBannerProps {
  status: BackupReminderState;
  onExportNow: () => void;
  onImportNow: () => void;
}

export function BackupBanner({ status, onExportNow, onImportNow }: BackupBannerProps) {
  const { t } = useI18n();

  if (status.kind === 'ok') return null;

  if (status.kind === 'restore_prompt') {
    return (
      <div className="rounded-2xl border border-blue-200 bg-blue-50/90 p-4 dark:border-blue-900/70 dark:bg-blue-950/40">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Upload className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-blue-950 dark:text-blue-100">
              {t.backup.restoreTitle}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-blue-900/80 dark:text-blue-200/80">
              {t.backup.restoreBody}
            </p>
            <button
              type="button"
              onClick={onImportNow}
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              <Upload className="h-3.5 w-3.5" />
              {t.backup.restoreNow}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const title =
    status.kind === 'overdue' ? t.backup.overdueTitle : t.backup.neverTitle;
  const body =
    status.kind === 'overdue'
      ? interpolate(t.backup.overdueBody, { days: status.daysSinceBackup ?? 30 })
      : t.backup.neverBody;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 dark:border-amber-900/60 dark:bg-amber-950/35">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
          <ShieldAlert className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-amber-950 dark:text-amber-100">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-900/80 dark:text-amber-200/80">
            {body}
          </p>
          <button
            type="button"
            onClick={onExportNow}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            {t.backup.backupNow}
          </button>
        </div>
      </div>
    </div>
  );
}
