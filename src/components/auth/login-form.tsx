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
    <FadeIn className="my-auto flex flex-col gap-[31.5px]">
      <header className="flex flex-col gap-2.25">
        <h1 className="text-[38px] leading-9 font-bold tracking-tight text-ink">
          Log in
        </h1>
        <p className="text-[15px] leading-[22.5px] text-[#596780] dark:text-slate-500">
          Welcome back! Please login to your account.
        </p>
      </header>

      <form
        method="post"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-5 pt-[4.5px]"
      >
        <Field appearance="auth" id="email" label="Email">
          <TextInput
            id="email"
            name="email"
            type="email"
            size="lg"
            icon="/icons/mail-outline.svg"
            iconSize={20}
            placeholder="Enter your email address"
            autoComplete="email"
            required
            disabled={isSubmitting}
          />
        </Field>

        <Field appearance="auth" id="password" label="Password">
          <PasswordInput
            id="password"
            name="password"
            size="lg"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            disabled={isSubmitting}
          />
        </Field>

        <div className="flex justify-end pt-0.5 pb-3">
          <Link
            href="/forgot-password"
            className="text-sm leading-5 font-medium text-brand-strong hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="strong"
          loading={isSubmitting}
          loadingContent="Logging in..."
          className="gap-2 rounded-xl px-4 text-base leading-6 font-medium"
        >
          Log in
          <Icon src="/icons/arrow-right-long.svg" />
        </Button>

        <Button
          variant="secondary"
          disabled={isSubmitting}
          className="gap-2.5 rounded-xl px-4.25 text-base leading-6 font-medium"
        >
          <Icon src="/icons/github.svg" size={20} className="text-slate-900" />
          Continue with GitHub
        </Button>
      </form>

      <p className="text-center text-sm leading-5 text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-brand-strong hover:underline"
        >
          Sign up.
        </Link>
      </p>
    </FadeIn>
  );
}
