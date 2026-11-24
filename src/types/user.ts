export type UserRole = "JUNIOR_DEVELOPER" | "SENIOR_MENTOR";

export interface MentorProfile {
  id: string;
  githubUrl: string;
  yearsExperience: number | null;
  expertise: string[];
  bio: string | null;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  verifiedAt: string | null;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  mentorProfile: MentorProfile | null;
}
