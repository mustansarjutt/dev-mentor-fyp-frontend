import { SNIPPET_LANGUAGES, SNIPPET_LIMITS } from "@/constants/snippet";
import type {
  SnippetDraft,
  SnippetErrors,
  SnippetLanguage,
} from "@/types/snippet";

const VALID_LANGUAGES = new Set<string>(
  SNIPPET_LANGUAGES.map((item) => item.value),
);

export function isValidSnippetLanguage(
  value: string,
): value is SnippetLanguage {
  return VALID_LANGUAGES.has(value);
}

export function validateSnippetDraft(draft: SnippetDraft): SnippetErrors {
  const errors: SnippetErrors = {};
  const title = draft.title.trim();
  const code = draft.code.trim();
  const description = draft.description.trim();

  if (!title) {
    errors.title = "Enter a title for your snippet.";
  } else if (title.length > SNIPPET_LIMITS.titleMax) {
    errors.title = `Title can be up to ${SNIPPET_LIMITS.titleMax} characters.`;
  }

  if (!draft.language || !isValidSnippetLanguage(draft.language)) {
    errors.language = "Choose a programming language.";
  }

  if (!code) {
    errors.code = "Paste or enter the code you want reviewed.";
  } else if (draft.code.length > SNIPPET_LIMITS.codeMax) {
    errors.code = `Code can be up to ${SNIPPET_LIMITS.codeMax.toLocaleString()} characters.`;
  }

  if (!description) {
    errors.description = "Describe what this code does or what you want reviewed.";
  } else if (description.length > SNIPPET_LIMITS.descriptionMax) {
    errors.description = `Description can be up to ${SNIPPET_LIMITS.descriptionMax.toLocaleString()} characters.`;
  }

  if (draft.tagIds.length > SNIPPET_LIMITS.maxTags) {
    errors.tagIds = `Select up to ${SNIPPET_LIMITS.maxTags} tags.`;
  }

  return errors;
}
