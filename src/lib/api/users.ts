import "server-only";
import { apiRequest } from "./client";
import type { MentorApplicationRequest, UserProfileResponse } from "./types";

export async function createMentorApplication(body: MentorApplicationRequest) {
  const { data } = await apiRequest<UserProfileResponse>(
    "/users/me/mentor-application",
    { method: "POST", body, authenticated: true },
  );
  return data;
}
