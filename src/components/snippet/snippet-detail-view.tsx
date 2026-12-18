"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DashboardHeader,
  useDashboard,
} from "@/components/dashboard/dashboard-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import {
  REVIEW_LIMITS,
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import {
  claimSnippet,
  getSnippetById,
  submitSnippet,
} from "@/lib/api/snippets";
import { cn } from "@/lib/cn";
import {
  canEditSnippet,
  canSubmitSnippet,
  getClaimExpiresAt,
  getSnippetLineCount,
} from "@/lib/snippet";
import {
  clearReviewDraft,
  loadSavedReviewDraft,
  parseStrictLineNumber,
  saveReviewDraft,
} from "@/lib/validation/snippet-review";
import type {
  CodeLineMarker,
  CodeLineSelection,
  MentorSnippet,
  ReviewFormDraft,
  SnippetDetail,
  SnippetLanguage,
  SnippetReview,
} from "@/types/snippet";
import { ClaimExpiryNotice } from "./claim-expiry";
import { DeleteSnippetDialog } from "./delete-snippet-dialog";
import {
  formatSnippetDate,
  SnippetParticipantBadge,
} from "./mentor-snippet-card";
import { SnippetCodeViewer } from "./snippet-code-viewer";
import { SnippetReviewForm } from "./snippet-review-form";
import { SnippetReviewSummary } from "./snippet-review-summary";
import { UnclaimSnippetDialog } from "./unclaim-snippet-dialog";

function createEmptyReviewDraft(): ReviewFormDraft {
  return {
    verdict: "",
    summary: "",
    strengths: "",
    improvements: "",
    refactoredCode: "",
    inlineComments: [],
  };
}

function createClientCommentId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `comment-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function SnippetDetailView({ snippetId }: { snippetId: string }) {
  const router = useRouter();
  const { user, onUnauthorized } = useDashboard();
  const isMentor = user.role === "SENIOR_MENTOR";
  const approvalStatus = user.mentorProfile?.approvalStatus ?? null;
  const isApprovedMentor = approvalStatus === "APPROVED";

  const [query, setQuery] = useState({ version: 0, silent: false });
  const [snippet, setSnippet] = useState<SnippetDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{
    message: string;
    status: number | null;
  } | null>(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const claimingRef = useRef(false);
  const [showUnclaimDialog, setShowUnclaimDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isSubmittingDraft, setIsSubmittingDraft] = useState(false);
  const submittingDraftRef = useRef(false);

  const [reviewDraft, setReviewDraft] = useState<ReviewFormDraft>(
    () => loadSavedReviewDraft(snippetId) ?? createEmptyReviewDraft(),
  );
  const [selectedRange, setSelectedRange] = useState<CodeLineSelection | null>(
    null,
  );
  const [focusCommentId, setFocusCommentId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSnippet() {
      if (!query.silent) {
        setIsLoading(true);
        setError(null);
      }

      const result = await getSnippetById(snippetId, controller.signal);
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        if (!query.silent) {
          setError({ message: result.message, status: result.status });
          setIsLoading(false);
        }
        return;
      }

      setSnippet(result.snippet);
      setError(null);
      setIsLoading(false);
    }

    void loadSnippet();
    return () => controller.abort();
  }, [onUnauthorized, query, snippetId]);

  const isAssignedToCurrentMentor =
    Boolean(snippet) &&
    isMentor &&
    snippet?.status === "UNDER_REVIEW" &&
    snippet.assignedMentorId === user.id &&
    snippet.authorId !== user.id;

  const review = snippet?.review ?? null;
  const canSubmitReview = isAssignedToCurrentMentor && isApprovedMentor;
  const needsApprovalToReview = isAssignedToCurrentMentor && !isApprovedMentor;
  const claimExpiresAt = snippet ? getClaimExpiresAt(snippet) : null;

  useEffect(() => {
    if (!canSubmitReview) return;
    saveReviewDraft(snippetId, reviewDraft);
  }, [canSubmitReview, reviewDraft, snippetId]);

  const handleRefreshSnippet = useCallback(() => {
    setQuery((current) => ({
      version: current.version + 1,
      silent: true,
    }));
  }, []);

  const handleFocusHandled = useCallback(() => {
    setFocusCommentId(null);
  }, []);

  async function handleClaim() {
    if (!snippet || claimingRef.current) return;

    claimingRef.current = true;
    setIsClaiming(true);

    try {
      const result = await claimSnippet(snippet.id);

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        toast.error(result.message);
        if (result.status === 409) {
          handleRefreshSnippet();
        }
        return;
      }

      toast.success(result.message);
      setSnippet({
        ...result.snippet,
        assignedMentor: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl,
        },
        review: null,
      });
      handleRefreshSnippet();
    } finally {
      claimingRef.current = false;
      setIsClaiming(false);
    }
  }

  function handleUnclaimed(unclaimed: MentorSnippet) {
    setShowUnclaimDialog(false);
    setSelectedRange(null);
    setReviewDraft(createEmptyReviewDraft());
    clearReviewDraft(snippetId);
    setSnippet({
      ...unclaimed,
      assignedMentor: null,
      review: null,
    });
  }

  async function handleSubmitDraft() {
    if (!snippet || submittingDraftRef.current) return;

    submittingDraftRef.current = true;
    setIsSubmittingDraft(true);

    try {
      const result = await submitSnippet(snippet.id);

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        toast.error(result.message);
        if (result.status === 409) {
          handleRefreshSnippet();
        }
        return;
      }

      toast.success(result.message);
      setSnippet((current) =>
        current
          ? {
              ...current,
              status: result.snippet.status,
              submittedAt: result.snippet.submittedAt,
            }
          : current,
      );
      handleRefreshSnippet();
    } finally {
      submittingDraftRef.current = false;
      setIsSubmittingDraft(false);
    }
  }

  function handleAddInlineComment(range?: CodeLineSelection) {
    if (!snippet) return;
    if (reviewDraft.inlineComments.length >= REVIEW_LIMITS.maxInlineComments) {
      toast.error(
        `You can add at most ${REVIEW_LIMITS.maxInlineComments} inline comments.`,
      );
      return;
    }

    const totalLines = getSnippetLineCount(snippet.code);
    const start = range
      ? Math.min(Math.max(1, range.startLine), totalLines)
      : 1;
    const end = range
      ? Math.min(Math.max(start, range.endLine), totalLines)
      : start;
    const clientId = createClientCommentId();

    setReviewDraft((current) => ({
      ...current,
      inlineComments: [
        ...current.inlineComments,
        {
          clientId,
          startLine: String(start),
          endLine: String(end),
          severity: "SUGGESTION",
          body: "",
          suggestedCode: "",
        },
      ],
    }));
    setSelectedRange(null);
    setFocusCommentId(clientId);
  }

  function handleResetDraft() {
    clearReviewDraft(snippetId);
    setSelectedRange(null);
    setReviewDraft(createEmptyReviewDraft());
  }

  function handleReviewSubmitted(submittedReview: SnippetReview) {
    setSelectedRange(null);
    setReviewDraft(createEmptyReviewDraft());
    setSnippet((current) =>
      current
        ? {
            ...current,
            status: "COMPLETED",
            completedAt: submittedReview.createdAt,
            review: submittedReview,
          }
        : current,
    );
    handleRefreshSnippet();
  }

  const normalizedLanguage = snippet
    ? (snippet.language.toLowerCase() as SnippetLanguage)
    : null;
  const languageLabel =
    snippet && normalizedLanguage
      ? (SNIPPET_LANGUAGE_LABELS[normalizedLanguage] ?? snippet.language)
      : "";
  const canClaim =
    Boolean(snippet) &&
    isMentor &&
    isApprovedMentor &&
    (snippet?.status === "AWAITING_MENTOR" ||
      snippet?.status === "UNDER_REVIEW") &&
    snippet.assignedMentorId !== user.id &&
    snippet.authorId !== user.id;
  const isReopened = canClaim && snippet?.status === "UNDER_REVIEW";

  const statusLabel = !snippet
    ? ""
    : isReopened
      ? "Available again"
      : (SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status);
  const statusStyle = !snippet
    ? ""
    : isReopened
      ? SNIPPET_STATUS_STYLES.AWAITING_MENTOR
      : (SNIPPET_STATUS_STYLES[snippet.status] ??
        "border-slate-200 bg-slate-100 text-slate-700");

  const isAuthor = snippet?.authorId === user.id;
  const canEdit = Boolean(snippet && isAuthor && canEditSnippet(snippet.status));
  const canSubmitDraft = Boolean(
    snippet && isAuthor && canSubmitSnippet(snippet.status),
  );

  const canUnclaim =
    Boolean(snippet) &&
    isMentor &&
    snippet?.status === "UNDER_REVIEW" &&
    snippet.assignedMentorId === user.id;

  const submittedDate = formatSnippetDate(
    snippet?.submittedAt ?? snippet?.createdAt,
  );
  const claimedDate = formatSnippetDate(snippet?.claimedAt);
  const completedDate = formatSnippetDate(snippet?.completedAt);

  const codeMarkers = useMemo<CodeLineMarker[]>(() => {
    if (review) {
      return review.inlineComments.map((comment) => ({
        startLine: comment.startLine,
        endLine: comment.endLine,
        severity: comment.severity,
      }));
    }

    if (!canSubmitReview || !snippet) return [];

    const totalLines = getSnippetLineCount(snippet.code);
    const markers: CodeLineMarker[] = [];

    for (const comment of reviewDraft.inlineComments) {
      const startLine = parseStrictLineNumber(comment.startLine);
      const endLine = parseStrictLineNumber(comment.endLine);
      if (
        startLine !== null &&
        endLine !== null &&
        endLine >= startLine &&
        endLine <= totalLines
      ) {
        markers.push({
          startLine,
          endLine,
          severity: comment.severity,
        });
      }
    }

    return markers;
  }, [canSubmitReview, review, reviewDraft.inlineComments, snippet]);

  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <div className="mb-5">
        <Link
          href="/dashboard/snippet"
          className={buttonStyles({ variant: "outline", size: "lg" })}
        >
          <Icon
            src="/icons/arrow-right-long.svg"
            size={16}
            className="rotate-180"
          />
          Back to snippets
        </Link>
      </div>

      <DashboardHeader
        title="Snippet details"
        description={
          isMentor
            ? "Inspect the full code submission, annotate specific lines, and submit your mentor review."
            : "Inspect your code submission, review progress, and assigned mentor."
        }
      />

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading snippet details"
          className="overflow-hidden rounded-3xl border border-slate-200 bg-card p-6 shadow-2xs sm:p-8"
        >
          <div className="flex items-center gap-2">
            <span className="h-6 w-24 animate-pulse rounded-lg bg-slate-200/80" />
            <span className="h-6 w-28 animate-pulse rounded-lg bg-slate-200/70" />
          </div>
          <div className="mt-5 h-7 w-2/3 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="mt-3 h-4 w-full animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="h-18 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-18 animate-pulse rounded-2xl bg-slate-100" />
          </div>
          <div className="mt-6 h-56 animate-pulse rounded-2xl bg-slate-200/70" />
        </div>
      ) : error || !snippet ? (
        <section
          role="alert"
          className="flex flex-col items-center rounded-3xl border border-rose-200 bg-card px-6 py-12 text-center shadow-2xs"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Icon src="/icons/alert-circle.svg" size={26} />
          </span>
          <h2 className="mt-4 font-jakarta text-xl font-bold text-ink">
            {error?.status === 404
              ? "Snippet not found"
              : error?.status === 403
                ? "Access restricted"
                : "Unable to load snippet"}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            {error?.message ?? "This snippet could not be loaded."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {error?.status !== 404 && error?.status !== 403 ? (
              <Button
                variant="outline"
                onClick={() =>
                  setQuery((current) => ({
                    version: current.version + 1,
                    silent: false,
                  }))
                }
                className="h-10.5 w-auto rounded-xl px-5 text-sm font-semibold"
              >
                Try again
              </Button>
            ) : null}
            {isMentor && error?.status === 403 && !isApprovedMentor ? (
              <Link
                href="/dashboard/profile"
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                Open profile
              </Link>
            ) : null}
            <Link
              href="/dashboard/snippet"
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              Back to snippets
            </Link>
          </div>
        </section>
      ) : (
        <>
          <article className="overflow-hidden rounded-3xl border border-slate-200 bg-card shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)]">
            <div className="p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-brand-strong">
                    <Icon src="/icons/code.svg" size={14} />
                    {languageLabel}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-lg border px-2.5 py-1",
                      statusStyle,
                    )}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {canSubmitDraft ? (
                    <Button
                      variant="primary"
                      loading={isSubmittingDraft}
                      loadingContent="Submitting..."
                      onClick={() => void handleSubmitDraft()}
                      className="h-10.5 w-auto gap-2 rounded-[10px] px-4.5 text-sm font-semibold"
                    >
                      <Icon src="/icons/arrow-right.svg" size={16} />
                      Submit for review
                    </Button>
                  ) : null}

                  {canEdit ? (
                    <Link
                      href={`/dashboard/snippet/${snippet.id}/edit`}
                      className={buttonStyles({ variant: "outline", size: "lg" })}
                    >
                      <Icon src="/icons/pencil.svg" size={16} />
                      Edit
                    </Link>
                  ) : null}

                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => setShowDeleteDialog(true)}
                      disabled={isSubmittingDraft}
                      aria-haspopup="dialog"
                      className="inline-flex h-10.5 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-card px-4 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgb(0_0_0/0.05)] transition outline-hidden enabled:hover:border-rose-200 enabled:hover:bg-rose-50 enabled:hover:text-rose-700 focus-visible:ring-4 focus-visible:ring-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Icon src="/icons/trash.svg" size={16} />
                      Delete
                    </button>
                  ) : null}

                  {canClaim ? (
                    <Button
                      variant="primary"
                      loading={isClaiming}
                      loadingContent="Claiming..."
                      onClick={() => void handleClaim()}
                      className="h-10.5 w-auto gap-2 rounded-[10px] px-4.5 text-sm font-semibold"
                    >
                      <Icon src="/icons/shield.svg" size={16} />
                      Claim snippet
                    </Button>
                  ) : null}

                  {canSubmitReview ? (
                    <a
                      href="#review-workspace"
                      className={buttonStyles({ variant: "primary", size: "lg" })}
                    >
                      <Icon src="/icons/pencil.svg" size={16} />
                      Write review
                    </a>
                  ) : null}

                  {canUnclaim ? (
                    <button
                      type="button"
                      onClick={() => setShowUnclaimDialog(true)}
                      aria-haspopup="dialog"
                      className="inline-flex h-10.5 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-card px-4 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgb(0_0_0/0.05)] transition outline-hidden enabled:hover:border-rose-200 enabled:hover:bg-rose-50 enabled:hover:text-rose-700 focus-visible:ring-4 focus-visible:ring-rose-500/20"
                    >
                      <Icon src="/icons/close.svg" size={16} />
                      Unclaim
                    </button>
                  ) : null}
                </div>
              </div>

              <h2 className="mt-4 wrap-break-word font-jakarta text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
                {snippet.title}
              </h2>

              {snippet.description ? (
                <p className="mt-3 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-600 sm:text-[15px]">
                  {snippet.description}
                </p>
              ) : null}

              {snippet.tags && snippet.tags.length > 0 ? (
                <ul
                  aria-label="Snippet tags"
                  className="mt-5 flex flex-wrap items-center gap-2"
                >
                  {snippet.tags.map((tag) => (
                    <li
                      key={`${tag.id}-${tag.source ?? "USER"}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      <span>{tag.name}</span>
                      {tag.source === "AI" ? (
                        <span className="rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-strong uppercase">
                          AI
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <SnippetParticipantBadge
                    participant={snippet.author}
                    label="Submitted by"
                    size="md"
                  />
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  {snippet.assignedMentor ? (
                    <SnippetParticipantBadge
                      participant={snippet.assignedMentor}
                      label="Assigned mentor"
                      size="md"
                    />
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-card text-slate-400">
                        <Icon src="/icons/shield.svg" size={18} />
                      </span>
                      <div>
                        <p className="text-[11px] font-medium text-slate-500">
                          Assigned mentor
                        </p>
                        <p className="text-sm font-semibold text-slate-600">
                          Unassigned
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                {submittedDate ? (
                  <div className="inline-flex items-center gap-1.5">
                    <Icon src="/icons/calendar.svg" size={14} />
                    <dt className="sr-only">Submitted</dt>
                    <dd>Submitted {submittedDate}</dd>
                  </div>
                ) : null}
                {claimedDate ? (
                  <div className="inline-flex items-center gap-1.5">
                    <Icon src="/icons/clock.svg" size={14} />
                    <dt className="sr-only">Claimed</dt>
                    <dd>Claimed {claimedDate}</dd>
                  </div>
                ) : null}
                {completedDate ? (
                  <div className="inline-flex items-center gap-1.5">
                    <Icon src="/icons/check.svg" size={14} />
                    <dt className="sr-only">Completed</dt>
                    <dd>Completed {completedDate}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <SnippetCodeViewer
              code={snippet.code}
              languageLabel={languageLabel}
              selectable={canSubmitReview}
              selectedRange={canSubmitReview ? selectedRange : null}
              markers={codeMarkers}
              canAddComment={
                reviewDraft.inlineComments.length <
                REVIEW_LIMITS.maxInlineComments
              }
              onSelectRange={setSelectedRange}
              onAddCommentForRange={handleAddInlineComment}
            />
          </article>

          {isAssignedToCurrentMentor && claimExpiresAt ? (
            <ClaimExpiryNotice
              expiresAt={claimExpiresAt}
              canRenew={isApprovedMentor}
              isRenewing={isClaiming}
              onRenew={() => void handleClaim()}
            />
          ) : null}

          {review ? (
            <SnippetReviewSummary review={review} languageLabel={languageLabel} />
          ) : canSubmitReview ? (
            <SnippetReviewForm
              snippet={snippet}
              draft={reviewDraft}
              focusCommentId={focusCommentId}
              selectedRange={selectedRange}
              onDraftChange={setReviewDraft}
              onResetDraft={handleResetDraft}
              onFocusHandled={handleFocusHandled}
              onAddInlineComment={handleAddInlineComment}
              onReviewSubmitted={handleReviewSubmitted}
              onRefreshSnippet={handleRefreshSnippet}
            />
          ) : needsApprovalToReview ? (
            <section
              role="status"
              className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                  <Icon src="/icons/alert-circle.svg" size={20} />
                </span>
                <div>
                  <h2 className="font-jakarta text-base font-bold text-ink">
                    {approvalStatus === "REJECTED"
                      ? "Mentor application rejected"
                      : approvalStatus === "PENDING"
                        ? "Mentor profile pending approval"
                        : "Mentor application required"}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {approvalStatus === "REJECTED"
                      ? "Your mentor application was rejected, so submitting reviews is currently disabled."
                      : approvalStatus === "PENDING"
                        ? "Your mentor profile must be approved before you can submit reviews."
                        : "Submit your mentor application before submitting reviews."}
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/profile"
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                Open profile
              </Link>
            </section>
          ) : canClaim ? (
            <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-card p-5 shadow-2xs sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-brand-strong">
                  <Icon src="/icons/shield.svg" size={20} />
                </span>
                <div>
                  <h2 className="font-jakarta text-base font-bold text-ink">
                    Ready to review this snippet?
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Claim this snippet to unlock line-by-line inline commenting
                    and the mentor review submission form.
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                loading={isClaiming}
                loadingContent="Claiming..."
                onClick={() => void handleClaim()}
                className="h-10.5 w-auto gap-2 rounded-[10px] px-4.5 text-sm font-semibold"
              >
                <Icon src="/icons/shield.svg" size={16} />
                Claim snippet
              </Button>
            </section>
          ) : snippet.status === "COMPLETED" ? (
            <section
              role="status"
              className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-200/80 bg-emerald-50/50 p-5 sm:p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <Icon src="/icons/check.svg" size={20} />
                </span>
                <div>
                  <h2 className="font-jakarta text-base font-bold text-ink">
                    Mentor review completed
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    This snippet has already been reviewed
                    {completedDate ? ` on ${completedDate}` : ""}. No further
                    review submissions can be made.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/snippet"
                className={buttonStyles({ variant: "outline", size: "lg" })}
              >
                Back to snippets
              </Link>
            </section>
          ) : null}
        </>
      )}

      {showDeleteDialog && snippet ? (
        <DeleteSnippetDialog
          snippet={snippet}
          onClose={() => setShowDeleteDialog(false)}
          onDeleted={() => router.push("/dashboard/snippet")}
          onStale={() => {
            setShowDeleteDialog(false);
            handleRefreshSnippet();
          }}
        />
      ) : null}

      {showUnclaimDialog && snippet ? (
        <UnclaimSnippetDialog
          snippet={snippet}
          onClose={() => setShowUnclaimDialog(false)}
          onUnclaimed={handleUnclaimed}
        />
      ) : null}
    </FadeIn>
  );
}
