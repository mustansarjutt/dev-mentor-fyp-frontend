import "server-only";
import { ApiError } from "./errors";
import { ACCESS_TOKEN_COOKIE, getAccessToken } from "./session";
import type { ApiErrorBody } from "./types";

const REQUEST_TIMEOUT_MS = 15_000;

function getApiBaseUrl() {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new Error(
      "API_URL is not set. Copy .env.example to .env.local and point it at the DevMentor API.",
    );
  }
  return baseUrl.replace(/\/+$/, "");
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  authenticated?: boolean;
};

export type ApiResponse<T> = {
  data: T;
  headers: Headers;
};

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toApiError(status: number, body: unknown) {
  const message =
    body && typeof body === "object"
      ? (body as Partial<ApiErrorBody>).message
      : undefined;

  if (Array.isArray(message)) {
    return new ApiError(
      status,
      message.filter((item) => typeof item === "string"),
      true,
    );
  }
  return new ApiError(status, typeof message === "string" ? [message] : []);
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", body, authenticated = false }: ApiRequestOptions = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers({ Accept: "application/json" });
  if (body !== undefined) headers.set("Content-Type", "application/json");

  if (authenticated) {
    const accessToken = await getAccessToken();
    if (!accessToken) throw new ApiError(401, ["Missing access token"]);
    headers.set(
      "Cookie",
      `${ACCESS_TOKEN_COOKIE}=${encodeURIComponent(accessToken)}`,
    );
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    console.error(`[api] ${method} ${path} could not reach the API`, error);
    throw new ApiError(0, ["Unable to reach the API"]);
  }

  const payload = await readBody(response);
  if (!response.ok) throw toApiError(response.status, payload);

  return { data: payload as T, headers: response.headers };
}
