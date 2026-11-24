import { API_URL, responseMessage } from "./common";
import type {
  AccountDetailPayload,
  AuthRequestResult,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterAccountRequest,
  RegisterAccountResult,
  ResendOtpPayload,
  ResetPasswordPayload,
  VerifyOtpPayload,
} from "@/types/api";

const API_ROLES: Record<
  AccountDetailPayload["role"],
  RegisterAccountRequest["role"]
> = {
  junior: "JUNIOR_DEVELOPER",
  mentor: "SENIOR_MENTOR",
};

async function postAuth(
  path: string,
  payload:
    | RegisterAccountRequest
    | VerifyOtpPayload
    | ResendOtpPayload
    | LoginPayload
    | ForgotPasswordPayload
    | ResetPasswordPayload
    | undefined,
  messages: { success: string; failure: string },
  credentials?: RequestCredentials,
): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/${path}`, {
      body: JSON.stringify(payload),
      method: "POST",
      credentials,
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(data, messages.failure),
      };
    }

    return {
      message: responseMessage(data, messages.success),
      success: true,
    };
  } catch {
    return {
      message: "We couldn't reach the server. Check your connection and try again.",
      success: false,
      status: null,
    };
  }
}

export async function registerAccount(
  payload: AccountDetailPayload,
): Promise<RegisterAccountResult> {
  const request: RegisterAccountRequest = {
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
    role: API_ROLES[payload.role],
  };

  return postAuth(
    "register",
    request,
    {
      success: "An OTP has been sent to your email.",
      failure: "Unable to register. Please try again.",
    },
    "include",
  );
}

export async function resendOtp(
  payload: ResendOtpPayload,
): Promise<AuthRequestResult> {
  const result = await postAuth(
    "resend-otp",
    payload,
    {
      success: "A new verification code was sent. Use the latest email.",
      failure: "We couldn't resend the code. Please try again.",
    },
    "include",
  );

  if (!result.success && result.status === 404) {
    return {
      ...result,
      message: "Re-enter your account details to request a new code.",
    };
  }

  return result;
}

export async function verifyOtp(payload: VerifyOtpPayload): Promise<AuthRequestResult> {
  return postAuth(
    "verify-otp",
    payload,
    {
      success: "Email verified. Your account has been created.",
      failure: "Unable to verify the code. Please try again.",
    },
    "include",
  );
}

export async function login(payload: LoginPayload): Promise<AuthRequestResult> {
  return postAuth(
    "login",
    { email: payload.email.trim().toLowerCase(), password: payload.password },
    {
      success: "Logged in successfully.",
      failure: "Unable to log in. Please try again.",
    },
    "include",
  );
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<AuthRequestResult> {
  return postAuth(
    "forgot-password",
    { email: payload.email.trim().toLowerCase() },
    {
      success: "If an account exists for this email, a password reset link has been sent.",
      failure: "Unable to send a reset link. Please try again.",
    },
  );
}

export async function logout(): Promise<AuthRequestResult> {
  return postAuth(
    "logout",
    undefined,
    {
      success: "Logged out successfully.",
      failure: "Unable to log out. Please try again.",
    },
    "include",
  );
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<AuthRequestResult> {
  return postAuth("reset-password", payload, {
    success: "Your password has been reset.",
    failure: "Unable to reset your password. Please try again.",
  });
}
