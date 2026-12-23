"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GH_LABEL, GH_TONES } from "@/constants/common";
import {
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_ICONS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import {
  canEditSnippet,
  canRetryAiReview,
  canSubmitSnippet,
} from "@/lib/snippet";
import type { SnippetCardProps, SnippetLanguage } from "@/types/snippet";
import {
  AiReviewBadge,
  formatSnippetDate,
  LanguageLabel,
  ReviewDecision,
  SnippetCodePreview,
  SnippetTags,
} from "./snippet-ui";

const ICON_ACTION =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-gh-muted transition outline-hidden focus-visible:ring-3 focus-visible:ring-gh-accent/30 disabled:cursor-not-allowed disabled:opacity-50";

export function SnippetCard({
  snippet,
  onDelete,
  onSubmit,
  isSubmitting = false,
  disableActions = false,
}: SnippetCardProps) {
  const normalizedLanguage = snippet.language.toLowerCase() as SnippetLanguage;
  const languageLabel =
    SNIPPET_LANGUAGE_LABELS[normalizedLanguage] ?? snippet.language;
  const statusLabel = SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status;
  const statusStyle =
    SNIPPET_STATUS_STYLES[snippet.status] ?? GH_TONES.neutral;
  const stateIcon =
    SNIPPET_STATUS_ICONS[snippet.status] ?? SNIPPET_STATUS_ICONS.DRAFT;
  const displayDate = formatSnippetDate(
    snippet.submittedAt ?? snippet.createdAt,
  );
  const isEditable = canEditSnippet(snippet.status);
  const submitLabel = canRetryAiReview(snippet)
    ? "Retry AI review"
    : !canSubmitSnippet(snippet.status)
      ? null
      : snippet.status === "REJECTED"
        ? "Resubmit"
        : "Submit";

  return (
    <article className="flex gap-3 px-4 py-3 transition-colors hover:bg-gh-subtle">
      <Icon
        src={stateIcon.icon}
        className={cn("mt-1 shrink-0", stateIcon.className)}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="min-w-0 text-base leading-6 font-semibold wrap-break-word text-gh-fg">
              <Link
                href={`/dashboard/snippet/${snippet.id}`}
                className="rounded-sm outline-hidden hover:text-gh-accent focus-visible:ring-3 focus-visible:ring-gh-accent/30"
              >
                {snippet.title}
              </Link>
            </h2>
            <span className={cn(GH_LABEL, statusStyle)}>{statusLabel}</span>
            <SnippetTags tags={snippet.tags} />
          </div>

          {snippet.description ? (
            <p className="mt-0.5 line-clamp-2 text-sm leading-6 wrap-break-word text-gh-muted">
              {snippet.description}
            </p>
          ) : null}

          {snippet.status === "REJECTED" && snippet.aiReview?.rejectionReason ? (
            <p className="mt-1 flex items-start gap-1.5 text-sm leading-6 text-gh-danger">
              <Icon src="/icons/alert-circle.svg" size={14} className="mt-1" />
              <span className="line-clamp-2 wrap-break-word">
                {snippet.aiReview.rejectionReason}
              </span>
            </p>
          ) : null}

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gh-muted">
            {displayDate ? (
              <time dateTime={snippet.submittedAt ?? snippet.createdAt}>
                {snippet.submittedAt ? "Submitted" : "Created"} on{" "}
                {displayDate}
              </time>
            ) : null}
            <LanguageLabel language={snippet.language} />
            <AiReviewBadge aiReview={snippet.aiReview} />
            {snippet.review ? (
              <ReviewDecision verdict={snippet.review.verdict} />
            ) : null}
          </div>

          <SnippetCodePreview code={snippet.code} languageLabel={languageLabel} />
        </div>

        {submitLabel || isEditable ? (
          <div className="flex shrink-0 items-center gap-1">
            {submitLabel ? (
              <button
                type="button"
                onClick={() => onSubmit(snippet)}
                disabled={disableActions}
                aria-busy={isSubmitting || undefined}
                aria-label={`${submitLabel}: ${snippet.title}`}
                className={buttonStyles({ size: "sm" })}
              >
                <Icon src="/icons/arrow-right.svg" size={12} />
                {isSubmitting ? "Submitting..." : submitLabel}
              </button>
            ) : null}

            {isEditable ? (
              <Link
                href={`/dashboard/snippet/${snippet.id}/edit`}
                aria-label={`Edit snippet: ${snippet.title}`}
                title="Edit snippet"
                className={cn(
                  ICON_ACTION,
                  "hover:bg-gh-neutral/15 hover:text-gh-fg",
                )}
              >
                <Icon src="/icons/pencil.svg" />
              </Link>
            ) : null}

            {isEditable ? (
              <button
                type="button"
                onClick={() => onDelete(snippet)}
                disabled={disableActions}
                aria-haspopup="dialog"
                aria-label={`Delete snippet: ${snippet.title}`}
                title="Delete snippet"
                className={cn(
                  ICON_ACTION,
                  "not-disabled:hover:bg-gh-danger/10 not-disabled:hover:text-gh-danger",
                )}
              >
                <Icon src="/icons/trash.svg" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
