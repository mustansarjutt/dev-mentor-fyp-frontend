"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { buttonStyles } from "@/components/common/button";
import { describedBy, Field } from "@/components/field";
import { FormAlert } from "@/components/common/form-alert";
import { Icon } from "@/components/common/icon";
import { SelectInput, TextInput } from "@/components/inputs";
import { useForm } from "@/components/common/use-form";
import { CONNECTION_FAILURE, type ActionFailure } from "@/lib/action-result";
import { postSnippet } from "@/lib/snippet-actions";
import {
  characterCount,
  isSnippetLanguage,
  SNIPPET_CODE_MAX,
  SNIPPET_DESCRIPTION_MAX,
  SNIPPET_LANGUAGES,
  SNIPPET_TITLE_MAX,
  validateSnippet,
  type SnippetInput,
} from "@/lib/snippets";
import { CopyCodeButton } from "./copy-code-button";

const CodeEditor = dynamic(
  () => import("./code-editor").then((module) => module.CodeEditor),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        className="flex h-90 items-center justify-center text-sm text-slate-300"
      >
        Loading code editor…
      </div>
    ),
  },
);

const FIELDS = ["title", "description", "language", "code"] as const;
const CODE_HINT =
  "Paste or write your code. Use Enter for indentation and Tab to move to the next control.";
const CONTROL =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-hidden placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:opacity-60";

export function SnippetForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const submitting = useRef(false);
  const pendingFocus = useRef<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const form = useForm<SnippetInput>(
    { title: "", description: "", language: "JAVASCRIPT", code: "" },
    validateSnippet,
    FIELDS,
  );
  const { values, errors, formError } = form;
  const codeLength = characterCount(values.code);

  useEffect(() => {
    if (!isPending && pendingFocus.current) {
      document.getElementById(pendingFocus.current)?.focus();
      pendingFocus.current = null;
    }
  }, [isPending]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !form.validateForm()) return;
    submitting.current = true;
    form.clearErrors();
    setSessionExpired(false);
    startTransition(async () => {
      const result = await postSnippet(values).catch(
        (): ActionFailure<keyof SnippetInput> => CONNECTION_FAILURE,
      );
      if (!result.ok) {
        submitting.current = false;
        pendingFocus.current =
          FIELDS.find((field) => result.fieldErrors?.[field]) ?? null;
        setSessionExpired(result.reason === "unauthorized");
        form.showFailure(result);
        return;
      }
      router.push("/dashboard/snippet");
      router.refresh();
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isPending}
      className="flex min-w-0 flex-col gap-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-jakarta text-lg font-bold text-navy">
          Share code for review
        </h2>
        <p className="text-sm leading-6 text-slate-500">
          Add a little context so your reviewer knows where to focus.
        </p>
      </div>

      <Field
        id="title"
        label="Title"
        error={errors.title}
        hint={`Up to ${SNIPPET_TITLE_MAX} characters.`}
      >
        <TextInput
          id="title"
          name="title"
          icon="/icons/document.svg"
          placeholder="e.g. Review my binary search implementation"
          required
          disabled={isPending}
          value={values.title}
          onChange={(event) => form.setValue("title", event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={describedBy("title", {
            error: errors.title,
            hint: "title",
          })}
        />
      </Field>

      <Field
        id="description"
        label="What would you like reviewed?"
        error={errors.description}
        hint={`Up to ${SNIPPET_DESCRIPTION_MAX} characters.`}
      >
        <textarea
          id="description"
          name="description"
          rows={3}
          required
          disabled={isPending}
          value={values.description}
          onChange={(event) => form.setValue("description", event.target.value)}
          placeholder="Explain what the code does and what you need help with."
          className={`${CONTROL} resize-y`}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={describedBy("description", {
            error: errors.description,
            hint: "description",
          })}
        />
      </Field>

      <Field
        id="language"
        label="Language"
        error={errors.language}
        className="sm:max-w-xs"
      >
        <SelectInput
          id="language"
          name="language"
          icon="/icons/code.svg"
          placeholder="Select a language"
          options={SNIPPET_LANGUAGES}
          required
          disabled={isPending}
          value={values.language}
          onChange={(event) => form.setValue("language", event.target.value)}
          aria-invalid={Boolean(errors.language)}
          aria-describedby={describedBy("language", { error: errors.language })}
        />
      </Field>

      <Field
        id="code"
        label="Code"
        error={errors.code}
        hint={CODE_HINT}
        className="min-w-0"
      >
        <div className="min-w-0 overflow-hidden rounded-lg border border-slate-600 bg-[#24292e]">
          <div className="flex min-h-13 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
            <span
              className={`text-xs ${codeLength > SNIPPET_CODE_MAX ? "text-rose-300" : "text-slate-300"}`}
            >
              {codeLength.toLocaleString("en-US")} /{" "}
              {SNIPPET_CODE_MAX.toLocaleString("en-US")} characters
            </span>
            <CopyCodeButton code={values.code} />
          </div>
          <CodeEditor
            value={values.code}
            language={
              isSnippetLanguage(values.language)
                ? values.language
                : "JAVASCRIPT"
            }
            onChange={(code) => form.setValue("code", code)}
            disabled={isPending}
            error={errors.code}
            describedBy={describedBy("code", {
              error: errors.code,
              hint: CODE_HINT,
            })}
          />
        </div>
      </Field>

      <FormAlert>{formError}</FormAlert>
      {sessionExpired ? (
        <Link
          href="/login"
          className="self-start text-sm font-semibold text-brand underline"
        >
          Log in again
        </Link>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={isPending}
          className={buttonStyles({ variant: "primary" })}
        >
          {isPending ? (
            <>
              <Icon src="/icons/spinner.svg" className="animate-spin" />{" "}
              Posting…
            </>
          ) : (
            "Post snippet"
          )}
        </button>
        <Link href="/dashboard/snippet" className={buttonStyles()}>
          Back to snippets
        </Link>
      </div>
    </form>
  );
}
