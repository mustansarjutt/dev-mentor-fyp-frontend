import type { SnippetLanguage, SnippetStatus } from "./api-types";

export const SNIPPET_TITLE_MAX = 150;
export const SNIPPET_DESCRIPTION_MAX = 500;
export const SNIPPET_CODE_MAX = 2000;

export const SNIPPET_LANGUAGES = [
  { value: "JAVASCRIPT", label: "JavaScript" },
  { value: "TYPESCRIPT", label: "TypeScript" },
  { value: "PYTHON", label: "Python" },
  { value: "JAVA", label: "Java" },
  { value: "CPP", label: "C++" },
] as const;

export const SNIPPET_STATUS_LABELS: Record<SnippetStatus, string> = {
  DRAFT: "Draft",
  PENDING_AI: "Pending AI review",
  AWAITING_MENTOR: "Awaiting mentor",
  UNDER_REVIEW: "Under review",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

export type SnippetInput = {
  title: string;
  description: string;
  language: string;
  code: string;
};

export type SnippetField = keyof SnippetInput;
export type SnippetErrors = Partial<Record<SnippetField, string>>;

export function isSnippetLanguage(value: unknown): value is SnippetLanguage {
  return SNIPPET_LANGUAGES.some((language) => language.value === value);
}

export function snippetLanguageLabel(value: SnippetLanguage) {
  return (
    SNIPPET_LANGUAGES.find((language) => language.value === value)?.label ??
    value
  );
}

export function characterCount(value: string) {
  return Array.from(value).length;
}

export function validateSnippet(values: SnippetInput): SnippetErrors {
  const errors: SnippetErrors = {};
  if (!values.title.trim()) errors.title = "Enter a title for your snippet.";
  else if (characterCount(values.title.trim()) > SNIPPET_TITLE_MAX)
    errors.title = `Title can be up to ${SNIPPET_TITLE_MAX} characters.`;

  if (!values.description.trim())
    errors.description = "Describe what you would like reviewed.";
  else if (characterCount(values.description.trim()) > SNIPPET_DESCRIPTION_MAX)
    errors.description = `Description can be up to ${SNIPPET_DESCRIPTION_MAX} characters.`;

  if (!isSnippetLanguage(values.language))
    errors.language = "Choose a supported language.";

  if (!values.code.trim()) errors.code = "Write or paste some code.";
  else if (characterCount(values.code) > SNIPPET_CODE_MAX)
    errors.code = `Code can be up to ${SNIPPET_CODE_MAX.toLocaleString("en-US")} characters.`;
  return errors;
}

export function parseSnippetPage(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^[1-9]\d{0,5}$/.test(value)) return 1;
  const page = Number(value);
  return page <= 100_000 ? page : 1;
}
