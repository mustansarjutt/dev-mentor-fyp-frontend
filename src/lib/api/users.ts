import { API_URL, responseMessage } from "./common";
import type {
  GetCurrentUserResult,
  MentorApplicationPayload,
  ProfileMutationResult,
  UpdateProfilePayload,
} from "@/types/api";
import type { User } from "@/types/user";

export async function getCurrentUser(
  signal?: AbortSignal,
): Promise<GetCurrentUserResult> {
  try {
    const response = await fetch(`${API_URL}/users/me`, {
      cache: "no-store",
      credentials: "include",
      signal,
    });

    const data = (await response.json().catch(() => null)) as {
      user?: User;
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load your profile. Please try again.",
        ),
      };
    }

    if (!data?.user?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to load your profile. Please try again.",
      };
    }

    return {
      success: true,
      user: data.user,
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function updateProfile(
  payload: UpdateProfilePayload,
): Promise<ProfileMutationResult> {
  try {
    const response = await fetch(`${API_URL}/users/me`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as {
      user?: User;
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to update your profile. Please try again.",
        ),
      };
    }

    if (!data?.user?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to update your profile. Please try again.",
      };
    }

    return {
      success: true,
      user: data.user,
      message: responseMessage(data, "Profile updated successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function submitMentorApplication(
  payload: MentorApplicationPayload,
): Promise<ProfileMutationResult> {
  try {
    const response = await fetch(`${API_URL}/users/me/mentor-application`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as {
      user?: User;
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to submit your application. Please try again.",
        ),
      };
    }

    if (!data?.user?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to submit your application. Please try again.",
      };
    }

    return {
      success: true,
      user: data.user,
      message: responseMessage(data, "Mentor application submitted."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function updateAvatar(file: File): Promise<ProfileMutationResult> {
  const body = new FormData();
  body.append("avatar", file);

  try {
    const response = await fetch(`${API_URL}/users/me/avatar`, {
      method: "PUT",
      credentials: "include",
      body,
    });

    const data = (await response.json().catch(() => null)) as {
      user?: User;
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to upload your photo. Please try again.",
        ),
      };
    }

    if (!data?.user?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to upload your photo. Please try again.",
      };
    }

    return {
      success: true,
      user: data.user,
      message: responseMessage(data, "Profile photo updated."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function removeAvatar(): Promise<ProfileMutationResult> {
  try {
    const response = await fetch(`${API_URL}/users/me/avatar`, {
      method: "DELETE",
      credentials: "include",
    });

    const data = (await response.json().catch(() => null)) as {
      user?: User;
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to remove your photo. Please try again.",
        ),
      };
    }

    if (!data?.user?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to remove your photo. Please try again.",
      };
    }

    return {
      success: true,
      user: data.user,
      message: responseMessage(data, "Profile photo removed."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}
