import { cn } from "@/lib/cn";

type TabOption<Value extends string> = {
  value: Value;
  label: string;
  count: number;
};

type SegmentedTabsProps<Value extends string> = {
  label: string;
  options: ReadonlyArray<TabOption<Value>>;
  value: Value;
  onChange: (value: Value) => void;
};

/** A pill group of filters, each showing how many items it matches. */
export function SegmentedTabs<Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedTabsProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-0.5 rounded-[10px] bg-slate-100 p-1"
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-3 text-[13px] font-semibold transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-brand/30",
              isActive
                ? "bg-white text-navy shadow-[0_1px_2px_rgb(15_23_42/0.08)]"
                : "text-slate-500 hover:text-navy",
            )}
          >
            {option.label}
            <span className="text-[11.5px] font-semibold text-slate-400">
              {option.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
