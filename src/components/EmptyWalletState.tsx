import { Plus } from 'lucide-react';
import { useI18n } from '../i18n';

interface EmptyWalletStateProps {
  onAddCard: () => void;
}

export function EmptyWalletState({ onAddCard }: EmptyWalletStateProps) {
  const { t } = useI18n();

  return (
    <div className="mt-8 flex flex-col items-center rounded-[28px] bg-white px-6 py-11 text-center shadow-[0_2px_16px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
      <div className="relative mb-7 h-28 w-44" aria-hidden="true">
        <div className="absolute inset-x-4 top-0 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-md" />
        <div className="absolute inset-x-2 top-3.5 h-20 rounded-2xl bg-gradient-to-br from-[#007aff] to-indigo-600 shadow-lg" />
        <div className="absolute inset-x-0 top-7 flex h-21 flex-col justify-between rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 p-3.5 shadow-xl ring-1 ring-white/15 dark:from-zinc-100 dark:to-zinc-200 dark:ring-black/10">
          <div className="flex items-center justify-between">
            <span className="h-2.5 w-10 rounded-full bg-white/30 dark:bg-black/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/40 dark:bg-black/25" />
          </div>
          <div className="flex items-end gap-1 opacity-75">
            <span className="h-5 w-1 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-0.5 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-1.5 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-0.5 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-1 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-1.5 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-0.5 rounded-[1px] bg-white dark:bg-zinc-900" />
            <span className="h-5 w-1 rounded-[1px] bg-white dark:bg-zinc-900" />
          </div>
        </div>
      </div>

      <h2 className="text-[20px] font-semibold tracking-tight text-black dark:text-white">
        {t.home.emptyTitle}
      </h2>
      <p className="mt-2 max-w-[270px] text-[14px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        {t.home.emptyDescription}
      </p>
      <button
        type="button"
        onClick={onAddCard}
        className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#007aff] px-7 text-[15px] font-semibold text-white shadow-sm transition active:scale-[0.97] hover:bg-[#006be0] dark:bg-[#0a84ff] dark:hover:bg-[#2190ff]"
      >
        <Plus className="h-5 w-5 stroke-[2.3]" />
        {t.home.emptyAction}
      </button>
    </div>
  );
}
