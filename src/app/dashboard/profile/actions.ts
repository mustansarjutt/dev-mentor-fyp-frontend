"use server";

import type { ActionFailure, ActionResult } from "@/lib/action-result";
import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_RULES,
  PHOTO_MAX_MB,
  PHOTO_TYPES,
  toText,
} from "@/lib/validation";

const INVALID: ActionFailure = {
  ok: false,
  reason: "invalid",
  message: "Please check your details and try again.",
};

const isValidName = (name: string) =>
  name.length > 0 && name.length <= NAME_MAX_LENGTH;

export type NameInput = {
  firstName: string;
  lastName: string;
};

export type NameResult = ActionResult<object, keyof NameInput>;

export async function saveName(input: NameInput): Promise<NameResult> {
  const firstName = toText(input.firstName).trim();
  const lastName = toText(input.lastName).trim();
  if (!isValidName(firstName) || !isValidName(lastName)) return INVALID;

  return { ok: true };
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
    newPassword.length > PASSWORD_MAX_LENGTH ||
    !PASSWORD_RULES.every((rule) => rule.test(newPassword))
  )
    return INVALID;

  return { ok: true };
}

export async function savePhoto(formData: FormData): Promise<ActionResult> {
  const photo = formData.get("photo");
  if (
    !(photo instanceof File) ||
    !PHOTO_TYPES.includes(photo.type) ||
    photo.size > PHOTO_MAX_MB * 1024 * 1024
  )
    return INVALID;

  return { ok: true };
}

export async function removePhoto(): Promise<ActionResult> {
  return { ok: true };
}
