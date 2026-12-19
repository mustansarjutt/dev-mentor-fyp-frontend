"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { getSnippetLines } from "@/lib/snippet";
import type {
  CodeLineMarker,
  CodeLineSelection,
  CommentSeverity,
} from "@/types/snippet";

interface SnippetCodeViewerProps {
  code: string;
  languageLabel: string;
  selectable?: boolean;
  selectedRange?: CodeLineSelection | null;
  markers?: CodeLineMarker[];
  canAddComment?: boolean;
  onSelectRange?: (range: CodeLineSelection | null) => void;
  onAddCommentForRange?: (range: CodeLineSelection) => void;
}

const SEVERITY_PRIORITY: Record<CommentSeverity, number> = {
  PRAISE: 1,
  SUGGESTION: 2,
  WARNING: 3,
  ISSUE: 4,
};

const MARKER_DOT_STYLES: Record<CommentSeverity, string> = {
  PRAISE: "bg-gh-success",
  SUGGESTION: "bg-gh-accent",
  WARNING: "bg-gh-attention",
  ISSUE: "bg-gh-danger",
};

const MARKER_LINE_STYLES: Record<CommentSeverity, string> = {
  PRAISE: "bg-gh-success/10",
  SUGGESTION: "bg-gh-accent/10",
  WARNING: "bg-gh-attention/10",
  ISSUE: "bg-gh-danger/10",
};

const GUTTER =
  "sticky left-0 flex w-14 shrink-0 items-center justify-end gap-1.5 border-r border-gh-border pr-3 pl-2 text-right tabular-nums select-none sm:w-16";

export function SnippetCodeViewer({
  code,
  languageLabel,
  selectable = false,
  selectedRange = null,
  markers = [],
  canAddComment = true,
  onSelectRange,
  onAddCommentForRange,
}: SnippetCodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const [anchorLine, setAnchorLine] = useState<number | null>(null);

  const lines = useMemo(() => getSnippetLines(code), [code]);

  const lineMarkers = useMemo(() => {
    const map = new Map<number, { severity: CommentSeverity; count: number }>();

    for (const marker of markers) {
      const start = Math.max(1, marker.startLine);
      const end = Math.min(lines.length, marker.endLine);
      if (end < start) continue;

      for (let line = start; line <= end; line += 1) {
        const current = map.get(line);
        if (!current) {
          map.set(line, { severity: marker.severity, count: 1 });
        } else {
          const nextSeverity =
            SEVERITY_PRIORITY[marker.severity] >
            SEVERITY_PRIORITY[current.severity]
              ? marker.severity
              : current.severity;
          map.set(line, { severity: nextSeverity, count: current.count + 1 });
        }
      }
    }

    return map;
  }, [lines.length, markers]);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Unable to copy code. Select and copy it manually.");
    }
  }

  function handleLineClick(
    lineNumber: number,
    event: MouseEvent<HTMLButtonElement>,
  ) {
    if (!selectable || !onSelectRange) return;

    if (event.shiftKey && anchorLine !== null) {
      const startLine = Math.min(anchorLine, lineNumber);
      const endLine = Math.max(anchorLine, lineNumber);
      onSelectRange({ startLine, endLine });
      return;
    }

    if (
      selectedRange &&
      selectedRange.startLine === lineNumber &&
      selectedRange.endLine === lineNumber
    ) {
      setAnchorLine(null);
      onSelectRange(null);
      return;
    }

    setAnchorLine(lineNumber);
    onSelectRange({ startLine: lineNumber, endLine: lineNumber });
  }

  const selectionLabel = selectedRange
    ? selectedRange.startLine === selectedRange.endLine
      ? `L${selectedRange.startLine}`
      : `L${selectedRange.startLine}–L${selectedRange.endLine}`
    : null;

  return (
    <section
      aria-label="Submitted source code"
      className="border-t border-gh-border bg-gh-canvas text-gh-fg"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-semibold text-gh-fg">{languageLabel}</span>
          <span className="text-gh-muted">
            {lines.length} {lines.length === 1 ? "line" : "lines"} ·{" "}
            {code.length.toLocaleString()} chars
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectable && selectedRange && onAddCommentForRange ? (
            <>
              <button
                type="button"
                disabled={!canAddComment}
                onClick={() => onAddCommentForRange(selectedRange)}
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                <Icon src="/icons/pencil.svg" size={12} />
                Comment on {selectionLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnchorLine(null);
                  onSelectRange?.(null);
                }}
                className={buttonStyles({ size: "sm" })}
              >
                Clear
              </button>
            </>
          ) : null}

          <button
            type="button"
            onClick={() => void handleCopyCode()}
            className={buttonStyles({ size: "sm" })}
          >
            <Icon
              src={copied ? "/icons/check.svg" : "/icons/document.svg"}
              size={13}
            />
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      </div>

      {selectable ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gh-border bg-gh-accent/5 px-4 py-2 text-xs text-gh-muted sm:px-6">
          <span>
            Click a line number to select it, or hold{" "}
            <kbd className="rounded-md border border-b-2 border-gh-border bg-gh-subtle px-1.5 py-0.5 font-mono text-[11px] text-gh-fg">
              Shift
            </kbd>{" "}
            and click another line to select a range for an inline comment.
          </span>
          {selectionLabel ? (
            <span className="font-semibold text-gh-accent">
              Selected {selectionLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="max-h-144 overflow-auto py-2 font-mono text-xs leading-6 sm:text-[13px]">
        <div className="min-w-max">
          {lines.map((lineText, index) => {
            const lineNumber = index + 1;
            const isSelected = Boolean(
              selectedRange &&
              lineNumber >= selectedRange.startLine &&
              lineNumber <= selectedRange.endLine,
            );
            const marker = lineMarkers.get(lineNumber);
            const markerDot = marker ? (
              <span
                aria-hidden
                title={`${marker.count} inline ${marker.count === 1 ? "comment" : "comments"}`}
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  MARKER_DOT_STYLES[marker.severity],
                )}
              />
            ) : null;

            return (
              <div
                key={lineNumber}
                className={cn(
                  "group flex items-stretch transition-colors",
                  isSelected
                    ? "bg-gh-accent/15"
                    : marker
                      ? MARKER_LINE_STYLES[marker.severity]
                      : "hover:bg-gh-neutral/10",
                )}
              >
                {selectable ? (
                  <button
                    type="button"
                    onClick={(event) => handleLineClick(lineNumber, event)}
                    aria-pressed={isSelected}
                    aria-label={`Select line ${lineNumber} for inline comment`}
                    className={cn(
                      GUTTER,
                      "cursor-pointer transition outline-hidden hover:text-gh-fg focus-visible:ring-2 focus-visible:ring-gh-accent focus-visible:ring-inset",
                      isSelected
                        ? "border-r-gh-accent bg-gh-canvas bg-linear-to-r from-gh-accent/20 to-gh-accent/20 font-semibold text-gh-accent"
                        : "bg-gh-canvas text-gh-muted",
                    )}
                  >
                    {markerDot}
                    <span>{lineNumber}</span>
                  </button>
                ) : (
                  <span aria-hidden className={cn(GUTTER, "bg-gh-canvas text-gh-muted")}>
                    {markerDot}
                    <span>{lineNumber}</span>
                  </span>
                )}

                <span className="flex-1 pr-6 pl-4 whitespace-pre text-gh-fg">
                  {lineText || " "}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
