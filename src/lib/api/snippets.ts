import { API_URL, responseMessage } from "./common";
import type {
  ClaimSnippetResult,
  CreateSnippetResult,
  DeleteSnippetResult,
  GetClaimedSnippetsParams,
  GetClaimedSnippetsResult,
  GetClaimStatsResult,
  GetMySnippetsParams,
  GetMySnippetsResult,
  GetSnippetByIdResult,
  GetSnippetQueueParams,
  GetSnippetQueueResult,
  GetTagsParams,
  GetTagsResult,
  SnippetMutationResult,
  SubmitSnippetReviewResult,
  UnclaimSnippetResult,
} from "@/types/api";
import type {
  AiReviewEvent,
  AuthorSnippet,
  ClaimedSnippet,
  ClaimStats,
  CreateSnippetPayload,
  MentorSnippet,
  PaginationMeta,
  SnippetDetail,
  SnippetReview,
  SubmitSnippetReviewPayload,
  Tag,
  UpdateSnippetPayload,
} from "@/types/snippet";

function buildQuery(
  params: Record<string, string | number | undefined>,
): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function extractTags(data: unknown): Tag[] | null {
  const list = Array.isArray(data)
    ? data
    : data &&
        typeof data === "object" &&
        "tags" in data &&
        Array.isArray(data.tags)
      ? data.tags
      : data &&
          typeof data === "object" &&
          "data" in data &&
          Array.isArray(data.data)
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

export async function getTags(
  params?: GetTagsParams,
  signal?: AbortSignal,
): Promise<GetTagsResult> {
  const query = buildQuery({
    search: params?.search?.trim(),
    limit: params?.limit,
  });

  try {
    const response = await fetch(`${API_URL}/readonly/tags${query}`, {
      cache: "no-store",
      credentials: "include",
      signal,
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load tags. Please try again.",
        ),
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
      message:
        "We couldn't reach the server. Check your connection and try again.",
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
      data?: AuthorSnippet;
      snippet?: AuthorSnippet;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          payload.saveAsDraft
            ? "Unable to save your draft. Please try again."
            : "Unable to publish your snippet. Please try again.",
        ),
      };
    }

    return {
      success: true,
      snippet: data?.data ?? data?.snippet,
      message: responseMessage(
        data,
        payload.saveAsDraft
          ? "Code snippet saved as draft."
          : "Code snippet submitted for AI review.",
      ),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function getMySnippets(
  params?: GetMySnippetsParams,
  signal?: AbortSignal,
): Promise<GetMySnippetsResult> {
  const query = buildQuery({
    page: params?.page,
    limit: params?.limit,
    status: params?.status,
    language: params?.language?.toUpperCase(),
  });

  try {
    const response = await fetch(
      `${API_URL}/code-snippet/my-snippets${query}`,
      {
        cache: "no-store",
        credentials: "include",
        signal,
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: AuthorSnippet[];
      meta?: PaginationMeta;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load your snippets. Please try again.",
        ),
      };
    }

    if (!Array.isArray(data?.data) || !data?.meta) {
      return {
        success: false,
        status: null,
        message: "Unable to load your snippets. Please try again.",
      };
    }

    return {
      success: true,
      snippets: data.data,
      meta: data.meta,
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function deleteSnippet(
  snippetId: string,
): Promise<DeleteSnippetResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    const data = (await response.json().catch(() => null)) as {
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to delete this snippet. Please try again.",
        ),
      };
    }

    return {
      success: true,
      message: responseMessage(data, "Code snippet deleted successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function updateSnippet(
  snippetId: string,
  payload: UpdateSnippetPayload,
): Promise<SnippetMutationResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: AuthorSnippet;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to update this snippet. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to update this snippet. Please try again.",
      };
    }

    return {
      success: true,
      snippet: data.data,
      message: responseMessage(data, "Code snippet updated successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function submitSnippet(
  snippetId: string,
): Promise<SnippetMutationResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}/submit`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: AuthorSnippet;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to submit this snippet. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to submit this snippet. Please try again.",
      };
    }

    return {
      success: true,
      snippet: data.data,
      message: responseMessage(data, "Code snippet submitted for AI review."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function retryAiReview(
  snippetId: string,
): Promise<SnippetMutationResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}/ai-review/retry`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: AuthorSnippet;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to restart the AI review. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to restart the AI review. Please try again.",
      };
    }

    return {
      success: true,
      snippet: data.data,
      message: responseMessage(data, "AI review restarted."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export function watchAiReview(
  snippetId: string,
  handlers: {
    onStatus: (event: AiReviewEvent) => void;
    onDone: () => void;
    onUnavailable: () => void;
  },
): () => void {
  const source = new EventSource(
    `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}/ai-review/events`,
    { withCredentials: true },
  );
  let finished = false;

  source.addEventListener("status", (message) => {
    let event: AiReviewEvent;
    try {
      event = JSON.parse((message as MessageEvent<string>).data);
    } catch {
      return;
    }
    handlers.onStatus(event);

    if (event.snippetStatus !== "PENDING_AI") {
      finished = true;
      source.close();
      handlers.onDone();
    }
  });

  source.addEventListener("error", () => {
    if (finished) return;
    finished = true;
    source.close();
    handlers.onUnavailable();
  });

  return () => {
    finished = true;
    source.close();
  };
}

export async function getSnippetQueue(
  params?: GetSnippetQueueParams,
  signal?: AbortSignal,
): Promise<GetSnippetQueueResult> {
  const query = buildQuery({
    page: params?.page,
    limit: params?.limit,
    language: params?.language?.toUpperCase(),
    tagId: params?.tagId,
  });

  try {
    const response = await fetch(
      `${API_URL}/code-snippet/queue${query}`,
      {
        cache: "no-store",
        credentials: "include",
        signal,
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: MentorSnippet[];
      meta?: PaginationMeta;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load the review queue. Please try again.",
        ),
      };
    }

    if (!Array.isArray(data?.data) || !data?.meta) {
      return {
        success: false,
        status: null,
        message: "Unable to load the review queue. Please try again.",
      };
    }

    return {
      success: true,
      snippets: data.data,
      meta: data.meta,
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function claimSnippet(
  snippetId: string,
): Promise<ClaimSnippetResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}/claim`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: MentorSnippet & Pick<ClaimedSnippet, "claimExpiresAt">;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to claim this snippet. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to claim this snippet. Please try again.",
      };
    }

    return {
      success: true,
      snippet: data.data,
      message: responseMessage(data, "Code snippet claimed successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function unclaimSnippet(
  snippetId: string,
): Promise<UnclaimSnippetResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}/unclaim`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: MentorSnippet;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to unclaim this snippet. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to unclaim this snippet. Please try again.",
      };
    }

    return {
      success: true,
      snippet: data.data,
      message: responseMessage(data, "Code snippet unclaimed successfully."),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function getClaimedSnippets(
  params?: GetClaimedSnippetsParams,
  signal?: AbortSignal,
): Promise<GetClaimedSnippetsResult> {
  const query = buildQuery({
    page: params?.page,
    limit: params?.limit,
    status: params?.status,
  });

  try {
    const response = await fetch(
      `${API_URL}/code-snippet/claimed${query}`,
      {
        cache: "no-store",
        credentials: "include",
        signal,
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: ClaimedSnippet[];
      meta?: PaginationMeta;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load your claimed snippets. Please try again.",
        ),
      };
    }

    if (!Array.isArray(data?.data) || !data?.meta) {
      return {
        success: false,
        status: null,
        message: "Unable to load your claimed snippets. Please try again.",
      };
    }

    return {
      success: true,
      snippets: data.data,
      meta: data.meta,
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function getClaimStats(
  signal?: AbortSignal,
): Promise<GetClaimStatsResult> {
  try {
    const response = await fetch(`${API_URL}/code-snippet/claimed/stats`, {
      cache: "no-store",
      credentials: "include",
      signal,
    });

    const data = (await response.json().catch(() => null)) as {
      data?: ClaimStats;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load your claim stats. Please try again.",
        ),
      };
    }

    if (typeof data?.data?.remainingClaims !== "number") {
      return {
        success: false,
        status: null,
        message: "Unable to load your claim stats. Please try again.",
      };
    }

    return {
      success: true,
      stats: data.data,
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function getSnippetById(
  snippetId: string,
  signal?: AbortSignal,
): Promise<GetSnippetByIdResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}`,
      {
        cache: "no-store",
        credentials: "include",
        signal,
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: SnippetDetail;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to load this snippet. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to load this snippet. Please try again.",
      };
    }

    return {
      success: true,
      snippet: data.data,
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}

export async function submitSnippetReview(
  snippetId: string,
  payload: SubmitSnippetReviewPayload,
): Promise<SubmitSnippetReviewResult> {
  try {
    const response = await fetch(
      `${API_URL}/code-snippet/${encodeURIComponent(snippetId)}/review`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    const data = (await response.json().catch(() => null)) as {
      data?: SnippetReview;
      message?: string | string[];
    } | null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: responseMessage(
          data,
          "Unable to submit your review. Please try again.",
        ),
      };
    }

    if (!data?.data?.id) {
      return {
        success: false,
        status: null,
        message: "Unable to submit your review. Please try again.",
      };
    }

    return {
      success: true,
      review: data.data,
      message: responseMessage(
        data,
        "Code snippet review submitted successfully.",
      ),
    };
  } catch {
    return {
      success: false,
      status: null,
      message:
        "We couldn't reach the server. Check your connection and try again.",
    };
  }
}
