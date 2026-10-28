"use server";

import type { ActionFailure, ActionResult } from "./action-result";
import {
  forgotPassword,
  isInvalidResetLinkError,
  login,
  resetPassword,
} from "./api";
import { toActionFailure, type FieldMap } from "./api-errors";
import { toText } from "./validation";
import { redirect } from "next/navigation";
import { clearSession } from "./session";

const INVALID_EMAIL = {
  field: "email",
  message: "Enter a valid email address.",
} as const;

const RATE_LIMITED_MESSAGE =
  "Too many attempts. Please wait a minute and try again.";

export type LoginInput = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type LoginField = "email" | "password";

export type LoginResult = ActionResult<object, LoginField>;

const LOGIN_FIELDS: FieldMap<LoginField> = {
  email: INVALID_EMAIL,
  password: "password",
};

export async function submitLogin(input: LoginInput): Promise<LoginResult> {
  try {
    await login(
      { email: toText(input.email).trim(), password: toText(input.password) },
      { rememberMe: input.rememberMe === true },
    );
    return { ok: true };
  } catch (error) {
    const failure = toActionFailure(error, LOGIN_FIELDS);

    if (failure.reason === "unauthorized") {
      failure.message = "Invalid email or password.";
    }
    if (failure.reason === "forbidden") {
      failure.message = "Your account has been suspended.";
    }
    if (failure.reason === "rate-limited") {
      failure.message = RATE_LIMITED_MESSAGE;
    }
    return failure;
  }
}

export type PasswordResetRequestInput = {
  email: string;
};

export type PasswordResetRequestResult = ActionResult<object, "email">;

export async function requestPasswordReset(
  input: PasswordResetRequestInput,
): Promise<PasswordResetRequestResult> {
  try {
    await forgotPassword({ email: toText(input.email).trim() });
    return { ok: true };
  } catch (error) {
    const failure = toActionFailure(error, { email: INVALID_EMAIL });

    if (failure.reason === "rate-limited") {
      failure.message = RATE_LIMITED_MESSAGE;
    }
    if (failure.reason === "server") {
      failure.message = "We couldn't send the reset email. Please try again.";
    }
    return failure;
  }
}

export type NewPasswordInput = {
  token: string;
  newPassword: string;
};

export type NewPasswordResult = ActionResult<object, "newPassword">;

const LINK_EXPIRED: ActionFailure = {
  ok: false,
  reason: "link-expired",
  message: "This reset link is invalid or has expired.",
};

const NEW_PASSWORD_FIELDS: FieldMap<"newPassword"> = {
  newPassword: "newPassword",
  password: "newPassword",
};

export async function saveNewPassword(
  input: NewPasswordInput,
): Promise<NewPasswordResult> {
  const token = toText(input.token);
  if (!token) return LINK_EXPIRED;

  try {
    await resetPassword({ token, newPassword: toText(input.newPassword) });
    return { ok: true };
  } catch (error) {
    if (isInvalidResetLinkError(error)) return LINK_EXPIRED;
    return toActionFailure(error, NEW_PASSWORD_FIELDS);
  }
}

export async function logOut() {
  await clearSession();
  redirect("/login");
}
