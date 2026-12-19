import type { ReactNode } from "react";

export type Role = "junior" | "mentor";

export type AuthHeadingProps = {
  title: string;
  description: ReactNode;
  icon?: string;
  centered?: boolean;
};

export type AuthNoteProps = {
  text: string;
  href: string;
  label: string;
};

export type AuthNoticeProps = {
  icon: string;
  tone?: "accent" | "attention";
  role?: "alert";
  children: ReactNode;
};

export type SuccessStateProps = {
  title: string;
  description: string;
  href: string;
  cta: string;
};

export type RegistrationStep =
  | "role"
  | "account"
  | "verify-email"
  | "mentor-details"
  | "success";

export type PanelContent = { headline: string[]; description: string };

export type RoleOptionProps = {
  value: Role;
  title: string;
  description: string;
  iconSrc: string;
  checked: boolean;
  onSelect: (role: Role) => void;
};

export type AccountDetailsValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type AccountDetailsErrors = Partial<
  Record<keyof AccountDetailsValues, string>
>;

export type StepStatus = "complete" | "current" | "upcoming";

export type RegistrationStepperProps = {
  current: RegistrationStep;
  className?: string;
};

export type StepMarkerProps = {
  status: StepStatus;
  number: number;
  animateCheck: boolean;
};

export type ResetPasswordFormProps = {
  token: string | null;
};

export interface RegistrationState {
  role: Role | null;
  email: string | null;
  verified: boolean;
}

export type RegistrationContextValue = RegistrationState & {
  setRole: (role: Role) => void;
  setEmail: (email: string) => void;
  clearEmail: (email: string) => void;
  markVerified: () => void;
  clearState: () => void;
};

export type MentorDetailsValues = {
  githubUrl: string;
  yearsExperience: string;
  expertise: string;
  bio: string;
};

export type ResetPasswordFields = {
  newPassword: string;
  confirmNewPassword: string;
};
