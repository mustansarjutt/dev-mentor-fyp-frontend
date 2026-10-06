"use client";

import { plural } from "../../_lib/format";
import { ACTIVITY_WEEK, JUNIOR_STREAK_DAYS } from "../../_lib/sample-data";
import { StreakWeek } from "../ui/streak-week";
import { isInReview } from "./snippet-status";
import { useSnippets } from "./snippets-provider";

const tileStyles =
  "flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-4 sm:px-5 sm:py-4.5";
const labelStyles = "text-[13px] font-semibold text-slate-500";
const valueStyles =
  "font-jakarta text-2xl leading-tight font-extrabold text-navy sm:text-[28px]";
const noteStyles = "text-[12.5px] text-slate-500";

export function JuniorStats({ joinedLabel }: { joinedLabel: string }) {
  const { snippets } = useSnippets();
  const mentorReviews = snippets.filter(
    (snippet) => snippet.review.status === "done",
  ).length;
  const aiReviews = snippets.filter((snippet) => snippet.aiReviewed).length;

  const stats = [
    {
      label: "In review",
      value: snippets.filter(isInReview).length,
      note: "Waiting on AI or a mentor",
    },
    {
      label: "Reviews received",
      value: aiReviews + mentorReviews,
      note: `${plural(mentorReviews, "review")} from mentors`,
    },
    {
      label: "Snippets posted",
      value: snippets.length,
      note: `Since ${joinedLabel}`,
    },
  ];

  return (
    <section aria-label="Your activity">
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={tileStyles}>
            <dt className={labelStyles}>{stat.label}</dt>
            <dd className={valueStyles}>{stat.value}</dd>
            <dd className={noteStyles}>{stat.note}</dd>
          </div>
        ))}
        <div className={tileStyles}>
          <dt className={labelStyles}>Activity streak</dt>
          <dd className={valueStyles}>{plural(JUNIOR_STREAK_DAYS, "day")}</dd>
          <dd>
            <StreakWeek days={ACTIVITY_WEEK.junior} className="mt-1" />
          </dd>
        </div>
      </dl>
    </section>
  );
}

/** The header line, kept live so a newly posted snippet is counted. */
export function JuniorSummary({ unreadMessages }: { unreadMessages: number }) {
  const { snippets } = useSnippets();
  const inReview = snippets.filter(isInReview).length;
  const reviews =
    inReview === 0
      ? "None of your snippets are waiting on a review"
      : `${plural(inReview, "snippet")} ${inReview === 1 ? "is" : "are"} in review`;

  return unreadMessages > 0
    ? `${reviews} and you have ${plural(unreadMessages, "unread message")}.`
    : `${reviews}.`;
}
