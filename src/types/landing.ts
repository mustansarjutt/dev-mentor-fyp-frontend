import type { ReactNode } from "react";
import type { Role } from "./auth";

export type Path = {
  role: Role;
  icon: string;
  title: string;
  description: string;
  points: string[];
  cta: string;
};

export type DiffLine = {
  type: " " | "+" | "-";
  before?: number;
  after?: number;
  code: string;
};

export type ReviewCommentProps = {
  avatar: ReactNode;
  author: string;
  badge: string;
  action: ReactNode;
  delay: number;
  children: ReactNode;
};
