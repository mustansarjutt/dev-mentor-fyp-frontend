import type { ReactNode } from "react";
import { RegistrationGuard } from "@/components/auth/registration-guard";
import { RegistrationProvider } from "@/components/auth/registration-provider";

export default function RegistrationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RegistrationProvider>
      <RegistrationGuard>{children}</RegistrationGuard>
    </RegistrationProvider>
  );
}
