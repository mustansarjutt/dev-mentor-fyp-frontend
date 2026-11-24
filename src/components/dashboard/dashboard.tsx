import { FadeIn } from "@/components/ui/motion";
import { DashboardHeader } from "./dashboard-shell";
import { ProfileCard } from "./profile-card";

export function Dashboard() {
  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title="Profile"
        description="Your profile and account details."
      />
      <ProfileCard />
    </FadeIn>
  );
}
