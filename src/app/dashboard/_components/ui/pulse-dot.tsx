import { cn } from "@/lib/cn";

/** A pinging dot that marks something as in progress. */
export function PulseDot({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex size-2 shrink-0", className)}>
      <span className="absolute inset-0 animate-ping rounded-full bg-brand-light motion-reduce:animate-none" />
      <span className="relative size-2 rounded-full bg-brand-light" />
    </span>
  );
}
