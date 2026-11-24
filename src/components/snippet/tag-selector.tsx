"use client";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { Tag } from "@/types/snippet";

interface TagSelectorProps {
  tags: Tag[];
  selectedTagIds: string[];
  isLoading: boolean;
  loadError?: string;
  disabled?: boolean;
  onToggleTag: (tagId: string) => void;
  onClearTags: () => void;
  onRetry: () => void;
}

export function TagSelector({
  tags,
  selectedTagIds,
  isLoading,
  loadError,
  disabled = false,
  onToggleTag,
  onClearTags,
  onRetry,
}: TagSelectorProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading available tags"
        className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
      >
        {[1, 2, 3, 4, 5].map((item) => (
          <span
            key={item}
            className="h-8 w-20 animate-pulse rounded-full bg-slate-200/80"
          />
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3 text-sm text-rose-700">
        <span className="flex items-center gap-2">
          <Icon src="/icons/alert-circle.svg" size={16} />
          {loadError}
        </span>
        <button
          type="button"
          onClick={onRetry}
          disabled={disabled}
          className="cursor-pointer rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 transition outline-hidden hover:bg-rose-50 focus-visible:ring-3 focus-visible:ring-rose-500/20 disabled:opacity-60"
        >
          Retry
        </button>
      </div>
    );
  }

  if (tags.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-500">
        No tags have been configured by administrators yet. You can still submit your snippet without tags.
      </div>
    );
  }

  const selectedSet = new Set(selectedTagIds);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Available tags">
        {tags.map((tag) => {
          const isSelected = selectedSet.has(tag.id);

          return (
            <button
              key={tag.id}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onToggleTag(tag.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition outline-hidden focus-visible:ring-3 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60",
                isSelected
                  ? "border-brand bg-brand text-white shadow-2xs hover:bg-brand-deep"
                  : "border-slate-200 bg-white text-slate-700 hover:border-brand-light hover:bg-sky-50/60 hover:text-brand-strong",
              )}
            >
              {isSelected ? <Icon src="/icons/check.svg" size={13} /> : null}
              {tag.name}
            </button>
          );
        })}
      </div>

      {selectedTagIds.length > 0 ? (
        <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-xs text-slate-500">
          <span>
            {selectedTagIds.length}{" "}
            {selectedTagIds.length === 1 ? "tag" : "tags"} selected
          </span>
          <button
            type="button"
            disabled={disabled}
            onClick={onClearTags}
            className="cursor-pointer font-semibold text-brand-strong hover:underline disabled:opacity-60"
          >
            Clear selection
          </button>
        </div>
      ) : null}
    </div>
  );
}
