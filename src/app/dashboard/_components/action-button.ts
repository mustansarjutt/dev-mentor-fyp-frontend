import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-brand text-white not-disabled:hover:brightness-110",
  outline:
    "border border-slate-200 bg-white text-navy not-disabled:hover:border-slate-300 not-disabled:hover:bg-slate-50",
};

const sizes = {
  lg: "h-10.5 rounded-[10px] px-4.5 text-sm",
  xl: "h-11 rounded-xl px-5 text-sm",
};

type ActionButtonOptions = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
};

/** Compact buttons for dashboard cards. Works on `<button>` and `<a>`. */
export function actionButtonStyles({
  variant = "outline",
  size = "lg",
  className,
}: ActionButtonOptions = {}) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap shadow-[0_1px_1px_rgb(0_0_0/0.05)] transition outline-hidden focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}
