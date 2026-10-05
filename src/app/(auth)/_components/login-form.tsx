"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { describedBy } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Icon } from "@/components/ui/icon";
import { PasswordInput } from "@/components/ui/password-input";
import { TextInput } from "@/components/ui/text-input";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import { EMAIL_PATTERN, PASSWORD_MAX_LENGTH } from "@/lib/validation";
import { submitLogin } from "../actions";
import { AuthField } from "./auth-field";

// There's no dashboard yet, so logging in goes to the home page for now.
const AFTER_LOGIN_PATH = "/";

type LoginValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type LoginErrors = Partial<Record<"email" | "password", string>>;

const FIELDS = ["email", "password"] as const;

function validate(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};
  const email = values.email.trim();

  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email))
    errors.email = "Enter a valid email address.";

  if (!values.password) errors.password = "Enter your password.";
  else if (values.password.length > PASSWORD_MAX_LENGTH)
    errors.password = `Password can be up to ${PASSWORD_MAX_LENGTH} characters.`;

  return errors;
}

function focusFirstInvalid(errors: LoginErrors) {
  const firstInvalid = FIELDS.find((field) => errors[field]);
  if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  return Boolean(firstInvalid);
}

export function LoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<LoginValues>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string>();
  const errors = { ...serverErrors, ...(hasSubmitted ? validate(values) : {}) };

  function setValue<K extends keyof LoginValues>(
    key: K,
    value: LoginValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setServerErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    if (focusFirstInvalid(validate(values))) return;

    setServerErrors({});
    setFormError(undefined);

    startTransition(async () => {
      const result = await submitLogin({
        email: values.email.trim(),
        password: values.password,
        rememberMe: values.rememberMe,
      }).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setServerErrors(result.fieldErrors ?? {});
        setFormError(result.fieldErrors ? undefined : result.message);
        focusFirstInvalid(result.fieldErrors ?? {});
        return;
      }

      startTransition(() => router.push(AFTER_LOGIN_PATH));
    });
  }

  return (
    <FadeIn className="my-auto flex flex-col gap-[31.5px]">
      <header className="flex flex-col gap-2.25">
        <h1 className="text-[38px] leading-9 font-bold tracking-tight text-ink">
          Log in
        </h1>
        <p className="text-[15px] leading-[22.5px] text-[#596780]">
          Welcome back! Please login to your account.
        </p>
      </header>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 pt-[4.5px]"
      >
        <AuthField id="email" label="Email" error={errors.email}>
          <TextInput
            id="email"
            name="email"
            type="email"
            size="lg"
            icon="/icons/mail-outline.svg"
            iconSize={20}
            placeholder="Enter your email address"
            autoComplete="email"
            value={values.email}
            onChange={(event) => setValue("email", event.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email", { error: errors.email })}
          />
        </AuthField>

        <AuthField id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            name="password"
            size="lg"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={values.password}
            onChange={(event) => setValue("password", event.target.value)}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={describedBy("password", {
              error: errors.password,
            })}
          />
        </AuthField>

        <div className="flex items-center justify-between gap-4 pt-0.5 pb-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="rememberMe"
              name="rememberMe"
              checked={values.rememberMe}
              onChange={(event) => setValue("rememberMe", event.target.checked)}
            />
            <label
              htmlFor="rememberMe"
              className="text-sm leading-5 font-medium text-ink"
            >
              Remember me
            </label>
          </div>
          <Link
            href="/forgot-password"
            className="text-sm leading-5 font-medium text-brand-strong hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <FormAlert>{formError}</FormAlert>

        <Button
          type="submit"
          variant="strong"
          loading={isPending}
          className="gap-2 rounded-xl px-4 text-base leading-6 font-medium"
        >
          Log in
          <Icon src="/icons/arrow-right-long-medium.svg" />
        </Button>

        <Button
          variant="secondary"
          className="gap-2.5 rounded-xl px-4.25 text-base leading-6 font-medium"
        >
          <Icon src="/icons/github.svg" size={20} />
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
