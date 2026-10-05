import Image from "next/image";
import { cn } from "@/lib/cn";

type IconProps = {
  src: string;
  size?: number;
  width?: number;
  height?: number;
  className?: string;
};

export function Icon({ src, size = 16, width, height, className }: IconProps) {
  return (
    <Image
      src={src}
      alt=""
      width={width ?? size}
      height={height ?? size}
      className={cn("shrink-0", className)}
    />
  );
}
