import type { User } from "./user";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
};

export type DashboardContextValue = {
  user: User;
  onUserUpdated: (user: User) => void;
  onUnauthorized: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
};

export type DashboardHeaderProps = {
  title: string;
  description?: string;
};
