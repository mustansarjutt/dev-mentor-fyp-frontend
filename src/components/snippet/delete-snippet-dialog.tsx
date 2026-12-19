"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DIALOG_CLASS, DIALOG_CLOSE_BUTTON } from "@/constants/dashboard";
import { cn } from "@/lib/cn";
import { deleteSnippet } from "@/lib/api/snippets";
import type { DeleteSnippetDialogProps } from "@/types/snippet";

export function DeleteSnippetDialog({
  snippet,
  onClose,
  onDeleted,
  onStale,
}: DeleteSnippetDialogProps) {
  const { onUnauthorized } = useDashboard();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const [error, setError] = useState<string>();
  const [isDeleting, startTransition] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function close() {
    if (submitting.current || isDeleting) return;
    dialogRef.current?.close();
    onClose();
  }

  function handleConfirmDelete() {
    if (submitting.current || isDeleting) return;

    setError(undefined);
    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await deleteSnippet(snippet.id);

        if (result.success) {
          dialogRef.current?.close();
          onDeleted(snippet.id);
          toast.success(result.message);
        } else if (result.status === 401) {
          dialogRef.current?.close();
          onUnauthorized();
        } else if (result.status === 404 || result.status === 409) {
          dialogRef.current?.close();
          toast.error(result.message);
          onStale();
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
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gh-danger/40 bg-gh-danger/10 text-gh-danger">
            <Icon src="/icons/trash.svg" size={18} />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2
              id={`${id}-title`}
              className="text-lg font-semibold text-gh-fg"
            >
              Delete code snippet?
            </h2>
            <p
              id={`${id}-description`}
              className="mt-1 text-sm leading-6 wrap-break-word text-gh-muted"
            >
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-gh-fg">
                &ldquo;{snippet.title}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close dialog"
          onClick={close}
          disabled={isDeleting}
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
          disabled={isDeleting}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={handleConfirmDelete}
          loading={isDeleting}
          loadingContent="Deleting..."
        >
          Delete snippet
        </Button>
      </div>
    </dialog>
  );
}
