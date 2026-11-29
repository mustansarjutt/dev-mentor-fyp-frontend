"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DashboardHeader,
  useDashboard,
} from "@/components/dashboard/dashboard-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import {
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import { claimSnippet, getSnippetById } from "@/lib/api/snippets";
import { cn } from "@/lib/cn";
import type {
  MentorSnippet,
  SnippetDetail,
  SnippetLanguage,
} from "@/types/snippet";
import {
  formatSnippetDate,
  SnippetParticipantBadge,
} from "./mentor-snippet-card";
import { UnclaimSnippetDialog } from "./unclaim-snippet-dialog";

export function SnippetDetailView({ snippetId }: { snippetId: string }) {
  const { user, onUnauthorized } = useDashboard();
  const isMentor = user.role === "SENIOR_MENTOR";
  const isApprovedMentor = user.mentorProfile?.approvalStatus === "APPROVED";

  const [query, setQuery] = useState({ version: 0, silent: false });
  const [snippet, setSnippet] = useState<SnippetDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{
    message: string;
    status: number | null;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const claimingRef = useRef(false);
  const [showUnclaimDialog, setShowUnclaimDialog] = useState(false);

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

  async function handleCopyCode() {
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Unable to copy code. Select and copy it manually.");
    }
  }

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
          setQuery((current) => ({
            version: current.version + 1,
            silent: true,
          }));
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
      });
      setQuery((current) => ({
        version: current.version + 1,
        silent: true,
      }));
    } finally {
      claimingRef.current = false;
      setIsClaiming(false);
    }
  }

  function handleUnclaimed(unclaimed: MentorSnippet) {
    setShowUnclaimDialog(false);
    setSnippet({
      ...unclaimed,
      assignedMentor: null,
    });
  }

  const normalizedLanguage = snippet
    ? (snippet.language.toLowerCase() as SnippetLanguage)
    : null;
  const languageLabel =
    snippet && normalizedLanguage
      ? (SNIPPET_LANGUAGE_LABELS[normalizedLanguage] ?? snippet.language)
      : "";
  const statusLabel = snippet
    ? (SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status)
    : "";
  const statusStyle = snippet
    ? (SNIPPET_STATUS_STYLES[snippet.status] ??
      "border-slate-200 bg-slate-100 text-slate-700")
    : "";
  const lineCount = snippet?.code ? snippet.code.split(/\r\n|\r|\n/).length : 0;

  const canClaim =
    Boolean(snippet) &&
    isMentor &&
    isApprovedMentor &&
    snippet?.status === "AWAITING_MENTOR" &&
    snippet.assignedMentorId === null &&
    snippet.authorId !== user.id;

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
            ? "Inspect the full code submission, review status, and claim actions."
            : "Inspect your code submission, review progress, and assigned mentor."
        }
      />

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading snippet details"
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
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
          className="flex flex-col items-center rounded-3xl border border-rose-200 bg-white px-6 py-12 text-center shadow-2xs"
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
        <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)]">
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

                {canUnclaim ? (
                  <button
                    type="button"
                    onClick={() => setShowUnclaimDialog(true)}
                    aria-haspopup="dialog"
                    className="inline-flex h-10.5 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgb(0_0_0/0.05)] transition outline-hidden enabled:hover:border-rose-200 enabled:hover:bg-rose-50 enabled:hover:text-rose-700 focus-visible:ring-4 focus-visible:ring-rose-500/20"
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
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-400">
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

          <section
            aria-label="Submitted source code"
            className="border-t border-slate-200 bg-slate-900 text-slate-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/50 px-5 py-3 sm:px-8">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-semibold text-slate-200">
                  {languageLabel}
                </span>
                <span className="text-slate-400">
                  {lineCount} {lineCount === 1 ? "line" : "lines"} ·{" "}
                  {snippet.code.length.toLocaleString()} chars
                </span>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-100 transition outline-hidden hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-sky-400/40"
              >
                <Icon
                  src={copied ? "/icons/check.svg" : "/icons/document.svg"}
                  size={13}
                />
                {copied ? "Copied" : "Copy code"}
              </button>
            </div>
            <pre className="max-h-144 overflow-auto p-5 font-mono text-xs leading-6 text-slate-100 sm:p-8 sm:text-sm">
              <code>{snippet.code}</code>
            </pre>
          </section>
        </article>
      )}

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
