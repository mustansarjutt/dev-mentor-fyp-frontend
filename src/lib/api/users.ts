import "server-only";
import { apiRequest } from "./client";
import type {
  CurrentUserResponse,
  MentorApplicationRequest,
  UserProfileResponse,
} from "./types";

export async function getCurrentUser() {
  const { data } = await apiRequest<CurrentUserResponse>("/users/me", {
    authenticated: true,
  });
  return data.user;
}

export async function createMentorApplication(body: MentorApplicationRequest) {
  const { data } = await apiRequest<UserProfileResponse>(
    "/users/me/mentor-application",
    { method: "POST", body, authenticated: true },
  );
  return data;
}
