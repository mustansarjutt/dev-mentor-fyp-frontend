import type { ReactNode } from "react";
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
  action?: ReactNode;
};

export type BlankslateProps = {
  icon: string;
  tone?: "neutral" | "accent" | "attention" | "danger";
  title: ReactNode;
  titleId?: string;
  description: ReactNode;
  role?: "alert" | "status";
  inset?: boolean;
  children?: ReactNode;
};

export type FlashProps = {
  tone: "accent" | "success" | "attention" | "danger";
  icon: string;
  iconClassName?: string;
  role?: "alert" | "status";
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};
