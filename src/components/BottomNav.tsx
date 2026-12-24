import { useRef } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Plus, Settings } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';
import { useI18n } from '../i18n';

export type ActiveTab = 'home' | 'settings';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onAddCard: () => void;
  onQuickScanCard: () => void;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  onAddCard,
  onQuickScanCard,
}: BottomNavProps) {
  const { t } = useI18n();
  const holdTimerRef = useRef<number | null>(null);
  const didLongPressRef = useRef(false);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const renderTab = (id: ActiveTab, label: string, Icon: typeof CreditCard) => {
    const active = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => {
          triggerHaptic(8);
          onSelectTab(id);
        }}
        aria-current={active ? 'page' : undefined}
        className={`relative flex h-12 min-w-[104px] items-center justify-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-colors ${
          active
            ? 'text-[#007aff] dark:text-[#0a84ff]'
            : 'text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white'
        }`}
      >
        {active && (
          <motion.span
            layoutId="ios-island-active-tab"
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            className="absolute inset-0 rounded-full bg-black/[0.07] dark:bg-white/[0.14]"
            aria-hidden="true"
          />
        )}
        <Icon className="relative z-10 h-[18px] w-[18px] stroke-[2.15]" />
        <span className="relative z-10">{label}</span>
      </button>
    );
  };

  return (
    <>
      {/* Subtle bottom fade so cards scrolling under the floating island dissolve softly */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-18 bg-gradient-to-t from-[#f2f2f7] via-[#f2f2f7]/60 to-transparent dark:from-black dark:via-black/65"
      />

      {/* Unified Floating Island */}
      <div
        className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-4"
        style={{ bottom: 'max(0.6rem, calc(env(safe-area-inset-bottom, 0px) - 10px))' }}
      >
        <nav
          aria-label="Hlavní navigace"
          className="ios-glass pointer-events-auto flex items-center gap-1.5 rounded-full border border-black/[0.08] p-1.5 dark:border-white/[0.18]"
        >
          {renderTab('home', t.nav.cards, CreditCard)}

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={() => {
              didLongPressRef.current = false;
              clearHoldTimer();
              holdTimerRef.current = window.setTimeout(() => {
                didLongPressRef.current = true;
                triggerHaptic([14, 24, 14]);
                onQuickScanCard();
              }, 420);
            }}
            onPointerUp={clearHoldTimer}
            onPointerCancel={clearHoldTimer}
            onPointerLeave={clearHoldTimer}
            onClick={() => {
              if (didLongPressRef.current) {
                didLongPressRef.current = false;
                return;
              }
              triggerHaptic(10);
              onAddCard();
            }}
            aria-label={t.nav.addCard}
            title={t.nav.addCard}
            className="mx-0.5 flex h-12 w-12 shrink-0 select-none items-center justify-center rounded-full bg-[#007aff] text-white shadow-[0_4px_14px_rgba(0,122,255,0.42)] transition hover:bg-[#006be0] dark:bg-[#0a84ff] dark:shadow-[0_4px_16px_rgba(10,132,255,0.45)] dark:hover:bg-[#2190ff]"
          >
            <Plus className="h-6 w-6 stroke-[2.5]" />
          </motion.button>

          {renderTab('settings', t.nav.settings, Settings)}
        </nav>
      </div>
    </>
  );
}
