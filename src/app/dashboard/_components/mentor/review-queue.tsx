"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { findingsLabel } from "../../_lib/format";
import { REVIEW_QUEUE, matchQueue } from "../../_lib/sample-data";
import { actionButtonStyles } from "../ui/action-button";
import { Avatar } from "../ui/avatar";
import { PulseDot } from "../ui/pulse-dot";
import { SectionCard, SectionHeader } from "../ui/section-card";
import { SegmentedTabs } from "../ui/segmented-tabs";
import { Tag } from "../ui/tag";

type Tab = "matched" | "all";

export function ReviewQueue({ expertise }: { expertise: string[] }) {
  const matched = matchQueue(expertise);
  const [tab, setTab] = useState<Tab>(matched.length > 0 ? "matched" : "all");
  const [startedIds, setStartedIds] = useState<string[]>([]);
  const items = tab === "matched" ? matched : REVIEW_QUEUE;

  return (
    <SectionCard id="queue" aria-labelledby="queue-title">
      <SectionHeader
        titleId="queue-title"
        title="Review queue"
        description="Each snippet has already had an AI pass."
        action={
          <SegmentedTabs
            label="Queue filter"
            value={tab}
            onChange={setTab}
            options={[
              { value: "matched", label: "Matched to you", count: matched.length },
              { value: "all", label: "All open", count: REVIEW_QUEUE.length },
            ]}
          />
        }
      />

      {items.length > 0 ? (
        <ul className="flex flex-col gap-1 px-2 pb-3 sm:px-3">
          {items.map((item) => {
            const isStarted = startedIds.includes(item.id);
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-xl p-3 transition-colors hover:bg-surface"
              >
                <Avatar initials={item.author.initials} tone={item.author.tone} />
                <div className="flex min-w-0 flex-[1_1_13.75rem] flex-col gap-1.5">
                  <p className="line-clamp-2 text-[14.5px] leading-5 font-bold text-navy">
                    {item.title}
                  </p>
                  <p className="flex flex-wrap items-center gap-1.5">
                    {item.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                    <span className="text-[12.5px] text-slate-500">
                      {item.author.name} · waiting {item.waitingLabel}
                    </span>
                  </p>
                </div>
                <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-semibold whitespace-nowrap text-slate-600">
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 rounded-full",
                      item.bugs > 0 ? "bg-rose-500" : "bg-brand-light",
                    )}
                  />
                  AI: {findingsLabel(item.bugs, item.suggestions)}
                </span>
                {isStarted ? (
                  <span className="inline-flex h-8.5 items-center gap-1.75 rounded-[9px] border border-slate-200 bg-white px-3 text-[13px] font-semibold whitespace-nowrap text-slate-700">
                    <PulseDot />
                    In progress
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStartedIds((ids) => [...ids, item.id])}
                    className={actionButtonStyles({ variant: "primary" })}
                  >
                    Start review
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-4 pt-3 pb-8 text-center text-[13.5px] text-slate-500 sm:px-6">
          Nothing in the queue matches your stack right now. Check{" "}
          <button
            type="button"
            onClick={() => setTab("all")}
            className="cursor-pointer font-semibold text-brand underline-offset-2 hover:underline"
          >
            All open
          </button>{" "}
          to help with something new.
        </p>
      )}
    </SectionCard>
  );
}
