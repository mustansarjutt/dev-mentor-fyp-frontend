import type { Role } from "./auth";
import type {
  AuthorSnippet,
  ClaimedSnippet,
  ClaimStats,
  MentorClaimedSnippetStatus,
  MentorSnippet,
  PaginationMeta,
  Snippet,
  SnippetApiLanguage,
  SnippetDetail,
  SnippetLanguage,
  SnippetReview,
  SnippetStatus,
  Tag,
} from "./snippet";
import type { User, UserRole } from "./user";

export interface AccountDetailPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
}

export interface RegisterAccountRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export type AuthRequestResult =
  | { success: true; message: string }
  | { success: false; message: string; status: number | null };

export type RegisterAccountResult = AuthRequestResult;

export type GetCurrentUserResult =
  | { success: true; user: User }
  | { success: false; message: string; status: number | null };

export interface MentorApplicationPayload {
  githubUrl: string;
  yearsExperience?: number;
  expertise?: string[];
  bio?: string;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  githubUrl?: string;
  yearsExperience?: number | null;
  expertise?: string[];
  bio?: string | null;
}

export type ProfileMutationResult = GetCurrentUserResult & { message: string };

export interface GetTagsParams {
  search?: string;
  limit?: number;
}

export type GetTagsResult =
  | { success: true; tags: Tag[] }
  | { success: false; message: string; status: number | null };

export type CreateSnippetResult =
  | { success: true; message: string; snippet?: Snippet }
  | { success: false; message: string; status: number | null };

export interface GetMySnippetsParams {
  page?: number;
  limit?: number;
  status?: SnippetStatus;
  language?: SnippetLanguage | SnippetApiLanguage;
}

export type GetMySnippetsResult =
  | { success: true; snippets: AuthorSnippet[]; meta: PaginationMeta }
  | { success: false; message: string; status: number | null };

export type SnippetMutationResult =
  | { success: true; message: string; snippet: AuthorSnippet }
  | { success: false; message: string; status: number | null };

export type DeleteSnippetResult =
  | { success: true; message: string }
  | { success: false; message: string; status: number | null };

export interface GetSnippetQueueParams {
  page?: number;
  limit?: number;
  language?: SnippetLanguage | SnippetApiLanguage;
  tagId?: string;
}

export type GetSnippetQueueResult =
  | { success: true; snippets: MentorSnippet[]; meta: PaginationMeta }
  | { success: false; message: string; status: number | null };

export type ClaimSnippetResult =
  | {
      success: true;
      message: string;
      snippet: MentorSnippet & Pick<ClaimedSnippet, "claimExpiresAt">;
    }
  | { success: false; message: string; status: number | null };

export type UnclaimSnippetResult =
  | { success: true; message: string; snippet: MentorSnippet }
  | { success: false; message: string; status: number | null };

export interface GetClaimedSnippetsParams {
  page?: number;
  limit?: number;
  status?: MentorClaimedSnippetStatus;
}

export type GetClaimedSnippetsResult =
  | { success: true; snippets: ClaimedSnippet[]; meta: PaginationMeta }
  | { success: false; message: string; status: number | null };

export type GetClaimStatsResult =
  | { success: true; stats: ClaimStats }
  | { success: false; message: string; status: number | null };

export type GetSnippetByIdResult =
  | { success: true; snippet: SnippetDetail }
  | { success: false; message: string; status: number | null };

export type SubmitSnippetReviewResult =
  | { success: true; message: string; review: SnippetReview }
  | { success: false; message: string; status: number | null };
