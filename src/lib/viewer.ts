import { redirect } from "next/navigation";
import { ApiError } from "./api-errors";
import type { UserProfile } from "./api-types";
import { getCurrentUser } from "./api";

export type Viewer = {
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  email: string;
  avatarUrl: string | null;
  role: UserProfile["role"];
  roleLabel: string;
  badge: string | null;
  mentorProfile: UserProfile["mentorProfile"];
};

function describeRole(user: UserProfile) {
  if (user.role !== "SENIOR_MENTOR") {
    return { roleLabel: "Junior developer", badge: null };
  }
  switch (user.mentorProfile?.approvalStatus) {
    case "APPROVED":
      return { roleLabel: "Senior mentor", badge: "Verified" };
    case "PENDING":
      return { roleLabel: "Mentor applicant", badge: "Pending approval" };
    case "REJECTED":
      return { roleLabel: "Mentor applicant", badge: "Not approved" };
    default:
      return { roleLabel: "Mentor applicant", badge: "Application incomplete" };
  }
}

export async function loadViewer(): Promise<Viewer> {
  let user: UserProfile;
  try {
    user = await getCurrentUser();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    throw error;
  }
  if (user.role === "ADMIN") redirect("/");

  return {
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    initials:
      `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase(),
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    mentorProfile: user.role === "SENIOR_MENTOR" ? user.mentorProfile : null,
    ...describeRole(user),
  };
}
