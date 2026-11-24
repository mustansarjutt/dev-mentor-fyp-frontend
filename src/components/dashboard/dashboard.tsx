"use client";

import { FadeIn } from "@/components/ui/motion";
import { DashboardHeader, useDashboard } from "./dashboard-shell";

export function Dashboard() {
  const { user } = useDashboard();
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title={fullName ? `Welcome, ${fullName}` : "Welcome"}
      />
    </FadeIn>
  );
}
