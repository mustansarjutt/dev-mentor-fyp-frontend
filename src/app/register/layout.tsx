import { AuthShell } from "@/components/auth/auth-shell";
import { RegistrationPanelCopy } from "./_components/panel-copy";

export default function RegisterLayout({ children }: LayoutProps<"/register">) {
  return <AuthShell panel={<RegistrationPanelCopy />}>{children}</AuthShell>;
}
