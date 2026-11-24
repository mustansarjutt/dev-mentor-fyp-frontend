import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { ProfileCard } from "@/components/profile/profile-card";
import { FadeIn } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Profile | DevMentor",
};

export default function ProfilePage() {
  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title="Profile"
        description="View and edit your profile."
      />
      <ProfileCard />
    </FadeIn>
  );
}
