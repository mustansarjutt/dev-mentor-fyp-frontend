import { Icon } from "@/components/ui/icon";
import { GH_CONTROL_BASE } from "@/components/ui/inputs";
import { cn } from "@/lib/cn";
import type { FilterSelectProps } from "@/types/snippet";

export function FilterSelect({
  id,
  label,
  icon,
  value,
  allLabel,
  options,
  disabled = false,
  onChange,
}: FilterSelectProps) {
  return (
    <div className="relative min-w-36 flex-1 sm:flex-none">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Icon
        src={icon}
        size={14}
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gh-muted"
      />
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          GH_CONTROL_BASE,
          "h-8 w-full cursor-pointer appearance-none pr-8 pl-8 text-sm font-medium text-gh-fg hover:border-gh-neutral sm:w-44",
        )}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        src="/icons/chevron-down.svg"
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-gh-muted"
      />
    </div>
  );
}
