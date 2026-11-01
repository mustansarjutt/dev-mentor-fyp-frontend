"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./common/icon";

const controlBase =
  "w-full border bg-white outline-hidden transition placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15";

const controlSizes = {
  md: "h-[42px] rounded-lg border-slate-200 text-sm leading-5",
  lg: "h-12 rounded-xl border-slate-200 text-sm",
  xl: "h-13 rounded-xl border-slate-300 text-[15px]",
};

type ControlSize = keyof typeof controlSizes;

function controlStyles(size: ControlSize = "md") {
  return `${controlBase} ${controlSizes[size]}`;
}

const layouts: Record<
  ControlSize,
  { icon: string; withIcon: string; withTrailing: string; plain: string }
> = {
  md: {
    icon: "left-3.5",
    withIcon: "pl-10.25",
    withTrailing: "pr-10.25",
    plain: "pr-3.25",
  },
  lg: {
    icon: "left-3.5",
    withIcon: "pl-11.25",
    withTrailing: "pr-11.25",
    plain: "pr-4.25",
  },
  xl: {
    icon: "left-4",
    withIcon: "pl-11.25",
    withTrailing: "pr-11.25",
    plain: "pr-4.25",
  },
};

export type TextInputProps = Omit<ComponentProps<"input">, "size"> & {
  icon: string;
  iconSize?: number;
  size?: ControlSize;
  trailing?: ReactNode;
};

export function TextInput({
  icon,
  iconSize,
  size = "md",
  trailing,
  className,
  ...props
}: TextInputProps) {
  const layout = layouts[size];

  return (
    <div className="relative">
      <Icon
        src={icon}
        size={iconSize}
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400",
          layout.icon,
        )}
      />
      <input
        className={cn(
          controlStyles(size),
          "text-slate-800",
          layout.withIcon,
          trailing ? layout.withTrailing : layout.plain,
          className,
        )}
        {...props}
      />
      {trailing ? (
        <div className="absolute inset-y-0 right-0 flex">{trailing}</div>
      ) : null}
    </div>
  );
}

type PasswordInputProps = Omit<TextInputProps, "type" | "icon" | "trailing"> & {
  icon?: string;
};

export function PasswordInput({
  icon = "/icons/lock.svg",
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextInput
      {...props}
      type={isVisible ? "text" : "password"}
      icon={icon}
      trailing={
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
          className="flex cursor-pointer items-center rounded-r-lg pr-3.5 pl-2 outline-hidden focus-visible:ring-3 focus-visible:ring-brand/20"
        >
          <Icon
            src={isVisible ? "/icons/eye.svg" : "/icons/eye-off.svg"}
            className="text-slate-400"
          />
        </button>
      }
    />
  );
}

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
