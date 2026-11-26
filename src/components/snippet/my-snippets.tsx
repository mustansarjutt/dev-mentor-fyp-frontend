"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getMySnippets } from "@/lib/api/snippets";
import type { PaginationMeta, Snippet } from "@/types/snippet";
import { DeleteSnippetDialog } from "./delete-snippet-dialog";
import { SnippetCard } from "./snippet-card";

const PAGE_LIMIT = 10;

export function MySnippets() {
  const { onUnauthorized } = useDashboard();
  const [query, setQuery] = useState({ page: 1, version: 0, silent: false });
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [snippetToDelete, setSnippetToDelete] = useState<Snippet | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSnippets() {
      if (!query.silent) {
        setIsLoading(true);
        setError(undefined);
      }

      const result = await getMySnippets(
        { page: query.page, limit: PAGE_LIMIT },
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

  function handleSnippetDeleted(deletedId: string) {
    setSnippetToDelete(null);

    if (snippets.length <= 1 && query.page > 1) {
      setQuery((current) => ({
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
    setQuery((current) => ({
      ...current,
      version: current.version + 1,
      silent: true,
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-500">
          {meta
            ? `${meta.total} ${meta.total === 1 ? "snippet" : "snippets"} posted`
            : "Your posted code snippets"}
        </p>

        <Link
          href="/dashboard/snippet/new"
          className={buttonStyles({ variant: "primary", size: "xl" })}
        >
          <Icon src="/icons/code.svg" size={18} />
          Post a snippet
        </Link>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading your snippets"
          className="space-y-4"
        >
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
            </div>
          ))}
        </div>
      ) : error ? (
        <section
          role="alert"
          className="flex flex-col items-center rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-2xs"
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Icon src="/icons/alert-circle.svg" size={24} />
          </span>
          <h2 className="mt-4 font-jakarta text-lg font-bold text-ink">
            Unable to load snippets
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">{error}</p>
          <Button
            variant="outline"
            onClick={() =>
              setQuery((current) => ({
                ...current,
                version: current.version + 1,
                silent: false,
              }))
            }
            className="mt-5 h-10.5 w-auto rounded-xl px-5 text-sm font-semibold"
          >
            Try again
          </Button>
        </section>
      ) : snippets.length === 0 ? (
        <section
          aria-labelledby="empty-snippets-heading"
          className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] sm:py-16"
        >
          <span className="flex size-16 items-center justify-center rounded-2xl bg-sky-50 text-brand-strong">
            <Icon src="/icons/code.svg" size={28} />
          </span>
          <h2
            id="empty-snippets-heading"
            className="mt-5 font-jakarta text-xl font-bold tracking-tight text-ink"
          >
            Your first snippet starts here
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Post a code snippet to get AI and mentor review feedback and keep all your submissions in one place.
          </p>
          <Link
            href="/dashboard/snippet/new"
            className={buttonStyles({
              variant: "primary",
              size: "xl",
              className: "mt-6",
            })}
          >
            <Icon src="/icons/code.svg" size={18} />
            Post a snippet
          </Link>
        </section>
      ) : (
        <>
          <section
            aria-label="Your posted snippets"
            className="space-y-4"
          >
            {snippets.map((snippet) => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                onDelete={setSnippetToDelete}
                disableDelete={Boolean(snippetToDelete)}
              />
            ))}
          </section>

          {meta && meta.totalPages > 1 ? (
            <nav
              aria-label="Snippets pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs"
            >
              <button
                type="button"
                disabled={query.page <= 1}
                onClick={() =>
                  setQuery((current) => ({
                    page: Math.max(1, current.page - 1),
                    version: current.version,
                    silent: false,
                  }))
                }
                className={buttonStyles({ variant: "outline", size: "lg" })}
              >
                Previous
              </button>

              <p className="text-sm font-medium text-slate-600">
                Page <span className="font-semibold text-ink">{meta.page}</span>{" "}
                of{" "}
                <span className="font-semibold text-ink">
                  {meta.totalPages}
                </span>
              </p>

              <button
                type="button"
                disabled={meta.page >= meta.totalPages || meta.totalPages === 0}
                onClick={() =>
                  setQuery((current) => ({
                    page: Math.min(meta.totalPages, current.page + 1),
                    version: current.version,
                    silent: false,
                  }))
                }
                className={buttonStyles({ variant: "outline", size: "lg" })}
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      )}

      {snippetToDelete ? (
        <DeleteSnippetDialog
          snippet={snippetToDelete}
          onClose={() => setSnippetToDelete(null)}
          onDeleted={handleSnippetDeleted}
        />
      ) : null}
    </div>
  );
}
