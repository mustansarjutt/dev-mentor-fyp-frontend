"use client";

import { useState } from "react";
import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import { SectionCard, SectionHeader } from "../ui/section-card";
import { SegmentedTabs } from "../ui/segmented-tabs";
import { StatusPill } from "../ui/status-pill";
import { Tag } from "../ui/tag";
import { REVIEW_PANEL_ID } from "./snippet-review";
import { isInReview, reviewPills } from "./snippet-status";
import { useSnippets } from "./snippets-provider";

type Filter = "all" | "active" | "reviewed";

export function SnippetList() {
  const { snippets, selected, select } = useSnippets();
  const [filter, setFilter] = useState<Filter>("all");
  const inReview = snippets.filter(isInReview).length;
  const visible = snippets.filter((snippet) =>
    filter === "all" ? true : (filter === "active") === isInReview(snippet),
  );

  function handleSelect(id: string) {
    select(id);
    // On narrow screens the review sits below the list, out of sight.
    const panel = document.getElementById(REVIEW_PANEL_ID);
    if (panel && panel.getBoundingClientRect().top > window.innerHeight - 80) {
      panel.scrollIntoView({ block: "start" });
    }
  }

  return (
    <SectionCard id="snippets" aria-labelledby="snippets-title">
      <SectionHeader
        titleId="snippets-title"
        title="Your snippets"
        description="Follow each snippet from AI review to mentor feedback."
        action={
          <SegmentedTabs
            label="Filter snippets"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: snippets.length },
              { value: "active", label: "In review", count: inReview },
              {
                value: "reviewed",
                label: "Reviewed",
                count: snippets.length - inReview,
              },
            ]}
          />
        }
      />

      {visible.length > 0 ? (
        <ul className="flex flex-col gap-1 px-2 pb-3 sm:px-3">
          {visible.map((snippet) => {
            const isSelected = snippet.id === selected.id;
            return (
              <li key={snippet.id}>
                <button
                  type="button"
                  aria-current={isSelected || undefined}
                  aria-controls={REVIEW_PANEL_ID}
                  onClick={() => handleSelect(snippet.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-xl border p-3 text-left transition-colors outline-hidden hover:bg-surface focus-visible:ring-2 focus-visible:ring-brand/30",
                    isSelected
                      ? "border-brand/30 bg-surface"
                      : "border-transparent bg-white",
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <MaskIcon src="/icons/code.svg" className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-[1_1_12.5rem] flex-col gap-1.5">
                    <span className="line-clamp-2 text-[14.5px] leading-5 font-bold text-navy">
                      {snippet.title}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      {snippet.tags.map((tag) => (
                        <Tag key={tag}>{tag}</Tag>
                      ))}
                      <span className="text-[12.5px] text-slate-500">
                        {snippet.postedLabel}
                      </span>
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {reviewPills(snippet).map((pill) => (
                      <StatusPill key={pill.label} tone={pill.tone}>
                        {pill.label}
                      </StatusPill>
                    ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-3 pt-3 pb-8 text-center text-[13.5px] text-slate-500">
          {filter === "active"
            ? "Nothing is waiting on a review right now."
            : "No reviewed snippets yet."}
        </p>
      )}
    </SectionCard>
  );
}
