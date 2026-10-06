export type NavItem = {
  label: string;
  shortLabel: string;
  href: string;
  icon: string;
};

export const NAV: NavItem[] = [
  {
    label: "Dashboard",
    shortLabel: "Home",
    href: "/dashboard",
    icon: "/icons/dashboard.svg",
  },
  {
    label: "Profile",
    shortLabel: "Profile",
    href: "/dashboard/profile",
    icon: "/icons/user.svg",
  },
];
