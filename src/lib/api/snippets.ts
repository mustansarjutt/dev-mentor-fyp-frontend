import { API_URL, responseMessage } from "./common";
import type { CreateSnippetResult, GetTagsResult } from "@/types/api";
import type { CreateSnippetPayload, Snippet, Tag } from "@/types/snippet";

function extractTags(data: unknown): Tag[] | null {
  const list = Array.isArray(data)
    ? data
    : data && typeof data === "object" && "tags" in data && Array.isArray(data.tags)
      ? data.tags
      : data && typeof data === "object" && "data" in data && Array.isArray(data.data)
        ? data.data
        : null;

  if (!list) return null;

  return list
    .filter(
      (item): item is { id: string | number; name: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        "id" in item &&
        "name" in item &&
        (typeof item.id === "string" || typeof item.id === "number") &&
        typeof item.name === "string",
    )
    .map((item) => ({
      id: String(item.id),
      name: item.name.trim(),
    }))
    .filter((tag) => Boolean(tag.id && tag.name));
}

export async function getTags(signal?: AbortSignal): Promise<GetTagsResult> {
  try {
    const response = await fetch(`${API_URL}/tags`, {
      cache: "no-store",
      credentials: "include",
      signal,
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(data, "Unable to load tags. Please try again."),
      };
    }

    const tags = extractTags(data);
    if (!tags) {
      return {
        success: false,
        status: null,
        message: "Unable to load tags. Please try again.",
      };
    }

    return {
      success: true,
      tags,
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function createSnippet(
  payload: CreateSnippetPayload,
): Promise<CreateSnippetResult> {
  try {
    const response = await fetch(`${API_URL}/code-snippet`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as {
      snippet?: Snippet;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to publish your snippet. Please try again.",
        ),
      };
    }

    return {
      success: true,
      snippet: data?.snippet,
      message: responseMessage(data, "Snippet published successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
}
