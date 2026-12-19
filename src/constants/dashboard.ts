import type { DashboardNavItem } from "@/types/dashboard";

export const DASHBOARD_NAV_ITEMS: ReadonlyArray<DashboardNavItem> = [
  { href: "/dashboard", label: "Dashboard", icon: "/icons/dashboard.svg", exact: true },
  { href: "/dashboard/profile", label: "Profile", icon: "/icons/user.svg", exact: true },
  { href: "/dashboard/snippet", label: "Snippets", icon: "/icons/code.svg" },
];

export const DIALOG_CLASS =
  "fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-gh-border bg-gh-canvas p-5 text-gh-fg shadow-[0_8px_24px_rgb(1_4_9/0.3)] backdrop:bg-[#010409]/60 sm:p-6";

export const DIALOG_CLOSE_BUTTON =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-gh-muted transition outline-hidden hover:bg-gh-neutral/15 hover:text-gh-fg focus-visible:ring-3 focus-visible:ring-gh-accent/30 disabled:cursor-not-allowed disabled:opacity-60";
