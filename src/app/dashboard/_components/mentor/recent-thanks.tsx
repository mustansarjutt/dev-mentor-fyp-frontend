import type { Thanks } from "../../_lib/sample-data";
import { Avatar } from "../ui/avatar";
import { SectionCard, SectionHeader } from "../ui/section-card";

export function RecentThanks({ thanks }: { thanks: Thanks[] }) {
  return (
    <SectionCard aria-labelledby="thanks-title">
      <SectionHeader titleId="thanks-title" title="Recent thanks" tight />
      <ul className="flex flex-col gap-3.5 px-4 pb-5 sm:px-6">
        {thanks.map((note) => (
          <li key={note.person.name} className="flex items-start gap-3">
            <Avatar initials={note.person.initials} tone={note.person.tone} size="md" />
            <div className="flex min-w-0 flex-col gap-0.75">
              <blockquote className="text-[13.5px] leading-5 text-slate-700 text-pretty">
                “{note.text}”
              </blockquote>
              <p className="text-xs text-slate-500">
                {note.person.name} · {note.timeLabel}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
