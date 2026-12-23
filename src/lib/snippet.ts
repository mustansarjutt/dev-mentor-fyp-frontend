import {
  CLAIM_EXPIRY_HOURS,
  EDITABLE_SNIPPET_STATUSES,
} from "@/constants/snippet";
import type {
  AiReviewSummary,
  Snippet,
  SnippetStatus,
  UpdateSnippetPayload,
} from "@/types/snippet";

export function getSnippetLines(code: string): string[] {
  return code.replace(/\r?\n$/, "").split(/\r?\n/);
}

export function getSnippetLineCount(code: string): number {
  return getSnippetLines(code).length;
}

export function canEditSnippet(status: SnippetStatus): boolean {
  return EDITABLE_SNIPPET_STATUSES.includes(status);
}

export function canSubmitSnippet(status: SnippetStatus): boolean {
  return status === "DRAFT" || status === "REJECTED";
}

export function canRetryAiReview(snippet: {
  status: SnippetStatus;
  aiReview: Pick<AiReviewSummary, "status"> | null;
}): boolean {
  return (
    snippet.status === "AWAITING_MENTOR" && snippet.aiReview?.status === "FAILED"
  );
}

export function editStartsAiReview(
  status: SnippetStatus,
  changes: UpdateSnippetPayload,
): boolean {
  return (
    (status === "PENDING_AI" || status === "AWAITING_MENTOR") &&
    (changes.code !== undefined ||
      changes.language !== undefined ||
      changes.description !== undefined)
  );
}

export function getClaimExpiresAt(
  snippet: Pick<Snippet, "status" | "claimedAt">,
): string | null {
  if (snippet.status !== "UNDER_REVIEW" || !snippet.claimedAt) return null;
  const claimedAt = new Date(snippet.claimedAt).getTime();
  if (Number.isNaN(claimedAt)) return null;
  return new Date(claimedAt + CLAIM_EXPIRY_HOURS * 60 * 60 * 1000).toISOString();
}
