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
      <div className="rounded-[22px] bg-white p-4 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] dark:bg-[#1c1c1e] dark:ring-white/[0.08]">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#007aff] text-white dark:bg-[#0a84ff]">
            <Upload className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-black dark:text-white">
              {t.backup.restoreTitle}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {t.backup.restoreBody}
            </p>
            <button
              type="button"
              onClick={onImportNow}
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-xs font-semibold text-white transition active:scale-[0.97] hover:bg-[#006be0] dark:bg-[#0a84ff]"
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
    <div className="rounded-[22px] bg-white p-4 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.05] dark:bg-[#1c1c1e] dark:ring-white/[0.08]">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <ShieldAlert className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-black dark:text-white">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {body}
          </p>
          <button
            type="button"
            onClick={onExportNow}
            className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-xs font-semibold text-white transition active:scale-[0.97] hover:bg-[#006be0] dark:bg-[#0a84ff]"
          >
            <Download className="h-3.5 w-3.5" />
            {t.backup.backupNow}
          </button>
        </div>
      </div>
    </div>
  );
}
