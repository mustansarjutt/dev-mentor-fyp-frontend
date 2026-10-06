import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { controlStyles, type ControlSize } from "./control-styles";
import { Icon } from "./icon";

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
