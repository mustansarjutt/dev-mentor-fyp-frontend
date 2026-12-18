"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import {
  COMMENT_SEVERITIES,
  COMMENT_SEVERITY_STYLES,
  REVIEW_LIMITS,
  REVIEW_VERDICTS,
} from "@/constants/snippet";
import { submitSnippetReview } from "@/lib/api/snippets";
import { cn } from "@/lib/cn";
import { getSnippetLineCount } from "@/lib/snippet";
import {
  buildReviewPayload,
  clearReviewDraft,
  hasReviewFormErrors,
  parseStrictLineNumber,
  validateReviewDraft,
} from "@/lib/validation/snippet-review";
import type {
  CodeLineSelection,
  CommentSeverity,
  InlineCommentDraft,
  ReviewFormDraft,
  ReviewVerdict,
  SnippetDetail,
  SnippetLanguage,
  SnippetReview,
} from "@/types/snippet";
import { CodeEditor } from "./code-editor";

interface SnippetReviewFormProps {
  snippet: SnippetDetail;
  draft: ReviewFormDraft;
  focusCommentId: string | null;
  selectedRange: CodeLineSelection | null;
  onDraftChange: (updater: (current: ReviewFormDraft) => ReviewFormDraft) => void;
  onResetDraft: () => void;
  onFocusHandled: () => void;
  onAddInlineComment: (range?: CodeLineSelection) => void;
  onReviewSubmitted: (review: SnippetReview) => void;
  onRefreshSnippet: () => void;
}

const textareaClass =
  "min-h-24 w-full resize-y rounded-xl border border-slate-200 bg-card px-3.5 py-2.5 text-sm leading-6 text-slate-800 transition outline-hidden placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15 disabled:cursor-not-allowed disabled:bg-slate-50";

const codeTextareaClass =
  "min-h-24 w-full resize-y rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-2.5 font-mono text-xs leading-6 text-slate-100 dark:text-slate-800 transition outline-hidden placeholder:text-slate-500 focus:border-brand focus:ring-3 focus:ring-brand/15 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm";

const VERDICT_CARD_STYLES: Record<
  ReviewVerdict,
  { active: string; indicator: string; icon: string }
> = {
  GOOD: {
    active: "border-emerald-500 bg-emerald-50/70 ring-3 ring-emerald-500/15",
    indicator: "bg-emerald-500 text-white",
    icon: "/icons/check.svg",
  },
  NEEDS_IMPROVEMENT: {
    active: "border-amber-500 bg-amber-50/70 ring-3 ring-amber-500/15",
    indicator: "bg-amber-500 text-white",
    icon: "/icons/pencil.svg",
  },
  CRITICAL_ISSUES: {
    active: "border-rose-500 bg-rose-50/70 ring-3 ring-rose-500/15",
    indicator: "bg-rose-500 text-white",
    icon: "/icons/alert-circle.svg",
  },
};

type RootField =
  | "verdict"
  | "summary"
  | "strengths"
  | "improvements"
  | "refactoredCode";

export function SnippetReviewForm({
  snippet,
  draft,
  focusCommentId,
  selectedRange,
  onDraftChange,
  onResetDraft,
  onFocusHandled,
  onAddInlineComment,
  onReviewSubmitted,
  onRefreshSnippet,
}: SnippetReviewFormProps) {
  const id = useId();
  const { onUnauthorized } = useDashboard();
  const [touched, setTouched] = useState<Partial<Record<RootField, boolean>>>(
    {},
  );
  const [touchedComments, setTouchedComments] = useState<
    Record<string, boolean>
  >({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverError, setServerError] = useState<string>();
  const [showRefactoredCode, setShowRefactoredCode] = useState(
    Boolean(draft.refactoredCode),
  );
  const [openSuggestedCodes, setOpenSuggestedCodes] = useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(
      draft.inlineComments
        .filter((comment) => Boolean(comment.suggestedCode))
        .map((comment) => [comment.clientId, true]),
    ),
  );
  const [isSubmitting, startTransition] = useTransition();
  const submittingRef = useRef(false);
  const commentBodyRefs = useRef<Record<string, HTMLTextAreaElement | null>>(
    {},
  );
  const commentCardRefs = useRef<Record<string, HTMLLIElement | null>>({});

  const totalLines = useMemo(
    () => getSnippetLineCount(snippet.code),
    [snippet.code],
  );
  const normalizedLanguage = snippet.language.toLowerCase() as SnippetLanguage;
  const validationErrors = useMemo(
    () => validateReviewDraft(draft, snippet.code),
    [draft, snippet.code],
  );

  useEffect(() => {
    if (!focusCommentId) return;
    const card = commentCardRefs.current[focusCommentId];
    const textarea = commentBodyRefs.current[focusCommentId];
    card?.scrollIntoView({ behavior: "smooth", block: "center" });
    textarea?.focus({ preventScroll: true });
    onFocusHandled();
  }, [focusCommentId, onFocusHandled]);

  function markTouched(field: RootField) {
    setTouched((current) =>
      current[field] ? current : { ...current, [field]: true },
    );
  }

  function markCommentTouched(clientId: string) {
    setTouchedComments((current) =>
      current[clientId] ? current : { ...current, [clientId]: true },
    );
  }

  function rootError(field: RootField): string | undefined {
    return submitAttempted || touched[field]
      ? validationErrors[field]
      : undefined;
  }

  function commentErrorFor(clientId: string) {
    return submitAttempted || touchedComments[clientId]
      ? validationErrors.commentErrors[clientId]
      : undefined;
  }

  function updateComment(
    clientId: string,
    patch: Partial<Omit<InlineCommentDraft, "clientId">>,
  ) {
    onDraftChange((current) => ({
      ...current,
      inlineComments: current.inlineComments.map((item) =>
        item.clientId === clientId ? { ...item, ...patch } : item,
      ),
    }));
  }

  function removeComment(clientId: string) {
    onDraftChange((current) => ({
      ...current,
      inlineComments: current.inlineComments.filter(
        (item) => item.clientId !== clientId,
      ),
    }));
    setOpenSuggestedCodes((current) => {
      if (!(clientId in current)) return current;
      const next = { ...current };
      delete next[clientId];
      return next;
    });
  }

  function toggleSuggestedCode(comment: InlineCommentDraft) {
    const isOpen =
      Boolean(openSuggestedCodes[comment.clientId]) ||
      Boolean(comment.suggestedCode);
    if (isOpen) {
      updateComment(comment.clientId, { suggestedCode: "" });
      setOpenSuggestedCodes((current) => ({
        ...current,
        [comment.clientId]: false,
      }));
    } else {
      setOpenSuggestedCodes((current) => ({
        ...current,
        [comment.clientId]: true,
      }));
    }
  }

  function handleClearDraft() {
    if (submittingRef.current || isSubmitting) return;
    onResetDraft();
    setTouched({});
    setTouchedComments({});
    setSubmitAttempted(false);
    setServerError(undefined);
    setShowRefactoredCode(false);
    setOpenSuggestedCodes({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    setSubmitAttempted(true);
    setServerError(undefined);

    if (hasReviewFormErrors(validationErrors)) {
      const form = event.currentTarget;
      const focusNamedField = (name: string) => {
        const element = form.elements.namedItem(name);
        if (element instanceof HTMLElement) {
          element.focus();
        }
      };

      if (validationErrors.verdict) {
        const verdictInput = form.querySelector<HTMLInputElement>(
          'input[name="verdict"]',
        );
        verdictInput?.focus();
      } else if (validationErrors.summary) {
        focusNamedField("summary");
      } else if (validationErrors.strengths) {
        focusNamedField("strengths");
      } else if (validationErrors.improvements) {
        focusNamedField("improvements");
      } else {
        const firstInvalidCommentId = Object.keys(
          validationErrors.commentErrors,
        )[0];
        if (firstInvalidCommentId) {
          commentCardRefs.current[firstInvalidCommentId]?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          commentBodyRefs.current[firstInvalidCommentId]?.focus({
            preventScroll: true,
          });
        }
      }
      return;
    }

    const payload = buildReviewPayload(draft);
    if (!payload) return;

    submittingRef.current = true;
    startTransition(async () => {
      try {
        const result = await submitSnippetReview(snippet.id, payload);

        if (!result.success) {
          if (result.status === 401) {
            onUnauthorized();
            return;
          }

          setServerError(result.message);
          toast.error(result.message);

          if (result.status === 409) {
            onRefreshSnippet();
          }
          return;
        }

        clearReviewDraft(snippet.id);
        toast.success(result.message);
        onReviewSubmitted(result.review);
      } finally {
        submittingRef.current = false;
      }
    });
  }

  const hasDraftContent =
    Boolean(draft.verdict) ||
    Boolean(draft.summary.trim()) ||
    Boolean(draft.strengths.trim()) ||
    Boolean(draft.improvements.trim()) ||
    Boolean(draft.refactoredCode.trim()) ||
    draft.inlineComments.length > 0;

  const canAddMoreComments =
    draft.inlineComments.length < REVIEW_LIMITS.maxInlineComments;
  const isRefactoredSectionOpen =
    showRefactoredCode || Boolean(draft.refactoredCode);

  return (
    <section
      id="review-workspace"
      aria-labelledby={`${id}-heading`}
      className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-card p-5 shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800">
            <Icon src="/icons/pencil.svg" size={13} />
            Mentor review workspace
          </span>
          <h2
            id={`${id}-heading`}
            className="mt-3 font-jakarta text-xl font-bold tracking-tight text-ink sm:text-2xl"
          >
            Submit your code review
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-500">
            Provide a clear verdict, actionable summary, and optional inline
            comments or refactored code. Submitting completes this review and
            frees one of your active claim slots.
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="mt-6 space-y-7"
      >
        <fieldset disabled={isSubmitting} className="space-y-7">
          <div>
            <p
              id={`${id}-verdict-label`}
              className="mb-2.5 text-sm leading-5 font-bold text-slate-800"
            >
              Review verdict <span className="text-rose-500">*</span>
            </p>
            <div
              role="radiogroup"
              aria-labelledby={`${id}-verdict-label`}
              aria-invalid={rootError("verdict") ? true : undefined}
              aria-describedby={
                rootError("verdict") ? `${id}-verdict-error` : undefined
              }
              className="grid gap-3 sm:grid-cols-3"
            >
              {REVIEW_VERDICTS.map((option) => {
                const isSelected = draft.verdict === option.value;
                const style = VERDICT_CARD_STYLES[option.value];

                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer flex-col gap-2 rounded-2xl border p-4 transition focus-within:ring-4 focus-within:ring-brand/20",
                      isSelected
                        ? style.active
                        : "border-slate-200 bg-card hover:border-slate-300 hover:bg-slate-50/70",
                      isSubmitting && "cursor-not-allowed opacity-60",
                    )}
                  >
                    <input
                      type="radio"
                      name="verdict"
                      value={option.value}
                      checked={isSelected}
                      onChange={() => {
                        markTouched("verdict");
                        onDraftChange((current) => ({
                          ...current,
                          verdict: option.value,
                        }));
                      }}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">
                        {option.label}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full border transition",
                          isSelected
                            ? cn("border-transparent", style.indicator)
                            : "border-slate-300 bg-card text-transparent",
                        )}
                      >
                        <Icon src={style.icon} size={13} />
                      </span>
                    </div>
                    <p className="text-xs leading-5 text-slate-500">
                      {option.description}
                    </p>
                  </label>
                );
              })}
            </div>
            <FieldError
              id={`${id}-verdict-error`}
              message={rootError("verdict")}
            />
          </div>

          <Field
            id={`${id}-summary`}
            label="Overall summary *"
            labelSize="md"
            hint={`${draft.summary.trim().length.toLocaleString()} / ${REVIEW_LIMITS.summaryMax.toLocaleString()} characters`}
            error={rootError("summary")}
          >
            <textarea
              id={`${id}-summary`}
              name="summary"
              rows={4}
              required
              placeholder="Summarize your assessment of the code, the biggest wins, and the main takeaways for the developer."
              value={draft.summary}
              onChange={(event) =>
                onDraftChange((current) => ({
                  ...current,
                  summary: event.target.value,
                }))
              }
              onBlur={() => markTouched("summary")}
              aria-invalid={rootError("summary") ? true : undefined}
              aria-describedby={
                [
                  `${id}-summary-hint`,
                  rootError("summary") && `${id}-summary-error`,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              className={textareaClass}
            />
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              id={`${id}-strengths`}
              label="Strengths (optional)"
              labelSize="md"
              hint={`${draft.strengths.trim().length.toLocaleString()} / ${REVIEW_LIMITS.strengthsMax.toLocaleString()} characters`}
              error={rootError("strengths")}
            >
              <textarea
                id={`${id}-strengths`}
                name="strengths"
                rows={4}
                placeholder="Highlight clean patterns, good naming, strong typing, or solid edge-case handling."
                value={draft.strengths}
                onChange={(event) =>
                  onDraftChange((current) => ({
                    ...current,
                    strengths: event.target.value,
                  }))
                }
                onBlur={() => markTouched("strengths")}
                aria-invalid={rootError("strengths") ? true : undefined}
                aria-describedby={
                  [
                    `${id}-strengths-hint`,
                    rootError("strengths") && `${id}-strengths-error`,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className={textareaClass}
              />
            </Field>

            <Field
              id={`${id}-improvements`}
              label="Areas for improvement (optional)"
              labelSize="md"
              hint={`${draft.improvements.trim().length.toLocaleString()} / ${REVIEW_LIMITS.improvementsMax.toLocaleString()} characters`}
              error={rootError("improvements")}
            >
              <textarea
                id={`${id}-improvements`}
                name="improvements"
                rows={4}
                placeholder="Suggest concrete next steps for readability, performance, maintainability, or error handling."
                value={draft.improvements}
                onChange={(event) =>
                  onDraftChange((current) => ({
                    ...current,
                    improvements: event.target.value,
                  }))
                }
                onBlur={() => markTouched("improvements")}
                aria-invalid={rootError("improvements") ? true : undefined}
                aria-describedby={
                  [
                    `${id}-improvements-hint`,
                    rootError("improvements") && `${id}-improvements-error`,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className={textareaClass}
              />
            </Field>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Inline comments{" "}
                  <span className="ml-1 rounded-md border border-slate-200 bg-card px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {draft.inlineComments.length} /{" "}
                    {REVIEW_LIMITS.maxInlineComments}
                  </span>
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Anchor specific feedback to lines{" "}
                  <span className="font-semibold text-slate-700">
                    1–{totalLines}
                  </span>
                  , or click line numbers in the code viewer above.
                </p>
              </div>

              <button
                type="button"
                disabled={!canAddMoreComments || isSubmitting}
                onClick={() => onAddInlineComment(selectedRange ?? undefined)}
                className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-brand/30 bg-card px-3.5 text-xs font-semibold text-brand-strong shadow-2xs transition outline-hidden enabled:hover:border-brand enabled:hover:bg-sky-50 focus-visible:ring-3 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icon src="/icons/pencil.svg" size={14} />
                {selectedRange
                  ? selectedRange.startLine === selectedRange.endLine
                    ? `Add comment on L${selectedRange.startLine}`
                    : `Add comment on L${selectedRange.startLine}–L${selectedRange.endLine}`
                  : "Add inline comment"}
              </button>
            </div>

            {validationErrors.inlineComments ? (
              <FieldError
                id={`${id}-inline-comments-error`}
                message={validationErrors.inlineComments}
              />
            ) : null}

            {draft.inlineComments.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-card px-4 py-6 text-center">
                <p className="text-xs leading-5 text-slate-500">
                  No inline comments yet. Add one here or select lines in the
                  code viewer above to attach targeted line feedback.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-4">
                {draft.inlineComments.map((comment, index) => {
                  const errors = commentErrorFor(comment.clientId);
                  const hasCardError = Boolean(
                    errors && Object.keys(errors).length > 0,
                  );
                  const parsedStart = parseStrictLineNumber(comment.startLine);
                  const parsedEnd = parseStrictLineNumber(comment.endLine);
                  const lineBadge =
                    parsedStart !== null &&
                    parsedEnd !== null &&
                    parsedEnd >= parsedStart &&
                    parsedEnd <= totalLines
                      ? parsedStart === parsedEnd
                        ? `L${parsedStart}`
                        : `L${parsedStart}–L${parsedEnd}`
                      : "Invalid lines";
                  const showSuggested =
                    Boolean(openSuggestedCodes[comment.clientId]) ||
                    Boolean(comment.suggestedCode);

                  return (
                    <li
                      key={comment.clientId}
                      ref={(node) => {
                        commentCardRefs.current[comment.clientId] = node;
                      }}
                      className={cn(
                        "rounded-2xl border bg-card p-4 shadow-2xs transition sm:p-5",
                        hasCardError
                          ? "border-rose-300 ring-2 ring-rose-500/10"
                          : "border-slate-200",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xs font-bold text-slate-500">
                            #{index + 1}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold",
                              lineBadge === "Invalid lines"
                                ? "border-rose-200 bg-rose-50 text-rose-700"
                                : "border-slate-200 bg-slate-100 text-ink",
                            )}
                          >
                            {lineBadge}
                          </span>

                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <label
                              htmlFor={`${id}-start-${comment.clientId}`}
                              className="font-medium text-slate-500"
                            >
                              Lines
                            </label>
                            <input
                              id={`${id}-start-${comment.clientId}`}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={totalLines}
                              step={1}
                              aria-label={`Inline comment ${index + 1} start line`}
                              aria-invalid={errors?.lines ? true : undefined}
                              value={comment.startLine}
                              onChange={(event) => {
                                const nextStart = event.target.value;
                                updateComment(comment.clientId, {
                                  startLine: nextStart,
                                });
                              }}
                              onBlur={() => markCommentTouched(comment.clientId)}
                              className="h-8 w-16 rounded-lg border border-slate-200 bg-card px-2 text-center font-mono text-xs font-semibold text-slate-800 outline-hidden focus:border-brand focus:ring-2 focus:ring-brand/15 aria-[invalid=true]:border-rose-500"
                            />
                            <span className="text-slate-400">to</span>
                            <input
                              id={`${id}-end-${comment.clientId}`}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={totalLines}
                              step={1}
                              aria-label={`Inline comment ${index + 1} end line`}
                              aria-invalid={errors?.lines ? true : undefined}
                              value={comment.endLine}
                              onChange={(event) =>
                                updateComment(comment.clientId, {
                                  endLine: event.target.value,
                                })
                              }
                              onBlur={() => markCommentTouched(comment.clientId)}
                              className="h-8 w-16 rounded-lg border border-slate-200 bg-card px-2 text-center font-mono text-xs font-semibold text-slate-800 outline-hidden focus:border-brand focus:ring-2 focus:ring-brand/15 aria-[invalid=true]:border-rose-500"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeComment(comment.clientId)}
                          aria-label={`Remove inline comment #${index + 1}`}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-card px-2.5 text-xs font-semibold text-slate-600 transition outline-hidden hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-3 focus-visible:ring-rose-500/20"
                        >
                          <Icon src="/icons/trash.svg" size={13} />
                          Remove
                        </button>
                      </div>

                      {errors?.lines ? (
                        <FieldError
                          id={`${id}-lines-error-${comment.clientId}`}
                          message={errors.lines}
                        />
                      ) : null}

                      <div className="mt-3.5">
                        <span className="mb-1.5 block text-xs font-semibold text-navy">
                          Severity
                        </span>
                        <div
                          role="radiogroup"
                          aria-label={`Inline comment ${index + 1} severity`}
                          className="flex flex-wrap gap-2"
                        >
                          {COMMENT_SEVERITIES.map((severityOption) => {
                            const active =
                              comment.severity === severityOption.value;
                            return (
                              <button
                                key={severityOption.value}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() =>
                                  updateComment(comment.clientId, {
                                    severity:
                                      severityOption.value as CommentSeverity,
                                  })
                                }
                                className={cn(
                                  "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition outline-hidden focus-visible:ring-3 focus-visible:ring-brand/20",
                                  active
                                    ? cn(
                                        COMMENT_SEVERITY_STYLES[
                                          severityOption.value
                                        ],
                                        "ring-2 ring-current/15",
                                      )
                                    : "border-slate-200 bg-card text-slate-600 hover:border-slate-300 hover:bg-slate-50",
                                )}
                              >
                                {severityOption.label}
                              </button>
                            );
                          })}
                        </div>
                        {errors?.severity ? (
                          <FieldError
                            id={`${id}-severity-error-${comment.clientId}`}
                            message={errors.severity}
                          />
                        ) : null}
                      </div>

                      <div className="mt-3.5">
                        <Field
                          id={`${id}-body-${comment.clientId}`}
                          label="Comment *"
                          hint={`${comment.body.trim().length.toLocaleString()} / ${REVIEW_LIMITS.inlineCommentBodyMax.toLocaleString()} characters`}
                          error={errors?.body}
                        >
                          <textarea
                            ref={(node) => {
                              commentBodyRefs.current[comment.clientId] = node;
                            }}
                            id={`${id}-body-${comment.clientId}`}
                            rows={3}
                            required
                            placeholder="Explain what works well or what should be changed on these lines..."
                            value={comment.body}
                            onChange={(event) =>
                              updateComment(comment.clientId, {
                                body: event.target.value,
                              })
                            }
                            onBlur={() => markCommentTouched(comment.clientId)}
                            aria-invalid={errors?.body ? true : undefined}
                            className={textareaClass}
                          />
                        </Field>
                      </div>

                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => toggleSuggestedCode(comment)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg text-xs font-semibold text-brand-strong transition outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-brand/20"
                        >
                          <Icon src="/icons/code.svg" size={14} />
                          {showSuggested
                            ? "Remove suggested code"
                            : "Add suggested code (optional)"}
                        </button>

                        {showSuggested ? (
                          <div className="mt-2.5">
                            <Field
                              id={`${id}-suggested-${comment.clientId}`}
                              label="Suggested replacement code"
                              hint={`Indentation is preserved · ${comment.suggestedCode.length.toLocaleString()} / ${REVIEW_LIMITS.inlineCommentSuggestedCodeMax.toLocaleString()} characters`}
                              error={errors?.suggestedCode}
                            >
                              <textarea
                                id={`${id}-suggested-${comment.clientId}`}
                                rows={3}
                                spellCheck={false}
                                placeholder="Paste or type a concise replacement snippet..."
                                value={comment.suggestedCode}
                                onChange={(event) =>
                                  updateComment(comment.clientId, {
                                    suggestedCode: event.target.value,
                                  })
                                }
                                onBlur={() =>
                                  markCommentTouched(comment.clientId)
                                }
                                aria-invalid={
                                  errors?.suggestedCode ? true : undefined
                                }
                                className={codeTextareaClass}
                              />
                            </Field>
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Refactored code (optional)
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Provide an improved version of the snippet. Leading
                  indentation is preserved (up to{" "}
                  {REVIEW_LIMITS.refactoredCodeMax.toLocaleString()} chars).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isRefactoredSectionOpen) {
                    onDraftChange((current) => ({
                      ...current,
                      refactoredCode: "",
                    }));
                    setShowRefactoredCode(false);
                  } else {
                    setShowRefactoredCode(true);
                  }
                }}
                className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-card px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition outline-hidden hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-brand/20"
              >
                <Icon src="/icons/code.svg" size={14} />
                {isRefactoredSectionOpen
                  ? "Remove refactored code"
                  : "Add refactored code"}
              </button>
            </div>

            {isRefactoredSectionOpen ? (
              <div className="mt-4">
                <Field
                  id={`${id}-refactoredCode`}
                  label="Refactored snippet"
                  hint={`${draft.refactoredCode.length.toLocaleString()} / ${REVIEW_LIMITS.refactoredCodeMax.toLocaleString()} characters`}
                  error={rootError("refactoredCode")}
                >
                  <CodeEditor
                    id={`${id}-refactoredCode`}
                    value={draft.refactoredCode}
                    language={normalizedLanguage}
                    height="240px"
                    disabled={isSubmitting}
                    invalid={Boolean(rootError("refactoredCode"))}
                    describedBy={
                      [
                        `${id}-refactoredCode-hint`,
                        rootError("refactoredCode") &&
                          `${id}-refactoredCode-error`,
                      ]
                        .filter(Boolean)
                        .join(" ") || undefined
                    }
                    placeholder="Write or paste your refactored implementation here..."
                    onChange={(value) =>
                      onDraftChange((current) => ({
                        ...current,
                        refactoredCode: value,
                      }))
                    }
                    onBlur={() => markTouched("refactoredCode")}
                  />
                </Field>
              </div>
            ) : null}
          </div>
        </fieldset>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-6 text-rose-700"
          >
            <Icon
              src="/icons/alert-circle.svg"
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>{serverError}</span>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-500">
            Draft is saved automatically in this tab while you work.
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
            {hasDraftContent ? (
              <Button
                variant="outline"
                disabled={isSubmitting}
                onClick={handleClearDraft}
                className="h-11 rounded-xl px-5 text-sm font-semibold sm:w-auto"
              >
                Clear draft
              </Button>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              loadingContent="Submitting review..."
              className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold sm:w-auto"
            >
              <Icon src="/icons/check.svg" size={16} />
              Submit review
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
