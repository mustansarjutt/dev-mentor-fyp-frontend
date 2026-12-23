"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  REVIEW_VERDICT_DECISIONS,
  REVIEW_VERDICT_LABELS,
  SNIPPET_LANGUAGE_COLORS,
  SNIPPET_LANGUAGE_LABELS,
} from "@/constants/snippet";
import { cn } from "@/lib/cn";
import { getSnippetLines } from "@/lib/snippet";
import type {
  AiReviewSummary,
  ReviewVerdict,
  SnippetLanguage,
  SnippetParticipant,
  SnippetTag,
} from "@/types/snippet";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatSnippetDate(
  isoDate: string | null | undefined,
): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return dateFormatter.format(parsed);
}

export function getParticipantName(
  participant: SnippetParticipant | null,
  fallback: string,
) {
  if (!participant) return fallback;
  return `${participant.firstName} ${participant.lastName}`.trim() || fallback;
}

export const AI_PILL =
  "rounded-full bg-gh-done/15 px-1.5 text-[10px] leading-4 font-semibold tracking-wide text-gh-done uppercase";

export const CLEAR_FILTERS_CLASS =
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium text-gh-muted transition outline-hidden hover:text-gh-accent focus-visible:ring-3 focus-visible:ring-gh-accent/30";

export function SnippetList({
  title,
  controls,
  children,
}: {
  title: ReactNode;
  controls?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-gh-border bg-gh-canvas">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gh-border bg-gh-subtle px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-gh-fg">
          <Icon src="/icons/git-pull-request.svg" className="text-gh-muted" />
          {title}
        </div>
        {controls}
      </div>
      {children}
    </div>
  );
}

export function SnippetRowsSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="divide-y divide-gh-border">
      {[1, 2, 3].map((item) => (
        <div key={item} className="flex gap-3 px-4 py-4">
          <span className="mt-0.5 size-4 shrink-0 animate-pulse rounded-full bg-gh-neutral/20" />
          <div className="flex-1 space-y-2">
            <span className="block h-5 w-2/5 animate-pulse rounded-md bg-gh-neutral/20" />
            <span className="block h-3.5 w-3/5 animate-pulse rounded-md bg-gh-neutral/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CodeLines({
  lines,
  start = 1,
  className,
}: {
  lines: string[];
  start?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-auto font-mono text-xs leading-5 text-gh-fg",
        className,
      )}
    >
      <div className="min-w-max py-2">
        {lines.map((line, index) => (
          <div key={index} className="flex">
            <span
              aria-hidden
              className="w-12 shrink-0 pr-3 text-right text-gh-muted select-none"
            >
              {start + index}
            </span>
            <span className="pr-4 whitespace-pre">{line || " "}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Unable to copy code. Select and copy it manually.");
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={buttonStyles({ size: "sm" })}
    >
      <Icon
        src={copied ? "/icons/check.svg" : "/icons/document.svg"}
        size={13}
      />
      {copied ? "Copied" : label}
    </button>
  );
}

export function SnippetCodePreview({
  code,
  languageLabel,
}: {
  code: string;
  languageLabel: string;
}) {
  const lines = getSnippetLines(code);

  return (
    <details className="group mt-2">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-md text-xs font-medium text-gh-muted outline-hidden hover:text-gh-accent focus-visible:ring-3 focus-visible:ring-gh-accent/30 [&::-webkit-details-marker]:hidden">
        <Icon
          src="/icons/chevron-down-sm.svg"
          size={14}
          className="-rotate-90 transition-transform group-open:rotate-0"
        />
        Preview code · {lines.length} {lines.length === 1 ? "line" : "lines"}
      </summary>
      <div className="mt-2 overflow-hidden rounded-md border border-gh-border">
        <div className="flex items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-3 py-1.5">
          <span className="text-xs font-semibold text-gh-muted">
            {languageLabel} · {code.length.toLocaleString()} chars
          </span>
          <CopyButton text={code} label="Copy code" />
        </div>
        <CodeLines lines={lines} className="max-h-80" />
      </div>
    </details>
  );
}

export function ParticipantAvatar({
  participant,
  className,
}: {
  participant: SnippetParticipant | null;
  className: string;
}) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const avatarUrl = participant?.avatarUrl;
  const initials = participant
    ? `${participant.firstName.charAt(0)}${participant.lastName.charAt(0)}`.toUpperCase()
    : "";

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-gh-border bg-gh-subtle font-semibold text-gh-muted",
        className,
      )}
    >
      {avatarUrl && avatarUrl !== failedAvatar ? (
        <Image
          src={avatarUrl}
          alt={getParticipantName(participant, "User avatar")}
          fill
          sizes="40px"
          unoptimized
          className="object-cover"
          onError={() => setFailedAvatar(avatarUrl)}
        />
      ) : (
        <span aria-hidden>{initials || "?"}</span>
      )}
    </span>
  );
}

export function SnippetParticipantBadge({
  participant,
  label,
}: {
  participant: SnippetParticipant;
  label: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <ParticipantAvatar participant={participant} className="size-10 text-xs" />
      <div className="min-w-0">
        <p className="text-xs text-gh-muted">{label}</p>
        <p className="truncate text-sm font-semibold text-gh-fg">
          {getParticipantName(participant, "Developer")}
        </p>
      </div>
    </div>
  );
}

export function LanguageLabel({ language }: { language: string }) {
  const key = language.toLowerCase() as SnippetLanguage;

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        style={{ backgroundColor: SNIPPET_LANGUAGE_COLORS[key] ?? "#818b98" }}
        className="size-3 shrink-0 rounded-full border border-gh-fg/10"
      />
      {SNIPPET_LANGUAGE_LABELS[key] ?? language}
    </span>
  );
}

export function ReviewDecision({ verdict }: { verdict: ReviewVerdict }) {
  const decision = REVIEW_VERDICT_DECISIONS[verdict];

  return (
    <span
      className={cn("inline-flex items-center gap-1 font-medium", decision.text)}
    >
      <Icon src={decision.icon} size={12} />
      {decision.label}
    </span>
  );
}

export function AiReviewBadge({
  aiReview,
}: {
  aiReview: AiReviewSummary | null;
}) {
  if (aiReview?.status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1 font-medium text-gh-attention">
        <Icon src="/icons/alert-circle.svg" size={12} />
        AI review unavailable
      </span>
    );
  }

  if (
    aiReview?.status !== "COMPLETED" ||
    !aiReview.verdict ||
    aiReview.rejectionReason
  ) {
    return null;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium",
        REVIEW_VERDICT_DECISIONS[aiReview.verdict].text,
      )}
    >
      <span className={AI_PILL}>AI</span>
      {REVIEW_VERDICT_LABELS[aiReview.verdict]}
      {aiReview.score !== null ? ` · ${aiReview.score}` : null}
    </span>
  );
}

function renderInlineMarkdown(text: string) {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part, index) => {
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="rounded-md bg-gh-neutral/15 px-1 py-0.5 font-mono text-[85%]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

/* The AI review writes bullet lists, `code` and **bold**; nothing else. */
export function MarkdownText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const blocks: { isList: boolean; lines: string[] }[] = [];
  let isNewBlock = true;

  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) {
      isNewBlock = true;
      continue;
    }
    const item = /^\s*[-*]\s+(.*)$/.exec(line);
    const isList = item !== null;
    const last = blocks.at(-1);
    if (last && last.isList === isList && !isNewBlock) {
      last.lines.push(item ? item[1] : line);
    } else {
      blocks.push({ isList, lines: [item ? item[1] : line] });
    }
    isNewBlock = false;
  }

  return (
    <div className={cn("space-y-2 wrap-break-word", className)}>
      {blocks.map((block, index) =>
        block.isList ? (
          <ul key={index} className="list-disc space-y-1 pl-5">
            {block.lines.map((line, lineIndex) => (
              <li key={lineIndex}>{renderInlineMarkdown(line)}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="whitespace-pre-wrap">
            {renderInlineMarkdown(block.lines.join("\n"))}
          </p>
        ),
      )}
    </div>
  );
}

export function SnippetTags({
  tags,
  className,
}: {
  tags?: SnippetTag[];
  className?: string;
}) {
  if (!tags?.length) return null;

  return (
    <ul
      aria-label="Snippet tags"
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {tags.map((tag) => (
        <li
          key={`${tag.id}-${tag.source ?? "USER"}`}
          className="inline-flex items-center gap-1 rounded-full bg-gh-accent/10 px-2 py-0.5 text-xs font-medium text-gh-accent"
        >
          {tag.name}
          {tag.source === "AI" ? <span className={AI_PILL}>AI</span> : null}
        </li>
      ))}
    </ul>
  );
}
