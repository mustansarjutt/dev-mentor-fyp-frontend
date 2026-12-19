import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/cn";
import type { SectionHeadingProps } from "@/types/common";

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
}: SectionHeadingProps) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className="inline-flex items-center gap-2 rounded-full border border-gh-border bg-gh-subtle px-3 py-1 font-mono text-xs text-gh-muted">
        <span className="size-1.5 rounded-full bg-gh-success" />
        {eyebrow}
      </p>
      <h2 className="mt-5 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-gh-fg">
        {title} <span className="text-gradient">{highlight}</span>
      </h2>
      <p className="mt-4 text-base leading-7 text-gh-muted sm:text-lg">
        {description}
      </p>
    </Reveal>
  );
}
