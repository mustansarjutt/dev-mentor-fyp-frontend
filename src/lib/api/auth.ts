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

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(data, "Unable to register. Please try again."),
      };
    }

    return {
      success: true,
      message: responseMessage(data, "An OTP has been sent to your email."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function resendOtp(
  payload: ResendOtpPayload,
): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/resend-otp`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message:
          response.status === 404
            ? "Re-enter your account details to request a new code."
            : responseMessage(
                data,
                "We couldn't resend the code. Please try again.",
              ),
      };
    }

    return {
      success: true,
      message: responseMessage(
        data,
        "A new verification code was sent. Use the latest email.",
      ),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function verifyOtp(
  payload: VerifyOtpPayload,
): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/verify-otp`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to verify the code. Please try again.",
        ),
      };
    }

    return {
      success: true,
      message: responseMessage(
        data,
        "Email verified. Your account has been created.",
      ),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function login(payload: LoginPayload): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
      }),
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(data, "Unable to log in. Please try again."),
      };
    }

    return {
      success: true,
      message: responseMessage(data, "Logged in successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: payload.email.trim().toLowerCase() }),
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to send a reset link. Please try again.",
        ),
      };
    }

    return {
      success: true,
      message: responseMessage(
        data,
        "If an account exists for this email, a password reset link has been sent.",
      ),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function logout(): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(data, "Unable to log out. Please try again."),
      };
    }

    return {
      success: true,
      message: responseMessage(data, "Logged out successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<AuthRequestResult> {
  try {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to reset your password. Please try again.",
        ),
      };
    }

    return {
      success: true,
      message: responseMessage(data, "Your password has been reset."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}
