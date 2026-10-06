import { cn } from "@/lib/cn";
import type { Conversation } from "../../_lib/sample-data";
import { Avatar } from "../ui/avatar";
import { SectionCard, SectionHeader } from "../ui/section-card";

export function MessagesCard({ conversations }: { conversations: Conversation[] }) {
  return (
    <SectionCard id="messages" aria-labelledby="messages-title">
      <SectionHeader
        titleId="messages-title"
        title="Messages"
        tight
        action={
          <button
            type="button"
            className="cursor-pointer rounded-sm text-[13px] font-semibold text-brand outline-hidden hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            Open all
          </button>
        }
      />
      <ul className="flex flex-col px-1 pb-3 sm:px-3">
        {conversations.map((conversation) => (
          <li key={conversation.person.name}>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors outline-hidden hover:bg-surface focus-visible:bg-surface"
            >
              <Avatar
                initials={conversation.person.initials}
                tone={conversation.person.tone}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-bold text-navy">
                    {conversation.person.name}
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">
                    {conversation.timeLabel}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-[13px] leading-4.75",
                      conversation.unread > 0
                        ? "font-semibold text-slate-700"
                        : "text-slate-500",
                    )}
                  >
                    {conversation.preview}
                  </span>
                  {conversation.unread > 0 ? (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                      {conversation.unread}
                      <span className="sr-only"> unread</span>
                    </span>
                  ) : null}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
