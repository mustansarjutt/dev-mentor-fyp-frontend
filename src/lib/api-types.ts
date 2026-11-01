export type UserRole = "JUNIOR_DEVELOPER" | "SENIOR_MENTOR" | "ADMIN";
export type MentorApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MentorProfile = {
  id: string;
  githubUrl: string;
  yearsExperience: number | null;
  expertise: string[];
  bio: string | null;
  approvalStatus: MentorApprovalStatus;
  rejectionReason: string | null;
  verifiedAt: string | null;
};

export type UserProfile = AuthUser & {
  mentorProfile: MentorProfile | null;
};

export type MessageResponse = {
  message: string;
};

export type AuthResponse = MessageResponse & {
  user: AuthUser;
};

export type UserProfileResponse = MessageResponse & {
  user: UserProfile;
};

export type CurrentUserResponse = {
  user: UserProfile;
};

export type ApiErrorBody = {
  statusCode: number;
  message: string | string[];
  error?: string;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
};

export type VerifyOtpRequest = {
  email: string;
  otp: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type ForgotPasswordRequest = {
  email: string;
};

export type ResetPasswordRequest = {
  token: string;
  newPassword: string;
};

export type ChangePasswordRequest = {
  currentPassword: string;
  newPassword: string;
};

export type UpdateProfileRequest = {
  firstName?: string;
  lastName?: string;
  githubUrl?: string;
  yearsExperience?: number | null;
  expertise?: string[];
  bio?: string | null;
};

export type MentorApplicationRequest = {
  githubUrl: string;
  yearsExperience?: number;
  expertise?: string[];
  bio?: string;
};

export type SnippetLanguage =
  "JAVASCRIPT" | "TYPESCRIPT" | "PYTHON" | "JAVA" | "CPP";

export type SnippetStatus =
  | "DRAFT"
  | "PENDING_AI"
  | "AWAITING_MENTOR"
  | "UNDER_REVIEW"
  | "COMPLETED"
  | "REJECTED";

export type CodeSnippet = {
  id: string;
  title: string;
  description: string;
  language: SnippetLanguage;
  code: string;
  status: SnippetStatus;
  authorId: string;
  assignedMentorId: string | null;
  submittedAt: string | null;
  claimedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags: { id: string; name: string; slug: string; source: "USER" | "AI" }[];
};

export type CreateCodeSnippetRequest = Pick<
  CodeSnippet,
  "title" | "description" | "language" | "code"
> & { tagIds: string[] };

export type CreateCodeSnippetResponse = MessageResponse & { data: CodeSnippet };

export type CodeSnippetsResponse = {
  data: CodeSnippet[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};
