import type { Metadata } from "next";
import { ResetPasswordForm } from "../_components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<"/reset-password">) {
  const { token } = await searchParams;

  return (
    <ResetPasswordForm
      token={typeof token === "string" && token !== "" ? token : null}
    />
  );
}
