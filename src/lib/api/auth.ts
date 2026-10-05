import "server-only";
import { apiRequest } from "./client";
import { ApiError } from "./errors";
import { storeSession } from "./session";
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
} from "./types";

export async function register(body: RegisterRequest) {
  const { data } = await apiRequest<MessageResponse>("/auth/register", {
    method: "POST",
    body,
  });
  return data;
}

export async function verifyOtp(body: VerifyOtpRequest) {
  const { data, headers } = await apiRequest<AuthResponse>("/auth/verify-otp", {
    method: "POST",
    body,
  });
  await storeSession(headers);
  return data;
}

export function isOtpLockedError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 400 &&
    error.message.startsWith("Too many incorrect attempts")
  );
}

export async function login(
  body: LoginRequest,
  { rememberMe }: { rememberMe: boolean },
) {
  const { data, headers } = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body,
  });
  await storeSession(headers, { persistent: rememberMe });
  return data;
}

export async function forgotPassword(body: ForgotPasswordRequest) {
  const { data } = await apiRequest<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    body,
  });
  return data;
}

export async function resetPassword(body: ResetPasswordRequest) {
  const { data } = await apiRequest<MessageResponse>("/auth/reset-password", {
    method: "POST",
    body,
  });
  return data;
}

export function isInvalidResetLinkError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 400 &&
    (!error.isValidation ||
      error.messages.some((message) => /\btoken\b/i.test(message)))
  );
}
