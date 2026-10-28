import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { loadViewer } from "@/lib/viewer";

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
    <DashboardShell
      viewer={viewer}
      current="/dashboard"
      eyebrow={todayFormat.format(new Date())}
      title={`Hello, ${viewer.firstName}`}
    />
  );
}
