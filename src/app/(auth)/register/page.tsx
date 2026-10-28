import type { Metadata } from "next";
import { ChooseRoleForm } from "@/components/auth/choose-role-form";

export const metadata: Metadata = {
  title: "Choose your role",
};

export default async function ChooseRolePage({
  searchParams,
}: PageProps<"/register">) {
  const { role } = await searchParams;
  const initialRole = role === "mentor" || role === "junior" ? role : undefined;
  return (
    <ChooseRoleForm key={initialRole ?? "saved"} initialRole={initialRole} />
  );
}
