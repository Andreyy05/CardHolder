import { useCallback, useEffect, useState } from 'react';
import { Database, Image as ImageIcon, ScanText, Trash2 } from 'lucide-react';
import type { Card } from '../db';
import { triggerHaptic } from '../lib/haptics';
import {
  clearOcrCache,
  collectStorageUsage,
  formatBytes,
  type StorageUsageReport,
} from '../lib/storageUsage';
import { interpolate, useI18n } from '../i18n';

interface StorageUsageCardProps {
  cards: Card[];
  onOcrCleared: () => void;
}

export function StorageUsageCard({ cards, onOcrCleared }: StorageUsageCardProps) {
  const { lang, t } = useI18n();
  const [report, setReport] = useState<StorageUsageReport | null>(null);
  const [clearingOcr, setClearingOcr] = useState(false);

  const refresh = useCallback(async () => {
    const next = await collectStorageUsage(cards);
    setReport(next);
  }, [cards]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleClearOcr = async () => {
    setClearingOcr(true);
    triggerHaptic(10);
    try {
      await clearOcrCache();
      await refresh();
      onOcrCleared();
    } finally {
      setClearingOcr(false);
    }
  };

  const total = report?.totalUsageBytes ?? 0;
  const denom = Math.max(1, total);
  const cardsPct = report ? (report.cardsDataBytes / denom) * 100 : 0;
  const photosPct = report ? (report.photosBytes / denom) * 100 : 0;
  const ocrPct = report ? (report.ocrBytes / denom) * 100 : 0;

  return (
    <section>
      <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {t.settings.storageSection}
      </h2>
      <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
        <div className="px-4 pt-4 pb-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">
              {t.settings.storageTotal}
            </span>
            <span className="tabular-nums text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">
              {report ? formatBytes(report.totalUsageBytes, lang) : '…'}
            </span>
          </div>

          {report?.quotaBytes && (
            <p className="mt-0.5 text-right text-[11px] text-zinc-500 dark:text-zinc-400">
              {interpolate(t.settings.storageQuota, {
                quota: formatBytes(report.quotaBytes, lang),
              })}
            </p>
          )}

          {/* iOS-style segmented storage bar */}
          <div
            aria-hidden="true"
            className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.08]"
          >
            {cardsPct > 0 && (
              <div
                className="h-full bg-[#007aff] dark:bg-[#0a84ff]"
                style={{ width: `${Math.max(cardsPct, 2)}%` }}
              />
            )}
            {photosPct > 0 && (
              <div
                className="h-full bg-[#34c759] dark:bg-[#30d158]"
                style={{ width: `${Math.max(photosPct, 2)}%` }}
              />
            )}
            {ocrPct > 0 && (
              <div
                className="h-full bg-[#ff9f0a]"
                style={{ width: `${Math.max(ocrPct, 2)}%` }}
              />
            )}
          </div>
        </div>

        <div className="divide-y divide-zinc-200/70 border-t border-zinc-200/70 dark:divide-white/[0.08] dark:border-white/[0.08]">
          <div className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
            <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <span className="h-2.5 w-2.5 rounded-full bg-[#007aff] dark:bg-[#0a84ff]" />
              <Database className="h-3.5 w-3.5 text-zinc-400" />
              {interpolate(t.settings.storageCards, { count: report?.cardCount ?? cards.length })}
            </span>
            <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-200">
              {report ? formatBytes(report.cardsDataBytes, lang) : '…'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
            <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <span className="h-2.5 w-2.5 rounded-full bg-[#34c759] dark:bg-[#30d158]" />
              <ImageIcon className="h-3.5 w-3.5 text-zinc-400" />
              {interpolate(t.settings.storagePhotos, { count: report?.photoCount ?? 0 })}
            </span>
            <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-200">
              {report ? formatBytes(report.photosBytes, lang) : '…'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
            <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff9f0a]" />
              <ScanText className="h-3.5 w-3.5 text-zinc-400" />
              {t.settings.storageOcr}
            </span>
            <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-200">
              {report
                ? report.ocrBytes > 0
                  ? formatBytes(report.ocrBytes, lang)
                  : t.settings.storageNotDownloaded
                : '…'}
            </span>
          </div>

          {report && report.ocrBytes > 0 && (
            <button
              type="button"
              disabled={clearingOcr}
              onClick={() => void handleClearOcr()}
              className="flex min-h-12 w-full items-center gap-2.5 px-4 text-left text-[14px] font-medium text-[#ff3b30] transition active:bg-zinc-100 disabled:opacity-50 dark:text-[#ff453a] dark:active:bg-white/5"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>{t.settings.storageClearOcr}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
