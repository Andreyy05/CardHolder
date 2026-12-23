import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowDownAZ, Clock, Plus, Search, Wallet, X } from 'lucide-react';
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
    <div className="pt-safe mx-auto max-w-2xl px-4 pb-36">
      {/* Header */}
      <header className="mb-5 flex items-end justify-between gap-3 pt-2">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {t.appName}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.appSubtitle}</p>
        </div>
        {cards.length > 0 && (
          <span className="tabular-nums rounded-full bg-zinc-200/75 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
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

      {/* Empty state */}
      {cards.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-[28px] border border-dashed border-zinc-300 bg-white/80 px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-zinc-900 text-white shadow-md dark:bg-zinc-100 dark:text-zinc-950">
            <Wallet className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t.home.emptyTitle}
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            {t.home.emptyDescription}
          </p>
          <button
            type="button"
            onClick={onAddCard}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-98"
          >
            <Plus className="h-5 w-5" />
            {t.home.emptyAction}
          </button>
        </div>
      ) : (
        <>
          {/* Search + Sort bar */}
          <div className="mt-4 flex items-center gap-2">
            <search className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.home.searchPlaceholder}
                aria-label={t.home.searchPlaceholder}
                className="min-h-11 w-full rounded-2xl border border-zinc-200/90 bg-white pr-9 pl-10 text-base text-zinc-900 shadow-2xs outline-none transition placeholder:text-zinc-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.home.clearSearch}
                  className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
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
              className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl border border-zinc-200/90 bg-white px-3.5 text-xs font-semibold text-zinc-700 shadow-2xs transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {sortMode === 'recent' ? (
                <>
                  <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span className="hidden sm:inline">{t.home.sortRecent}</span>
                </>
              ) : (
                <>
                  <ArrowDownAZ className="h-4 w-4 text-blue-600 dark:text-blue-400" />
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
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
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
                        ? 'bg-blue-600 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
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
                    className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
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
                      className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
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
