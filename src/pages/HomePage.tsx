import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownAZ,
  Clock,
  Flame,
  Layers,
  LayoutGrid,
  Pencil,
  Plus,
  QrCode,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { Card } from '../db';
import type { BackupReminderState } from '../lib/backup';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import { triggerHaptic } from '../lib/haptics';
import { interpolate, useI18n } from '../i18n';
import { BackupBanner } from '../components/BackupBanner';
import { CardTile } from '../components/CardTile';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SafariInstallBanner } from '../components/SafariInstallBanner';
import { ShareCardModal } from '../components/ShareCardModal';

type SortMode = 'recent' | 'frequent' | 'alpha';
type ViewMode = 'grid' | 'stack';

const VIEW_MODE_KEY = 'karticky_view_mode';

function readInitialViewMode(): ViewMode {
  try {
    return localStorage.getItem(VIEW_MODE_KEY) === 'stack' ? 'stack' : 'grid';
  } catch {
    return 'grid';
  }
}

interface HomePageProps {
  cards: Card[] | undefined;
  backupStatus: BackupReminderState;
  showSafariBanner: boolean;
  onDismissSafariBanner: () => void;
  onSelectCard: (card: Card) => void;
  onEditCard: (card: Card) => void;
  onDeleteCard: (id: string) => Promise<void>;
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
  onEditCard,
  onDeleteCard,
  onToggleFavorite,
  onAddCard,
  onExportBackup,
  onImportBackup,
}: HomePageProps) {
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>(() => readInitialViewMode());
  const [contextCard, setContextCard] = useState<Card | null>(null);
  const [shareCard, setShareCard] = useState<Card | null>(null);
  const [deleteTargetCard, setDeleteTargetCard] = useState<Card | null>(null);

  const loadedCards = cards ?? [];
  const isLoading = cards === undefined;

  const toggleViewMode = () => {
    triggerHaptic(8);
    setViewMode((prev) => {
      const next: ViewMode = prev === 'grid' ? 'stack' : 'grid';
      try {
        localStorage.setItem(VIEW_MODE_KEY, next);
      } catch {}
      return next;
    });
  };

  const cycleSortMode = () => {
    triggerHaptic(8);
    setSortMode((m) => (m === 'recent' ? 'frequent' : m === 'frequent' ? 'alpha' : 'recent'));
  };

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const card of loadedCards) {
      if (card.tags) {
        for (const tag of card.tags) tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort((a, b) =>
      a.localeCompare(b, lang === 'en' ? 'en' : 'cs', { sensitivity: 'base' })
    );
  }, [loadedCards, lang]);

  const activeTag = selectedTag && availableTags.includes(selectedTag) ? selectedTag : null;

  const { favoriteCards, otherCards, totalFiltered } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = loadedCards.filter((c) => {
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
      if (sortMode === 'frequent') {
        const diff = (b.usageCount ?? 0) - (a.usageCount ?? 0);
        if (diff !== 0) return diff;
      }
      return b.lastUsedAt - a.lastUsedAt || b.createdAt - a.createdAt;
    };

    const favs = filtered.filter((c) => c.favorite).sort(sorter);
    const rest = filtered.filter((c) => !c.favorite).sort(sorter);
    return { favoriteCards: favs, otherCards: rest, totalFiltered: filtered.length };
  }, [loadedCards, query, activeTag, sortMode, lang]);

  const sortLabel =
    sortMode === 'recent'
      ? t.home.sortRecent
      : sortMode === 'frequent'
        ? t.home.sortFrequent
        : t.home.sortAlpha;

  const renderCardList = (list: Card[]) => {
    if (viewMode === 'stack') {
      return (
        <div className="mx-auto flex max-w-md flex-col pt-1">
          <AnimatePresence mode="popLayout">
            {list.map((card, index) => (
              <CardTile
                key={card.id}
                card={card}
                layoutMode="stack"
                stackIndex={index}
                onSelect={onSelectCard}
                onToggleFavorite={onToggleFavorite}
                onLongPress={setContextCard}
              />
            ))}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              layoutMode="grid"
              onSelect={onSelectCard}
              onToggleFavorite={onToggleFavorite}
              onLongPress={setContextCard}
            />
          ))}
        </AnimatePresence>
      </div>
    );
  };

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
        {loadedCards.length > 0 && (
          <span className="tabular-nums mb-1 rounded-full bg-black/[0.06] px-3 py-1 text-xs font-semibold text-zinc-600 dark:bg-white/[0.1] dark:text-zinc-300">
            {loadedCards.length}
          </span>
        )}
      </header>

      {/* Contextual banners (suppress while IndexedDB performs initial <15ms read) */}
      {!isLoading && (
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
      )}

      {isLoading ? null : loadedCards.length === 0 ? (
        /* Apple Wallet-inspired Empty State */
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
      ) : (
        <>
          {/* iOS Search Pill + View toggle + Sort button */}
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
              onClick={toggleViewMode}
              aria-label={viewMode === 'grid' ? t.home.viewStack : t.home.viewGrid}
              title={viewMode === 'grid' ? t.home.viewStack : t.home.viewGrid}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#007aff] transition hover:bg-black/[0.1] dark:bg-[#1c1c1e] dark:text-[#0a84ff] dark:hover:bg-[#2c2c2e]"
            >
              {viewMode === 'grid' ? (
                <Layers className="h-4 w-4" />
              ) : (
                <LayoutGrid className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={cycleSortMode}
              aria-label={sortLabel}
              title={sortLabel}
              className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-black/[0.06] px-3.5 text-xs font-semibold text-zinc-700 transition hover:bg-black/[0.1] dark:bg-[#1c1c1e] dark:text-zinc-200 dark:hover:bg-[#2c2c2e]"
            >
              {sortMode === 'recent' ? (
                <Clock className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
              ) : sortMode === 'frequent' ? (
                <Flame className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
              ) : (
                <ArrowDownAZ className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
              )}
              <span className="hidden sm:inline">{sortLabel}</span>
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
                  {renderCardList(favoriteCards)}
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
                  {renderCardList(otherCards)}
                </section>
              )}
            </div>
          )}
        </>
      )}

      {/* iOS Long-Press Context Menu */}
      <AnimatePresence>
        {contextCard && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setContextCard(null)}
              className="fixed inset-0 bg-black/55 backdrop-blur-md"
              aria-hidden="true"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={contextCard.name}
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              className="relative z-10 w-full max-w-[270px] space-y-3"
            >
              {/* Popped card preview */}
              <div
                onClick={() => {
                  const target = contextCard;
                  setContextCard(null);
                  onSelectCard(target);
                }}
                style={{
                  backgroundColor: contextCard.color,
                  color: getContrastingTextColor(contextCard.color),
                }}
                className="flex cursor-pointer items-center gap-3 rounded-[22px] p-4 shadow-2xl ring-1 ring-white/20"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-sm font-bold">
                  {getCardInitials(contextCard.name)}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-base font-bold">{contextCard.name}</div>
                  {contextCard.tags?.[0] && (
                    <div className="truncate text-xs opacity-80">{contextCard.tags[0]}</div>
                  )}
                </div>
              </div>

              {/* Frosted iOS menu list */}
              <div className="ios-glass overflow-hidden rounded-[20px] divide-y divide-black/10 ring-1 ring-black/8 dark:divide-white/12 dark:ring-white/14">
                <button
                  type="button"
                  onClick={() => {
                    onToggleFavorite(contextCard.id);
                    setContextCard(null);
                  }}
                  className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-black transition active:bg-black/5 dark:text-white dark:active:bg-white/10"
                >
                  <span>
                    {contextCard.favorite ? t.detail.favoriteRemove : t.detail.favoriteAdd}
                  </span>
                  <Star
                    className={`h-4 w-4 ${
                      contextCard.favorite ? 'fill-amber-400 text-amber-400' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = contextCard;
                    setContextCard(null);
                    setShareCard(target);
                  }}
                  className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-black transition active:bg-black/5 dark:text-white dark:active:bg-white/10"
                >
                  <span>{t.detail.shareTitle}</span>
                  <QrCode className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = contextCard;
                    setContextCard(null);
                    onEditCard(target);
                  }}
                  className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-black transition active:bg-black/5 dark:text-white dark:active:bg-white/10"
                >
                  <span>{t.detail.edit}</span>
                  <Pencil className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = contextCard;
                    setContextCard(null);
                    setDeleteTargetCard(target);
                  }}
                  className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-[#ff3b30] transition active:bg-black/5 dark:text-[#ff453a] dark:active:bg-white/10"
                >
                  <span>{t.detail.delete}</span>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ShareCardModal card={shareCard} onClose={() => setShareCard(null)} />

      <ConfirmDialog
        open={Boolean(deleteTargetCard)}
        title={t.detail.deleteConfirmTitle}
        body={
          deleteTargetCard
            ? interpolate(t.detail.deleteConfirmBody, { name: deleteTargetCard.name })
            : ''
        }
        cancelLabel={t.detail.cancel}
        confirmLabel={t.detail.confirmDelete}
        destructive
        onCancel={() => setDeleteTargetCard(null)}
        onConfirm={async () => {
          if (!deleteTargetCard) return;
          const id = deleteTargetCard.id;
          setDeleteTargetCard(null);
          await onDeleteCard(id);
        }}
      />
    </div>
  );
}
