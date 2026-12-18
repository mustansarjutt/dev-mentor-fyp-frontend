"use client";

import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/inputs";
import { TAG_SEARCH_MAX_LENGTH } from "@/constants/snippet";
import { cn } from "@/lib/cn";
import type { TagSelectorProps } from "@/types/snippet";

export function TagSelector({
  id,
  tags,
  selectedTags,
  search,
  isLoading,
  loadError,
  disabled = false,
  describedBy,
  onSearchChange,
  onToggleTag,
  onClearTags,
  onRetry,
}: TagSelectorProps) {
  const selectedSet = new Set(selectedTags.map((tag) => tag.id));
  const hasSearch = Boolean(search.trim());

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5">
      <TextInput
        id={id}
        name="tagSearch"
        icon="/icons/search.svg"
        placeholder="Search tags"
        autoComplete="off"
        maxLength={TAG_SEARCH_MAX_LENGTH}
        disabled={disabled}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
        aria-describedby={describedBy}
      />

      <div className="mt-3">
        {isLoading && tags.length === 0 ? (
          <div
            role="status"
            aria-label="Loading available tags"
            className="flex flex-wrap gap-2"
          >
            {[1, 2, 3, 4, 5].map((item) => (
              <span
                key={item}
                className="h-8 w-20 animate-pulse rounded-full bg-slate-200/80"
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3 text-sm text-rose-700">
            <span className="flex items-center gap-2">
              <Icon src="/icons/alert-circle.svg" size={16} />
              {loadError}
            </span>
            <button
              type="button"
              onClick={onRetry}
              disabled={disabled}
              className="cursor-pointer rounded-lg border border-rose-200 bg-card px-3 py-1 text-xs font-semibold text-rose-700 transition outline-hidden hover:bg-rose-50 focus-visible:ring-3 focus-visible:ring-rose-500/20 disabled:opacity-60"
            >
              Retry
            </button>
          </div>
        ) : tags.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-card/60 px-4 py-3 text-xs text-slate-500">
            {hasSearch
              ? `No tags match “${search.trim()}”. Try a different search.`
              : "No tags have been configured by administrators yet. You can still submit your snippet without tags."}
          </div>
        ) : (
          <div
            role="group"
            aria-label="Available tags"
            aria-busy={isLoading || undefined}
            className={cn(
              "flex flex-wrap gap-2 transition-opacity",
              isLoading && "opacity-60",
            )}
          >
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
                      : "border-slate-200 bg-card text-slate-700 hover:border-brand-light hover:bg-sky-50/60 hover:text-brand-strong",
                  )}
                >
                  {isSelected ? <Icon src="/icons/check.svg" size={13} /> : null}
                  {tag.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedTags.length > 0 ? (
        <div className="mt-3 border-t border-slate-200/80 pt-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              {selectedTags.length}{" "}
              {selectedTags.length === 1 ? "tag" : "tags"} selected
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
          <ul aria-label="Selected tags" className="mt-2 flex flex-wrap gap-2">
            {selectedTags.map((tag) => (
              <li
                key={tag.id}
                className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-sky-50 py-1 pr-1.5 pl-3 text-xs font-semibold text-brand-strong"
              >
                {tag.name}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggleTag(tag.id)}
                  aria-label={`Remove tag ${tag.name}`}
                  className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full transition outline-hidden hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Icon src="/icons/close.svg" size={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
