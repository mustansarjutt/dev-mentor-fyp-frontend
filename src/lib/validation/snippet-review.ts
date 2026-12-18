import {
  COMMENT_SEVERITIES,
  REVIEW_LIMITS,
  REVIEW_VERDICTS,
} from "@/constants/snippet";
import { getSnippetLineCount } from "@/lib/snippet";
import type {
  CommentSeverity,
  InlineCommentErrors,
  ReviewFormDraft,
  ReviewFormErrors,
  ReviewInlineCommentPayload,
  ReviewVerdict,
  SubmitSnippetReviewPayload,
} from "@/types/snippet";

const VALID_VERDICTS = new Set<string>(REVIEW_VERDICTS.map((item) => item.value));
const VALID_SEVERITIES = new Set<string>(
  COMMENT_SEVERITIES.map((item) => item.value),
);

const STRICT_POSITIVE_INT_PATTERN = /^\d+$/;

export function isValidReviewVerdict(value: string): value is ReviewVerdict {
  return VALID_VERDICTS.has(value);
}

export function isValidCommentSeverity(
  value: string,
): value is CommentSeverity {
  return VALID_SEVERITIES.has(value);
}

export function parseStrictLineNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!STRICT_POSITIVE_INT_PATTERN.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return null;
  return parsed;
}

export function validateReviewDraft(
  draft: ReviewFormDraft,
  snippetCode: string,
): ReviewFormErrors {
  const errors: ReviewFormErrors = {
    commentErrors: {},
  };
  const totalLines = getSnippetLineCount(snippetCode);

  if (!draft.verdict || !isValidReviewVerdict(draft.verdict)) {
    errors.verdict = "Select a review verdict.";
  }

  const trimmedSummary = draft.summary.trim();
  if (!trimmedSummary) {
    errors.summary = "Enter an overall review summary.";
  } else if (trimmedSummary.length > REVIEW_LIMITS.summaryMax) {
    errors.summary = `Summary can be up to ${REVIEW_LIMITS.summaryMax.toLocaleString()} characters.`;
  }

  if (draft.strengths.trim().length > REVIEW_LIMITS.strengthsMax) {
    errors.strengths = `Strengths can be up to ${REVIEW_LIMITS.strengthsMax.toLocaleString()} characters.`;
  }

  if (draft.improvements.trim().length > REVIEW_LIMITS.improvementsMax) {
    errors.improvements = `Improvements can be up to ${REVIEW_LIMITS.improvementsMax.toLocaleString()} characters.`;
  }

  if (
    draft.refactoredCode.trim().length > 0 &&
    draft.refactoredCode.length > REVIEW_LIMITS.refactoredCodeMax
  ) {
    errors.refactoredCode = `Refactored code can be up to ${REVIEW_LIMITS.refactoredCodeMax.toLocaleString()} characters.`;
  }

  if (draft.inlineComments.length > REVIEW_LIMITS.maxInlineComments) {
    errors.inlineComments = `You can add at most ${REVIEW_LIMITS.maxInlineComments} inline comments.`;
  }

  for (const comment of draft.inlineComments) {
    const commentError: InlineCommentErrors = {};
    const startLine = parseStrictLineNumber(comment.startLine);
    const endLine = parseStrictLineNumber(comment.endLine);

    if (startLine === null || endLine === null) {
      commentError.lines = "Line numbers must be whole numbers starting at 1.";
    } else if (endLine < startLine) {
      commentError.lines = "End line must be greater than or equal to start line.";
    } else if (endLine > totalLines) {
      commentError.lines = `Line range (${startLine}-${endLine}) exceeds snippet line count (${totalLines}).`;
    }

    if (!isValidCommentSeverity(comment.severity)) {
      commentError.severity = "Choose a valid comment severity.";
    }

    const trimmedBody = comment.body.trim();
    if (!trimmedBody) {
      commentError.body = "Enter feedback for this inline comment.";
    } else if (trimmedBody.length > REVIEW_LIMITS.inlineCommentBodyMax) {
      commentError.body = `Comment text can be up to ${REVIEW_LIMITS.inlineCommentBodyMax.toLocaleString()} characters.`;
    }

    if (
      comment.suggestedCode.trim().length > 0 &&
      comment.suggestedCode.length > REVIEW_LIMITS.inlineCommentSuggestedCodeMax
    ) {
      commentError.suggestedCode = `Suggested code can be up to ${REVIEW_LIMITS.inlineCommentSuggestedCodeMax.toLocaleString()} characters.`;
    }

    if (Object.keys(commentError).length > 0) {
      errors.commentErrors[comment.clientId] = commentError;
    }
  }

  return errors;
}

export function hasReviewFormErrors(errors: ReviewFormErrors): boolean {
  return Boolean(
    errors.verdict ||
      errors.summary ||
      errors.strengths ||
      errors.improvements ||
      errors.refactoredCode ||
      errors.inlineComments ||
      Object.keys(errors.commentErrors).length > 0,
  );
}

export function buildReviewPayload(
  draft: ReviewFormDraft,
): SubmitSnippetReviewPayload | null {
  if (!draft.verdict || !isValidReviewVerdict(draft.verdict)) {
    return null;
  }

  const payload: SubmitSnippetReviewPayload = {
    verdict: draft.verdict,
    summary: draft.summary.trim(),
  };

  const strengths = draft.strengths.trim();
  if (strengths) {
    payload.strengths = strengths;
  }

  const improvements = draft.improvements.trim();
  if (improvements) {
    payload.improvements = improvements;
  }

  if (draft.refactoredCode.trim()) {
    payload.refactoredCode = draft.refactoredCode;
  }

  if (draft.inlineComments.length > 0) {
    const comments: ReviewInlineCommentPayload[] = [];
    for (const comment of draft.inlineComments) {
      const startLine = parseStrictLineNumber(comment.startLine);
      const endLine = parseStrictLineNumber(comment.endLine);
      if (startLine === null || endLine === null) {
        return null;
      }

      const item: ReviewInlineCommentPayload = {
        startLine,
        endLine,
        body: comment.body.trim(),
      };

      if (isValidCommentSeverity(comment.severity)) {
        item.severity = comment.severity;
      }

      if (comment.suggestedCode.trim()) {
        item.suggestedCode = comment.suggestedCode;
      }

      comments.push(item);
    }

    payload.inlineComments = comments;
  }

  return payload;
}

export function reviewDraftStorageKey(snippetId: string): string {
  return `devmentor:review-draft:${snippetId}`;
}

export function loadSavedReviewDraft(snippetId: string): ReviewFormDraft | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(reviewDraftStorageKey(snippetId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const record = parsed as Record<string, unknown>;
    const verdict =
      typeof record.verdict === "string" && isValidReviewVerdict(record.verdict)
        ? record.verdict
        : "";
    const summary = typeof record.summary === "string" ? record.summary : "";
    const strengths =
      typeof record.strengths === "string" ? record.strengths : "";
    const improvements =
      typeof record.improvements === "string" ? record.improvements : "";
    const refactoredCode =
      typeof record.refactoredCode === "string" ? record.refactoredCode : "";

    const inlineComments = Array.isArray(record.inlineComments)
      ? record.inlineComments
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item) && typeof item === "object",
          )
          .slice(0, REVIEW_LIMITS.maxInlineComments)
          .map((item, index) => ({
            clientId:
              typeof item.clientId === "string" && item.clientId
                ? item.clientId
                : `saved-${index}-${Date.now()}`,
            startLine:
              typeof item.startLine === "string"
                ? item.startLine
                : typeof item.startLine === "number"
                  ? String(item.startLine)
                  : "1",
            endLine:
              typeof item.endLine === "string"
                ? item.endLine
                : typeof item.endLine === "number"
                  ? String(item.endLine)
                  : "1",
            severity:
              typeof item.severity === "string" &&
              isValidCommentSeverity(item.severity)
                ? item.severity
                : ("SUGGESTION" as CommentSeverity),
            body: typeof item.body === "string" ? item.body : "",
            suggestedCode:
              typeof item.suggestedCode === "string" ? item.suggestedCode : "",
          }))
      : [];

    return {
      verdict,
      summary,
      strengths,
      improvements,
      refactoredCode,
      inlineComments,
    };
  } catch {
    return null;
  }
}

export function saveReviewDraft(
  snippetId: string,
  draft: ReviewFormDraft,
): void {
  if (typeof window === "undefined") return;

  try {
    const isEmpty =
      !draft.verdict &&
      !draft.summary &&
      !draft.strengths &&
      !draft.improvements &&
      !draft.refactoredCode &&
      draft.inlineComments.length === 0;

    if (isEmpty) {
      window.sessionStorage.removeItem(reviewDraftStorageKey(snippetId));
    } else {
      window.sessionStorage.setItem(
        reviewDraftStorageKey(snippetId),
        JSON.stringify(draft),
      );
    }
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

export function clearReviewDraft(snippetId: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(reviewDraftStorageKey(snippetId));
  } catch {
    // Ignore storage failures.
  }
}
