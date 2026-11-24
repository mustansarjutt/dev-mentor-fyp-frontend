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
  description: string;
};

export type ProfileDetail = {
  label: string;
  value: ReactNode;
  icon: string;
};

export type ProfileDialogProps = {
  onClose: () => void;
  onUpdated: (user: User) => void;
};

export type ProfileDraft = {
  firstName: string;
  lastName: string;
  githubUrl: string;
  yearsExperience: string;
  expertise: string;
  bio: string;
};

export type ProfileField = keyof ProfileDraft;

export type ProfileErrors = Partial<Record<ProfileField, string>>;
