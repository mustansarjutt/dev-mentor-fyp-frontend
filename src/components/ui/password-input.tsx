"use client";

import { useState, type ComponentProps } from "react";
import { Icon } from "./icon";
import { TextInput } from "./text-input";

type PasswordInputProps = Omit<ComponentProps<"input">, "type">;

export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextInput
      {...props}
      type={isVisible ? "text" : "password"}
      icon="/icons/lock.svg"
      trailing={
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
          className="flex cursor-pointer items-center rounded-r-lg pr-3.5 pl-2 outline-hidden focus-visible:ring-3 focus-visible:ring-brand/20"
        >
          <Icon src={isVisible ? "/icons/eye.svg" : "/icons/eye-off.svg"} />
        </button>
      }
    />
  );
}
