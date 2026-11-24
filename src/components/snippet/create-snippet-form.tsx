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
import { SNIPPET_LANGUAGES, SNIPPET_LIMITS } from "@/constants/snippet";
import { createSnippet, getTags } from "@/lib/api/snippets";
import {
  isValidSnippetLanguage,
  validateSnippetDraft,
} from "@/lib/validation/snippet";
import type {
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
  "min-h-24 w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-5 text-slate-800 transition outline-hidden placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15";

export function CreateSnippetForm() {
  const id = useId();
  const router = useRouter();
  const { onUnauthorized } = useDashboard();
  const [draft, setDraft] = useState<SnippetDraft>(INITIAL_DRAFT);
  const [touched, setTouched] = useState<Partial<Record<SnippetField, boolean>>>({});
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoadingTags, setIsLoadingTags] = useState(true);
  const [tagsError, setTagsError] = useState<string>();
  const [tagRetryCount, setTagRetryCount] = useState(0);
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);

  const validationErrors = validateSnippetDraft(draft);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTags() {
      setIsLoadingTags(true);
      setTagsError(undefined);
      const result = await getTags(controller.signal);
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
      setIsLoadingTags(false);
    }

    void loadTags();
    return () => controller.abort();
  }, [onUnauthorized, tagRetryCount]);

  function fieldError(field: SnippetField) {
    return touched[field] ? validationErrors[field] : undefined;
  }

  function markTouched(field: SnippetField) {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    if (firstInvalid || !draft.language || !isValidSnippetLanguage(draft.language)) {
      if (firstInvalid) {
        const element = event.currentTarget.elements.namedItem(firstInvalid);
        if (element instanceof HTMLElement) element.focus();
      }
      return;
    }

    const language = draft.language;
    const description = draft.description.trim();

    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await createSnippet({
          title: draft.title.trim(),
          language,
          code: draft.code,
          description,
          tagIds: draft.tagIds,
        });

        if (!result.success) {
          if (result.status === 401) {
            onUnauthorized();
            return;
          }
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
        setDraft(INITIAL_DRAFT);
        setTouched({});
        router.push("/dashboard/snippet");
      } finally {
        submitting.current = false;
      }
    });
  }

  const hasContent =
    Boolean(draft.title.trim()) ||
    Boolean(draft.code.trim()) ||
    Boolean(draft.description.trim()) ||
    draft.tagIds.length > 0;

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_32px_-16px_rgb(17_45_78/0.15)] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2
            id={`${id}-heading`}
            className="font-jakarta text-xl font-bold tracking-tight text-ink sm:text-2xl"
          >
            Submit a code snippet
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Paste your code, select its language, and attach tags so mentors and AI can review it effectively.
          </p>
        </div>
        <Link
          href="/dashboard/snippet"
          className={buttonStyles({ variant: "outline", size: "lg" })}
        >
          Back to snippets
        </Link>
      </div>

      <form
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
                  setDraft((current) => ({ ...current, title: event.target.value }))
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
              onChange={(code) =>
                setDraft((current) => ({ ...current, code }))
              }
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
            hint="Choose one or more admin-curated tags that best match your snippet."
            error={fieldError("tagIds")}
          >
            <TagSelector
              tags={tags}
              selectedTagIds={draft.tagIds}
              isLoading={isLoadingTags}
              loadError={tagsError}
              disabled={isSubmitting}
              onToggleTag={handleToggleTag}
              onClearTags={() =>
                setDraft((current) => ({ ...current, tagIds: [] }))
              }
              onRetry={() => setTagRetryCount((count) => count + 1)}
            />
          </Field>
        </fieldset>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            disabled={isSubmitting || !hasContent}
            onClick={handleReset}
            className="h-11 rounded-xl px-5 text-sm font-semibold sm:w-auto"
          >
            Reset form
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
            loadingContent="Publishing snippet..."
            className="h-11 gap-2 rounded-xl px-6 text-sm font-semibold sm:w-auto"
          >
            Post snippet
            <Icon src="/icons/arrow-right-long.svg" size={18} />
          </Button>
        </div>
      </form>
    </section>
  );
}
