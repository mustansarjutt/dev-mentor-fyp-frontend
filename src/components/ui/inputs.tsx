"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type {
  PasswordInputProps,
  SelectInputProps,
  TextInputProps,
} from "@/types/common";
import { Icon } from "./icon";

export const GH_CONTROL_BASE =
  "rounded-md border border-gh-border bg-gh-canvas outline-hidden transition placeholder:text-gh-muted/70 focus:border-gh-accent focus:ring-3 focus:ring-gh-accent/30 aria-[invalid=true]:border-gh-danger aria-[invalid=true]:focus:ring-gh-danger/30 disabled:cursor-not-allowed disabled:bg-gh-subtle disabled:opacity-70";

export const GH_CONTROL = `${GH_CONTROL_BASE} w-full text-sm text-gh-fg`;

export function TextInput({
  icon,
  appearance = "default",
  trailing,
  className,
  ...props
}: TextInputProps) {
  return (
    <div className="relative">
      <Icon
        src={icon}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gh-muted"
      />
      <input
        className={cn(
          GH_CONTROL,
          appearance === "auth" ? "h-11" : "h-9",
          "pl-10.25",
          trailing ? "pr-10.25" : "pr-3.25",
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
          className="flex cursor-pointer items-center rounded-r-md pr-3.5 pl-2 outline-hidden focus-visible:ring-3 focus-visible:ring-gh-accent/30"
        >
          <Icon
            src={isVisible ? "/icons/eye.svg" : "/icons/eye-off.svg"}
            className="text-gh-muted"
          />
        </button>
      }
    />
  );
}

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
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gh-muted"
      />
      <select
        value={value}
        className={cn(
          GH_CONTROL_BASE,
          "h-9 w-full cursor-pointer appearance-none pr-10 pl-10.25 text-sm",
          value ? "text-gh-fg" : "text-gh-muted",
          className,
        )}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-gh-fg">
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        src="/icons/chevron-down.svg"
        size={18}
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-gh-muted"
      />
    </div>
  );
}
