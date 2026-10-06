import type { Thread } from "../../_lib/sample-data";
import { actionButtonStyles } from "../ui/action-button";
import { SectionCard, SectionHeader } from "../ui/section-card";
import { Tag } from "../ui/tag";

type CommunityThreadsProps = {
  threads: Thread[];
  description: string;
};

export function CommunityThreads({ threads, description }: CommunityThreadsProps) {
  return (
    <SectionCard id="community" aria-labelledby="community-title">
      <SectionHeader
        titleId="community-title"
        title="Community"
        description={description}
        tight
        action={
          <button type="button" className={actionButtonStyles({ size: "sm" })}>
            Ask a question
          </button>
        }
      />
      <ul className="flex flex-col px-1 pb-3 sm:px-3">
        {threads.map((thread) => (
          <li key={thread.id}>
            <button
              type="button"
              className="flex w-full cursor-pointer flex-col gap-2 rounded-xl p-3 text-left transition-colors outline-hidden hover:bg-surface focus-visible:bg-surface"
            >
              <span className="text-sm leading-5 font-semibold text-navy text-pretty">
                {thread.title}
              </span>
              <span className="flex flex-wrap items-center gap-1.5">
                {thread.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
                <span className="text-[12.5px] text-slate-500">{thread.meta}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
