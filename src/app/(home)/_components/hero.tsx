"use client";

import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BlueprintGrid } from "@/components/brand/blueprint-grid";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const HIGHLIGHTS = [
  "Instant AI code reviews",
  "Admin-verified mentors",
  "Feedback you can act on",
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden rounded-b-[40px] bg-brand-gradient">
      <BlueprintGrid className="-top-50 -left-66.75" />
      <BlueprintGrid className="-right-80 -bottom-75 rotate-180 max-lg:hidden" />

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 pt-32 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-8 lg:pt-[clamp(6.5rem,18vh,10rem)] lg:pb-28">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.p
            variants={rise}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ice opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-ice" />
            </span>
            AI + mentor code reviews for developers
          </motion.p>

          <h1 className="mt-6 text-[clamp(2.5rem,min(5.4vw,9vh),4.25rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-white">
            <motion.span variants={rise} className="block">
              Build Better Code
            </motion.span>
            <motion.span variants={rise} className="block text-ice">
              Grow Together
            </motion.span>
          </h1>

          <motion.p
            variants={rise}
            className="mt-6 max-w-xl text-lg leading-8 text-white/80"
          >
            DevMentor helps junior developers level up faster. Get instant AI
            reviews on your code, then learn from experienced mentors verified
            by our team.
          </motion.p>

          <motion.div variants={rise} className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="group inline-flex h-13.5 items-center gap-2 rounded-xl bg-white px-7 text-[15px] font-semibold text-navy shadow-[0_12px_30px_-12px_rgb(12_20_70/0.7)] transition outline-hidden hover:-translate-y-0.5 hover:bg-sky-50 focus-visible:ring-4 focus-visible:ring-white/40"
            >
              Get started
              <Icon
                src="/icons/arrow-right.svg"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-13.5 items-center rounded-xl border border-white/30 bg-white/5 px-7 text-[15px] font-semibold text-white backdrop-blur-sm transition outline-hidden hover:-translate-y-0.5 hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30"
            >
              Log in
            </Link>
          </motion.div>

          <motion.ul
            variants={rise}
            className="mt-9 flex flex-wrap gap-x-6 gap-y-3"
          >
            {HIGHLIGHTS.map((highlight) => (
              <li
                key={highlight}
                className="flex items-center gap-2 text-sm text-white/80"
              >
                <span className="flex size-4.5 items-center justify-center rounded-full bg-white/20">
                  <Icon
                    src="/icons/check.svg"
                    size={10}
                    className="text-white"
                  />
                </span>
                {highlight}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-135">
      <div
        aria-hidden
        className="absolute inset-[10%] -z-10 rounded-full bg-ice/30 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
      >
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
        >
          <Image
            src="/images/auth-illustration.png"
            alt="A laptop showing code next to review comments"
            width={528}
            height={349}
            preload
            className="h-auto w-full"
          />
        </motion.div>
      </motion.div>

      <FloatingCard
        className="top-0 -right-2 sm:-right-6"
        delay={0.9}
        floatDuration={5}
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10">
          <Icon src="/icons/code.svg" size={20} className="text-brand" />
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-bold text-navy">AI review ready</span>
          <span className="text-xs text-slate-500">2 bugs · 3 suggestions</span>
        </span>
      </FloatingCard>

      <FloatingCard
        className="bottom-[14%] -left-2 sm:-left-4"
        delay={1.1}
        floatDuration={6.5}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-light text-sm font-bold text-white">
          SM
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-bold text-navy">Mentor feedback</span>
          <span className="text-xs text-slate-500">
            “Nice refactor! Add a test next.”
          </span>
        </span>
      </FloatingCard>

      <FloatingCard
        className="right-[6%] -bottom-6 max-lg:hidden"
        delay={1.3}
        floatDuration={7.5}
      >
        {["React", "Node.js", "Python"].map((tech) => (
          <span
            key={tech}
            className="rounded-md border border-sky-100 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700"
          >
            {tech}
          </span>
        ))}
      </FloatingCard>
    </div>
  );
}

type FloatingCardProps = {
  className: string;
  delay: number;
  floatDuration: number;
  children: ReactNode;
};

/** Small UI card that pops in after the illustration and then bobs gently. */
function FloatingCard({
  className,
  delay,
  floatDuration,
  children,
}: FloatingCardProps) {
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      className={cn("absolute", className)}
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: floatDuration,
          ease: "easeInOut",
          repeat: Infinity,
          delay,
        }}
        className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-3 pr-4 shadow-[0_20px_40px_-16px_rgb(12_20_70/0.5)] backdrop-blur"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
