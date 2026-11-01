"use server";

import { revalidatePath } from "next/cache";
import { createCodeSnippet } from "./api";
import { toActionFailure } from "./api-errors";
import type { ActionResult } from "./action-result";
import {
  isSnippetLanguage,
  validateSnippet,
  type SnippetField,
  type SnippetInput,
} from "./snippets";
import { toText } from "./validation";

export async function postSnippet(
  input: SnippetInput,
): Promise<ActionResult<{ id: string }, SnippetField>> {
  const values = {
    title: toText(input?.title).trim(),
    description: toText(input?.description).trim(),
    language: toText(input?.language),
    code: toText(input?.code),
  };
  const fieldErrors = validateSnippet(values);
  if (Object.keys(fieldErrors).length || !isSnippetLanguage(values.language)) {
    return {
      ok: false,
      reason: "invalid",
      message: "Please check your snippet and try again.",
      fieldErrors,
    };
  }

  let id: string;
  try {
    const { data } = await createCodeSnippet({
      ...values,
      language: values.language,
      tagIds: [],
    });
    id = data.id;
  } catch (error) {
    const failure = toActionFailure<SnippetField>(error, {
      title: "title",
      description: "description",
      language: "language",
      code: "code",
    });
    if (failure.reason === "unauthorized") {
      failure.message =
        "Your session has expired. Log in again to post your snippet.";
    }
    return failure;
  }

  revalidatePath("/dashboard/snippet");
  return { ok: true, id };
}
