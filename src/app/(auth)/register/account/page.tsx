import type { Metadata } from "next";
import { AccountDetailsForm } from "../_components/account-details-form";

export const metadata: Metadata = {
  title: "Account details",
};

export default function AccountDetailsPage() {
  return <AccountDetailsForm />;
}
