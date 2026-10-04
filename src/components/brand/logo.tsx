import Image from "next/image";
import { cn } from "@/lib/cn";

type LogoProps = {
  className?: string;
  eager?: boolean;
};

export function Logo({ className, eager = false }: LogoProps) {
  return (
    <Image
      src="/images/logo.png"
      alt="DevMentor"
      width={238}
      height={80}
      loading={eager ? "eager" : undefined}
      className={cn("w-auto object-cover", className)}
    />
  );
}
