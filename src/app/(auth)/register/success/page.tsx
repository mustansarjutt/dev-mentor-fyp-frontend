import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Registration successful",
};

export default function RegistrationSuccessPage() {
  return (
    <FadeIn className="mx-auto my-auto flex w-full flex-col items-center text-center font-jakarta">
      <div aria-hidden className="relative mb-8">
        <div className="flex size-36 items-center justify-center rounded-full bg-[#e5faf0] dark:bg-emerald-50">
          <div className="flex size-24 items-center justify-center rounded-full bg-green-500 shadow-xs">
            <Icon
              src="/icons/check-bold.svg"
              size={48}
              className="text-white"
            />
          </div>
        </div>
        <span className="absolute -top-2 -left-3.5 h-3.5 w-2 -rotate-45 rounded-full bg-emerald-400 opacity-90" />
        <span className="absolute -top-1 left-30.5 size-3.5 rounded-full bg-blue-300 opacity-80" />
        <span className="absolute top-18 -left-7 h-1.5 w-4 -rotate-12 rounded-full bg-emerald-400 opacity-80" />
        <span className="absolute top-4 left-40 h-2 w-4 rounded-full bg-emerald-400 opacity-85" />
        <span className="absolute top-27.75 left-39.5 h-2 w-3.5 -rotate-12 rounded-full bg-emerald-400 opacity-85" />
        <span className="absolute top-36 left-1 size-3 rounded-full bg-emerald-200 opacity-75" />
        <span className="absolute top-34.5 left-28.5 size-3.5 rounded-full bg-emerald-300 opacity-80" />
      </div>

      <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#0b1a30] dark:text-ink sm:text-[42px] sm:leading-[52.5px]">
        Registration Successful
      </h1>
      <p className="mt-4 text-[19px] leading-6 font-medium text-[#4b5e76] dark:text-slate-500">
        Welcome to the platform!
      </p>
      <Link
        href="/dashboard"
        className="mt-10 inline-flex h-13.5 items-center gap-3 rounded-xl bg-brand-strong px-8 text-[17px] leading-6 font-semibold text-white transition outline-hidden hover:brightness-110 focus-visible:ring-4 focus-visible:ring-brand/25"
      >
        <Icon src="/icons/dashboard.svg" size={20} />
        Go to Dashboard
        <Icon src="/icons/arrow-right.svg" size={20} className="ml-0.5" />
      </Link>
    </FadeIn>
  );
}
