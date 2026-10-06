import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { PulseDot } from "./pulse-dot";

export type StatusTone = "complete" | "progress" | "waiting" | "notice" | "alert";

const tones: Record<StatusTone, string> = {
  complete: "border-sky-100 bg-sky-50 pr-2.5 pl-1.25 text-sky-700",
  progress: "border-slate-200 bg-white pr-2.5 pl-2.25 text-slate-700",
  waiting: "border-slate-100 bg-slate-100 pr-2.5 pl-2.25 text-slate-500",
  notice: "border-sky-100 bg-sky-50 pr-2.75 pl-2.25 text-sky-700",
  alert: "border-rose-200 bg-rose-50 pr-2.75 pl-2.25 text-rose-600",
};

function Marker({ tone }: { tone: StatusTone }) {
  switch (tone) {
    case "complete":
      return (
        <span className="flex size-4 items-center justify-center rounded-full bg-brand">
          <Icon src="/icons/check.svg" size={10} className="text-white" />
        </span>
      );
    case "waiting":
      return (
        <span
          aria-hidden
          className="size-2 rounded-full border-[1.5px] border-slate-400"
        />
      );
    case "alert":
      return <span aria-hidden className="size-2 rounded-full bg-rose-500" />;
    default:
      return <PulseDot />;
  }
}

type StatusPillProps = {
  tone: StatusTone;
  className?: string;
  children: ReactNode;
};

export function StatusPill({ tone, className, children }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6.5 items-center gap-1.75 rounded-full border text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      <Marker tone={tone} />
      {children}
    </span>
  );
}
