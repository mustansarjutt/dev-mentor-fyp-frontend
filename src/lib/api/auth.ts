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

/** Emails a registration code. Calling it again with the same body resends the code. */
export async function register(body: RegisterRequest) {
  const { data } = await apiRequest<MessageResponse>("/auth/register", {
    method: "POST",
    body,
  });
  return data;
}

/** Verifies the code, creates the account and signs the visitor in. */
export async function verifyOtp(body: VerifyOtpRequest) {
  const { data, headers } = await apiRequest<AuthResponse>("/auth/verify-otp", {
    method: "POST",
    body,
  });
  await storeSession(headers);
  return data;
}

/** The 5th wrong code destroys it; a new one can be requested right away. */
export function isOtpLockedError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 400 &&
    error.message.startsWith("Too many incorrect attempts")
  );
}
