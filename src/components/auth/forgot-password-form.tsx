"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/inputs";
import { FadeIn } from "@/components/ui/motion";
import { forgotPassword } from "@/lib/api/auth";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [hasSent, setHasSent] = useState(false);
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await forgotPassword({ email: trimmedEmail });
        if (result.success) {
          setHasSent(true);
          toast.success(result.message);
        } else {
          toast.error(result.message);
        }
      } finally {
        submitting.current = false;
      }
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

      <form
        method="post"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-6"
      >
        <Field appearance="auth" id="email" label="Email">
          <TextInput
            id="email"
            name="email"
            type="email"
            size="xl"
            icon="/icons/mail-outline.svg"
            iconSize={20}
            placeholder="Enter your email address"
            autoComplete="email"
            required
            disabled={isSubmitting}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setHasSent(false);
            }}
          />
        </Field>

        <Button
          type="submit"
          variant="strong"
          loading={isSubmitting}
          loadingContent="Sending reset link..."
          className="gap-2 rounded-xl text-[15px] leading-[22.5px] font-medium tracking-wide"
        >
          {hasSent ? "Resend Reset Link" : "Send Reset Link"}
          <Icon src="/icons/arrow-right-long.svg" className="ml-0.5" />
        </Button>
      </form>

      <Link
        href="/login"
        className="flex w-fit items-center gap-2 pt-1 pb-[4.75px] text-[15px] leading-[22.5px] font-semibold text-[#1d5cb6] dark:text-brand-strong hover:underline"
      >
        <Icon src="/icons/arrow-right-long.svg" className="rotate-180" />
        Back to login
      </Link>
    </FadeIn>
  );
}
