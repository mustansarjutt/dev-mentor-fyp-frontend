import Image from "next/image";
import { cn } from "@/lib/cn";

type IconProps = {
  src: string;
  size?: number;
  className?: string;
};

export function Icon({ src, size = 16, className }: IconProps) {
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      className={cn("shrink-0", className)}
    />
  );
}
