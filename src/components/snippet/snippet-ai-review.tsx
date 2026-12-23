"use client";

import type { ReactNode } from "react";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Icon } from "@/components/ui/icon";
import type { SnippetDetail } from "@/types/snippet";
import { ReviewTimeline } from "./snippet-review-summary";
import { MarkdownText } from "./snippet-ui";

export function SnippetAiReview({
  snippet,
  languageLabel,
  action,
}: {
  snippet: SnippetDetail;
  languageLabel: string;
  action?: ReactNode;
}) {
  const { aiReview } = snippet;

  if (snippet.status === "PENDING_AI") {
    return (
      <Flash
        tone="accent"
        icon="/icons/spinner.svg"
        iconClassName="motion-safe:animate-spin"
        role="status"
        className="mt-6"
      >
        <h2 className="font-semibold">
          {aiReview?.status === "PROCESSING"
            ? "AI is reviewing your code…"
            : "Waiting for AI review…"}
        </h2>
        <p className="text-gh-muted">
          Most reviews finish within a minute. This page updates as soon as the
          review is ready.
        </p>
      </Flash>
    );
  }

  if (!aiReview) return null;

  if (aiReview.status === "FAILED") {
    return (
      <Flash
        tone="attention"
        icon="/icons/alert-circle.svg"
        role="status"
        className="mt-6"
        action={action}
      >
        <h2 className="font-semibold">AI review unavailable</h2>
        <p className="text-gh-muted">
          The AI couldn&apos;t review this snippet. Mentors can still review it.
        </p>
      </Flash>
    );
  }

  if (snippet.status === "REJECTED") {
    return (
      <Flash
        tone="danger"
        icon="/icons/alert-circle.svg"
        role="status"
        className="mt-6"
        action={action}
      >
        <h2 className="font-semibold">The AI review rejected this snippet</h2>
        {aiReview.rejectionReason ? <p>{aiReview.rejectionReason}</p> : null}
        {aiReview.summary && aiReview.summary !== aiReview.rejectionReason ? (
          <MarkdownText text={aiReview.summary} className="text-gh-muted" />
        ) : null}
        <p className="text-gh-muted">
          Fix the snippet, then resubmit it for review.
        </p>
      </Flash>
    );
  }

  if (aiReview.status !== "COMPLETED" || !aiReview.verdict) return null;

  return (
    <section aria-labelledby="ai-review-heading" className="mt-8">
      <h2
        id="ai-review-heading"
        className="mb-4 flex items-center gap-2 text-base font-semibold text-gh-fg"
      >
        <Icon src="/icons/git-pull-request.svg" className="text-gh-muted" />
        AI review
      </h2>

      <ReviewTimeline
        review={{
          verdict: aiReview.verdict,
          summary: aiReview.summary ?? "",
          strengths: aiReview.strengths,
          improvements: aiReview.improvements,
          refactoredCode: aiReview.refactoredCode,
          createdAt: aiReview.completedAt ?? aiReview.createdAt,
          inlineComments: aiReview.inlineComments,
        }}
        reviewer={null}
        isAi
        score={aiReview.score}
        code={snippet.code}
        languageLabel={languageLabel}
      />
    </section>
  );
}
