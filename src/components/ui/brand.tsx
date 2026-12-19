import Image from "next/image";
import { cn } from "@/lib/cn";
import type { LogoProps } from "@/types/common";
import { Icon } from "./icon";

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

export function HorizonGlow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute -z-10 rounded-[100%] border-t border-[#0969da]/30 bg-[radial-gradient(60%_50%_at_50%_0%,rgb(9_105_218/0.12),transparent)] shadow-[0_-24px_80px_-12px_rgb(9_105_218/0.22)] dark:border-[#b5d7ff]/40 dark:bg-[radial-gradient(60%_50%_at_50%_0%,rgb(127_171_222/0.28),transparent)] dark:shadow-[0_-24px_80px_-12px_rgb(127_171_222/0.35)]",
        className,
      )}
    />
  );
}

export function BotAvatar({ className }: { className: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#2b5c92] to-[#82aad1] text-white",
        className,
      )}
    >
      <Icon src="/icons/code.svg" size={12} />
    </span>
  );
}

export function MentorAvatar({ className }: { className: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-[#8957e5] font-bold text-white",
        className,
      )}
    >
      SM
    </span>
  );
}
