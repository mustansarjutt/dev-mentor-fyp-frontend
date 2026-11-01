import Link from "next/link";
import type { ReactNode } from "react";
import { BlueprintGrid, Logo } from "@/components/common/brand";
import { Icon } from "@/components/common/icon";
import { cn } from "@/lib/cn";
import type { Viewer } from "@/lib/viewer";
import { AccountMenu } from "./profile-and-account/account-menu";

type NavItem = {
  label: string;
  shortLabel: string;
  href: string;
  icon: string;
};

const NAV: NavItem[] = [
  {
    label: "Dashboard",
    shortLabel: "Home",
    href: "/dashboard",
    icon: "/icons/dashboard.svg",
  },
  {
    label: "Snippets",
    shortLabel: "Snippets",
    href: "/dashboard/snippet",
    icon: "/icons/code.svg",
  },
  {
    label: "Account",
    shortLabel: "Profile",
    href: "/dashboard/account",
    icon: "/icons/user.svg",
  },
];

type DashboardShellProps = {
  viewer: Viewer;
  current: string;
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
};

export function DashboardCover({
  viewer,
  current,
  eyebrow,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const currentItem = NAV.find((item) => item.href === current);

  return (
    <div className="flex flex-1">
      <Sidebar viewer={viewer} current={current} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar viewer={viewer} />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-5 pb-28 sm:gap-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-9 lg:pb-10">
          <header className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div className="flex min-w-0 items-start gap-3 sm:gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-deep/10 text-brand-deep sm:size-12">
                <Icon
                  src={currentItem?.icon ?? "/icons/dashboard.svg"}
                  size={22}
                />
              </span>
              <div className="flex min-w-0 flex-col gap-1.5 self-center">
                <h1 className="font-jakarta text-2xl leading-tight font-bold tracking-tight text-navy wrap-anywhere sm:text-3xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="text-sm leading-6 text-slate-500 wrap-anywhere">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>
            <p className="inline-flex max-w-full items-center gap-2 self-start rounded-lg bg-brand-deep/5 px-3 py-2 text-xs font-medium text-brand-deep sm:self-center sm:text-sm">
              {current === "/dashboard" ? (
                <Icon src="/icons/calendar.svg" />
              ) : null}
              <span className="min-w-0 wrap-anywhere">{eyebrow}</span>
            </p>
          </header>
          {children}
        </main>
      </div>

      <MobileTabBar current={current} />
    </div>
  );
}

type SidebarProps = {
  viewer: Viewer;
  current: string;
};

function Sidebar({ viewer, current }: SidebarProps) {
  return (
    <aside className="sticky top-0 isolate hidden h-dvh w-66 shrink-0 flex-col gap-8 overflow-hidden rounded-r-3xl bg-[linear-gradient(170deg,#0c1446,#2b5c92)] px-4 pt-7 pb-5 text-white lg:flex">
      <BlueprintGrid className="-top-50 -left-66.75 -z-10" />
      <Logo eager className="ml-2 h-10 self-start" />

      <nav aria-label="Dashboard" className="flex flex-col gap-1">
        <p className="mb-2 ml-3 text-[11px] font-semibold tracking-[0.12em] text-ice uppercase">
          Menu
        </p>
        <ul className="flex flex-col gap-1">
          {NAV.map((item) => {
            const isCurrent = item.href === current;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-white/40",
                    isCurrent
                      ? "bg-white/12 text-white"
                      : "text-white/75 hover:bg-white/6 hover:text-white",
                  )}
                >
                  <Icon src={item.icon} size={18} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <AccountMenu viewer={viewer} variant="sidebar" className="mt-auto" />
    </aside>
  );
}

function MobileTopBar({ viewer }: { viewer: Viewer }) {
  return (
    <header className="relative z-20 flex items-center justify-between gap-3 rounded-b-xl bg-brand-deep px-4 py-4 shadow-sm sm:px-6 lg:hidden">
      <Link
        href="/dashboard"
        aria-label="DevMentor dashboard"
        className="shrink-0 rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <Logo eager className="h-9 sm:h-10" />
      </Link>
      <AccountMenu viewer={viewer} variant="compact" />
    </header>
  );
}

function MobileTabBar({ current }: { current: string }) {
  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-1.5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl items-start">
        {NAV.map((item) => {
          const isCurrent = item.href === current;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-brand/30",
                  isCurrent
                    ? "text-brand"
                    : "text-slate-400 hover:text-slate-600",
                )}
              >
                <Icon src={item.icon} size={20} />
                {item.shortLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
