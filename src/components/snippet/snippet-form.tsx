"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { GH_CONTROL, SelectInput, TextInput } from "@/components/ui/inputs";
import {
  SNIPPET_LANGUAGES,
  SNIPPET_LIMITS,
  TAG_SEARCH_DEBOUNCE_MS,
} from "@/constants/snippet";
import { createSnippet, getTags, updateSnippet } from "@/lib/api/snippets";
import { editStartsAiReview } from "@/lib/snippet";
import {
  buildSnippetUpdatePayload,
  isValidSnippetLanguage,
  snippetToDraft,
  validateSnippetDraft,
} from "@/lib/validation/snippet";
import type {
  SnippetDetail,
  SnippetDraft,
  SnippetField,
  Tag,
} from "@/types/snippet";
import { CodeEditor } from "./code-editor";
import { TagSelector } from "./tag-selector";

const INITIAL_DRAFT: SnippetDraft = {
  title: "",
  language: "javascript",
  code: "",
  description: "",
  tagIds: [],
};

const textareaClass = `${GH_CONTROL} min-h-24 resize-y px-3 py-2 leading-5`;

export function SnippetForm({ snippet }: { snippet?: SnippetDetail }) {
  const id = useId();
  const router = useRouter();
  const { onUnauthorized } = useDashboard();
  const formRef = useRef<HTMLFormElement>(null);
  const [initialDraft] = useState<SnippetDraft>(() =>
    snippet ? snippetToDraft(snippet) : INITIAL_DRAFT,
  );
  const [draft, setDraft] = useState<SnippetDraft>(initialDraft);
  const [touched, setTouched] = useState<
    Partial<Record<SnippetField, boolean>>
  >({});
  const [tagSearch, setTagSearch] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [knownTags, setKnownTags] = useState<Record<string, Tag>>(() =>
    Object.fromEntries(
      (snippet?.tags ?? []).map((tag) => [
        tag.id,
        { id: tag.id, name: tag.name },
      ]),
    ),
  );
  const [isLoadingTags, setIsLoadingTags] = useState(true);
  const [tagsError, setTagsError] = useState<string>();
  const [tagRetryCount, setTagRetryCount] = useState(0);
  const [isSubmitting, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"save" | "draft">("save");
  const submitting = useRef(false);

  const isEditing = Boolean(snippet);
  const detailHref = snippet ? `/dashboard/snippet/${snippet.id}` : null;
  const validationErrors = validateSnippetDraft(draft);
  const tagQuery = tagSearch.trim();
  const selectedTags = draft.tagIds
    .map((tagId) => knownTags[tagId])
    .filter((tag): tag is Tag => Boolean(tag));
  const changes = buildSnippetUpdatePayload(initialDraft, draft);
  const hasChanges = Object.keys(changes).length > 0;
  const startsAiReview = Boolean(
    snippet && editStartsAiReview(snippet.status, changes),
  );

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(
      async () => {
        setIsLoadingTags(true);
        setTagsError(undefined);
        const result = await getTags(
          { search: tagQuery || undefined },
          controller.signal,
        );
        if (controller.signal.aborted) return;

        if (!result.success) {
          if (result.status === 401) {
            onUnauthorized();
            return;
          }
          setTagsError(result.message);
          setIsLoadingTags(false);
          return;
        }

        setTags(result.tags);
        setKnownTags((current) => ({
          ...current,
          ...Object.fromEntries(result.tags.map((tag) => [tag.id, tag])),
        }));
        setIsLoadingTags(false);
      },
      tagQuery ? TAG_SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [onUnauthorized, tagQuery, tagRetryCount]);

  function fieldError(field: SnippetField) {
    return touched[field] ? validationErrors[field] : undefined;
  }

  function markTouched(field: SnippetField) {
    setTouched((current) =>
      current[field] ? current : { ...current, [field]: true },
    );
  }

  function describedBy(field: SnippetField, hasHint = false) {
    const fieldId = `${id}-${field}`;
    const error = fieldError(field);
    const ids = [hasHint && `${fieldId}-hint`, error && `${fieldId}-error`]
      .filter(Boolean)
      .join(" ");
    return ids || undefined;
  }

  function handleLanguageChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextValue = event.target.value;
    if (nextValue === "" || isValidSnippetLanguage(nextValue)) {
      setDraft((current) => ({ ...current, language: nextValue }));
    }
  }

  function handleToggleTag(tagId: string) {
    markTouched("tagIds");
    setDraft((current) => {
      const exists = current.tagIds.includes(tagId);
      return {
        ...current,
        tagIds: exists
          ? current.tagIds.filter((item) => item !== tagId)
          : [...current.tagIds, tagId],
      };
    });
  }

  function handleReset() {
    if (submitting.current || isSubmitting) return;
    setDraft(INITIAL_DRAFT);
    setTouched({});
  }

  function save(asDraft: boolean) {
    if (submitting.current || isSubmitting) return;

    setTouched({
      title: true,
      language: true,
      code: true,
      description: true,
      tagIds: true,
    });

    const firstInvalid = Object.keys(validationErrors)[0] as
      | SnippetField
      | undefined;
    if (
      firstInvalid ||
      !draft.language ||
      !isValidSnippetLanguage(draft.language)
    ) {
      if (firstInvalid) {
        const element = formRef.current?.elements.namedItem(firstInvalid);
        if (element instanceof HTMLElement) element.focus();
      }
      return;
    }

    const language = draft.language;

    submitting.current = true;
    setPendingAction(asDraft ? "draft" : "save");
    startTransition(async () => {
      try {
        const result = snippet
          ? await updateSnippet(snippet.id, changes)
          : await createSnippet({
              title: draft.title.trim(),
              language,
              code: draft.code,
              description: draft.description.trim(),
              tagIds: draft.tagIds,
              ...(asDraft ? { saveAsDraft: true } : {}),
            });

        if (!result.success) {
          if (result.status === 401) {
            onUnauthorized();
            return;
          }
          toast.error(
            result.message,
            result.status === 429
              ? {
                  description: snippet
                    ? "Title and tag changes can still be saved on their own."
                    : "Save it as a draft for now. Drafts don't count toward the limit.",
                }
              : undefined,
          );
          if (detailHref && (result.status === 404 || result.status === 409)) {
            router.push(detailHref);
          }
          return;
        }

        toast.success(result.message);
        if (detailHref) {
          router.push(detailHref);
          return;
        }
        setDraft(INITIAL_DRAFT);
        setTouched({});
        router.push(
          !asDraft && result.snippet?.id
            ? `/dashboard/snippet/${result.snippet.id}`
            : "/dashboard/snippet",
        );
      } finally {
        submitting.current = false;
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(false);
  }

  const hasContent =
    Boolean(draft.title.trim()) ||
    Boolean(draft.code.trim()) ||
    Boolean(draft.description.trim()) ||
    draft.tagIds.length > 0;

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="overflow-hidden rounded-lg border border-gh-border bg-gh-canvas p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gh-border pb-5">
        <div>
          <h2 id={`${id}-heading`} className="text-xl font-semibold text-gh-fg">
            {isEditing ? "Edit your code snippet" : "Submit a code snippet"}
          </h2>
          <p className="mt-1 text-sm text-gh-muted">
            {isEditing
              ? "Update the code, description, or tags. Edits are allowed until a mentor claims this snippet."
              : "Paste your code, select its language, and attach tags so mentors and AI can review it effectively."}
          </p>
        </div>
        <Link
          href={detailHref ?? "/dashboard/snippet"}
          className={buttonStyles()}
        >
          {isEditing ? "Back to snippet" : "Back to snippets"}
        </Link>
      </div>

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="mt-6 space-y-6"
      >
        <fieldset disabled={isSubmitting} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field
              id={`${id}-title`}
              label="Snippet title"
              labelSize="md"
              error={fieldError("title")}
              className="sm:col-span-2"
            >
              <TextInput
                id={`${id}-title`}
                name="title"
                icon="/icons/document.svg"
                placeholder="e.g. JWT refresh token interceptor in TypeScript"
                maxLength={SNIPPET_LIMITS.titleMax}
                required
                value={draft.title}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                onBlur={() => markTouched("title")}
                aria-invalid={fieldError("title") ? true : undefined}
                aria-describedby={describedBy("title")}
              />
            </Field>

            <Field
              id={`${id}-language`}
              label="Language"
              labelSize="md"
              error={fieldError("language")}
            >
              <SelectInput
                id={`${id}-language`}
                name="language"
                icon="/icons/code.svg"
                placeholder="Select language"
                options={SNIPPET_LANGUAGES}
                required
                value={draft.language}
                onChange={handleLanguageChange}
                onBlur={() => markTouched("language")}
                aria-invalid={fieldError("language") ? true : undefined}
                aria-describedby={describedBy("language")}
              />
            </Field>
          </div>

          <Field
            id={`${id}-code`}
            label="Code"
            labelSize="md"
            hint="Syntax highlighting adapts automatically to your chosen language."
            error={fieldError("code")}
          >
            <CodeEditor
              id={`${id}-code`}
              value={draft.code}
              language={draft.language}
              disabled={isSubmitting}
              invalid={Boolean(fieldError("code"))}
              describedBy={describedBy("code", true)}
              onChange={(code) => setDraft((current) => ({ ...current, code }))}
              onBlur={() => markTouched("code")}
            />
          </Field>

          <Field
            id={`${id}-description`}
            label="Description"
            labelSize="md"
            hint={`Explain what this code does or what feedback you're looking for (${draft.description.length}/${SNIPPET_LIMITS.descriptionMax}).`}
            error={fieldError("description")}
          >
            <textarea
              id={`${id}-description`}
              name="description"
              rows={4}
              maxLength={SNIPPET_LIMITS.descriptionMax}
              placeholder="Describe the context, edge cases, or specific areas where you want feedback..."
              value={draft.description}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              onBlur={() => markTouched("description")}
              aria-invalid={fieldError("description") ? true : undefined}
              aria-describedby={describedBy("description", true)}
              className={textareaClass}
            />
          </Field>

          <Field
            id={`${id}-tagIds`}
            label="Tags"
            labelSize="md"
            hint={`Search and choose up to ${SNIPPET_LIMITS.maxTags} admin-curated tags that best match your snippet.`}
            error={fieldError("tagIds")}
          >
            <TagSelector
              id={`${id}-tagIds`}
              tags={tags}
              selectedTags={selectedTags}
              search={tagSearch}
              isLoading={isLoadingTags}
              loadError={tagsError}
              disabled={isSubmitting}
              describedBy={describedBy("tagIds", true)}
              onSearchChange={setTagSearch}
              onToggleTag={handleToggleTag}
              onClearTags={() =>
                setDraft((current) => ({ ...current, tagIds: [] }))
              }
              onRetry={() => setTagRetryCount((count) => count + 1)}
            />
          </Field>
        </fieldset>

        {startsAiReview ? (
          <Flash tone="attention" icon="/icons/alert-circle.svg" role="status">
            Saving will run a new AI review. Changing the code, language or
            description sends this snippet back for AI review, which counts
            toward your daily limit.
          </Flash>
        ) : snippet?.status === "REJECTED" ? (
          <Flash tone="accent" icon="/icons/alert-circle.svg">
            Saving doesn&apos;t resubmit this snippet. Once it&apos;s fixed, use
            Resubmit on the snippet page.
          </Flash>
        ) : null}

        <div className="flex flex-col-reverse gap-2 border-t border-gh-border pt-5 sm:flex-row sm:justify-end">
          {isEditing && detailHref ? (
            <>
              <Link
                href={detailHref}
                aria-disabled={isSubmitting || undefined}
                className={buttonStyles({
                  className: isSubmitting
                    ? "pointer-events-none opacity-60"
                    : undefined,
                })}
              >
                Cancel
              </Link>
              <Button
                type="submit"
                disabled={!hasChanges}
                loading={isSubmitting}
                loadingContent="Saving changes..."
              >
                Save changes
                <Icon src="/icons/check.svg" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                disabled={isSubmitting || !hasContent}
                onClick={handleReset}
              >
                Reset form
              </Button>
              <Button
                variant="outline"
                disabled={isSubmitting && pendingAction !== "draft"}
                loading={isSubmitting && pendingAction === "draft"}
                loadingContent="Saving draft..."
                onClick={() => save(true)}
              >
                <Icon src="/icons/document.svg" />
                Save as draft
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting && pendingAction !== "save"}
                loading={isSubmitting && pendingAction === "save"}
                loadingContent="Publishing snippet..."
              >
                Post snippet
                <Icon src="/icons/arrow-right-long.svg" />
              </Button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
