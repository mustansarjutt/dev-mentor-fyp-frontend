import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type CheckboxProps = Omit<ComponentProps<"input">, "type">;

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <span className="relative inline-flex shrink-0">
      <input
        type="checkbox"
        className={cn(
          "peer size-4 cursor-pointer appearance-none rounded-sm border border-slate-300 bg-white transition-colors outline-hidden checked:border-brand checked:bg-brand focus-visible:ring-3 focus-visible:ring-brand/20",
          className,
        )}
        {...props}
      />
      <Icon
        src="/icons/check-sm.svg"
        size={10}
        className="pointer-events-none absolute top-0.75 left-0.75 hidden peer-checked:block"
      />
    </span>
  );
}
