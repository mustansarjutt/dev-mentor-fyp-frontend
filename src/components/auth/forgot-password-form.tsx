"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/inputs";
import { FadeIn } from "@/components/ui/motion";
import { forgotPassword } from "@/lib/api/auth";
import { AuthHeading, AuthNote } from "./auth-ui";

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
      <AuthHeading
        icon="/icons/mail-outline.svg"
        title="Forgot your password?"
        description="Enter your email and we'll send you a link to reset it."
      />

      <form
        method="post"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-5"
      >
        <Field appearance="auth" id="email" label="Email">
          <TextInput
            appearance="auth"
            id="email"
            name="email"
            type="email"
            icon="/icons/mail-outline.svg"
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
          appearance="auth"
          type="submit"
          loading={isSubmitting}
          loadingContent="Sending reset link..."
        >
          {hasSent ? "Resend reset link" : "Send reset link"}
          <Icon
            src="/icons/arrow-right.svg"
            className="transition-transform group-hover:translate-x-1"
          />
        </Button>
      </form>

      <AuthNote
        text="Remember your password?"
        href="/login"
        label="Back to login."
      />
    </FadeIn>
  );
}
