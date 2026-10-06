import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import { getCurrentUser } from "@/lib/api/users";
import { ApplicantDashboard } from "./_components/applicant/applicant-dashboard";
import { JuniorDashboard } from "./_components/junior/junior-dashboard";
import { MentorDashboard } from "./_components/mentor/mentor-dashboard";
import { toViewer } from "./_lib/viewer";

export const metadata: Metadata = {
  title: "Dashboard",
};

async function loadUser() {
  try {
    return await getCurrentUser();
  } catch (error) {
    // No session cookie, or one the API no longer accepts.
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export default async function DashboardPage() {
  const user = await loadUser();
  if (!user) redirect("/login");
  // Admins manage the platform from the admin panel, not this dashboard.
  if (user.role === "ADMIN") redirect("/");

  const viewer = toViewer(user);

  switch (viewer.role) {
    case "junior":
      return <JuniorDashboard viewer={viewer} />;
    case "mentor":
      return <MentorDashboard viewer={viewer} />;
    case "applicant":
      return <ApplicantDashboard viewer={viewer} />;
  }
}
