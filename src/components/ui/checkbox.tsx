import { cn } from "@/lib/cn";
import type { CheckboxProps } from "@/types/common";
import { Icon } from "./icon";

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <span className="relative inline-flex shrink-0">
      <input
        type="checkbox"
        className={cn(
          "peer size-4 cursor-pointer appearance-none rounded-sm border border-slate-300 bg-white transition-colors outline-hidden checked:border-brand checked:bg-brand focus-visible:ring-3 focus-visible:ring-brand/20 aria-invalid:border-rose-500 aria-invalid:focus-visible:ring-rose-500/20",
          className,
        )}
        {...props}
      />
      <Icon
        src="/icons/check.svg"
        size={10}
        className="pointer-events-none invisible absolute top-0.75 left-0.75 text-white peer-checked:visible"
      />
    </span>
  );
}
