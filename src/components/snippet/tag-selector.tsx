"use client";

import { Flash } from "@/components/dashboard/dashboard-ui";
import { buttonStyles } from "@/components/ui/button";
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
    <div className="rounded-md border border-gh-border bg-gh-subtle p-3">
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
                className="h-7 w-20 animate-pulse rounded-full bg-gh-neutral/20"
              />
            ))}
          </div>
        ) : loadError ? (
          <Flash
            tone="danger"
            icon="/icons/alert-circle.svg"
            action={
              <button
                type="button"
                onClick={onRetry}
                disabled={disabled}
                className={buttonStyles({ size: "sm" })}
              >
                Retry
              </button>
            }
          >
            {loadError}
          </Flash>
        ) : tags.length === 0 ? (
          <div className="rounded-md border border-dashed border-gh-border bg-gh-canvas px-4 py-3 text-xs text-gh-muted">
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
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition outline-hidden focus-visible:ring-3 focus-visible:ring-gh-accent/30 disabled:cursor-not-allowed disabled:opacity-60",
                    isSelected
                      ? "border-gh-accent bg-gh-accent text-white hover:brightness-110"
                      : "border-gh-border bg-gh-canvas text-gh-fg hover:border-gh-accent/60 hover:text-gh-accent",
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
        <div className="mt-3 border-t border-gh-border pt-2.5">
          <div className="flex items-center justify-between text-xs text-gh-muted">
            <span>
              {selectedTags.length}{" "}
              {selectedTags.length === 1 ? "tag" : "tags"} selected
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={onClearTags}
              className="cursor-pointer font-semibold text-gh-accent hover:underline disabled:opacity-60"
            >
              Clear selection
            </button>
          </div>
          <ul aria-label="Selected tags" className="mt-2 flex flex-wrap gap-2">
            {selectedTags.map((tag) => (
              <li
                key={tag.id}
                className="inline-flex items-center gap-1 rounded-full bg-gh-accent/10 py-0.5 pr-1 pl-2.5 text-xs font-medium text-gh-accent"
              >
                {tag.name}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggleTag(tag.id)}
                  aria-label={`Remove tag ${tag.name}`}
                  className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full transition outline-hidden hover:bg-gh-accent/15 focus-visible:ring-2 focus-visible:ring-gh-accent/30 disabled:cursor-not-allowed disabled:opacity-60"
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
