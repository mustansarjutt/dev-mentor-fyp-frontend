"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { Fragment } from "react";
import { BotAvatar, HorizonGlow, MentorAvatar } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { GH_BUTTON_STYLES } from "@/constants/common";
import { cn } from "@/lib/cn";
import type { DiffLine, ReviewCommentProps } from "@/types/landing";

const EASE = [0.22, 1, 0.36, 1] as const;

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const TABS = [
  ["Conversation", 2],
  ["Commits", 1],
  ["Checks", 2],
  ["Files changed", 1],
] as const;

const DIFF: DiffLine[] = [
  { type: " ", before: 1, after: 1, code: "export function cartTotal(items) {" },
  { type: "-", before: 2, code: "  let total = 0;" },
  { type: "-", before: 3, code: "  for (const item of items) {" },
  { type: "-", before: 4, code: "    total += item.price * item.qty;" },
  { type: "-", before: 5, code: "  }" },
  { type: "-", before: 6, code: "  return total;" },
  { type: "+", after: 2, code: "  return items.reduce(" },
  { type: "+", after: 3, code: "    (sum, item) => sum + item.price * item.qty," },
  { type: "+", after: 4, code: "    0," },
  { type: "+", after: 5, code: "  );" },
  { type: " ", before: 7, after: 6, code: "}" },
];

const COMMENTED_LINE = 3;

const DIFF_TONES = {
  " ": { row: "", gutter: "", sign: "" },
  "+": {
    row: "bg-gh-success/15",
    gutter: "bg-gh-success/25",
    sign: "text-gh-success",
  },
  "-": {
    row: "bg-gh-danger/10",
    gutter: "bg-gh-danger/20",
    sign: "text-gh-danger",
  },
};

const KEYWORDS = new Set(["export", "function", "const", "let", "for", "of", "return"]);

const INLINE_CODE = "rounded bg-gh-neutral/20 px-1 py-0.5 font-mono text-[0.85em]";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-gh-border bg-gh-inset">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-dots [mask-image:linear-gradient(to_bottom,black_25%,transparent_80%)]"
      />
      <div
        aria-hidden
        className="absolute -top-80 left-1/2 -z-10 h-225 w-350 -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(9_105_218/0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgb(43_92_146/0.45),transparent)]"
      />

      <div className="mx-auto max-w-6xl px-4 pt-32 pb-20 sm:px-6 lg:px-8 lg:pt-40 lg:pb-28">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <motion.div variants={rise}>
            <Link
              href="/register?role=mentor"
              className="group inline-flex items-center gap-2.5 rounded-full border border-gh-border bg-gh-canvas/70 py-1 pr-3.5 pl-1 text-sm text-gh-muted backdrop-blur transition outline-hidden hover:border-gh-neutral hover:text-gh-fg focus-visible:ring-4 focus-visible:ring-gh-accent/30"
            >
              <span className="rounded-full bg-gh-accent/15 px-2.5 py-0.5 text-xs font-semibold text-gh-accent">
                New
              </span>
              Mentor applications are open
              <Icon
                src="/icons/arrow-right.svg"
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </motion.div>

          <h1 className="mt-8 text-[clamp(2.5rem,min(7vw,10vh),5rem)] leading-[1.04] font-extrabold tracking-[-0.035em] text-gh-fg">
            <motion.span variants={rise} className="block">
              Build better code.
            </motion.span>
            <motion.span
              variants={rise}
              className="block pb-[0.08em] text-gradient"
            >
              Grow together.
            </motion.span>
          </h1>

          <motion.p
            variants={rise}
            className="mt-6 max-w-2xl text-lg leading-8 text-gh-muted sm:text-xl sm:leading-9"
          >
            DevMentor helps junior developers level up faster. Get instant AI
            reviews on your code, then learn from experienced mentors verified
            by our team.
          </motion.p>

          <motion.div
            variants={rise}
            className="mt-10 flex flex-wrap justify-center gap-3"
          >
            <Link href="/register" className={GH_BUTTON_STYLES.primary}>
              Sign up for DevMentor
              <Icon
                src="/icons/arrow-right.svg"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <a href="#how-it-works" className={GH_BUTTON_STYLES.secondary}>
              See how it works
            </a>
          </motion.div>
        </motion.div>

        <ReviewPreview />
      </div>
    </section>
  );
}

function ReviewPreview() {
  return (
    <div className="relative isolate mx-auto mt-16 max-w-5xl lg:mt-20">
      <HorizonGlow className="-inset-x-[30%] -top-24 h-130" />

      <motion.div
        aria-hidden
        initial={{ opacity: 0, y: 60, rotateX: 14 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, ease: EASE, delay: 0.7 }}
        style={{ transformPerspective: 1600 }}
        className="overflow-hidden rounded-xl border border-gh-border bg-gh-canvas text-left shadow-[0_40px_80px_-30px_rgb(31_35_40/0.3)] dark:shadow-[0_50px_100px_-30px_rgb(0_0_0/0.8)]"
      >
        <div className="border-b border-gh-border px-4 pt-4 sm:px-6 sm:pt-5">
          <p className="text-base font-semibold text-gh-fg sm:text-xl">
            Refactor cart total calculation{" "}
            <span className="font-light text-gh-muted">#42</span>
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-gh-muted sm:text-sm">
            <span className="inline-flex items-center gap-1 rounded-full bg-gh-success-emphasis px-2.5 py-1 text-xs font-medium text-white">
              <Icon src="/icons/git-pull-request.svg" size={14} />
              Open
            </span>
            <span>
              <strong className="font-semibold text-gh-fg">alex-dev</strong>{" "}
              wants a review on{" "}
              <span className="rounded-md bg-gh-accent/15 px-1.5 py-0.5 font-mono text-xs text-gh-accent">
                refactor/cart
              </span>
            </span>
          </div>
          <div className="mt-4 flex text-xs whitespace-nowrap sm:text-sm">
            {TABS.map(([label, count], index) => {
              const active = index === TABS.length - 1;
              return (
                <span
                  key={label}
                  className={cn(
                    "flex items-center gap-1.5 border-b-2 px-2.5 pb-2.5 sm:px-3",
                    active
                      ? "border-[#fd8c73] font-semibold text-gh-fg"
                      : "border-transparent text-gh-muted",
                    index > 0 && !active && "max-sm:hidden",
                  )}
                >
                  {label}
                  <span className="rounded-full bg-gh-neutral/20 px-1.5 text-[11px] font-normal text-gh-fg">
                    {count}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0 p-3 sm:p-4">
            <div className="overflow-hidden rounded-md border border-gh-border">
              <div className="flex items-center gap-2 border-b border-gh-border bg-gh-subtle px-3 py-2 text-xs sm:text-sm">
                <Icon
                  src="/icons/chevron-down.svg"
                  size={18}
                  className="text-gh-muted"
                />
                <span className="truncate font-mono text-gh-fg">
                  src/utils/cart.js
                </span>
                <span className="ml-auto flex shrink-0 items-center gap-2 font-mono text-xs">
                  <span className="text-gh-success">+4</span>
                  <span className="text-gh-danger">−5</span>
                  <span className="flex gap-0.5">
                    {[..."++---"].map((sign, index) => (
                      <span
                        key={index}
                        className={cn(
                          "size-2 rounded-[1px]",
                          sign === "+" ? "bg-gh-success" : "bg-gh-danger",
                        )}
                      />
                    ))}
                  </span>
                </span>
              </div>

              <div className="font-mono text-[11px] leading-5.5 sm:text-xs">
                {DIFF.map((line) => (
                  <Fragment key={`${line.before}-${line.after}`}>
                    <DiffRow line={line} />
                    {line.after === COMMENTED_LINE ? <ReviewThread /> : null}
                  </Fragment>
                ))}
              </div>
            </div>
          </div>

          <aside className="hidden divide-y divide-gh-border border-l border-gh-border px-4 text-xs lg:block">
            <div className="py-4">
              <p className="font-semibold text-gh-muted">Reviewers</p>
              <ul className="mt-3 flex flex-col gap-2.5 text-gh-fg">
                <li className="flex items-center gap-2">
                  <BotAvatar className="size-5" />
                  devmentor-ai
                  <Icon
                    src="/icons/check.svg"
                    size={14}
                    className="ml-auto text-gh-success"
                  />
                </li>
                <li className="flex items-center gap-2">
                  <MentorAvatar className="size-5 text-[8px]" />
                  sara-m
                  <Icon
                    src="/icons/check.svg"
                    size={14}
                    className="ml-auto text-gh-success"
                  />
                </li>
              </ul>
            </div>
            <div className="py-4">
              <p className="font-semibold text-gh-muted">Labels</p>
              <div className="mt-3 flex flex-wrap gap-1.5 font-medium">
                <span className="rounded-full border border-gh-done/40 bg-gh-done/15 px-2 py-0.5 text-gh-done">
                  refactor
                </span>
                <span className="rounded-full border border-gh-attention/40 bg-gh-attention/15 px-2 py-0.5 text-gh-attention">
                  javascript
                </span>
              </div>
            </div>
            <div className="py-4">
              <p className="font-semibold text-gh-muted">Checks</p>
              <ul className="mt-3 flex flex-col gap-2.5 text-gh-fg">
                <li className="flex items-center gap-2">
                  <Icon
                    src="/icons/check.svg"
                    size={14}
                    className="text-gh-success"
                  />
                  AI review passed in 4s
                </li>
                <li className="flex items-center gap-2">
                  <Icon
                    src="/icons/shield.svg"
                    size={14}
                    className="text-gh-success"
                  />
                  Mentor verified by admin
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </motion.div>
    </div>
  );
}

function DiffRow({ line }: { line: DiffLine }) {
  const tone = DIFF_TONES[line.type];

  return (
    <div className={cn("flex", tone.row)}>
      <span
        className={cn(
          "w-9 shrink-0 pr-2 text-right text-gh-muted max-sm:hidden sm:w-11",
          tone.gutter,
        )}
      >
        {line.before}
      </span>
      <span
        className={cn(
          "w-9 shrink-0 pr-2 text-right text-gh-muted sm:w-11",
          tone.gutter,
        )}
      >
        {line.after}
      </span>
      <span className={cn("w-6 shrink-0 text-center", tone.sign)}>
        {line.type}
      </span>
      <code className="pr-4 whitespace-pre text-gh-fg">
        {highlight(line.code)}
      </code>
    </div>
  );
}

function highlight(code: string) {
  const parts = code.split(/(\w+)/);

  return parts.map((part, index) => {
    const color = KEYWORDS.has(part)
      ? "text-gh-danger"
      : /^\d+$/.test(part)
        ? "text-gh-accent"
        : parts[index + 1]?.startsWith("(")
          ? "text-gh-done"
          : null;

    return color ? (
      <span key={index} className={color}>
        {part}
      </span>
    ) : (
      part
    );
  });
}

function ReviewThread() {
  return (
    <div className="border-y border-gh-border bg-gh-canvas p-3 sm:px-4">
      <div className="divide-y divide-gh-border overflow-hidden rounded-md border border-gh-border">
        <ReviewComment
          avatar={<BotAvatar className="size-8" />}
          author="devmentor-ai"
          badge="bot"
          action="reviewed 4s ago"
          delay={1.4}
        >
          Nice use of <code className={INLINE_CODE}>reduce</code>! Prices are
          floats, so totals like <code className={INLINE_CODE}>0.1 + 0.2</code>{" "}
          can drift. Store prices in cents to keep every total exact.
        </ReviewComment>
        <ReviewComment
          avatar={<MentorAvatar className="size-8 text-xs" />}
          author="sara-m"
          badge="Mentor"
          action={
            <>
              <Icon
                src="/icons/check.svg"
                size={14}
                className="text-gh-success"
              />
              approved these changes
            </>
          }
          delay={1.9}
        >
          Agreed, and the refactor reads much better. Next step: add a test for
          an empty cart.
        </ReviewComment>
        <div className="bg-gh-subtle px-3 py-2.5">
          <div className="rounded-md border border-gh-border bg-gh-canvas px-3 py-1.5 text-xs text-gh-muted">
            Reply…
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewComment({
  avatar,
  author,
  badge,
  action,
  delay,
  children,
}: ReviewCommentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay }}
      className="flex gap-3 p-3"
    >
      {avatar}
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs sm:text-sm">
          <span className="font-semibold text-gh-fg">{author}</span>
          <span className="rounded-full border border-gh-border px-1.5 text-[11px] font-medium text-gh-muted">
            {badge}
          </span>
          <span className="flex items-center gap-1 text-gh-muted">
            {action}
          </span>
        </p>
        <p className="mt-1 text-xs leading-5 text-gh-fg sm:text-sm sm:leading-6">
          {children}
        </p>
      </div>
    </motion.div>
  );
}
