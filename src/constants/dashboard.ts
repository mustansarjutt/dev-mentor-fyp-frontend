import type { DashboardNavItem } from "@/types/dashboard";
import type { UserRole } from "@/types/user";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  JUNIOR_DEVELOPER: "Junior Developer",
  SENIOR_MENTOR: "Senior Mentor",
};

export const DASHBOARD_NAV_ITEMS: ReadonlyArray<DashboardNavItem> = [
  { href: "/dashboard", label: "Profile", icon: "/icons/user.svg", exact: true },
  { href: "/dashboard/snippet", label: "Snippets", icon: "/icons/code.svg" },
];
