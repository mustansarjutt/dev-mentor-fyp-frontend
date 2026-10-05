"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { describedBy } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/text-input";
import { EMAIL_PATTERN } from "@/lib/validation";
import { AuthField } from "./auth-field";

function validateEmail(email: string) {
  if (!email) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  return undefined;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [sentTo, setSentTo] = useState<string>();
  const error = hasSubmitted ? validateEmail(email.trim()) : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const trimmed = email.trim();
    if (validateEmail(trimmed)) {
      document.getElementById("email")?.focus();
      return;
    }

    // Not connected to the API yet; this is where the reset link is requested.
    setSentTo(trimmed);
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
              setSentTo(undefined);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy("email", { error })}
          />
        </AuthField>

        <FormAlert tone="info">
          {sentTo
            ? `If an account exists for ${sentTo}, we've sent a password reset link to it.`
            : null}
        </FormAlert>

        <Button
          type="submit"
          variant="strong"
          className="gap-2 rounded-xl text-[15px] leading-[22.5px] font-medium tracking-wide"
        >
          Send Reset Link
          <span className="ml-0.5 flex size-4 items-center justify-center">
            <Icon
              src="/icons/arrow-right-long-bold.svg"
              width={13.5333}
              height={10.8667}
            />
          </span>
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
