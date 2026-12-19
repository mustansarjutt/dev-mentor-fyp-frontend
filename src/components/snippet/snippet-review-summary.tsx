"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GH_LABEL, GH_TONES } from "@/constants/common";
import {
  COMMENT_SEVERITY_LABELS,
  COMMENT_SEVERITY_STYLES,
  REVIEW_VERDICT_DECISIONS,
  REVIEW_VERDICT_LABELS,
  REVIEW_VERDICT_STYLES,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import { getSnippetLines } from "@/lib/snippet";
import type { ReviewInlineComment, SnippetReview } from "@/types/snippet";
import {
  CodeLines,
  CopyButton,
  formatSnippetDate,
  getParticipantName,
  ParticipantAvatar,
} from "./snippet-ui";

interface SnippetReviewSummaryProps {
  review: SnippetReview;
  code: string;
  languageLabel: string;
}

const TIMELINE_BADGE =
  "relative z-10 ml-1 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-gh-canvas";

export function SnippetReviewSummary({
  review,
  code,
  languageLabel,
}: SnippetReviewSummaryProps) {
  const decision = REVIEW_VERDICT_DECISIONS[review.verdict];
  const reviewer = getParticipantName(review.mentor, "Mentor");
  const reviewedDate = formatSnippetDate(review.createdAt);
  const lines = getSnippetLines(code);

  return (
    <section aria-labelledby="mentor-review-heading" className="mt-8">
      <h2
        id="mentor-review-heading"
        className="mb-4 flex items-center gap-2 text-base font-semibold text-gh-fg"
      >
        <Icon src="/icons/git-pull-request.svg" className="text-gh-muted" />
        Mentor review
      </h2>

      <ol className="relative space-y-5 before:absolute before:inset-y-0 before:left-5 before:w-0.5 before:-translate-x-1/2 before:bg-gh-border">
        <li className="relative flex items-center gap-3">
          <span className={cn(TIMELINE_BADGE, decision.badge, "text-white")}>
            <Icon src={decision.icon} />
          </span>
          <p className="min-w-0 text-sm text-gh-muted">
            <span className="font-semibold text-gh-fg">{reviewer}</span>{" "}
            {decision.action}
            {reviewedDate ? (
              <>
                {" "}
                on <time dateTime={review.createdAt}>{reviewedDate}</time>
              </>
            ) : null}
          </p>
        </li>

        <li className="relative flex gap-3">
          <ParticipantAvatar
            participant={review.mentor}
            className="relative z-10 size-10 text-xs ring-4 ring-gh-canvas"
          />
          <div className="min-w-0 flex-1 overflow-hidden rounded-md border border-gh-border bg-gh-canvas">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-4 py-2 text-sm">
              <p className="text-gh-muted">
                <span className="font-semibold text-gh-fg">{reviewer}</span>{" "}
                left a review
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={cn(GH_LABEL, GH_TONES.neutral)}>Mentor</span>
                <span
                  className={cn(GH_LABEL, REVIEW_VERDICT_STYLES[review.verdict])}
                >
                  {REVIEW_VERDICT_LABELS[review.verdict]}
                </span>
              </div>
            </div>

            <div className="divide-y divide-gh-border text-sm leading-6 text-gh-fg">
              <p className="px-4 py-3 whitespace-pre-wrap wrap-break-word">
                {review.summary}
              </p>
              {review.strengths ? (
                <ReviewSection
                  icon="/icons/check.svg"
                  title="Strengths"
                  className="text-gh-success"
                  text={review.strengths}
                />
              ) : null}
              {review.improvements ? (
                <ReviewSection
                  icon="/icons/pencil.svg"
                  title="Areas for improvement"
                  className="text-gh-attention"
                  text={review.improvements}
                />
              ) : null}
            </div>
          </div>
        </li>

        {review.inlineComments.map((comment) => (
          <li key={comment.id} className="relative pl-13">
            <ReviewThread
              comment={comment}
              review={review}
              lines={lines}
              languageLabel={languageLabel}
            />
          </li>
        ))}

        {review.refactoredCode ? (
          <li className="relative flex gap-3">
            <span
              className={cn(
                TIMELINE_BADGE,
                "border border-gh-border bg-gh-subtle text-gh-muted",
              )}
            >
              <Icon src="/icons/code.svg" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="pt-1.5 text-sm text-gh-muted">
                <span className="font-semibold text-gh-fg">{reviewer}</span>{" "}
                shared a refactored version
              </p>
              <div className="mt-2 overflow-hidden rounded-md border border-gh-border bg-gh-canvas">
                <div className="flex items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-3 py-1.5">
                  <span className="text-xs font-semibold text-gh-fg">
                    Refactored {languageLabel}
                  </span>
                  <CopyButton text={review.refactoredCode} label="Copy code" />
                </div>
                <CodeLines
                  lines={getSnippetLines(review.refactoredCode)}
                  className="max-h-112"
                />
              </div>
            </div>
          </li>
        ) : null}
      </ol>

      <div className="mt-6 flex justify-end border-t border-gh-border pt-4">
        <Link href="/dashboard/snippet" className={buttonStyles()}>
          Back to snippets
        </Link>
      </div>
    </section>
  );
}

function ReviewSection({
  icon,
  title,
  className,
  text,
}: {
  icon: string;
  title: string;
  className: string;
  text: string;
}) {
  return (
    <div className="px-4 py-3">
      <h3
        className={cn(
          "flex items-center gap-1.5 text-sm font-semibold",
          className,
        )}
      >
        <Icon src={icon} size={14} />
        {title}
      </h3>
      <p className="mt-1 whitespace-pre-wrap wrap-break-word">{text}</p>
    </div>
  );
}

function ReviewThread({
  comment,
  review,
  lines,
  languageLabel,
}: {
  comment: ReviewInlineComment;
  review: SnippetReview;
  lines: string[];
  languageLabel: string;
}) {
  const excerpt = lines.slice(comment.startLine - 1, comment.endLine);
  const lineLabel =
    comment.startLine === comment.endLine
      ? `Line ${comment.startLine}`
      : `Lines ${comment.startLine}–${comment.endLine}`;

  return (
    <div className="overflow-hidden rounded-md border border-gh-border bg-gh-canvas">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gh-fg">
          <Icon src="/icons/code.svg" size={14} className="text-gh-muted" />
          {languageLabel}
          <span className="font-mono font-normal text-gh-muted">
            {lineLabel}
          </span>
        </span>
        <span className={cn(GH_LABEL, COMMENT_SEVERITY_STYLES[comment.severity])}>
          {COMMENT_SEVERITY_LABELS[comment.severity]}
        </span>
      </div>

      {excerpt.length > 0 ? (
        <CodeLines
          lines={excerpt}
          start={comment.startLine}
          className="max-h-60 bg-gh-attention/5"
        />
      ) : null}

      <div className="flex gap-2.5 border-t border-gh-border p-3">
        <ParticipantAvatar
          participant={review.mentor}
          className="size-6 text-[9px]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gh-fg">
            {getParticipantName(review.mentor, "Mentor")}
          </p>
          <p className="mt-0.5 text-sm leading-6 whitespace-pre-wrap wrap-break-word text-gh-fg">
            {comment.body}
          </p>

          {comment.suggestedCode ? (
            <div className="mt-3 overflow-hidden rounded-md border border-gh-border">
              <div className="flex items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-3 py-1.5">
                <span className="text-xs font-semibold text-gh-muted">
                  Suggested change
                </span>
                <CopyButton text={comment.suggestedCode} />
              </div>
              <div className="overflow-x-auto font-mono text-xs leading-5 text-gh-fg">
                <div className="min-w-max py-1">
                  <div role="group" aria-label="Current code">
                    {excerpt.map((line, index) => (
                      <DiffLine key={`old-${index}`} sign="-" line={line} />
                    ))}
                  </div>
                  <div role="group" aria-label="Suggested code">
                    {getSnippetLines(comment.suggestedCode).map((line, index) => (
                      <DiffLine key={`new-${index}`} sign="+" line={line} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DiffLine({ sign, line }: { sign: "-" | "+"; line: string }) {
  const isAdded = sign === "+";

  return (
    <div className={cn("flex", isAdded ? "bg-gh-success/15" : "bg-gh-danger/10")}>
      <span
        aria-hidden
        className={cn(
          "w-8 shrink-0 text-center select-none",
          isAdded ? "text-gh-success" : "text-gh-danger",
        )}
      >
        {sign}
      </span>
      <span className="pr-4 whitespace-pre">{line || " "}</span>
    </div>
  );
}
