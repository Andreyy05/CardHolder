import { Download, Globe, HardDrive, Lock, Monitor, Moon, Sun, Upload } from 'lucide-react';
import type { PersistStatus } from '../db';
import type { ThemePreference } from '../hooks/useTheme';
import { useI18n, type Language } from '../i18n';

interface SettingsPageProps {
  theme: ThemePreference;
  onSetTheme: (theme: ThemePreference) => void;
  persistStatus: PersistStatus;
  lastBackupAt: number | null;
  cardCount: number;
  onExportBackup: () => void;
  onImportBackup: () => void;
}

export function SettingsPage({
  theme,
  onSetTheme,
  persistStatus,
  lastBackupAt,
  cardCount,
  onExportBackup,
  onImportBackup,
}: SettingsPageProps) {
  const { lang, setLang, t } = useI18n();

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

  const themeOptions: { value: ThemePreference; label: string; icon: typeof Monitor }[] = [
    { value: 'system', label: t.settings.themeSystem, icon: Monitor },
    { value: 'light', label: t.settings.themeLight, icon: Sun },
    { value: 'dark', label: t.settings.themeDark, icon: Moon },
  ];

  const langOptions: { value: Language; label: string }[] = [
    { value: 'cs', label: t.settings.langCs },
    { value: 'en', label: t.settings.langEn },
  ];

  return (
    <div className="pt-safe mx-auto max-w-2xl px-4 pb-32">
      <header className="mb-6 pt-2">
        <h1 className="text-[28px] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          {t.settings.title}
        </h1>
      </header>

      <div className="space-y-5">
        {/* Appearance */}
        <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t.settings.appearance}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const active = theme === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSetTheme(opt.value)}
                  aria-pressed={active}
                  className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Language */}
        <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 flex items-center gap-2">
            <Globe className="h-4 w-4 text-zinc-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.settings.language}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {langOptions.map((opt) => {
              const active = lang === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLang(opt.value)}
                  aria-pressed={active}
                  className={`min-h-12 rounded-2xl border px-4 text-sm font-semibold transition ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Data & Backup */}
        <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t.settings.dataSection}
          </h2>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={cardCount === 0}
              onClick={onExportBackup}
              className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-45 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Download className="h-4 w-4" />
              {t.settings.exportBtn}
            </button>

            <button
              type="button"
              onClick={onImportBackup}
              className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <Upload className="h-4 w-4" />
              {t.settings.importBtn}
            </button>
          </div>

          <dl className="mt-4 divide-y divide-zinc-100 rounded-2xl bg-zinc-50 px-4 text-xs dark:divide-zinc-800 dark:bg-zinc-950/60">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-medium text-zinc-500 dark:text-zinc-400">
                {t.settings.lastBackup}
              </dt>
              <dd className="tabular-nums font-semibold text-zinc-800 dark:text-zinc-200">
                {formattedLastBackup}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="flex items-center gap-1.5 font-medium text-zinc-500 dark:text-zinc-400">
                <HardDrive className="h-3.5 w-3.5 shrink-0" />
                {t.settings.storageStatus}
              </dt>
              <dd className="text-right font-semibold text-zinc-800 dark:text-zinc-200">
                {storageStatusText}
              </dd>
            </div>
          </dl>
        </section>

        {/* Privacy note */}
        <div className="flex items-start gap-3 rounded-2xl px-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
          <p>{t.settings.privacyNote}</p>
        </div>
      </div>
    </div>
  );
}
