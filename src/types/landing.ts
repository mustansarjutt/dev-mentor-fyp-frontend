import type { Role } from "./auth";

export type Path = {
  role: Role;
  icon: string;
  title: string;
  description: string;
  points: string[];
  cta: string;
};