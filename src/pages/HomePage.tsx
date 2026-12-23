import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowDownAZ, Clock, Plus, Search, X } from 'lucide-react';
import type { Card } from '../db';
import type { BackupReminderState } from '../lib/backup';
import { useI18n } from '../i18n';
import { BackupBanner } from '../components/BackupBanner';
import { CardTile } from '../components/CardTile';
import { SafariInstallBanner } from '../components/SafariInstallBanner';

type SortMode = 'recent' | 'alpha';

interface HomePageProps {
  cards: Card[];
  backupStatus: BackupReminderState;
  showSafariBanner: boolean;
  onDismissSafariBanner: () => void;
  onSelectCard: (card: Card) => void;
  onToggleFavorite: (id: string) => void;
  onAddCard: () => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
}

export function HomePage({
  cards,
  backupStatus,
  showSafariBanner,
  onDismissSafariBanner,
  onSelectCard,
  onToggleFavorite,
  onAddCard,
  onExportBackup,
  onImportBackup,
}: HomePageProps) {
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('recent');

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const card of cards) {
      if (card.tags) {
        for (const tag of card.tags) tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort((a, b) =>
      a.localeCompare(b, lang === 'en' ? 'en' : 'cs', { sensitivity: 'base' })
    );
  }, [cards, lang]);

  const activeTag = selectedTag && availableTags.includes(selectedTag) ? selectedTag : null;

  const { favoriteCards, otherCards, totalFiltered } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = cards.filter((c) => {
      if (activeTag && !(c.tags?.includes(activeTag) ?? false)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.number.toLowerCase().includes(q) ||
        (c.notes?.toLowerCase().includes(q) ?? false) ||
        (c.tags?.some((tag) => tag.toLowerCase().includes(q)) ?? false)
      );
    });

    const sorter = (a: Card, b: Card) => {
      if (sortMode === 'alpha') {
        return a.name.localeCompare(b.name, lang === 'en' ? 'en' : 'cs', {
          sensitivity: 'base',
        });
      }
      return b.lastUsedAt - a.lastUsedAt || b.createdAt - a.createdAt;
    };

    const favs = filtered.filter((c) => c.favorite).sort(sorter);
    const rest = filtered.filter((c) => !c.favorite).sort(sorter);
    return { favoriteCards: favs, otherCards: rest, totalFiltered: filtered.length };
  }, [cards, query, activeTag, sortMode, lang]);

  return (
    <div className="pt-safe mx-auto max-w-2xl px-4 pb-32">
      {/* iOS Large Title Header */}
      <header className="mb-5 flex items-end justify-between gap-3 pt-3">
        <div>
          <h1 className="text-[34px] leading-tight font-bold tracking-[-0.03em] text-black dark:text-white">
            {t.appName}
          </h1>
          <p className="mt-0.5 text-[15px] text-zinc-500 dark:text-zinc-400">
            {t.appSubtitle}
          </p>
        </div>
        {cards.length > 0 && (
          <span className="tabular-nums mb-1 rounded-full bg-black/[0.06] px-3 py-1 text-xs font-semibold text-zinc-600 dark:bg-white/[0.1] dark:text-zinc-300">
            {cards.length}
          </span>
        )}
      </header>

      {/* Contextual banners */}
      <div className="space-y-3">
        <SafariInstallBanner
          visible={showSafariBanner}
          onDismiss={onDismissSafariBanner}
        />
        <BackupBanner
          status={backupStatus}
          onExportNow={onExportBackup}
          onImportNow={onImportBackup}
        />
      </div>

      {/* Apple Wallet-inspired Empty State */}
      {cards.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-[28px] bg-white px-6 py-11 text-center shadow-[0_2px_16px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
          {/* Layered mini Apple Wallet pass stack */}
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
      ) : (
        <>
          {/* iOS Search Pill + Sort button */}
          <div className="mt-4 flex items-center gap-2">
            <search className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.home.searchPlaceholder}
                aria-label={t.home.searchPlaceholder}
                className="min-h-11 w-full rounded-full border-0 bg-black/[0.06] pr-9 pl-10 text-[15px] text-black outline-none transition placeholder:text-zinc-500 focus:bg-white focus:ring-2 focus:ring-[#007aff]/35 dark:bg-[#1c1c1e] dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-[#2c2c2e] dark:focus:ring-[#0a84ff]/40"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.home.clearSearch}
                  className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-black/5 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </search>

            <button
              type="button"
              onClick={() => setSortMode((m) => (m === 'recent' ? 'alpha' : 'recent'))}
              aria-label={sortMode === 'recent' ? t.home.sortRecent : t.home.sortAlpha}
              title={sortMode === 'recent' ? t.home.sortRecent : t.home.sortAlpha}
              className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-black/[0.06] px-3.5 text-xs font-semibold text-zinc-700 transition hover:bg-black/[0.1] dark:bg-[#1c1c1e] dark:text-zinc-200 dark:hover:bg-[#2c2c2e]"
            >
              {sortMode === 'recent' ? (
                <>
                  <Clock className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
                  <span className="hidden sm:inline">{t.home.sortRecent}</span>
                </>
              ) : (
                <>
                  <ArrowDownAZ className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
                  <span className="hidden sm:inline">{t.home.sortAlpha}</span>
                </>
              )}
            </button>
          </div>

          {/* Tag filter chips */}
          {availableTags.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                aria-pressed={activeTag === null}
                className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
                  activeTag === null
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'bg-white text-zinc-700 ring-1 ring-black/[0.06] hover:bg-zinc-50 dark:bg-[#1c1c1e] dark:text-zinc-300 dark:ring-white/[0.08] dark:hover:bg-[#2c2c2e]'
                }`}
              >
                {t.home.allTags}
              </button>
              {availableTags.map((tag) => {
                const isSelected = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(isSelected ? null : tag)}
                    aria-pressed={isSelected}
                    className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[#007aff] text-white dark:bg-[#0a84ff]'
                        : 'bg-white text-zinc-700 ring-1 ring-black/[0.06] hover:bg-zinc-50 dark:bg-[#1c1c1e] dark:text-zinc-300 dark:ring-white/[0.08] dark:hover:bg-[#2c2c2e]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}

          {totalFiltered === 0 ? (
            <p className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {t.home.noSearchResults}
            </p>
          ) : (
            <div className="mt-5 space-y-6">
              {favoriteCards.length > 0 && (
                <section aria-labelledby="favorites-heading">
                  <h2
                    id="favorites-heading"
                    className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                  >
                    {t.home.favorites}
                  </h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                      {favoriteCards.map((card) => (
                        <CardTile
                          key={card.id}
                          card={card}
                          onSelect={onSelectCard}
                          onToggleFavorite={onToggleFavorite}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </section>
              )}

              {otherCards.length > 0 && (
                <section aria-labelledby="all-cards-heading">
                  {favoriteCards.length > 0 && (
                    <h2
                      id="all-cards-heading"
                      className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                    >
                      {t.home.allCards}
                    </h2>
                  )}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                      {otherCards.map((card) => (
                        <CardTile
                          key={card.id}
                          card={card}
                          onSelect={onSelectCard}
                          onToggleFavorite={onToggleFavorite}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
