import { cn } from "@/lib/cn";

type IconProps = {
  src: string;
  size?: number;
  className?: string;
};

export function Icon({ src, size = 16, className }: IconProps) {
  const mask = `url(${src})`;

  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
      className={cn(
        "inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat",
        className,
      )}
    />
  );
}
