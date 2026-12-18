import {
  CLAIM_EXPIRY_HOURS,
  EDITABLE_SNIPPET_STATUSES,
} from "@/constants/snippet";
import type { Snippet, SnippetStatus } from "@/types/snippet";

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
  return status === "DRAFT";
}

export function getClaimExpiresAt(
  snippet: Pick<Snippet, "status" | "claimedAt">,
): string | null {
  if (snippet.status !== "UNDER_REVIEW" || !snippet.claimedAt) return null;
  const claimedAt = new Date(snippet.claimedAt).getTime();
  if (Number.isNaN(claimedAt)) return null;
  return new Date(claimedAt + CLAIM_EXPIRY_HOURS * 60 * 60 * 1000).toISOString();
}
