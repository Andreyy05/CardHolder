import { CreditCard, Plus, Settings } from 'lucide-react';
import { useI18n } from '../i18n';

export type ActiveTab = 'home' | 'settings';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onAddCard: () => void;
}

export function BottomNav({ activeTab, onSelectTab, onAddCard }: BottomNavProps) {
  const { t } = useI18n();

  return (
    <>
      {/* Floating "+" action button */}
      {activeTab === 'home' && (
        <div
          className="pointer-events-none fixed inset-x-0 z-30 mx-auto flex max-w-2xl justify-end px-5"
          style={{ bottom: 'calc(5.25rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <button
            type="button"
            onClick={onAddCard}
            aria-label={t.nav.addCard}
            className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-white shadow-xl ring-1 ring-black/10 transition active:scale-95 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-7 w-7 stroke-[2.25]" />
          </button>
        </div>
      )}

      {/* Bottom tab bar */}
      <nav
        aria-label="Hlavní navigace"
        className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/80 bg-white/90 pt-1.5 backdrop-blur-lg dark:border-zinc-800/80 dark:bg-zinc-950/90"
      >
        <div className="mx-auto grid max-w-md grid-cols-2 px-4">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl transition ${
              activeTab === 'home'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <CreditCard className="h-5 w-5" />
            <span className="text-[11px] font-semibold">{t.nav.cards}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl transition ${
              activeTab === 'settings'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Settings className="h-5 w-5" />
            <span className="text-[11px] font-semibold">{t.nav.settings}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
