import type { Metadata } from "next";
import { ResetPasswordForm } from "../_components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
};

// Opened from the link in the password reset email, which carries a `token`.
export default async function ResetPasswordPage({
  searchParams,
}: PageProps<"/reset-password">) {
  const { token } = await searchParams;

  return (
    <ResetPasswordForm hasResetToken={typeof token === "string" && token !== ""} />
  );
}
