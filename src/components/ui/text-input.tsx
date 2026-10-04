import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { controlStyles } from "./control-styles";
import { Icon } from "./icon";

type TextInputProps = ComponentProps<"input"> & {
  icon: string;
  trailing?: ReactNode;
};

export function TextInput({
  icon,
  trailing,
  className,
  ...props
}: TextInputProps) {
  return (
    <div className="relative">
      <Icon
        src={icon}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
      />
      <input
        className={cn(
          controlStyles,
          "pl-10.25 text-slate-800",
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
