import type { Metadata } from "next";
import { SuccessState } from "@/components/auth/auth-ui";

export const metadata: Metadata = {
  title: "Password reset successful",
};

export default function ResetPasswordSuccessPage() {
  return (
    <SuccessState
      title="Password reset successful"
      description="You can now log in with your new password."
      href="/login"
      cta="Back to login"
    />
  );
}
