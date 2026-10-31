"use server";

import { revalidatePath } from "next/cache";
import type { ActionFailure, ActionResult } from "./action-result";
import {
  removeAvatar,
  updateAvatar,
  updatePassword,
  updateProfile,
} from "./api";
import { ApiError, toActionFailure, type FieldMap } from "./api-errors";
import type { MentorProfile } from "./api-types";
import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_RULES,
  PHOTO_MAX_MB,
  toText,
  validatePhoto,
} from "./validation";

const INVALID: ActionFailure = {
  ok: false,
  reason: "invalid",
  message: "Please check your details and try again.",
};

const isValidName = (name: string) =>
  name.length > 0 && name.length <= NAME_MAX_LENGTH;

function refreshProfile() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/account");
}

function profileFailure<Field extends string = never>(
  error: unknown,
  fields: FieldMap<Field> = {},
): ActionFailure<Field> {
  const failure = toActionFailure(error, fields);
  if (failure.reason === "unauthorized") {
    failure.message =
      "Your session has expired. Log in again to update your profile.";
  }
  if (error instanceof ApiError && error.status === 413) {
    failure.reason = "invalid";
    failure.message = `Choose an image up to ${PHOTO_MAX_MB} MB.`;
  }
  return failure;
}

export type NameInput = {
  firstName: string;
  lastName: string;
};

export type NameResult = ActionResult<NameInput, keyof NameInput>;

export async function saveName(input: NameInput): Promise<NameResult> {
  const firstName = toText(input.firstName).trim();
  const lastName = toText(input.lastName).trim();
  if (!isValidName(firstName) || !isValidName(lastName)) return INVALID;

  let user;
  try {
    ({ user } = await updateProfile({ firstName, lastName }));
  } catch (error) {
    return profileFailure(error, {
      firstName: "firstName",
      lastName: "lastName",
    });
  }
  refreshProfile();
  return { ok: true, firstName: user.firstName, lastName: user.lastName };
}

export type MentorProfileInput = Pick<
  MentorProfile,
  "githubUrl" | "yearsExperience" | "expertise" | "bio"
>;

export type MentorProfileResult = ActionResult<
  { profile: MentorProfile },
  keyof MentorProfileInput
>;

export async function saveMentorProfile(
  input: MentorProfileInput,
): Promise<MentorProfileResult> {
  let user;
  try {
    ({ user } = await updateProfile({
      githubUrl: toText(input.githubUrl).trim(),
      yearsExperience: input.yearsExperience,
      expertise: input.expertise,
      bio: input.bio === null ? null : toText(input.bio).trim(),
    }));
  } catch (error) {
    return profileFailure(error, {
      githubUrl: "githubUrl",
      yearsExperience: "yearsExperience",
      expertise: "expertise",
      bio: "bio",
    });
  }
  if (!user.mentorProfile) {
    return {
      ok: false,
      reason: "conflict",
      message: "Submit your mentor application before updating mentor details.",
    };
  }
  refreshProfile();
  return { ok: true, profile: user.mentorProfile };
}

export type PasswordChangeInput = {
  currentPassword: string;
  newPassword: string;
};

export type PasswordChangeResult = ActionResult<
  object,
  keyof PasswordChangeInput
>;

export async function changePassword(
  input: PasswordChangeInput,
): Promise<PasswordChangeResult> {
  const currentPassword = toText(input.currentPassword);
  const newPassword = toText(input.newPassword);
  if (
    !currentPassword ||
    currentPassword.length > PASSWORD_MAX_LENGTH ||
    newPassword.length > PASSWORD_MAX_LENGTH ||
    !PASSWORD_RULES.every((rule) => rule.test(newPassword))
  )
    return INVALID;

  try {
    await updatePassword({ currentPassword, newPassword });
    return { ok: true };
  } catch (error) {
    const failure = profileFailure<keyof PasswordChangeInput>(error, {
      currentPassword: "currentPassword",
      newPassword: "newPassword",
    });
    if (
      error instanceof ApiError &&
      error.status === 400 &&
      !error.isValidation
    ) {
      if (error.message === "Current password is incorrect") {
        failure.fieldErrors = { currentPassword: error.message };
      } else if (
        error.message ===
        "New password must be different from the current password"
      ) {
        failure.fieldErrors = { newPassword: error.message };
      }
    }
    return failure;
  }
}

export async function savePhoto(formData: FormData): Promise<ActionResult> {
  const photo = formData.get("avatar");
  if (!(photo instanceof File)) {
    return { ...INVALID, message: "Choose an image to upload." };
  }
  const error = validatePhoto(photo);
  if (error) return { ...INVALID, message: error };

  try {
    await updateAvatar(photo);
  } catch (error) {
    return profileFailure(error);
  }
  refreshProfile();
  return { ok: true };
}

export async function removePhoto(): Promise<ActionResult> {
  try {
    await removeAvatar();
  } catch (error) {
    return profileFailure(error);
  }
  refreshProfile();
  return { ok: true };
}
