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
import { Button, buttonStyles } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SelectInput, TextInput } from "@/components/ui/inputs";
import {
  SNIPPET_LANGUAGES,
  SNIPPET_LIMITS,
  TAG_SEARCH_DEBOUNCE_MS,
} from "@/constants/snippet";
import { createSnippet, getTags, updateSnippet } from "@/lib/api/snippets";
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

const textareaClass =
  "min-h-24 w-full resize-y rounded-lg border border-slate-200 bg-card px-3.5 py-2.5 text-sm leading-5 text-slate-800 transition outline-hidden placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15";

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
  const hasChanges =
    Object.keys(buildSnippetUpdatePayload(initialDraft, draft)).length > 0;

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
          ? await updateSnippet(
              snippet.id,
              buildSnippetUpdatePayload(initialDraft, draft),
            )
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
          toast.error(result.message);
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
        router.push("/dashboard/snippet");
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
      className="overflow-hidden rounded-3xl border border-slate-200 bg-card p-5 shadow-[0_8px_32px_-16px_rgb(17_45_78/0.15)] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2
            id={`${id}-heading`}
            className="font-jakarta text-xl font-bold tracking-tight text-ink sm:text-2xl"
          >
            {isEditing ? "Edit your code snippet" : "Submit a code snippet"}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEditing
              ? "Update the code, description, or tags. Edits are allowed until a mentor claims this snippet."
              : "Paste your code, select its language, and attach tags so mentors and AI can review it effectively."}
          </p>
        </div>
        <Link
          href={detailHref ?? "/dashboard/snippet"}
          className={buttonStyles({ variant: "outline", size: "lg" })}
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

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          {isEditing && detailHref ? (
            <>
              <Link
                href={detailHref}
                aria-disabled={isSubmitting || undefined}
                className={buttonStyles({
                  variant: "outline",
                  size: "xl",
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
                className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold sm:w-auto"
              >
                Save changes
                <Icon src="/icons/check.svg" size={16} />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                disabled={isSubmitting || !hasContent}
                onClick={handleReset}
                className="h-11 rounded-xl px-5 text-sm font-semibold sm:w-auto"
              >
                Reset form
              </Button>
              <Button
                variant="outline"
                disabled={isSubmitting && pendingAction !== "draft"}
                loading={isSubmitting && pendingAction === "draft"}
                loadingContent="Saving draft..."
                onClick={() => save(true)}
                className="h-11 gap-2 rounded-xl px-5 text-sm font-semibold sm:w-auto"
              >
                <Icon src="/icons/document.svg" size={16} />
                Save as draft
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting && pendingAction !== "save"}
                loading={isSubmitting && pendingAction === "save"}
                loadingContent="Publishing snippet..."
                className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold sm:w-auto"
              >
                Post snippet
                <Icon src="/icons/arrow-right-long.svg" size={18} />
              </Button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
