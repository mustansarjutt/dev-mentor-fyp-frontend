import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { controlStyles } from "./control-styles";
import { Icon } from "./icon";

type SelectInputProps = Omit<ComponentProps<"select">, "children"> & {
  icon: string;
  placeholder: string;
  options: ReadonlyArray<{ value: string; label: string }>;
};

export function SelectInput({
  icon,
  placeholder,
  options,
  value,
  className,
  ...props
}: SelectInputProps) {
  return (
    <div className="relative">
      <Icon
        src={icon}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
      />
      <select
        value={value}
        className={cn(
          controlStyles(),
          "cursor-pointer appearance-none pr-10 pl-10.25",
          value ? "text-slate-800" : "text-slate-400",
          className,
        )}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="text-slate-800"
          >
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        src="/icons/chevron-down.svg"
        size={21}
        className="pointer-events-none absolute top-1/2 right-2.25 -translate-y-1/2 text-[#6b7280]"
      />
    </div>
  );
}
