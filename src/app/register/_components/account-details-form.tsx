"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { describedBy, Field, FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PasswordInput } from "@/components/ui/password-input";
import { TextInput } from "@/components/ui/text-input";
import {
  STEP_PATHS,
  updateRegistration,
  useRegistrationGuard,
} from "@/lib/registration-flow";
import { PASSWORD_RULES, PasswordRequirements } from "./password-requirements";
import { RegistrationStepper } from "./registration-stepper";

type AccountValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

type AccountErrors = Partial<Record<keyof AccountValues, string>>;

const FIELDS = [
  "fullName",
  "email",
  "password",
  "confirmPassword",
  "acceptedTerms",
] as const satisfies ReadonlyArray<keyof AccountValues>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: AccountValues): AccountErrors {
  const errors: AccountErrors = {};

  if (!values.fullName.trim()) errors.fullName = "Enter your full name";

  if (!values.email.trim()) errors.email = "Enter your email address";
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = "Enter a valid email address";

  if (!values.password) errors.password = "Create a password";
  else if (!PASSWORD_RULES.every((rule) => rule.test(values.password)))
    errors.password = "Password doesn't meet all the requirements";

  if (!values.confirmPassword) errors.confirmPassword = "Confirm your password";
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = "Passwords don't match";

  if (!values.acceptedTerms)
    errors.acceptedTerms =
      "Please accept the Terms & Privacy Policy to continue";

  return errors;
}

export function AccountDetailsForm() {
  const registration = useRegistrationGuard("account");
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [values, setValues] = useState<AccountValues>(() => ({
    fullName: registration.fullName,
    email: registration.email,
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  }));
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const errors = hasSubmitted ? validate(values) : {};

  function setValue<K extends keyof AccountValues>(
    key: K,
    value: AccountValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const submitErrors = validate(values);
    const firstInvalid = FIELDS.find((field) => submitErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    updateRegistration({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      emailVerified: false,
    });
    startTransition(() => router.push(STEP_PATHS["verify-email"]));
  }

  return (
    <div className="flex flex-col font-jakarta">
      <RegistrationStepper current="account" className="pb-2" />

      <FadeIn className="flex flex-col">
        <header className="flex flex-col gap-1 pt-5.75">
          <h1 className="text-3xl leading-[41.25px] font-bold tracking-tight text-navy">
            Create your account
          </h1>
          <p className="text-sm leading-5 text-slate-500">
            Fill in your details to get started on your journey.
          </p>
        </header>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 pt-6"
        >
          <Field id="fullName" label="Full Name" error={errors.fullName}>
            <TextInput
              id="fullName"
              name="fullName"
              icon="/icons/user.svg"
              placeholder="Enter your full name"
              autoComplete="name"
              value={values.fullName}
              onChange={(event) => setValue("fullName", event.target.value)}
              aria-invalid={errors.fullName ? true : undefined}
              aria-describedby={describedBy("fullName", {
                error: errors.fullName,
              })}
            />
          </Field>

          <Field id="email" label="Email" error={errors.email}>
            <TextInput
              id="email"
              name="email"
              type="email"
              icon="/icons/mail.svg"
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              onChange={(event) => setValue("email", event.target.value)}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("email", { error: errors.email })}
            />
          </Field>

          <Field id="password" label="Password" error={errors.password}>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => setValue("password", event.target.value)}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={[
                "password-requirements",
                describedBy("password", { error: errors.password }),
              ]
                .filter(Boolean)
                .join(" ")}
            />
            <PasswordRequirements
              id="password-requirements"
              password={values.password}
              className="mt-1.5"
            />
          </Field>

          <Field
            id="confirmPassword"
            label="Confirm Password"
            error={errors.confirmPassword}
          >
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) =>
                setValue("confirmPassword", event.target.value)
              }
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={describedBy("confirmPassword", {
                error: errors.confirmPassword,
              })}
            />
          </Field>

          <div className="flex flex-col pt-1 pb-2">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="acceptedTerms"
                name="acceptedTerms"
                checked={values.acceptedTerms}
                onChange={(event) =>
                  setValue("acceptedTerms", event.target.checked)
                }
                aria-invalid={errors.acceptedTerms ? true : undefined}
                aria-describedby={describedBy("acceptedTerms", {
                  error: errors.acceptedTerms,
                })}
              />
              <label
                htmlFor="acceptedTerms"
                className="text-xs leading-4 text-slate-600"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-brand hover:underline"
                >
                  Terms &amp; Privacy Policy
                </Link>
                .
              </label>
            </div>
            <FieldError
              id="acceptedTerms-error"
              message={errors.acceptedTerms}
            />
          </div>

          <Button
            type="submit"
            loading={isNavigating}
            className="gap-2 rounded-lg px-4 text-sm leading-5 font-medium"
          >
            Create Account
            <Icon src="/icons/arrow-right-long-thin.svg" />
          </Button>

          <div className="relative flex justify-center py-2">
            <span
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-px bg-slate-200"
            />
            <span className="relative bg-surface px-3 text-[11px] leading-4 tracking-wider text-slate-400 uppercase">
              Or
            </span>
          </div>

          <Button
            variant="outline"
            className="gap-2.5 rounded-lg px-4 text-sm leading-5 font-semibold"
          >
            <Icon src="/icons/github.svg" />
            Continue with GitHub
          </Button>
        </form>

        <p className="pt-8 text-center text-xs leading-4 text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-brand hover:underline">
            Log in.
          </Link>
        </p>
      </FadeIn>
    </div>
  );
}
