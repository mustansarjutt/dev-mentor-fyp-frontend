"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  COMMENT_SEVERITY_LABELS,
  COMMENT_SEVERITY_STYLES,
  REVIEW_VERDICT_LABELS,
  REVIEW_VERDICT_STYLES,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import type { SnippetReview } from "@/types/snippet";
import {
  formatSnippetDate,
  SnippetParticipantBadge,
} from "./mentor-snippet-card";

interface SnippetReviewSummaryProps {
  review: SnippetReview;
  languageLabel: string;
}

export function SnippetReviewSummary({
  review,
  languageLabel,
}: SnippetReviewSummaryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const submittedDate = formatSnippetDate(review.createdAt);

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => {
        setCopiedId((current) => (current === key ? null : current));
      }, 2500);
    } catch {
      toast.error("Unable to copy code. Select and copy it manually.");
    }
  }

  return (
    <section
      aria-label="Submitted mentor review"
      className="mt-8 overflow-hidden rounded-3xl border border-emerald-200/80 bg-card shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)]"
    >
      <div className="border-b border-emerald-100 bg-emerald-50/50 px-5 py-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
              <Icon src="/icons/check.svg" size={13} />
              Review submitted
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold",
                REVIEW_VERDICT_STYLES[review.verdict],
              )}
            >
              Verdict: {REVIEW_VERDICT_LABELS[review.verdict]}
            </span>
          </div>

          {submittedDate ? (
            <time
              dateTime={review.createdAt}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500"
            >
              <Icon src="/icons/calendar.svg" size={14} />
              Submitted {submittedDate}
            </time>
          ) : null}
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-8">
        {review.mentor ? (
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <SnippetParticipantBadge
              participant={review.mentor}
              label="Reviewed by"
              size="md"
            />
          </div>
        ) : null}

        <div>
          <h2 className="font-jakarta text-lg font-bold tracking-tight text-ink">
            Overall summary
          </h2>
          <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-700">
            {review.summary}
          </p>
        </div>

        {review.strengths || review.improvements ? (
          <div className="grid gap-4 md:grid-cols-2">
            {review.strengths ? (
              <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4">
                <h3 className="text-xs font-bold tracking-wide text-emerald-900 uppercase">
                  Strengths
                </h3>
                <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {review.strengths}
                </p>
              </div>
            ) : null}

            {review.improvements ? (
              <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4">
                <h3 className="text-xs font-bold tracking-wide text-amber-900 uppercase">
                  Areas for improvement
                </h3>
                <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {review.improvements}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {review.inlineComments.length > 0 ? (
          <div>
            <h3 className="font-jakarta text-base font-bold tracking-tight text-ink">
              Inline comments ({review.inlineComments.length})
            </h3>
            <ul className="mt-3 space-y-3">
              {review.inlineComments.map((comment) => {
                const lineLabel =
                  comment.startLine === comment.endLine
                    ? `L${comment.startLine}`
                    : `L${comment.startLine}–L${comment.endLine}`;
                const copyKey = `comment-${comment.id}`;

                return (
                  <li
                    key={comment.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-lg border border-slate-200 bg-card px-2.5 py-0.5 font-mono text-xs font-semibold text-ink">
                        {lineLabel}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold",
                          COMMENT_SEVERITY_STYLES[comment.severity],
                        )}
                      >
                        {COMMENT_SEVERITY_LABELS[comment.severity]}
                      </span>
                    </div>

                    <p className="mt-2.5 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {comment.body}
                    </p>

                    {comment.suggestedCode ? (
                      <div className="mt-3 overflow-hidden rounded-xl scheme-light border border-slate-200 bg-slate-900 text-slate-100 dark:border-white/10">
                        <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/60 px-3.5 py-2 text-xs">
                          <span className="font-semibold text-slate-300">
                            Suggested code
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(comment.suggestedCode!, copyKey)
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-slate-100 transition hover:bg-white/10"
                          >
                            <Icon
                              src={
                                copiedId === copyKey
                                  ? "/icons/check.svg"
                                  : "/icons/document.svg"
                              }
                              size={12}
                            />
                            {copiedId === copyKey ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-6 text-slate-100">
                          <code>{comment.suggestedCode}</code>
                        </pre>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {review.refactoredCode ? (
          <div className="overflow-hidden rounded-2xl scheme-light border border-slate-200 bg-slate-900 text-slate-100 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/60 px-4 py-2.5 sm:px-5">
              <span className="text-xs font-semibold text-slate-200">
                Refactored {languageLabel}
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(review.refactoredCode!, "refactored")
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-100 transition hover:bg-white/10"
              >
                <Icon
                  src={
                    copiedId === "refactored"
                      ? "/icons/check.svg"
                      : "/icons/document.svg"
                  }
                  size={13}
                />
                {copiedId === "refactored" ? "Copied" : "Copy code"}
              </button>
            </div>
            <pre className="max-h-112 overflow-auto p-4 font-mono text-xs leading-6 text-slate-100 sm:p-5 sm:text-sm">
              <code>{review.refactoredCode}</code>
            </pre>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <Link
            href="/dashboard/snippet"
            className={buttonStyles({ variant: "outline", size: "lg" })}
          >
            Back to snippets
          </Link>
        </div>
      </div>
    </section>
  );
}
