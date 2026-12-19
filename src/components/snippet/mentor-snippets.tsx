"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Blankslate, Flash } from "@/components/dashboard/dashboard-ui";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GH_COUNTER, GH_LABEL, GH_TONES } from "@/constants/common";
import {
  MAX_ACTIVE_MENTOR_CLAIMS,
  MENTOR_CLAIMED_STATUS_FILTERS,
  SNIPPET_LANGUAGES,
  TAG_FILTER_LIMIT,
} from "@/constants/snippet";
import {
  claimSnippet,
  getClaimedSnippets,
  getClaimStats,
  getSnippetQueue,
  getTags,
} from "@/lib/api/snippets";
import { cn } from "@/lib/cn";
import type {
  ClaimedSnippet,
  ClaimStats,
  MentorClaimedSnippetStatus,
  MentorSnippet,
  PaginationMeta,
  SnippetLanguage,
  Tag,
} from "@/types/snippet";
import type { MentorProfile } from "@/types/user";
import { FilterSelect } from "./filter-select";
import { MentorSnippetCard } from "./mentor-snippet-card";
import { CLEAR_FILTERS_CLASS, SnippetList, SnippetRowsSkeleton } from "./snippet-ui";
import { UnclaimSnippetDialog } from "./unclaim-snippet-dialog";

const PAGE_LIMIT = 10;

type MentorTab = "queue" | "claimed";
type ClaimedStatusFilter = MentorClaimedSnippetStatus | "ALL";

function tabClassName(isActive: boolean) {
  return cn(
    "inline-flex cursor-pointer items-center gap-2 border-b-2 px-2 pt-1 pb-2.5 text-sm transition-colors outline-hidden focus-visible:rounded-md focus-visible:ring-3 focus-visible:ring-gh-accent/30",
    isActive
      ? "border-[#fd8c73] font-semibold text-gh-fg"
      : "border-transparent text-gh-muted hover:border-gh-border hover:text-gh-fg",
  );
}

export function MentorSnippets() {
  const id = useId();
  const { user, onUnauthorized } = useDashboard();
  const approvalStatus = user.mentorProfile?.approvalStatus ?? null;
  const rejectionReason = user.mentorProfile?.rejectionReason ?? null;
  const isApprovedMentor = approvalStatus === "APPROVED";

  const [activeTab, setActiveTab] = useState<MentorTab>("queue");

  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoadingTags, setIsLoadingTags] = useState(isApprovedMentor);

  const [claimStats, setClaimStats] = useState<ClaimStats | null>(null);
  const [claimStatsVersion, setClaimStatsVersion] = useState(0);

  const [queueQuery, setQueueQuery] = useState<{
    page: number;
    language: SnippetLanguage | "";
    tagId: string;
    version: number;
    silent: boolean;
  }>({
    page: 1,
    language: "",
    tagId: "",
    version: 0,
    silent: false,
  });
  const [queueSnippets, setQueueSnippets] = useState<MentorSnippet[]>([]);
  const [queueMeta, setQueueMeta] = useState<PaginationMeta | null>(null);
  const [isLoadingQueue, setIsLoadingQueue] = useState(isApprovedMentor);
  const [queueError, setQueueError] = useState<string>();

  const [claimedQuery, setClaimedQuery] = useState<{
    page: number;
    status: ClaimedStatusFilter;
    version: number;
    silent: boolean;
  }>({
    page: 1,
    status: "ALL",
    version: 0,
    silent: false,
  });
  const [claimedSnippets, setClaimedSnippets] = useState<ClaimedSnippet[]>([]);
  const [claimedMeta, setClaimedMeta] = useState<PaginationMeta | null>(null);
  const [isLoadingClaimed, setIsLoadingClaimed] = useState(true);
  const [claimedError, setClaimedError] = useState<string>();

  const [claimingId, setClaimingId] = useState<string | null>(null);
  const claimingRef = useRef(false);
  const [snippetToUnclaim, setSnippetToUnclaim] =
    useState<MentorSnippet | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadClaimStats() {
      const result = await getClaimStats(controller.signal);
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) onUnauthorized();
        return;
      }

      setClaimStats(result.stats);
    }

    void loadClaimStats();
    return () => controller.abort();
  }, [claimStatsVersion, onUnauthorized]);

  useEffect(() => {
    if (!isApprovedMentor) return;

    const controller = new AbortController();

    async function loadFilterTags() {
      setIsLoadingTags(true);
      const result = await getTags(
        { limit: TAG_FILTER_LIMIT },
        controller.signal,
      );
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        setIsLoadingTags(false);
        return;
      }

      setTags(result.tags);
      setIsLoadingTags(false);
    }

    void loadFilterTags();
    return () => controller.abort();
  }, [isApprovedMentor, onUnauthorized]);

  useEffect(() => {
    if (activeTab !== "queue" || !isApprovedMentor) return;

    const controller = new AbortController();

    async function loadQueue() {
      if (!queueQuery.silent) {
        setIsLoadingQueue(true);
        setQueueError(undefined);
      }

      const result = await getSnippetQueue(
        {
          page: queueQuery.page,
          limit: PAGE_LIMIT,
          language: queueQuery.language || undefined,
          tagId: queueQuery.tagId || undefined,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        if (!queueQuery.silent) {
          setQueueError(result.message);
          setIsLoadingQueue(false);
        }
        return;
      }

      if (
        result.snippets.length === 0 &&
        result.meta.totalPages > 0 &&
        queueQuery.page > result.meta.totalPages
      ) {
        setQueueQuery((current) => ({
          ...current,
          page: result.meta.totalPages,
          version: current.version + 1,
          silent: false,
        }));
        return;
      }

      setQueueSnippets(result.snippets);
      setQueueMeta(result.meta);
      setQueueError(undefined);
      setIsLoadingQueue(false);
    }

    void loadQueue();
    return () => controller.abort();
  }, [activeTab, isApprovedMentor, onUnauthorized, queueQuery]);

  useEffect(() => {
    if (activeTab !== "claimed") return;

    const controller = new AbortController();

    async function loadClaimed() {
      if (!claimedQuery.silent) {
        setIsLoadingClaimed(true);
        setClaimedError(undefined);
      }

      const result = await getClaimedSnippets(
        {
          page: claimedQuery.page,
          limit: PAGE_LIMIT,
          status:
            claimedQuery.status === "ALL" ? undefined : claimedQuery.status,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        if (!claimedQuery.silent) {
          setClaimedError(result.message);
          setIsLoadingClaimed(false);
        }
        return;
      }

      if (
        result.snippets.length === 0 &&
        result.meta.totalPages > 0 &&
        claimedQuery.page > result.meta.totalPages
      ) {
        setClaimedQuery((current) => ({
          ...current,
          page: result.meta.totalPages,
          version: current.version + 1,
          silent: false,
        }));
        return;
      }

      setClaimedSnippets(result.snippets);
      setClaimedMeta(result.meta);
      setClaimedError(undefined);
      setIsLoadingClaimed(false);
    }

    void loadClaimed();
    return () => controller.abort();
  }, [activeTab, claimedQuery, onUnauthorized]);

  async function handleClaimSnippet(snippet: MentorSnippet) {
    if (claimingRef.current) return;

    claimingRef.current = true;
    setClaimingId(snippet.id);

    try {
      const result = await claimSnippet(snippet.id);

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        toast.error(result.message);
        if (result.status === 404 || result.status === 409) {
          setClaimStatsVersion((version) => version + 1);
          setQueueQuery((current) => ({
            ...current,
            version: current.version + 1,
            silent: true,
          }));
        }
        return;
      }

      toast.success(result.message);
      setClaimStatsVersion((version) => version + 1);
      setClaimedQuery((current) => ({
        ...current,
        version: current.version + 1,
        silent: false,
      }));

      if (queueSnippets.length <= 1 && queueQuery.page > 1) {
        setQueueQuery((current) => ({
          ...current,
          page: Math.max(1, current.page - 1),
          version: current.version + 1,
          silent: false,
        }));
        return;
      }

      setQueueSnippets((current) =>
        current.filter((item) => item.id !== snippet.id),
      );
      setQueueMeta((current) => {
        if (!current) return current;
        const total = Math.max(0, current.total - 1);
        return {
          ...current,
          total,
          totalPages: Math.ceil(total / current.limit),
        };
      });
      setQueueQuery((current) => ({
        ...current,
        version: current.version + 1,
        silent: true,
      }));
    } finally {
      claimingRef.current = false;
      setClaimingId(null);
    }
  }

  function handleSnippetUnclaimed(unclaimed: MentorSnippet) {
    setSnippetToUnclaim(null);
    setClaimStatsVersion((version) => version + 1);
    setQueueQuery((current) => ({
      ...current,
      version: current.version + 1,
      silent: false,
    }));

    if (claimedSnippets.length <= 1 && claimedQuery.page > 1) {
      setClaimedQuery((current) => ({
        ...current,
        page: Math.max(1, current.page - 1),
        version: current.version + 1,
        silent: false,
      }));
      return;
    }

    setClaimedSnippets((current) =>
      current.filter((item) => item.id !== unclaimed.id),
    );
    setClaimedMeta((current) => {
      if (!current) return current;
      const total = Math.max(0, current.total - 1);
      return {
        ...current,
        total,
        totalPages: Math.ceil(total / current.limit),
      };
    });
    setClaimedQuery((current) => ({
      ...current,
      version: current.version + 1,
      silent: true,
    }));
  }

  const hasQueueFilters = Boolean(queueQuery.language || queueQuery.tagId);

  function clearQueueFilters() {
    setQueueQuery((current) => ({
      ...current,
      page: 1,
      language: "",
      tagId: "",
      silent: false,
    }));
  }
  const maxActiveClaims =
    claimStats?.maxActiveClaims ?? MAX_ACTIVE_MENTOR_CLAIMS;
  const isAtClaimLimit = claimStats?.remainingClaims === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col-reverse gap-3 border-b border-gh-border sm:flex-row sm:items-end sm:justify-between">
        <div
          role="tablist"
          aria-label="Mentor snippet views"
          className="-mb-px flex gap-2"
        >
          <button
            id={`${id}-tab-queue`}
            type="button"
            role="tab"
            aria-selected={activeTab === "queue"}
            aria-controls={`${id}-panel-queue`}
            onClick={() => setActiveTab("queue")}
            className={tabClassName(activeTab === "queue")}
          >
            <Icon
              src="/icons/code.svg"
              className={activeTab === "queue" ? "text-gh-fg" : "text-gh-muted"}
            />
            <span>Review queue</span>
            {isApprovedMentor && queueMeta ? (
              <span className={GH_COUNTER}>{queueMeta.total}</span>
            ) : null}
          </button>

          <button
            id={`${id}-tab-claimed`}
            type="button"
            role="tab"
            aria-selected={activeTab === "claimed"}
            aria-controls={`${id}-panel-claimed`}
            onClick={() => setActiveTab("claimed")}
            className={tabClassName(activeTab === "claimed")}
          >
            <Icon
              src="/icons/shield.svg"
              className={
                activeTab === "claimed" ? "text-gh-fg" : "text-gh-muted"
              }
            />
            <span>My claimed</span>
            {claimStats ? (
              <span className={GH_COUNTER}>{claimStats.activeClaims}</span>
            ) : null}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:pb-2.5">
          <span
            className={cn(
              GH_LABEL,
              isAtClaimLimit ? GH_TONES.attention : GH_TONES.accent,
            )}
          >
            <Icon src="/icons/clock.svg" size={14} />
            {claimStats
              ? `${claimStats.activeClaims} / ${maxActiveClaims} active reviews`
              : `Up to ${maxActiveClaims} active reviews`}
          </span>

          {claimStats ? (
            <span className={cn(GH_LABEL, GH_TONES.success)}>
              <Icon src="/icons/check.svg" size={14} />
              {claimStats.completedReviews}{" "}
              {claimStats.completedReviews === 1 ? "review" : "reviews"}{" "}
              completed
            </span>
          ) : null}
        </div>
      </div>

      {activeTab === "queue" ? (
        <div
          id={`${id}-panel-queue`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-queue`}
          className="space-y-6"
        >
          {!isApprovedMentor ? (
            <MentorApprovalNotice
              approvalStatus={approvalStatus}
              rejectionReason={rejectionReason}
            />
          ) : (
            <>
              {isAtClaimLimit ? (
                <Flash
                  tone="attention"
                  icon="/icons/alert-circle.svg"
                  role="status"
                  action={
                    <button
                      type="button"
                      onClick={() => setActiveTab("claimed")}
                      className={buttonStyles({ size: "sm" })}
                    >
                      View claimed
                    </button>
                  }
                >
                  You have {maxActiveClaims} active snippets under review.
                  Finish or release a review before claiming another.
                </Flash>
              ) : null}

              <SnippetList
                title={
                  queueMeta
                    ? `${queueMeta.total} awaiting review · oldest first`
                    : "Awaiting review · oldest first"
                }
                controls={
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    {hasQueueFilters ? (
                      <button
                        type="button"
                        onClick={clearQueueFilters}
                        className={CLEAR_FILTERS_CLASS}
                      >
                        <Icon src="/icons/close.svg" size={14} />
                        Clear filters
                      </button>
                    ) : null}
                    <FilterSelect
                      id={`${id}-language-filter`}
                      label="Language"
                      icon="/icons/code.svg"
                      value={queueQuery.language}
                      allLabel="All languages"
                      options={SNIPPET_LANGUAGES}
                      onChange={(value) =>
                        setQueueQuery((current) => ({
                          ...current,
                          page: 1,
                          language: value as SnippetLanguage | "",
                          silent: false,
                        }))
                      }
                    />
                    <FilterSelect
                      id={`${id}-tag-filter`}
                      label="Topic tag"
                      icon="/icons/document.svg"
                      value={queueQuery.tagId}
                      allLabel={
                        isLoadingTags && tags.length === 0
                          ? "Loading tags..."
                          : "All tags"
                      }
                      options={tags.map((tag) => ({
                        value: tag.id,
                        label: tag.name,
                      }))}
                      disabled={isLoadingTags && tags.length === 0}
                      onChange={(value) =>
                        setQueueQuery((current) => ({
                          ...current,
                          page: 1,
                          tagId: value,
                          silent: false,
                        }))
                      }
                    />
                  </div>
                }
              >
                {isLoadingQueue ? (
                  <SnippetRowsSkeleton label="Loading review queue" />
                ) : queueError ? (
                  <SnippetListError
                    title="Unable to load review queue"
                    message={queueError}
                    onRetry={() =>
                      setQueueQuery((current) => ({
                        ...current,
                        version: current.version + 1,
                        silent: false,
                      }))
                    }
                  />
                ) : queueSnippets.length === 0 ? (
                  <Blankslate
                    inset
                    titleId={`${id}-empty-queue-heading`}
                    icon={hasQueueFilters ? "/icons/search.svg" : "/icons/code.svg"}
                    title={
                      hasQueueFilters
                        ? "No queued snippets match these filters"
                        : "The review queue is clear"
                    }
                    description={
                      hasQueueFilters
                        ? "Try switching or clearing the language and tag filters to see more snippets awaiting review."
                        : "All submitted snippets have been picked up. Check back soon as juniors post new code for review."
                    }
                  >
                    {hasQueueFilters ? (
                      <Button variant="outline" onClick={clearQueueFilters}>
                        Clear filters
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={() =>
                          setQueueQuery((current) => ({
                            ...current,
                            version: current.version + 1,
                            silent: false,
                          }))
                        }
                      >
                        Refresh queue
                      </Button>
                    )}
                  </Blankslate>
                ) : (
                  <ul
                    aria-label="Snippets awaiting mentor review"
                    className="divide-y divide-gh-border"
                  >
                    {queueSnippets.map((snippet) => (
                      <li key={snippet.id}>
                        <MentorSnippetCard
                          snippet={snippet}
                          mode="queue"
                          onClaim={(item) => void handleClaimSnippet(item)}
                          isClaiming={claimingId === snippet.id}
                          disableActions={Boolean(claimingId) || isAtClaimLimit}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </SnippetList>

              {!isLoadingQueue &&
              !queueError &&
              queueSnippets.length > 0 &&
              queueMeta &&
              queueMeta.totalPages > 1 ? (
                <SnippetsPagination
                  label="Review queue pagination"
                  meta={queueMeta}
                  currentPage={queueQuery.page}
                  onPageChange={(page) =>
                    setQueueQuery((current) => ({
                      ...current,
                      page,
                      silent: false,
                    }))
                  }
                />
              ) : null}
            </>
          )}
        </div>
      ) : (
        <div
          id={`${id}-panel-claimed`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-claimed`}
          className="space-y-6"
        >
          <SnippetList
            title={
              <div
                role="group"
                aria-label="Filter claimed snippets by status"
                className="flex flex-wrap items-center gap-x-4 gap-y-1"
              >
                {MENTOR_CLAIMED_STATUS_FILTERS.map((filter) => {
                  const isSelected = claimedQuery.status === filter.value;

                  return (
                    <button
                      key={filter.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setClaimedQuery((current) => ({
                          ...current,
                          page: 1,
                          status: filter.value,
                          silent: false,
                        }))
                      }
                      className={cn(
                        "cursor-pointer rounded-md text-sm transition-colors outline-hidden focus-visible:ring-3 focus-visible:ring-gh-accent/30",
                        isSelected
                          ? "font-semibold text-gh-fg"
                          : "font-normal text-gh-muted hover:text-gh-fg",
                      )}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            }
            controls={
              <p className="text-xs text-gh-muted">
                {claimedMeta
                  ? `${claimedMeta.total} ${claimedMeta.total === 1 ? "snippet" : "snippets"} · most recently claimed`
                  : "Snippets assigned to you"}
              </p>
            }
          >
            {isLoadingClaimed ? (
              <SnippetRowsSkeleton label="Loading your claimed snippets" />
            ) : claimedError ? (
              <SnippetListError
                title="Unable to load claimed snippets"
                message={claimedError}
                onRetry={() =>
                  setClaimedQuery((current) => ({
                    ...current,
                    version: current.version + 1,
                    silent: false,
                  }))
                }
              />
            ) : claimedSnippets.length === 0 ? (
              <Blankslate
                inset
                titleId={`${id}-empty-claimed-heading`}
                icon="/icons/shield.svg"
                title={
                  claimedQuery.status === "COMPLETED"
                    ? "No completed reviews yet"
                    : claimedQuery.status === "UNDER_REVIEW"
                      ? "No snippets currently under review"
                      : "You haven't claimed any snippets yet"
                }
                description={
                  claimedQuery.status === "COMPLETED"
                    ? "Snippets you finish reviewing will appear here for future reference."
                    : "Browse the review queue to claim a snippet matching your expertise and help a junior developer."
                }
              >
                {isApprovedMentor && claimedQuery.status !== "COMPLETED" ? (
                  <Button onClick={() => setActiveTab("queue")}>
                    <Icon src="/icons/code.svg" />
                    Browse review queue
                  </Button>
                ) : null}
              </Blankslate>
            ) : (
              <ul
                aria-label="Your claimed snippets"
                className="divide-y divide-gh-border"
              >
                {claimedSnippets.map((snippet) => (
                  <li key={snippet.id}>
                    <MentorSnippetCard
                      snippet={snippet}
                      mode="claimed"
                      onUnclaim={setSnippetToUnclaim}
                      disableActions={Boolean(snippetToUnclaim)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </SnippetList>

          {!isLoadingClaimed &&
          !claimedError &&
          claimedSnippets.length > 0 &&
          claimedMeta &&
          claimedMeta.totalPages > 1 ? (
            <SnippetsPagination
              label="Claimed snippets pagination"
              meta={claimedMeta}
              currentPage={claimedQuery.page}
              onPageChange={(page) =>
                setClaimedQuery((current) => ({
                  ...current,
                  page,
                  silent: false,
                }))
              }
            />
          ) : null}
        </div>
      )}

      {snippetToUnclaim ? (
        <UnclaimSnippetDialog
          snippet={snippetToUnclaim}
          onClose={() => setSnippetToUnclaim(null)}
          onUnclaimed={handleSnippetUnclaimed}
        />
      ) : null}
    </div>
  );
}

function MentorApprovalNotice({
  approvalStatus,
  rejectionReason,
}: {
  approvalStatus: MentorProfile["approvalStatus"] | null;
  rejectionReason: string | null;
}) {
  const config =
    approvalStatus === "PENDING"
      ? {
          icon: "/icons/clock.svg",
          tone: "attention" as const,
          title: "Your mentor application is pending approval",
          description:
            "Once your mentor profile is approved, you will be able to browse the review queue and claim snippets from juniors.",
          ctaLabel: "View profile status",
        }
      : approvalStatus === "REJECTED"
        ? {
            icon: "/icons/alert-circle.svg",
            tone: "danger" as const,
            title: "Mentor application not approved",
            description:
              "Your mentor application was rejected, so access to the review queue is currently unavailable.",
            ctaLabel: "Open profile",
          }
        : {
            icon: "/icons/shield.svg",
            tone: "accent" as const,
            title: "Apply as a mentor to unlock the review queue",
            description:
              "Submit your mentor profile on the profile page so an administrator can verify your experience and grant queue access.",
            ctaLabel: "Complete mentor profile",
          };

  return (
    <Blankslate
      titleId="mentor-approval-heading"
      icon={config.icon}
      tone={config.tone}
      title={config.title}
      description={
        <>
          <p>{config.description}</p>
          {approvalStatus === "REJECTED" && rejectionReason ? (
            <p className="mt-4 rounded-md border border-gh-danger/40 bg-gh-danger/10 px-4 py-2.5 wrap-break-word text-gh-danger">
              {rejectionReason}
            </p>
          ) : null}
        </>
      }
    >
      <Link
        href="/dashboard/profile"
        className={buttonStyles({ variant: "primary" })}
      >
        <Icon src="/icons/user.svg" />
        {config.ctaLabel}
      </Link>
    </Blankslate>
  );
}

function SnippetListError({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <Blankslate
      inset
      role="alert"
      tone="danger"
      icon="/icons/alert-circle.svg"
      title={title}
      description={message}
    >
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </Blankslate>
  );
}

function SnippetsPagination({
  label,
  meta,
  currentPage,
  onPageChange,
}: {
  label: string;
  meta: PaginationMeta;
  currentPage: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-center gap-3"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className={buttonStyles()}
      >
        <Icon src="/icons/arrow-right.svg" className="rotate-180" />
        Previous
      </button>

      <p className="text-sm text-gh-muted">
        Page <span className="font-semibold text-gh-fg">{meta.page}</span> of{" "}
        <span className="font-semibold text-gh-fg">{meta.totalPages}</span>
      </p>

      <button
        type="button"
        disabled={meta.page >= meta.totalPages || meta.totalPages === 0}
        onClick={() => onPageChange(Math.min(meta.totalPages, currentPage + 1))}
        className={buttonStyles()}
      >
        Next
        <Icon src="/icons/arrow-right.svg" />
      </button>
    </nav>
  );
}
