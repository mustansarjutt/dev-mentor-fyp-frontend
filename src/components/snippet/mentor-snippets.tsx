"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  MAX_ACTIVE_MENTOR_CLAIMS,
  MENTOR_CLAIMED_STATUS_FILTERS,
  SNIPPET_LANGUAGES,
} from "@/constants/snippet";
import {
  claimSnippet,
  getClaimedSnippets,
  getSnippetQueue,
  getTags,
} from "@/lib/api/snippets";
import { cn } from "@/lib/cn";
import type {
  MentorClaimedSnippetStatus,
  MentorSnippet,
  PaginationMeta,
  SnippetLanguage,
  Tag,
} from "@/types/snippet";
import type { MentorProfile } from "@/types/user";
import { MentorSnippetCard } from "./mentor-snippet-card";
import { UnclaimSnippetDialog } from "./unclaim-snippet-dialog";

const PAGE_LIMIT = 10;

type MentorTab = "queue" | "claimed";
type ClaimedStatusFilter = MentorClaimedSnippetStatus | "ALL";

const filterSelectClass =
  "h-10.5 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-10 text-sm font-medium text-slate-700 transition outline-hidden hover:border-slate-300 focus:border-brand focus:ring-3 focus:ring-brand/15";

export function MentorSnippets() {
  const id = useId();
  const { user, onUnauthorized } = useDashboard();
  const approvalStatus = user.mentorProfile?.approvalStatus ?? null;
  const rejectionReason = user.mentorProfile?.rejectionReason ?? null;
  const isApprovedMentor = approvalStatus === "APPROVED";

  const [activeTab, setActiveTab] = useState<MentorTab>("queue");

  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoadingTags, setIsLoadingTags] = useState(isApprovedMentor);

  const [activeClaimCount, setActiveClaimCount] = useState<number | null>(null);
  const [activeClaimVersion, setActiveClaimVersion] = useState(0);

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
  const [claimedSnippets, setClaimedSnippets] = useState<MentorSnippet[]>([]);
  const [claimedMeta, setClaimedMeta] = useState<PaginationMeta | null>(null);
  const [isLoadingClaimed, setIsLoadingClaimed] = useState(true);
  const [claimedError, setClaimedError] = useState<string>();

  const [claimingId, setClaimingId] = useState<string | null>(null);
  const claimingRef = useRef(false);
  const [snippetToUnclaim, setSnippetToUnclaim] =
    useState<MentorSnippet | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadActiveClaimCount() {
      const result = await getClaimedSnippets(
        { status: "UNDER_REVIEW", page: 1, limit: 1 },
        controller.signal,
      );
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) onUnauthorized();
        return;
      }

      setActiveClaimCount(result.meta.total);
    }

    void loadActiveClaimCount();
    return () => controller.abort();
  }, [activeClaimVersion, onUnauthorized]);

  useEffect(() => {
    if (!isApprovedMentor) return;

    const controller = new AbortController();

    async function loadFilterTags() {
      setIsLoadingTags(true);
      const result = await getTags(controller.signal);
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
      if (claimedQuery.status === "UNDER_REVIEW") {
        setActiveClaimCount(result.meta.total);
      }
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
        if (result.status === 409) {
          setActiveClaimVersion((version) => version + 1);
          setQueueQuery((current) => ({
            ...current,
            version: current.version + 1,
            silent: true,
          }));
        }
        return;
      }

      toast.success(result.message);
      setActiveClaimCount((count) =>
        count === null ? 1 : Math.min(MAX_ACTIVE_MENTOR_CLAIMS, count + 1),
      );
      setActiveClaimVersion((version) => version + 1);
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
    setActiveClaimCount((count) =>
      count === null ? null : Math.max(0, count - 1),
    );
    setActiveClaimVersion((version) => version + 1);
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
  const isAtClaimLimit =
    activeClaimCount !== null && activeClaimCount >= MAX_ACTIVE_MENTOR_CLAIMS;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Mentor snippet views"
          className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs"
        >
          <button
            id={`${id}-tab-queue`}
            type="button"
            role="tab"
            aria-selected={activeTab === "queue"}
            aria-controls={`${id}-panel-queue`}
            onClick={() => setActiveTab("queue")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition outline-hidden focus-visible:ring-3 focus-visible:ring-brand/25",
              activeTab === "queue"
                ? "bg-brand text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-ink",
            )}
          >
            <Icon src="/icons/code.svg" size={16} />
            <span>Review queue</span>
            {isApprovedMentor && queueMeta ? (
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-xs font-bold",
                  activeTab === "queue"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600",
                )}
              >
                {queueMeta.total}
              </span>
            ) : null}
          </button>

          <button
            id={`${id}-tab-claimed`}
            type="button"
            role="tab"
            aria-selected={activeTab === "claimed"}
            aria-controls={`${id}-panel-claimed`}
            onClick={() => setActiveTab("claimed")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition outline-hidden focus-visible:ring-3 focus-visible:ring-brand/25",
              activeTab === "claimed"
                ? "bg-brand text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-ink",
            )}
          >
            <Icon src="/icons/shield.svg" size={16} />
            <span>My claimed</span>
            {activeClaimCount !== null ? (
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-xs font-bold",
                  activeTab === "claimed"
                    ? "bg-white/20 text-white"
                    : "bg-sky-50 text-brand-strong",
                )}
              >
                {activeClaimCount}
              </span>
            ) : null}
          </button>
        </div>

        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold",
            isAtClaimLimit
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-sky-200/80 bg-sky-50 text-brand-strong",
          )}
        >
          <Icon src="/icons/clock.svg" size={15} />
          <span>
            {activeClaimCount === null
              ? `Up to ${MAX_ACTIVE_MENTOR_CLAIMS} active reviews`
              : `${activeClaimCount} / ${MAX_ACTIVE_MENTOR_CLAIMS} active reviews`}
          </span>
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
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
                <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                  <div>
                    <label
                      htmlFor={`${id}-language-filter`}
                      className="mb-1.5 block text-xs font-semibold text-slate-600"
                    >
                      Language
                    </label>
                    <div className="relative">
                      <Icon
                        src="/icons/code.svg"
                        size={16}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                      />
                      <select
                        id={`${id}-language-filter`}
                        value={queueQuery.language}
                        onChange={(event) =>
                          setQueueQuery((current) => ({
                            ...current,
                            page: 1,
                            language: event.target.value as
                              | SnippetLanguage
                              | "",
                            silent: false,
                          }))
                        }
                        className={filterSelectClass}
                      >
                        <option value="">All languages</option>
                        {SNIPPET_LANGUAGES.map((lang) => (
                          <option key={lang.value} value={lang.value}>
                            {lang.label}
                          </option>
                        ))}
                      </select>
                      <Icon
                        src="/icons/chevron-down.svg"
                        size={18}
                        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`${id}-tag-filter`}
                      className="mb-1.5 block text-xs font-semibold text-slate-600"
                    >
                      Topic tag
                    </label>
                    <div className="relative">
                      <Icon
                        src="/icons/document.svg"
                        size={16}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                      />
                      <select
                        id={`${id}-tag-filter`}
                        value={queueQuery.tagId}
                        disabled={isLoadingTags && tags.length === 0}
                        onChange={(event) =>
                          setQueueQuery((current) => ({
                            ...current,
                            page: 1,
                            tagId: event.target.value,
                            silent: false,
                          }))
                        }
                        className={cn(
                          filterSelectClass,
                          "disabled:cursor-not-allowed disabled:opacity-60",
                        )}
                      >
                        <option value="">
                          {isLoadingTags && tags.length === 0
                            ? "Loading tags..."
                            : "All tags"}
                        </option>
                        {tags.map((tag) => (
                          <option key={tag.id} value={tag.id}>
                            {tag.name}
                          </option>
                        ))}
                      </select>
                      <Icon
                        src="/icons/chevron-down.svg"
                        size={18}
                        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-500"
                      />
                    </div>
                  </div>

                  {hasQueueFilters ? (
                    <button
                      type="button"
                      onClick={() =>
                        setQueueQuery((current) => ({
                          ...current,
                          page: 1,
                          language: "",
                          tagId: "",
                          silent: false,
                        }))
                      }
                      className={buttonStyles({
                        variant: "outline",
                        size: "lg",
                        className: "w-full sm:w-auto",
                      })}
                    >
                      <Icon src="/icons/close.svg" size={16} />
                      Clear filters
                    </button>
                  ) : null}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                  <p>
                    {queueMeta
                      ? `${queueMeta.total} ${queueMeta.total === 1 ? "snippet" : "snippets"} awaiting review`
                      : "Snippets awaiting mentor review"}
                  </p>
                  <p>Ordered oldest first (FIFO)</p>
                </div>
              </div>

              {isAtClaimLimit ? (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3.5 text-sm text-amber-900"
                >
                  <p className="flex items-center gap-2.5 font-medium">
                    <Icon
                      src="/icons/alert-circle.svg"
                      size={18}
                      className="shrink-0 text-amber-700"
                    />
                    You have {MAX_ACTIVE_MENTOR_CLAIMS} active snippets under
                    review. Complete or unclaim one before claiming another.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("claimed")}
                    className="cursor-pointer rounded-lg font-semibold text-amber-900 underline underline-offset-2 outline-hidden hover:text-amber-700 focus-visible:ring-3 focus-visible:ring-amber-500/30"
                  >
                    View claimed
                  </button>
                </div>
              ) : null}

              {isLoadingQueue ? (
                <SnippetListSkeleton label="Loading review queue" />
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
                <section
                  aria-labelledby={`${id}-empty-queue-heading`}
                  className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] sm:py-16"
                >
                  <span className="flex size-16 items-center justify-center rounded-2xl bg-sky-50 text-brand-strong">
                    <Icon src="/icons/code.svg" size={28} />
                  </span>
                  <h2
                    id={`${id}-empty-queue-heading`}
                    className="mt-5 font-jakarta text-xl font-bold tracking-tight text-ink"
                  >
                    {hasQueueFilters
                      ? "No queued snippets match these filters"
                      : "The review queue is clear"}
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                    {hasQueueFilters
                      ? "Try switching or clearing the language and tag filters to see more snippets awaiting review."
                      : "All submitted snippets have been picked up. Check back soon as juniors post new code for review."}
                  </p>
                  {hasQueueFilters ? (
                    <Button
                      variant="outline"
                      onClick={() =>
                        setQueueQuery((current) => ({
                          ...current,
                          page: 1,
                          language: "",
                          tagId: "",
                          silent: false,
                        }))
                      }
                      className="mt-6 h-11 w-auto rounded-xl px-5 text-sm font-semibold"
                    >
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
                      className="mt-6 h-11 w-auto rounded-xl px-5 text-sm font-semibold"
                    >
                      Refresh queue
                    </Button>
                  )}
                </section>
              ) : (
                <>
                  <section
                    aria-label="Snippets awaiting mentor review"
                    className="space-y-4"
                  >
                    {queueSnippets.map((snippet) => (
                      <MentorSnippetCard
                        key={snippet.id}
                        snippet={snippet}
                        mode="queue"
                        onClaim={(item) => void handleClaimSnippet(item)}
                        isClaiming={claimingId === snippet.id}
                        disableActions={Boolean(claimingId) || isAtClaimLimit}
                      />
                    ))}
                  </section>

                  {queueMeta && queueMeta.totalPages > 1 ? (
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
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:px-5">
            <div
              role="group"
              aria-label="Filter claimed snippets by status"
              className="flex flex-wrap items-center gap-2"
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
                      "cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition outline-hidden focus-visible:ring-3 focus-visible:ring-brand/25",
                      isSelected
                        ? "border-brand bg-sky-50 text-brand-strong"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-ink",
                    )}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-slate-500">
              {claimedMeta
                ? `${claimedMeta.total} ${claimedMeta.total === 1 ? "snippet" : "snippets"} · most recently claimed`
                : "Snippets assigned to you"}
            </p>
          </div>

          {isLoadingClaimed ? (
            <SnippetListSkeleton label="Loading your claimed snippets" />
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
            <section
              aria-labelledby={`${id}-empty-claimed-heading`}
              className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] sm:py-16"
            >
              <span className="flex size-16 items-center justify-center rounded-2xl bg-sky-50 text-brand-strong">
                <Icon src="/icons/shield.svg" size={28} />
              </span>
              <h2
                id={`${id}-empty-claimed-heading`}
                className="mt-5 font-jakarta text-xl font-bold tracking-tight text-ink"
              >
                {claimedQuery.status === "COMPLETED"
                  ? "No completed reviews yet"
                  : claimedQuery.status === "UNDER_REVIEW"
                    ? "No snippets currently under review"
                    : "You haven't claimed any snippets yet"}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {claimedQuery.status === "COMPLETED"
                  ? "Snippets you finish reviewing will appear here for future reference."
                  : "Browse the review queue to claim a snippet matching your expertise and help a junior developer."}
              </p>
              {isApprovedMentor && claimedQuery.status !== "COMPLETED" ? (
                <Button
                  variant="primary"
                  onClick={() => setActiveTab("queue")}
                  className="mt-6 h-11 w-auto gap-2 rounded-xl px-5 text-sm font-semibold"
                >
                  <Icon src="/icons/code.svg" size={18} />
                  Browse review queue
                </Button>
              ) : null}
            </section>
          ) : (
            <>
              <section aria-label="Your claimed snippets" className="space-y-4">
                {claimedSnippets.map((snippet) => (
                  <MentorSnippetCard
                    key={snippet.id}
                    snippet={snippet}
                    mode="claimed"
                    onUnclaim={setSnippetToUnclaim}
                    disableActions={Boolean(snippetToUnclaim)}
                  />
                ))}
              </section>

              {claimedMeta && claimedMeta.totalPages > 1 ? (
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
            </>
          )}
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
          iconClass: "bg-amber-50 text-amber-700",
          title: "Your mentor application is pending approval",
          description:
            "Once your mentor profile is approved, you will be able to browse the review queue and claim snippets from juniors.",
          ctaLabel: "View profile status",
        }
      : approvalStatus === "REJECTED"
        ? {
            icon: "/icons/alert-circle.svg",
            iconClass: "bg-rose-50 text-rose-600",
            title: "Mentor application not approved",
            description:
              "Your mentor application was rejected, so access to the review queue is currently unavailable.",
            ctaLabel: "Open profile",
          }
        : {
            icon: "/icons/shield.svg",
            iconClass: "bg-sky-50 text-brand-strong",
            title: "Apply as a mentor to unlock the review queue",
            description:
              "Submit your mentor profile on the profile page so an administrator can verify your experience and grant queue access.",
            ctaLabel: "Complete mentor profile",
          };

  return (
    <section
      aria-labelledby="mentor-approval-heading"
      className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] sm:py-16"
    >
      <span
        className={cn(
          "flex size-16 items-center justify-center rounded-2xl",
          config.iconClass,
        )}
      >
        <Icon src={config.icon} size={28} />
      </span>
      <h2
        id="mentor-approval-heading"
        className="mt-5 font-jakarta text-xl font-bold tracking-tight text-ink"
      >
        {config.title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {config.description}
      </p>
      {approvalStatus === "REJECTED" && rejectionReason ? (
        <p className="mt-4 max-w-md rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm wrap-break-word text-rose-700">
          {rejectionReason}
        </p>
      ) : null}
      <Link
        href="/dashboard/profile"
        className={buttonStyles({
          variant: "primary",
          size: "xl",
          className: "mt-6",
        })}
      >
        <Icon src="/icons/user.svg" size={18} />
        {config.ctaLabel}
      </Link>
    </section>
  );
}

function SnippetListSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <span className="h-6 w-24 animate-pulse rounded-lg bg-slate-200/80" />
            <span className="h-6 w-28 animate-pulse rounded-lg bg-slate-200/70" />
          </div>
          <div className="mt-4 h-6 w-2/3 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="mt-3 h-4 w-full animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2.5">
              <span className="size-8 animate-pulse rounded-xl bg-slate-200/70" />
              <span className="h-4 w-28 animate-pulse rounded-lg bg-slate-100" />
            </div>
            <div className="flex items-center gap-2">
              <span className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
              <span className="h-10 w-32 animate-pulse rounded-xl bg-slate-200/80" />
            </div>
          </div>
        </div>
      ))}
    </div>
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
    <section
      role="alert"
      className="flex flex-col items-center rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-2xs"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <Icon src="/icons/alert-circle.svg" size={24} />
      </span>
      <h2 className="mt-4 font-jakarta text-lg font-bold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{message}</p>
      <Button
        variant="outline"
        onClick={onRetry}
        className="mt-5 h-10.5 w-auto rounded-xl px-5 text-sm font-semibold"
      >
        Try again
      </Button>
    </section>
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
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className={buttonStyles({ variant: "outline", size: "lg" })}
      >
        Previous
      </button>

      <p className="text-sm font-medium text-slate-600">
        Page <span className="font-semibold text-ink">{meta.page}</span> of{" "}
        <span className="font-semibold text-ink">{meta.totalPages}</span>
      </p>

      <button
        type="button"
        disabled={meta.page >= meta.totalPages || meta.totalPages === 0}
        onClick={() => onPageChange(Math.min(meta.totalPages, currentPage + 1))}
        className={buttonStyles({ variant: "outline", size: "lg" })}
      >
        Next
      </button>
    </nav>
  );
}
