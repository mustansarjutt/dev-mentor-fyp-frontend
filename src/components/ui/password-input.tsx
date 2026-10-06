"use client";

import { useState } from "react";
import { Icon } from "./icon";
import { TextInput, type TextInputProps } from "./text-input";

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
