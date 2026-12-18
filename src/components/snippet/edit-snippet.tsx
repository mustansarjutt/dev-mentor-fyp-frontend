"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DashboardHeader,
  useDashboard,
} from "@/components/dashboard/dashboard-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import { getSnippetById } from "@/lib/api/snippets";
import { canEditSnippet } from "@/lib/snippet";
import type { SnippetDetail } from "@/types/snippet";
import { SnippetForm } from "./snippet-form";

export function EditSnippet({ snippetId }: { snippetId: string }) {
  const { user, onUnauthorized } = useDashboard();
  const [snippet, setSnippet] = useState<SnippetDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{
    message: string;
    status: number | null;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSnippet() {
      setIsLoading(true);
      setError(null);

      const result = await getSnippetById(snippetId, controller.signal);
      if (controller.signal.aborted) return;

      if (!result.success) {
        if (result.status === 401) {
          onUnauthorized();
          return;
        }
        setError({ message: result.message, status: result.status });
        setIsLoading(false);
        return;
      }

      setSnippet(result.snippet);
      setIsLoading(false);
    }

    void loadSnippet();
    return () => controller.abort();
  }, [onUnauthorized, retryCount, snippetId]);

  const detailHref = `/dashboard/snippet/${snippetId}`;
  const isAuthor = snippet?.authorId === user.id;
  const isEditable = Boolean(
    snippet && isAuthor && canEditSnippet(snippet.status),
  );

  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title="Edit snippet"
        description="Update your code submission before a mentor picks it up."
      />

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading snippet"
          className="overflow-hidden rounded-3xl border border-slate-200 bg-card p-6 shadow-2xs sm:p-8"
        >
          <div className="h-7 w-1/2 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="mt-3 h-4 w-4/5 animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="h-11 animate-pulse rounded-lg bg-slate-100 sm:col-span-2" />
            <div className="h-11 animate-pulse rounded-lg bg-slate-100" />
          </div>
          <div className="mt-6 h-72 animate-pulse rounded-2xl bg-slate-200/70" />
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
              : "Unable to load snippet"}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            {error?.message ?? "This snippet could not be loaded."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {error?.status !== 404 && error?.status !== 403 ? (
              <Button
                variant="outline"
                onClick={() => setRetryCount((count) => count + 1)}
                className="h-10.5 w-auto rounded-xl px-5 text-sm font-semibold"
              >
                Try again
              </Button>
            ) : null}
            <Link
              href="/dashboard/snippet"
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              Back to snippets
            </Link>
          </div>
        </section>
      ) : !isEditable ? (
        <section
          role="status"
          className="flex flex-col items-center rounded-3xl border border-amber-200 bg-card px-6 py-12 text-center shadow-2xs"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Icon src="/icons/lock.svg" size={26} />
          </span>
          <h2 className="mt-4 font-jakarta text-xl font-bold text-ink">
            This snippet can&apos;t be edited
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            {isAuthor
              ? "A mentor has already claimed or reviewed this snippet, so it is locked for edits."
              : "Only the author of a snippet can edit it."}
          </p>
          <Link
            href={detailHref}
            className={buttonStyles({
              variant: "primary",
              size: "lg",
              className: "mt-6",
            })}
          >
            View snippet
          </Link>
        </section>
      ) : (
        <SnippetForm snippet={snippet} />
      )}
    </FadeIn>
  );
}
