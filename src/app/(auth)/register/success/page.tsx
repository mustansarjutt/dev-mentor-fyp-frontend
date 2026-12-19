import type { Metadata } from "next";
import { SuccessState } from "@/components/auth/auth-ui";

export const metadata: Metadata = {
  title: "Registration successful",
};

export default function RegistrationSuccessPage() {
  return (
    <SuccessState
      title="Registration successful"
      description="Welcome to the platform! Your account is ready."
      href="/dashboard"
      cta="Go to dashboard"
    />
  );
}
