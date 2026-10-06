import Image from "next/image";
import { cn } from "@/lib/cn";

const sizes = {
  sm: "size-9 text-[12.5px]",
  md: "size-10 text-[13px]",
  lg: "size-20 text-2xl",
};

type AvatarProps = {
  initials: string;
  photoUrl?: string | null;
  size?: keyof typeof sizes;
  className?: string;
};

/** The user's photo, or their initials. Decorative, so show the name beside it. */
export function Avatar({ initials, photoUrl, size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-light font-bold text-white",
        sizes[size],
        className,
      )}
    >
      {photoUrl ? (
        <Image
          src={photoUrl}
          alt=""
          fill
          unoptimized
          loading="eager"
          className="object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}
