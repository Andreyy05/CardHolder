import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  Copy,
  Pencil,
  QrCode,
  Star,
  Sun,
  Trash2,
} from 'lucide-react';
import type { Card } from '../db';
import { BARCODE_FORMATS, formatCardNumberDisplay } from '../lib/barcode';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import { useWakeLock } from '../hooks/useWakeLock';
import { interpolate, useI18n } from '../i18n';
import { BarcodeCanvas } from '../components/BarcodeCanvas';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ShareCardModal } from '../components/ShareCardModal';

type DetailViewTab = 'code' | 'front' | 'back';

interface CardDetailPageProps {
  card: Card;
  onBack: () => void;
  onEdit: (card: Card) => void;
  onDelete: (id: string) => Promise<void>;
  onToggleFavorite: (id: string) => void;
  onMarkUsed: (id: string) => void;
}

export function CardDetailPage({
  card,
  onBack,
  onEdit,
  onDelete,
  onToggleFavorite,
  onMarkUsed,
}: CardDetailPageProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [frontUrl, setFrontUrl] = useState<string | null>(null);
  const [backUrl, setBackUrl] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<DetailViewTab>(() => {
    if (card.format === 'none' && card.frontImage) return 'front';
    if (card.format === 'none' && card.backImage) return 'back';
    return 'code';
  });

  const wakeLocked = useWakeLock(true);

  useEffect(() => {
    onMarkUsed(card.id);
  }, [card.id, onMarkUsed]);

  useEffect(() => {
    if (!card.frontImage) {
      setFrontUrl(null);
      return;
    }
    const url = URL.createObjectURL(card.frontImage);
    setFrontUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [card.frontImage]);

  useEffect(() => {
    if (!card.backImage) {
      setBackUrl(null);
      return;
    }
    const url = URL.createObjectURL(card.backImage);
    setBackUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [card.backImage]);

  useEffect(() => {
    if (activeView === 'front' && !card.frontImage) setActiveView('code');
    if (activeView === 'back' && !card.backImage) setActiveView('code');
  }, [activeView, card.frontImage, card.backImage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmDeleteOpen && !shareOpen) {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, confirmDeleteOpen, shareOpen]);

  const textColor = getContrastingTextColor(card.color);
  const isLightText = textColor === '#ffffff';
  const formatLabel =
    BARCODE_FORMATS.find((f) => f.id === card.format)?.label ?? card.format.toUpperCase();

  const hasAnyPhoto = Boolean(frontUrl || backUrl);
  const availableTabs: { id: DetailViewTab; label: string }[] = [];
  if (card.format !== 'none' || card.number) {
    availableTabs.push({ id: 'code', label: t.detail.tabCode });
  }
  if (frontUrl) availableTabs.push({ id: 'front', label: t.detail.tabFront });
  if (backUrl) availableTabs.push({ id: 'back', label: t.detail.tabBack });

  const handleCopy = async () => {
    if (!card.number) return;
    try {
      await navigator.clipboard.writeText(card.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const area = document.createElement('textarea');
      area.value = card.number;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-[#f5f4f0] dark:bg-zinc-950"
    >
      {/* Top actions bar */}
      <header className="pt-safe mx-auto flex w-full max-w-lg items-center justify-between gap-2 px-4 pb-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white/90 pr-4 pl-2.5 text-sm font-semibold text-zinc-900 shadow-xs ring-1 ring-zinc-200/80 transition hover:bg-white dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800 dark:hover:bg-zinc-800"
        >
          <ChevronLeft className="h-5 w-5" />
          {t.detail.back}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            aria-label={t.detail.share}
            title={t.detail.share}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-xs ring-1 ring-zinc-200/80 transition hover:bg-white dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:bg-zinc-800"
          >
            <QrCode className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(card.id)}
            aria-label={card.favorite ? t.detail.favoriteRemove : t.detail.favoriteAdd}
            aria-pressed={card.favorite}
            className={`flex h-11 w-11 items-center justify-center rounded-full shadow-xs ring-1 transition ${
              card.favorite
                ? 'bg-amber-400/20 text-amber-500 ring-amber-400/40'
                : 'bg-white/90 text-zinc-600 ring-zinc-200/80 hover:bg-white dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800'
            }`}
          >
            <Star className={`h-5 w-5 ${card.favorite ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onEdit(card)}
            aria-label={t.detail.edit}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-xs ring-1 ring-zinc-200/80 transition hover:bg-white dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:bg-zinc-800"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            aria-label={t.detail.delete}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-xs ring-1 ring-zinc-200/80 transition hover:bg-red-50 dark:bg-zinc-900 dark:text-red-400 dark:ring-zinc-800 dark:hover:bg-red-950/50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Wallet Pass */}
      <main className="pb-safe mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-4">
        <article className="overflow-hidden rounded-[28px] bg-white shadow-xl ring-1 ring-black/8 dark:bg-zinc-900 dark:ring-white/10">
          {/* Colored pass header */}
          <div
            style={{
              backgroundColor: card.color,
              color: textColor,
              backgroundImage: isLightText
                ? 'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.15) 100%)'
                : 'linear-gradient(145deg, rgba(255,255,255,0.25) 0%, rgba(0,0,0,0.06) 100%)',
            }}
            className="px-5 py-5"
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold ${
                  isLightText ? 'bg-white/20 text-white' : 'bg-black/10 text-zinc-900'
                }`}
              >
                {getCardInitials(card.name)}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-xl font-bold tracking-tight">{card.name}</h1>
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isLightText ? 'text-white/75' : 'text-zinc-900/65'
                  }`}
                >
                  {formatLabel}
                </p>
              </div>
            </div>

            {card.tags && card.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isLightText
                        ? 'bg-white/18 text-white'
                        : 'bg-black/10 text-zinc-900'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* View tabs if photos exist */}
          {hasAnyPhoto && availableTabs.length > 1 && (
            <div className="border-b border-zinc-100 bg-zinc-50 px-5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div
                role="tablist"
                className="grid gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-zinc-800"
                style={{ gridTemplateColumns: `repeat(${availableTabs.length}, minmax(0, 1fr))` }}
              >
                {availableTabs.map((tab) => {
                  const selected = activeView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setActiveView(tab.id)}
                      className={`min-h-9 rounded-lg text-xs font-semibold transition ${
                        selected
                          ? 'bg-white text-zinc-900 shadow-2xs dark:bg-zinc-950 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pass content area */}
          <div className="bg-white px-5 pt-6 pb-6 text-zinc-950">
            {activeView === 'front' && frontUrl ? (
              <img
                src={frontUrl}
                alt={`${card.name} – ${t.detail.tabFront}`}
                className="max-h-80 w-full rounded-2xl object-contain ring-1 ring-zinc-200"
              />
            ) : activeView === 'back' && backUrl ? (
              <img
                src={backUrl}
                alt={`${card.name} – ${t.detail.tabBack}`}
                className="max-h-80 w-full rounded-2xl object-contain ring-1 ring-zinc-200"
              />
            ) : (
              <>
                {card.format !== 'none' ? (
                  <BarcodeCanvas
                    value={card.number}
                    format={card.format}
                    errorLabel={t.detail.renderError}
                  />
                ) : (
                  <p className="rounded-2xl bg-zinc-50 px-4 py-6 text-center text-sm text-zinc-500">
                    {t.detail.noCodeYet}
                  </p>
                )}

                {card.number && (
                  <div className="mt-5 flex flex-col items-center text-center">
                    <p className="tabular-nums break-all font-mono text-xl font-semibold tracking-wider text-zinc-900 select-all">
                      {formatCardNumberDisplay(card.number, card.format)}
                    </p>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="mt-3.5 inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 active:scale-97"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          <span className="text-emerald-700">{t.detail.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-zinc-500" />
                          <span>{t.detail.copyNumber}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {card.notes && (
            <div className="border-t border-zinc-100 bg-zinc-50 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {t.detail.notes}
              </span>
              <p className="mt-0.5 text-sm text-zinc-700 dark:text-zinc-300">{card.notes}</p>
            </div>
          )}
        </article>

        {/* Brightness tip & Wake Lock status */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/35 dark:text-amber-100">
          <Sun className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="min-w-0 flex-1 text-xs leading-snug">
            <p className="font-semibold">{t.detail.brightnessTip}</p>
            {wakeLocked && (
              <p className="mt-0.5 text-amber-800/80 dark:text-amber-200/75">
                {t.detail.wakeLockActive}
              </p>
            )}
          </div>
        </div>
      </main>

      <ShareCardModal card={shareOpen ? card : null} onClose={() => setShareOpen(false)} />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t.detail.deleteConfirmTitle}
        body={interpolate(t.detail.deleteConfirmBody, { name: card.name })}
        cancelLabel={t.detail.cancel}
        confirmLabel={t.detail.confirmDelete}
        destructive
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          setConfirmDeleteOpen(false);
          await onDelete(card.id);
          onBack();
        }}
      />
    </motion.div>
  );
}
