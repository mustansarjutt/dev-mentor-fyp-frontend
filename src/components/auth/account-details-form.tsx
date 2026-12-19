"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PasswordInput, TextInput } from "@/components/ui/inputs";
import { FadeIn } from "@/components/ui/motion";
import { STEP_PATHS } from "@/constants/auth";
import { registerAccount } from "@/lib/api/auth";
import { validateAccountDetails } from "@/lib/validation/account-details";
import type { AccountDetailPayload } from "@/types/api";
import type { AccountDetailsErrors, AccountDetailsValues } from "@/types/auth";
import { useRegistration } from "./registration-provider";
import { AuthDivider, AuthHeading, AuthNote } from "./auth-ui";
import { RegistrationStepper } from "./registration-stepper";

export function AccountDetailsForm() {
  const router = useRouter();
  const { role, setEmail } = useRegistration();
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  });

  const [touched, setTouched] = useState<
    Partial<Record<keyof AccountDetailsValues, boolean>>
  >({});
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);
  const validationErrors = validateAccountDetails(values);
  const errors: AccountDetailsErrors = {};

  for (const field of Object.keys(validationErrors) as Array<
    keyof AccountDetailsValues
  >) {
    if (touched[field]) errors[field] = validationErrors[field];
  }

  function setValue<Field extends keyof AccountDetailsValues>(
    field: Field,
    value: AccountDetailsValues[Field],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function fieldFeedback(field: keyof AccountDetailsValues) {
    return {
      required: true,
      disabled: isSubmitting,
      onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `${field}-error` : undefined,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isSubmitting) return;
    if (!role) {
      router.replace(STEP_PATHS.role);
      return;
    }

    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    });

    const firstInvalid = Object.keys(validationErrors)[0];
    if (firstInvalid) {
      const input = event.currentTarget.elements.namedItem(firstInvalid);
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    const payload: AccountDetailPayload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      role,
    };

    submitting.current = true;
    startTransition(async () => {
      try {
        const response = await registerAccount(payload);
        if (!response.success) {
          toast.error(response.message);
          return;
        }

        toast.success(response.message);
        setEmail(payload.email);

        startTransition(() => {
          setValues((current) => ({
            ...current,
            password: "",
            confirmPassword: "",
          }));
          setTouched({});
          router.replace(STEP_PATHS["verify-email"]);
        });
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <div className="flex flex-col">
      <RegistrationStepper current="account" />

      <FadeIn className="flex flex-col gap-8 pt-10">
        <AuthHeading
          title="Create your account"
          description="Fill in your details to get started on your journey."
        />

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isSubmitting || undefined}
          className="flex flex-col gap-5"
        >
          <div className="grid grid-cols-2 gap-4">
            <Field
              appearance="auth"
              id="firstName"
              label="First name"
              error={errors.firstName}
              className="min-w-0"
            >
              <TextInput
                appearance="auth"
                id="firstName"
                name="firstName"
                icon="/icons/user.svg"
                placeholder="First name"
                autoComplete="given-name"
                maxLength={50}
                value={values.firstName}
                onChange={(event) => setValue("firstName", event.target.value)}
                {...fieldFeedback("firstName")}
              />
            </Field>

            <Field
              appearance="auth"
              id="lastName"
              label="Last name"
              error={errors.lastName}
              className="min-w-0"
            >
              <TextInput
                appearance="auth"
                id="lastName"
                name="lastName"
                icon="/icons/user.svg"
                placeholder="Last name"
                autoComplete="family-name"
                maxLength={50}
                value={values.lastName}
                onChange={(event) => setValue("lastName", event.target.value)}
                {...fieldFeedback("lastName")}
              />
            </Field>
          </div>

          <Field appearance="auth" id="email" label="Email" error={errors.email}>
            <TextInput
              appearance="auth"
              id="email"
              name="email"
              type="email"
              icon="/icons/mail-outline.svg"
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              onChange={(event) => setValue("email", event.target.value)}
              {...fieldFeedback("email")}
            />
          </Field>

          <Field
            appearance="auth"
            id="password"
            label="Password"
            error={errors.password}
          >
            <PasswordInput
              appearance="auth"
              id="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => setValue("password", event.target.value)}
              {...fieldFeedback("password")}
            />
          </Field>

          <Field
            appearance="auth"
            id="confirmPassword"
            label="Confirm password"
            error={errors.confirmPassword}
          >
            <PasswordInput
              appearance="auth"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) =>
                setValue("confirmPassword", event.target.value)
              }
              {...fieldFeedback("confirmPassword")}
            />
          </Field>

          <div className="flex flex-col">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="acceptedTerms"
                name="acceptedTerms"
                checked={values.acceptedTerms}
                onChange={(event) =>
                  setValue("acceptedTerms", event.target.checked)
                }
                {...fieldFeedback("acceptedTerms")}
              />
              <label
                htmlFor="acceptedTerms"
                className="text-sm leading-5 text-gh-muted"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-gh-accent hover:underline"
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
            appearance="auth"
            type="submit"
            loading={isSubmitting}
            loadingContent="Creating account..."
            className="mt-1"
          >
            Create account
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
          text="Already have an account?"
          href="/login"
          label="Log in."
        />
      </FadeIn>
    </div>
  );
}
