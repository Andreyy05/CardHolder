import { BackupSettingsCard } from '../components/BackupSettingsCard';
import { LanguageSegmentedControl } from '../components/LanguageSegmentedControl';
import { LocationSettingsCard } from '../components/LocationSettingsCard';
import { PrivacyNotice } from '../components/PrivacyNotice';
import { ThemeSegmentedControl } from '../components/ThemeSegmentedControl';
import type { PersistStatus } from '../db';
import type { LocationStatus } from '../hooks/useNearbyCards';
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
  locationEnabled: boolean;
  locationStatus: LocationStatus;
  savedPlacesCount: number;
  onSetLocationEnabled: (enabled: boolean) => void;
  onClearPlaces: () => void;
}

export function SettingsPage({
  theme,
  onSetTheme,
  persistStatus,
  lastBackupAt,
  cardCount,
  onExportBackup,
  onImportBackup,
  locationEnabled,
  locationStatus,
  savedPlacesCount,
  onSetLocationEnabled,
  onClearPlaces,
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
        <LocationSettingsCard
          enabled={locationEnabled}
          status={locationStatus}
          savedPlacesCount={savedPlacesCount}
          onSetEnabled={onSetLocationEnabled}
          onClearPlaces={onClearPlaces}
        />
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
