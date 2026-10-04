import "server-only";
import {
  CONNECTION_FAILURE,
  type ActionFailure,
  type FailureReason,
} from "@/lib/action-result";

export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];
  readonly isValidation: boolean;

  constructor(status: number, messages: string[], isValidation = false) {
    super(messages[0] ?? `API request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.messages = messages;
    this.isValidation = isValidation;
  }
}

export const SERVER_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again.";

function reasonFor(status: number): FailureReason {
  switch (status) {
    case 400:
      return "invalid";
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 409:
      return "conflict";
    case 429:
      return "rate-limited";
    default:
      return "server";
  }
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export type FieldMap<Field extends string> = Partial<
  Record<string, Field | { field: Field; message: string }>
>;

export function toActionFailure<Field extends string = never>(
  error: unknown,
  fieldMap: FieldMap<Field> = {},
): ActionFailure<Field> {
  if (!(error instanceof ApiError)) {
    console.error(error);
    return { ok: false, reason: "server", message: SERVER_ERROR_MESSAGE };
  }
  if (error.status === 0) return CONNECTION_FAILURE;
  if (error.status >= 500) {
    return { ok: false, reason: "server", message: SERVER_ERROR_MESSAGE };
  }

  const fieldErrors: Partial<Record<Field, string>> = {};
  const formMessages: string[] = [];
  for (const message of error.messages) {
    const property = error.isValidation
      ? Object.keys(fieldMap).find((key) =>
          new RegExp(`\\b${key}\\b`, "i").test(message),
        )
      : undefined;
    const target = property ? fieldMap[property] : undefined;
    if (!target) {
      formMessages.push(message);
    } else if (typeof target === "string") {
      fieldErrors[target] ??= capitalize(message);
    } else {
      fieldErrors[target.field] ??= target.message;
    }
  }

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  return {
    ok: false,
    reason: reasonFor(error.status),
    message: capitalize(formMessages[0] ?? error.message),
    ...(hasFieldErrors && { fieldErrors }),
  };
}
