import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Password reset successful",
};

export default function ResetPasswordSuccessPage() {
  return (
    <FadeIn className="mx-auto my-auto flex w-full max-w-md flex-col items-center gap-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Icon src="/icons/check-bold.svg" size={28} />
      </span>
      <header className="flex flex-col gap-2">
        <h1 className="text-[34px] leading-tight font-extrabold tracking-tight text-ink">
          Password reset successful
        </h1>
        <p className="text-base leading-6 text-slate-500">
          You can now log in with your new password.
        </p>
      </header>
      <Link href="/login" className={buttonStyles({ variant: "primary" })}>
        Back to login
        <Icon src="/icons/arrow-right-long.svg" />
      </Link>
    </FadeIn>
  );
}
