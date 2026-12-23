"use client";

import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GH_LABEL, GH_TONES } from "@/constants/common";
import {
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_ICONS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import type { MentorSnippetCardProps, SnippetLanguage } from "@/types/snippet";
import { ClaimExpiryBadge } from "./claim-expiry";
import {
  AiReviewBadge,
  formatSnippetDate,
  getParticipantName,
  LanguageLabel,
  ParticipantAvatar,
  ReviewDecision,
  SnippetCodePreview,
  SnippetTags,
} from "./snippet-ui";

export function MentorSnippetCard({
  snippet,
  mode,
  onClaim,
  onUnclaim,
  isClaiming = false,
  disableActions = false,
}: MentorSnippetCardProps) {
  const normalizedLanguage = snippet.language.toLowerCase() as SnippetLanguage;
  const languageLabel =
    SNIPPET_LANGUAGE_LABELS[normalizedLanguage] ?? snippet.language;
  const isReopened = mode === "queue" && snippet.status === "UNDER_REVIEW";
  const displayStatus = isReopened ? "AWAITING_MENTOR" : snippet.status;
  const statusLabel = isReopened
    ? "Available again"
    : (SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status);
  const statusStyle = SNIPPET_STATUS_STYLES[displayStatus] ?? GH_TONES.neutral;
  const stateIcon =
    SNIPPET_STATUS_ICONS[displayStatus] ?? SNIPPET_STATUS_ICONS.DRAFT;
  const isActiveClaim = mode === "claimed" && snippet.status === "UNDER_REVIEW";

  const timestampInfo =
    mode === "claimed" && snippet.status === "COMPLETED" && snippet.completedAt
      ? {
          label: "Completed",
          iso: snippet.completedAt,
          formatted: formatSnippetDate(snippet.completedAt),
        }
      : mode === "claimed" && snippet.claimedAt
        ? {
            label: "Claimed",
            iso: snippet.claimedAt,
            formatted: formatSnippetDate(snippet.claimedAt),
          }
        : {
            label: "Submitted",
            iso: snippet.submittedAt ?? snippet.createdAt,
            formatted: formatSnippetDate(
              snippet.submittedAt ?? snippet.createdAt,
            ),
          };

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
            {isActiveClaim && snippet.claimExpiresAt ? (
              <ClaimExpiryBadge expiresAt={snippet.claimExpiresAt} />
            ) : null}
            <SnippetTags tags={snippet.tags} />
          </div>

          {snippet.description ? (
            <p className="mt-0.5 line-clamp-2 text-sm leading-6 wrap-break-word text-gh-muted">
              {snippet.description}
            </p>
          ) : null}

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gh-muted">
            <span className="inline-flex items-center gap-1">
              {timestampInfo.formatted ? (
                <time dateTime={timestampInfo.iso}>
                  {timestampInfo.label} on {timestampInfo.formatted}
                </time>
              ) : null}
              by
              <ParticipantAvatar
                participant={snippet.author}
                className="size-4 text-[7px]"
              />
              <span className="font-medium text-gh-fg">
                {getParticipantName(snippet.author, "Developer")}
              </span>
            </span>
            <LanguageLabel language={snippet.language} />
            <AiReviewBadge aiReview={snippet.aiReview} />
            {snippet.review ? (
              <ReviewDecision verdict={snippet.review.verdict} />
            ) : null}
          </div>

          <SnippetCodePreview code={snippet.code} languageLabel={languageLabel} />
        </div>

        {isActiveClaim || (mode === "queue" && onClaim) ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isActiveClaim ? (
              <Link
                href={`/dashboard/snippet/${snippet.id}#review-workspace`}
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                <Icon src="/icons/pencil.svg" size={12} />
                Write review
              </Link>
            ) : null}

            {mode === "queue" && onClaim ? (
              <Button
                size="sm"
                loading={isClaiming}
                loadingContent="Claiming..."
                disabled={disableActions}
                onClick={() => onClaim(snippet)}
              >
                <Icon src="/icons/shield.svg" size={12} />
                Claim
              </Button>
            ) : null}

            {isActiveClaim && onUnclaim ? (
              <button
                type="button"
                onClick={() => onUnclaim(snippet)}
                disabled={disableActions}
                aria-haspopup="dialog"
                className={buttonStyles({ variant: "danger", size: "sm" })}
              >
                <Icon src="/icons/close.svg" size={12} />
                Unclaim
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
