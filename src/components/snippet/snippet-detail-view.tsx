"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DashboardHeader,
  useDashboard,
} from "@/components/dashboard/dashboard-shell";
import { Blankslate, Flash } from "@/components/dashboard/dashboard-ui";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import { GH_LABEL, GH_TONES } from "@/constants/common";
import {
  AI_REVIEW_POLL_INTERVAL_MS,
  REVIEW_LIMITS,
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_ICONS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import {
  claimSnippet,
  getSnippetById,
  retryAiReview,
  submitSnippet,
  watchAiReview,
} from "@/lib/api/snippets";
import { cn } from "@/lib/cn";
import {
  canEditSnippet,
  canRetryAiReview,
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
import { SnippetAiReview } from "./snippet-ai-review";
import { SnippetCodeViewer } from "./snippet-code-viewer";
import { SnippetReviewForm } from "./snippet-review-form";
import { SnippetReviewSummary } from "./snippet-review-summary";
import {
  formatSnippetDate,
  LanguageLabel,
  SnippetParticipantBadge,
  SnippetTags,
} from "./snippet-ui";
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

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
  const isAuthor = snippet?.authorId === user.id;
  const isAwaitingAiReview = isAuthor && snippet?.status === "PENDING_AI";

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

  useEffect(() => {
    if (!isAwaitingAiReview) return;

    let pollTimer: number | undefined;
    const stopWatching = watchAiReview(snippetId, {
      onStatus: (event) => {
        if (event.aiStatus !== "PROCESSING") return;
        setSnippet((current) =>
          current?.aiReview && current.revision === event.revision
            ? {
                ...current,
                aiReview: { ...current.aiReview, status: "PROCESSING" },
              }
            : current,
        );
      },
      onDone: handleRefreshSnippet,
      onUnavailable: () => {
        pollTimer = window.setInterval(
          handleRefreshSnippet,
          AI_REVIEW_POLL_INTERVAL_MS,
        );
      },
    });

    return () => {
      stopWatching();
      window.clearInterval(pollTimer);
    };
  }, [handleRefreshSnippet, isAwaitingAiReview, snippetId]);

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
      setSnippet((current) =>
        current
          ? {
              ...result.snippet,
              assignedMentor: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                avatarUrl: user.avatarUrl,
              },
              review: null,
              aiReview: current.aiReview,
            }
          : current,
      );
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
    setSnippet((current) =>
      current
        ? {
            ...unclaimed,
            assignedMentor: null,
            review: null,
            aiReview: current.aiReview,
          }
        : current,
    );
  }

  async function handleSendForAiReview() {
    if (!snippet || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const result = canRetryAiReview(snippet)
        ? await retryAiReview(snippet.id)
        : await submitSnippet(snippet.id);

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
              revision: result.snippet.revision,
              submittedAt: result.snippet.submittedAt,
            }
          : current,
      );
      handleRefreshSnippet();
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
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
      : (SNIPPET_STATUS_STYLES[snippet.status] ?? GH_TONES.neutral);
  const stateIcon = snippet
    ? (SNIPPET_STATUS_ICONS[isReopened ? "AWAITING_MENTOR" : snippet.status] ??
      SNIPPET_STATUS_ICONS.DRAFT)
    : null;

  const canEdit = Boolean(
    snippet && isAuthor && canEditSnippet(snippet.status),
  );
  const canSubmit = Boolean(
    snippet && isAuthor && canSubmitSnippet(snippet.status),
  );
  const canRetry = Boolean(snippet && isAuthor && canRetryAiReview(snippet));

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
    if (!snippet) return [];

    if (review || !canSubmitReview) {
      const comments =
        review?.inlineComments ?? snippet.aiReview?.inlineComments ?? [];
      return comments.map((comment) => ({
        startLine: comment.startLine,
        endLine: comment.endLine,
        severity: comment.severity,
      }));
    }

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
      <div className="mb-4">
        <Link href="/dashboard/snippet" className={buttonStyles()}>
          <Icon src="/icons/arrow-right-long.svg" className="rotate-180" />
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
          className="overflow-hidden rounded-lg border border-gh-border bg-gh-canvas p-4 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <span className="h-6 w-24 animate-pulse rounded-full bg-gh-neutral/20" />
            <span className="h-6 w-28 animate-pulse rounded-full bg-gh-neutral/15" />
          </div>
          <div className="mt-4 h-7 w-2/3 animate-pulse rounded-md bg-gh-neutral/20" />
          <div className="mt-3 h-4 w-full animate-pulse rounded-md bg-gh-neutral/10" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded-md bg-gh-neutral/10" />
          <div className="mt-5 grid gap-3 border-t border-gh-border pt-5 sm:grid-cols-2">
            <div className="h-16 animate-pulse rounded-md bg-gh-neutral/10" />
            <div className="h-16 animate-pulse rounded-md bg-gh-neutral/10" />
          </div>
          <div className="mt-6 h-56 animate-pulse rounded-md bg-gh-neutral/15" />
        </div>
      ) : error || !snippet ? (
        <Blankslate
          role="alert"
          tone="danger"
          icon="/icons/alert-circle.svg"
          title={
            error?.status === 404
              ? "Snippet not found"
              : error?.status === 403
                ? "Access restricted"
                : "Unable to load snippet"
          }
          description={error?.message ?? "This snippet could not be loaded."}
        >
          {error?.status !== 404 && error?.status !== 403 ? (
            <Button
              variant="outline"
              onClick={() =>
                setQuery((current) => ({
                  version: current.version + 1,
                  silent: false,
                }))
              }
            >
              Try again
            </Button>
          ) : null}
          {isMentor && error?.status === 403 && !isApprovedMentor ? (
            <Link
              href="/dashboard/profile"
              className={buttonStyles({ variant: "primary" })}
            >
              Open profile
            </Link>
          ) : null}
          <Link href="/dashboard/snippet" className={buttonStyles()}>
            Back to snippets
          </Link>
        </Blankslate>
      ) : (
        <>
          <article className="overflow-hidden rounded-lg border border-gh-border bg-gh-canvas">
            <div className="p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gh-muted">
                  <span className={cn(GH_LABEL, statusStyle)}>
                    {stateIcon ? <Icon src={stateIcon.icon} size={12} /> : null}
                    {statusLabel}
                  </span>
                  <LanguageLabel language={snippet.language} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canSubmit ? (
                    <Button
                      loading={isSubmitting}
                      loadingContent="Submitting..."
                      onClick={() => void handleSendForAiReview()}
                    >
                      <Icon src="/icons/arrow-right.svg" />
                      {snippet.status === "REJECTED"
                        ? "Resubmit"
                        : "Submit for review"}
                    </Button>
                  ) : null}

                  {canEdit ? (
                    <Link
                      href={`/dashboard/snippet/${snippet.id}/edit`}
                      className={buttonStyles()}
                    >
                      <Icon src="/icons/pencil.svg" />
                      Edit
                    </Link>
                  ) : null}

                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => setShowDeleteDialog(true)}
                      disabled={isSubmitting}
                      aria-haspopup="dialog"
                      className={buttonStyles({ variant: "danger" })}
                    >
                      <Icon src="/icons/trash.svg" />
                      Delete
                    </button>
                  ) : null}

                  {canClaim ? (
                    <Button
                      loading={isClaiming}
                      loadingContent="Claiming..."
                      onClick={() => void handleClaim()}
                    >
                      <Icon src="/icons/shield.svg" />
                      Claim snippet
                    </Button>
                  ) : null}

                  {canSubmitReview ? (
                    <a
                      href="#review-workspace"
                      className={buttonStyles({ variant: "primary" })}
                    >
                      <Icon src="/icons/pencil.svg" />
                      Write review
                    </a>
                  ) : null}

                  {canUnclaim ? (
                    <button
                      type="button"
                      onClick={() => setShowUnclaimDialog(true)}
                      aria-haspopup="dialog"
                      className={buttonStyles({ variant: "danger" })}
                    >
                      <Icon src="/icons/close.svg" />
                      Unclaim
                    </button>
                  ) : null}
                </div>
              </div>

              <h2 className="mt-3 text-2xl font-semibold wrap-break-word text-gh-fg">
                {snippet.title}
              </h2>

              {snippet.description ? (
                <p className="mt-2 text-sm leading-6 wrap-break-word whitespace-pre-wrap text-gh-muted">
                  {snippet.description}
                </p>
              ) : null}

              <SnippetTags tags={snippet.tags} className="mt-4" />

              <div className="mt-5 grid gap-3 border-t border-gh-border pt-5 sm:grid-cols-2">
                <div className="rounded-md border border-gh-border bg-gh-subtle p-3">
                  <SnippetParticipantBadge
                    participant={snippet.author}
                    label="Submitted by"
                  />
                </div>

                <div className="rounded-md border border-gh-border bg-gh-subtle p-3">
                  {snippet.assignedMentor ? (
                    <SnippetParticipantBadge
                      participant={snippet.assignedMentor}
                      label="Assigned mentor"
                    />
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-dashed border-gh-border text-gh-muted">
                        <Icon src="/icons/shield.svg" size={18} />
                      </span>
                      <div>
                        <p className="text-xs text-gh-muted">Assigned mentor</p>
                        <p className="text-sm font-semibold text-gh-muted">
                          Unassigned
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gh-muted">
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

          <SnippetAiReview
            snippet={snippet}
            languageLabel={languageLabel}
            action={
              canRetry ? (
                <Button
                  loading={isSubmitting}
                  loadingContent="Retrying..."
                  onClick={() => void handleSendForAiReview()}
                >
                  <Icon src="/icons/arrow-right.svg" />
                  Retry AI review
                </Button>
              ) : canEdit && snippet.status === "REJECTED" ? (
                <Link
                  href={`/dashboard/snippet/${snippet.id}/edit`}
                  className={buttonStyles()}
                >
                  <Icon src="/icons/pencil.svg" />
                  Edit snippet
                </Link>
              ) : null
            }
          />

          {review ? (
            <SnippetReviewSummary
              review={review}
              code={snippet.code}
              languageLabel={languageLabel}
            />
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
            <Flash
              tone="attention"
              icon="/icons/alert-circle.svg"
              role="status"
              className="mt-6"
              action={
                <Link
                  href="/dashboard/profile"
                  className={buttonStyles({ variant: "primary" })}
                >
                  Open profile
                </Link>
              }
            >
              <h2 className="font-semibold">
                {approvalStatus === "REJECTED"
                  ? "Mentor application rejected"
                  : approvalStatus === "PENDING"
                    ? "Mentor profile pending approval"
                    : "Mentor application required"}
              </h2>
              <p className="text-gh-muted">
                {approvalStatus === "REJECTED"
                  ? "Your mentor application was rejected, so submitting reviews is currently disabled."
                  : approvalStatus === "PENDING"
                    ? "Your mentor profile must be approved before you can submit reviews."
                    : "Submit your mentor application before submitting reviews."}
              </p>
            </Flash>
          ) : canClaim ? (
            <Flash
              tone="accent"
              icon="/icons/shield.svg"
              className="mt-6"
              action={
                <Button
                  loading={isClaiming}
                  loadingContent="Claiming..."
                  onClick={() => void handleClaim()}
                >
                  <Icon src="/icons/shield.svg" />
                  Claim snippet
                </Button>
              }
            >
              <h2 className="font-semibold">Ready to review this snippet?</h2>
              <p className="text-gh-muted">
                Claim this snippet to unlock line-by-line inline commenting and
                the mentor review submission form.
              </p>
            </Flash>
          ) : snippet.status === "COMPLETED" ? (
            <Flash
              tone="success"
              icon="/icons/check.svg"
              role="status"
              className="mt-6"
              action={
                <Link href="/dashboard/snippet" className={buttonStyles()}>
                  Back to snippets
                </Link>
              }
            >
              <h2 className="font-semibold">Mentor review completed</h2>
              <p className="text-gh-muted">
                This snippet has already been reviewed
                {completedDate ? ` on ${completedDate}` : ""}. No further review
                submissions can be made.
              </p>
            </Flash>
          ) : isAuthor && snippet.status === "AWAITING_MENTOR" ? (
            <Flash
              tone="accent"
              icon="/icons/clock.svg"
              role="status"
              className="mt-6"
            >
              <h2 className="font-semibold">Waiting for a mentor</h2>
              <p className="text-gh-muted">
                Your snippet is in the mentor queue. The mentor&apos;s review
                will appear here once it&apos;s submitted.
              </p>
            </Flash>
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
