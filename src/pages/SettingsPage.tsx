import { motion } from 'framer-motion';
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
      <header className="mb-6 pt-3">
        <h1 className="text-[34px] leading-tight font-bold tracking-[-0.03em] text-black dark:text-white">
          {t.settings.title}
        </h1>
      </header>

      <div className="space-y-6">
        {/* Appearance – iOS segmented control */}
        <section>
          <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {t.settings.appearance}
          </h2>
          <div className="rounded-[22px] bg-white p-3.5 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/[0.06] p-1 dark:bg-black/50">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSetTheme(opt.value)}
                    aria-pressed={active}
                    className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'text-black dark:text-white'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ios-theme-segment"
                        transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-xs dark:bg-[#2c2c2e]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Language – iOS segmented control */}
        <section>
          <h2 className="mb-2 flex items-center gap-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Globe className="h-3.5 w-3.5" />
            {t.settings.language}
          </h2>
          <div className="rounded-[22px] bg-white p-3.5 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/[0.06] p-1 dark:bg-black/50">
              {langOptions.map((opt) => {
                const active = lang === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLang(opt.value)}
                    aria-pressed={active}
                    className={`relative min-h-11 rounded-xl px-4 text-sm font-semibold transition-colors ${
                      active
                        ? 'text-black dark:text-white'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ios-lang-segment"
                        transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-xs dark:bg-[#2c2c2e]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Data & Backup – iOS Inset Grouped section */}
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

        {/* Privacy note */}
        <div className="flex items-start gap-2.5 px-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <p>{t.settings.privacyNote}</p>
        </div>
      </div>
    </div>
  );
}
