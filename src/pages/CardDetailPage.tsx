import { useEffect, useState } from 'react';
import { motion, useDragControls } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  Copy,
  Maximize2,
  Pencil,
  QrCode,
  Star,
  Trash2,
  ZoomIn,
} from 'lucide-react';
import type { Card } from '../db';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { useWakeLock } from '../hooks/useWakeLock';
import { formatCardNumberDisplay } from '../lib/barcode';
import { triggerHaptic } from '../lib/haptics';
import { interpolate, useI18n } from '../i18n';
import type { DetailViewTab } from '../types/card';
import { BarcodeCanvas } from '../components/BarcodeCanvas';
import { BrightnessTipCard } from '../components/BrightnessTipCard';
import { CardLocationBar } from '../components/CardLocationBar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FullscreenBarcodeModal } from '../components/FullscreenBarcodeModal';
import { PhotoLightboxModal } from '../components/PhotoLightboxModal';
import { ShareCardModal } from '../components/ShareCardModal';
import { WalletPassHeader } from '../components/WalletPassHeader';

interface CardDetailPageProps {
  card: Card;
  autoFullscreen?: boolean;
  wakeLockEnabled?: boolean;
  onBack: () => void;
  onEdit: (card: Card) => void;
  onDelete: (id: string) => Promise<void>;
  onToggleFavorite: (id: string) => void;
  onMarkUsed: (id: string) => void;
  onPinLocation: (id: string) => Promise<void>;
  onClearLocations: (id: string) => Promise<void>;
}

export function CardDetailPage({
  card,
  autoFullscreen = false,
  wakeLockEnabled = true,
  onBack,
  onEdit,
  onDelete,
  onToggleFavorite,
  onMarkUsed,
  onPinLocation,
  onClearLocations,
}: CardDetailPageProps) {
  const { t } = useI18n();
  const dragControls = useDragControls();

  const [copied, setCopied] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [fullscreenCode, setFullscreenCode] = useState(
    () => autoFullscreen && card.format !== 'none'
  );
  const [zoomPhotoUrl, setZoomPhotoUrl] = useState<string | null>(null);
  const [pinningLocation, setPinningLocation] = useState(false);

  const frontUrl = useObjectUrl(card.frontImage);
  const backUrl = useObjectUrl(card.backImage);

  const [activeView, setActiveView] = useState<DetailViewTab>(() => {
    if (card.format === 'none' && card.frontImage) return 'front';
    if (card.format === 'none' && card.backImage) return 'back';
    return 'code';
  });

  const wakeLocked = useWakeLock(wakeLockEnabled);

  useEffect(() => {
    // Odložení zápisu použití po dokončení otevírací animace udrží plynulých 60/120 fps.
    const timer = window.setTimeout(() => onMarkUsed(card.id), 180);
    return () => window.clearTimeout(timer);
  }, [card.id, onMarkUsed]);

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
        } else if (!confirmDeleteOpen && !shareOpen) {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, confirmDeleteOpen, shareOpen, fullscreenCode, zoomPhotoUrl]);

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
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 36 }}
        transition={{ type: 'spring', damping: 34, stiffness: 460, mass: 0.85 }}
        className="fixed inset-0 z-30 flex flex-col overflow-y-auto overscroll-contain bg-[#f2f2f7] will-change-transform dark:bg-black"
      >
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

        <main className="pb-safe mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-3">
          <article className="overflow-hidden rounded-[28px] bg-white shadow-xl ring-1 ring-black/8 dark:bg-[#1c1c1e] dark:ring-white/10">
            <WalletPassHeader
              card={card}
              onPointerDown={(e) => dragControls.start(e)}
            />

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

            <div className="bg-white px-5 pt-6 pb-6 text-zinc-950">
              {activeView === 'front' && frontUrl ? (
                <button
                  type="button"
                  onClick={() => setZoomPhotoUrl(frontUrl)}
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
                  onClick={() => setZoomPhotoUrl(backUrl)}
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

            <CardLocationBar
              locationCount={card.locations?.length ?? 0}
              pinning={pinningLocation}
              onPinHere={() => {
                setPinningLocation(true);
                void onPinLocation(card.id).finally(() => setPinningLocation(false));
              }}
              onForget={() => void onClearLocations(card.id)}
            />
          </article>

          <BrightnessTipCard wakeLocked={wakeLocked} />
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

      <FullscreenBarcodeModal
        open={fullscreenCode}
        card={card}
        onClose={() => setFullscreenCode(false)}
      />

      <PhotoLightboxModal
        photoUrl={zoomPhotoUrl}
        alt={card.name}
        onClose={() => setZoomPhotoUrl(null)}
      />
    </>
  );
}
