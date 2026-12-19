"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DashboardHeader,
  useDashboard,
} from "@/components/dashboard/dashboard-shell";
import { Blankslate } from "@/components/dashboard/dashboard-ui";
import { Button, buttonStyles } from "@/components/ui/button";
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
          className="overflow-hidden rounded-lg border border-gh-border bg-gh-canvas p-5 sm:p-6"
        >
          <div className="h-7 w-1/2 animate-pulse rounded-md bg-gh-neutral/20" />
          <div className="mt-3 h-4 w-4/5 animate-pulse rounded-md bg-gh-neutral/10" />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="h-9 animate-pulse rounded-md bg-gh-neutral/10 sm:col-span-2" />
            <div className="h-9 animate-pulse rounded-md bg-gh-neutral/10" />
          </div>
          <div className="mt-6 h-72 animate-pulse rounded-md bg-gh-neutral/15" />
        </div>
      ) : error || !snippet ? (
        <Blankslate
          role="alert"
          tone="danger"
          icon="/icons/alert-circle.svg"
          title={
            error?.status === 404
              ? "Snippet not found"
              : "Unable to load snippet"
          }
          description={error?.message ?? "This snippet could not be loaded."}
        >
          {error?.status !== 404 && error?.status !== 403 ? (
            <Button
              variant="outline"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </Button>
          ) : null}
          <Link href="/dashboard/snippet" className={buttonStyles()}>
            Back to snippets
          </Link>
        </Blankslate>
      ) : !isEditable ? (
        <Blankslate
          role="status"
          tone="attention"
          icon="/icons/lock.svg"
          title="This snippet can't be edited"
          description={
            isAuthor
              ? "A mentor has already claimed or reviewed this snippet, so it is locked for edits."
              : "Only the author of a snippet can edit it."
          }
        >
          <Link href={detailHref} className={buttonStyles({ variant: "primary" })}>
            View snippet
          </Link>
        </Blankslate>
      ) : (
        <SnippetForm snippet={snippet} />
      )}
    </FadeIn>
  );
}
