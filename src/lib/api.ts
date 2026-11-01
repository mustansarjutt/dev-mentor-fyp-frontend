import "server-only";
import { ApiError } from "./api-errors";
import { ACCESS_TOKEN_COOKIE, getAccessToken, storeSession } from "./session";
import type {
  ApiErrorBody,
  AuthResponse,
  ChangePasswordRequest,
  CodeSnippetsResponse,
  CreateCodeSnippetRequest,
  CreateCodeSnippetResponse,
  CurrentUserResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MentorApplicationRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  UserProfileResponse,
  VerifyOtpRequest,
} from "./api-types";

const REQUEST_TIMEOUT_MS = 15_000;

function getApiBaseUrl() {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new Error(
      "API_URL is not set. Copy .env.example to .env.local and point it at the DevMentor API.",
    );
  }
  return baseUrl.replace(/\/+$/, "");
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  authenticated?: boolean;
  timeoutMs?: number;
  session?: { persistent: boolean };
};

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toApiError(status: number, body: unknown) {
  const message =
    body && typeof body === "object"
      ? (body as Partial<ApiErrorBody>).message
      : undefined;

  if (Array.isArray(message)) {
    return new ApiError(
      status,
      message.filter((item) => typeof item === "string"),
      true,
    );
  }
  return new ApiError(status, typeof message === "string" ? [message] : []);
}

async function apiRequest<T>(
  path: string,
  {
    method = "GET",
    body,
    authenticated = false,
    timeoutMs = REQUEST_TIMEOUT_MS,
    session,
  }: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  const isFormData = body instanceof FormData;
  if (body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const accessToken = await getAccessToken();
    if (!accessToken) throw new ApiError(401, ["Missing access token"]);
    headers.set(
      "Cookie",
      `${ACCESS_TOKEN_COOKIE}=${encodeURIComponent(accessToken)}`,
    );
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers,
      body: isFormData
        ? body
        : body === undefined
          ? undefined
          : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    console.error(`[api] ${method} ${path} could not reach the API`, error);
    throw new ApiError(0, ["Unable to reach the API"]);
  }

  const payload = await readBody(response);
  if (!response.ok) throw toApiError(response.status, payload);
  if (session) await storeSession(response.headers, session);

  return payload as T;
}

export function register(body: RegisterRequest) {
  return apiRequest<MessageResponse>("/auth/register", {
    method: "POST",
    body,
  });
}

export function verifyOtp(body: VerifyOtpRequest) {
  return apiRequest<AuthResponse>("/auth/verify-otp", {
    method: "POST",
    body,
    session: { persistent: true },
  });
}

export function isOtpLockedError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 400 &&
    error.message.startsWith("Too many incorrect attempts")
  );
}

export function login(
  body: LoginRequest,
  { rememberMe }: { rememberMe: boolean },
) {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body,
    session: { persistent: rememberMe },
  });
}

export function forgotPassword(body: ForgotPasswordRequest) {
  return apiRequest<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    body,
  });
}

export function resetPassword(body: ResetPasswordRequest) {
  return apiRequest<MessageResponse>("/auth/reset-password", {
    method: "POST",
    body,
  });
}

export function isInvalidResetLinkError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 400 &&
    (!error.isValidation ||
      error.messages.some((message) => /\btoken\b/i.test(message)))
  );
}

export async function getCurrentUser() {
  const { user } = await apiRequest<CurrentUserResponse>("/users/me", {
    authenticated: true,
  });
  return user;
}

export function updateProfile(body: UpdateProfileRequest) {
  return apiRequest<UserProfileResponse>("/users/me", {
    method: "PATCH",
    body,
    authenticated: true,
  });
}

export async function updateAvatar(avatar: File) {
  const body = new FormData();
  body.set("avatar", avatar);
  return apiRequest<UserProfileResponse>("/users/me/avatar", {
    method: "PUT",
    body,
    authenticated: true,
    timeoutMs: 60_000,
  });
}

export function removeAvatar() {
  return apiRequest<UserProfileResponse>("/users/me/avatar", {
    method: "DELETE",
    authenticated: true,
  });
}

export function updatePassword(body: ChangePasswordRequest) {
  return apiRequest<MessageResponse>("/auth/change-password", {
    method: "PATCH",
    body,
    authenticated: true,
  });
}

export function createMentorApplication(body: MentorApplicationRequest) {
  return apiRequest<UserProfileResponse>("/users/me/mentor-application", {
    method: "POST",
    body,
    authenticated: true,
  });
}

export function createCodeSnippet(body: CreateCodeSnippetRequest) {
  return apiRequest<CreateCodeSnippetResponse>("/code-snippet", {
    method: "POST",
    body,
    authenticated: true,
  });
}

export function getMyCodeSnippets(page: number) {
  return apiRequest<CodeSnippetsResponse>(
    `/code-snippet/my-snippets?page=${page}&limit=10`,
    { authenticated: true },
  );
}
