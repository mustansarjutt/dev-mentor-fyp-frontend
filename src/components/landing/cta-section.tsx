import Link from "next/link";
import { HorizonGlow } from "@/components/ui/brand";
import { Reveal } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";
import { GH_BUTTON_STYLES } from "@/constants/common";

export function CtaSection() {
  return (
    <section className="px-4 pb-24 sm:px-6 lg:px-8 lg:pb-32">
      <Reveal className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl border border-gh-border bg-gh-inset px-6 pt-20 pb-24 text-center sm:px-12 lg:pt-24 lg:pb-28">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-dots [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />
        <HorizonGlow className="top-[78%] -inset-x-[20%] h-120" />

        <h2 className="mx-auto max-w-3xl text-[clamp(2.25rem,4.5vw,3.5rem)] text-balance leading-[1.05] font-extrabold tracking-[-0.03em] text-gh-fg">
          Ready to write <span className="text-gradient">better code?</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-gh-muted sm:text-lg">
          Create your account in a minute and get your first review today, or
          apply to share what you know as a mentor.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/register" className={GH_BUTTON_STYLES.primary}>
            Create your account
            <Icon
              src="/icons/arrow-right.svg"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
          <Link href="/login" className={GH_BUTTON_STYLES.secondary}>
            Log in
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
