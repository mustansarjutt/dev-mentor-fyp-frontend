import type { Metadata } from "next";
import { DashboardShell } from "../_components/dashboard-shell";
import { loadViewer } from "../_lib/viewer";
import { NameForm } from "./_components/name-form";
import { PasswordForm } from "./_components/password-form";
import { PhotoForm } from "./_components/photo-form";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const viewer = await loadViewer();

  return (
    <DashboardShell
      viewer={viewer}
      current="/dashboard/profile"
      eyebrow="Account"
      title="Profile"
      subtitle="Update your name, photo and password."
    >
      <div className="flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
        <PhotoForm initials={viewer.initials} photoUrl={viewer.avatarUrl} />
        <NameForm firstName={viewer.firstName} lastName={viewer.lastName} />
        <PasswordForm />
      </div>
    </DashboardShell>
  );
}
