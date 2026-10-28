import type { Metadata } from "next";
import { AccountDetailsForm } from "@/components/auth/account-details-form";

export const metadata: Metadata = {
  title: "Account details",
};

export default function AccountDetailsPage() {
  return <AccountDetailsForm />;
}
