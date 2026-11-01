import type { Metadata } from "next";
import { ProfileCard } from "@/components/dashboard/profile-and-account/profile-card";
import { loadViewer } from "@/lib/viewer";
import { DashboardCover } from "@/components/dashboard/common/dashboard-cover";

export const metadata: Metadata = {
  title: "Dashboard",
};

const todayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export default async function DashboardPage() {
  const viewer = await loadViewer();

  return (
    <DashboardCover
      viewer={viewer}
      current="/dashboard"
      eyebrow={todayFormat.format(new Date())}
      title={`Hello, ${viewer.firstName}`}
    >
      <ProfileCard viewer={viewer} />
    </DashboardCover>
  );
}
