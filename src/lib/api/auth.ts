import "server-only";
import { apiRequest } from "./client";
import { ApiError } from "./errors";
import { storeSession } from "./session";
import type {
  AuthResponse,
  MessageResponse,
  RegisterRequest,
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
