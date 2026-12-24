import { BackupSettingsCard } from '../components/BackupSettingsCard';
import { LanguageSegmentedControl } from '../components/LanguageSegmentedControl';
import { PrivacyNotice } from '../components/PrivacyNotice';
import { ThemeSegmentedControl } from '../components/ThemeSegmentedControl';
import type { PersistStatus } from '../db';
import type { ThemePreference } from '../hooks/useTheme';
import { useI18n } from '../i18n';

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
  const { t } = useI18n();

  return (
    <div className="pt-safe mx-auto max-w-2xl px-4 pb-32">
      <header className="mb-6 pt-3">
        <h1 className="text-[34px] leading-tight font-bold tracking-[-0.03em] text-black dark:text-white">
          {t.settings.title}
        </h1>
      </header>

      <div className="space-y-6">
        <ThemeSegmentedControl theme={theme} onSetTheme={onSetTheme} />
        <LanguageSegmentedControl />
        <BackupSettingsCard
          persistStatus={persistStatus}
          lastBackupAt={lastBackupAt}
          cardCount={cardCount}
          onExportBackup={onExportBackup}
          onImportBackup={onImportBackup}
        />
        <PrivacyNotice />
      </div>
    </div>
  );
}
