// Server Actions return failures as values instead of throwing, so forms can
// render them without try/catch and nothing sensitive leaks to the client.

export type FailureReason =
  | "invalid"
  | "unauthorized"
  | "forbidden"
  | "conflict"
  | "rate-limited"
  | "otp-locked"
  | "network"
  | "server";

export type ActionFailure<Field extends string = never> = {
  ok: false;
  reason: FailureReason;
  /** Safe to show. Forms show it when there are no `fieldErrors`. */
  message: string;
  fieldErrors?: Partial<Record<Field, string>>;
};

export type ActionResult<
  Data extends object = object,
  Field extends string = never,
> = ({ ok: true } & Data) | ActionFailure<Field>;

/** Used when the API, or this app's server, can't be reached. */
export const CONNECTION_FAILURE: ActionFailure = {
  ok: false,
  reason: "network",
  message:
    "We couldn't reach the server. Check your connection and try again.",
};
