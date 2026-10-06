import type { ReactNode } from "react";
import type { Viewer } from "../_lib/viewer";
import { MobileTabBar } from "./mobile-tab-bar";
import { MobileTopBar } from "./mobile-top-bar";
import { Sidebar } from "./sidebar";

type DashboardShellProps = {
  viewer: Viewer;
  current: string;
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
};

export function DashboardShell({
  viewer,
  current,
  eyebrow,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex flex-1">
      <Sidebar viewer={viewer} current={current} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar viewer={viewer} />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-5 pb-28 sm:gap-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-9 lg:pb-10">
          <header className="flex flex-col gap-1.5">
            <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">
              {eyebrow}
            </p>
            <h1 className="font-jakarta text-2xl leading-tight font-extrabold tracking-tight text-navy text-balance sm:text-[30px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="text-[14.5px] leading-5.5 text-slate-500 text-pretty">
                {subtitle}
              </p>
            ) : null}
          </header>
          {children}
        </main>
      </div>

      <MobileTabBar current={current} />
    </div>
  );
}
