"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BlueprintGrid, Logo } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/ui/theme";
import { DASHBOARD_NAV_ITEMS } from "@/constants/dashboard";
import { cn } from "@/lib/cn";
import { useDashboard } from "./dashboard-shell";

export function DashboardSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col overflow-hidden bg-brand-gradient text-white lg:flex lg:rounded-b-none lg:rounded-r-3xl xl:w-72 dark:ring-1 dark:ring-white/5">
      <SidebarContent />
    </aside>
  );
}

export function MobileDashboardSidebar() {
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");

    function closeAtDesktop(event: MediaQueryListEvent) {
      if (event.matches) drawerRef.current?.close();
    }

    desktop.addEventListener("change", closeAtDesktop);
    return () => desktop.removeEventListener("change", closeAtDesktop);
  }, []);

  function closeDrawer() {
    drawerRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-label="Open dashboard menu"
        aria-haspopup="dialog"
        aria-controls="mobile-dashboard-sidebar"
        onClick={() => drawerRef.current?.showModal()}
        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-card text-brand-strong shadow-sm transition outline-hidden hover:bg-sky-50 focus-visible:ring-4 focus-visible:ring-brand/25 lg:hidden"
      >
        <span aria-hidden className="flex flex-col gap-1">
          <span className="h-0.5 w-5 rounded-full bg-current" />
          <span className="h-0.5 w-5 rounded-full bg-current" />
          <span className="h-0.5 w-5 rounded-full bg-current" />
        </span>
      </button>
      <dialog
        ref={drawerRef}
        id="mobile-dashboard-sidebar"
        aria-label="Dashboard menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-72 max-w-[calc(100%-3rem)] -translate-x-full overflow-y-auto overscroll-contain rounded-r-3xl shadow-xl backdrop:bg-slate-900/50 motion-safe:transition-[translate,display,overlay] motion-safe:transition-discrete motion-safe:duration-250 motion-safe:starting:open:-translate-x-full lg:hidden"
      >
        <div className="relative flex min-h-full flex-col overflow-hidden bg-brand-gradient text-white">
          <SidebarContent onClose={closeDrawer} />
        </div>
      </dialog>
    </>
  );
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { onLogout, isLoggingOut } = useDashboard();

  return (
    <>
      <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6 lg:py-10">
        <div className="flex items-center justify-between gap-3">
          {onClose ? (
            <button
              type="button"
              aria-label="Close dashboard menu"
              onClick={onClose}
              className="order-last inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/10 transition outline-hidden hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/30"
            >
              <Icon src="/icons/close.svg" size={24} />
            </button>
          ) : null}
          <Link
            href="/dashboard"
            aria-label="DevMentor home"
            onNavigate={onClose}
            className="w-fit rounded-lg outline-hidden focus-visible:ring-4 focus-visible:ring-white/30"
          >
            <Logo eager className="h-10 lg:h-14" />
          </Link>
        </div>

        <nav aria-label="Dashboard" className="mt-7 mb-5 lg:mt-14 lg:mb-0">
          <ul className="flex flex-col gap-3">
            {DASHBOARD_NAV_ITEMS.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <li key={item.href} className="flex-1">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onNavigate={onClose}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm transition outline-hidden focus-visible:ring-4 focus-visible:ring-white/30 sm:px-4",
                      isActive
                        ? "bg-card font-semibold text-brand-strong shadow-sm hover:bg-sky-50 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
                        : "font-medium text-white/80 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Icon src={item.icon} size={20} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto flex gap-3 border-t border-white/20 pt-4 lg:pt-6">
          <ThemeToggle className="size-11" />
          <Button
            variant="outline"
            onClick={onLogout}
            loading={isLoggingOut}
            loadingContent="Logging out..."
            className="h-11 gap-3 rounded-xl text-sm font-semibold"
          >
            <Icon src="/icons/arrow-right-long.svg" size={20} />
            Logout
          </Button>
        </div>
      </div>
      <BlueprintGrid className="-top-30 -left-80 opacity-50" />
    </>
  );
}
