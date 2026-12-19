import { cn } from "@/lib/cn";
import { GH_BUTTON_STYLES, variants } from "@/constants/common";
import type { ButtonProps, ButtonSize, ButtonVariant } from "@/types/common";

const BUTTON_BASE =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-semibold whitespace-nowrap transition outline-hidden focus-visible:ring-3 focus-visible:ring-gh-accent/30";

const sizes: Record<ButtonSize, string> = {
  sm: "h-7 gap-1.5 px-2.5 text-xs",
  md: "h-9 gap-2 px-4 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  appearance = "default",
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
        "relative",
        appearance === "auth"
          ? cn(
              GH_BUTTON_STYLES[variant === "secondary" ? "secondary" : "primary"],
              "w-full cursor-pointer enabled:active:scale-[0.99]",
            )
          : cn(BUTTON_BASE, variants[variant], sizes[size]),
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

export function buttonStyles({
  variant = "outline",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    BUTTON_BASE,
    variants[variant],
    sizes[size],
    "disabled:cursor-not-allowed disabled:opacity-60",
    className,
  );
}
