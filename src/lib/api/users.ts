import { API_URL, responseMessage } from "./common";
import type {
  GetCurrentUserResult,
  MentorApplicationPayload,
  ProfileMutationResult,
  UpdateProfilePayload,
} from "@/types/api";
import type { User } from "@/types/user";

async function requestUser(
  path: string,
  options: RequestInit,
  errorMessage: string,
  successMessage = "",
): Promise<ProfileMutationResult> {
  try {
    const response = await fetch(`${API_URL}/users/me${path}`, {
      ...options,
      credentials: "include",
    });
    const data = (await response.json().catch(() => null)) as {
      user?: User;
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(data, errorMessage),
      };
    }

    if (!data?.user?.id) {
      return {
        success: false,
        status: null,
        message: errorMessage,
      };
    }

    return {
      success: true,
      user: data.user,
      message: responseMessage(data, successMessage),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export function getCurrentUser(signal?: AbortSignal): Promise<GetCurrentUserResult> {
  return requestUser(
    "",
    { cache: "no-store", signal },
    "Unable to load your profile. Please try again.",
  );
}

export function updateProfile(payload: UpdateProfilePayload) {
  return requestUser(
    "",
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Unable to update your profile. Please try again.",
    "Profile updated successfully.",
  );
}

export function submitMentorApplication(payload: MentorApplicationPayload) {
  return requestUser(
    "/mentor-application",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Unable to submit your application. Please try again.",
    "Mentor application submitted.",
  );
}

export function updateAvatar(file: File) {
  const body = new FormData();
  body.append("avatar", file);
  return requestUser(
    "/avatar",
    { method: "PUT", body },
    "Unable to upload your photo. Please try again.",
    "Profile photo updated.",
  );
}

export function removeAvatar() {
  return requestUser(
    "/avatar",
    { method: "DELETE" },
    "Unable to remove your photo. Please try again.",
    "Profile photo removed.",
  );
}
