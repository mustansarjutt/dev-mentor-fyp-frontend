import type { ReactNode } from "react";
import { RegistrationProvider } from "@/components/auth/registration";

export default function RegistrationLayout({ children }: { children: ReactNode }) {
  return <RegistrationProvider>{children}</RegistrationProvider>;
}
