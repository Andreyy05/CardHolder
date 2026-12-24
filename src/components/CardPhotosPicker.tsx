import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { compressCardImage } from '../lib/image';
import { useI18n } from '../i18n';

interface CardPhotosPickerProps {
  frontImage?: Blob;
  backImage?: Blob;
  onChangeFront: (blob: Blob | undefined) => void;
  onChangeBack: (blob: Blob | undefined) => void;
}

export function CardPhotosPicker({
  frontImage,
  backImage,
  onChangeFront,
  onChangeBack,
}: CardPhotosPickerProps) {
  const { t } = useI18n();
  const frontPreviewUrl = useObjectUrl(frontImage);
  const backPreviewUrl = useObjectUrl(backImage);
  const [compressingSide, setCompressingSide] = useState<'front' | 'back' | null>(null);

  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (
    side: 'front' | 'back',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setCompressingSide(side);
    try {
      const compressed = await compressCardImage(file);
      if (side === 'front') onChangeFront(compressed);
      else onChangeBack(compressed);
    } finally {
      setCompressingSide(null);
    }
  };

  const slots = [
    {
      side: 'front' as const,
      label: t.form.photoFront,
      preview: frontPreviewUrl,
      ref: frontInputRef,
      clear: () => onChangeFront(undefined),
    },
    {
      side: 'back' as const,
      label: t.form.photoBack,
      preview: backPreviewUrl,
      ref: backInputRef,
      clear: () => onChangeBack(undefined),
    },
  ];

  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        {t.form.photosLabel}
      </span>
      <div className="grid grid-cols-2 gap-3">
        {slots.map((slot) => (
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
              onChange={(e) => void handleFile(slot.side, e)}
              className="hidden"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
