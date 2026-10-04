"use server";

import type { ActionResult } from "@/lib/action-result";
import { isOtpLockedError, register, verifyOtp } from "@/lib/api/auth";
import { ApiError, toActionFailure, type FieldMap } from "@/lib/api/errors";
import { clearSession } from "@/lib/api/session";
import type { UserRole } from "@/lib/api/types";
import { createMentorApplication } from "@/lib/api/users";
import type { Role } from "@/lib/registration-flow";
import { splitFullName } from "@/lib/validation";

const text = (value: unknown) => (typeof value === "string" ? value : "");

const API_ROLES: Record<Role, UserRole> = {
  junior: "JUNIOR_DEVELOPER",
  mentor: "SENIOR_MENTOR",
};

const toApiRole = (role: unknown) =>
  typeof role === "string" && Object.hasOwn(API_ROLES, role)
    ? API_ROLES[role as Role]
    : null;

export type RegisterAccountInput = {
  role: Role;
  fullName: string;
  email: string;
  password: string;
};

type AccountField = "fullName" | "email" | "password";

export type RegisterAccountResult = ActionResult<object, AccountField>;

const FULL_NAME_ERROR = {
  field: "fullName",
  message: "Enter your first and last name (up to 50 characters each)",
} as const;

const ACCOUNT_FIELDS: FieldMap<AccountField> = {
  firstName: FULL_NAME_ERROR,
  lastName: FULL_NAME_ERROR,
  email: "email",
  password: "password",
};

export async function registerAccount(
  input: RegisterAccountInput,
): Promise<RegisterAccountResult> {
  const role = toApiRole(input.role);
  if (!role) {
    return {
      ok: false,
      reason: "invalid",
      message: "Choose a role to continue.",
    };
  }
  const { firstName, lastName } = splitFullName(text(input.fullName));

  try {
    await register({
      firstName,
      lastName,
      email: text(input.email).trim(),
      password: text(input.password),
      role,
    });
    return { ok: true };
  } catch (error) {
    const failure = toActionFailure(error, ACCOUNT_FIELDS);

    if (failure.reason === "conflict") {
      failure.fieldErrors = { email: failure.message };
    }
    if (failure.reason === "rate-limited") {
      failure.message =
        "A code was sent recently. Please wait a minute before requesting another.";
    }
    if (failure.reason === "server") {
      failure.message =
        "We couldn't send the verification email. Please try again.";
    }
    return failure;
  }
}

export type VerifyEmailInput = {
  email: string;
  otp: string;
};

export type VerifyEmailResult = ActionResult<{ role: Role }>;

export async function verifyEmail(
  input: VerifyEmailInput,
): Promise<VerifyEmailResult> {
  try {
    const { user } = await verifyOtp({
      email: text(input.email).trim(),
      otp: text(input.otp),
    });
    return {
      ok: true,
      role: user.role === "SENIOR_MENTOR" ? "mentor" : "junior",
    };
  } catch (error) {
    if (isOtpLockedError(error)) {
      return {
        ok: false,
        reason: "otp-locked",
        message: "Too many incorrect attempts. Request a new code to continue.",
      };
    }

    const failure = toActionFailure(error);
    if (failure.reason === "invalid") {
      failure.message = "That code is incorrect or has expired.";
    }
    if (failure.reason === "conflict") {
      failure.message = "An account with this email already exists.";
    }
    if (failure.reason === "server") {
      failure.message =
        "Something went wrong. Request a new code and try again.";
    }
    return failure;
  }
}

export type MentorApplicationInput = {
  githubUrl: string;
  yearsExperience: number;
  expertise: string[];
  bio: string;
};

type MentorField = keyof MentorApplicationInput;

export type MentorApplicationResult = ActionResult<object, MentorField>;

const MENTOR_FIELDS: FieldMap<MentorField> = {
  githubUrl: {
    field: "githubUrl",
    message:
      "Enter a valid GitHub profile URL, like https://github.com/yourusername",
  },
  yearsExperience: {
    field: "yearsExperience",
    message: "Select your years of experience",
  },
  expertise: "expertise",
  bio: "bio",
};

export async function submitMentorApplication(
  input: MentorApplicationInput,
): Promise<MentorApplicationResult> {
  try {
    await createMentorApplication({
      githubUrl: text(input.githubUrl).trim(),
      yearsExperience: Number.isInteger(input.yearsExperience)
        ? input.yearsExperience
        : undefined,
      expertise: Array.isArray(input.expertise)
        ? input.expertise.filter((item) => typeof item === "string")
        : undefined,
      bio: text(input.bio).trim() || undefined,
    });
    return { ok: true };
  } catch (error) {
    const failure = toActionFailure(error, MENTOR_FIELDS);

    if (error instanceof ApiError && error.status === 401) {
      await clearSession();
      failure.message =
        "Your session has expired. Log in to finish your application.";
    }
    return failure;
  }
}
