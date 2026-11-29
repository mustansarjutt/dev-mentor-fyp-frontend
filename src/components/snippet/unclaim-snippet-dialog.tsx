"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { unclaimSnippet } from "@/lib/api/snippets";
import type { UnclaimSnippetDialogProps } from "@/types/snippet";

export function UnclaimSnippetDialog({
  snippet,
  onClose,
  onUnclaimed,
}: UnclaimSnippetDialogProps) {
  const { onUnauthorized } = useDashboard();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const [error, setError] = useState<string>();
  const [isUnclaiming, startTransition] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function close() {
    if (submitting.current || isUnclaiming) return;
    dialogRef.current?.close();
    onClose();
  }

  function handleConfirmUnclaim() {
    if (submitting.current || isUnclaiming) return;

    setError(undefined);
    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await unclaimSnippet(snippet.id);

        if (result.success) {
          dialogRef.current?.close();
          onUnclaimed(result.snippet);
          toast.success(result.message);
        } else if (result.status === 401) {
          dialogRef.current?.close();
          onUnauthorized();
        } else {
          setError(result.message);
        }
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="snippet-dialog fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-5 text-slate-800 shadow-xl backdrop:bg-slate-900/50 sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Icon src="/icons/alert-circle.svg" size={20} />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2
              id={`${id}-title`}
              className="font-jakarta text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              Unclaim code snippet?
            </h2>
            <p
              id={`${id}-description`}
              className="mt-2 wrap-break-word text-sm leading-6 text-slate-600"
            >
              Are you sure you want to release{" "}
              <span className="font-semibold text-ink">
                &ldquo;{snippet.title}&rdquo;
              </span>{" "}
              back to the review queue? Another mentor will be able to claim it.
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close dialog"
          onClick={close}
          disabled={isUnclaiming}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition outline-hidden hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon src="/icons/close.svg" size={22} />
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 pb-2">
          <FieldError id={`${id}-unclaim-error`} message={error} />
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:flex sm:justify-end">
        <Button
          variant="outline"
          onClick={close}
          disabled={isUnclaiming}
          className="h-11 rounded-xl px-4 text-sm font-semibold sm:w-auto"
        >
          Keep review
        </Button>
        <Button
          variant="danger"
          onClick={handleConfirmUnclaim}
          loading={isUnclaiming}
          loadingContent="Unclaiming..."
          className="h-11 rounded-xl px-4 text-sm font-semibold sm:w-auto"
        >
          Release snippet
        </Button>
      </div>
    </dialog>
  );
}
