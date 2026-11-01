import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary:
    "bg-brand text-white shadow-[0_1px_1px_rgb(0_0_0/0.05)] enabled:hover:brightness-110",
  deep: "bg-brand-deep text-white shadow-[0_1px_1px_rgb(0_0_0/0.05)] enabled:hover:brightness-110",
  strong:
    "bg-brand-strong text-white shadow-[0_1px_1px_rgb(0_0_0/0.05)] enabled:hover:brightness-110",
  outline:
    "border border-slate-200 bg-white text-navy shadow-[0_1px_1px_rgb(0_0_0/0.05)] enabled:hover:border-slate-300 enabled:hover:bg-slate-50",
  secondary:
    "border border-slate-200 bg-white text-ink enabled:hover:border-slate-300 enabled:hover:bg-slate-50",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  loading?: boolean;
  loadingContent?: ReactNode;
};

export function Button({
  variant = "primary",
  loading = false,
  loadingContent,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const showSpinner = loading && !loadingContent;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex h-13.5 w-full cursor-pointer items-center justify-center transition duration-200 outline-hidden focus-visible:ring-4 focus-visible:ring-brand/25 enabled:active:scale-[0.99]",
        variants[variant],
        loading
          ? "disabled:cursor-wait"
          : "disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center gap-[inherit]",
          showSpinner && "invisible",
        )}
      >
        {loading && loadingContent ? loadingContent : children}
      </span>
      {showSpinner ? (
        <span
          aria-hidden
          className="absolute size-5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : null}
    </button>
  );
}

const compactSizes = {
  lg: "h-10.5 rounded-[10px] px-4.5 text-sm",
  xl: "h-11 rounded-xl px-5 text-sm",
};

export function buttonStyles({
  variant = "outline",
  size = "lg",
  className,
}: {
  variant?: "primary" | "outline";
  size?: keyof typeof compactSizes;
  className?: string;
} = {}) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap shadow-[0_1px_1px_rgb(0_0_0/0.05)] transition outline-hidden focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    compactSizes[size],
    className,
  );
}
