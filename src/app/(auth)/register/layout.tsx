import type { ReactNode } from "react";
import { RegistrationGuard } from "@/components/auth/registration-guard";

export default function RegistrationLayout({ children }: { children: ReactNode }) {
  return <RegistrationGuard>{children}</RegistrationGuard>;
}
