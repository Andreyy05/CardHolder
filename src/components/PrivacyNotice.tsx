import { Lock } from 'lucide-react';
import { useI18n } from '../i18n';

export function PrivacyNotice() {
  const { t } = useI18n();

  return (
    <div className="flex items-start gap-2.5 px-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
      <p>{t.settings.privacyNote}</p>
    </div>
  );
}
