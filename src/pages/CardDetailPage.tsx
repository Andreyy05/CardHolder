import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  Copy,
  Maximize2,
  Pencil,
  QrCode,
  Star,
  Sun,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Card } from '../db';
import {
  BARCODE_FORMATS,
  formatCardNumberDisplay,
  isSquareBarcode,
} from '../lib/barcode';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import { triggerHaptic } from '../lib/haptics';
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
  const dragControls = useDragControls();

  const [copied, setCopied] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [fullscreenCode, setFullscreenCode] = useState(false);
  const [zoomPhotoUrl, setZoomPhotoUrl] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<1 | 2>(1);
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
      if (e.key === 'Escape') {
        if (fullscreenCode) {
          setFullscreenCode(false);
        } else if (zoomPhotoUrl) {
          setZoomPhotoUrl(null);
          setZoomScale(1);
        } else if (!confirmDeleteOpen && !shareOpen) {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, confirmDeleteOpen, shareOpen, fullscreenCode, zoomPhotoUrl]);

  const textColor = getContrastingTextColor(card.color);
  const isLightText = textColor === '#ffffff';
  const formatLabel =
    BARCODE_FORMATS.find((f) => f.id === card.format)?.label ?? card.format.toUpperCase();
  const is2D = isSquareBarcode(card.format);

  const hasAnyPhoto = Boolean(frontUrl || backUrl);
  const availableTabs: { id: DetailViewTab; label: string }[] = [];
  if (card.format !== 'none' || card.number) {
    availableTabs.push({ id: 'code', label: t.detail.tabCode });
  }
  if (frontUrl) availableTabs.push({ id: 'front', label: t.detail.tabFront });
  if (backUrl) availableTabs.push({ id: 'back', label: t.detail.tabBack });

  const handleCopy = async () => {
    if (!card.number) return;
    triggerHaptic(10);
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

  const openPhotoZoom = (url: string) => {
    setZoomScale(1);
    setZoomPhotoUrl(url);
  };

  return (
    <>
      <motion.div
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.55 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 500) {
            onBack();
          }
        }}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', damping: 32, stiffness: 360 }}
        className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-[#f2f2f7] dark:bg-black"
      >
        {/* Top swipe grabber + actions bar */}
        <header
          onPointerDown={(e) => dragControls.start(e)}
          style={{ touchAction: 'none' }}
          className="pt-safe mx-auto w-full max-w-lg cursor-grab px-4 pb-2 active:cursor-grabbing"
        >
          <div
            className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onBack}
              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white/90 pr-4 pl-2.5 text-sm font-semibold text-zinc-900 shadow-xs ring-1 ring-black/[0.06] transition hover:bg-white dark:bg-[#1c1c1e] dark:text-zinc-100 dark:ring-white/10 dark:hover:bg-[#2c2c2e]"
            >
              <ChevronLeft className="h-5 w-5" />
              {t.detail.back}
            </button>

            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                aria-label={t.detail.share}
                title={t.detail.share}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-xs ring-1 ring-black/[0.06] transition hover:bg-white dark:bg-[#1c1c1e] dark:text-zinc-200 dark:ring-white/10 dark:hover:bg-[#2c2c2e]"
              >
                <QrCode className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  onToggleFavorite(card.id);
                }}
                aria-label={card.favorite ? t.detail.favoriteRemove : t.detail.favoriteAdd}
                aria-pressed={card.favorite}
                className={`flex h-11 w-11 items-center justify-center rounded-full shadow-xs ring-1 transition ${
                  card.favorite
                    ? 'bg-amber-400/20 text-amber-500 ring-amber-400/40'
                    : 'bg-white/90 text-zinc-600 ring-black/[0.06] hover:bg-white dark:bg-[#1c1c1e] dark:text-zinc-300 dark:ring-white/10'
                }`}
              >
                <Star className={`h-5 w-5 ${card.favorite ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => onEdit(card)}
                aria-label={t.detail.edit}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-xs ring-1 ring-black/[0.06] transition hover:bg-white dark:bg-[#1c1c1e] dark:text-zinc-200 dark:ring-white/10 dark:hover:bg-[#2c2c2e]"
              >
                <Pencil className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label={t.detail.delete}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-xs ring-1 ring-black/[0.06] transition hover:bg-red-50 dark:bg-[#1c1c1e] dark:text-red-400 dark:ring-white/10 dark:hover:bg-red-950/50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Wallet Pass */}
        <main className="pb-safe mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-3">
          <article className="overflow-hidden rounded-[28px] bg-white shadow-xl ring-1 ring-black/8 dark:bg-[#1c1c1e] dark:ring-white/10">
            {/* Colored pass header (also supports swipe-down to dismiss) */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              style={{
                touchAction: 'none',
                backgroundColor: card.color,
                color: textColor,
                backgroundImage: isLightText
                  ? 'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.15) 100%)'
                  : 'linear-gradient(145deg, rgba(255,255,255,0.25) 0%, rgba(0,0,0,0.06) 100%)',
              }}
              className="cursor-grab px-5 py-5 active:cursor-grabbing"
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
              <div className="border-b border-zinc-100 bg-zinc-50 px-5 py-2.5 dark:border-white/[0.08] dark:bg-[#1c1c1e]">
                <div
                  role="tablist"
                  className="grid gap-1 rounded-xl bg-black/[0.06] p-1 dark:bg-black/50"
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
                            ? 'bg-white text-black shadow-2xs dark:bg-[#2c2c2e] dark:text-white'
                            : 'text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white'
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
                <button
                  type="button"
                  onClick={() => openPhotoZoom(frontUrl)}
                  aria-label={`${card.name} – ${t.detail.tabFront}`}
                  className="group relative block w-full overflow-hidden rounded-2xl ring-1 ring-zinc-200"
                >
                  <img
                    src={frontUrl}
                    alt={`${card.name} – ${t.detail.tabFront}`}
                    className="max-h-80 w-full object-contain"
                  />
                  <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>
              ) : activeView === 'back' && backUrl ? (
                <button
                  type="button"
                  onClick={() => openPhotoZoom(backUrl)}
                  aria-label={`${card.name} – ${t.detail.tabBack}`}
                  className="group relative block w-full overflow-hidden rounded-2xl ring-1 ring-zinc-200"
                >
                  <img
                    src={backUrl}
                    alt={`${card.name} – ${t.detail.tabBack}`}
                    className="max-h-80 w-full object-contain"
                  />
                  <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>
              ) : (
                <>
                  {card.format !== 'none' ? (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        setFullscreenCode(true);
                      }}
                      aria-label={t.detail.fullscreenCodeHint}
                      className="group relative block w-full text-left transition active:scale-[0.99]"
                    >
                      <BarcodeCanvas
                        value={card.number}
                        format={card.format}
                        errorLabel={t.detail.renderError}
                      />
                      <span className="mt-2 flex items-center justify-center gap-1 text-[11px] font-medium text-zinc-400">
                        <Maximize2 className="h-3 w-3" />
                        {t.detail.fullscreenCodeHint}
                      </span>
                    </button>
                  ) : (
                    <p className="rounded-2xl bg-zinc-50 px-4 py-6 text-center text-sm text-zinc-500">
                      {t.detail.noCodeYet}
                    </p>
                  )}

                  {card.number && (
                    <div className="mt-4 flex flex-col items-center text-center">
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
              <div className="border-t border-zinc-100 bg-zinc-50 px-5 py-3.5 dark:border-white/[0.08] dark:bg-[#1c1c1e]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.detail.notes}
                </span>
                <p className="mt-0.5 text-sm text-zinc-700 dark:text-zinc-300">{card.notes}</p>
              </div>
            )}
          </article>

          {/* Brightness tip & Wake Lock status */}
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-zinc-900 shadow-xs ring-1 ring-black/[0.05] dark:bg-[#1c1c1e] dark:text-zinc-100 dark:ring-white/[0.08]">
            <Sun className="h-5 w-5 shrink-0 text-amber-500" />
            <div className="min-w-0 flex-1 text-xs leading-snug">
              <p className="font-semibold">{t.detail.brightnessTip}</p>
              {wakeLocked && (
                <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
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

      {/* Fullscreen Checkout Barcode Overlay (rotated 90° for 1D codes) */}
      <AnimatePresence>
        {fullscreenCode && card.format !== 'none' && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={card.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreenCode(false)}
            className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-between bg-white p-6 text-black"
          >
            <div className="pt-safe flex w-full items-center justify-between">
              <span className="text-sm font-semibold text-zinc-600">{card.name}</span>
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-600">
                {t.detail.fullscreenTapClose}
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-hidden">
              <div
                className={
                  is2D
                    ? 'w-[min(82vw,340px)]'
                    : 'w-[min(76dvh,560px)] rotate-90 transform'
                }
              >
                <BarcodeCanvas
                  value={card.number}
                  format={card.format}
                  errorLabel={t.detail.renderError}
                />
                <p className="tabular-nums mt-3 text-center font-mono text-lg font-bold tracking-widest text-black">
                  {formatCardNumberDisplay(card.number, card.format)}
                </p>
              </div>
            </div>

            <div className="pb-safe h-6" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Photo Lightbox with 1×/2× Zoom */}
      <AnimatePresence>
        {zoomPhotoUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={card.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black text-white"
          >
            <div className="pt-safe flex items-center justify-between px-4 pb-3">
              <button
                type="button"
                onClick={() => setZoomScale((s) => (s === 1 ? 2 : 1))}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
              >
                {zoomScale === 1 ? (
                  <>
                    <ZoomIn className="h-4 w-4" />
                    {t.detail.photoZoomIn}
                  </>
                ) : (
                  <>
                    <ZoomOut className="h-4 w-4" />
                    {t.detail.photoZoomOut}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setZoomPhotoUrl(null);
                  setZoomScale(1);
                }}
                aria-label={t.detail.back}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              onDoubleClick={() => setZoomScale((s) => (s === 1 ? 2 : 1))}
              className="pb-safe flex flex-1 items-center justify-center overflow-auto p-4"
            >
              <img
                src={zoomPhotoUrl}
                alt={card.name}
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: 'center center',
                }}
                className="max-h-full max-w-full rounded-xl object-contain transition-transform duration-200"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
