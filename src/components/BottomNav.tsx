import { motion } from 'framer-motion';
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

  const tabs: { id: ActiveTab; label: string; icon: typeof CreditCard }[] = [
    { id: 'home', label: t.nav.cards, icon: CreditCard },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-5"
      style={{ bottom: 'calc(0.85rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="flex items-center gap-3">
        {/* Floating iOS Liquid Glass Tab Pill */}
        <nav
          aria-label="Hlavní navigace"
          className="ios-glass pointer-events-auto flex items-center gap-1 rounded-full p-1.5 ring-1 ring-black/8 dark:ring-white/14"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-12 min-w-[106px] items-center justify-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-colors ${
                  active
                    ? 'text-[#007aff] dark:text-[#0a84ff]'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ios-floating-tab-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-black/[0.06] dark:bg-white/[0.12]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 h-[18px] w-[18px] stroke-[2.1]" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Detached circular iOS action button aligned with the floating pill */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onAddCard}
          aria-label={t.nav.addCard}
          className="ios-glass pointer-events-auto flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full text-[#007aff] ring-1 ring-black/8 transition hover:brightness-105 dark:text-[#0a84ff] dark:ring-white/14"
        >
          <Plus className="h-7 w-7 stroke-[2.4]" />
        </motion.button>
      </div>
    </div>
  );
}
