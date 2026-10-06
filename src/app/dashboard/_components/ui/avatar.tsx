import { cn } from "@/lib/cn";
import type { AvatarTone } from "../../_lib/sample-data";

const tones: Record<AvatarTone, string> = {
  brand: "bg-brand",
  light: "bg-brand-light",
  deep: "bg-brand-deep",
  navy: "bg-navy",
  sky: "bg-sky-700",
};

const sizes = {
  xs: "size-5.5 text-[9.5px]",
  sm: "size-7 text-[10.5px]",
  md: "size-8 text-[11px]",
  "md-lg": "size-9 text-[12.5px]",
  lg: "size-10 text-[13px]",
  xl: "size-13 text-[17px]",
};

type AvatarProps = {
  initials: string;
  tone?: AvatarTone;
  size?: keyof typeof sizes;
  className?: string;
};

/** Initials in a coloured circle. Decorative, so show the name beside it. */
export function Avatar({
  initials,
  tone = "light",
  size = "lg",
  className,
}: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold text-white",
        tones[tone],
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
