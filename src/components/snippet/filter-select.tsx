import { Icon } from "@/components/ui/icon";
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
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-slate-600"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          src={icon}
          size={16}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
        />
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="h-10.5 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-card pr-9 pl-10 text-sm font-medium text-slate-700 transition outline-hidden hover:border-slate-300 focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"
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
          size={18}
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-500"
        />
      </div>
    </div>
  );
}
