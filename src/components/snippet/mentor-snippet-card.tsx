"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  REVIEW_VERDICT_LABELS,
  REVIEW_VERDICT_STYLES,
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import { getSnippetLineCount } from "@/lib/snippet";
import type {
  MentorSnippetCardProps,
  SnippetLanguage,
  SnippetParticipant,
} from "@/types/snippet";
import { ClaimExpiryBadge } from "./claim-expiry";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatSnippetDate(
  isoDate: string | null | undefined,
): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return dateFormatter.format(parsed);
}

export function SnippetParticipantBadge({
  participant,
  label,
  size = "sm",
}: {
  participant: SnippetParticipant;
  label?: string;
  size?: "sm" | "md";
}) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const fullName = `${participant.firstName} ${participant.lastName}`.trim();
  const initials =
    `${participant.firstName.charAt(0)}${participant.lastName.charAt(0)}`.toUpperCase() ||
    "?";
  const showImage =
    Boolean(participant.avatarUrl) && participant.avatarUrl !== failedAvatar;

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-sky-50 font-bold text-brand-strong",
          size === "md" ? "size-10 text-xs" : "size-8 text-[11px]",
        )}
      >
        {showImage && participant.avatarUrl ? (
          <Image
            src={participant.avatarUrl}
            alt={fullName || "User avatar"}
            fill
            sizes={size === "md" ? "40px" : "32px"}
            unoptimized
            className="object-cover"
            onError={() => setFailedAvatar(participant.avatarUrl ?? undefined)}
          />
        ) : (
          <span aria-hidden>{initials}</span>
        )}
      </div>
      <div className="min-w-0">
        {label ? (
          <p className="text-[11px] font-medium text-slate-500">{label}</p>
        ) : null}
        <p
          className={cn(
            "truncate font-semibold text-ink",
            size === "md" ? "text-sm" : "text-xs",
          )}
        >
          {fullName || "Developer"}
        </p>
      </div>
    </div>
  );
}

export function MentorSnippetCard({
  snippet,
  mode,
  onClaim,
  onUnclaim,
  isClaiming = false,
  disableActions = false,
}: MentorSnippetCardProps) {
  const [copied, setCopied] = useState(false);
  const normalizedLanguage = snippet.language.toLowerCase() as SnippetLanguage;
  const languageLabel =
    SNIPPET_LANGUAGE_LABELS[normalizedLanguage] ?? snippet.language;
  const isReopened = mode === "queue" && snippet.status === "UNDER_REVIEW";
  const statusLabel = isReopened
    ? "Available again"
    : (SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status);
  const statusStyle = isReopened
    ? SNIPPET_STATUS_STYLES.AWAITING_MENTOR
    : (SNIPPET_STATUS_STYLES[snippet.status] ??
      "border-slate-200 bg-slate-100 text-slate-700");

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

  const lineCount = snippet.code ? getSnippetLineCount(snippet.code) : 0;

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Unable to copy code. Select and copy it manually.");
    }
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-card shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] transition hover:border-slate-300/90">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-brand-strong">
              <Icon src="/icons/code.svg" size={14} />
              {languageLabel}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-lg border px-2.5 py-1",
                statusStyle,
              )}
            >
              {statusLabel}
            </span>
            {snippet.review ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1",
                  REVIEW_VERDICT_STYLES[snippet.review.verdict],
                )}
              >
                <Icon src="/icons/check.svg" size={13} />
                {REVIEW_VERDICT_LABELS[snippet.review.verdict]}
              </span>
            ) : null}
            {mode === "claimed" &&
            snippet.status === "UNDER_REVIEW" &&
            snippet.claimExpiresAt ? (
              <ClaimExpiryBadge expiresAt={snippet.claimExpiresAt} />
            ) : null}
          </div>

          {timestampInfo.formatted ? (
            <time
              dateTime={timestampInfo.iso}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500"
            >
              <Icon
                src={
                  mode === "claimed" && snippet.status === "UNDER_REVIEW"
                    ? "/icons/clock.svg"
                    : "/icons/calendar.svg"
                }
                size={14}
              />
              {timestampInfo.label} {timestampInfo.formatted}
            </time>
          ) : null}
        </div>

        <h2 className="mt-3.5 wrap-break-word font-jakarta text-lg font-bold tracking-tight text-ink sm:text-xl">
          <Link
            href={`/dashboard/snippet/${snippet.id}`}
            className="rounded outline-hidden transition hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            {snippet.title}
          </Link>
        </h2>

        {snippet.description ? (
          <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {snippet.description}
          </p>
        ) : null}

        {snippet.tags && snippet.tags.length > 0 ? (
          <ul
            aria-label="Snippet tags"
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            {snippet.tags.map((tag) => (
              <li
                key={`${tag.id}-${tag.source ?? "USER"}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                <span>{tag.name}</span>
                {tag.source === "AI" ? (
                  <span className="rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-strong uppercase">
                    AI
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <SnippetParticipantBadge
            participant={snippet.author}
            label="Submitted by"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            {mode === "claimed" && snippet.status === "UNDER_REVIEW" ? (
              <Link
                href={`/dashboard/snippet/${snippet.id}#review-workspace`}
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                <Icon src="/icons/pencil.svg" size={16} />
                Write review
              </Link>
            ) : (
              <Link
                href={`/dashboard/snippet/${snippet.id}`}
                className={buttonStyles({ variant: "outline", size: "lg" })}
              >
                <Icon src="/icons/eye.svg" size={16} />
                View details
              </Link>
            )}

            {mode === "queue" && onClaim ? (
              <Button
                variant="primary"
                loading={isClaiming}
                loadingContent="Claiming..."
                disabled={disableActions}
                onClick={() => onClaim(snippet)}
                className="h-10.5 w-auto gap-2 rounded-[10px] px-4.5 text-sm font-semibold"
              >
                <Icon src="/icons/shield.svg" size={16} />
                Claim snippet
              </Button>
            ) : null}

            {mode === "claimed" &&
            snippet.status === "UNDER_REVIEW" &&
            onUnclaim ? (
              <button
                type="button"
                onClick={() => onUnclaim(snippet)}
                disabled={disableActions}
                aria-haspopup="dialog"
                className="inline-flex h-10.5 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-card px-4 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgb(0_0_0/0.05)] transition outline-hidden enabled:hover:border-rose-200 enabled:hover:bg-rose-50 enabled:hover:text-rose-700 focus-visible:ring-4 focus-visible:ring-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Icon src="/icons/close.svg" size={16} />
                Unclaim
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <details className="group border-t border-slate-100">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-slate-50/60 px-5 py-3.5 text-sm font-semibold text-brand-strong transition outline-hidden hover:bg-sky-50/50 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-brand/25 sm:px-7 [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <Icon
              src="/icons/chevron-down-sm.svg"
              size={16}
              className="transition-transform duration-200 group-open:rotate-180"
            />
            Preview code
            <span className="font-normal text-slate-500">
              ({lineCount} {lineCount === 1 ? "line" : "lines"})
            </span>
          </span>
          <span className="text-xs font-medium text-slate-500">
            {snippet.code.length.toLocaleString()} chars
          </span>
        </summary>

        <div className="scheme-light border-t border-slate-200 bg-slate-900 text-slate-100 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/50 px-4 py-2.5 sm:px-6">
            <span className="text-xs font-semibold text-slate-300">
              {languageLabel}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-100 transition outline-hidden hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-sky-400/40"
            >
              <Icon
                src={copied ? "/icons/check.svg" : "/icons/document.svg"}
                size={13}
              />
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
          <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-6 text-slate-100 sm:p-6 sm:text-sm">
            <code>{snippet.code}</code>
          </pre>
        </div>
      </details>
    </article>
  );
}
