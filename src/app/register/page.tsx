import type { Metadata } from "next";
import { ChooseRoleForm } from "./_components/choose-role-form";

export const metadata: Metadata = {
  title: "Choose your role",
};

export default function ChooseRolePage() {
  return <ChooseRoleForm />;
}
