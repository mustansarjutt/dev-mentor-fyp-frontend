"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Blankslate } from "@/components/dashboard/dashboard-ui";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  AI_REVIEW_POLL_INTERVAL_MS,
  SNIPPET_LANGUAGES,
  SNIPPET_STATUS_OPTIONS,
} from "@/constants/snippet";
import {
  getMySnippets,
  retryAiReview,
  submitSnippet,
} from "@/lib/api/snippets";
import { canRetryAiReview } from "@/lib/snippet";
import type {
  AuthorSnippet,
  PaginationMeta,
  SnippetLanguage,
  SnippetStatus,
} from "@/types/snippet";
import { DeleteSnippetDialog } from "./delete-snippet-dialog";
import { FilterSelect } from "./filter-select";
import { SnippetCard } from "./snippet-card";
import { CLEAR_FILTERS_CLASS, SnippetList, SnippetRowsSkeleton } from "./snippet-ui";

const PAGE_LIMIT = 10;

export function MySnippets() {
  const id = useId();
  const { onUnauthorized } = useDashboard();
  const [query, setQuery] = useState<{
    page: number;
    status: SnippetStatus | "";
    language: SnippetLanguage | "";
    version: number;
    silent: boolean;
  }>({ page: 1, status: "", language: "", version: 0, silent: false });
  const [snippets, setSnippets] = useState<AuthorSnippet[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [snippetToDelete, setSnippetToDelete] = useState<AuthorSnippet | null>(
    null,
  );
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSnippets() {
      if (!query.silent) {
        setIsLoading(true);
        setError(undefined);
      }

      const result = await getMySnippets(
        {
          page: query.page,
          limit: PAGE_LIMIT,
          status: query.status || undefined,
          language: query.language || undefined,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        if (!query.silent) {
          setError(result.message);
          setIsLoading(false);
        }
        return;
      }

      if (
        result.snippets.length === 0 &&
        result.meta.totalPages > 0 &&
        query.page > result.meta.totalPages
      ) {
        setQuery((current) => ({
          ...current,
          page: result.meta.totalPages,
          version: current.version + 1,
          silent: false,
        }));
        return;
      }

      setSnippets(result.snippets);
      setMeta(result.meta);
      setError(undefined);
      setIsLoading(false);
    }

    void loadSnippets();
    return () => controller.abort();
  }, [onUnauthorized, query]);

  function refreshSnippets() {
    setQuery((current) => ({
      ...current,
      version: current.version + 1,
      silent: true,
    }));
  }

  const hasPendingAiReview = snippets.some(
    (snippet) => snippet.status === "PENDING_AI",
  );

  useEffect(() => {
    if (!hasPendingAiReview) return;
    const timer = window.setTimeout(
      () =>
        setQuery((current) => ({
          ...current,
          version: current.version + 1,
          silent: true,
        })),
      AI_REVIEW_POLL_INTERVAL_MS,
    );
    return () => window.clearTimeout(timer);
  }, [hasPendingAiReview, snippets]);

  function handleSnippetDeleted(deletedId: string) {
    setSnippetToDelete(null);

    if (snippets.length <= 1 && query.page > 1) {
      setQuery((current) => ({
        ...current,
        page: Math.max(1, current.page - 1),
        version: current.version + 1,
        silent: false,
      }));
      return;
    }

    setSnippets((current) => current.filter((item) => item.id !== deletedId));
    setMeta((current) => {
      if (!current) return current;
      const total = Math.max(0, current.total - 1);
      return {
        ...current,
        total,
        totalPages: Math.ceil(total / current.limit),
      };
    });
    refreshSnippets();
  }

  function updateFilters(
    filters: Partial<Pick<typeof query, "status" | "language">>,
  ) {
    setQuery((current) => ({
      ...current,
      ...filters,
      page: 1,
      silent: false,
    }));
  }

  async function handleSendForAiReview(snippet: AuthorSnippet) {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmittingId(snippet.id);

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
        if (result.status === 404 || result.status === 409) {
          refreshSnippets();
        }
        return;
      }

      toast.success(result.message);
      setSnippets((current) =>
        current.map((item) =>
          item.id === result.snippet.id ? result.snippet : item,
        ),
      );
      refreshSnippets();
    } finally {
      submittingRef.current = false;
      setSubmittingId(null);
    }
  }

  const hasFilters = Boolean(query.status || query.language);

  const showList = !isLoading && !error && snippets.length > 0;

  return (
    <div className="space-y-6">
      <SnippetList
        title={
          meta
            ? `${meta.total} ${meta.total === 1 ? "snippet" : "snippets"} ${hasFilters ? "found" : "posted"}`
            : "Your snippets"
        }
        controls={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => updateFilters({ status: "", language: "" })}
                className={CLEAR_FILTERS_CLASS}
              >
                <Icon src="/icons/close.svg" size={14} />
                Clear filters
              </button>
            ) : null}
            <FilterSelect
              id={`${id}-status-filter`}
              label="Status"
              icon="/icons/clock.svg"
              value={query.status}
              allLabel="All statuses"
              options={SNIPPET_STATUS_OPTIONS}
              onChange={(value) =>
                updateFilters({ status: value as SnippetStatus | "" })
              }
            />
            <FilterSelect
              id={`${id}-language-filter`}
              label="Language"
              icon="/icons/code.svg"
              value={query.language}
              allLabel="All languages"
              options={SNIPPET_LANGUAGES}
              onChange={(value) =>
                updateFilters({ language: value as SnippetLanguage | "" })
              }
            />
          </div>
        }
      >
        {isLoading ? (
          <SnippetRowsSkeleton label="Loading your snippets" />
        ) : error ? (
          <Blankslate
            inset
            role="alert"
            tone="danger"
            icon="/icons/alert-circle.svg"
            title="Unable to load snippets"
            description={error}
          >
            <Button
              variant="outline"
              onClick={() =>
                setQuery((current) => ({
                  ...current,
                  version: current.version + 1,
                  silent: false,
                }))
              }
            >
              Try again
            </Button>
          </Blankslate>
        ) : snippets.length === 0 && hasFilters ? (
          <Blankslate
            inset
            titleId="empty-filtered-snippets-heading"
            icon="/icons/search.svg"
            title="No snippets match these filters"
            description="Try switching or clearing the status and language filters to see more of your snippets."
          >
            <Button
              variant="outline"
              onClick={() => updateFilters({ status: "", language: "" })}
            >
              Clear filters
            </Button>
          </Blankslate>
        ) : snippets.length === 0 ? (
          <Blankslate
            inset
            titleId="empty-snippets-heading"
            icon="/icons/code.svg"
            title="Your first snippet starts here"
            description="Post a code snippet to get AI and mentor review feedback and keep all your submissions in one place."
          >
            <Link
              href="/dashboard/snippet/new"
              className={buttonStyles({ variant: "primary" })}
            >
              <Icon src="/icons/code.svg" />
              Post a snippet
            </Link>
          </Blankslate>
        ) : (
          <ul aria-label="Your posted snippets" className="divide-y divide-gh-border">
            {snippets.map((snippet) => (
              <li key={snippet.id}>
                <SnippetCard
                  snippet={snippet}
                  onDelete={setSnippetToDelete}
                  onSubmit={(item) => void handleSendForAiReview(item)}
                  isSubmitting={submittingId === snippet.id}
                  disableActions={Boolean(snippetToDelete || submittingId)}
                />
              </li>
            ))}
          </ul>
        )}
      </SnippetList>

      {showList && meta && meta.totalPages > 1 ? (
        <nav
          aria-label="Snippets pagination"
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            disabled={query.page <= 1}
            onClick={() =>
              setQuery((current) => ({
                ...current,
                page: Math.max(1, current.page - 1),
                silent: false,
              }))
            }
            className={buttonStyles()}
          >
            <Icon src="/icons/arrow-right.svg" className="rotate-180" />
            Previous
          </button>

          <p className="text-sm text-gh-muted">
            Page <span className="font-semibold text-gh-fg">{meta.page}</span>{" "}
            of{" "}
            <span className="font-semibold text-gh-fg">{meta.totalPages}</span>
          </p>

          <button
            type="button"
            disabled={meta.page >= meta.totalPages || meta.totalPages === 0}
            onClick={() =>
              setQuery((current) => ({
                ...current,
                page: Math.min(meta.totalPages, current.page + 1),
                silent: false,
              }))
            }
            className={buttonStyles()}
          >
            Next
            <Icon src="/icons/arrow-right.svg" />
          </button>
        </nav>
      ) : null}

      {snippetToDelete ? (
        <DeleteSnippetDialog
          snippet={snippetToDelete}
          onClose={() => setSnippetToDelete(null)}
          onDeleted={handleSnippetDeleted}
          onStale={() => {
            setSnippetToDelete(null);
            refreshSnippets();
          }}
        />
      ) : null}
    </div>
  );
}
