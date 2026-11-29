"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/icon";
import {
  SNIPPET_LANGUAGE_LABELS,
  SNIPPET_STATUS_LABELS,
  SNIPPET_STATUS_STYLES,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import type { SnippetCardProps, SnippetLanguage } from "@/types/snippet";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatSnippetDate(isoDate: string | null | undefined): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return dateFormatter.format(parsed);
}

export function SnippetCard({
  snippet,
  onDelete,
  disableDelete = false,
}: SnippetCardProps) {
  const [copied, setCopied] = useState(false);
  const normalizedLanguage = snippet.language.toLowerCase() as SnippetLanguage;
  const languageLabel =
    SNIPPET_LANGUAGE_LABELS[normalizedLanguage] ?? snippet.language;
  const statusLabel = SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status;
  const statusStyle =
    SNIPPET_STATUS_STYLES[snippet.status] ??
    "border-slate-200 bg-slate-100 text-slate-700";
  const displayDate = formatSnippetDate(
    snippet.submittedAt ?? snippet.createdAt,
  );
  const lineCount = snippet.code
    ? snippet.code.split(/\r\n|\r|\n/).length
    : 0;

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Unable to copy code. Select and copy it manually.");
    }
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_32px_-16px_rgb(17_45_78/0.12)] transition hover:border-slate-300/90">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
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

          <div className="flex items-center gap-3">
            {displayDate ? (
              <time
                dateTime={snippet.submittedAt ?? snippet.createdAt}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500"
              >
                <Icon src="/icons/calendar.svg" size={14} />
                {displayDate}
              </time>
            ) : null}

            <Link
              href={`/dashboard/snippet/${snippet.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-semibold text-brand-strong transition outline-hidden hover:border-sky-200 hover:bg-sky-50 focus-visible:ring-3 focus-visible:ring-brand/25"
            >
              <Icon src="/icons/eye.svg" size={14} />
              <span>Details</span>
            </Link>

            <button
              type="button"
              onClick={() => onDelete(snippet)}
              disabled={disableDelete}
              aria-haspopup="dialog"
              aria-label={`Delete snippet: ${snippet.title}`}
              title="Delete snippet"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition outline-hidden enabled:hover:border-rose-200 enabled:hover:bg-rose-50 enabled:hover:text-rose-700 focus-visible:ring-3 focus-visible:ring-rose-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon src="/icons/trash.svg" size={14} />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <h2 className="mt-3.5 wrap-break-word font-jakarta text-lg font-bold tracking-tight text-ink sm:text-xl">
          <Link
            href={`/dashboard/snippet/${snippet.id}`}
            className="rounded outline-hidden transition hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            {snippet.title}
          </Link>
        </h2>

        {snippet.description ? (
          <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {snippet.description}
          </p>
        ) : null}

        {snippet.tags && snippet.tags.length > 0 ? (
          <ul
            aria-label="Snippet tags"
            className="mt-4 flex flex-wrap items-center gap-2"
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
      </div>

      <details className="group border-t border-slate-100">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-slate-50/60 px-5 py-3.5 text-sm font-semibold text-brand-strong transition outline-hidden hover:bg-sky-50/50 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-brand/25 sm:px-7 [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <Icon
              src="/icons/chevron-down-sm.svg"
              size={16}
              className="transition-transform duration-200 group-open:rotate-180"
            />
            View code
            <span className="font-normal text-slate-500">
              ({lineCount} {lineCount === 1 ? "line" : "lines"})
            </span>
          </span>
          <span className="text-xs font-medium text-slate-500">
            {snippet.code.length.toLocaleString()} chars
          </span>
        </summary>

        <div className="border-t border-slate-200 bg-slate-900 text-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/50 px-4 py-2.5 sm:px-6">
            <span className="text-xs font-semibold text-slate-300">
              {languageLabel}
            </span>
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
          <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-6 text-slate-100 sm:p-6 sm:text-sm">
            <code>{snippet.code}</code>
          </pre>
        </div>
      </details>
    </article>
  );
}
