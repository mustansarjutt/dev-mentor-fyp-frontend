import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@/components/common/motion";
import { Icon } from "@/components/common/icon";

export const metadata: Metadata = {
  title: "Password updated",
};

export default function PasswordResetSuccessPage() {
  return (
    <FadeIn className="mx-auto my-auto flex w-full max-w-110 flex-col items-center text-center">
      <div className="relative mb-8">
        <div className="flex size-28 items-center justify-center rounded-full bg-[#e8faef] drop-shadow-[0_8px_12.5px_rgba(34,197,94,0.12)]">
          <div className="flex size-20 items-center justify-center rounded-full bg-linear-45/srgb from-[#20be5c] to-[#32d874] drop-shadow-[0_6px_8px_rgba(34,197,94,0.38)]">
            <Icon
              src="/icons/check-bold.svg"
              size={36}
              className="text-white"
            />
          </div>
        </div>
        <span
          aria-hidden
          className="absolute -top-1.5 -left-1 size-2.5 rounded-full bg-[#20be5c]"
        />
        <span
          aria-hidden
          className="absolute top-0 -right-2.5 size-2.5 rounded-full bg-[#a3f3cb]"
        />
        <span
          aria-hidden
          className="absolute top-[calc(50%+3px)] -left-6 size-1.5 -translate-y-1/2 rounded-full bg-[#83e9b7]"
        />
        <span
          aria-hidden
          className="absolute -right-4 -bottom-2 size-2 rounded-full bg-[#d0fae5]"
        />
      </div>

      <h1 className="font-jakarta text-[32px] leading-11 font-extrabold tracking-[-0.02em] text-ink">
        <span className="block">Password updated</span>
        <span className="block">successfully</span>
      </h1>

      <Link
        href="/login"
        className="mt-10 flex h-13.5 w-full max-w-95 items-center justify-center gap-2.5 rounded-lg bg-brand-strong px-8 font-jakarta text-base leading-6 font-semibold text-white drop-shadow-[0_4px_6px_rgba(23,105,216,0.3)] transition outline-hidden hover:brightness-110 focus-visible:ring-4 focus-visible:ring-brand/25"
      >
        Back to Login
        <Icon src="/icons/arrow-right.svg" size={20} />
      </Link>
    </FadeIn>
  );
}
