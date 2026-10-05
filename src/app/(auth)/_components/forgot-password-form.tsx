"use client";

import Link from "next/link";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { describedBy } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/text-input";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import { EMAIL_PATTERN } from "@/lib/validation";
import {
  requestPasswordReset,
  type PasswordResetRequestResult,
} from "../actions";
import { AuthField } from "./auth-field";

// The API sends at most one email per account in this window.
const RESEND_COOLDOWN_SECONDS = 60;
const LINK_TTL_MINUTES = 15;

function validateEmail(email: string) {
  if (!email) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  return undefined;
}

type SentLink = {
  to: string;
  at: number;
  isResend: boolean;
};

function sentMessage({ to, isResend }: SentLink) {
  return isResend
    ? `If an account exists for ${to}, we've sent a new reset link. Use the link in the most recent email.`
    : `If an account exists for ${to}, we've sent a password reset link to it. The link expires in ${LINK_TTL_MINUTES} minutes.`;
}

export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [sent, setSent] = useState<SentLink>();
  const [now, setNow] = useState(Date.now);
  const error =
    (hasSubmitted ? validateEmail(email.trim()) : undefined) ?? serverError;
  const resendIn = sent
    ? Math.max(
        0,
        Math.ceil((sent.at + RESEND_COOLDOWN_SECONDS * 1000 - now) / 1000),
      )
    : 0;
  const isCoolingDown = resendIn > 0;

  useEffect(() => {
    if (!isCoolingDown) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [isCoolingDown]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const trimmed = email.trim();
    if (validateEmail(trimmed)) {
      document.getElementById("email")?.focus();
      return;
    }

    setServerError(undefined);
    setFormError(undefined);

    startTransition(async () => {
      const result: PasswordResetRequestResult = await requestPasswordReset({
        email: trimmed,
      }).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setSent(undefined);
        setServerError(result.fieldErrors?.email);
        setFormError(result.fieldErrors ? undefined : result.message);
        if (result.fieldErrors) document.getElementById("email")?.focus();
        return;
      }

      const sentAt = Date.now();
      setNow(sentAt);
      setSent({ to: trimmed, at: sentAt, isResend: sent?.to === trimmed });
    });
  }

  return (
    <FadeIn className="my-auto flex flex-col gap-8">
      <header className="flex flex-col gap-2.5">
        <h1 className="text-[34px] leading-[46.75px] font-bold tracking-tight text-ink">
          Forgot your password?
        </h1>
        <p className="text-base leading-6 text-slate-500">
          Enter your email and we&apos;ll send you a link to reset it.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <AuthField id="email" label="Email" error={error}>
          <TextInput
            id="email"
            name="email"
            type="email"
            size="xl"
            icon="/icons/mail-outline.svg"
            iconSize={20}
            placeholder="Enter your email address"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setServerError(undefined);
              setSent(undefined);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy("email", { error })}
          />
        </AuthField>

        <FormAlert tone={formError ? "error" : "info"}>
          {formError ?? (sent ? sentMessage(sent) : null)}
        </FormAlert>

        <Button
          type="submit"
          variant="strong"
          loading={isPending}
          disabled={isCoolingDown}
          className="gap-2 rounded-xl text-[15px] leading-[22.5px] font-medium tracking-wide"
        >
          {isCoolingDown ? (
            <span>
              Resend link in <span className="tabular-nums">{resendIn}s</span>
            </span>
          ) : (
            <>
              {sent ? "Resend Reset Link" : "Send Reset Link"}
              <span className="ml-0.5 flex size-4 items-center justify-center">
                <Icon
                  src="/icons/arrow-right-long-bold.svg"
                  width={13.5333}
                  height={10.8667}
                />
              </span>
            </>
          )}
        </Button>
      </form>

      <Link
        href="/login"
        className="flex w-fit items-center gap-2 pt-1 pb-[4.75px] text-[15px] leading-[22.5px] font-semibold text-[#1d5cb6] hover:underline"
      >
        <Icon src="/icons/arrow-left-long-bold.svg" />
        Back to login
      </Link>
    </FadeIn>
  );
}
