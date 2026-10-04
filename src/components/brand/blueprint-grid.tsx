import { cn } from "@/lib/cn";
const GRID_MASK = "url(/images/auth-grid-mask.svg)";

export function BlueprintGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      style={{ maskImage: GRID_MASK, WebkitMaskImage: GRID_MASK }}
      className={cn(
        "pointer-events-none absolute h-220.5 w-272.75 bg-blueprint mask-size-[100%_100%] mask-no-repeat",
        className,
      )}
    />
  );
}
