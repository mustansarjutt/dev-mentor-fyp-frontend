"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DIALOG_CLASS, DIALOG_CLOSE_BUTTON } from "@/constants/dashboard";
import { cn } from "@/lib/cn";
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
      className={cn("snippet-dialog max-w-md", DIALOG_CLASS)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gh-attention/40 bg-gh-attention/10 text-gh-attention">
            <Icon src="/icons/alert-circle.svg" size={18} />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2
              id={`${id}-title`}
              className="text-lg font-semibold text-gh-fg"
            >
              Unclaim code snippet?
            </h2>
            <p
              id={`${id}-description`}
              className="mt-1 text-sm leading-6 wrap-break-word text-gh-muted"
            >
              Are you sure you want to release{" "}
              <span className="font-semibold text-gh-fg">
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
          className={DIALOG_CLOSE_BUTTON}
        >
          <Icon src="/icons/close.svg" size={18} />
        </button>
      </div>

      {error ? (
        <Flash
          tone="danger"
          icon="/icons/alert-circle.svg"
          role="alert"
          className="mt-4"
        >
          {error}
        </Flash>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-2 border-t border-gh-border pt-4 sm:flex sm:justify-end">
        <Button
          variant="outline"
          onClick={close}
          disabled={isUnclaiming}
        >
          Keep review
        </Button>
        <Button
          variant="danger"
          onClick={handleConfirmUnclaim}
          loading={isUnclaiming}
          loadingContent="Unclaiming..."
        >
          Release snippet
        </Button>
      </div>
    </dialog>
  );
}
