import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthPanelCopy } from "./_components/panel-copy";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell panel={<AuthPanelCopy />}>{children}</AuthShell>;
}
