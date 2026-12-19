"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { HorizonGlow, Logo } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/ui/theme";
import { DASHBOARD_NAV_ITEMS } from "@/constants/dashboard";
import { cn } from "@/lib/cn";
import { useDashboard } from "./dashboard-shell";

const ICON_BUTTON =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-gh-border text-gh-muted transition outline-hidden hover:bg-gh-neutral/15 hover:text-gh-fg focus-visible:ring-4 focus-visible:ring-gh-accent/30";

export function DashboardSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-x-hidden overflow-y-auto border-r border-gh-border bg-gh-inset lg:flex xl:w-72">
      <SidebarContent />
    </aside>
  );
}

export function MobileDashboardHeader() {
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
      <header className="flex items-center gap-3 border-b border-gh-border bg-gh-inset px-4 py-3 sm:px-8 lg:hidden">
        <button
          type="button"
          aria-label="Open dashboard menu"
          aria-haspopup="dialog"
          aria-controls="mobile-dashboard-sidebar"
          onClick={() => drawerRef.current?.showModal()}
          className={ICON_BUTTON}
        >
          <span aria-hidden className="flex flex-col gap-1">
            <span className="h-0.5 w-4 rounded-full bg-current" />
            <span className="h-0.5 w-4 rounded-full bg-current" />
            <span className="h-0.5 w-4 rounded-full bg-current" />
          </span>
        </button>
        <Link
          href="/dashboard"
          aria-label="DevMentor home"
          className="rounded-md outline-hidden focus-visible:ring-4 focus-visible:ring-gh-accent/30"
        >
          <Logo eager className="h-8 not-dark:brightness-0" />
        </Link>
        <ThemeToggle className={cn("ml-auto", ICON_BUTTON)} />
      </header>
      <dialog
        ref={drawerRef}
        id="mobile-dashboard-sidebar"
        aria-label="Dashboard menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-72 max-w-[calc(100%-3rem)] -translate-x-full overflow-y-auto overscroll-contain rounded-r-xl border-r border-gh-border bg-gh-inset text-gh-fg shadow-[0_8px_24px_rgb(1_4_9/0.3)] backdrop:bg-[#010409]/60 open:translate-x-0 motion-safe:transition-[translate,display,overlay] motion-safe:transition-discrete motion-safe:duration-250 motion-safe:starting:open:-translate-x-full lg:hidden"
      >
        <div className="flex min-h-full flex-col">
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
    <div className="relative isolate flex flex-1 flex-col overflow-hidden p-4 lg:py-6">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-dots [mask-image:linear-gradient(to_bottom,black,transparent_60%)]"
      />
      <div
        aria-hidden
        className="absolute -top-48 left-1/2 -z-10 h-96 w-160 -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(9_105_218/0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgb(43_92_146/0.45),transparent)]"
      />
      <HorizonGlow className="-inset-x-[70%] -bottom-96 h-130" />

      <div className="flex items-center justify-between gap-3">
        {onClose ? (
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={onClose}
            className={cn("order-last", ICON_BUTTON)}
          >
            <Icon src="/icons/close.svg" size={18} />
          </button>
        ) : null}
        <Link
          href="/dashboard"
          aria-label="DevMentor home"
          onNavigate={onClose}
          className="w-fit rounded-md outline-hidden focus-visible:ring-4 focus-visible:ring-gh-accent/30"
        >
          <Logo eager className="h-9 not-dark:brightness-0 lg:h-10" />
        </Link>
      </div>

      <nav aria-label="Dashboard" className="mt-6 mb-5 lg:mt-8 lg:mb-0">
        <ul className="flex flex-col gap-1">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onNavigate={onClose}
                  className={cn(
                    "relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm text-gh-fg transition-colors outline-hidden focus-visible:ring-3 focus-visible:ring-gh-accent/30",
                    isActive
                      ? "bg-gh-neutral/20 font-semibold before:absolute before:inset-y-1.5 before:-left-2 before:w-1 before:rounded-full before:bg-gh-accent"
                      : "hover:bg-gh-neutral/15",
                  )}
                >
                  <Icon
                    src={item.icon}
                    className={isActive ? "text-gh-fg" : "text-gh-muted"}
                  />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex gap-2 border-t border-gh-border pt-4">
        <ThemeToggle className={ICON_BUTTON} />
        <Button
          variant="outline"
          onClick={onLogout}
          loading={isLoggingOut}
          loadingContent="Logging out..."
          className="flex-1"
        >
          <Icon src="/icons/arrow-right-long.svg" />
          Logout
        </Button>
      </div>
    </div>
  );
}
