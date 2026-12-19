import Link from "next/link";
import type { ReactNode } from "react";
import { PanelCopy } from "@/components/auth/panel-copy";
import {
  BotAvatar,
  HorizonGlow,
  Logo,
  MentorAvatar,
} from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/ui/theme";
import { GH_ICON_BUTTON } from "@/constants/common";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col overflow-x-clip bg-gh-canvas text-gh-fg lg:flex-row">
      <BrandPanel />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-gh-border px-4 py-3 sm:px-10 lg:justify-end lg:border-none lg:px-12 lg:pt-6 xl:px-20">
          <Link
            href="/"
            aria-label="DevMentor home"
            className="rounded-md outline-hidden focus-visible:ring-4 focus-visible:ring-gh-accent/30 lg:hidden"
          >
            <Logo eager className="h-9 not-dark:brightness-0" />
          </Link>
          <ThemeToggle className={GH_ICON_BUTTON} />
        </header>
        <main className="flex flex-1 flex-col items-center px-4 py-10 sm:px-10 lg:px-12 lg:pt-4 lg:pb-12 xl:px-20">
          <div className="flex w-full max-w-120 flex-1 flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="sticky top-0 isolate hidden h-dvh w-[43.34%] max-w-156 shrink-0 flex-col overflow-hidden border-r border-gh-border bg-gh-inset px-12 py-[clamp(2rem,4.7vh,3rem)] lg:flex">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-dots [mask-image:linear-gradient(to_bottom,black_30%,transparent_90%)]"
      />
      <div
        aria-hidden
        className="absolute -top-60 left-1/2 -z-10 h-160 w-240 -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(9_105_218/0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgb(43_92_146/0.45),transparent)]"
      />
      <HorizonGlow className="-inset-x-[40%] top-[66%] h-130" />

      <Link
        href="/"
        aria-label="DevMentor home"
        className="w-fit rounded-md outline-hidden focus-visible:ring-4 focus-visible:ring-gh-accent/30"
      >
        <Logo eager className="h-10 not-dark:brightness-0" />
      </Link>
      <div className="mt-[clamp(1.5rem,4vh,3rem)] flex min-h-0 flex-1 flex-col justify-center gap-[clamp(2rem,8vh,4.5rem)]">
        <div className="max-w-126.5">
          <PanelCopy />
        </div>
        <ReviewCard />
      </div>
    </aside>
  );
}

function ReviewCard() {
  return (
    <div
      aria-hidden
      className="w-full max-w-110 overflow-hidden rounded-xl border border-gh-border bg-gh-canvas text-sm shadow-[0_30px_60px_-30px_rgb(31_35_40/0.3)] dark:shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]"
    >
      <div className="flex items-center gap-2 border-b border-gh-border bg-gh-subtle px-4 py-3">
        <Icon src="/icons/git-pull-request.svg" className="text-gh-success" />
        <span className="truncate font-semibold text-gh-fg">
          Refactor cart total calculation
        </span>
        <span className="text-gh-muted">#42</span>
        <span className="ml-auto shrink-0 rounded-full bg-gh-success-emphasis px-2 py-0.5 text-xs font-medium text-white">
          Open
        </span>
      </div>
      <div className="border-b border-gh-border font-mono text-xs leading-6 whitespace-pre text-gh-fg">
        <p className="bg-gh-danger/10 px-4">
          <span className="mr-3 text-gh-danger">-</span>
          {"for (const item of items) total += item.price;"}
        </p>
        <p className="bg-gh-success/15 px-4">
          <span className="mr-3 text-gh-success">+</span>
          {"return items.reduce(sumPrices, 0);"}
        </p>
      </div>
      <ul className="divide-y divide-gh-border">
        <li className="flex items-center gap-3 px-4 py-3">
          <BotAvatar className="size-7" />
          <p className="min-w-0 flex-1 truncate text-gh-muted">
            <span className="font-semibold text-gh-fg">devmentor-ai</span>{" "}
            reviewed: 2 bugs, 3 suggestions
          </p>
          <Icon src="/icons/check.svg" className="text-gh-success" />
        </li>
        <li className="flex items-center gap-3 px-4 py-3">
          <MentorAvatar className="size-7 text-[10px]" />
          <p className="min-w-0 flex-1 truncate text-gh-muted">
            <span className="font-semibold text-gh-fg">sara-m</span> approved
            these changes
          </p>
          <Icon src="/icons/check.svg" className="text-gh-success" />
        </li>
      </ul>
    </div>
  );
}
