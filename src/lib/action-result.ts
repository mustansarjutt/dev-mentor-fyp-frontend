export type FailureReason =
  | "invalid"
  | "unauthorized"
  | "forbidden"
  | "conflict"
  | "rate-limited"
  | "otp-locked"
  | "link-expired"
  | "network"
  | "server";

export type ActionFailure<Field extends string = never> = {
  ok: false;
  reason: FailureReason;
  message: string;
  fieldErrors?: Partial<Record<Field, string>>;
};

export type ActionResult<
  Data extends object = object,
  Field extends string = never,
> = ({ ok: true } & Data) | ActionFailure<Field>;

export const CONNECTION_FAILURE: ActionFailure = {
  ok: false,
  reason: "network",
  message: "We couldn't reach the server. Check your connection and try again.",
};
