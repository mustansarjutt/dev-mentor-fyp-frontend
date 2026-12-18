"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { toast } from "sonner";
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
  PRAISE: "bg-emerald-400",
  SUGGESTION: "bg-sky-400",
  WARNING: "bg-amber-400",
  ISSUE: "bg-rose-400",
};

const MARKER_LINE_STYLES: Record<CommentSeverity, string> = {
  PRAISE: "bg-emerald-500/10",
  SUGGESTION: "bg-sky-500/10",
  WARNING: "bg-amber-500/10",
  ISSUE: "bg-rose-500/10",
};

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
      className="scheme-light border-t border-slate-200 bg-slate-900 text-slate-100 dark:border-white/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/60 px-5 py-3 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-semibold text-slate-200">{languageLabel}</span>
          <span className="text-slate-400">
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1 text-xs font-semibold text-slate-950 transition outline-hidden enabled:hover:bg-sky-400 focus-visible:ring-3 focus-visible:ring-sky-400/50 disabled:cursor-not-allowed disabled:opacity-50"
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
                className="inline-flex cursor-pointer items-center rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition outline-hidden hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-sky-400/40"
              >
                Clear
              </button>
            </>
          ) : null}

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
      </div>

      {selectable ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/35 px-5 py-2 text-[11px] text-slate-400 sm:px-8">
          <span>
            Click a line number to select it, or hold{" "}
            <kbd className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
              Shift
            </kbd>{" "}
            and click another line to select a range for an inline comment.
          </span>
          {selectionLabel ? (
            <span className="font-semibold text-sky-300">
              Selected {selectionLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="max-h-144 overflow-auto py-4 font-mono text-xs leading-6 sm:text-sm">
        <div className="min-w-max">
          {lines.map((lineText, index) => {
            const lineNumber = index + 1;
            const isSelected = Boolean(
              selectedRange &&
              lineNumber >= selectedRange.startLine &&
              lineNumber <= selectedRange.endLine,
            );
            const marker = lineMarkers.get(lineNumber);

            return (
              <div
                key={lineNumber}
                className={cn(
                  "flex items-stretch transition-colors",
                  isSelected
                    ? "bg-sky-500/20"
                    : marker
                      ? MARKER_LINE_STYLES[marker.severity]
                      : "hover:bg-white/5",
                )}
              >
                {selectable ? (
                  <button
                    type="button"
                    onClick={(event) => handleLineClick(lineNumber, event)}
                    aria-pressed={isSelected}
                    aria-label={`Select line ${lineNumber} for inline comment`}
                    className={cn(
                      "sticky left-0 flex w-14 shrink-0 cursor-pointer items-center justify-end gap-1.5 border-r border-white/10 bg-slate-900/95 pr-3 pl-2 text-right tabular-nums transition select-none outline-hidden hover:bg-slate-800 hover:text-sky-300 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-inset sm:w-16",
                      isSelected
                        ? "border-r-sky-400 bg-sky-950/90 font-semibold text-sky-300"
                        : "text-slate-500",
                    )}
                  >
                    {marker ? (
                      <span
                        aria-hidden
                        title={`${marker.count} inline ${marker.count === 1 ? "comment" : "comments"}`}
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          MARKER_DOT_STYLES[marker.severity],
                        )}
                      />
                    ) : null}
                    <span>{lineNumber}</span>
                  </button>
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      "sticky left-0 flex w-14 shrink-0 items-center justify-end gap-1.5 border-r border-white/10 bg-slate-900/95 pr-3 pl-2 text-right text-slate-500 tabular-nums select-none sm:w-16",
                    )}
                  >
                    {marker ? (
                      <span
                        title={`${marker.count} inline ${marker.count === 1 ? "comment" : "comments"}`}
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          MARKER_DOT_STYLES[marker.severity],
                        )}
                      />
                    ) : null}
                    <span>{lineNumber}</span>
                  </span>
                )}

                <span className="flex-1 pr-6 pl-4 whitespace-pre text-slate-100">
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
