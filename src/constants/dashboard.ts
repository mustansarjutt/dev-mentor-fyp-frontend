import type { DashboardNavItem } from "@/types/dashboard";

export const DASHBOARD_NAV_ITEMS: ReadonlyArray<DashboardNavItem> = [
  { href: "/dashboard", label: "Dashboard", icon: "/icons/dashboard.svg", exact: true },
  { href: "/dashboard/profile", label: "Profile", icon: "/icons/user.svg", exact: true },
  { href: "/dashboard/snippet", label: "Snippets", icon: "/icons/code.svg" },
];
