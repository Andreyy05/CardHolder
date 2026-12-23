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
      className="ios-glass m-auto w-[min(86vw,320px)] overflow-hidden rounded-[26px] border-0 p-0 text-center text-black ring-1 ring-black/8 dark:text-white dark:ring-white/14"
    >
      <div className="px-5 pt-6 pb-5">
        <h2 id="confirm-dialog-title" className="text-[17px] font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          {body}
        </p>
      </div>
      <form
        method="dialog"
        className="grid grid-cols-2 border-t border-black/10 dark:border-white/12"
      >
        <button
          type="submit"
          value="cancel"
          autoFocus
          className="min-h-12 border-r border-black/10 px-4 text-[16px] font-medium text-[#007aff] transition active:bg-black/5 dark:border-white/12 dark:text-[#0a84ff] dark:active:bg-white/10"
        >
          {cancelLabel}
        </button>
        <button
          type="submit"
          value="confirm"
          className={`min-h-12 px-4 text-[16px] font-semibold transition active:bg-black/5 dark:active:bg-white/10 ${
            destructive
              ? 'text-[#ff3b30] dark:text-[#ff453a]'
              : 'text-[#007aff] dark:text-[#0a84ff]'
          }`}
        >
          {confirmLabel}
        </button>
      </form>
    </dialog>
  );
}
