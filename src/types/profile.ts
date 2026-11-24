import type { ReactNode } from "react";
import type { User } from "./user";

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
