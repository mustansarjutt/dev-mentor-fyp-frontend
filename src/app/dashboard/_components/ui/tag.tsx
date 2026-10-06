import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const sizes = {
  sm: "px-2 py-0.5 text-[11.5px]",
  md: "px-2.5 py-0.75 text-xs",
};

type TagProps = {
  size?: keyof typeof sizes;
  className?: string;
  children: ReactNode;
};

/** The sky chip used for languages and frameworks. */
export function Tag({ size = "sm", className, children }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.25 rounded-md border border-sky-100 bg-sky-50 leading-4 font-semibold text-sky-700",
        sizes[size],
        className,
      )}
    >
      {children}
    </span>
  );
}
