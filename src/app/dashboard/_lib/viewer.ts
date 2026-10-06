import type { UserProfile } from "@/lib/api/types";

export type DashboardRole = "junior" | "mentor" | "applicant";

export type ApplicationStatus = "not-submitted" | "pending" | "rejected";

export type MentorDetails = {
  githubUrl: string;
  githubLabel: string;
  yearsExperience: number | null;
  expertise: string[];
  bio: string | null;
};

export type Viewer = {
  role: DashboardRole;
  firstName: string;
  fullName: string;
  initials: string;
  email: string;
  joinedLabel: string;
  mentor: MentorDetails | null;
  application: {
    status: ApplicationStatus;
    rejectionReason: string | null;
  } | null;
};

export const ROLE_LABELS: Record<DashboardRole, string> = {
  junior: "Junior developer",
  mentor: "Senior mentor",
  applicant: "Mentor applicant",
};

const APPLICATION_BADGES: Record<ApplicationStatus, string> = {
  pending: "Pending approval",
  rejected: "Not approved",
  "not-submitted": "Application incomplete",
};

export function accountBadge(viewer: Viewer) {
  if (viewer.role === "mentor") return "Admin verified";
  if (viewer.application) return APPLICATION_BADGES[viewer.application.status];
  return null;
}

const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

function roleFor(user: UserProfile): DashboardRole {
  if (user.role !== "SENIOR_MENTOR") return "junior";
  return user.mentorProfile?.approvalStatus === "APPROVED"
    ? "mentor"
    : "applicant";
}

function applicationStatusFor(user: UserProfile): ApplicationStatus {
  switch (user.mentorProfile?.approvalStatus) {
    case "PENDING":
      return "pending";
    case "REJECTED":
      return "rejected";
    default:
      return "not-submitted";
  }
}

export function toViewer(user: UserProfile): Viewer {
  const role = roleFor(user);
  const profile = user.mentorProfile;

  return {
    role,
    firstName: user.firstName,
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    initials: `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase(),
    email: user.email,
    joinedLabel: monthYear.format(new Date(user.createdAt)),
    mentor: profile
      ? {
          githubUrl: profile.githubUrl,
          githubLabel: profile.githubUrl.replace(/^https?:\/\/(www\.)?/, ""),
          yearsExperience: profile.yearsExperience,
          expertise: profile.expertise,
          bio: profile.bio,
        }
      : null,
    application:
      role === "applicant"
        ? {
            status: applicationStatusFor(user),
            rejectionReason: profile?.rejectionReason ?? null,
          }
        : null,
  };
}
