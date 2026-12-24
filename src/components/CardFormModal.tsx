import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  ImageUp,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { BarcodeFormat, Card, NewCardInput } from '../db';
import {
  BARCODE_FORMATS,
  detectBarcodeFormat,
  mapZxingFormat,
  validateBarcodeValue,
} from '../lib/barcode';
import { CARD_COLORS } from '../lib/colors';
import { triggerHaptic } from '../lib/haptics';
import { compressCardImage } from '../lib/image';
import { decodeSharedCard, type SharedCardData } from '../lib/shareCard';
import {
  CZECH_STORE_TEMPLATES,
  PRESET_TAGS_CS,
  PRESET_TAGS_EN,
  findMatchingStoreTemplate,
  type StoreTemplate,
} from '../lib/stores';
import { interpolate, useI18n } from '../i18n';
import { BarcodeCanvas } from './BarcodeCanvas';

const ScannerModal = lazy(() =>
  import('./ScannerModal').then((m) => ({ default: m.ScannerModal }))
);

interface CardFormModalProps {
  open: boolean;
  initialCard?: Card | null;
  prefillData?: SharedCardData | null;
  autoStartScanner?: boolean;
  onSave: (input: NewCardInput) => Promise<void>;
  onClose: () => void;
}

export function CardFormModal({
  open,
  initialCard,
  prefillData,
  autoStartScanner = false,
  onSave,
  onClose,
}: CardFormModalProps) {
  const { lang, t } = useI18n();
  const dragControls = useDragControls();

  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [formatOverride, setFormatOverride] = useState<BarcodeFormat | 'auto'>('auto');
  const [preferredFormat, setPreferredFormat] = useState<BarcodeFormat | undefined>(undefined);
  const [color, setColor] = useState(CARD_COLORS[0].hex);
  const [colorManuallyChosen, setColorManuallyChosen] = useState(false);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [templateQuery, setTemplateQuery] = useState('');
  const [frontImage, setFrontImage] = useState<Blob | undefined>(undefined);
  const [backImage, setBackImage] = useState<Blob | undefined>(undefined);
  const [frontPreviewUrl, setFrontPreviewUrl] = useState<string | null>(null);
  const [backPreviewUrl, setBackPreviewUrl] = useState<string | null>(null);
  const [compressingSide, setCompressingSide] = useState<'front' | 'back' | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanNotice, setScanNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [decodingImage, setDecodingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const frontPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const backPhotoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;

    if (prefillData && !initialCard) {
      setName(prefillData.name);
      setNumber(prefillData.number);
      setFormatOverride(prefillData.format);
      setPreferredFormat(prefillData.format);
      setColor(prefillData.color);
      setColorManuallyChosen(true);
      setNotes(prefillData.notes ?? '');
      setTags(prefillData.tags ?? []);
      setFrontImage(undefined);
      setBackImage(undefined);
      setMoreOpen(false);
      setScanNotice({
        kind: 'ok',
        text: interpolate(t.form.sharedCardLoaded, { name: prefillData.name }),
      });
    } else {
      setName(initialCard?.name ?? '');
      setNumber(initialCard?.number ?? '');
      setFormatOverride(initialCard ? initialCard.format : 'auto');
      setPreferredFormat(initialCard?.format);
      setColor(initialCard?.color ?? CARD_COLORS[0].hex);
      setColorManuallyChosen(Boolean(initialCard));
      setNotes(initialCard?.notes ?? '');
      setTags(initialCard?.tags ?? []);
      setFrontImage(initialCard?.frontImage);
      setBackImage(initialCard?.backImage);
      setMoreOpen(Boolean(initialCard));
      setScanNotice(null);
    }

    setCustomTag('');
    setTemplateQuery('');
    setSubmitted(false);
    setSaving(false);
    setScannerOpen(Boolean(autoStartScanner && !initialCard && !prefillData));
  }, [open, initialCard, prefillData, autoStartScanner, t.form.sharedCardLoaded]);

  useEffect(() => {
    if (!frontImage) {
      setFrontPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(frontImage);
    setFrontPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [frontImage]);

  useEffect(() => {
    if (!backImage) {
      setBackPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(backImage);
    setBackPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [backImage]);

  // Smart template suggestion while typing store name
  const suggestedTemplate = useMemo(() => {
    if (initialCard) return undefined;
    const match = findMatchingStoreTemplate(name);
    if (!match) return undefined;
    const alreadyApplied =
      name === match.name &&
      color.toLowerCase() === match.color.toLowerCase() &&
      tags.includes(match.defaultTag);
    return alreadyApplied ? undefined : match;
  }, [name, color, tags, initialCard]);

  const hasPhotos = Boolean(frontImage || backImage);
  const effectiveFormat: BarcodeFormat =
    formatOverride === 'auto'
      ? detectBarcodeFormat(number, preferredFormat)
      : formatOverride;

  const validation = validateBarcodeValue(number, effectiveFormat);
  const needsNumberOrPhoto =
    formatOverride === 'auto' && !number.trim() && !hasPhotos;
  const showManualFormatError =
    formatOverride !== 'auto' &&
    effectiveFormat !== 'none' &&
    (submitted || number.trim().length > 0) &&
    !validation.valid;
  const showEmptyNumberError = submitted && needsNumberOrPhoto;
  const showNameError = submitted && !name.trim();

  const presetTags = lang === 'en' ? PRESET_TAGS_EN : PRESET_TAGS_CS;
  const effectiveFormatLabel =
    BARCODE_FORMATS.find((f) => f.id === effectiveFormat)?.label ?? effectiveFormat;

  const applyScannedResult = (detectedValue: string, detectedFormat: BarcodeFormat) => {
    const shared = decodeSharedCard(detectedValue);
    if (shared) {
      setName(shared.name);
      setNumber(shared.number);
      setFormatOverride(shared.format);
      setPreferredFormat(shared.format);
      setColor(shared.color);
      setColorManuallyChosen(true);
      setNotes(shared.notes ?? '');
      setTags(shared.tags ?? []);
      setScanNotice({
        kind: 'ok',
        text: interpolate(t.form.sharedCardLoaded, { name: shared.name }),
      });
      return;
    }

    setNumber(detectedValue);
    setFormatOverride(detectedFormat);
    setPreferredFormat(detectedFormat);
    const fmtLabel =
      BARCODE_FORMATS.find((f) => f.id === detectedFormat)?.label ?? detectedFormat;
    setScanNotice({
      kind: 'ok',
      text: interpolate(t.form.scanSuccess, { format: fmtLabel }),
    });
  };

  const applyTemplate = (tpl: StoreTemplate) => {
    triggerHaptic(8);
    setName(tpl.name);
    setColor(tpl.color);
    setColorManuallyChosen(true);
    setPreferredFormat(tpl.format);
    if (formatOverride !== 'auto' && !number.trim()) {
      setFormatOverride('auto');
    }
    if (!tags.includes(tpl.defaultTag)) {
      setTags((prev) => (prev.length === 0 ? [tpl.defaultTag] : [...prev, tpl.defaultTag]));
    }
  };

  const handleNameChange = (nextName: string) => {
    setName(nextName);
    if (!initialCard && !colorManuallyChosen) {
      const match = findMatchingStoreTemplate(nextName);
      if (match) {
        setColor(match.color);
        setPreferredFormat(match.format);
        setTags([match.defaultTag]);
      }
    }
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setCustomTag('');
  };

  const handleCardPhotoChange = async (
    side: 'front' | 'back',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setCompressingSide(side);
    try {
      const compressed = await compressCardImage(file);
      if (side === 'front') setFrontImage(compressed);
      else setBackImage(compressed);
    } finally {
      setCompressingSide(null);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setDecodingImage(true);
    setScanNotice(null);

    const url = URL.createObjectURL(file);
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/browser');
      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImageUrl(url);
      applyScannedResult(result.getText(), mapZxingFormat(Number(result.getBarcodeFormat())));
    } catch {
      setScanNotice({ kind: 'err', text: t.form.imageDecodeError });
    } finally {
      URL.revokeObjectURL(url);
      setDecodingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!name.trim() || needsNumberOrPhoto || !validation.valid) return;

    setSaving(true);
    try {
      triggerHaptic(12);
      await onSave({
        name: name.trim(),
        number: validation.normalized,
        format: effectiveFormat,
        color,
        notes: notes.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        frontImage,
        backImage,
        favorite: initialCard?.favorite ?? false,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const extraTags = tags.filter((tag) => !(presetTags as readonly string[]).includes(tag));

  return (
    <>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="card-form-title"
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 500) {
                  onClose();
                }
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 360 }}
              className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[30px] bg-[#f2f2f7] shadow-2xl dark:bg-[#1c1c1e] sm:rounded-[30px]"
            >
              {/* iOS sheet grabber + Header (swipe-down target) */}
              <div
                onPointerDown={(e) => dragControls.start(e)}
                style={{ touchAction: 'none' }}
                className="cursor-grab border-b border-black/[0.06] bg-white/85 px-5 pt-2.5 pb-3.5 backdrop-blur-xl active:cursor-grabbing dark:border-white/[0.08] dark:bg-[#1c1c1e]/90"
              >
                <div
                  className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-600 sm:hidden"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between">
                  <h2 id="card-form-title" className="text-[18px] font-semibold tracking-tight">
                    {initialCard ? t.form.editTitle : t.form.addTitle}
                  </h2>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={onClose}
                    aria-label={t.form.cancel}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.06] text-zinc-700 transition hover:bg-black/[0.1] dark:bg-white/[0.1] dark:text-zinc-200 dark:hover:bg-white/[0.16]"
                  >
                    <X className="h-4 w-4 stroke-[2.25]" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="pb-safe flex-1 space-y-4 overflow-y-auto px-5 py-5"
              >
                {/* 1. Scan & Image upload actions */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setScannerOpen(true)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-3 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <Camera className="h-4 w-4 shrink-0" />
                    <span className="truncate">{t.form.scanCamera}</span>
                  </button>

                  <button
                    type="button"
                    disabled={decodingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-100 dark:hover:bg-zinc-700"
                  >
                    <ImageUp className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {decodingImage ? t.form.decodingImage : t.form.uploadImage}
                    </span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                {scanNotice && (
                  <div
                    role="status"
                    className={`rounded-2xl px-4 py-2.5 text-sm font-medium ${
                      scanNotice.kind === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                    }`}
                  >
                    {scanNotice.text}
                  </div>
                )}

                {/* 2. Czech store quick templates (shown on new card) */}
                {!initialCard && (
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {t.form.templatesLabel}
                      </span>
                      <input
                        type="search"
                        value={templateQuery}
                        onChange={(e) => setTemplateQuery(e.target.value)}
                        placeholder={t.form.templatesSearch}
                        aria-label={t.form.templatesSearch}
                        className="h-8 w-36 rounded-full border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-[#007aff] dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-100"
                      />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {CZECH_STORE_TEMPLATES.filter((tpl) => {
                        const q = templateQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          tpl.name.toLowerCase().includes(q) ||
                          tpl.defaultTag.toLowerCase().includes(q)
                        );
                      }).map((tpl) => {
                        const selected = name === tpl.name && color === tpl.color;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition ${
                              selected
                                ? 'border-[#007aff] bg-[#007aff]/10 text-[#007aff] dark:border-[#0a84ff] dark:bg-[#0a84ff]/20 dark:text-[#0a84ff]'
                                : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-200 dark:hover:bg-zinc-700'
                            }`}
                          >
                            <span
                              className="h-3 w-3 shrink-0 rounded-full"
                              style={{ backgroundColor: tpl.color }}
                              aria-hidden="true"
                            />
                            {tpl.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. Store name + smart auto-match pill */}
                <div>
                  <label
                    htmlFor="card-name"
                    className="mb-1.5 block text-sm font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {t.form.nameLabel}
                  </label>
                  <input
                    id="card-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder={t.form.namePlaceholder}
                    aria-invalid={showNameError || undefined}
                    className="min-h-12 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-[#007aff] focus:ring-2 focus:ring-[#007aff]/20 dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-100"
                  />
                  {suggestedTemplate && (
                    <button
                      type="button"
                      onClick={() => applyTemplate(suggestedTemplate)}
                      className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[#007aff]/10 px-3 py-1 text-xs font-semibold text-[#007aff] transition hover:bg-[#007aff]/18 dark:bg-[#0a84ff]/20 dark:text-[#0a84ff]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: suggestedTemplate.color }}
                      />
                      <span>
                        {interpolate(t.form.suggestedStore, { name: suggestedTemplate.name })}
                      </span>
                    </button>
                  )}
                  {showNameError && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {t.form.nameRequired}
                    </p>
                  )}
                </div>

                {/* 4. Card number (auto-detects code type!) */}
                <div>
                  <label
                    htmlFor="card-number"
                    className="mb-1.5 block text-sm font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {hasPhotos ? t.form.numberOptionalLabel : t.form.numberLabel}
                  </label>
                  <input
                    id="card-number"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required={!hasPhotos && effectiveFormat !== 'none'}
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder={t.form.numberPlaceholder}
                    aria-invalid={showManualFormatError || showEmptyNumberError || undefined}
                    className="tabular-nums min-h-12 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-[#007aff] focus:ring-2 focus:ring-[#007aff]/20 dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-100"
                  />
                  {showEmptyNumberError && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {t.form.numberOrPhotoRequired}
                    </p>
                  )}
                  {showManualFormatError && validation.errorCode && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {t.errors[validation.errorCode]}
                    </p>
                  )}
                </div>

                {/* Live barcode preview */}
                {effectiveFormat !== 'none' && number.trim().length > 0 && validation.valid && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {t.form.previewLabel}
                      </span>
                      <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                        {effectiveFormatLabel}
                      </span>
                    </div>
                    <BarcodeCanvas
                      value={validation.normalized}
                      format={effectiveFormat}
                      errorLabel={t.detail.renderError}
                      compact
                    />
                  </div>
                )}

                {/* 5. Collapsible More Options (Color, Tags, Photos, Notes, Manual Code Type) */}
                <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white dark:border-white/[0.08] dark:bg-[#2c2c2e]">
                  <button
                    type="button"
                    onClick={() => setMoreOpen((v) => !v)}
                    aria-expanded={moreOpen}
                    className="flex min-h-13 w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: color }}
                      >
                        <SlidersHorizontal className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {t.form.moreOptions}
                        </div>
                        <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {tags.length > 0 ? tags.join(', ') : t.form.moreOptionsHint}
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                        moreOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {moreOpen && (
                    <div className="space-y-5 border-t border-zinc-200/80 px-4 py-4 dark:border-white/[0.08]">
                      {/* Color swatches */}
                      <div>
                        <span className="mb-2 block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                          {t.form.colorLabel}
                        </span>
                        <div className="grid grid-cols-6 gap-2.5">
                          {CARD_COLORS.map((swatch) => {
                            const active = swatch.hex.toLowerCase() === color.toLowerCase();
                            return (
                              <button
                                key={swatch.hex}
                                type="button"
                                onClick={() => {
                                  setColor(swatch.hex);
                                  setColorManuallyChosen(true);
                                }}
                                aria-label={lang === 'en' ? swatch.labelEn : swatch.labelCs}
                                aria-pressed={active}
                                style={{ backgroundColor: swatch.hex }}
                                className={`flex h-10 w-full items-center justify-center rounded-xl text-white transition ${
                                  active
                                    ? 'scale-105 ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#2c2c2e]'
                                    : 'hover:scale-105'
                                }`}
                              >
                                {active && <Check className="h-4 w-4 stroke-[2.5]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Tags / Groups */}
                      <div>
                        <span className="mb-2 block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                          {t.form.tagsLabel}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {[...presetTags, ...extraTags].map((tag) => {
                            const active = tags.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleTag(tag)}
                                aria-pressed={active}
                                className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition ${
                                  active
                                    ? 'border-[#007aff] bg-[#007aff] text-white dark:border-[#0a84ff] dark:bg-[#0a84ff]'
                                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                }`}
                              >
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-2.5 flex gap-2">
                          <input
                            type="text"
                            value={customTag}
                            onChange={(e) => setCustomTag(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustomTag();
                              }
                            }}
                            placeholder={t.form.customTagPlaceholder}
                            className="min-h-10 flex-1 rounded-xl border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-[#007aff] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                          />
                          <button
                            type="button"
                            onClick={handleAddCustomTag}
                            className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            {t.form.addTag}
                          </button>
                        </div>
                      </div>

                      {/* Front & Back photos */}
                      <div>
                        <span className="mb-2 block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                          {t.form.photosLabel}
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                          {(
                            [
                              {
                                side: 'front' as const,
                                label: t.form.photoFront,
                                preview: frontPreviewUrl,
                                ref: frontPhotoInputRef,
                                clear: () => setFrontImage(undefined),
                              },
                              {
                                side: 'back' as const,
                                label: t.form.photoBack,
                                preview: backPreviewUrl,
                                ref: backPhotoInputRef,
                                clear: () => setBackImage(undefined),
                              },
                            ] as const
                          ).map((slot) => (
                            <div
                              key={slot.side}
                              className="flex flex-col rounded-2xl border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-700 dark:bg-zinc-900/60"
                            >
                              <span className="mb-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                                {slot.label}
                              </span>
                              {slot.preview ? (
                                <>
                                  <img
                                    src={slot.preview}
                                    alt={slot.label}
                                    className="aspect-[1.6/1] w-full rounded-xl object-cover ring-1 ring-black/5"
                                  />
                                  <div className="mt-2 flex gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => slot.ref.current?.click()}
                                      className="min-h-8 flex-1 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                                    >
                                      {t.form.photoReplace}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={slot.clear}
                                      aria-label={t.form.photoRemove}
                                      className="flex min-h-8 w-8 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-zinc-800 dark:text-red-400"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  disabled={compressingSide === slot.side}
                                  onClick={() => slot.ref.current?.click()}
                                  className="flex aspect-[1.6/1] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-zinc-300 bg-white text-xs font-semibold text-zinc-500 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-400"
                                >
                                  <ImagePlus className="h-4 w-4" />
                                  <span>
                                    {compressingSide === slot.side
                                      ? t.form.photoCompressing
                                      : t.form.photoAdd}
                                  </span>
                                </button>
                              )}
                              <input
                                ref={slot.ref}
                                type="file"
                                accept="image/*"
                                onChange={(e) => void handleCardPhotoChange(slot.side, e)}
                                className="hidden"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Notes */}
                      <div>
                        <label
                          htmlFor="card-notes"
                          className="mb-1.5 block text-sm font-semibold text-zinc-700 dark:text-zinc-300"
                        >
                          {t.form.notesLabel}
                        </label>
                        <input
                          id="card-notes"
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={t.form.notesPlaceholder}
                          className="min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 outline-none focus:border-[#007aff] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                        />
                      </div>

                      {/* Optional manual code type override */}
                      <div>
                        <label
                          htmlFor="card-format"
                          className="mb-1.5 block text-sm font-semibold text-zinc-700 dark:text-zinc-300"
                        >
                          {t.form.formatLabel}
                        </label>
                        <select
                          id="card-format"
                          value={formatOverride}
                          onChange={(e) =>
                            setFormatOverride(e.target.value as BarcodeFormat | 'auto')
                          }
                          className="min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 outline-none focus:border-[#007aff] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                        >
                          <option value="auto">{t.form.formatAuto}</option>
                          {BARCODE_FORMATS.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-13 w-full rounded-full bg-[#007aff] px-5 text-base font-semibold text-white shadow-sm transition active:scale-[0.98] hover:bg-[#006be0] disabled:opacity-60 dark:bg-[#0a84ff] dark:hover:bg-[#2190ff]"
                  >
                    {initialCard ? t.form.saveChanges : t.form.save}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {scannerOpen && (
        <Suspense fallback={null}>
          <ScannerModal
            open={scannerOpen}
            onDetected={(detectedValue, detectedFormat) => {
              setScannerOpen(false);
              applyScannedResult(detectedValue, detectedFormat);
            }}
            onClose={() => setScannerOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
