import Link from "next/link";
import { BlueprintGrid } from "@/components/ui/brand";
import { Reveal } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";

export function CtaSection() {
  return (
    <section className="px-4 pb-24 sm:px-6 lg:px-8 lg:pb-28">
      <Reveal className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-4xl bg-[radial-gradient(120%_120%_at_50%_0%,#2b5c92_0%,#122254_60%,#0c1446_100%)] px-6 py-16 text-center sm:px-12 lg:py-20 dark:bg-[radial-gradient(120%_120%_at_50%_0%,#1a3a66_0%,#0c1838_60%,#070c22_100%)] dark:ring-1 dark:ring-white/10">
        <BlueprintGrid className="-top-65 -left-75 -z-10" />
        <BlueprintGrid className="-right-75 -bottom-80 -z-10 rotate-180" />

        <h2 className="mx-auto max-w-2xl text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] font-extrabold tracking-tight text-white">
          Ready to write better code?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
          Create your account in a minute and get your first review today, or
          apply to share what you know as a mentor.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="group inline-flex h-13.5 items-center gap-2 rounded-xl scheme-light bg-white px-7 text-[15px] font-semibold text-navy transition outline-hidden hover:-translate-y-0.5 hover:bg-sky-50 focus-visible:ring-4 focus-visible:ring-white/40"
          >
            Create your account
            <Icon
              src="/icons/arrow-right.svg"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-13.5 items-center rounded-xl border border-white/30 bg-white/5 px-7 text-[15px] font-semibold text-white transition outline-hidden hover:-translate-y-0.5 hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30"
          >
            Log in
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
