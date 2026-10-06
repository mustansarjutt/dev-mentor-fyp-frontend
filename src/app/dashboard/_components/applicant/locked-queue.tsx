import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import { formatList } from "../../_lib/format";
import { SectionCard } from "../ui/section-card";

const PLACEHOLDER_ROWS = [
  ["w-[62%]", "w-[38%]"],
  ["w-[48%]", "w-[30%]"],
  ["w-[56%]", "w-[42%]"],
];

/** A preview of the review queue that opens once the mentor is approved. */
export function LockedQueue({ expertise }: { expertise: string[] }) {
  return (
    <SectionCard
      aria-labelledby="locked-queue-title"
      className="gap-4 px-4 pt-5 pb-6 sm:px-6"
    >
      <div className="flex items-start gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <MaskIcon src="/icons/lock.svg" className="size-4.5" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2
            id="locked-queue-title"
            className="font-jakarta text-[17px] leading-6 font-bold tracking-tight text-navy"
          >
            Review queue
          </h2>
          <p className="text-[13px] leading-4.75 text-slate-500 text-pretty">
            Opens once you&apos;re verified.
            {expertise.length > 0
              ? ` Snippets in ${formatList(expertise)} will show up here.`
              : null}
          </p>
        </div>
      </div>
      <ul aria-hidden className="flex flex-col gap-2">
        {PLACEHOLDER_ROWS.map(([title, meta]) => (
          <li
            key={title}
            className="flex items-center gap-3 rounded-xl border border-dashed border-slate-200 p-3"
          >
            <span className="size-9 shrink-0 rounded-full bg-slate-100" />
            <span className="flex flex-1 flex-col gap-2">
              <span className={cn("h-2.5 rounded-[5px] bg-slate-100", title)} />
              <span className={cn("h-2 rounded-sm bg-slate-100", meta)} />
            </span>
            <span className="h-7.5 w-21 shrink-0 rounded-[9px] bg-slate-100" />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
