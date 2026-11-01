import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-cover";
import { loadViewer } from "@/lib/viewer";
import { NameForm } from "@/components/dashboard/profile-and-account/name-form";
import { MentorProfileForm } from "@/components/dashboard/profile-and-account/mentor-profile-form";
import { PasswordForm } from "@/components/dashboard/password-form";
import { PhotoForm } from "@/components/dashboard/photo-form";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const viewer = await loadViewer();

  return (
    <DashboardShell
      viewer={viewer}
      current="/dashboard/account"
      eyebrow="Account"
      title="Account Info"
      subtitle="Manage your profile and account details."
    >
      <div className="flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
        <PhotoForm initials={viewer.initials} photoUrl={viewer.avatarUrl} />
        <NameForm firstName={viewer.firstName} lastName={viewer.lastName} />
        {viewer.mentorProfile ? (
          <MentorProfileForm profile={viewer.mentorProfile} />
        ) : null}
        <PasswordForm />
      </div>
    </DashboardShell>
  );
}
