import { useEffect, useRef } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  body,
  cancelLabel,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onClose={() => {
        const el = dialogRef.current;
        if (!el) return;
        const val = el.returnValue;
        el.returnValue = '';
        if (val === 'confirm') {
          onConfirm();
        } else {
          onCancel();
        }
      }}
      className="m-auto w-[min(92vw,380px)] rounded-3xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <h2 id="confirm-dialog-title" className="text-lg font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{body}</p>
      <form method="dialog" className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="submit"
          value="cancel"
          autoFocus
          className="min-h-11 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          {cancelLabel}
        </button>
        <button
          type="submit"
          value="confirm"
          className={`min-h-11 rounded-xl px-4 text-sm font-semibold text-white transition ${
            destructive
              ? 'bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500'
              : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200'
          }`}
        >
          {confirmLabel}
        </button>
      </form>
    </dialog>
  );
}
