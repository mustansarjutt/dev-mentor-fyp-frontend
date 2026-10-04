import { cn } from "@/lib/cn";

type MaskIconProps = {
  src: string;
  className?: string;
};

export function MaskIcon({ src, className }: MaskIconProps) {
  const mask = `url(${src})`;

  return (
    <span
      aria-hidden
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className={cn(
        "inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat",
        className,
      )}
    />
  );
}
