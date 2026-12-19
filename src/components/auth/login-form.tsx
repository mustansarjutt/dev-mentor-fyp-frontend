"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PasswordInput, TextInput } from "@/components/ui/inputs";
import { FadeIn } from "@/components/ui/motion";
import { login } from "@/lib/api/auth";
import { AuthDivider, AuthHeading, AuthNote } from "./auth-ui";

export function LoginForm() {
  const router = useRouter();
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");
    if (typeof email !== "string" || typeof password !== "string") return;

    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await login({ email, password });
        if (!result.success) {
          toast.error(result.message);
          return;
        }

        startTransition(() => router.replace("/dashboard"));
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <FadeIn className="my-auto flex flex-col gap-8">
      <AuthHeading
        icon="/icons/user.svg"
        title="Log in to DevMentor"
        description="Welcome back! Please log in to your account."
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
          />
        </Field>

        <Field appearance="auth" id="password" label="Password">
          <PasswordInput
            appearance="auth"
            id="password"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            disabled={isSubmitting}
          />
        </Field>

        <Link
          href="/forgot-password"
          className="-mt-2 self-end text-sm font-medium text-gh-accent hover:underline"
        >
          Forgot password?
        </Link>

        <Button
          appearance="auth"
          type="submit"
          loading={isSubmitting}
          loadingContent="Logging in..."
        >
          Log in
          <Icon
            src="/icons/arrow-right.svg"
            className="transition-transform group-hover:translate-x-1"
          />
        </Button>

        <AuthDivider />

        <Button appearance="auth" variant="secondary" disabled={isSubmitting}>
          <Icon src="/icons/github.svg" size={20} />
          Continue with GitHub
        </Button>
      </form>

      <AuthNote
        text="Don't have an account?"
        href="/register"
        label="Sign up."
      />
    </FadeIn>
  );
}
