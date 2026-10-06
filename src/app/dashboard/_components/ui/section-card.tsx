import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionCard({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "flex scroll-mt-6 flex-col rounded-2xl border border-slate-200 bg-white",
        className,
      )}
      {...props}
    />
  );
}

type SectionHeaderProps = {
  title: ReactNode;
  titleId?: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Less space below, for cards whose list rows carry their own padding. */
  tight?: boolean;
};

export function SectionHeader({
  title,
  titleId,
  description,
  action,
  tight = false,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-6",
        tight ? "pb-2.5" : "pb-3.5",
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2
          id={titleId}
          className="font-jakarta text-[17px] leading-6 font-bold tracking-tight text-navy"
        >
          {title}
        </h2>
        {description ? (
          <p className="text-[13px] leading-4.5 text-slate-500 text-pretty">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
