"use client";

import { useState } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { MaskIcon } from "@/components/ui/mask-icon";
import { formatList } from "../../_lib/format";
import type { Snippet } from "../../_lib/sample-data";
import { actionButtonStyles } from "../ui/action-button";
import { Avatar } from "../ui/avatar";
import { ProgressSteps, type Step } from "../ui/progress-steps";
import { PulseDot } from "../ui/pulse-dot";
import { SectionCard } from "../ui/section-card";
import { Tag } from "../ui/tag";
import { CodeView } from "./code-view";
import { aiFindings } from "./snippet-status";
import { useSnippets } from "./snippets-provider";

export const REVIEW_PANEL_ID = "snippet-review";

function reviewSteps(snippet: Snippet): Step[] {
  const steps: Step[] = [
    { label: "Posted", status: "complete" },
    { label: "AI review", status: snippet.aiReviewed ? "complete" : "current" },
  ];
  if (snippet.review.status !== "none") {
    steps.push({
      label: "Mentor review",
      status:
        snippet.review.status === "done"
          ? "complete"
          : snippet.aiReviewed
            ? "current"
            : "upcoming",
    });
  }
  return steps;
}

export function SnippetReview() {
  const { selected: snippet } = useSnippets();
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);
  const isHelpful = helpfulIds.includes(snippet.id);
  const { review } = snippet;
  const steps = reviewSteps(snippet);
  // Mentor notes only appear once the mentor has finished the review.
  const notes = snippet.notes.filter((note) =>
    note.author === "ai" ? snippet.aiReviewed : review.status === "done",
  );
  const mentor =
    review.status === "done" || review.status === "in-progress"
      ? review.mentor
      : null;

  return (
    <SectionCard id={REVIEW_PANEL_ID} aria-labelledby="snippet-review-title">
      <FadeIn key={snippet.id}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4.5 border-b border-slate-100 px-4 py-5 sm:px-6">
          <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-2">
            <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">
              Review
            </p>
            <h2
              id="snippet-review-title"
              className="font-jakarta text-[19px] leading-6.5 font-extrabold tracking-tight text-navy text-pretty"
            >
              {snippet.title}
            </h2>
            <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-500">
              {snippet.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
              <span>{snippet.postedLabel}</span>
              {snippet.aiReviewed ? <span>· AI found {aiFindings(snippet)}</span> : null}
            </p>
          </div>
          <ProgressSteps
            label="Review progress"
            steps={steps}
            className={steps.length === 3 ? "w-full sm:w-72" : "w-full sm:w-44"}
          />
        </div>

        <div className="flex flex-col gap-4 px-4 pt-5 pb-6 sm:px-6">
          {snippet.aiReviewed ? null : (
            <p className="flex items-center gap-2.5 rounded-xl border border-sky-100 bg-sky-50 px-3.5 py-3 text-[13.5px] font-semibold text-sky-700">
              <PulseDot />
              AI is reviewing your code. This takes a few seconds.
            </p>
          )}
          <CodeView code={snippet.code} notes={notes} mentor={mentor} />
          <MentorFeedback
            snippet={snippet}
            isHelpful={isHelpful}
            onToggleHelpful={() =>
              setHelpfulIds((ids) =>
                isHelpful ? ids.filter((id) => id !== snippet.id) : [...ids, snippet.id],
              )
            }
          />
        </div>
      </FadeIn>
    </SectionCard>
  );
}

const feedbackBoxStyles =
  "flex gap-3.5 rounded-[14px] border bg-surface p-4";

type MentorFeedbackProps = {
  snippet: Snippet;
  isHelpful: boolean;
  onToggleHelpful: () => void;
};

function MentorFeedback({ snippet, isHelpful, onToggleHelpful }: MentorFeedbackProps) {
  const { review } = snippet;

  switch (review.status) {
    case "done":
      return (
        <div className={`${feedbackBoxStyles} items-start border-slate-200`}>
          <Avatar initials={review.mentor.initials} tone={review.mentor.tone} />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-bold text-navy">{review.mentor.name}</span>
              <span className="text-[12.5px] text-slate-500">{review.mentor.title}</span>
            </p>
            <blockquote className="text-sm leading-5.5 text-slate-700 text-pretty">
              “{review.summary}”
            </blockquote>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <a href="#messages" className={actionButtonStyles()}>
                Reply in chat
              </a>
              <button
                type="button"
                aria-pressed={isHelpful}
                onClick={onToggleHelpful}
                className={actionButtonStyles({
                  variant: isHelpful ? "selected" : "outline",
                })}
              >
                {isHelpful ? (
                  <>
                    <MaskIcon src="/icons/check-sm-bold.svg" className="size-3" />
                    Marked helpful
                  </>
                ) : (
                  "Mark as helpful"
                )}
              </button>
            </div>
          </div>
        </div>
      );
    case "in-progress":
      return (
        <div className={`${feedbackBoxStyles} items-center border-slate-200`}>
          <Avatar initials={review.mentor.initials} tone={review.mentor.tone} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.75">
            <p className="text-sm text-navy">
              <b className="font-bold">{review.mentor.name}</b> is reviewing your
              snippet
            </p>
            <p className="text-[12.5px] text-slate-500">
              {review.startedLabel}. You&apos;ll be notified when the review is
              ready.
            </p>
          </div>
          <PulseDot />
        </div>
      );
    case "waiting":
      return (
        <div className={`${feedbackBoxStyles} items-center border-dashed border-slate-300`}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500">
            <MaskIcon src="/icons/clock.svg" className="size-5" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.75">
            <p className="text-sm font-bold text-navy">Waiting for a mentor</p>
            <p className="text-[12.5px] leading-4.5 text-slate-500 text-pretty">
              Mentors who know {formatList(snippet.tags)} have been notified. Most
              snippets are picked up within a day.
            </p>
          </div>
        </div>
      );
    case "none":
      return null;
  }
}
