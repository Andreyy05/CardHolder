import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PRESET_TAGS_CS, PRESET_TAGS_EN } from '../lib/stores';
import { useI18n } from '../i18n';

interface CardTagsPickerProps {
  tags: string[];
  onToggleTag: (tag: string) => void;
  onAddTag: (tag: string) => void;
}

export function CardTagsPicker({
  tags,
  onToggleTag,
  onAddTag,
}: CardTagsPickerProps) {
  const { lang, t } = useI18n();
  const [customTag, setCustomTag] = useState('');

  const presetTags = lang === 'en' ? PRESET_TAGS_EN : PRESET_TAGS_CS;
  const extraTags = tags.filter((tag) => !(presetTags as readonly string[]).includes(tag));

  const submitCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    onAddTag(clean);
    setCustomTag('');
  };

  return (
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
              onClick={() => onToggleTag(tag)}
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
              submitCustomTag();
            }
          }}
          placeholder={t.form.customTagPlaceholder}
          className="min-h-10 flex-1 rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none focus:border-[#007aff] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <button
          type="button"
          onClick={submitCustomTag}
          className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.form.addTag}
        </button>
      </div>
    </div>
  );
}
